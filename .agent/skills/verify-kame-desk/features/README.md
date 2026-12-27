# KameDesk feature map

`C=.agent/skills/verify-kame-desk/control.mjs`. Baseline for every feature: `node $C up`, `node $C doctor` is `ok`,
then `node $C login owner` (or the role the feature names). Width 1280 unless a step says otherwise.

Seed (`apps/api/app/seed/`): clinic "Makati Family Clinic", doctor "Dr. Maria Cruz", users `owner`
(`demo@example.com`), `reception` and `admin`; 20 patients (19 listed, one archived) such as "Maria Santos" (#1,
Penicillin allergy) and "Helena Go" (#19); today's queue on a weekday (Scheduled: Patricia Lim, Ramon Aquino, Juan Dela
Cruz; Arrived: Maria Santos, Ana Reyes, Miguel Torres; In consultation: Elena Mendoza; fewer on Saturday and Sunday, see
[waiting-room.md](waiting-room.md)); nine invoices, among them INV-0038 to INV-0042.
"Today" is the day the seed ran; `doctor` prints it.

Conventions: find names with `snapshot`; scope a repeated button with `--in role:name`; every command's `errors` must
be empty; prove each write with `database.psql` from `doctor`. Journeys below change seeded rows, so a second run
needs another record or `reset`.

| Feature                   | Route                                            | File                                       |
| ------------------------- | ------------------------------------------------ | ------------------------------------------ |
| Sign in as a seeded user  | `/login`                                         | [sign-in.md](sign-in.md)                   |
| Patients list and chart   | `/dashboard/patients`, `/dashboard/patients/$id` | [patients.md](patients.md)                 |
| Book an appointment       | `/dashboard/appointments/new`                    | [book-appointment.md](book-appointment.md) |
| Waiting room check-in     | `/dashboard/waiting-room`                        | [waiting-room.md](waiting-room.md)         |
| Record an invoice payment | `/dashboard/billing/invoices`                    | [invoice-payment.md](invoice-payment.md)   |

Not mapped yet: SOAP notes and prescriptions, documents, outreach and reminders, insights, settings, the public
booking page `/book/$slug`, the patient portal, the clinic assistant (no AI keys locally).
