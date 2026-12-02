# KameDesk design system

Operational clinic software on the **Vuexy** design system: soft sky-blue primary (`#2F74B3` solid, `#4B97DE` accent), orange and pink accents, Public Sans, 6px radius, elevated cards on a tinted canvas.

**Tokens and inventory:** [`docs/architecture/design-system.md`](docs/architecture/design-system.md) (measured Vuexy audit).
**Closed decisions and templates:** [`docs/architecture/design-language.md`](docs/architecture/design-language.md).
**Pass/fail:** `.cursor/rules/design-system.mdc`. Review: `.agent/skills/design-review/SKILL.md`.
**Plan:** [`docs/workflow/planned/vuexy-design-system-ground-up-redesign.md`](docs/workflow/planned/vuexy-design-system-ground-up-redesign.md).

Product name in the UI: **KameDesk**. We recreate Vuexy's system in our React/Tailwind code. We do not copy Vuexy source, illustrations, or logo.

## Principles

- **Match Vuexy grammar.** Cards on `#F3F7FB`, shadow-md, no card border. List, detail, editor, and settings templates.
- **Domain first.** Live wait, identity, allergies, money formatting beat decorative chrome.
- **AA is non-negotiable.** Solid primary fills and link text use `#2F74B3` (white text 4.9:1, 4.6:1 on the canvas). Tonal chips use darker on-tonal text in light mode.
- **Minimal copy.** `ui-minimal-copy.mdc` / `human-copy.mdc`. Sentence case. No emoji in UI.
- **Gradients only where allowed:** active sidebar item, landing hero, auth illustration panel.

## Brand

| Role                                                 | Value     |
| ---------------------------------------------------- | --------- |
| Primary / primary strong (buttons, links, switches)  | `#2F74B3` |
| Sky accent (logo tile, selected menu, rings, charts) | `#4B97DE` |
| Sky light (selected menu gradient end)               | `#84B9EF` |
| On-tonal text                                        | `#1C588C` |
| Warning (orange)                                     | `#FF9F43` |
| Error (pink-red)                                     | `#FF4C51` |
| Success                                              | `#28C76F` |
| Info                                                 | `#00BAD1` |
| Canvas (light)                                       | `#F3F7FB` |
| Surface                                              | `#FFFFFF` |
| Ink heading                                          | `#22344A` |

Dark: charcoal with a faint cool cast, not navy. Canvas `#0F1319`, surface `#181E25`, raised `#242A32`, border `#313740`, ink `#DFE3EA`, primary text `#5FA4E6`. Surfaces stay near-neutral (OKLCH chroma under 0.015); blue comes from the selected menu, buttons, links, focus, and charts. The assistant band uses the same graphite (`#11161D` in light mode, `#0A0F14` in dark).

**Why two blues.** White text needs about 4.5:1, which caps a solid fill near `#2F74B3`. A pastel blue cannot carry it (about 2.3:1). So text-bearing fills use the calm solid, and the light sky `#4B97DE` goes where no text sits on it: logo tile, selected-menu gradient, focus ring, charts, glows. To make buttons lighter, set `--primary-foreground` to a deep navy (`#0F2A44`) and `--primary-strong` to `#78B7F0` (6.9:1).

## Identity

The mark is a two-piece care cross on a rounded blue tile: radius 32 of 100, cross scaled to 88% so it keeps padding on every side. `ProductMark` renders three variants: `tile` (app icon, default), `mark` (on a brand surface), `mono` (currentColor watermark). Assets, regeneration and metadata live in [`docs/architecture/brand-assets.md`](docs/architecture/brand-assets.md). Do not add a second background square, border or shadow behind the tile.

## Action buttons

One hierarchy across the app:

- **Solid primary**: the main action in a region (`Book`, `Save`, `New`, `Issue`, `Invite`). One per page or card header.
- **Outline secondary**: exports, imports, filters, `Add` controls, and other supporting actions.
- **Ghost / text tertiary**: cancel, back, remove, row overflow, and inline navigation.
- **Destructive**: deleting or deactivating clinical/billing records.
- **Row actions**: `size="sm"` inside tables and compact lists. Never use the default page-button size in a data row.
- **Exports**: always `outline` with a download icon and the label **Export CSV**.

Do not render the same action with different variants on different pages. If an `Add` is outline on one form, it is outline on every form.

## Typography

- UI: **Public Sans** 300–700 (`font-sans`).
- Mono: **IBM Plex Mono** only for document/audit previews (`font-mono`).
- Base body 15px / 22.5px. Inputs 16px below `sm`.
- Utilities: `text-h1`…`text-h6`, `text-body-1`, `text-body-2`, `text-caption`, `text-overline`.

## Layout

- Sidebar 260px (`xl`), 71px rail (`lg`), bottom tab bar below `lg`.
- Fixed navbar 64px, flush to the content column (no floating card), bottom border.
- Content gutters 24px, max width 1440px.
- Cards: radius 6, padding 24px, shadow-md, no border. Outlined inner panel allowed (1px border, no shadow).
- Detail overview blocks use `DetailSection` (titled raised card + divided header). Do not leave forms bare on the canvas.

## Status

Two channels (color + shape/icon). Tonal label chips. Remap: Scheduled secondary, Confirmed primary, Arrived warning, In consult info, Completed success, Cancelled secondary, No show error, Rescheduled info.

## Motion

Hard ceiling 300ms. Route change ≤180ms or none. Only `transform` and `opacity`. `prefers-reduced-motion` required. Tokens: `apps/web/src/lib/motion.ts`.

## Icons

Tabler via `apps/web/src/components/icons`. One concept to one icon. No Lucide after cleanup.

## Agent prompt guide

- Review: `/dd-design-review /dashboard/...`
- New screen: pick a page template from `design-language.md`.
- New number column or timer: `lining-nums tabular-nums` (finance: also `slashed-zero`).
- New copy: omit unless the screen is unusable without it.
- Gradients: only sidebar active, landing hero, auth panel.
