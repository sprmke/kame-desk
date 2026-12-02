# Appointments calendar (`/dashboard/appointments/calendar`)

**Status:** Documented

## Behavior

- FullCalendar with day, week, and month views. Phones open the day view; tablets and desktops open the week view without the Day/Week/Month switcher on phones. Toolbar buttons read **Today / Month / Week / Day**, the all-day rail reads **All day**, and time labels use **6:00 AM** rather than lowercase `6:00am`.
- **Book** lives in the fixed Schedule header, so it matches the list tab. Loading uses a calendar skeleton.
- One doctor calendar. Doctor/room filters, **By doctor** columns, and color-by-doctor are Phase 2.
- Drag an event to reschedule; optimistic update rolls back on 409.
- The calendar uses the full content width. Public booking settings live behind **Public booking** in the fixed Schedule header, next to **Book**. The modal holds the **Auto-confirm** switch (saves on change) and **Open booking page**, which opens the patient-facing page in a new tab. Below `lg` it renders as a bottom sheet with a **Done** button.

## Save paths

| Action              | API                                          | DB                                                                          |
| ------------------- | -------------------------------------------- | --------------------------------------------------------------------------- |
| Load events         | `GET /api/v1/appointments`                   | `appointments`                                                              |
| Drag reschedule     | `PATCH /api/v1/appointments/{id}/reschedule` | `appointments` + `activity_log` (`appointment.rescheduled` with prior slot) |
| Toggle auto-confirm | `PATCH /api/v1/clinics/{id}`                 | `clinics.public_booking_auto_confirm`                                       |

## RBAC

All four staff roles. The auto-confirm switch writes clinic settings, so only `owner`/`admin` can flip it.

## Implementation map

- Web: `apps/web/src/features/appointments/calendar/pages/AppointmentCalendarPage.tsx`, `apps/web/src/features/appointments/components/PublicBookingModal.tsx`
- API: `appointment_service.reschedule_appointment`, `slot_service.get_available_slots`

## Host-facing knowledge

Use **Calendar** for the week view. Drag a block to move it. Open **Public booking** to share the link so patients pick a slot without calling.
