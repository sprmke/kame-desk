/**
 * Sample clinic used by the landing page and auth tour. Every name is invented;
 * nothing here is read from the API.
 */

export type DemoStatus =
  "Scheduled" | "Confirmed" | "Arrived" | "In Consultation" | "Completed";

export type DemoVisit = {
  id: string;
  time: string;
  name: string;
  reason: string;
  status: DemoStatus;
  /** Seconds already waited when the demo starts (Arrived only). */
  waitedS?: number;
  /** Booked through the public booking link. */
  online?: boolean;
};

export const DEMO_DOCTOR = "Dr. Cruz";

export const DEMO_DAY: DemoVisit[] = [
  {
    id: "lb",
    time: "9:00",
    name: "Lourdes Bautista",
    reason: "Follow-up",
    status: "Completed",
  },
  {
    id: "rd",
    time: "9:30",
    name: "Ramon dela Cruz",
    reason: "New consult",
    status: "In Consultation",
  },
  {
    id: "ar",
    time: "10:00",
    name: "Ana Reyes",
    reason: "Cough, 5 days",
    status: "Arrived",
    waitedS: 6 * 60 + 12,
  },
  {
    id: "ms",
    time: "10:30",
    name: "Miguel Santos",
    reason: "Follow-up",
    status: "Confirmed",
  },
  {
    id: "gt",
    time: "11:00",
    name: "Grace Tan",
    reason: "Annual physical",
    status: "Scheduled",
  },
];

export type DemoToast = { title: string; detail: string };

export type DemoStep = {
  apply: (visits: DemoVisit[]) => DemoVisit[];
  toast?: DemoToast;
  /** Row to highlight after this step. */
  focus: string;
};

function setStatus(id: string, status: DemoStatus, waitedS?: number) {
  return (visits: DemoVisit[]) =>
    visits.map((v) => (v.id === id ? { ...v, status, waitedS } : v));
}

/** One clinic morning, played in order and then reset. */
export const DEMO_SCRIPT: DemoStep[] = [
  { apply: setStatus("ms", "Arrived", 4), focus: "ms" },
  {
    apply: setStatus("rd", "Completed"),
    focus: "rd",
    toast: { title: "Payment recorded", detail: "Ramon dela Cruz · Cash" },
  },
  { apply: setStatus("ar", "In Consultation"), focus: "ar" },
  {
    apply: (visits) => [
      ...visits,
      {
        id: "pg",
        time: "11:30",
        name: "Paolo Garcia",
        reason: "Skin check",
        status: "Scheduled",
        online: true,
      },
    ],
    focus: "pg",
    toast: { title: "New online booking", detail: "Paolo Garcia · 11:30 AM" },
  },
  { apply: setStatus("gt", "Confirmed"), focus: "gt" },
];

export function visitsAtStep(step: number): DemoVisit[] {
  return DEMO_SCRIPT.slice(0, step).reduce((acc, s) => s.apply(acc), DEMO_DAY);
}

export function initialsOf(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  return `${parts[0]?.[0] ?? ""}${parts[parts.length - 1]?.[0] ?? ""}`;
}

export function formatClock(totalS: number): string {
  const m = Math.floor(totalS / 60);
  const s = totalS % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}
