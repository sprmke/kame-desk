import functools
import logging
import os
from collections.abc import AsyncIterator
from datetime import date, timedelta

from app.ai.prompts.soap_draft import (
    build_soap_draft_system_prompt,
    build_soap_draft_user_prompt,
)
from app.ai.schemas import SoapDraft, SoapDraftContext
from app.core.config import settings

logger = logging.getLogger(__name__)

SOAP_DRAFT_FIELDS = (
    "subjective",
    "objective",
    "assessment",
    "plan",
    "diagnosis_primary",
    "follow_up_date",
)


def openai_configured() -> bool:
    return bool(settings.openai_api_key.strip())


def anthropic_configured() -> bool:
    return bool(settings.anthropic_api_key.strip())


def ai_configured() -> bool:
    return openai_configured() or anthropic_configured()


def log_ai_failure(log: logging.Logger, outcome: str, exc: BaseException) -> None:
    """Log an AI failure without its message or traceback: provider and validation errors can echo model output."""
    models = [
        name
        for name, configured in (
            (settings.ai_model, openai_configured()),
            (settings.ai_fallback_model, anthropic_configured()),
        )
        if configured
    ]
    log.error("%s: error=%s models=%s", outcome, type(exc).__name__, ",".join(models) or "none")


def use_stub_provider() -> bool:
    if os.environ.get("DOCTORDESK_TESTING") == "1":
        return True
    return not ai_configured()


# One client per process and timeout; it binds to the event loop of its first call, and uvicorn and the ARQ worker each run one loop.
@functools.cache
def _openai_client(api_key: str, max_retries: int, timeout: float):
    from openai import AsyncOpenAI

    return AsyncOpenAI(api_key=api_key, max_retries=max_retries, timeout=timeout)


@functools.cache
def _anthropic_client(api_key: str, timeout: float):
    from anthropic import AsyncAnthropic

    return AsyncAnthropic(api_key=api_key, max_retries=1, timeout=timeout)


def build_openai_chat_model(*, max_retries: int | None = None, timeout: float | None = None):
    from pydantic_ai.models.openai import OpenAIChatModel
    from pydantic_ai.providers.openai import OpenAIProvider

    if max_retries is None or timeout is None:
        provider = OpenAIProvider(api_key=settings.openai_api_key)
    else:
        provider = OpenAIProvider(
            openai_client=_openai_client(settings.openai_api_key, max_retries, timeout)
        )
    return OpenAIChatModel(settings.ai_model, provider=provider)


def build_anthropic_chat_model(*, timeout: float):
    from pydantic_ai.models.anthropic import AnthropicModel
    from pydantic_ai.providers.anthropic import AnthropicProvider

    return AnthropicModel(
        settings.ai_fallback_model,
        provider=AnthropicProvider(
            anthropic_client=_anthropic_client(settings.anthropic_api_key, timeout)
        ),
    )


_FALLBACK_STATUSES = frozenset({401, 403, 408, 409, 429})


def _is_provider_error(exc: Exception) -> bool:
    """Connection, timeout, auth, quota, rate limit and 5xx. A 400/404/422 is our own request."""
    from pydantic_ai.exceptions import ModelAPIError, ModelHTTPError

    if not isinstance(exc, ModelAPIError):
        return False
    status = None
    if isinstance(exc, ModelHTTPError):
        status = exc.status_code
        if status not in _FALLBACK_STATUSES and status < 500:
            return False
    logger.warning(
        "AI provider call failed: model=%s error=%s status=%s",
        exc.model_name,
        type(exc).__name__,
        status,
    )
    return True


def build_chat_model(timeout: float | None = None):
    """OpenAI first, Claude on provider errors (quota, 429, 5xx, timeout, auth).

    Output validation failures are not provider errors and never switch models.
    With OpenAI alone the client is the SDK default; once Claude is configured every request is
    bounded by `timeout` (default `ai_request_timeout_seconds`) so a stalled provider hands over.
    """
    from pydantic_ai.models.fallback import FallbackModel

    limit = settings.ai_request_timeout_seconds if timeout is None else timeout
    if openai_configured() and anthropic_configured():
        return FallbackModel(
            build_openai_chat_model(max_retries=1, timeout=limit),
            build_anthropic_chat_model(timeout=limit),
            fallback_on=_is_provider_error,
        )
    if anthropic_configured():
        return build_anthropic_chat_model(timeout=limit)
    return build_openai_chat_model()


# NativeOutput: Claude Sonnet 5.5 rejects the forced tool_choice the default tool output sends.
async def run_structured_llm[T](
    output_type: type[T],
    system_prompt: str,
    user_prompt: str,
    *,
    timeout: float | None = None,
) -> T:
    from pydantic_ai import Agent, NativeOutput

    agent = Agent(
        build_chat_model(timeout),
        output_type=NativeOutput(output_type),
        system_prompt=system_prompt,
    )
    result = await agent.run(user_prompt)
    return result.output


async def run_text_llm(system_prompt: str, user_prompt: str) -> str:
    from pydantic_ai import Agent

    agent = Agent(
        build_chat_model(),
        system_prompt=system_prompt,
    )
    result = await agent.run(user_prompt)
    return str(result.output).strip()


async def _stub_soap_draft_stream(
    input_text: str,
    context: SoapDraftContext,
) -> AsyncIterator[tuple[str, str]]:
    subjective = f"Patient reports: {input_text.strip()}"
    objective = context.vitals_summary or "Vitals not recorded for this visit."
    assessment = "Clinical assessment based on presenting complaint."
    if context.chronic_conditions:
        assessment += f" Chronic conditions: {', '.join(context.chronic_conditions)}."
    plan = "Review findings with patient. Adjust treatment as clinically indicated."
    follow_up = (date.today() + timedelta(weeks=2)).isoformat()

    chunks = {
        "subjective": subjective,
        "objective": objective,
        "assessment": assessment,
        "plan": plan,
        "diagnosis_primary": context.chronic_conditions[0] if context.chronic_conditions else "",
        "follow_up_date": follow_up,
    }
    for field in SOAP_DRAFT_FIELDS:
        value = chunks.get(field, "")
        if value:
            yield field, value


async def _pydantic_ai_soap_draft_stream(
    input_text: str,
    context: SoapDraftContext,
) -> AsyncIterator[tuple[str, str]]:
    prompt = build_soap_draft_user_prompt(input_text, context)
    draft = await run_structured_llm(
        SoapDraft,
        build_soap_draft_system_prompt(),
        prompt,
        timeout=settings.ai_soap_timeout_seconds,
    )
    for field in SOAP_DRAFT_FIELDS:
        value = getattr(draft, field, None)
        if value is None:
            continue
        if isinstance(value, date):
            yield field, value.isoformat()
        else:
            yield field, str(value)


async def stream_soap_draft_fields(
    input_text: str,
    context: SoapDraftContext,
) -> AsyncIterator[tuple[str, str]]:
    if use_stub_provider():
        async for item in _stub_soap_draft_stream(input_text, context):
            yield item
        return

    try:
        async for item in _pydantic_ai_soap_draft_stream(input_text, context):
            yield item
    except Exception as exc:
        log_ai_failure(logger, "SOAP draft generation failed", exc)
        raise


def estimate_token_count(input_text: str, context: SoapDraftContext) -> int:
    blob = input_text + (context.vitals_summary or "") + "".join(context.chronic_conditions)
    return max(1, len(blob) // 4)
