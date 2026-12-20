import asyncio
import json
import time
import warnings

import httpx2
import pytest
from anthropic import AsyncAnthropic
from openai import AsyncOpenAI
from pydantic import BaseModel
from pydantic_ai.exceptions import (
    FallbackExceptionGroup,
    ModelAPIError,
    ModelHTTPError,
    UnexpectedModelBehavior,
)
from pydantic_ai.messages import ModelResponse, TextPart
from pydantic_ai.models.anthropic import AnthropicModel
from pydantic_ai.models.fallback import FallbackModel
from pydantic_ai.models.function import AgentInfo, FunctionModel
from pydantic_ai.models.openai import OpenAIChatModel
from pydantic_ai.providers.openai import OpenAIProvider

from app.ai import clients
from app.ai.assistant.planner import (
    PATIENT_SYSTEM_PROMPT,
    STAFF_SYSTEM_PROMPT,
    LlmToolPlan,
    ToolCallSpec,
    _to_parsed,
)
from app.ai.schemas import SoapDraft
from app.core.config import settings


class Plan(BaseModel):
    reply: str


def _set_keys(monkeypatch, *, openai: str = "", anthropic: str = "") -> None:
    monkeypatch.delenv("DOCTORDESK_TESTING", raising=False)
    monkeypatch.setattr(settings, "openai_api_key", openai)
    monkeypatch.setattr(settings, "anthropic_api_key", anthropic)


def test_no_keys_uses_stub(monkeypatch):
    _set_keys(monkeypatch)
    assert clients.ai_configured() is False
    assert clients.use_stub_provider() is True


def test_testing_env_forces_stub_even_with_keys(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    monkeypatch.setenv("DOCTORDESK_TESTING", "1")
    assert clients.use_stub_provider() is True


def test_openai_only_is_unchanged(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test")
    assert clients.use_stub_provider() is False
    model = clients.build_chat_model()
    assert isinstance(model, OpenAIChatModel)
    assert model.model_name == settings.ai_model


def test_claude_only_uses_fallback_model_setting(monkeypatch):
    _set_keys(monkeypatch, anthropic="ak-test")
    assert clients.use_stub_provider() is False
    model = clients.build_chat_model()
    assert isinstance(model, AnthropicModel)
    assert model.model_name == settings.ai_fallback_model


def test_both_keys_chain_openai_then_claude(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    model = clients.build_chat_model()
    assert isinstance(model, FallbackModel)
    first, second = model.models
    assert isinstance(first, OpenAIChatModel)
    assert isinstance(second, AnthropicModel)


def _ok_model(text: str) -> FunctionModel:
    def respond(messages, info: AgentInfo) -> ModelResponse:
        assert info.model_request_parameters.output_mode == "native"
        return ModelResponse(parts=[TextPart(json.dumps({"reply": text}))])

    return FunctionModel(respond, model_name=f"ok-{text}")


def _failing_model(status: int, body: object) -> FunctionModel:
    def respond(messages, info: AgentInfo) -> ModelResponse:
        raise ModelHTTPError(status_code=status, model_name="openai", body=body)

    return FunctionModel(respond, model_name=f"fail-{status}")


def _chain(monkeypatch, primary: FunctionModel, secondary: FunctionModel) -> None:
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    monkeypatch.setattr(clients, "build_openai_chat_model", lambda **_: primary)
    monkeypatch.setattr(clients, "build_anthropic_chat_model", lambda **_: secondary)


@pytest.mark.parametrize(
    ("status", "body"),
    [
        (429, {"error": {"code": "insufficient_quota"}}),
        (429, {"error": {"code": "rate_limit_exceeded"}}),
        (500, None),
        (503, None),
        (401, {"error": {"code": "invalid_api_key"}}),
    ],
)
async def test_provider_error_falls_back_to_claude(monkeypatch, status, body):
    _chain(monkeypatch, _failing_model(status, body), _ok_model("from claude"))
    result = await clients.run_structured_llm(Plan, "system", "user")
    assert result.reply == "from claude"


async def test_connection_error_falls_back_to_claude(monkeypatch):
    def timeout(messages, info: AgentInfo) -> ModelResponse:
        raise ModelAPIError(model_name="openai", message="timeout")

    _chain(monkeypatch, FunctionModel(timeout), _ok_model("from claude"))
    result = await clients.run_structured_llm(Plan, "system", "user")
    assert result.reply == "from claude"


def test_capped_openai_client_is_reused(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    first = clients.build_chat_model().models[0]
    second = clients.build_chat_model().models[0]
    assert first.client is second.client


@pytest.mark.parametrize("status", [400, 404, 422])
async def test_bad_request_does_not_fall_back(monkeypatch, status):
    def claude(messages, info: AgentInfo) -> ModelResponse:
        raise AssertionError("fallback model must not run")

    _chain(monkeypatch, _failing_model(status, None), FunctionModel(claude))
    with pytest.raises(ModelHTTPError) as excinfo:
        await clients.run_structured_llm(Plan, "system", "user")
    assert excinfo.value.status_code == status


async def test_primary_success_does_not_call_claude(monkeypatch):
    def boom(messages, info: AgentInfo) -> ModelResponse:
        raise AssertionError("fallback model must not run")

    _chain(monkeypatch, _ok_model("from openai"), FunctionModel(boom))
    result = await clients.run_structured_llm(Plan, "system", "user")
    assert result.reply == "from openai"


async def test_text_llm_falls_back_on_provider_error(monkeypatch):
    def text_ok(messages, info: AgentInfo) -> ModelResponse:
        return ModelResponse(parts=[TextPart("hello from claude")])

    _chain(
        monkeypatch,
        _failing_model(429, {"error": {"code": "insufficient_quota"}}),
        FunctionModel(text_ok),
    )
    assert await clients.run_text_llm("system", "user") == "hello from claude"


async def test_validation_error_does_not_fall_back(monkeypatch):
    calls = {"claude": 0}

    def bad_output(messages, info: AgentInfo) -> ModelResponse:
        return ModelResponse(parts=[TextPart('{"wrong": "shape"}')])

    def claude(messages, info: AgentInfo) -> ModelResponse:
        calls["claude"] += 1
        return ModelResponse(parts=[TextPart('{"reply": "from claude"}')])

    _chain(monkeypatch, FunctionModel(bad_output), FunctionModel(claude))
    with pytest.raises(UnexpectedModelBehavior):
        await clients.run_structured_llm(Plan, "system", "user")
    assert calls["claude"] == 0


async def test_both_providers_failing_raises(monkeypatch):
    _chain(monkeypatch, _failing_model(500, None), _failing_model(529, None))
    with pytest.raises(FallbackExceptionGroup) as excinfo:
        await clients.run_structured_llm(Plan, "system", "user")
    statuses = [e.status_code for e in excinfo.value.exceptions if isinstance(e, ModelHTTPError)]
    assert statuses == [500, 529]


async def test_fallback_is_logged_without_prompt_text(monkeypatch, caplog):
    _chain(
        monkeypatch, _failing_model(429, {"error": {"code": "insufficient_quota"}}), _ok_model("x")
    )
    with caplog.at_level("WARNING", logger="app.ai.clients"):
        await clients.run_structured_llm(Plan, "system", "patient secret text")
    messages = [r.getMessage() for r in caplog.records]
    assert any("AI provider call failed" in m and "429" in m for m in messages)
    assert not any("patient secret text" in m for m in messages)


def test_openai_retries_are_capped_when_claude_is_the_fallback(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    first = clients.build_chat_model().models[0]
    assert first.client.max_retries == 1


async def test_non_provider_exception_does_not_fall_back(monkeypatch):
    def broken(messages, info: AgentInfo) -> ModelResponse:
        raise ValueError("bug in our own code")

    def claude(messages, info: AgentInfo) -> ModelResponse:
        raise AssertionError("fallback model must not run")

    _chain(monkeypatch, FunctionModel(broken), FunctionModel(claude))
    with pytest.raises(ValueError, match="bug in our own code"):
        await clients.run_structured_llm(Plan, "system", "user")


async def test_claude_request_has_no_forced_tool_choice(monkeypatch):
    """Claude Sonnet 5.5 returns 400 on tool_choice type tool/any, which the default tool output sends."""
    from pydantic_ai.providers.anthropic import AnthropicProvider

    seen: dict = {}

    def handler(request: httpx2.Request) -> httpx2.Response:
        seen.update(json.loads(request.content))
        return httpx2.Response(
            200,
            json={
                "id": "msg_test",
                "type": "message",
                "role": "assistant",
                "model": settings.ai_fallback_model,
                "content": [{"type": "text", "text": '{"reply": "from claude"}'}],
                "stop_reason": "end_turn",
                "stop_sequence": None,
                "usage": {"input_tokens": 1, "output_tokens": 1},
            },
        )

    client = AsyncAnthropic(
        api_key="ak-test", http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(handler))
    )
    _set_keys(monkeypatch, anthropic="ak-test")
    monkeypatch.setattr(
        clients,
        "build_anthropic_chat_model",
        lambda **_: AnthropicModel(
            settings.ai_fallback_model, provider=AnthropicProvider(anthropic_client=client)
        ),
    )
    result = await clients.run_structured_llm(Plan, "system", "user")
    assert result.reply == "from claude"
    assert seen.get("tool_choice", {}).get("type") not in {"tool", "any"}


async def test_claude_only_reaches_text_callers(monkeypatch):
    from app.ai import prescription_explain

    _set_keys(monkeypatch, anthropic="ak-test")

    async def fake_run_text_llm(system_prompt: str, user_prompt: str) -> str:
        return "explained by claude"

    monkeypatch.setattr(prescription_explain, "run_text_llm", fake_run_text_llm)
    flag = {"type": "interaction", "severity": "warning", "message": "test flag"}
    assert await prescription_explain.explain_safety_flag(flag) == "explained by claude"


PLAN_TEXT = json.dumps(
    {
        "calls": [{"name": "search_patients", "args_json": json.dumps({"query": "Dela Cruz"})}],
        "reply": "",
    }
)


def _assert_closed_objects(schema: dict) -> None:
    """Every object in a strict schema lists its properties and forbids extras (no open dict)."""

    def walk(node):
        if isinstance(node, dict):
            if node.get("type") == "object":
                assert node.get("properties"), node
                assert node.get("additionalProperties") is False, node
            for value in node.values():
                walk(value)
        elif isinstance(node, list):
            for item in node:
                walk(item)

    walk(schema)


async def test_real_plan_keeps_its_args_through_claude(monkeypatch):
    from pydantic_ai.providers.anthropic import AnthropicProvider

    seen: dict = {}

    def handler(request: httpx2.Request) -> httpx2.Response:
        seen.update(json.loads(request.content))
        return httpx2.Response(
            200,
            json={
                "id": "msg_test",
                "type": "message",
                "role": "assistant",
                "model": settings.ai_fallback_model,
                "content": [{"type": "text", "text": PLAN_TEXT}],
                "stop_reason": "end_turn",
                "stop_sequence": None,
                "usage": {"input_tokens": 1, "output_tokens": 1},
            },
        )

    client = AsyncAnthropic(
        api_key="ak-test", http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(handler))
    )
    _set_keys(monkeypatch, anthropic="ak-test")
    monkeypatch.setattr(
        clients,
        "build_anthropic_chat_model",
        lambda **_: AnthropicModel(
            settings.ai_fallback_model, provider=AnthropicProvider(anthropic_client=client)
        ),
    )
    with warnings.catch_warnings():
        warnings.simplefilter("error", UserWarning)
        plan = await clients.run_structured_llm(LlmToolPlan, "system", "user")
    parsed = _to_parsed(plan, {"search_patients"})
    assert parsed.calls[0].name == "search_patients"
    assert parsed.calls[0].args == {"query": "Dela Cruz"}
    _assert_closed_objects(seen["output_config"]["format"]["schema"])


@pytest.mark.parametrize("output_type", [LlmToolPlan, SoapDraft])
async def test_openai_request_is_a_closed_json_schema(monkeypatch, output_type):
    seen: dict = {}
    soap = {"subjective": "s", "objective": "o", "assessment": "a", "plan": "p"}
    text = PLAN_TEXT if output_type is LlmToolPlan else json.dumps(soap)

    def handler(request: httpx2.Request) -> httpx2.Response:
        seen.update(json.loads(request.content))
        return httpx2.Response(
            200,
            json={
                "id": "chatcmpl-test",
                "object": "chat.completion",
                "created": 1,
                "model": settings.ai_model,
                "choices": [
                    {
                        "index": 0,
                        "finish_reason": "stop",
                        "message": {"role": "assistant", "content": text},
                    }
                ],
                "usage": {"prompt_tokens": 1, "completion_tokens": 1, "total_tokens": 2},
            },
        )

    client = AsyncOpenAI(
        api_key="sk-test", http_client=httpx2.AsyncClient(transport=httpx2.MockTransport(handler))
    )
    _set_keys(monkeypatch, openai="sk-test")
    monkeypatch.setattr(
        clients,
        "build_openai_chat_model",
        lambda **_: OpenAIChatModel(
            settings.ai_model, provider=OpenAIProvider(openai_client=client)
        ),
    )
    result = await clients.run_structured_llm(output_type, "system", "user")
    assert isinstance(result, output_type)
    response_format = seen["response_format"]
    assert response_format["type"] == "json_schema"
    _assert_closed_objects(response_format["json_schema"]["schema"])


def test_tool_call_spec_args_round_trip():
    spec = ToolCallSpec(name="x", args_json='{"a": 1}')
    assert spec.args == {"a": 1}
    assert ToolCallSpec(name="x").args == {}


@pytest.mark.parametrize("bad", ["[1, 2]", '"text"', "not json"])
def test_tool_call_spec_rejects_non_object_args(bad):
    with pytest.raises(ValueError):
        ToolCallSpec(name="x", args_json=bad)


def test_requests_are_bounded_when_claude_is_configured(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    first, second = clients.build_chat_model().models
    assert first.client.timeout == settings.ai_request_timeout_seconds == 30
    assert second.client.timeout == settings.ai_request_timeout_seconds
    longer, _ = clients.build_chat_model(settings.ai_soap_timeout_seconds).models
    assert longer.client.timeout == settings.ai_soap_timeout_seconds


def test_openai_only_keeps_the_sdk_default_timeout(monkeypatch):
    _set_keys(monkeypatch, openai="sk-test")
    model = clients.build_chat_model()
    assert model.client.timeout != settings.ai_request_timeout_seconds


async def test_soap_draft_uses_its_own_timeout(monkeypatch):
    from app.ai.schemas import SoapDraftContext

    seen: dict = {}

    async def fake_run_structured_llm(output_type, system_prompt, user_prompt, *, timeout=None):
        seen["timeout"] = timeout
        return SoapDraft(subjective="s", objective="o", assessment="a", plan="p")

    monkeypatch.setattr(clients, "run_structured_llm", fake_run_structured_llm)
    items = [
        item async for item in clients._pydantic_ai_soap_draft_stream("cough", SoapDraftContext())
    ]
    assert items
    assert seen["timeout"] == settings.ai_soap_timeout_seconds


async def test_stalled_openai_hands_over_to_claude_promptly(monkeypatch):
    """A socket that accepts and never answers must time out and fall through to Claude."""

    async def stall(reader, writer):
        await asyncio.sleep(30)

    server = await asyncio.start_server(stall, "127.0.0.1", 0)
    port = server.sockets[0].getsockname()[1]
    try:
        _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
        monkeypatch.setenv("OPENAI_BASE_URL", f"http://127.0.0.1:{port}/v1")
        monkeypatch.setattr(settings, "ai_request_timeout_seconds", 0.3)
        clients._openai_client.cache_clear()
        monkeypatch.setattr(
            clients, "build_anthropic_chat_model", lambda **_: _ok_model("from claude")
        )
        started = time.monotonic()
        result = await asyncio.wait_for(
            clients.run_structured_llm(Plan, "system", "user"), timeout=10
        )
        elapsed = time.monotonic() - started
    finally:
        server.close()
        clients._openai_client.cache_clear()
    assert result.reply == "from claude"
    assert elapsed < 10


@pytest.mark.parametrize("prompt", [STAFF_SYSTEM_PROMPT, PATIENT_SYSTEM_PROMPT])
def test_planner_prompts_say_where_args_go(prompt):
    assert "args_json" in prompt


MARKER = "PATIENT-MARKER-7f3a"


def _validation_error_with_marker() -> Exception:
    try:
        ToolCallSpec(name="x", args_json=f"{MARKER} not json")
    except ValueError as exc:
        assert MARKER in str(exc)
        return exc
    raise AssertionError("the marker input should fail validation")


def _assert_log_is_phi_safe(caplog) -> None:
    assert caplog.records
    assert MARKER not in caplog.text
    assert all(record.exc_info is None for record in caplog.records)
    assert any("error=ValidationError" in record.getMessage() for record in caplog.records)


async def test_staff_planner_failure_logs_no_model_output(monkeypatch, caplog):
    from app.ai.assistant import planner

    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    exc = _validation_error_with_marker()

    async def fail(*args, **kwargs):
        raise exc

    monkeypatch.setattr(planner, "run_structured_llm", fail)
    with caplog.at_level("ERROR"):
        plan = await planner.plan_staff_turn("hello")
    assert plan.llm_failed is True
    _assert_log_is_phi_safe(caplog)


async def test_patient_planner_failure_logs_no_model_output(monkeypatch, caplog):
    from app.ai.assistant import planner

    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    exc = _validation_error_with_marker()

    async def fail(*args, **kwargs):
        raise exc

    monkeypatch.setattr(planner, "run_structured_llm", fail)
    with caplog.at_level("ERROR"):
        plan = await planner.plan_patient_turn("hello", {}, allow_explicit_tools=False)
    assert plan.llm_failed is True
    _assert_log_is_phi_safe(caplog)


async def test_soap_draft_failure_logs_no_model_output(monkeypatch, caplog):
    from app.ai.schemas import SoapDraftContext

    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    exc = _validation_error_with_marker()

    async def fail(*args, **kwargs):
        raise exc

    monkeypatch.setattr(clients, "run_structured_llm", fail)
    with caplog.at_level("ERROR"), pytest.raises(type(exc)):
        async for _ in clients.stream_soap_draft_fields("cough", SoapDraftContext()):
            pass
    _assert_log_is_phi_safe(caplog)


async def test_visit_summary_failure_logs_no_model_output(monkeypatch, caplog):
    from app.services import visit_summary_service

    _set_keys(monkeypatch, openai="sk-test", anthropic="ak-test")
    exc = _validation_error_with_marker()

    async def fail(*args, **kwargs):
        raise exc

    monkeypatch.setattr(visit_summary_service, "run_text_llm", fail)
    with caplog.at_level("ERROR"):
        text, failed = await visit_summary_service._generate_summary_text("chart")
    assert (text, failed) == ("", True)
    _assert_log_is_phi_safe(caplog)
