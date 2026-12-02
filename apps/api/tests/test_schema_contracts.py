from types import SimpleNamespace

from app.schemas.organization import OrganizationSubscriptionRead
from app.schemas.patient import MedicalInfoRead


def _medical_info(**overrides):
    payload = {
        "allergies_reviewed": False,
        "allergies": [],
        "medical_history": None,
        "family_history": None,
        "surgical_history": None,
        "current_medications": [],
        "chronic_conditions": [],
        "vaccination_history": [],
        "clinical_notes": None,
    }
    payload.update(overrides)
    return payload


def test_medical_info_normalizes_legacy_vaccination_rows():
    read = MedicalInfoRead.model_validate(
        _medical_info(
            vaccination_history=[
                {"name": "MMR", "date": "2020-01-12"},
                "Flu shot",
                {"name": "Hepatitis B"},
            ]
        )
    )

    assert read.vaccination_history == [
        "MMR · 2020-01-12",
        "Flu shot",
        "Hepatitis B",
    ]


def test_medical_info_accepts_empty_vaccination_history():
    read = MedicalInfoRead.model_validate(_medical_info(vaccination_history=None))
    assert read.vaccination_history == []


def test_organization_subscription_reads_from_orm_attributes():
    subscription = SimpleNamespace(
        plan_key="clinic",
        status="active",
        trial_ends_at=None,
    )
    read = OrganizationSubscriptionRead.model_validate(subscription)
    assert read.plan_key == "clinic"
    assert read.status == "active"
    assert read.trial_ends_at is None
