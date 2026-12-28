# Record an invoice payment

`/dashboard/billing/invoices` lists invoices with outstanding totals; an invoice page shows its lines, total, paid,
balance and credits, and **Pay** records a payment that updates the status.

## Sub-features

- Billing tabs Invoices, Claims, Eligibility, LOA; Outstanding, Invoices and With balance totals; search, status
  filter, sort, Export CSV
- Invoice page: line items, Total, Paid, Balance, Credited, credit notes, Issue credit, Pay, Receipt

## How to get to it (user POV)

Sidebar **Billing**, then an invoice number; or a patient's chart, section **Billing**.

## Driving it with control.mjs

Preconditions: `login owner`. Seed invoice INV-0041 (Juan Dela Cruz) is Partially paid with PHP 400.00 left.

| Action       | Command                                                                                                                                                                                                                                                                                        | Proof                                                                                    |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| Open billing | `node $C click link Billing --in "navigation:Main"`                                                                                                                                                                                                                                            | `"url"` ends `/dashboard/billing/invoices`; snapshot has `paragraph: 1-9of9invoices`     |
| Open invoice | `node $C click link INV-0041`                                                                                                                                                                                                                                                                  | snapshot has `heading "INV-0041"`, `text: Partially paid`, Balance `PHP 400.00`          |
| Open payment | `node $C click button Pay`                                                                                                                                                                                                                                                                     | snapshot has `dialog "Record payment"` with Method `cash` and Amount `400.00`            |
| Record       | `node $C click button Record`                                                                                                                                                                                                                                                                  | snapshot has `text: ✓ Paid`, Balance `PHP 0.00`, toast "Payment recorded Juan Dela Cruz" |
| Row written  | `<database.psql> -tAc "select i.status, p.method, p.amount, (select string_agg(action, ',') from activity_log l where l.target_id in (i.id::text, p.id::text)) from invoices i join payments p on p.invoice_id = i.id where i.invoice_number = 'INV-0041' order by p.created_at desc limit 1"` | `paid\|cash\|400.00\|invoice.payment_recorded`                                           |
| Capture      | `node $C screenshot --name invoice-paid`                                                                                                                                                                                                                                                       | PNG of the paid invoice                                                                  |

## Gotchas

- On a patient chart `link Billing` also names the chart's Billing section, so scope it to the sidebar with
  `--in "navigation:Main"`.
- Once paid, **Pay** is disabled; a rerun needs another invoice with a balance (INV-0040 shows Issued but has no
  balance) or `reset`.
- Credit notes do not lower the balance: they are issued after payment, as refunds or adjustments.
- The invoice's **Activity** card shows "Payment recorded" right after **Record**; "No activity yet" there is a bug.
- **Receipt** is not mapped yet.
