# Billing plan (`/dashboard/settings/plan`)

**Status:** Documented

## Behavior

- Shows this clinic's `plan_key` and `status`.
- Link to public `/pricing`. Clinic staff cannot self-upgrade in-app.
- The **Billing plan** card carries **View plans** in its header. The page title lives in that card, not above it.

## RBAC

Any clinic member can view. Plan changes are platform-admin only.

## Implementation map

- Web: `apps/web/src/features/settings/pages/BillingPlanPage.tsx`

## Host-facing knowledge

Your plan and trial status live here. Ask platform support to change the plan.
