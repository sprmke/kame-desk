# Book an appointment

`/dashboard/appointments/new` books a patient with the clinic doctor: patient, optional type, date, time (Manila),
duration, reason, optional recurrence. Saving returns to the Schedule list.

## Sub-features

- Patient picker, Type, Date picker, Time (Manila), Duration (min), Reason, Recurring switch, eligibility check panel
- Schedule list (`/dashboard/appointments`): status filter, search, sort, list and calendar views

## How to get to it (user POV)

**Book** on the dashboard, on the Schedule page, or on a patient's chart (prefills the patient).

## Driving it with control.mjs

Preconditions: `login owner`. Pick a future day the clinic is open (not Sunday),
named `<D>` below in the day button's form, for example `Tuesday, December 22nd, 2026`.

| Action         | Command                                                                                                                                                                                                                                                                                                                                                        | Proof                                                                                                                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Open           | `node $C open /dashboard/appointments/new`                                                                                                                                                                                                                                                                                                                     | snapshot has `heading "New appointment"`                                                                                                                                                                 |
| Pick a patient | `node $C click combobox Patient`, then `node $C click option "Helena Go"`                                                                                                                                                                                                                                                                                      | snapshot has `combobox "Patient": Helena Go (#19)`                                                                                                                                                       |
| Pick a date    | `node $C click button Date`, then `node $C click button "<D>"`                                                                                                                                                                                                                                                                                                 | snapshot has `button "Date"` with that day, like `Dec 22, 2026`                                                                                                                                          |
| Reason         | `node $C fill Reason "Verify skill check"`                                                                                                                                                                                                                                                                                                                     | snapshot shows the text in `textbox "Reason"`                                                                                                                                                            |
| Book           | `node $C click button Book`                                                                                                                                                                                                                                                                                                                                    | `"url"` ends `/dashboard/appointments`, `errors` empty                                                                                                                                                   |
| Find it        | `node $C fill "Search patient or doctor" "Helena Go"`                                                                                                                                                                                                                                                                                                          | `"url"` has `?q=Helena+Go`; snapshot has a `row` starting with that day and `10:00 AM Helena Go`, status `Scheduled`, like `row "Dec 30, 2026, 10:00 AM Helena Go Dr. Maria Cruz Status: Scheduled ..."` |
| Row written    | `<database.psql> -tAc "select to_char(a.scheduled_start at time zone 'Asia/Manila','YYYY-MM-DD HH24:MI'), a.appointment_status, (select string_agg(action, ',') from activity_log l where l.target_id = a.id::text) from appointments a join patients p on p.id = a.patient_id where p.full_name = 'Helena Go' and a.reason_for_visit = 'Verify skill check'"` | `<that day> 10:00\|Scheduled\|appointment.created`                                                                                                                                                       |

## Gotchas

- The date picker's day buttons are named like `Tuesday, December 22nd, 2026`; use **Go to the Next Month** to move.
- Time defaults to 10:00 AM, and picking another time does not reach the saved appointment yet: the button shows the
  new time but the booking is checked and saved at 10:00 (issue #14). Until that is fixed, keep 10:00 and pick a day
  with no seeded 10:00 appointment ("Conflicts with <patient> at this time" under the form means there is one).
- Double booking is blocked in the database, so a second run at the same slot fails: pick another day, or `reset`.
