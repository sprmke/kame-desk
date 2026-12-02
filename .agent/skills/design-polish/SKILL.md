---
name: design-polish
description: >-
  Sustained Vuexy-constrained UI polish for KameDesk. Use when the user asks to
  critique, polish, harden, layout-fix, or improve spacing/alignment across
  pages, or invokes /impeccable, /ui-ux-pro-max, or design review together.
---

# Design polish (KameDesk)

Operate mode. Front-desk software. Scanability beats expression.

## Authority (do not fight)

1. `DESIGN.md` + `docs/architecture/design-language.md` + `.cursor/rules/design-system.mdc`
2. `.agent/skills/design-review/SKILL.md` (Vuexy V1–V8)
3. `.cursor/rules/anti-slop-design.mdc`, `ui-minimal-copy.mdc`, `human-copy.mdc`

Ecosystem skills below are **helpers**. If they recommend a new palette, serif display, cream hero, or "bolder" marketing look, **ignore** that part. Keep Vuexy tokens (`#7367F0`, Public Sans, 6px radius, shadow-md, tonal chips).

## Load these skills

| Skill                 | Path                                   | Use for                                                     |
| --------------------- | -------------------------------------- | ----------------------------------------------------------- |
| impeccable            | `.agents/skills/impeccable`            | `polish`, `layout`, `harden`, `critique`, `audit` playbooks |
| ui-ux-pro-max         | `.agents/skills/ui-ux-pro-max`         | Searchable UX rules (touch 44px, contrast, forms)           |
| frontend-design       | `.agents/skills/frontend-design`       | Intentional hierarchy (not new brand identity)              |
| web-design-guidelines | `.agents/skills/web-design-guidelines` | Web interface checklist                                     |
| design-review         | `.agent/skills/design-review`          | Pass/fail Vuexy report                                      |

Install if missing: `pnpm run setup:design-skills`.

## Session start

1. `pnpm run setup:design-skills` if `.agents/skills/impeccable/SKILL.md` is missing.
2. Run `.agents/skills/impeccable/scripts/impeccable context` (cwd = repo root). On failure, read `DESIGN.md` directly and continue.
3. Read impeccable `reference/craft-floor.md` + `reference/polish.md` + `reference/layout.md`.
4. Run `pnpm run check:design-slop`.
5. Screenshot the target routes (1440 + 375) before editing.

## Operating loop (do not stop early)

For each surface in the queue:

1. Capture screenshot evidence.
2. List at most six concrete defects (fact, file:line, rule ID).
3. Fix in one batch (foundation tokens/primitives first, then pages).
4. Re-screenshot; fix remaining defects once.
5. Move to the next surface.

Default queue when the user says "everything" / "an hour":

1. Foundations: `button`, `chip`, `badge`, `table`, `card`, `PageHeader`, `SettingsSection`, `DetailSection`, `ManagedList`, `EmptyState`
2. Dashboard overview
3. Patients list + patient detail tabs
4. Schedule / waiting room
5. Billing hub lists
6. Outreach reminders
7. Settings (receipts, team, notifications, services)

## Absolute bans (craft floor + Vuexy)

- Nested cards (card-in-card)
- Duplicate page title + card title saying the same thing
- Raw snake_case / lowercase API status in UI
- `active:scale` zoom on table/list rows
- Save / primary action floating outside its card on settings forms
- Extra helper copy (`ui-minimal-copy`)
- Em dashes or marketing fluff (`human-copy`)
- New brand hue / cream-serif / purple-glow redesign

## Done when

- Screenshots show aligned, evenly spaced, sentence-cased status chips
- No nested cards on touched routes
- `pnpm exec tsc --noEmit` clean in `apps/web`
- `pnpm run check:design-slop` does not regress the baseline
