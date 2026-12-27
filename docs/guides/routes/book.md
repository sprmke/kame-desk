# Public booking (`/book/:clinicSlug`)

**Status:** Documented

## Behavior

- No login required.
- Shows clinic name, address, calendar date picker, available slot pills, guest name and contact. If the clinic has more than one doctor in data, a doctor picker appears; otherwise the sole doctor is used.
- Submits a booking request; auto-confirms when clinic setting is on.
- **Patient chat assistant is hidden** in this MVP. The public API remains. Slot picker only.

## Save paths

| Action      | API                                                       | DB                                                                      |
| ----------- | --------------------------------------------------------- | ----------------------------------------------------------------------- |
| Load clinic | `GET /api/v1/public/clinics/{slug}`                       | `clinics`, `doctor_profiles`, `service_fees`                            |
| Load slots  | `GET /api/v1/public/clinics/{slug}/available-slots`       | computed from working hours + `appointments`                            |
| Book        | `POST /api/v1/public/clinics/{slug}/appointment-requests` | `patients` (find/create), `appointments` (`booking_source=public_link`) |
| Assistant   | `POST /api/v1/public/clinics/{slug}/assistant/messages`   | `patient_assistant_conversations`, `patient_assistant_messages`         |

## Validation

- Slot must still be open at submit (409 if taken).
- IP rate limit on public endpoints.

## RBAC

None (public). Scoped by clinic slug only.

## Implementation map

- Web: `apps/web/src/features/booking/pages/PublicBookingPage.tsx`, `PublicAssistantChat.tsx`
- API: `apps/api/app/routers/public_booking.py`, `slot_service.py`
- Booking write: `appointment_service.book_public_appointment`, shared with the patient assistant. A clinic whose enrollment is not active is refused with `404 Clinic not found` on both paths.

## Host-facing knowledge

Share the booking link from **Public booking** on the Schedule header. Patients pick a date and time without calling. If **Auto-confirm** is off, requests stay Scheduled until staff confirms.
