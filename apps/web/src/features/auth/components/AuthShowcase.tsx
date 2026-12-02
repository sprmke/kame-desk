import {
  useCallback,
  useId,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { IconPause, IconPlay } from "@/components/icons";
import { EASE_OUT_QUART } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { VISIT_CHAPTERS } from "@/features/marketing/components/VisitScenes";
import { usePageVisible } from "@/features/marketing/lib/usePageVisible";

const CHAPTER_MS = 6000;

/**
 * Auth panel tour: one product screen per visit step, a tab rail whose active
 * bar fills while the chapter plays, pause on hover, focus, background tab, or
 * the pause button. No autoplay under reduced motion.
 */
export function AuthShowcase({ className }: { className?: string }) {
  const baseId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const inView = useInView(rootRef, { amount: 0.3 });
  const visible = usePageVisible();
  const reduce = usePrefersReducedMotion();

  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);

  const count = VISIT_CHAPTERS.length;
  const autoplay = !reduce && !userPaused;
  const running = autoplay && inView && visible && !hovered && !focused;
  const chapter = VISIT_CHAPTERS[index];
  const Scene = chapter.Scene;

  const goTo = useCallback(
    (next: number, focusTab = false) => {
      const i = (next + count) % count;
      setIndex(i);
      if (focusTab) tabRefs.current[i]?.focus();
    },
    [count],
  );

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const map: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowLeft: index - 1,
      Home: 0,
      End: count - 1,
    };
    const target = map[event.key];
    if (target === undefined) return;
    event.preventDefault();
    goTo(target, true);
  };

  return (
    <div
      ref={rootRef}
      role="region"
      aria-roledescription="carousel"
      aria-label="KameDesk tour"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocused(false);
        }
      }}
      className={cn("w-full", className)}
    >
      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${chapter.id}`}
        className="relative h-[clamp(300px,calc(100dvh-400px),440px)] overflow-hidden rounded-xl mk-window bg-card ring-1 ring-white/15"
      >
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={chapter.id}
            aria-hidden
            className="absolute inset-0"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.28, ease: EASE_OUT_QUART }}
          >
            <Scene />
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-6 flex items-start gap-4">
        <div className="min-w-0 flex-1" aria-live="polite">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.div
              key={chapter.id}
              initial={reduce ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: EASE_OUT_QUART }}
            >
              <p className="text-[18px] font-semibold tracking-[-0.01em] text-white">
                {chapter.title}
              </p>
              <p className="mt-1 max-w-[52ch] text-body-1 text-white/90">
                {chapter.body}
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
        {!reduce ? (
          <button
            type="button"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? "Play tour" : "Pause tour"}
            className="flex size-11 shrink-0 items-center justify-center rounded-full text-white/80 ring-1 ring-white/25 transition-colors duration-150 ease-theme outline-none hover:bg-white/10 hover:text-white focus-visible:ring-2 focus-visible:ring-white"
          >
            {userPaused ? (
              <IconPlay className="size-4" aria-hidden />
            ) : (
              <IconPause className="size-4" aria-hidden />
            )}
          </button>
        ) : null}
      </div>

      <div
        role="tablist"
        aria-label="Tour steps"
        className="mt-5 grid grid-cols-4 gap-3"
      >
        {VISIT_CHAPTERS.map((c, i) => {
          const selected = i === index;
          return (
            <button
              key={c.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              id={`${baseId}-tab-${c.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              onClick={() => goTo(i)}
              onKeyDown={onTabKey}
              className="group flex min-h-11 flex-col gap-2 rounded-xs pt-1 text-start outline-none focus-visible:ring-2 focus-visible:ring-white/80"
            >
              <span className="relative h-[3px] w-full overflow-hidden rounded-full bg-white/20">
                {selected ? (
                  autoplay ? (
                    <span
                      key={`${c.id}-${index}`}
                      className="mk-progress absolute inset-0 rounded-full bg-white"
                      style={{
                        animationDuration: `${CHAPTER_MS}ms`,
                        animationPlayState: running ? "running" : "paused",
                      }}
                      onAnimationEnd={() => goTo(index + 1)}
                    />
                  ) : (
                    <span className="absolute inset-0 rounded-full bg-white" />
                  )
                ) : null}
              </span>
              <span
                className={cn(
                  "text-body-2 font-medium transition-colors duration-150",
                  selected
                    ? "text-white"
                    : "text-white/80 group-hover:text-white",
                )}
              >
                {c.step}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
