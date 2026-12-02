# Dashboard (`/dashboard`)

**Status:** Documented

## Progress overview

| Section          | E2E | Validation | Docs | Notes                                                      |
| ---------------- | --- | ---------- | ---- | ---------------------------------------------------------- |
| KPI cards        | N/A | N/A        | Done | Today, Waiting, Completed, Revenue                         |
| Today + queue    | N/A | N/A        | Done | Queue owns floor visits; Today omits them                  |
| Trend + upcoming | N/A | N/A        | Done | 14-day chart and next 7 days                               |
| Follow-up cards  | N/A | Partial    | Done | Outstanding, Failed reminders, Claims (recalls out of MVP) |

## Overview

Home screen for clinic staff after sign-in. It answers what is happening today and what still needs follow-up (queue, balances, failed reminders, open claims). On a phone, open Dashboard from **More**.

## Host-facing knowledge

The dashboard is the morning board. Four number cards show **Today**, **Waiting**, **Completed**, and **Revenue**. Follow-up cards cover outstanding balances, failed reminders, and open claims. Walk-in, New patient, and New appointment are at the top; on a phone the secondary actions sit under **New**. The assistant opens from the header icon on phones and from the corner launcher on larger screens.

**Q: I do not see Recalls.**
A: Recall campaigns are not in this MVP. Follow-up dates still save on the SOAP note.

**Q: I do not see the 14-day chart.**
A: That chart is for owner and admin. Open Insights → Appointments for the full appointments report. Doctors and reception see Calendar and Upcoming instead.

**Q: Retry on a failed reminder did nothing.**
A: Retry only works on failed rows. Open Reminders if it still fails after a second try.

## Behavior

- Quick actions: **New appointment**, **Walk-in** (`WalkInDialog` / `ResponsiveModal`), **New patient**. Below `lg` the header keeps **Book** and moves the other two into a **New** menu.
- The hero date is written for people (`Tue, Dec 1`), not the raw ISO date.
- KPI cards (Today, Waiting, Completed, Revenue) open Appointments, Waiting room, and Invoices.
- **Today** lists this Manila calendar day's appointments that are not Arrived or In consultation (those belong on Queue). Rows open the SOAP note.
- **Queue** lists who has Arrived or is In consultation, with the live/polling indicator. Booked-but-not-arrived visits stay on Today. Updates share the clinic WebSocket used on `/dashboard/waiting-room`.
- **Appointments, last 14 days** is booked vs completed (`GET /reports/appointments`). All opens Insights → Appointments.
- **Upcoming** lists the next 7 days in one column beside the chart (time, then name). Extra days scroll inside the card. Next to Calendar it uses a two-column week strip.
- **Outstanding**, **Failed reminders**, and **Claims** are separate cards. Failed reminder rows can Retry. Claim rows open that claim. Recalls are out of this MVP.
- Today, Queue, the 14-day chart, Upcoming, and follow-up modules sit in bordered cards with a stable body height. Extra rows scroll inside the card.

## Save paths

Read-only except walk-in and reminder retry.

| UI action      | API                                                                                                                                                                                                                                           | DB effect                                             |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- |
| Load home      | `GET /appointments`, `GET /appointments/waiting-room`, `GET /clinics/{id}/revenue-summary`, `GET /clinics/{id}/outstanding-balances`, `GET /clinics/{id}/recalls`, `GET /reminders?status=failed`, `GET /claims`, `GET /reports/appointments` | none                                                  |
| Walk-in        | `POST /appointments/walk-in`                                                                                                                                                                                                                  | appointment + `activity_log` (`appointment.walk_in`)  |
| Retry reminder | `POST /reminders/{id}/retry`                                                                                                                                                                                                                  | reminder resend + `activity_log` (`reminder.retried`) |

activity-log: N/A for the dashboard itself (no new writes). Walk-in and retry already log in their services.

## RBAC

All clinic staff can open `/dashboard`. Server RBAC still applies per endpoint:

| Widget                                                          | Roles                                       |
| --------------------------------------------------------------- | ------------------------------------------- |
| Today, queue, upcoming, reminders, claims, outstanding, revenue | clinic staff (billing reads include doctor) |
| 14-day appointments chart                                       | `reports:view` (owner, admin)               |
| Recalls                                                         | owner, admin, reception                     |

## AI assistant parity

No dashboard-specific tools. The floating assistant launcher is unchanged (`docs/architecture/ai-clinic-assistant.md`).

## Edge cases

- Manila calendar dates (`Asia/Manila`) for "today" and upcoming, not the browser's local zone.
- Cancelled / No Show / Rescheduled appointments are excluded from KPI counts and calendar dots; they still appear on Today so the desk can see them.
- If the appointments list fails, the page shows Retry. Other cards load on their own.
- Realtime is mounted for every `/dashboard/*` screen so the waiting-room indicator is accurate outside the queue page.

## Implementation map

- Web: `apps/web/src/features/dashboard/pages/DashboardOverviewPage.tsx`, `apps/web/src/features/dashboard/components/`, `apps/web/src/features/dashboard/lib/`
- Shell realtime: `DashboardShell` + `RealtimeProvider`
- Route: `apps/web/src/routes/dashboard.index.tsx`

## Related docs

- [Waiting room](./waiting-room.md)
- [Billing invoices](./billing/invoices.md)
- [Recalls](./recalls.md)
- [Reminders](./reminders.md)
- [Reports](./reports.md)
- [Claims](./billing/claims.md)
- [Eligibility checks](./billing/eligibility.md)
- [LOA requests](./billing/loa.md)
