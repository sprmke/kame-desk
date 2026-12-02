# Ground-up redesign on the Vuexy design system

**Status:** Phases 48–57 Done (R30 prod hold). Fidelity polish continues on `sprmke/redesign-app-ui-vuexy` (density, calendar TZ, radii). Supersedes Phases 44 to 47 of [`professional-design-overhaul-anti-slop.md`](./professional-design-overhaul-anti-slop.md).
**Owner decision:** Mike, 2026-11-30: rebuild the whole `apps/web` UI on the design system of the Vuexy admin template (purple primary with orange and pink accents, Public Sans, Vuexy spacing, radius, shadows and layout), from the landing page through every authenticated screen. Full freedom to re-layout and restructure. Functionality must not change.
**Resolved (Mike, 2026-11-30):** Product name **KameDesk**. Own art only (no Vuexy license assets). Hold production web deploy until Phase 57 release gate.
**Reference:** <https://demos.pixinvent.com/vuexy-nuxtjs-admin-template/demo-1/dashboards/analytics> (Vuexy Nuxt, demo-1, Vuetify 3 based).
**Scope:** Presentation layer of `apps/web`, plus the design docs, rules, skills and checks that govern it. No API, schema, RBAC or business-logic changes.
**Phases:** 48 to 57 (new). Tracker row added to `docs/phases/README.md` when execution starts.

activity-log: N/A. Presentation-only plan, no clinic, patient or appointment writes.

---

## 0. Read this first

1. **Target.** The request was dictated and mentions "Stripe", "Game Finance" and "Kamehance" in places. Those read as carry-over from a kame-finance prompt. This plan targets **Kame Desk (DoctorDesk, this repo)** with **Vuexy** as the reference, which is what the request title and link say.
2. **This reverses the last design plan on purpose.** The Phase 42 to 47 plan diagnosed the old UI as "a design system extracted from a template (TailAdmin), not designed", banned indigo and violet, banned pastel icon chips, KPI card rows and gradients, and made cards a last resort. Vuexy is built from exactly those things. Mike's newer, dated decision wins (AGENTS.md "Which rules win"). Section 8 lists which old rules are retired and which survive because they are accessibility, clinical safety or data correctness, not taste.
3. **Recreate the system, do not copy the product.** Vuexy is a commercial ThemeForest template by Pixinvent. We copy its _design system_ (colors, type scale, spacing, radius, elevation, component anatomy, layout grammar) into our own React/Tailwind code. We do **not** copy its Vue/SCSS source, its 3D character illustrations, background images, logo, or demo copy. Everything we adopt from its stack is openly licensed: Public Sans (SIL OFL), Tabler Icons (MIT), ApexCharts (MIT, already in our deps).
4. **The extraction is already done** (Section 2). Values in this plan were measured from the live demo on 2026-11-30 with Playwright (computed styles, Vuetify theme variables, compiled CSS rules) at 1440px and 375px, light and dark. Reference screenshots: `.playwright-mcp/vuexy/` (gitignored, local only).

### Decisions (agent defaults, reversible by one token or one component)

| #   | Decision                                                                                                                                                                                                          | Why                                                                                                                                                                              |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| D1  | Primary is Vuexy `#7367F0` exactly. Solid primary surfaces that carry text smaller than 18.66px bold use Vuexy's own `primary-darken-1` `#675DD8`.                                                                | `#7367F0` with white 15px text is 4.26:1 and fails WCAG AA. `#675DD8` is 5.08:1 and is Vuexy's own hover shade, so the look holds. One token (`--primary-strong`) flips it back. |
| D2  | Tonal chips and tonal buttons keep Vuexy's 16% tint background. In light mode their text uses an AA-passing shade of the same hue (`--<color>-on-tonal`). Dark mode uses the exact Vuexy color.                   | Vuexy's success/warning/info tonal chips are about 2:1. Status chips are clinical status, so AA is non-negotiable here.                                                          |
| D3  | Public Sans for all UI text and numbers (with `tabular-nums` where numbers align). IBM Plex Mono stays only for raw document/audit previews. IBM Plex Sans is removed.                                            | Exact Vuexy face. Mono is functional, not decorative.                                                                                                                            |
| D4  | Base body 15px/22.5px like Vuexy. Inputs are 16px below `sm` only.                                                                                                                                                | 16px stops iOS Safari zooming on focus. Desktop matches Vuexy exactly.                                                                                                           |
| D5  | Tabler Icons (`@tabler/icons-react`, MIT) replace `lucide-react`, through one barrel `@/components/icons`.                                                                                                        | Vuexy uses Tabler. One barrel keeps one concept to one icon.                                                                                                                     |
| D6  | Card-based layout on a `#F8F7FA` canvas, 24px gutters, 24px card padding, max content width 1440px. No card inside a card; an outlined inner panel (1px border, 6px radius, no shadow) is allowed, as Vuexy does. | Vuexy layout grammar.                                                                                                                                                            |
| D7  | Sidebar: 260px at `xl` (1280px and up); collapsed 71px icon rail with hover-expand at `lg` (1024 to 1279px); below `lg` the existing bottom tab bar plus a Vuexy-style drawer.                                    | Vuexy overlays its nav below 1280px. We keep our bottom tab bar because the mobile shell e2e and CLAUDE.md require it.                                                           |
| D8  | Gradients only in three places: the active sidebar item (Vuexy's 270deg primary gradient), the landing page hero, and the auth illustration panel. None on clinical, billing or data surfaces.                    | Keeps the Vuexy signature without decorating patient data.                                                                                                                       |
| D9  | Sentence case labels. No CSS `text-transform: capitalize` on buttons. No emoji in UI (Vuexy's "Welcome 👋" becomes plain text).                                                                                   | `human-copy.mdc` and `ui-minimal-copy.mdc` still apply.                                                                                                                          |
| D10 | `/` becomes a public landing page for signed-out visitors. Signed-in visitors still redirect to `/dashboard`.                                                                                                     | Mike asked for a landing page; today `/` only redirects. Login, register and pricing flows are unchanged.                                                                        |
| D11 | No fabricated social proof on public pages: no fake reviews, customer logos, team photos or usage stats.                                                                                                          | Vuexy's landing has these. Publishing invented ones would mislead clinics.                                                                                                       |
| D12 | Our own product mark and our own illustrations (code-drawn UI vignettes and real screenshots of our app with seed data).                                                                                          | Licensing (Section 0.3).                                                                                                                                                         |
| D13 | PRs go straight to `main` in dependency order, each small and reviewed. No production web deploy until Phase 57's release gate passes.                                                                            | `main` does not auto-deploy kame-desk (CI only), so a half-redesigned `main` is safe; production is not.                                                                         |
| D14 | Product name in the UI is **KameDesk**.                                                                                                                                                                           | Mike, 2026-11-30. Internal package/event ids may still say doctordesk.                                                                                                           |

### Needs from you

All resolved 2026-11-30: KameDesk, own art, hold prod deploy until Phase 57.

---

## 1. What we are replacing

| Area            | Today                                                                                               | After                                                                                                                                                   |
| --------------- | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Tokens          | `apps/web/src/styles.css`: TailAdmin indigo ramp (`#465FFF`), Tailwind-gray neutrals, IBM Plex Sans | Vuexy theme: `#7367F0` primary, ink `rgb(47 43 61)` emphasis ladder, `#F8F7FA` canvas, Public Sans, Vuexy elevation scale                               |
| Shell           | `AppSidebar` + `AppHeader` + `DashboardShell`, **fixed** 64px navbar (D15)                          | Vuexy vertical nav (sections, groups, gradient active pill); KameDesk uses fixed flush navbar (not floating card) with search, notifications, user menu |
| Layout grammar  | "Escalation ladder", cards last resort, dense rows                                                  | Cards on a tinted canvas, stat card rows, list card (filters, toolbar, table, footer), detail split (profile column plus tabbed content)                |
| Icons           | `lucide-react` in 97 files                                                                          | Tabler Icons via `@/components/icons`                                                                                                                   |
| Charts          | ApexCharts (1 chart)                                                                                | ApexCharts with a Vuexy chart theme (bar, area sparkline, radial gauge, donut)                                                                          |
| Entry           | `/` redirects; split auth with a flat primary panel                                                 | Landing page; Vuexy split auth (illustration left, 450px form right)                                                                                    |
| Size of the job | 306 `.tsx` files, about 28.5k lines in `apps/web/src`; 95 route files, about 60 live screens        | Every live screen re-laid out; hidden Phase 2 screens get the token cascade only                                                                        |

Style is already almost fully token-driven (0 hard-coded hex, 0 `gray-*` classes, 12 `brand-*` and 57 semantic-ramp class uses), so the token swap in Phase 48 repaints most of the app at once. The layout work is what takes the time.

---

## 2. Extracted Vuexy design system (measured 2026-11-30)

Method: `design-system-extraction` skill. Playwright against the live demo (login, Analytics dashboard, User list, User view, Landing page), dark mode forced through the `vuexy-theme-demo-1` cookie, 375px mobile pass. Vuetify theme variables read from `:root`, `.v-theme--light`, `.v-theme--dark`; component rules read from the compiled CSS; real element styles read with `getComputedStyle`.

### 2.1 Color: light theme

| Role                                       | Value                        | Vuetify source                                |
| ------------------------------------------ | ---------------------------- | --------------------------------------------- |
| Primary                                    | `#7367F0` rgb(115,103,240)   | `--v-theme-primary`                           |
| Primary darken-1 (hover, chips on primary) | `#675DD8`                    | `--v-theme-primary-darken-1`                  |
| Secondary                                  | `#808390`                    | `--v-theme-secondary`                         |
| Success                                    | `#28C76F` (darken `#24B364`) | `--v-theme-success`                           |
| Info                                       | `#00BAD1` (darken `#00A7BC`) | `--v-theme-info`                              |
| Warning (the orange)                       | `#FF9F43` (darken `#E68F3C`) | `--v-theme-warning`                           |
| Error (the pink-red)                       | `#FF4C51` (darken `#E64449`) | `--v-theme-error`                             |
| Background (canvas)                        | `#F8F7FA`                    | `--v-theme-background`                        |
| Surface (cards, nav, menus)                | `#FFFFFF`                    | `--v-theme-surface`                           |
| Ink (on-surface)                           | rgb(47,43,61) = `#2F2B3D`    | `--v-theme-on-surface`                        |
| Border                                     | ink at 12%                   | `--v-border-color`, `--v-border-opacity: .12` |

**Emphasis ladder (the core of the Vuexy look).** Text is ink at fixed opacities. Opaque equivalents over white match Vuexy's Bootstrap edition values, so we store the opaque values and avoid alpha stacking:

| Token                | Opacity    | Opaque on white                 | Use                                                                                                                          |
| -------------------- | ---------- | ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `--text-heading`     | 0.90       | `#444050`                       | Headings, table body emphasis, labels                                                                                        |
| `--text-body`        | 0.70       | `#6D6B77` (5.2:1)               | Body, table cells, secondary text                                                                                            |
| `--text-subtle`      | 0.55       | `#8D8A94` (3.4:1)               | Card subtitles in Vuexy. **Only text 18.66px bold or larger, or non-essential meta.** Small subtitles use `--text-body` (AA) |
| `--text-disabled`    | 0.40       | `#ACAAB1`                       | Disabled, placeholders, nav section titles                                                                                   |
| `--border`           | 0.12       | `#E6E6E8`                       | Dividers, table rules, outlined panels                                                                                       |
| Field outline (rest) | about 0.22 | `#D1D0D4` (measure in Phase 48) | Input outline at rest, ink at 0.6 on hover, primary 2px on focus                                                             |

**State overlays** (Vuetify): hover 0.06, focus 0.10, selected 0.08, activated and tonal 0.16, pressed 0.14, dragged 0.10, scrim 0.5 (dark 0.6), disabled 0.4.

**Tonal recipe** (chips, avatars, tonal buttons, alert icons): background = color at 16% over surface, text and icon = the color. `color-mix(in srgb, var(--c) 16%, transparent)`. Measured on chips and avatars (`underlay opacity .16`).

### 2.2 Color: dark theme

| Role                                                                           | Value                                                           |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| Background                                                                     | `#25293C` rgb(37,41,60)                                         |
| Surface                                                                        | `#2F3349` rgb(47,51,73)                                         |
| Ink                                                                            | rgb(225,222,245) = `#E1DEF5`                                    |
| Heading 0.9 / body 0.7 / subtle 0.55 / disabled 0.4 / border 0.12 over surface | `#CFCDE4` / `#ACABC1` / `#9191A8` / `#76778E` / `#44485E`       |
| Brand and semantic colors                                                      | Same hex as light                                               |
| Shadow umbra                                                                   | rgb(19,17,32), opacities xs .16, sm .18, md .20, lg .22, xl .24 |
| Navbar                                                                         | surface at 88% with blur                                        |

### 2.3 Gradients (the "purple, orange, pink" moments)

| Where                           | Value                                                                                                                        |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Active sidebar item             | `linear-gradient(270deg, rgba(115,103,240,.7) 0%, #7367F0 100%)` + shadow `0 2px 6px rgba(115,103,240,.3)`                   |
| Landing hero background (light) | `linear-gradient(138.18deg, #EAE8FD 0%, #FCE5E6 94.44%)`, hero bottom radius 50px                                            |
| Landing headline text           | `linear-gradient(135deg, #28C76F, #5A4AFF 47.92%, #FF3739)` clipped to text (Vuexy animates it; we keep it static)           |
| Vuexy "Buy now" pill            | `linear-gradient(-45deg, #FFA63D, #FF3D77, #338AFF, #3CF0C5)` animated 12s (reference only; at most one upgrade CTA, static) |

### 2.4 Typography (Public Sans, weights 300 to 700 loaded)

| Style                                     | Size / line-height | Weight | Letter-spacing   | Color           |
| ----------------------------------------- | ------------------ | ------ | ---------------- | --------------- |
| h1                                        | 46 / 68            | 500    | normal           | heading         |
| h2 (big KPI numbers)                      | 38 / 56            | 500    | normal           | heading         |
| h3                                        | 28 / 42            | 500    | normal           | heading         |
| h4 (page titles, stat values, auth title) | 24 / 38            | 500    | normal           | heading         |
| h5 (card titles)                          | 18 / 28            | 500    | normal           | heading         |
| h6                                        | 15 / 22            | 500    | normal           | heading         |
| body-1 (base)                             | 15 / 22.5          | 400    | normal           | body            |
| body-2                                    | 13 / 20            | 400    | normal           | body            |
| caption                                   | 13 / 18            | 400    | 0.4px            | disabled        |
| overline                                  | 12 / 14            | 400    | 0.8px, uppercase | heading         |
| button                                    | 15                 | 500    | 0.43px           | on-color        |
| label (form)                              | 13 / 15            | 400    | normal           | heading         |
| table header                              | 13 / 19.5          | 500    | 0.2px, uppercase | heading         |
| nav item                                  | 15 / 22.5          | 400    | normal           | heading         |
| nav section title                         | 13 / 18            | 400    | 0.4px, uppercase | disabled        |
| logo wordmark                             | 22 / 24            | 700    | 0.25px           | heading         |
| chip                                      | 13 / 20            | 500    | normal           | color           |
| tooltip                                   | 13 / 1.6           | 400    | normal           | surface on dark |
| Landing hero title                        | 42 / 48            | 800    | normal           | gradient        |

### 2.5 Spacing and layout (4px base)

| Measure                      | Value                                                                                                |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| Sidebar width                | 260px; header 62px tall (padding 20/2/20/8, margin 0 12px)                                           |
| Nav item                     | 38px tall, radius 6, padding 0 12px, margin 0 12px, 6px gap between items                            |
| Nav section title            | margin 16px 12px 6px                                                                                 |
| Navbar                       | floating, 54px tall, 16px from top, padding 0 24px, radius 6, surface at 88% plus blur, shadow sm    |
| Content                      | padding 24px, starts 16px below navbar, boxed max width 1440px                                       |
| Grid                         | 12 columns, 24px gutters, 24px row gap                                                               |
| Card padding                 | 24px (`v-card-item`, `v-card-text`); dialog 24px                                                     |
| Field                        | 38px tall, input padding 7px 14px, radius 6                                                          |
| Buttons (x-small to x-large) | heights 22 / 30 / 38 / 46 / 54; padding-x 12 / 16 / 20 / 24 / 28; font 11 / 13 / 15 / 17 / 19        |
| Icon button                  | 38px square default                                                                                  |
| Avatar                       | 38 (navbar, round), 42 (stat card tonal, radius 6), 24 to 26 (inline tonal), 30 (alert icon box)     |
| Chip                         | small 24px (padding 0 10px, radius 4), default 30px (padding 0 8px, radius 6)                        |
| Table                        | header 56px, row 50px (comfortable 48/42, compact 40/34), cell padding 0 16px, checkbox column first |
| Pagination                   | 38px squares, radius 6, tonal secondary, active solid primary                                        |
| Footer                       | 24px padding, caption text, links primary                                                            |

### 2.6 Radius

| Token                | Value  | Use                                                                                    |
| -------------------- | ------ | -------------------------------------------------------------------------------------- |
| `--radius-xs`        | 4px    | Label chips, tooltips, select menus, compact alerts                                    |
| `--radius` (default) | 6px    | Cards, buttons, fields, menus, dialogs, nav items, rounded avatars, pagination, navbar |
| `--radius-md`        | 8px    | Default alerts, landing navbar                                                         |
| `--radius-badge`     | 12px   | Count badges                                                                           |
| `--radius-full`      | 9999px | Round avatars, dots, switches                                                          |
| Landing hero bottom  | 50px   | Landing only                                                                           |

### 2.7 Elevation (light umbra `rgb(47 43 61)`, dark `rgb(19 17 32)`)

| Token            | Light value                      | Use                                   |
| ---------------- | -------------------------------- | ------------------------------------- |
| `shadow-xs`      | `0 1px 6px rgb(47 43 61 / .10)`  | Raised chips, alert icon box          |
| `shadow-sm`      | `0 2px 8px rgb(47 43 61 / .12)`  | Sidebar, navbar                       |
| `shadow-md`      | `0 3px 12px rgb(47 43 61 / .14)` | **Cards** (default)                   |
| `shadow-lg`      | `0 4px 18px rgb(47 43 61 / .16)` | Menus, dialogs, popovers              |
| `shadow-xl`      | `0 5px 30px rgb(47 43 61 / .18)` | Command palette, sheets               |
| `shadow-<color>` | `0 2px 6px rgb(<color> / .30)`   | Solid buttons and the active nav item |

No borders on cards. Elevation alone separates surface from canvas, which is why the canvas is tinted.

### 2.8 Motion

| What                          | Value                                                                                                                   |
| ----------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Buttons (bg, shadow)          | 135ms                                                                                                                   |
| Field outline and label       | 150ms `cubic-bezier(.4,0,.2,1)`                                                                                         |
| Card shadow, table row height | 280ms `cubic-bezier(.4,0,.2,1)`                                                                                         |
| Sidebar width (collapse)      | 250ms ease-in-out                                                                                                       |
| Tooltip                       | enter 150ms `cubic-bezier(0,0,.2,1)`, leave 75ms `cubic-bezier(.4,0,1,1)`                                               |
| Our ceiling (kept)            | Route change 180ms or none; nothing over 300ms; `prefers-reduced-motion` honored; hover effects behind `(hover: hover)` |

### 2.9 Component anatomy (what each Vuexy part looks like)

- **Card:** white, radius 6, shadow-md, no border. Header: title h5 (18/500) plus subtitle (15, subtle, use body for AA), optional kebab menu (tabler dots-vertical) top right. Body 24px.
- **Stat card (horizontal):** label (15, heading), value h4 plus a colored delta (`+29%` success or error), caption under it; 42px tonal rounded avatar with a 26px icon top right. Four across at `lg`, two at `md`, one on mobile.
- **Hero card:** solid primary card, white text, primary-darken chips for inline numbers, carousel dots, right-side illustration.
- **List card:** "Filters" card title, a row of selects, divider, toolbar (per-page select, search field, tonal secondary Export, solid primary Add), table, footer "Showing 1 to 10 of 50 entries" plus pagination.
- **Detail page:** left column (4 of 12) profile card: big avatar, name h5, role chip, two tonal-icon quick stats, "Details" heading, divider, label/value lines, Edit (solid) and Suspend (tonal error) buttons; second card below (plan or summary). Right column (8 of 12): pill tabs (solid primary active with shadow, icon plus label), then cards: a table card and a timeline card.
- **Timeline:** colored dots (primary, success, info), title 15/500 heading, time right in caption, body text, optional attachment chip, connector line ink 12%.
- **Chips:** tonal, label shape (radius 4), 24px, 13/500. Status chips add a leading dot in our version (two channels).
- **Buttons:** solid (color fill, color shadow), tonal (16% tint, no shadow), outlined (1px color border), text, icon. Six colors.
- **Inputs:** outlined, 38px, label above the field (13px), placeholder disabled ink, focus 2px primary outline. Selects, autocomplete, date picker, textarea follow suit.
- **Tabs:** pill tabs (primary solid active with shadow-primary) and underline tabs (2px primary indicator).
- **Menus and dialogs:** radius 6, shadow-lg, 24px padding, close icon button top right.
- **Alerts:** tonal, radius 6 to 8, 30px icon box (radius 6, solid color, white icon), title 18/500.
- **Navbar dropdowns:** notifications list (tonal avatar, title, subtitle, time, unread dot, "Mark all read", "View all" button), user menu (avatar header with name and role, items with icons, Logout as solid error button).
- **Mobile (375px):** navbar keeps hamburger, search, theme, notifications, avatar; cards stack one per row; tables scroll inside their card.

### 2.10 Libraries confirmed

| Library                                       | Vuexy use    | License                | Us                                                               |
| --------------------------------------------- | ------------ | ---------------------- | ---------------------------------------------------------------- |
| Public Sans                                   | All text     | SIL OFL 1.1            | Adopt                                                            |
| Tabler Icons (`tabler-*` classes via Iconify) | All icons    | MIT                    | Adopt as `@tabler/icons-react`                                   |
| ApexCharts                                    | All charts   | MIT                    | Already installed; add a Vuexy theme                             |
| FullCalendar                                  | Calendar app | MIT (standard plugins) | Already installed; restyle                                       |
| Vuetify 3                                     | Components   | MIT                    | Not used (we are React). We rebuild anatomy on Radix plus shadcn |

---

## 3. Research: agent skills for extracting and applying a design system

Searched skills.sh, the Vercel agent-skills registry, GitHub and npm on 2026-11-30.

| Skill or tool                                                | Source                                                            | What it does                                                                                  | Verdict                                                                                                                                        |
| ------------------------------------------------------------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| `design-system-extraction`                                   | This repo (`.agent/skills/`)                                      | Crawl, pull CSS, read computed styles, force dark mode, write tokens plus component inventory | **Used for Section 2.** Best fit: it outputs a portable token spec, not adjectives                                                             |
| `frontend-design`                                            | Anthropic (installed plugin)                                      | Intentional visual direction for new UI                                                       | Use while building screens                                                                                                                     |
| `web-design-guidelines`                                      | vercel-labs/agent-skills (installed in `~/.agents/skill-library`) | Audits UI against web interface guidelines (a11y, UX)                                         | Use in each screen PR's self-check                                                                                                             |
| `vercel-react-best-practices`, `vercel-composition-patterns` | vercel-labs (installed)                                           | React performance and component composition                                                   | Use for primitives (Phase 49)                                                                                                                  |
| `dataviz`                                                    | Installed skill                                                   | Chart forms, palettes, stat tiles                                                             | Use for Today, Insights and billing charts                                                                                                     |
| `ui-ux-pro-max`, `design-system`, `ui-styling`               | Installed library skills                                          | Token systems, shadcn plus Tailwind styling                                                   | Optional reference                                                                                                                             |
| `components`, `motion`, `mobile-responsive`, `design-review` | This repo                                                         | Our UI conventions                                                                            | Update in Phase 48, then use on every PR                                                                                                       |
| `designlang` (`npx designlang <url>`)                        | npm, MIT                                                          | Headless crawl, emits W3C DTCG tokens, Tailwind and CSS variables                             | Optional one-time cross-check of Section 2 (login and landing pages only; dashboards need a session). Run in a scratch folder, pin the version |
| `dembrandt`                                                  | GitHub, MIT CLI plus MCP                                          | Same idea as designlang                                                                       | Skip (overlaps designlang)                                                                                                                     |
| `jezweb/claude-skills` `design-system`                       | skills.sh                                                         | Site or screenshot to `DESIGN.md`                                                             | Skip. Section 2 is more precise (measured values, dark mode, AA math)                                                                          |
| `arvindrk/extract-design-system`                             | skills.sh                                                         | Site to `tokens.json` / `tokens.css`                                                          | Skip (same reason)                                                                                                                             |
| `impeccable` (`pbakaus/impeccable`)                          | GitHub, Apache-2.0                                                | Design commands (`/audit`, `/polish`) and a slop detector                                     | Optional for `/audit` passes only. Its taste rules would fight "match Vuexy", so do not adopt its rubric                                       |
| shadcn official skill (`pnpm dlx skills add shadcn/ui`)      | shadcn-ui/ui                                                      | Project-aware shadcn context from `components.json`                                           | Optional. Its page warns it runs shell directives: read it before installing                                                                   |

Decision: no new installs are required. The local set covers extraction, building, charts and review. If Mike wants a second opinion on the tokens, run `designlang` once against the Vuexy login and landing pages in the scratchpad and diff against Section 2.

---

## 4. Translating Vuexy to our stack

Stack stays: React 19, TanStack Start, Tailwind v4 `@theme`, shadcn/ui primitives on Radix, `cva`, framer-motion (scoped), ApexCharts, FullCalendar, dnd-kit, TipTap, sonner.

### 4.1 Token layer (`apps/web/src/styles.css`, Phase 48)

Sketch of the shape, not final code:

```css
@theme {
  --font-sans:
    "Public Sans", ui-sans-serif, system-ui, -apple-system, "Segoe UI",
    sans-serif;
  --font-mono: "IBM Plex Mono", ui-monospace, monospace;

  --color-primary-500: #7367f0; /* brand */
  --color-primary-600: #675dd8; /* darken-1, solid text-bearing fills (D1) */
  --color-secondary-500: #808390;
  --color-success-500: #28c76f;
  --color-info-500: #00bad1;
  --color-warning-500: #ff9f43;
  --color-error-500: #ff4c51;
  /* each color: 500 base, 600 darken-1, tonal = 16% mix, on-tonal = AA text shade (D2) */

  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 8px;
  --radius-badge: 12px;
  --shadow-xs: 0 1px 6px rgb(var(--umbra) / 0.1);
  --shadow-sm: 0 2px 8px rgb(var(--umbra) / 0.12);
  --shadow-md: 0 3px 12px rgb(var(--umbra) / 0.14);
  --shadow-lg: 0 4px 18px rgb(var(--umbra) / 0.16);
  --shadow-xl: 0 5px 30px rgb(var(--umbra) / 0.18);
}
:root {
  --umbra: 47 43 61;
  --background: #f8f7fa;
  --card: #ffffff;
  --popover: #ffffff;
  --foreground: #444050;
  --muted-foreground: #6d6b77;
  --subtle-foreground: #8d8a94;
  --disabled-foreground: #acaab1;
  --border: #e6e6e8;
  --input: #d1d0d4;
  --primary: #7367f0;
  --primary-strong: #675dd8;
  --primary-foreground: #fff;
  --ring: #7367f0;
  --sidebar: #ffffff;
  --sidebar-active-from: rgb(115 103 240 / 0.7);
}
.dark {
  --umbra: 19 17 32;
  --background: #25293c;
  --card: #2f3349;
  --popover: #2f3349;
  --foreground: #cfcde4;
  --muted-foreground: #acabc1;
  --subtle-foreground: #9191a8;
  --disabled-foreground: #76778e;
  --border: #44485e;
}
```

Also in Phase 48: typography utilities (`text-h1` to `text-h6`, `text-body-1`, `text-body-2`, `text-caption`, `text-overline`) as Tailwind `@utility`, tonal utilities (`bg-tonal-primary`, and so on), `shadow-<color>` utilities, z-index tokens (kept), FullCalendar and react-day-picker variables, sonner theme, scrollbar styling, focus-visible ring (2px primary at 0.3 plus offset).

Status tokens (`--status-scheduled` and friends) are remapped to Vuexy semantics:

| Status          | Color     | Chip                                  |
| --------------- | --------- | ------------------------------------- |
| Scheduled       | secondary | tonal secondary plus hollow dot       |
| Confirmed       | primary   | tonal primary plus dot                |
| Arrived         | warning   | tonal warning plus dot                |
| In consultation | info      | tonal info plus pulse-free filled dot |
| Completed       | success   | tonal success plus check              |
| Cancelled       | secondary | tonal secondary plus strike icon      |
| No show         | error     | tonal error plus x icon               |
| Rescheduled     | info      | tonal info plus arrow icon            |

Two channels on every status (color plus shape or icon plus text). Categorical colors for appointment types use primary, info, success, warning and secondary, never error (kept from old D5a).

### 4.2 Fonts

Swap the Google Fonts link in `apps/web/src/routes/__root.tsx` to `Public Sans 300,400,500,600,700` plus `IBM Plex Mono 500`. Keep `display=swap` and the preconnects. Add a size-adjusted local fallback to avoid layout shift.

### 4.3 Icons

New `apps/web/src/components/icons/index.ts` re-exports the Tabler icons we use under domain names (`IconPatients`, `IconSchedule`, `IconWaiting`, `IconBilling`, and so on). Default size 22px in nav, 20px in buttons, 18px inline; stroke 2 (Tabler default, matches Vuexy). Screen PRs switch their imports as they go. The last PR removes `lucide-react` once `grep` finds zero imports.

### 4.4 Charts

New `apps/web/src/lib/charts/vuexyApexTheme.ts`: Public Sans, 13px labels in disabled ink, grid lines `--border` dashed, no toolbar, tooltips on surface with shadow-lg, color order primary, info, success, warning, error, secondary. Recipes: tonal bars with one solid highlight (Vuexy "Earning reports"), area sparkline with a top-to-transparent gradient (Vuexy "Average daily sales"), radial dashed gauge (Vuexy "Support tracker"), donut. Read the `dataviz` skill before writing it.

### 4.5 Primitive mapping (Vuetify to our components)

| Vuexy / Vuetify                                                                   | Ours (`apps/web/src/components/ui/`)                                                            | Change                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `VBtn` (variants elevated, flat, tonal, outlined, text, plain; 5 sizes; 6 colors) | `button.tsx`                                                                                    | Rewrite `cva`: `variant` (solid, tonal, outline, text, icon) by `color` (primary, secondary, success, info, warning, error) by `size` (xs to xl). Solid adds `shadow-<color>`. Loading keeps its label |
| `VChip` label, tonal                                                              | `badge.tsx` becomes `chip.tsx` (keep `Badge` for counts)                                        | Tonal label chips, sizes sm and md, optional leading dot or icon, closable                                                                                                                             |
| `VAvatar` (tonal, rounded, round, image, initials)                                | `avatar.tsx`                                                                                    | Add `variant` tonal and `shape` rounded or round, sizes 24 to 120                                                                                                                                      |
| `VCard`, `VCardItem`, `VCardText`, `VCardActions`                                 | `card.tsx`                                                                                      | Vuexy card: no border, shadow-md, 24px padding, `CardHeader` with title, subtitle and action slot                                                                                                      |
| `VTextField`, `VSelect`, `VAutocomplete`, `VTextarea` (outlined)                  | `input`, `select`, `combobox`, `textarea`, `search-input`, `date-picker`, `time-picker`, `form` | 38px, label above, outline rest, hover, focus states, helper and error text 13px                                                                                                                       |
| `VCheckbox`, `VRadio`, `VSwitch`                                                  | `checkbox`, `radio-group`, `switch`                                                             | Primary fill, 18px boxes, switch thumb shadow                                                                                                                                                          |
| `VTabs` (pills and underline)                                                     | `tabs.tsx`, `sliding-tabs.tsx`, `sliding-active-pill.tsx`                                       | Pill variant (solid active with shadow) and underline variant; keep URL-synced tabs                                                                                                                    |
| `VTable` / `VDataTableServer`                                                     | `table.tsx`, `components/list/*`, `ManagedList`                                                 | Uppercase header 56px, rows 50px, hover overlay, checkbox column, sticky header, density prop                                                                                                          |
| `VPagination`                                                                     | `ListPagination`                                                                                | 38px tonal squares, active solid                                                                                                                                                                       |
| `VDialog`, `VNavigationDrawer` (temporary), `VMenu`, `VTooltip`                   | `dialog`, `sheet`, `responsive-modal`, `dropdown-menu`, `popover`, `tooltip`, `alert-dialog`    | Radius 6, shadow-lg, 24px padding, close button; tooltip dark 13px radius 4                                                                                                                            |
| `VAlert` tonal                                                                    | New `alert.tsx`                                                                                 | Tonal with icon box and optional title                                                                                                                                                                 |
| `VProgressLinear`, `VProgressCircular`                                            | `progress.tsx` plus new `progress-circular.tsx`                                                 | Tonal track 6px radius full                                                                                                                                                                            |
| `VTimeline`                                                                       | New `timeline.tsx`                                                                              | Dots, connector, time slot                                                                                                                                                                             |
| `VStepper` / wizard                                                               | `stepper.tsx`                                                                                   | Vuexy numbered or icon steps, vertical and horizontal                                                                                                                                                  |
| `VBadge`                                                                          | `badge.tsx` (counts)                                                                            | Pill 12px radius, error for unread                                                                                                                                                                     |
| Snackbar                                                                          | `sonner.tsx`                                                                                    | Surface, shadow-lg, tonal icon box                                                                                                                                                                     |
| (none)                                                                            | `EmptyState`, `ErrorState`, `skeleton`, `PageSkeletons`                                         | Restyle to Vuexy cards, keep D6 to D11 behavior                                                                                                                                                        |
| `CardStatistics*` (Vuexy demo widgets)                                            | `StatCard.tsx`                                                                                  | Rebuild: horizontal, vertical and chart variants                                                                                                                                                       |

---

## 5. Information architecture and shell

### 5.1 Sidebar (`AppSidebar.tsx`, `nav-config.ts`)

Vuexy grammar with our routes. Logo row (product mark plus 22/700 wordmark, collapse pin button). Section titles in overline style.

| Section    | Items (permission-gated as today)                                                    |
| ---------- | ------------------------------------------------------------------------------------ |
| (top)      | Dashboard (`/dashboard`)                                                             |
| FRONT DESK | Schedule (group: List, Calendar), Waiting room (count badge = waiting now), Patients |
| CLINICAL   | Patients' charts stay under Patients; no new routes                                  |
| BILLING    | Billing (group: Invoices, Claims, Eligibility, LOA)                                  |
| ENGAGE     | Outreach (Reminders), Documents (group: Generate, Templates)                         |
| ANALYZE    | Insights (group: Reports, Activity log)                                              |
| (bottom)   | Settings, Help (if a help route exists; none is added)                               |

Nav labels stay as today ("Today" is renamed **Dashboard** to match the page title, which already says "Dashboard"). Group items expand with a chevron; child items use Vuexy's small circle bullet. Active leaf: gradient pill plus shadow. Active group parent: tonal secondary background (Vuexy "Dashboards" row). Waiting-room badge: error pill with the live count (from `useWaitingRoom`, no new API). At `lg` the rail collapses to 71px icons with hover-expand; at `xl` it is pinned open; the pin state persists in `localStorage` (per-viewer convenience).

### 5.2 Navbar (`AppHeader.tsx`)

Floating card: search trigger (icon plus "Search" plus `⌘K` kbd) opening the existing `CommandPalette` restyled as Vuexy's search dialog; right side: `WorkspaceSwitcher` (only when more than one clinic, as today), theme toggle (light, dark, system menu), `NotificationBell` dropdown, assistant launcher, user avatar menu (name, role chip, Account, Doctor profile, Settings, Billing plan, Log out as solid error button). Sticky with blur. `ConnectivityBanner` sits under it as a tonal warning alert.

### 5.3 Page templates (new `components/layout/templates/`)

| Template            | Used by                                                                                                                             | Anatomy                                                                              |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `DashboardTemplate` | Dashboard                                                                                                                           | 12-col card grid                                                                     |
| `ListTemplate`      | Appointments list, Patients, Invoices, Claims, Eligibility, LOA, Reminders, Templates, Activity log, Team, Services, Payers, Alerts | Optional stat card row, list card (filters, toolbar, table, footer)                  |
| `DetailTemplate`    | Patient record, Claim detail                                                                                                        | Profile column 4/12 plus tabbed content 8/12; stacks on mobile                       |
| `EditorTemplate`    | SOAP note, New invoice, New Rx, New document, New appointment, New patient                                                          | Main form card 8/12 (or 9/12) plus sticky action card 4/12 (Vuexy "invoice add")     |
| `PreviewTemplate`   | Invoice detail, Document preview                                                                                                    | Printable card 9/12 plus action card 3/12 (Vuexy "invoice preview")                  |
| `SettingsTemplate`  | All settings                                                                                                                        | Vertical pill nav card 3/12 plus content cards 9/12; on mobile a select plus content |
| `AuthTemplate`      | Login, Register, Forgot, Reset, Verify, Invitation accept                                                                           | Illustration panel plus 450px form panel                                             |
| `WizardTemplate`    | Onboarding, public booking                                                                                                          | Stepper (icons, titles, subtitles) plus step card plus footer nav buttons            |
| `FrontTemplate`     | Landing, Pricing, public token pages                                                                                                | Floating front navbar, sections, footer                                              |
| `MiscTemplate`      | 404, Forbidden                                                                                                                      | Centered title h2, text, primary button, our own illustration                        |

`PageHeader` becomes a slim title row (h4 plus optional breadcrumb plus actions). Vuexy shows no page title on most pages; we keep titles because the e2e specs find pages by heading role (Section 9).

### 5.4 Mobile (below `lg`)

Navbar: hamburger (opens the full nav drawer, Vuexy style), search, notifications, avatar. Bottom tab bar kept (`data-testid="bottom-tab-bar"`), restyled: surface, shadow-sm top, active item primary icon plus label with tonal pill. `MobileMoreSheet` becomes the drawer content. Cards stack; tables scroll inside their card with a sticky first column; touch targets at least 44px on coarse pointers; sheets keep drag physics.

---

## 6. Screen-by-screen redesign

Each line: route, Vuexy reference, new layout. "Keep" lists behavior that must survive untouched.

### 6.1 Entry and public (Phase 51 and 57)

| Route                                                        | Reference                                                 | New layout                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------ | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/` (new)                                                    | Front pages: landing                                      | Front navbar (logo, Features, Pricing, FAQ, Sign in, solid "Start free trial"); hero on the purple-to-pink gradient with gradient headline, one-line subhead, two CTAs, real dashboard screenshot (seed data) tilted card; features grid (6 items from `docs/mvp.md`: scheduling, waiting room, SOAP and Rx, HMO billing, reminders, clinic assistant) with tonal icon avatars; "How a visit flows" 4-step strip; pricing (reuses public plans API); FAQ accordion; CTA band; footer. Signed-in visitors redirect to `/dashboard` (kept) |
| `/pricing`                                                   | Front pages: pricing                                      | Monthly or annual toggle only if the API returns both (it returns monthly today, so no toggle), plan cards with the middle one highlighted, feature lists, "Start trial" to `/register?plan=` (kept)                                                                                                                                                                                                                                                                                                                                     |
| `/login`                                                     | Auth login v2                                             | Left: gradient panel with our mark and code-drawn UI vignettes (next patient card, today's count card), aria-hidden. Right: "Welcome to DoctorDesk" h4, one line of body, Email, Password with show toggle, Remember me, Forgot password link, solid "Sign in" full width, "New here? Create a clinic" link. Keep: labels "Email", "Password", button "Sign in" (e2e)                                                                                                                                                                    |
| `/register`                                                  | Auth register v2 (multi-steps register as reference only) | Same frame, fields as today, plan chip when `?plan=` present                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| `/forgot-password`, `/reset-password`, `/verify-email`       | Auth forgot, reset, verify v2                             | Same frame, single card, back to login link                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `/invitations/accept`                                        | Auth two-steps style                                      | Same frame, clinic name and role chip                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `/onboarding`                                                | Wizard examples: create deal, multi-steps register        | Horizontal icon stepper (Clinic, Doctor, Hours, Fees, Invite) on `lg`, vertical on mobile; step card; Back and Next buttons. Keep every step's fields and validation                                                                                                                                                                                                                                                                                                                                                                     |
| `/book/$slug`                                                | Wizard checkout                                           | Front navbar with clinic name and branding color as accent only; steps: Service, Date and time (calendar plus slot chips), Your details, Confirm; summary card on the right at `lg`. Keep the public assistant chat as a floating launcher (hidden Phase 2 flag respected)                                                                                                                                                                                                                                                               |
| `/nps/$token`, `/reminders/$token`, `/referral-chart/$token` | Misc pages plus a card                                    | Front minimal shell, centered card, Vuexy rating for NPS                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| `/patient-portal/*`                                          | n/a                                                       | Phase 2, hidden. Token cascade only                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| 404, Forbidden                                               | Misc: page not found, not authorized                      | `MiscTemplate` with our own illustration                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |

### 6.2 Dashboard (`/dashboard`, Phase 52)

Vuexy Analytics plus CRM grammar, filled with our existing data (no new API calls):

1. **Row 1:** Hero card (solid primary, 6/12): "Today at the clinic", date; darken chips: Booked N, Arrived N, In consult N, Done N (from `dashboardStats`); right side a code-drawn queue illustration. Next to it two cards (3/12 each): **Waiting now** (big number h4, longest wait with live elapsed timer, link to Waiting room) and **Revenue this month** (h4 amount with `Money`, area sparkline from the revenue summary).
2. **Row 2:** **Today's schedule** (8/12) as a table card (time, patient with avatar and patient no., type chip, status chip, row actions); **Waiting queue** (4/12) as a list with tonal avatars and elapsed time.
3. **Row 3:** **Appointments, last 14 days** (8/12) tonal bar chart with today solid (only when `reports:view`, kept); **Needs attention** (4/12): Outstanding balances, Open claims, Failed reminders as rows with tonal icon avatars and counts, each linking to the named list (B15 kept).
4. **Row 4:** **Upcoming** (12/12): days strip plus mini calendar card (from `UpcomingCard`).

Actions in the page header: "New patient" (outline), "Walk-in" (solid, opens `WalkInDialog`, `data-testid="walk-in-modal"` kept), "Book" link (kept for e2e).

### 6.3 Schedule (Phase 52)

| Route                              | Reference                     | New layout                                                                                                                                                                                                                                                                                                                              |
| ---------------------------------- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard/appointments` (list)   | User list                     | Stat row (Today, This week, No-shows this month, Pending confirmations), list card: filters (date range, status, type), toolbar (search, "Book" solid), table (time, patient, type, status chip, doctor hidden in solo MVP, actions menu with the existing `AppointmentRowActions`), pagination                                         |
| `/dashboard/appointments/calendar` | Apps: calendar                | Left card 3/12: "Book appointment" solid button, inline month picker, status and type filter checkboxes colored like event chips. Right card 9/12: FullCalendar restyled (toolbar with tonal arrows, month, week, day, list pills, events as tonal blocks with a left color bar). Keep drag and click behavior, recurring series dialog |
| `/dashboard/appointments/new`      | Form layouts plus invoice add | `EditorTemplate`: main card with patient combobox, service, date (react-day-picker restyled), time slots as chips, notes; right card: summary, fee, "Book" solid, "Cancel" text. Keep label "Date" and "Go to the Next Month" button name (e2e)                                                                                         |
| Series scope dialog                | Dialog examples               | Vuexy dialog with radio cards                                                                                                                                                                                                                                                                                                           |

### 6.4 Waiting room (`/dashboard/waiting-room`, Phase 52)

Vuexy Kanban app look: board on the canvas, columns as soft surfaces with header (title, count chip, column menu), patient cards white with shadow-sm: avatar, name, patient no., type chip, live elapsed timer with urgency (normal, delayed, overdue as tonal secondary, warning, error with icon), actions menu. Header actions: "Walk-in" solid, connection indicator as a small status chip, doctor filter chips (only when more than one provider, kept). Keep: drag-and-drop at `lg+`, arrival chime, realtime WS, button "Walk-in" and heading "Walk-in" (e2e).

### 6.5 Patients (Phase 53)

| Route                                         | Reference                                 | New layout                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| --------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/dashboard/patients`                         | User list                                 | Stat row (Total patients, New this month, Seen this month, With balance) only if the list response already carries counts; otherwise no stat row (no new API). List card: filters (sex, age band, HMO), toolbar (search, Import tonal, "New patient" solid, link name kept), table (patient with avatar, name, patient no.; age and sex; contact; last visit; balance; actions)                                                                                                                        |
| `/dashboard/patients/new`                     | Form layouts (multi-column with sections) | `EditorTemplate`: sections Personal, Contact, HMO, Consent in one card with section headings and dividers; side card with Save. Keep labels "Full name", "Contact", consent checkbox label (e2e)                                                                                                                                                                                                                                                                                                       |
| `/dashboard/patients/$id` (shell)             | User view                                 | `DetailTemplate`. Left profile card: large avatar (initials tonal), name h5 (heading role kept), patient no. in mono, sex and age chips, allergy alert (tonal error, impossible to miss, D4 kept), two quick stats (Visits, Balance), Details list (birthdate, contact, address, HMO, emergency contact), buttons "Book" and "Edit". Second card: next appointment or last visit summary. Right: pill tabs Overview, Records, Timeline, Prescriptions, Billing, Documents, Activity (URL-synced, kept) |
| Overview tab                                  | User view: account                        | Cards: Vitals and problems, Recent visits table, Eligibility and membership cards                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Records tab                                   | User view: projects table                 | SOAP charts table card with version chip and status chip                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| Timeline tab                                  | User view: activity timeline              | `timeline.tsx` with visit, Rx, invoice, document events                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Prescriptions tab, `/prescriptions/new`       | Invoice add                               | List card; new Rx in `EditorTemplate` with medication rows and a side card (print, save)                                                                                                                                                                                                                                                                                                                                                                                                               |
| Billing tab, `/invoices/new`, `/invoices/$id` | Invoice list, add, preview                | List card; editor; `PreviewTemplate` with Send, Download, Print, Add payment (opens `PaymentDialog`)                                                                                                                                                                                                                                                                                                                                                                                                   |
| Documents tab, `/documents/new`               | File manager style list plus editor       | List card with file-type tonal avatars; editor template                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| Activity tab                                  | Timeline                                  | `ActivityTrail` restyled as timeline                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Import modal                                  | Dialog examples                           | Stepper inside dialog, dropzone restyled                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

### 6.6 Clinical (Phase 53)

`/dashboard/appointments/$id/soap`: `EditorTemplate` wide (9/12 plus 3/12). Main card: patient strip (avatar, name, age, allergies alert), underline tabs or stacked sections S, O, A, P with TipTap editors restyled (toolbar as tonal icon buttons), specialty fields as form grid, odontogram in an outlined inner panel, recording panel as a tonal primary alert-like bar with mic button. Side card (sticky): visit status chip, autosave state, "Save draft" tonal, "Sign" solid, Rx and Document shortcuts, visit summary panel. Keep: versioned saves, offline SOAP queue banner, Tier 2 assistant drafts with Confirm cards.

### 6.7 Billing (Phase 54)

| Route                                      | Reference               | New layout                                                                                                                                                                        |
| ------------------------------------------ | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/dashboard/billing/invoices`              | Invoice list            | Stat row (Collected this month, Outstanding, Overdue, Paid invoices), list card with status chips (Paid, Partial, Unpaid, Void), amount right-aligned `tabular-nums slashed-zero` |
| `/dashboard/billing/claims`, `/claims/$id` | Invoice list, user view | List card; claim detail in `DetailTemplate` (claim summary column plus tabs Items, Documents, History)                                                                            |
| `/dashboard/billing/eligibility`, `/loa`   | User list               | List cards plus their create modals restyled                                                                                                                                      |
| Payment dialog, payer fields               | Dialog examples         | Vuexy dialog, radio cards for method                                                                                                                                              |
| Dashboard billing widgets                  | Analytics cards         | Reused by the Dashboard revenue card                                                                                                                                              |

### 6.8 Outreach, documents, insights, notifications, assistant (Phase 55)

| Route                            | Reference                      | New layout                                                                                                                                                                                                                                       |
| -------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/dashboard/outreach/reminders`  | User list                      | Stat row (Sent, Failed, Scheduled), list card with channel chips, retry action                                                                                                                                                                   |
| `/dashboard/documents/generate`  | Invoice add                    | Template picker cards plus editor                                                                                                                                                                                                                |
| `/dashboard/documents/templates` | User list plus dialog          | List card, `DocumentTemplateFormModal` and editor restyled                                                                                                                                                                                       |
| `/dashboard/insights/reports`    | Analytics and CRM dashboards   | Chart cards (appointments by day, revenue by month, top services donut, no-show rate radial) using the existing report endpoints only                                                                                                            |
| `/dashboard/insights/audit-log`  | User list plus timeline        | List card with actor avatar, action chip, diff drawer                                                                                                                                                                                            |
| `/dashboard/notifications`       | Navbar notifications plus list | List card grouped by day, tonal type avatars, read state                                                                                                                                                                                         |
| Assistant panel                  | Apps: chat                     | Right sheet: chat bubbles (user primary solid, assistant surface tonal), tool-call confirm cards as outlined panels with Confirm solid and Cancel text. Keep dialog name "Clinic assistant", button "Open clinic assistant", Tier 2 confirm flow |
| Command palette                  | Navbar search dialog           | Grouped suggestions, recent items, `⌘K`                                                                                                                                                                                                          |

### 6.9 Settings (Phase 56)

`SettingsTemplate`: left card with grouped vertical pill nav (Personal: Account, Doctor profile; Clinic: Details, Hours and holidays, Branding, Compliance; Team and services: Team, Services, Payers; Communication: Notifications, Document templates, Assistant; Billing: Plan). Content as Vuexy "Account settings" cards: avatar upload row on Account and Doctor profile, form grid two columns, Save solid and Reset tonal at the card bottom, Danger zone card (tonal error alert plus confirm checkbox) where deletes exist. Team, Services and Payers use list cards with dialogs. Plan page mirrors the pricing cards with the current plan highlighted and a progress bar for trial days (data exists). Keep headings "Clinic profile", "Billing plan", "Assistant", button "Save", text "Enable clinic assistant", link "Add clinic" (e2e).

### 6.10 Platform admin (`/platform/*`, Phase 56)

Same shell with its own nav (Tenants, Metrics, Flags). Tenants as a list card, tenant detail in `DetailTemplate`, metrics as analytics cards, flags as a list card with switches.

---

## 7. Phases, PRs and order

Rules for every PR (AGENTS.md): one issue, one worktree (Orca), one branch from fresh `origin/main`, at most about 25 files or 800 changed lines, draft PR with the ship card, routed review (UI goes to Codex, complex to Claude), done gate with before and after screenshots at 375 and 1280 in light and dark, Mike's yes before merge. At most 2 workers at a time. Screen PRs can stack on an unmerged primitives branch when needed; GitHub retargets them when the base merges.

| Phase                              | PR  | Scope                                                                                                                                                                                                                                                                                                                                                                       | Depends on |
| ---------------------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- |
| **48 Governance and tokens**       | R01 | Docs: rewrite `DESIGN.md`, rewrite `docs/architecture/design-language.md`, replace `docs/architecture/design-system.md` with this Section 2 audit (TailAdmin moves to an appendix), phase files 48 to 57, mark 44 to 47 superseded in `docs/phases/README.md` and the in-progress tracker                                                                                   | none       |
|                                    | R02 | Rules and checks: rewrite `.cursor/rules/anti-slop-design.mdc` as `design-system.mdc` (Section 8), update `check-design-slop.mjs` rule set and reset `design-slop-baseline.json`, update `design-review` skill, `design-reviewer` subagent, `components`, `motion`, `mobile-responsive` skills and rules, `/dd-design-review` command; run `pnpm run check:ai-tooling-sync` | R01        |
|                                    | R03 | `styles.css` token rewrite (light and dark), typography and tonal utilities, shadows, Public Sans in `__root.tsx`, FullCalendar, day-picker and sonner variables, ApexCharts theme module                                                                                                                                                                                   | R02        |
| **49 Primitives**                  | R04 | Icons barrel plus `@tabler/icons-react`; `button`, `button-group`, `chip` (new), `badge`, `avatar`, `card`, `StatCard`                                                                                                                                                                                                                                                      | R03        |
|                                    | R05 | Forms: `input`, `textarea`, `select`, `combobox`, `search-input`, `checkbox`, `radio-group`, `switch`, `slider`, `date-picker`, `time-picker`, `calendar`, `form`, `Field`, `FieldLabel`, `file-dropzone`, `brand-color-field`                                                                                                                                              | R03        |
|                                    | R06 | Overlays and feedback: `dialog`, `alert-dialog`, `sheet`, `responsive-modal`, `dropdown-menu`, `popover`, `tooltip`, `alert` (new), `sonner`, `progress`, `progress-circular` (new), `skeleton`, `EmptyState`, `ErrorState`                                                                                                                                                 | R03        |
|                                    | R07 | Data and nav: `table`, `components/list/*` (`ManagedList`, toolbar, pagination, per-page, sort, view), `tabs`, `sliding-tabs`, `sliding-active-pill`, `stepper`, `timeline` (new), `kanban-board`, `entity-row`, `breadcrumb`, `StatusIndicator`, `PersonIdentity`, `Money`                                                                                                 | R04        |
| **50 Shell**                       | R08 | `AppSidebar`, `nav-config`, `SidebarContext` (rail and pin), `DashboardShell`, `PageContainer`, `PageHeader`, page templates                                                                                                                                                                                                                                                | R07        |
|                                    | R09 | `AppHeader`, `CommandPalette`, `ThemeToggle`, `WorkspaceSwitcher`, `NotificationBell` dropdown, user menu, `ConnectivityBanner`, `BottomTabBar`, `MobileMoreSheet` drawer, `SectionHub*` and `SectionSubNav`                                                                                                                                                                | R08        |
| **51 Entry**                       | R10 | `AuthLayout` (AuthTemplate plus illustration), Login, Register, Forgot, Reset, Verify, Invitation accept                                                                                                                                                                                                                                                                    | R06        |
|                                    | R11 | Onboarding wizard (5 steps), `MiscTemplate`, 404, Forbidden                                                                                                                                                                                                                                                                                                                 | R10        |
| **52 Daily loop**                  | R12 | Dashboard (hero, waiting, revenue, schedule, queue, trend, attention, upcoming)                                                                                                                                                                                                                                                                                             | R09        |
|                                    | R13 | Schedule list, new appointment, series dialog, row actions                                                                                                                                                                                                                                                                                                                  | R09        |
|                                    | R14 | Calendar page and board                                                                                                                                                                                                                                                                                                                                                     | R13        |
|                                    | R15 | Waiting room Kanban, walk-in dialog, connection indicator, doctor filter                                                                                                                                                                                                                                                                                                    | R09        |
| **53 Patients and clinical**       | R16 | Patients list, new patient, import modal                                                                                                                                                                                                                                                                                                                                    | R09        |
|                                    | R17 | Patient detail shell, profile card, Overview, Records, Timeline, Activity                                                                                                                                                                                                                                                                                                   | R16        |
|                                    | R18 | Prescriptions tab and new Rx, Documents tab and new document                                                                                                                                                                                                                                                                                                                | R17        |
|                                    | R19 | SOAP note page, recording panel, specialty fields, odontogram, visit summary                                                                                                                                                                                                                                                                                                | R17        |
| **54 Billing**                     | R20 | Invoices list, new invoice, invoice detail (preview), payment dialog, patient billing tab                                                                                                                                                                                                                                                                                   | R17        |
|                                    | R21 | Claims list and detail, eligibility, LOA, their modals, payer fields, billing widgets                                                                                                                                                                                                                                                                                       | R20        |
| **55 Engage and analyze**          | R22 | Reminders, documents generate and templates, template editor                                                                                                                                                                                                                                                                                                                | R09        |
|                                    | R23 | Reports, activity log, notifications page, assistant panel and launcher                                                                                                                                                                                                                                                                                                     | R09        |
| **56 Settings and platform**       | R24 | Settings template plus Account, Doctor profile, Clinic details, hours, branding, compliance                                                                                                                                                                                                                                                                                 | R09        |
|                                    | R25 | Team, Services, Payers, Notifications, Document templates, Assistant, Plan settings                                                                                                                                                                                                                                                                                         | R24        |
|                                    | R26 | Platform shell, tenants, tenant detail, metrics, flags                                                                                                                                                                                                                                                                                                                      | R09        |
| **57 Public, landing and release** | R27 | Public booking wizard, NPS, reminder token, referral chart pages                                                                                                                                                                                                                                                                                                            | R11        |
|                                    | R28 | Landing page `/` and pricing (needs real screenshots from R12 to R21)                                                                                                                                                                                                                                                                                                       | R21        |
|                                    | R29 | Cleanup: remove `lucide-react` and dead components, retune `motion.ts`, refresh `capture:design-screenshots`, full-app design review, a11y sweep (axe via Playwright), full e2e run, route guides final pass                                                                                                                                                                | all        |
|                                    | R30 | Release gate report (all screens 375, 820, 1440 by light and dark, side by side with Vuexy), then Mike's deskwave for one prod web deploy                                                                                                                                                                                                                                   | R29        |

About 30 PRs. Order of work when two workers run: (R01 to R03 single file line) then R04 and R05 in parallel, R06 and R07, R08, R09, then pairs from R10 to R26 by the dependency column, then R27 to R30.

---

## 8. Rules, docs and checks to change (Phase 48)

### 8.1 Retired (taste rules that contradict Vuexy)

T1 (no template colors), T2 (OKLCH brand ramp), T3 (brand in two roles max), T4 (neutrals from brand hue), T6 (opaque dark elevation only; Vuexy dark uses opaque surfaces anyway, rule no longer needed), T10 and T20 rewritten to the Vuexy elevation scale, T19 (gradient ban) replaced by D8, T23's 14px floor kept but ratio rule dropped (Vuexy ratio is larger), B1 (pastel icon chips), B2 (KPI card rows), B6 (glyph in rounded square), B9 (gradients, narrowed to D8), B10 (bento), I0a (no nav icons), I5 (custom assistant mark stays but no longer a rule), the banned Lucide list (B3, B4), H12 and H13 "card last resort" (replaced by D6: cards on canvas, no card in card), H15 density row heights (replaced by Vuexy 56/50, 48/42, 40/34), M1 route animation rule kept as 180ms.

### 8.2 Kept (accessibility, clinical safety, data correctness)

T9 and T22 (tabular numerals for columns, timers, money; not prose), T11 (no hex outside `styles.css`), T13 and T21 (WCAG AA, which is why D1 and D2 exist), T16 (no weight below 400 for body; Vuexy's 300 is unused), T26 (z-index tokens), H14 (record lists are tables, not card grids), H16 to H19, H22, H25 to H28, all D rules (status on two channels, live elapsed wait, identity disambiguation, safety-critical data, empty, loading and error states, `Intl` formatting, no dead ends, virtualization), all C rules (copy), M1b to M14 (motion and touch), I3, I6 to I9 (icon accessibility and one concept to one icon).

### 8.3 New rules (V class, Vuexy fidelity)

| #   | Pass when                                                                                                                                                  |
| --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| V1  | Only tokens from Section 2 are used: colors, emphasis ladder, radius 4/6/8/12/full, shadows xs to xl, type styles h1 to overline                           |
| V2  | Cards have no border, shadow-md, radius 6, 24px padding, sit on the canvas color                                                                           |
| V3  | Every list screen uses `ListTemplate`; every record screen uses `DetailTemplate`; every create or edit screen uses `EditorTemplate` (or documents why not) |
| V4  | Buttons use the six colors by five variants matrix; one solid primary per region                                                                           |
| V5  | Status and categorical chips are tonal label chips with a dot or icon                                                                                      |
| V6  | Gradients only where D8 allows                                                                                                                             |
| V7  | Icons come from `@/components/icons` (Tabler)                                                                                                              |
| V8  | Side-by-side screenshot with the matching Vuexy page attached to the PR (Section 2 reference list)                                                         |

`check-design-slop.mjs` gets mechanical checks for V1 (no off-scale radius or shadow classes), V6 (no `gradient` outside allowed files), V7 (no `lucide-react` import after R29), T11, T9 on money components. The baseline JSON is reset in R02 and ratchets down from there.

### 8.4 Docs that change

| File                                                                  | Change                                                                                                                 |
| --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `DESIGN.md`                                                           | Rewritten around Vuexy: principles, tokens summary, layout grammar, AA deviations D1 and D2, agent prompt guide        |
| `docs/architecture/design-language.md`                                | Rewritten: closed decisions (this plan's D1 to D14), status mapping, template catalog                                  |
| `docs/architecture/design-system.md`                                  | Replaced with the Vuexy audit (Section 2 plus component inventory); TailAdmin audit kept as an appendix for history    |
| `docs/phases/phase-48..57-*.md`, `docs/phases/README.md`              | New phase files, status rows; 44 to 47 marked superseded                                                               |
| `docs/workflow/in-progress/professional-design-overhaul-anti-slop.md` | Closed as superseded, pointer here                                                                                     |
| `docs/guides/routes/**`                                               | Each screen PR updates its route guide's layout and flow description                                                   |
| `.cursor/rules/README.md`, `.claude/README.md`, `.opencode/README.md` | Rule and skill index entries renamed                                                                                   |
| Private vault (`st-agent brain note`)                                 | One decision note: "Kame Desk adopts Vuexy design system (2026-11-30), supersedes Phases 44 to 47, why, AA deviations" |

---

## 9. Functional parity guardrails

Nothing in this plan changes an API call, query key, mutation, permission check, route path, search param, or redirect. Each PR proves it:

1. **e2e selectors stay valid.** Current specs find by role, label and test id. These must keep working: links "Patients", "Waiting", "New patient", "Book", "Assistant", "Add clinic"; buttons "Sign in", "Save", "Walk-in", "Book", "Open clinic assistant", "Go to the Next Month"; headings "E2E Patient", "Walk-in", "Clinic profile", "Billing plan", "Assistant"; labels "Email", "Password", "Full name", "Contact", "Date", the consent checkbox; dialog "Clinic assistant"; test ids `bottom-tab-bar`, `walk-in-modal`; role `navigation`. Renaming "Today" to "Dashboard" in the nav is safe (no spec uses it); check again before merging R08.
2. **Unit tests** (27 files, `pnpm run test:web`) pass unchanged except snapshot-free markup tests that assert classes, which are updated in the same PR.
3. **RBAC:** every `can()` and `RequirePermission` stays in place; nav items stay permission-filtered.
4. **Realtime and offline:** waiting room WS, notification WS, offline SOAP queue and PWA service worker untouched.
5. **Hidden Phase 2 routes** stay redirect-only; Phase 2 screens get only the token cascade.
6. **Behavior checklist per screen PR** in the ship card: create, edit, delete, filter, search, sort, paginate, drag, print, upload as applicable, each exercised once in the local app with seed data.

---

## 10. Verification and evidence (every UI PR)

- `pnpm run ci:quality` (type-check, lint, filenames, design checks, build, tests) on the head, exit code 0.
- `pnpm run test:e2e` for the specs that touch the changed screens; full run in R29.
- `pnpm run capture:design-screenshots` for touched routes at 375, 820, 1440 in light and dark.
- `st-agent evidence capture <pr url> --before <base> --after <worktree> --path <page> --video --slow-mo 500` for multi-step flows (booking, walk-in, SOAP, invoice, onboarding), then `st-agent evidence upload`.
- A Vuexy side-by-side image for the matching reference page (V8).
- `st-agent review run <pr url> --dir <worktree>`; post the PASS line.
- Contrast spot-check with axe (Playwright) on the changed routes in both themes.

---

## 11. Risks

| Risk                                                   | Mitigation                                                                                                                              |
| ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| The app looks like "a Vuexy demo with a clinic noun"   | Domain-first content in every card (live wait, identity, allergies, money formatting), our own mark and art, no demo copy, no fake data |
| AA failures from exact Vuexy colors                    | D1, D2, axe checks per PR                                                                                                               |
| 30 PRs waiting on Mike's yes                           | Stack screen PRs on unmerged bases; batch ship requests by phase                                                                        |
| Half-redesigned `main`                                 | D13: no prod web deploy until R30                                                                                                       |
| Icon swap churn across 97 files                        | Barrel first, migrate per screen PR, remove Lucide last                                                                                 |
| Card-heavy layout hurts density on operational screens | Tables inside list cards keep 50px rows (compact 40/34 for Schedule and Waiting lists at `xl`), the Kanban stays spatial                |
| e2e breakage from heading or label changes             | Section 9 list checked in each PR                                                                                                       |
| License exposure                                       | Section 0.3: system only, no Vuexy source or assets                                                                                     |

---

## 12. Master task checklist

- [x] R01 docs rewrite and phase files
- [x] R02 rules, checker, skills, subagent, baseline reset
- [x] R03 tokens, fonts, chart theme, third-party theming
- [x] R04 icons barrel, button, chip, badge, avatar, card, StatCard
- [x] R05 form primitives (input, textarea, select, date-picker; more follow)
- [x] R06 overlays and feedback primitives (dialog, alert, dropdown; more follow)
- [x] R07 table/list/tabs/stepper/timeline/kanban (in progress polish)
- [x] R08 sidebar, shell, templates, page header
- [x] R09 navbar, user menu, mobile tab bar (command palette / bell polish remain)
- [x] R10 auth pages (login + AuthLayout)
- [x] R11 onboarding wizard, 404, forbidden (Vuexy shell + brand)
- [x] R12 dashboard (hero + KPI + template)
- [x] R13 schedule list (ListTemplate + Book CTA; new appointment polish remain)
- [x] R14 calendar (3/9 sidebar + board cards)
- [x] R15 waiting room (Kanban chrome + Walk-in solid)
- [x] R16 patients list (ListTemplate card; new/import polish remain)
- [x] R17 patient detail (DetailTemplate profile + allergy alert)
- [x] R18 prescriptions and documents (patient flows + template list)
- [x] R19 SOAP note (EditorTemplate + sticky Save)
- [x] R20 invoices (ListTemplate + EditorTemplate detail)
- [x] R21 claims, eligibility, LOA (ListTemplate shells)
- [x] R22 reminders list + document templates
- [x] R23 reports, activity log, alerts, assistant (strings fixed)
- [x] R24 settings template (SettingsLayout + SettingsSection cards)
- [x] R25 remaining settings (card section shell)
- [x] R26 platform admin (tenants ListTemplate)
- [x] R27 public booking (AuthLayout + slot chips)
- [x] R28 landing page `/` and pricing
- [x] R29 cleanup: lucide-react removed; Icon* label bugs fixed; type-check/build/unit green; e2e labels preserved in code (full Playwright run when stack is up)
- [ ] R30 release gate and prod deploy (Mike, deskwave) — hold

---

## Appendix A. Reference captures (local, gitignored)

`.playwright-mcp/vuexy/`: `01-login-1440.png`, `02-analytics-1440.png`, `03-analytics-full.png`, `04-user-list-full.png`, `05-user-view-full.png`, `06-analytics-dark-1440.png`, `07-user-list-375.png`, `08-analytics-375.png`, `09-landing-1440.png`, `10-landing-full.png`. Recapture with the Playwright MCP if the folder was cleaned. Demo credentials are shown publicly on the Vuexy login page.

Pages to capture in later PRs for V8 side-by-sides: `apps/calendar`, `apps/kanban`, `apps/chat`, `apps/invoice/list`, `apps/invoice/add`, `apps/invoice/preview/<id>`, `pages/account-settings/account`, `pages/pricing`, `wizard-examples/checkout`, `pages/misc/not-found`, `dashboards/crm`.

## Appendix B. Raw measurements

- Body: Public Sans 15px/22.5px, color ink 0.7.
- Login button: 38px, padding 0 20px, radius 6, bg `#7367F0`, shadow `0 2px 6px rgba(115,103,240,.3)`, 15px/500, letter-spacing 0.43px, transition 0.135s.
- Field: 38px, radius 6, input padding 7px 14px, 15px, letter-spacing 0.14px.
- Card: radius 6, shadow `0 3px 12px rgba(47,43,61,.14)`, no border, transition box-shadow 0.28s.
- Sidebar: 260px, white, shadow `0 2px 8px rgba(47,43,61,.12)`, width transition 0.25s ease-in-out.
- Navbar container: 54px, top 16px, radius 6, bg `rgba(255,255,255,.88)`, shadow `0 2px 8px rgba(47,43,61,.12)`, padding 0 24px.
- Table: th 13px/500 uppercase 0.2px, 56px; td 15px ink 0.7, 50px; borders ink 0.12.
- Chip (small): 24px, radius 4, padding 0 10px, 13px/500, tonal underlay 0.16.
- Stat card avatar: 42px, radius 6, tonal 0.16.
- Menu and dialog: radius 6, shadow `0 4px 18px rgba(47,43,61,.16)`; dialog padding 24px.
- Tooltip: radius 4, 13px, line-height 1.6, padding 5px 12px.
- Vuexy elevation 0 to 24 table captured; we use the five named levels in Section 2.7.

## Appendix C. Sources

- Vuexy Nuxt demo-1: <https://demos.pixinvent.com/vuexy-nuxtjs-admin-template/demo-1/dashboards/analytics>
- Skills research: [arvindrk/extract-design-system](https://github.com/arvindrk/extract-design-system), [jezweb/claude-skills design-system](https://skills.sh/jezweb/claude-skills/design-system), [designlang](https://cdn.jsdelivr.net/npm/designlang@12.21.0/README.md), [dembrandt](https://github.com/dembrandt/dembrandt), [vercel-labs/agent-skills](https://skills.sh/vercel-labs/agent-skills), [frontend-design on skills.sh](https://www.skills.sh/vercel-labs/open-agents/frontend-design), [Most-installed frontend skills, Nov 2026](https://claudemarketplaces.com/best/skills/frontend), [Impeccable](https://cdn.jsdelivr.net/npm/impeccable@2.3.2/README.repo.md), [shadcn skills docs](https://ui.shadcn.com/docs/skills), [shadcn skill on skills.sh](https://www.skills.sh/shadcn/ui/shadcn)
