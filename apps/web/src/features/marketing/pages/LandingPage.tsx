/**
 * Direction contract (impeccable; public surface inside the Vuexy system).
 *
 * THESIS: Show the clinic day running, not a list of features. The first
 * viewport is a live desk where a patient arrives, a consult ends and is paid,
 * and an online booking lands, on its own, in real product UI.
 * REFUSES: gradient headline text, a tilted static card beside a half-width
 * headline, rows of identical icon cards, "Step 1–4" boxes, fake logos,
 * testimonials, or usage numbers.
 * OWN WORLD: KameDesk azure on the cool-tinted canvas, Public Sans set large and
 * tight, product screens in a quiet browser frame, one dark band for the
 * assistant, hairline indexes instead of card grids.
 * MOTION: every transition at or under 300ms, transform and opacity only.
 * The choreography comes from sequencing, not slow easing. Loops pause off
 * screen and in background tabs; reduced motion gets a static frame.
 * STORY: live desk → one visit, step by step (scroll-pinned) → an assistant
 * that asks first → the rest of the desk → questions → start.
 */
import {
  MarketingFooter,
  MarketingHeader,
} from "@/features/marketing/components/MarketingChrome";
import { LandingHero } from "@/features/marketing/components/LandingHero";
import { VisitFlowSection } from "@/features/marketing/components/VisitFlowSection";
import { AssistantSection } from "@/features/marketing/components/AssistantSection";
import { MotionConfig } from "framer-motion";
import {
  CapabilityIndex,
  ClosingCta,
  FaqSection,
} from "@/features/marketing/components/LandingSections";

export function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-background text-foreground">
        <MarketingHeader />
        <main>
          <LandingHero />
          <VisitFlowSection />
          <AssistantSection />
          <CapabilityIndex />
          <FaqSection />
          <ClosingCta />
        </main>
        <MarketingFooter />
      </div>
    </MotionConfig>
  );
}
