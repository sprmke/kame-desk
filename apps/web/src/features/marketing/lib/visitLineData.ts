/**
 * Sample patients for the hero's visit line. Every name, amount, and note is
 * invented; nothing here comes from the API.
 */

export type LinePatient = {
  name: string;
  first: string;
  reason: string;
  bookedFor: string;
  allergy?: string;
  subjective: string;
  assessment: string;
  rx: string;
  lines: { label: string; amount: number }[];
  /** Part of the bill the HMO covers. */
  hmo: number;
  method: "GCash" | "Cash" | "Card";
};

export const LINE_PATIENTS: LinePatient[] = [
  {
    name: "Ana Reyes",
    first: "Ana",
    reason: "Cough, 5 days",
    bookedFor: "Tue 2 Dec, 10:00 AM",
    allergy: "Penicillin",
    subjective: "Dry cough for 5 days. No fever.",
    assessment: "Acute bronchitis",
    rx: "Carbocisteine 500 mg, 3x a day, 5 days",
    lines: [
      { label: "Consultation", amount: 800 },
      { label: "Chest X-ray", amount: 1200 },
    ],
    hmo: 1500,
    method: "GCash",
  },
  {
    name: "Paolo Garcia",
    first: "Paolo",
    reason: "Skin rash",
    bookedFor: "Tue 2 Dec, 10:30 AM",
    subjective: "Itchy rash on both forearms, 3 days.",
    assessment: "Contact dermatitis",
    rx: "Cetirizine 10 mg, once a day, 7 days",
    lines: [
      { label: "Consultation", amount: 800 },
      { label: "Skin scraping", amount: 450 },
    ],
    hmo: 0,
    method: "Cash",
  },
  {
    name: "Ramon dela Cruz",
    first: "Ramon",
    reason: "BP follow-up",
    bookedFor: "Tue 2 Dec, 11:00 AM",
    subjective: "No headaches. Takes meds daily.",
    assessment: "Hypertension, controlled",
    rx: "Amlodipine 5 mg, once a day, 30 days",
    lines: [{ label: "Follow-up", amount: 600 }],
    hmo: 600,
    method: "Card",
  },
  {
    name: "Grace Tan",
    first: "Grace",
    reason: "Annual physical",
    bookedFor: "Tue 2 Dec, 11:30 AM",
    subjective: "No complaints. Due for yearly check.",
    assessment: "Healthy adult",
    rx: "CBC and lipid panel requested",
    lines: [
      { label: "Annual physical", amount: 1500 },
      { label: "Lab request", amount: 350 },
    ],
    hmo: 1200,
    method: "GCash",
  },
  {
    name: "Miguel Santos",
    first: "Miguel",
    reason: "Twisted ankle",
    bookedFor: "Tue 2 Dec, 1:00 PM",
    allergy: "Aspirin",
    subjective: "Rolled left ankle playing ball.",
    assessment: "Ankle sprain, grade 1",
    rx: "Paracetamol 500 mg, every 6 hours, 3 days",
    lines: [
      { label: "Consultation", amount: 800 },
      { label: "Ankle strap", amount: 350 },
    ],
    hmo: 800,
    method: "Cash",
  },
];

export const LINE_STOPS = [
  { id: "booked", label: "Booked", detail: "SMS reminder" },
  { id: "arrived", label: "Arrived", detail: "Live queue" },
  { id: "consult", label: "With the doctor", detail: "SOAP and Rx" },
  { id: "paid", label: "Paid", detail: "HMO and GCash" },
] as const;

/** Patient index (into LINE_PATIENTS) standing at `stop` on tick `tick`. */
export function patientAt(tick: number, stop: number): number {
  const n = LINE_PATIENTS.length;
  return (((tick - stop) % n) + n) % n;
}

export function billTotal(p: LinePatient): number {
  return p.lines.reduce((sum, l) => sum + l.amount, 0);
}

/** Clinic clock: opens 9:00 AM, each tick is 6 minutes of clinic time. */
export function clinicClock(tick: number): string {
  const minutes = 9 * 60 + tick * 6;
  const h24 = Math.floor(minutes / 60) % 24;
  const m = minutes % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${m.toString().padStart(2, "0")} ${h24 < 12 ? "AM" : "PM"}`;
}

/** Money collected after `tick` ticks (each tick one patient reaches Paid). */
export function collectedAt(tick: number, base = 6400): number {
  let sum = base;
  for (let t = 0; t <= tick; t += 1) {
    const p = LINE_PATIENTS[patientAt(t, 3)];
    sum += billTotal(p) - p.hmo;
  }
  return sum;
}
