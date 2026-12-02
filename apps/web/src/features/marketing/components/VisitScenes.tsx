import { useEffect, useState } from "react";
import { motion, type Variants } from "framer-motion";
import { usePrefersReducedMotion } from "@/hooks/useMediaQuery";
import {
  IconBilling,
  IconCheck,
  IconDocuments,
  IconSchedule,
  IconWaiting,
} from "@/components/icons";
import { StatusIndicator } from "@/components/StatusIndicator";
import { Chip } from "@/components/ui/chip";
import { EASE_OUT_QUART } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { DemoAvatar } from "@/features/marketing/components/DemoParts";
import { DEMO_DOCTOR, formatClock } from "@/features/marketing/lib/demoData";

const PHP = new Intl.NumberFormat("en-PH", {
  style: "currency",
  currency: "PHP",
});

/** Sample invoice amounts; rendered with `dd-nums-finance`. */
function formatPhp(amount: number): string {
  return PHP.format(amount);
}

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.05 } },
};
const item: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: EASE_OUT_QUART },
  },
};

/** Stagger container for scene rows; renders static under reduced motion. */
function Stagger({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduce = usePrefersReducedMotion();
  return (
    <motion.div
      className={className}
      variants={list}
      initial={reduce ? false : "hidden"}
      animate="show"
    >
      {children}
    </motion.div>
  );
}

function Row({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div variants={item} className={className}>
      {children}
    </motion.div>
  );
}

function useTicker(startS: number): number {
  const reduce = usePrefersReducedMotion();
  const [s, setS] = useState(startS);
  useEffect(() => {
    if (reduce) return;
    const id = window.setInterval(() => setS((v) => v + 1), 1000);
    return () => window.clearInterval(id);
  }, [reduce]);
  return s;
}

function SceneHeader({
  title,
  aside,
}: {
  title: string;
  aside?: React.ReactNode;
}) {
  return (
    <div className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-border px-4">
      <p className="truncate text-[14px] font-semibold text-heading">{title}</p>
      {aside}
    </div>
  );
}

/* ------------------------------------------------------------------ Book */

const SLOTS = [
  { time: "9:00", name: "Lourdes Bautista", tone: "completed" },
  { time: "9:30", name: "Ramon dela Cruz", tone: "consult" },
  { time: "10:00", name: "Ana Reyes", tone: "arrived" },
  { time: "10:30", name: null, tone: "new" },
  { time: "11:00", name: "Grace Tan", tone: "scheduled" },
  { time: "11:30", name: null, tone: "free" },
] as const;

const SLOT_CLASS: Record<string, { bg: string; dot: string }> = {
  completed: {
    bg: "bg-[var(--calendar-event-completed)]",
    dot: "bg-[var(--status-completed)]",
  },
  consult: {
    bg: "bg-[var(--calendar-event-consult)]",
    dot: "bg-[var(--status-consult)]",
  },
  arrived: {
    bg: "bg-[var(--calendar-event-arrived)]",
    dot: "bg-[var(--status-arrived)]",
  },
  scheduled: {
    bg: "bg-[var(--calendar-event-scheduled)]",
    dot: "bg-[var(--status-scheduled)]",
  },
};

export function BookScene() {
  const reduce = usePrefersReducedMotion();
  return (
    <div className="@container flex h-full flex-col bg-card">
      <SceneHeader
        title="Tuesday, 2 December"
        aside={
          <span className="text-[12px] text-muted-foreground">
            {DEMO_DOCTOR}
          </span>
        }
      />
      <div className="grid min-h-0 flex-1 gap-4 p-4 @md:grid-cols-[1fr_minmax(0,220px)]">
        <Stagger className="flex flex-col gap-1.5">
          {SLOTS.map((slot) => (
            <Row key={slot.time} className="flex items-stretch gap-3">
              <span className="w-11 shrink-0 pt-2 text-[12px] text-muted-foreground dd-nums">
                {slot.time}
              </span>
              {slot.tone === "new" ? (
                <motion.div
                  className="flex h-10 flex-1 items-center gap-2 rounded-xs bg-[var(--calendar-event-confirmed)] px-3 ring-1 ring-[var(--status-confirmed)]/40"
                  initial={reduce ? false : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    duration: 0.28,
                    ease: EASE_OUT_QUART,
                    delay: 0.7,
                  }}
                >
                  <span className="size-2 shrink-0 rounded-full bg-[var(--status-confirmed)]" />
                  <span className="truncate text-[13px] font-semibold text-heading">
                    Miguel Santos
                  </span>
                  <span className="truncate text-[12px] text-muted-foreground">
                    Follow-up
                  </span>
                </motion.div>
              ) : slot.name ? (
                <div
                  className={cn(
                    "flex h-10 flex-1 items-center gap-2 rounded-xs px-3",
                    SLOT_CLASS[slot.tone].bg,
                  )}
                >
                  <span
                    className={cn(
                      "size-2 shrink-0 rounded-full",
                      SLOT_CLASS[slot.tone].dot,
                    )}
                  />
                  <span className="truncate text-[13px] font-medium text-heading">
                    {slot.name}
                  </span>
                </div>
              ) : (
                <div className="h-10 flex-1 rounded-xs border border-dashed border-border" />
              )}
            </Row>
          ))}
        </Stagger>

        <Stagger className="hidden flex-col gap-3 rounded-sm border border-border p-4 @md:flex">
          <Row>
            <p className="text-[13px] font-semibold text-heading">
              New appointment
            </p>
          </Row>
          {[
            ["Patient", "Miguel Santos"],
            ["Service", "Follow-up · 30 min"],
            ["Time", "10:30 AM"],
          ].map(([label, value]) => (
            <Row key={label}>
              <p className="text-[11px] text-muted-foreground">{label}</p>
              <p className="mt-1 flex h-8 items-center rounded-xs border border-input px-2.5 text-[13px] text-heading">
                {value}
              </p>
            </Row>
          ))}
          <Row className="flex items-center gap-1.5 text-[12px] font-medium text-[var(--success-on-tonal)]">
            <IconCheck className="size-3.5" />
            Slot is free
          </Row>
          <Row>
            <span className="flex h-8 items-center justify-center rounded-xs bg-mk-brand text-[13px] font-medium text-primary-foreground">
              Book
            </span>
          </Row>
        </Stagger>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Arrive */

const QUEUE = [
  { name: "Ana Reyes", reason: "Cough, 5 days", arrived: "9:58", waited: 734 },
  { name: "Miguel Santos", reason: "Follow-up", arrived: "10:21", waited: 252 },
  {
    name: "Grace Tan",
    reason: "Annual physical",
    arrived: "10:24",
    waited: 71,
  },
] as const;

function QueueTimer({ start }: { start: number }) {
  const s = useTicker(start);
  return (
    <span className="text-[13px] font-semibold text-[var(--warning-on-tonal)] dd-nums">
      {formatClock(s)}
    </span>
  );
}

export function QueueScene() {
  return (
    <div className="@container flex h-full flex-col bg-card">
      <SceneHeader
        title="Waiting room"
        aside={
          <Chip tone="warning" size="sm" dot>
            3 waiting
          </Chip>
        }
      />
      <Stagger className="flex flex-1 flex-col gap-2 p-4">
        {QUEUE.map((p, i) => (
          <Row
            key={p.name}
            className={cn(
              "flex items-center gap-3 rounded-sm border border-border px-3.5 py-3",
              i === 0 &&
                "border-[var(--status-arrived)]/50 bg-tonal-warning/40",
            )}
          >
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary text-[11px] font-semibold text-heading dd-nums">
              {i + 1}
            </span>
            <DemoAvatar name={p.name} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-[13px] font-medium text-heading">
                {p.name}
              </span>
              <span className="block truncate text-[12px] text-muted-foreground">
                {p.reason} · in at {p.arrived}
              </span>
            </span>
            <span className="flex flex-col items-end gap-1">
              <QueueTimer start={p.waited} />
              {i === 0 ? (
                <span className="hidden h-7 items-center rounded-xs bg-mk-brand px-2.5 text-[12px] font-medium text-primary-foreground @md:inline-flex">
                  Start consult
                </span>
              ) : (
                <span className="hidden @md:block">
                  <StatusIndicator status="Arrived" />
                </span>
              )}
            </span>
          </Row>
        ))}
      </Stagger>
    </div>
  );
}

/* --------------------------------------------------------------- Consult */

const SOAP = [
  ["S", "Dry cough for 5 days. No fever."],
  ["O", "Clear breath sounds. Throat mildly red."],
  ["A", "Acute bronchitis"],
  ["P", "Rest, fluids, review in 1 week if not better."],
] as const;

export function SoapScene() {
  return (
    <div className="@container flex h-full flex-col bg-card">
      <div className="flex shrink-0 items-center gap-3 border-b border-border px-4 py-2.5">
        <DemoAvatar name="Ana Reyes" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold text-heading">
            Ana Reyes
          </span>
          <span className="block text-[12px] text-muted-foreground">
            34 · Female
          </span>
        </span>
        <Chip tone="error" size="sm" dot>
          Penicillin allergy
        </Chip>
      </div>
      <Stagger className="flex min-h-0 flex-1 flex-col gap-3 p-4">
        <Row className="grid grid-cols-4 gap-2">
          {[
            ["BP", "120/80"],
            ["HR", "76"],
            ["Temp", "36.8"],
            ["SpO2", "98%"],
          ].map(([k, v]) => (
            <div key={k} className="rounded-xs bg-secondary px-2.5 py-1.5">
              <p className="text-[11px] text-muted-foreground">{k}</p>
              <p className="text-[13px] font-semibold text-heading dd-nums">
                {v}
              </p>
            </div>
          ))}
        </Row>
        {SOAP.map(([k, v], i) => (
          <Row key={k} className="flex gap-3">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-xs bg-tonal-primary text-[12px] font-semibold">
              {k}
            </span>
            <p className="pt-0.5 text-[13px] text-heading">
              {v}
              {i === SOAP.length - 1 ? (
                <span
                  aria-hidden
                  className="mk-caret ms-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-[var(--primary-strong)]"
                />
              ) : null}
            </p>
          </Row>
        ))}
        <Row className="mt-auto flex items-center gap-3 rounded-sm border border-border px-3 py-2.5">
          <span className="text-[12px] font-semibold text-[var(--primary-on-tonal)]">
            Rx
          </span>
          <span className="min-w-0 flex-1 truncate text-[13px] text-heading">
            Carbocisteine 500 mg · 1 capsule 3 times a day · 5 days
          </span>
        </Row>
        <Row className="flex items-center justify-between gap-3">
          <span className="text-[12px] text-muted-foreground">
            Version 2 · saved 10:41
          </span>
          <span className="flex h-8 items-center rounded-xs bg-mk-brand px-3 text-[12px] font-medium text-primary-foreground">
            Sign note
          </span>
        </Row>
      </Stagger>
    </div>
  );
}

/* ------------------------------------------------------------------ Bill */

const LINES = [
  { label: "Consultation", amount: 800, hmo: 800 },
  { label: "Chest X-ray", amount: 1200, hmo: 700 },
] as const;

export function BillScene() {
  const total = LINES.reduce((s, l) => s + l.amount, 0);
  const hmo = LINES.reduce((s, l) => s + l.hmo, 0);
  return (
    <div className="@container flex h-full flex-col bg-card">
      <SceneHeader
        title="Invoice 0142 · Ana Reyes"
        aside={<StatusIndicatorPaid />}
      />
      <Stagger className="flex min-h-0 flex-1 flex-col gap-1 p-4">
        <Row className="grid grid-cols-[1fr_auto_auto] gap-x-4 pb-2 text-[11px] text-muted-foreground uppercase tracking-[0.6px]">
          <span>Item</span>
          <span className="hidden text-end @md:block">HMO</span>
          <span className="text-end">Amount</span>
        </Row>
        {LINES.map((l) => (
          <Row
            key={l.label}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-t border-border py-2.5 text-[13px]"
          >
            <span className="text-heading">{l.label}</span>
            <span className="hidden text-end text-muted-foreground dd-nums-finance @md:block">
              {formatPhp(l.hmo)}
            </span>
            <span className="text-end font-medium text-heading dd-nums-finance">
              {formatPhp(l.amount)}
            </span>
          </Row>
        ))}
        <Row className="mt-1 space-y-1.5 border-t border-border pt-3 text-[13px]">
          <p className="flex justify-between gap-3">
            <span className="text-muted-foreground">Total</span>
            <span className="text-heading dd-nums-finance">
              {formatPhp(total)}
            </span>
          </p>
          <p className="flex justify-between gap-3">
            <span className="text-muted-foreground">HMO covers</span>
            <span className="text-heading dd-nums-finance">
              −{formatPhp(hmo)}
            </span>
          </p>
          <p className="flex justify-between gap-3 text-[15px] font-semibold">
            <span className="text-heading">Patient pays</span>
            <span className="text-heading dd-nums-finance">
              {formatPhp(total - hmo)}
            </span>
          </p>
        </Row>
        <Row className="mt-auto grid gap-2 pt-3 @md:grid-cols-2">
          <span className="flex items-center gap-2 rounded-xs bg-secondary px-3 py-2 text-[12px] text-heading">
            <IconBilling className="size-4 text-muted-foreground" />
            GCash · {formatPhp(total - hmo)}
          </span>
          <span className="flex items-center gap-2 rounded-xs bg-secondary px-3 py-2 text-[12px] text-heading">
            <IconDocuments className="size-4 text-muted-foreground" />
            HMO claim · Submitted
          </span>
        </Row>
      </Stagger>
    </div>
  );
}

function StatusIndicatorPaid() {
  return (
    <Chip tone="success" size="sm" icon={<IconCheck className="size-3.5" />}>
      Paid
    </Chip>
  );
}

/* -------------------------------------------------------------- Chapters */

export const VISIT_CHAPTERS = [
  {
    id: "book",
    step: "Book",
    title: "Book without double-booking",
    body: "Pick a free slot and the desk blocks overlaps for you. Patients can also book themselves from your clinic link.",
    Icon: IconSchedule,
    Scene: BookScene,
  },
  {
    id: "arrive",
    step: "Arrive",
    title: "See who is waiting, and for how long",
    body: "Check patients in with one tap. The doctor and the front desk watch the same live queue.",
    Icon: IconWaiting,
    Scene: QueueScene,
  },
  {
    id: "consult",
    step: "Consult",
    title: "Write the note while the patient is in the room",
    body: "Vitals, SOAP, and prescriptions on one screen, with allergies in view. Every save keeps the earlier version.",
    Icon: IconDocuments,
    Scene: SoapScene,
  },
  {
    id: "bill",
    step: "Bill",
    title: "Bill self-pay and HMO together",
    body: "Split the HMO share from what the patient pays, record cash, card, or GCash, and track the claim.",
    Icon: IconBilling,
    Scene: BillScene,
  },
] as const;

export type VisitChapterId = (typeof VISIT_CHAPTERS)[number]["id"];
