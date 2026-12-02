import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import {
  IconActivityLog,
  IconAssistant,
  IconCheck,
  IconSearch,
  IconEdit,
} from "@/components/icons";
import { EASE_OUT_QUART } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Reveal } from "@/features/marketing/components/Reveal";
import { usePageVisible } from "@/features/marketing/lib/usePageVisible";

const TIERS = [
  {
    Icon: IconSearch,
    title: "Looks things up",
    body: "Finds patients, open slots, and unpaid invoices right away.",
  },
  {
    Icon: IconActivityLog,
    title: "Handles routine work",
    body: "Books inside clinic hours and logs every action it takes.",
  },
  {
    Icon: IconEdit,
    title: "Asks before it writes",
    body: "Notes, prescriptions, billing, and patient messages wait for your confirm.",
  },
] as const;

/** Beat times in ms. The last beat restarts the loop. */
const BEATS = [250, 900, 1900, 2400, 4600, 5100, 10500] as const;
const FINAL_PHASE = 6;

const fade = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0 },
  transition: { duration: 0.26, ease: EASE_OUT_QUART },
} as const;

function ChatDemo() {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const visible = usePageVisible();
  const [phase, setPhase] = useState(0);
  const [run, setRun] = useState(0);

  useEffect(() => {
    if (reduce) {
      setPhase(FINAL_PHASE);
      return;
    }
    if (!inView || !visible) return;
    setPhase(0);
    const timers = BEATS.map((ms, i) =>
      window.setTimeout(() => {
        if (i === BEATS.length - 1) setRun((r) => r + 1);
        else setPhase(i + 1);
      }, ms),
    );
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reduce, inView, visible, run]);

  const confirmed = phase >= 6;

  return (
    <div
      ref={ref}
      role="img"
      aria-label="The assistant drafts a SOAP note and waits for the doctor to confirm before saving it"
      className="bg-mk-ink-raised border-mk-ink flex h-[440px] flex-col overflow-hidden rounded-xl border shadow-theme-xl"
    >
      <div
        aria-hidden
        className="border-mk-ink flex h-12 shrink-0 items-center gap-2.5 border-b px-4"
      >
        <span className="flex size-7 items-center justify-center rounded-full bg-[var(--primary-strong)] text-white">
          <IconAssistant className="size-4" />
        </span>
        <p className="text-[14px] font-semibold">Clinic assistant</p>
        <span className="text-mk-ink-muted ms-auto text-[12px]">
          Ana Reyes · Today
        </span>
      </div>

      <div
        aria-hidden
        className="flex flex-1 flex-col gap-3 overflow-hidden p-4"
      >
        <AnimatePresence>
          {phase >= 1 ? (
            <motion.div
              key="user"
              {...fade}
              className="ms-auto max-w-[80%] rounded-md rounded-ee-xs bg-[var(--primary-strong)] px-3.5 py-2.5 text-[13px] text-white"
            >
              Draft a SOAP note for Ana Reyes from today's visit.
            </motion.div>
          ) : null}

          {phase === 2 ? (
            <motion.div
              key="typing"
              {...fade}
              className="flex w-fit gap-1 rounded-md bg-white/8 px-3.5 py-3"
            >
              {[0, 1, 2].map((d) => (
                <span
                  key={d}
                  className="size-1.5 animate-pulse rounded-full bg-white/60"
                  style={{ animationDelay: `${d * 150}ms` }}
                />
              ))}
            </motion.div>
          ) : null}

          {phase >= 3 ? (
            <motion.p
              key="reply"
              {...fade}
              className="max-w-[85%] text-[13px] leading-5"
            >
              Here is a draft from the visit notes. Check it, then confirm to
              save it to the chart.
            </motion.p>
          ) : null}

          {phase >= 4 ? (
            <motion.div
              key="card"
              {...fade}
              className="border-mk-ink rounded-md border bg-white/4 p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[13px] font-semibold">SOAP draft</p>
                <span
                  className={cn(
                    "rounded-xs px-2 py-0.5 text-[11px] font-medium transition-colors duration-200",
                    confirmed
                      ? "bg-success/20 text-success"
                      : "bg-warning/20 text-warning",
                  )}
                >
                  {confirmed ? "Saved" : "Needs your confirm"}
                </span>
              </div>
              <dl className="text-mk-ink-muted mt-2.5 space-y-1.5 text-[12px]">
                {[
                  ["S", "Dry cough for 5 days. No fever."],
                  ["A", "Acute bronchitis"],
                  ["P", "Rest, fluids, review in 1 week."],
                ].map(([k, v]) => (
                  <div key={k} className="flex gap-2.5">
                    <dt className="w-3 font-semibold text-white">{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
              <div className="mt-3.5 h-8">
                <AnimatePresence mode="popLayout" initial={false}>
                  {confirmed ? (
                    <motion.p
                      key="done"
                      {...fade}
                      className="flex h-8 items-center gap-2 text-[12px] text-success"
                    >
                      <IconCheck className="size-4" />
                      Saved as version 1. Added to the audit log.
                    </motion.p>
                  ) : (
                    <motion.div key="actions" {...fade} className="flex gap-2">
                      <motion.span
                        animate={
                          phase === 5 ? { scale: [1, 0.94, 1] } : { scale: 1 }
                        }
                        transition={{ duration: 0.24 }}
                        className="flex h-8 items-center rounded-xs bg-[var(--primary-strong)] px-3.5 text-[12px] font-medium text-white"
                      >
                        Confirm
                      </motion.span>
                      <span className="flex h-8 items-center rounded-xs border border-white/20 px-3.5 text-[12px]">
                        Edit
                      </span>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div aria-hidden className="border-mk-ink border-t p-3">
        <div className="text-mk-ink-muted flex h-10 items-center rounded-sm bg-white/5 px-3.5 text-[13px]">
          Ask about a patient, a slot, or an invoice
        </div>
      </div>
    </div>
  );
}

export function AssistantSection() {
  return (
    <section id="assistant" className="bg-mk-ink scroll-mt-16">
      <div className="mx-auto grid max-w-[1200px] items-center gap-12 px-4 py-20 sm:px-6 sm:py-28 lg:grid-cols-2 lg:gap-20">
        <Reveal>
          <p className="text-overline text-primary-200">Clinic assistant</p>
          <h2 className="text-display-2 mt-4 text-white">
            Ask in plain words. Nothing clinical saves until you confirm.
          </h2>
          <p className="text-lead text-mk-ink-muted mt-5 max-w-[46ch]">
            The assistant uses your own sign-in and role on every request, and
            each step it takes shows up in the audit log.
          </p>
          <ul className="mt-10 space-y-6">
            {TIERS.map(({ Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="border-mk-ink flex size-10 shrink-0 items-center justify-center rounded-sm border bg-white/5 text-primary-200">
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-[16px] font-semibold text-white">
                    {title}
                  </span>
                  <span className="text-mk-ink-muted mt-1 block text-body-1">
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.08}>
          <ChatDemo />
        </Reveal>
      </div>
    </section>
  );
}
