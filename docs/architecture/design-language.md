# Design language (KameDesk / Vuexy)

Closed decisions for the ground-up redesign. Full measured audit: [`design-system.md`](./design-system.md). Plan: [`../workflow/planned/vuexy-design-system-ground-up-redesign.md`](../workflow/planned/vuexy-design-system-ground-up-redesign.md).

## Product

- **Name:** KameDesk (UI wordmark, landing, auth welcome).
- **Art:** Our own product mark and code-drawn vignettes / real seed screenshots. No Vuexy assets.
- **Deploy:** No production web deploy until Phase 57 release gate (deskwave then).

## Decisions (D1–D14)

| #   | Decision                                                                                                                                                                                                                                                                  |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Primary and solid text-bearing fills `#2F74B3` (WCAG AA). Light sky accent `#4B97DE` for logo tile, selected menu, rings, and charts (no text on it).                                                                                                                     |
| D2  | Tonal chips keep 16% tint; light-mode text uses `--*-on-tonal` AA shades. Dark uses exact Vuexy hue.                                                                                                                                                                      |
| D3  | Public Sans everywhere UI; IBM Plex Mono only for raw document/audit previews.                                                                                                                                                                                            |
| D4  | Body 15/22.5; inputs 16px below `sm`.                                                                                                                                                                                                                                     |
| D5  | Tabler Icons via `@/components/icons`.                                                                                                                                                                                                                                    |
| D6  | Cards on `#F3F7FB`, 24px gutters and padding, max 1440px. No card-in-card; outlined inner panel OK. Detail overview sections (demographics, medical, vitals, etc.) use `DetailSection` raised cards with divided headers. Never leave form blocks floating on the canvas. |
| D7  | Sidebar 260px at `xl`; 71px rail at `lg`; bottom tab bar below `lg`.                                                                                                                                                                                                      |
| D8  | Gradients only: active sidebar item, landing hero, auth illustration panel.                                                                                                                                                                                               |
| D9  | Sentence case. No CSS capitalize on buttons. No emoji.                                                                                                                                                                                                                    |
| D10 | `/` is a public landing page; signed-in users go to `/dashboard`.                                                                                                                                                                                                         |
| D11 | No fabricated social proof on public pages.                                                                                                                                                                                                                               |
| D12 | Own mark and illustrations.                                                                                                                                                                                                                                               |
| D13 | No prod web deploy until Phase 57 gate.                                                                                                                                                                                                                                   |
| D14 | Product name **KameDesk**.                                                                                                                                                                                                                                                |
| D15 | Dashboard navbar is **fixed** (flush, 64px, bottom border). Not the floating blurred card.                                                                                                                                                                                |

## Status → Vuexy color

| Status          | Color     | Chip               |
| --------------- | --------- | ------------------ |
| Scheduled       | secondary | tonal + hollow dot |
| Confirmed       | primary   | tonal + dot        |
| Arrived         | warning   | tonal + dot        |
| In consultation | info      | tonal + filled dot |
| Completed       | success   | tonal + check      |
| Cancelled       | secondary | tonal + strike     |
| No show         | error     | tonal + x          |
| Rescheduled     | info      | tonal + arrow      |

Categorical appointment types: primary, info, success, warning, secondary. Never error for type.

## Page templates

| Template            | Use                                            |
| ------------------- | ---------------------------------------------- |
| `DashboardTemplate` | Dashboard 12-col card grid                     |
| `ListTemplate`      | List screens (filters, toolbar, table, footer) |
| `DetailTemplate`    | Profile 4/12 + tabbed content 8/12             |
| `EditorTemplate`    | Form 8–9/12 + sticky action card               |
| `PreviewTemplate`   | Printable 9/12 + actions 3/12                  |
| `SettingsTemplate`  | Vertical pill nav 3/12 + content 9/12          |
| `AuthTemplate`      | Illustration + 450px form                      |
| `WizardTemplate`    | Stepper + step card + footer nav               |
| `FrontTemplate`     | Landing, pricing, public shells                |
| `MiscTemplate`      | 404, Forbidden                                 |

## Kept from prior language

Accessibility, clinical safety, and data-display rules stay: tabular nums for columns/timers/money, WCAG AA, status on two channels, live elapsed wait, identity disambiguation, empty/loading/error states, `Intl` formatting, touch ≥44px, motion ceiling, no PHI in logs.

## Retired taste rules

Anti-violet, no pastel icon chips, no KPI card rows, no gradients (except D8), cards-as-last-resort, Lucide bans tied to TailAdmin. See plan §8.
