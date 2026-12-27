# Patients list and chart

`/dashboard/patients` lists the clinic's patients with search, sort and paging; a row opens the patient chart at
`/dashboard/patients/$id` with allergies, demographics, eligibility and section tabs.

## Sub-features

- List: Search (name, contact, ID, kept in `?q=`), Sort, Items per page, list view, Import, New patient
- Chart: allergy alert, Demographics, Membership, Eligibility; sections Overview, Records, Timeline, Prescriptions,
  Billing, Documents, Activity; actions Document, Invoice, Rx, Book

## How to get to it (user POV)

Sidebar **Patients** (bottom bar **Patients** on phone), then click a patient's name.

## Driving it with control.mjs

Preconditions: `login owner`.

| Action     | Command                                                       | Proof                                                                                                         |
| ---------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Open       | `node $C click link Patients`                                 | `"url"` ends `/dashboard/patients`; snapshot has `paragraph: 1-19of19patients`                                |
| Search     | `node $C fill Search "Maria Santos"`                          | `"url"` has `?q=Maria+Santos`; snapshot has `paragraph: 1-1of1patients`                                       |
| Open chart | `node $C click cell "Maria Santos"`                           | `"url"` is `/dashboard/patients/<uuid>`; snapshot has `heading "Maria Santos"` and an `alert` with Penicillin |
| Capture    | `node $C screenshot --name patient-chart`, then `--width 375` | two PNGs; at 375 the sections become a select and the bottom bar shows                                        |

## Gotchas

- "Search" names more than one element (the header's `button "Search ⌘K"` too); `fill Search` picks the one visible
  field. If it reports two matches, use the placeholder: `fill "Search name, contact, ID" "Maria Santos"`.
- The archived seed patient is not listed, so the database has 20 and the list says 19.
