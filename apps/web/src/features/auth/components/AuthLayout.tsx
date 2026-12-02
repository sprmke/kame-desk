import { Link } from "@tanstack/react-router";
import { MotionConfig, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { IconEligibility } from "@/components/icons";
import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { EASE_OUT_QUART } from "@/lib/motion";
import { useIsBelowLg } from "@/hooks/useMediaQuery";
import { AuthShowcase } from "@/features/auth/components/AuthShowcase";
import { BrandWordmark } from "@/features/marketing/components/MarketingChrome";

function enter(reduce: boolean | null, delay: number) {
  return {
    initial: reduce ? false : { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.3, ease: EASE_OUT_QUART, delay },
  } as const;
}

/**
 * Auth template: brand panel with the product tour (lg+) beside a quiet form
 * column. Below lg only the form renders, so the tour never animates hidden.
 */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const reduce = usePrefersReducedMotion();
  const belowLg = useIsBelowLg();
  const year = new Date().getFullYear();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh bg-card lg:grid lg:grid-cols-[minmax(0,1.15fr)_minmax(480px,1fr)]">
        <aside
          aria-label="About KameDesk"
          className="bg-auth-panel relative hidden min-h-dvh flex-col overflow-hidden px-12 py-9 lg:flex xl:px-16"
        >
          <Link
            to="/"
            aria-label="KameDesk home"
            className="relative w-fit rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-white/80"
          >
            <BrandWordmark onBrand />
          </Link>

          <div className="relative my-auto w-full max-w-[620px] py-10">
            {belowLg ? null : <AuthShowcase />}
          </div>

          <p className="relative flex items-center gap-2 text-body-2 text-white/85">
            <IconEligibility className="size-4 shrink-0" aria-hidden />
            Patient data stays inside your clinic. Every change is logged.
          </p>
        </aside>

        <main className="flex min-h-dvh flex-col px-5 py-5 sm:px-10 sm:py-8">
          <div className="flex items-center justify-between gap-3">
            <Link
              to="/"
              aria-label="KameDesk home"
              className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/40 lg:invisible"
            >
              <BrandWordmark />
            </Link>
            <ThemeToggle />
          </div>

          <div className="mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-12">
            <motion.h1
              {...enter(reduce, 0)}
              className="text-[28px] leading-[1.15] font-semibold tracking-[-0.02em] text-heading sm:text-[32px]"
            >
              {title}
            </motion.h1>
            {subtitle ? (
              <motion.p
                {...enter(reduce, 0.05)}
                className="mt-2.5 text-body-1 text-muted-foreground sm:text-[16px] sm:leading-[24px]"
              >
                {subtitle}
              </motion.p>
            ) : null}
            <motion.div {...enter(reduce, 0.1)} className="mt-9 flex flex-col">
              {children}
            </motion.div>
          </div>

          <p className="text-center text-body-2 text-muted-foreground">
            © {year} KameDesk
          </p>
        </main>
      </div>
    </MotionConfig>
  );
}
