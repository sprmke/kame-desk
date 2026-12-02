import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { IconArrowRight } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { EASE_OUT_QUART } from "@/lib/motion";
import { VisitLine } from "@/features/marketing/components/VisitLine";

function enter(reduce: boolean, delay: number) {
  return {
    initial: reduce ? false : { opacity: 0, y: 14 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: EASE_OUT_QUART, delay },
  } as const;
}

/**
 * The headline is the product: one rail from "booked" to "billed", with the
 * patient riding it and the real artifact of each stop drawn on top.
 */
export function LandingHero() {
  const reduce = usePrefersReducedMotion();

  return (
    <section className="mk-hero-canvas relative overflow-hidden">
      <div className="relative mx-auto max-w-[1200px] px-4 pt-24 text-center sm:px-6 sm:pt-28">
        <motion.h1
          {...enter(reduce, 0)}
          className="text-display mx-auto max-w-[15ch] text-heading"
        >
          Every visit, from booked to billed.
        </motion.h1>
        <motion.p
          {...enter(reduce, 0.07)}
          className="text-lead mx-auto mt-5 max-w-[54ch] text-muted-foreground"
        >
          The front desk for private clinics in the Philippines. Booking, the
          waiting room, SOAP notes, prescriptions, and HMO billing, on one line
          for the doctor and the secretary.
        </motion.p>
        <motion.div
          {...enter(reduce, 0.14)}
          className="mt-7 flex flex-wrap items-center justify-center gap-3"
        >
          <Button size="lg" asChild className="group">
            <Link to="/register">
              Start free trial
              <IconArrowRight className="transition-transform duration-150 ease-theme group-hover:translate-x-0.5" />
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <a href="#how">See how it works</a>
          </Button>
        </motion.div>
        <motion.p
          {...enter(reduce, 0.18)}
          className="mt-4 text-body-2 text-muted-foreground"
        >
          14 days free on every plan. No card to start.
        </motion.p>
      </div>

      <motion.div
        {...enter(reduce, 0.24)}
        className="relative mx-auto max-w-[1200px] px-4 pt-12 pb-20 sm:px-6 sm:pb-28"
      >
        <VisitLine />
      </motion.div>
    </section>
  );
}
