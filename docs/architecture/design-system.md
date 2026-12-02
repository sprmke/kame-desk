# Design system audit: Vuexy → KameDesk

> **Reference only.** These are Vuexy's measured purple values. KameDesk replaced the purple with a blue palette: see `DESIGN.md` for the values in use.

Measured 2026-11-30 from the live Vuexy Nuxt demo-1 (login, analytics, user list, user view, landing; light/dark; 1440 and 375). Method: `design-system-extraction` skill + Playwright computed styles and Vuetify theme variables.

**We copy the system, not the product.** Public Sans (SIL OFL), Tabler Icons (MIT), ApexCharts (MIT). No Vuexy source, 3D art, or logo.

Plan with full PR map: [`../workflow/planned/vuexy-design-system-ground-up-redesign.md`](../workflow/planned/vuexy-design-system-ground-up-redesign.md). Tokens live in `apps/web/src/styles.css`.

## Color (light)

| Role                      | Value                        |
| ------------------------- | ---------------------------- |
| Primary                   | `#7367F0`                    |
| Primary darken-1 / strong | `#675DD8`                    |
| Secondary                 | `#808390`                    |
| Success                   | `#28C76F` (darken `#24B364`) |
| Info                      | `#00BAD1` (darken `#00A7BC`) |
| Warning                   | `#FF9F43` (darken `#E68F3C`) |
| Error                     | `#FF4C51` (darken `#E64449`) |
| Background                | `#F8F7FA`                    |
| Surface                   | `#FFFFFF`                    |
| Ink                       | `#2F2B3D`                    |

### Emphasis ladder (opaque on white)

| Token             | Opaque    | Use                                  |
| ----------------- | --------- | ------------------------------------ |
| `--text-heading`  | `#444050` | Headings, labels                     |
| `--text-body`     | `#6D6B77` | Body, table cells                    |
| `--text-subtle`   | `#8D8A94` | Large meta only (or use body for AA) |
| `--text-disabled` | `#ACAAB1` | Disabled, nav section titles         |
| `--border`        | `#E6E6E8` | Dividers                             |
| `--input`         | `#D1D0D4` | Field outline rest                   |

Tonal recipe: color at 16% over surface. Light-mode chip text uses darker `--*-on-tonal` for AA.

## Color (dark)

| Role                                        | Value                                                     |
| ------------------------------------------- | --------------------------------------------------------- |
| Background                                  | `#25293C`                                                 |
| Surface                                     | `#2F3349`                                                 |
| Ink                                         | `#E1DEF5`                                                 |
| Heading / body / subtle / disabled / border | `#CFCDE4` / `#ACABC1` / `#9191A8` / `#76778E` / `#44485E` |

Brand and semantic hues stay the same hex. Umbra for shadows: `rgb(19 17 32)`.

## Gradients (allowed only)

| Where            | Value                                                                                               |
| ---------------- | --------------------------------------------------------------------------------------------------- |
| Active sidebar   | `linear-gradient(270deg, rgba(115,103,240,.7) 0%, #7367F0 100%)` + `0 2px 6px rgba(115,103,240,.3)` |
| Landing hero     | `linear-gradient(138.18deg, #EAE8FD 0%, #FCE5E6 94.44%)`                                            |
| Landing headline | `linear-gradient(135deg, #28C76F, #5A4AFF 47.92%, #FF3739)` clipped to text                         |

## Typography (Public Sans)

| Style        | Size / lh | Weight | Tracking         |
| ------------ | --------- | ------ | ---------------- |
| h1           | 46 / 68   | 500    | normal           |
| h2           | 38 / 56   | 500    | normal           |
| h3           | 28 / 42   | 500    | normal           |
| h4           | 24 / 38   | 500    | normal           |
| h5           | 18 / 28   | 500    | normal           |
| h6           | 15 / 22   | 500    | normal           |
| body-1       | 15 / 22.5 | 400    | normal           |
| body-2       | 13 / 20   | 400    | normal           |
| caption      | 13 / 18   | 400    | 0.4px            |
| overline     | 12 / 14   | 400    | 0.8px, uppercase |
| button       | 15        | 500    | 0.43px           |
| label        | 13 / 15   | 400    | normal           |
| table header | 13 / 19.5 | 500    | 0.2px, uppercase |
| logo         | 22 / 24   | 700    | 0.25px           |
| chip         | 13 / 20   | 500    | normal           |

## Spacing and chrome

| Measure      | Value                                                    |
| ------------ | -------------------------------------------------------- |
| Sidebar      | 260px; nav item 38px, radius 6                           |
| Navbar       | floating 54px, top 16px, radius 6, surface 88% + blur    |
| Content      | padding 24px, max 1440px                                 |
| Card padding | 24px                                                     |
| Field        | 38px tall, radius 6                                      |
| Buttons      | heights 22 / 30 / 38 / 46 / 54                           |
| Chip sm / md | 24px r4 / 30px r6                                        |
| Table        | header 56px, row 50px (comfortable 48/42, compact 40/34) |

## Radius

`4` xs · `6` default · `8` md · `12` badge · `9999` full. Landing hero bottom 50px only.

## Elevation (umbra light `rgb(47 43 61)`)

| Token | Value                        | Use                       |
| ----- | ---------------------------- | ------------------------- |
| xs    | `0 1px 6px / .10`            | chips, alert icon         |
| sm    | `0 2px 8px / .12`            | sidebar, navbar           |
| md    | `0 3px 12px / .14`           | cards                     |
| lg    | `0 4px 18px / .16`           | menus, dialogs            |
| xl    | `0 5px 30px / .18`           | command palette           |
| color | `0 2px 6px rgb(color / .30)` | solid buttons, active nav |

## Component anatomy (summary)

- **Card:** white, r6, shadow-md, no border; header h5 + optional subtitle; body 24px.
- **Stat card:** label, h4 value, delta, tonal 42px avatar.
- **List card:** filters, toolbar, table, footer + pagination.
- **Detail:** profile 4/12 + pill tabs 8/12.
- **Buttons:** solid / tonal / outlined / text / icon × six colors.
- **Chips:** tonal label, optional leading dot.
- **Inputs:** outlined 38px, label above, focus 2px primary.
- **Tabs:** pill (solid active + shadow) or underline. Phone screens with more than four tabs use a full-width section picker.
- **Quick search:** top-anchored dialog on `lg+`, 85dvh bottom sheet on phones, sticky search field, grouped results, keyboard navigation, and a 44px action footer. The page behind is scroll-locked and dimmed, including the app header.
- **Responsive chrome:** buttons, inputs, selects, menus, and list controls reach 44px below `lg`; tables fall back to the list view and status controls stack under the row text.

## Libraries

Public Sans, `@tabler/icons-react`, ApexCharts (Vuexy theme module), FullCalendar restyled. Vuetify not used; anatomy rebuilt on Radix + shadcn.

## Appendix: TailAdmin (historical)

Phases 42–43 extracted TailAdmin indigo (`#465FFF`) and IBM Plex. That system is retired by Phases 48–57. Do not copy TailAdmin values into new work.
