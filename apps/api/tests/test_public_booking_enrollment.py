import uuid
from datetime import date

import pytest
from fastapi import HTTPException
from httpx import AsyncClient
from sqlalchemy import func, select, update

from app.ai.patient_assistant.service import _owner_user_id
from app.ai.patient_assistant.tools import book_public_appointment
from app.core.db import AsyncSessionLocal
from app.models import Appointment, OrganizationEnrolledClinic, Patient
from app.schemas.public import PublicAppointmentRequest
from tests.test_patients_appointments import _setup_clinic


async def _bookable_clinic_with_slot(client: AsyncClient) -> dict:
    ctx = await _setup_clinic(client)
    clinic = await client.get(f"/api/v1/clinics/{ctx['clinic_id']}", headers=ctx["headers"])
    slug = clinic.json()["slug"]
    slots = await client.get(
        f"/api/v1/public/clinics/{slug}/available-slots"
        f"?doctor_id={ctx['doctor_id']}&date={date(2026, 11, 2).isoformat()}"
    )
    assert slots.status_code == 200
    return {**ctx, "slug": slug, "slot": slots.json()["slots"][0]}


async def _set_enrollment_status(clinic_id: str, status: str) -> None:
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            update(OrganizationEnrolledClinic)
            .where(OrganizationEnrolledClinic.clinic_id == uuid.UUID(clinic_id))
            .values(status=status)
        )
        assert result.rowcount == 1
        await db.commit()


async def _count(clinic_id: str, model) -> int:
    async with AsyncSessionLocal() as db:
        result = await db.execute(
            select(func.count()).select_from(model).where(model.clinic_id == uuid.UUID(clinic_id))
        )
        return result.scalar_one()


def _payload(ctx: dict) -> PublicAppointmentRequest:
    return PublicAppointmentRequest(
        doctor_id=ctx["doctor_id"],
        full_name="Inactive Guest",
        contact_number="09170009999",
        scheduled_start=ctx["slot"]["scheduled_start"],
        scheduled_end=ctx["slot"]["scheduled_end"],
    )


@pytest.mark.asyncio
async def test_public_form_refuses_inactive_enrollment(client: AsyncClient):
    ctx = await _bookable_clinic_with_slot(client)
    await _set_enrollment_status(ctx["clinic_id"], "deactivated")

    res = await client.post(
        f"/api/v1/public/clinics/{ctx['slug']}/appointment-requests",
        json=_payload(ctx).model_dump(mode="json"),
    )

    assert res.status_code == 404
    assert res.json() == {"detail": "Clinic not found"}
    assert await _count(ctx["clinic_id"], Appointment) == 0
    assert await _count(ctx["clinic_id"], Patient) == 0


@pytest.mark.asyncio
async def test_assistant_booking_tool_refuses_inactive_enrollment(client: AsyncClient):
    ctx = await _bookable_clinic_with_slot(client)
    await _set_enrollment_status(ctx["clinic_id"], "deactivated")

    async with AsyncSessionLocal() as db:
        owner_id = await _owner_user_id(db, uuid.UUID(ctx["clinic_id"]))
        with pytest.raises(HTTPException) as refused:
            await book_public_appointment(db, ctx["slug"], _payload(ctx), owner_id)

    assert refused.value.status_code == 404
    assert refused.value.detail == "Clinic not found"
    assert await _count(ctx["clinic_id"], Appointment) == 0
    assert await _count(ctx["clinic_id"], Patient) == 0


@pytest.mark.asyncio
async def test_assistant_booking_tool_books_active_enrollment(client: AsyncClient):
    ctx = await _bookable_clinic_with_slot(client)

    async with AsyncSessionLocal() as db:
        owner_id = await _owner_user_id(db, uuid.UUID(ctx["clinic_id"]))
        booked = await book_public_appointment(db, ctx["slug"], _payload(ctx), owner_id)

    assert booked["status"] in ("Scheduled", "Confirmed")
    assert await _count(ctx["clinic_id"], Appointment) == 1
