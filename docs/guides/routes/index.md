# Home (`/`)

**Status:** Documented

## Behavior

Signed-in staff go to `/dashboard`. Everyone else sees the public landing page:

- **Hero:** centered headline, short pitch, Start free trial (`/register`) and See how it works (`#how`). Below it, the **visit line**: one rail with four stops (Booked, Arrived, With the doctor, Paid). Sample patients ride the rail every few seconds, and each stop shows the real thing the clinic produces there: the SMS reminder (with the patient's "C" reply), the queue ticket with a live wait clock, the signed SOAP note with allergy flag, and the official receipt splitting HMO from the patient share. A clinic clock and a "collected today" total tick along. Below `lg` the rail runs vertically and ticks more slowly.
- **How a visit flows (`#how`):** Book, Arrive, Consult, Bill. On large screens the steps scroll while one sticky window swaps to the matching screen. Below `lg` each step shows its own screen.
- **Clinic assistant (`#assistant`):** dark band. A chat demo drafts a SOAP note and waits for Confirm before it saves.
- **Capability index, FAQ (`#faq`, accordion), closing call to action, footer.**

All sample patients and amounts are invented and live in `features/marketing/lib/demoData.ts`. Nothing on the page calls the API. Loops pause off screen and in background tabs. Under reduced motion the window, chat, and tour render one static frame.

Unmatched URLs (any path that is not a DoctorDesk route) render **Page not found** with a **Back to Today** link to `/`. Nested unknown paths under `/dashboard` stay inside the dashboard shell.

## Save paths

None. Static page, plus the signed-in redirect.

## RBAC

Public. Destination depends on whether an access token is in local storage.

## Implementation map

- Web: `apps/web/src/routes/index.tsx`, `apps/web/src/features/marketing/pages/LandingPage.tsx`
- Sections: `apps/web/src/features/marketing/components/` (`LandingHero`, `VisitLine` (+ `lib/visitLineData.ts`), `VisitFlowSection`, `VisitScenes`, `AssistantSection`, `LandingSections`, `MarketingChrome`)

## Host-facing knowledge

Open the site and you see the KameDesk landing page, or Today if you are already signed in.
