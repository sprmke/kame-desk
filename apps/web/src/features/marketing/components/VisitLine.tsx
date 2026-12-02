import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView } from "framer-motion";
import { IconCheck } from "@/components/icons";
import { useIsBelowLg, usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import { EASE_OUT_QUART } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { DemoAvatar } from "@/features/marketing/components/DemoParts";
import { usePageVisible } from "@/features/marketing/lib/usePageVisible";
import {
  LINE_PATIENTS,
  LINE_STOPS,
  billTotal,
  clinicClock,
  collectedAt,
  patientAt,
  type LinePatient,
} from "@/features/marketing/lib/visitLineData";

const TICK_MS = 3200;
/** Stacked on a phone, every card is on screen at once: give each one longer to read. */
const TICK_MS_STACKED = 4600;
const STATIC_TICK = 2;
const GAP_PX = 20;
const SWAP = { duration: 0.28, ease: EASE_OUT_QUART };
/** Outgoing objects leave before the next one lands, so two never overlap. */
const EXIT_FAST = { duration: 0.12, ease: EASE_OUT_QUART };

const PHP = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
  maximumFractionDigits: 0,
});

/** Sample amounts; always rendered inside `dd-nums-finance`. */
function php(amount: number): string {
  return PHP.format(amount);
}

function useLineClock() {
  const reduce = usePrefersReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const visible = usePageVisible();
  const stacked = useIsBelowLg();
  const running = !reduce && inView && visible;
  const [tick, setTick] = useState(STATIC_TICK);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(
      () => setTick((t) => t + 1),
      stacked ? TICK_MS_STACKED : TICK_MS,
    );
    return () => window.clearInterval(id);
  }, [running, stacked]);

  return { ref, tick, running, reduce };
}

/** Seconds since mount, ticking only while the line runs. */
function useElapsed(start: number, running: boolean): number {
  const [s, setS] = useState(start);
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => setS((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [running]);
  return s;
}

/* ----------------------------------------------------------- Stop objects */

function SmsObject({ p, animate }: { p: LinePatient; animate: boolean }) {
  return (
    <div className="flex h-full flex-col rounded-xl bg-card p-3.5 shadow-theme-md">
      <div className="flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-semibold text-heading">Dr. Cruz Clinic</span>
        <span>SMS</span>
      </div>
      <p className="mt-2.5 max-w-[92%] rounded-2xl rounded-tl-xs bg-secondary px-3 py-2 text-[12.5px] leading-[18px] text-heading">
        Hi {p.first}, you're booked with Dr. Cruz on {p.bookedFor}. Reply C to
        confirm.
      </p>
      <motion.div
        className="mt-auto flex items-center justify-end gap-2"
        initial={animate ? { opacity: 0, y: 6 } : false}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SWAP, delay: 0.9 }}
      >
        <span className="flex items-center gap-1 text-[11px] font-medium text-[var(--success-on-tonal)]">
          <IconCheck className="size-3.5" aria-hidden />
          Confirmed
        </span>
        <span className="rounded-2xl rounded-br-xs bg-[var(--primary-strong)] px-3 py-1.5 text-[12.5px] font-semibold text-primary-foreground">
          C
        </span>
      </motion.div>
    </div>
  );
}

function TicketObject({
  p,
  number,
  running,
}: {
  p: LinePatient;
  number: number;
  running: boolean;
}) {
  const waited = useElapsed(150 + ((number * 47) % 240), running);
  const m = Math.floor(waited / 60);
  const s = waited % 60;
  return (
    <div className="mk-object-shadow h-full">
      <div className="mk-ticket flex h-full flex-col bg-card px-4 pt-3">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-semibold text-heading">Queue</span>
          <span>Dr. Cruz · Room 1</span>
        </div>
        <p className="mt-1 text-[34px] leading-[40px] font-semibold tracking-[-0.02em] text-heading dd-nums">
          No. {number.toString().padStart(2, "0")}
        </p>
        <p className="truncate text-[12.5px] text-muted-foreground">
          {p.name} · {p.reason}
        </p>
        <div className="mt-auto flex items-center justify-between border-t border-dashed border-border py-2.5">
          <span className="text-[11px] text-muted-foreground">Waiting</span>
          <span className="text-[14px] font-semibold text-[var(--warning-on-tonal)] dd-nums">
            {m}:{s.toString().padStart(2, "0")}
          </span>
        </div>
      </div>
    </div>
  );
}

function NoteObject({ p }: { p: LinePatient }) {
  return (
    <div className="flex h-full flex-col rounded-xl bg-card p-3.5 shadow-theme-md">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[12.5px] font-semibold text-heading">
          {p.name}
        </span>
        {p.allergy ? (
          <span className="shrink-0 rounded-xs bg-tonal-error px-1.5 py-0.5 text-[11px] font-medium">
            {p.allergy} allergy
          </span>
        ) : (
          <span className="shrink-0 text-[11px] text-muted-foreground">
            No allergies
          </span>
        )}
      </div>
      <dl className="mt-2.5 space-y-1.5 text-[12px] leading-[17px]">
        {(
          [
            ["S", p.subjective],
            ["A", p.assessment],
            ["Rx", p.rx],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <dt className="w-5 shrink-0 font-semibold text-[var(--primary-on-tonal)]">
              {k}
            </dt>
            <dd className="min-w-0 truncate text-heading">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-auto flex items-center gap-1.5 border-t border-border pt-2 text-[11px] text-muted-foreground">
        <IconCheck
          className="size-3.5 text-[var(--success-on-tonal)]"
          aria-hidden
        />
        Signed by Dr. Cruz · version 2
      </p>
    </div>
  );
}

function ReceiptObject({
  p,
  number,
  animate,
}: {
  p: LinePatient;
  number: number;
  animate: boolean;
}) {
  const total = billTotal(p);
  const due = total - p.hmo;
  return (
    <div className="mk-object-shadow h-full">
      <div className="mk-receipt relative flex h-full flex-col bg-card px-3.5 pt-3">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground">
          <span className="font-semibold text-heading">Official receipt</span>
          <span className="dd-nums">OR-{(1400 + number).toString()}</span>
        </div>
        <ul className="mt-2 space-y-1 text-[12px]">
          {p.lines.map((l) => (
            <li key={l.label} className="flex justify-between gap-2">
              <span className="truncate text-heading">{l.label}</span>
              <span className="text-heading dd-nums-finance">
                {php(l.amount)}
              </span>
            </li>
          ))}
          {p.hmo > 0 ? (
            <li className="flex justify-between gap-2 text-muted-foreground">
              <span>HMO covers</span>
              <span className="dd-nums-finance">−{php(p.hmo)}</span>
            </li>
          ) : null}
        </ul>
        <div className="mt-auto flex items-end justify-between border-t border-dashed border-border pt-2">
          <span>
            <span className="block text-[11px] text-muted-foreground">
              Paid by {p.method}
            </span>
            <span className="block text-[15px] font-semibold text-heading dd-nums-finance">
              {php(due)}
            </span>
          </span>
          <motion.span
            className="mb-0.5 rotate-[-8deg] rounded-xs border-2 border-[var(--success-on-tonal)] px-1.5 text-[11px] font-bold tracking-[0.12em] text-[var(--success-on-tonal)]"
            initial={animate ? { opacity: 0, scale: 1.4 } : false}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.22, ease: EASE_OUT_QUART, delay: 0.55 }}
          >
            PAID
          </motion.span>
        </div>
      </div>
    </div>
  );
}

function StopObject({
  stop,
  tick,
  running,
  animate,
}: {
  stop: number;
  tick: number;
  running: boolean;
  animate: boolean;
}) {
  const seq = tick - stop;
  const p = LINE_PATIENTS[patientAt(tick, stop)];
  const number = ((seq % 40) + 40) % 40;
  if (stop === 0) return <SmsObject p={p} animate={animate} />;
  if (stop === 1)
    return <TicketObject p={p} number={number + 3} running={running} />;
  if (stop === 2) return <NoteObject p={p} />;
  return <ReceiptObject p={p} number={number} animate={animate} />;
}

/* ------------------------------------------------------------- Readouts */

function Readouts({ tick }: { tick: number }) {
  const collected = collectedAt(tick);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="flex items-center gap-2.5 text-body-2 text-muted-foreground">
        <span className="relative flex size-2">
          <span className="absolute inset-0 animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
          <span className="relative size-2 rounded-full bg-success" />
        </span>
        <span className="font-semibold text-heading dd-nums">
          Today, {clinicClock(tick)}
        </span>
        <span className="hidden sm:inline">Asia/Manila</span>
      </p>
      <p className="flex items-baseline gap-2 text-body-2 text-muted-foreground">
        Collected today
        <span className="relative inline-flex h-6 min-w-[72px] justify-end overflow-hidden">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={collected}
              className="text-[17px] font-semibold text-heading dd-nums-finance"
              initial={{ y: 16, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -16, opacity: 0 }}
              transition={SWAP}
            >
              {php(collected)}
            </motion.span>
          </AnimatePresence>
        </span>
      </p>
    </div>
  );
}

/* ---------------------------------------------------------------- Layout */

function Token({ name }: { name: string }) {
  return (
    <span className="flex h-9 -translate-x-1/2 -translate-y-1/2 items-center gap-2 rounded-full bg-card py-1 ps-1 pe-3.5 shadow-theme-lg">
      <DemoAvatar name={name} className="size-7 text-[11px]" />
      <span className="text-[13px] font-semibold whitespace-nowrap text-heading">
        {name.split(" ")[0]}
      </span>
    </span>
  );
}

function HorizontalLine({
  tick,
  running,
  reduce,
}: {
  tick: number;
  running: boolean;
  reduce: boolean;
}) {
  const railRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const el = railRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const col = (width - GAP_PX * 3) / 4;
  const centerOf = (stop: number) => stop * (col + GAP_PX) + col / 2;
  const seqs = [0, 1, 2, 3].map((s) => tick - s);

  return (
    <div className="hidden lg:block">
      <div className="grid grid-cols-4 gap-5">
        {LINE_STOPS.map((stop, s) => (
          <div key={stop.id} className="flex flex-col items-stretch">
            <div className="relative h-[176px]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div
                  key={`${s}-${tick - s}`}
                  className="absolute inset-0"
                  initial={reduce ? false : { opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={
                    reduce
                      ? undefined
                      : { opacity: 0, y: -8, transition: EXIT_FAST }
                  }
                  transition={{ ...SWAP, delay: reduce ? 0 : 0.1 + s * 0.07 }}
                >
                  <StopObject
                    stop={s}
                    tick={tick}
                    running={running}
                    animate={!reduce}
                  />
                </motion.div>
              </AnimatePresence>
            </div>
            <span aria-hidden className="mx-auto mt-2 h-4 w-px bg-border" />
          </div>
        ))}
      </div>

      <div ref={railRef} className="relative h-12">
        <motion.div
          aria-hidden
          className="mk-rail mk-rail-flow absolute inset-x-0 top-1/2 h-1.5 origin-left -translate-y-1/2 overflow-hidden rounded-full"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ duration: 0.3, ease: EASE_OUT_QUART, delay: 0.3 }}
        />
        <div className="absolute inset-0 grid grid-cols-4 gap-5">
          {LINE_STOPS.map((stop) => (
            <span key={stop.id} className="relative">
              <span className="absolute start-1/2 top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--color-primary-500)] bg-card" />
            </span>
          ))}
        </div>
        {width > 0 ? (
          <AnimatePresence initial={false}>
            {seqs.map((seq) => {
              const stop = tick - seq;
              const p = LINE_PATIENTS[patientAt(tick, stop)];
              return (
                <motion.div
                  key={seq}
                  className="absolute start-0 top-1/2 z-[1]"
                  initial={reduce ? false : { x: centerOf(-1), opacity: 0 }}
                  animate={{ x: centerOf(stop), opacity: 1 }}
                  exit={{ x: centerOf(4) - col / 2, opacity: 0 }}
                  transition={{ duration: 0.3, ease: EASE_OUT_QUART }}
                >
                  <Token name={p.name} />
                </motion.div>
              );
            })}
          </AnimatePresence>
        ) : null}
      </div>

      <div className="grid grid-cols-4 gap-5 text-center">
        {LINE_STOPS.map((stop) => (
          <div key={stop.id}>
            <p className="text-[15px] font-semibold text-heading">
              {stop.label}
            </p>
            <p className="mt-0.5 text-body-2 text-muted-foreground">
              {stop.detail}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function VerticalLine({
  tick,
  running,
  reduce,
}: {
  tick: number;
  running: boolean;
  reduce: boolean;
}) {
  return (
    <ol className="relative lg:hidden">
      <span
        aria-hidden
        className="mk-rail absolute top-5 bottom-5 start-[18px] w-1.5 rounded-full"
      />
      {LINE_STOPS.map((stop, s) => {
        const p = LINE_PATIENTS[patientAt(tick, s)];
        return (
          <li key={stop.id} className="relative flex gap-4 pb-7 last:pb-0">
            <span className="relative z-[1] flex size-[42px] shrink-0 items-center justify-center rounded-full bg-card shadow-theme-md ring-[3px] ring-[var(--color-primary-500)]">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                  key={`${s}-${tick - s}`}
                  initial={reduce ? false : { opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  transition={SWAP}
                >
                  <DemoAvatar name={p.name} className="size-8" />
                </motion.span>
              </AnimatePresence>
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-semibold text-heading">
                {stop.label}
                <span className="ms-2 text-body-2 font-normal text-muted-foreground">
                  {stop.detail}
                </span>
              </p>
              <div className="relative mt-2.5 h-[184px]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.div
                    key={`${s}-${tick - s}`}
                    className="absolute inset-0"
                    initial={reduce ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={
                      reduce
                        ? undefined
                        : { opacity: 0, y: -8, transition: EXIT_FAST }
                    }
                    transition={{ ...SWAP, delay: reduce ? 0 : 0.1 + s * 0.07 }}
                  >
                    <StopObject
                      stop={s}
                      tick={tick}
                      running={running}
                      animate={!reduce}
                    />
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * The hero's visit line: patients ride one rail from booking to payment, and
 * each stop shows the real thing the clinic produces there: the SMS, the
 * queue ticket, the signed note, the receipt. Pauses off screen, in a
 * background tab, and under reduced motion.
 */
export function VisitLine({ className }: { className?: string }) {
  const { ref, tick, running, reduce } = useLineClock();
  return (
    <div
      ref={ref}
      role="img"
      aria-label="Sample clinic day: patients move from booked, to arrived, to the doctor, to paid. Each stop shows the SMS reminder, the queue ticket, the signed SOAP note, and the receipt."
      className={cn("relative", className)}
    >
      <div aria-hidden className="space-y-6 lg:space-y-7">
        <Readouts tick={tick} />
        <HorizontalLine tick={tick} running={running} reduce={reduce} />
        <VerticalLine tick={tick} running={running} reduce={reduce} />
      </div>
    </div>
  );
}
