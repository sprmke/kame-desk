import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { EASE_OUT_QUART } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { DemoWindow } from "@/features/marketing/components/DemoParts";
import { Reveal } from "@/features/marketing/components/Reveal";
import { VISIT_CHAPTERS } from "@/features/marketing/components/VisitScenes";

/**
 * Scroll story (lg+): chapters scroll on the left while one sticky window on
 * the right swaps to the matching screen. Below lg each chapter carries its
 * own screen inline.
 */
export function VisitFlowSection() {
  const reduce = usePrefersReducedMotion();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const index = Number((entry.target as HTMLElement).dataset.index);
          if (!Number.isNaN(index)) setActive(index);
        }
      },
      { rootMargin: "-45% 0px -45% 0px" },
    );
    for (const el of refs.current) if (el) observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const chapter = VISIT_CHAPTERS[active];
  const Scene = chapter.Scene;

  return (
    <section id="how" className="scroll-mt-16 bg-background">
      <div className="mx-auto max-w-[1200px] px-4 py-20 sm:px-6 sm:py-28">
        <Reveal className="max-w-2xl">
          <p className="text-overline text-[var(--primary-strong)]">
            How a visit flows
          </p>
          <h2 className="text-display-2 mt-4 text-heading">
            One screen for each part of the visit.
          </h2>
          <p className="text-lead mt-5 text-muted-foreground">
            The secretary and the doctor work on the same record, so nothing
            gets copied twice.
          </p>
        </Reveal>

        <div className="mt-12 lg:mt-4 lg:grid lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
          <ol className="relative">
            <span
              aria-hidden
              className="absolute start-[15px] top-0 bottom-0 hidden w-px bg-border lg:block"
            />
            {VISIT_CHAPTERS.map((c, i) => {
              const ChapterScene = c.Scene;
              const isActive = i === active;
              return (
                <li key={c.id} className="relative">
                  <div
                    ref={(el) => {
                      refs.current[i] = el;
                    }}
                    data-index={i}
                    className="flex flex-col justify-center py-8 lg:min-h-[64vh] lg:py-0 lg:ps-14"
                  >
                    <span
                      aria-hidden
                      className={cn(
                        "absolute start-0 hidden size-[31px] items-center justify-center rounded-full border text-[12px] font-semibold transition-colors duration-200 ease-theme dd-nums lg:flex",
                        isActive
                          ? "border-transparent bg-mk-brand text-primary-foreground shadow-primary-sm"
                          : "border-border bg-card text-muted-foreground",
                      )}
                    >
                      {i + 1}
                    </span>
                    <div>
                      <p className="flex items-center gap-2 text-body-2 font-semibold text-[var(--primary-strong)]">
                        <c.Icon className="size-4" aria-hidden />
                        {c.step}
                      </p>
                      <h3
                        className={cn(
                          "mt-3 text-[24px] leading-[1.2] font-semibold tracking-[-0.02em] text-balance transition-colors duration-200 ease-theme sm:text-[28px]",
                          isActive
                            ? "text-heading"
                            : "text-heading lg:text-muted-foreground",
                        )}
                      >
                        {c.title}
                      </h3>
                      <p className="mt-3 max-w-[44ch] text-pretty text-body-1 text-muted-foreground sm:text-[16px] sm:leading-[26px]">
                        {c.body}
                      </p>
                    </div>
                    <Reveal className="mt-6 lg:hidden">
                      <DemoWindow
                        label={`KameDesk · ${c.step}`}
                        className="h-[380px]"
                      >
                        <div aria-hidden className="h-full">
                          <ChapterScene />
                        </div>
                      </DemoWindow>
                    </Reveal>
                  </div>
                </li>
              );
            })}
          </ol>

          <div className="hidden lg:block">
            <div className="sticky top-[calc(50vh-230px)] h-[460px]">
              <DemoWindow
                label={`KameDesk · ${chapter.step}`}
                className="h-full"
              >
                <div
                  role="img"
                  aria-label={`${chapter.step}: ${chapter.title}`}
                  className="absolute inset-0"
                >
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.div
                      key={chapter.id}
                      aria-hidden
                      className="absolute inset-0"
                      initial={reduce ? false : { opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={reduce ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: EASE_OUT_QUART }}
                    >
                      <Scene />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </DemoWindow>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
