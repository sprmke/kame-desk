# Insights reports (`/dashboard/insights/*`)

**Status:** Documented

## Behavior

- The five report types are the **main Insights tabs**: `Appointments`, `Revenue`, `Patient growth`, `Top diagnoses`, and `NPS`. Phones use a full-width report picker instead of a clipped tab strip.
- Each report is two stacked cards: **Report range** (date range plus `Group by` where applicable) and the report card titled with the selected report.
- **Export CSV** is contributed to the fixed Insights header (hidden on NPS).
- One date-range picker plus a `group_by` filter (day/week/month; doctor and service type where applicable) — hidden on top-diagnoses and NPS. The range picker opens a two-month calendar: click the start, then the end. The report reloads only after the second click.
- Revenue totals (today / this week / this month) sit inside the Revenue card above the bars, so switching reports never inserts a new section above the filter card.
- Progress-bar summary per period.
- NPS lists one row per month: responses vs. surveys sent, promoter/passive/detractor counts, and the computed NPS score (promoters − detractors, as a percentage of responses).
- Empty states suggest changing the date range or grouping.
- Appointment bars open `/dashboard/appointments` with `from` / `to` / `doctorId`. Revenue bars open invoices with the same date range.
- Doctor grouping shows names, not UUIDs.
- CSV export uses the same filters and RBAC as the JSON endpoints.

## Save paths

Read-only. Data is aggregated server-side from appointments, payments, patients, and signed SOAP notes.

| Report         | API                                | RBAC           |
| -------------- | ---------------------------------- | -------------- |
| Appointments   | `GET /reports/appointments`        | owner, admin   |
| Revenue        | `GET /reports/revenue`             | owner, admin   |
| Patient growth | `GET /reports/patient-growth`      | owner, admin   |
| Top diagnoses  | `GET /reports/top-diagnoses`       | owner, doctor  |
| NPS            | `GET /reports/nps`                 | owner, admin   |
| CSV export     | `GET /reports/{report}/export.csv` | same as report |

Query params: `from_date`, `to_date` (ISO dates), optional `group_by`, optional `doctor_id`.

## Implementation map

- Web: `apps/web/src/features/reports/pages/ReportsPage.tsx`
- API: `apps/api/app/routers/reports.py`, `apps/api/app/services/report_service.py` (appointments/revenue/patient-growth/top-diagnoses), `apps/api/app/services/growth_service.py::get_nps_report` (NPS)
- Dashboard revenue widget on `/dashboard` reads `GET /clinics/{id}/revenue-summary`. The dashboard 14-day chart and the Insights Appointments tab both read `GET /reports/appointments`.

## Host-facing knowledge

Reports show clinic-wide trends. Top diagnoses is limited to doctors and owners because it uses clinical data in aggregate. Admins can see operational and financial reports but not diagnosis rankings.
