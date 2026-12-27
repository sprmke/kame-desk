# Waiting room check-in

`/dashboard/waiting-room` is today's live queue in four columns (Scheduled, Arrived, In consultation, Completed). The
button on a card moves the visit one step forward; below `lg` the columns become tabs.

## Sub-features

- Columns with counts, one-tap forward button per card, drag and drop between columns (desktop), Walk-in
- Wait badges, Live indicator, phone tabs Scheduled, Arrived, In consult, Done

## How to get to it (user POV)

Sidebar **Waiting room** (bottom bar **Waiting** on phone), or **Waiting now** on the dashboard. Reception lands here
after sign-in.

## Driving it with control.mjs

Preconditions: `login owner` (or `login reception`), width 1280, seed from today (`doctor` has no "seeded on"
warning). Check in needs a seed run Monday to Saturday; Move to consultation works every day.

| Action               | Command                                                                                                                                                                                                                                                                                                                                                                                                                   | Proof                                                                                                                                                                                                  |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Open                 | `node $C click link "Waiting room"`                                                                                                                                                                                                                                                                                                                                                                                       | `"url"` ends `/dashboard/waiting-room`; snapshot has `text: Scheduled 3`, `text: Arrived 3`                                                                                                            |
| Check in             | `node $C click button Arrived --in "button:Patricia Lim"`                                                                                                                                                                                                                                                                                                                                                                 | snapshot has `text: Scheduled 2`, `text: Arrived 4`, Patricia Lim's card now offers `button "In Consultation"`                                                                                         |
| Row written          | `<database.psql> -tAc "select a.current_visit_status, (select count(*) from visit_status_events e where e.appointment_id = a.id), (select string_agg(action, ',') from activity_log l where l.target_id = a.id::text) from appointments a join patients p on p.id = a.patient_id where p.full_name = 'Patricia Lim' and (a.scheduled_start at time zone 'Asia/Manila')::date = (now() at time zone 'Asia/Manila')::date"` | `Arrived\|1\|…visit.status_changed`                                                                                                                                                                    |
| Move to consultation | `node $C click button "In Consultation" --in "button:Maria Santos"`                                                                                                                                                                                                                                                                                                                                                       | Maria Santos's card is under `text: In consultation 2` and offers `button "Completed"`; the row query above with `'Maria Santos'` gives `In Consultation\|2\|appointment.created,visit.status_changed` |
| Capture              | `node $C screenshot --name waiting-room --matrix`                                                                                                                                                                                                                                                                                                                                                                         | six PNGs (375, 820, 1440, light and dark); at 375 a `tablist "Visit status"` replaces the columns                                                                                                      |

## Gotchas

- Every card offers the same button name (Arrived, In Consultation, Completed), so scope it with `--in "button:<patient>"`.
  At 375 the cards are not buttons: switch to 1280 to move a specific card.
- The seed queue follows the weekday it ran: Monday to Friday gives three Scheduled (Patricia Lim, Ramon Aquino,
  Juan Dela Cruz), Saturday one (Patricia Lim), Sunday none (only Maria Santos, Ana Reyes, Elena Mendoza).
- The seed queue is for the day the seed ran. On a later day the queue is empty: `down`, `reset`, `up`.
- Drag and drop is not driven by `control.mjs`; the button calls the same endpoint.
