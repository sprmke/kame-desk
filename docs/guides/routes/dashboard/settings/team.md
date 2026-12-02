# Team settings

**Route:** `/dashboard/settings/team`  
**Status:** Documented

## Behavior

Lists active members and pending invitations in one **Members** card. The card title and **Invite** action share the header; pending invites sit in a labelled subsection above the member list. Owners/admins can invite by email and role, resend or revoke pending invites, change roles, and deactivate non-owner members. Role selects share the same `sm` height. Loading uses a member-row skeleton; no members uses `EmptyState` in the card. Invite fields use shared placeholders.

**Invite** in the page header opens a sheet with secretary email only (role is always reception). Extra doctor or admin invites are Phase 2; the API still accepts those roles.

## Save paths

| Action                   | API                                                         |
| ------------------------ | ----------------------------------------------------------- |
| Invite                   | `POST /api/v1/clinics/{clinic_id}/invitations`              |
| Resend invite            | `POST /api/v1/clinics/{clinic_id}/invitations/{id}/resend`  |
| Revoke invite            | `DELETE /api/v1/clinics/{clinic_id}/invitations/{id}`       |
| Change role / deactivate | `PATCH /api/v1/clinics/{clinic_id}/members/{membership_id}` |

Invitation emails link to `/invitations/accept?token=…` (public accept flow).

## RBAC

`owner` and `admin` only for list/invite/member updates.

## Edge cases

- Duplicate member email → 409
- Last owner cannot be demoted or deactivated

## Implementation map

- Web: `apps/web/src/features/settings/team/pages/TeamSettingsPage.tsx`, `.../team/components/InviteTeammateModal.tsx`
- API: `apps/api/app/routers/clinics.py`, `apps/api/app/services/clinic_service.py`

## Host-facing knowledge

Use Team to add a secretary. Each invite gets an email with a join link. Use Resend if the first email was missed. The clinic must always keep at least one owner.
