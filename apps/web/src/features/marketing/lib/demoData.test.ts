import { describe, expect, it } from "vitest";
import {
  DEMO_DAY,
  DEMO_SCRIPT,
  formatClock,
  initialsOf,
  visitsAtStep,
} from "@/features/marketing/lib/demoData";

describe("landing demo script", () => {
  it("starts from the sample day unchanged", () => {
    expect(visitsAtStep(0)).toEqual(DEMO_DAY);
  });

  it("never has more than one patient in consult", () => {
    for (let s = 0; s <= DEMO_SCRIPT.length; s += 1) {
      const inConsult = visitsAtStep(s).filter(
        (v) => v.status === "In Consultation",
      );
      expect(inConsult.length).toBeLessThanOrEqual(1);
    }
  });

  it("focuses a visit that exists after each step", () => {
    DEMO_SCRIPT.forEach((step, i) => {
      const ids = visitsAtStep(i + 1).map((v) => v.id);
      expect(ids).toContain(step.focus);
    });
  });

  it("ends with the online booking added and the first consults done", () => {
    const end = visitsAtStep(DEMO_SCRIPT.length);
    expect(end.find((v) => v.id === "pg")).toMatchObject({
      online: true,
      status: "Scheduled",
    });
    expect(end.find((v) => v.id === "rd")?.status).toBe("Completed");
    expect(end.find((v) => v.id === "ar")?.status).toBe("In Consultation");
  });

  it("does not mutate the sample day", () => {
    const before = JSON.stringify(DEMO_DAY);
    visitsAtStep(DEMO_SCRIPT.length);
    expect(JSON.stringify(DEMO_DAY)).toBe(before);
  });
});

describe("demo formatting", () => {
  it("formats wait clocks as m:ss", () => {
    expect(formatClock(0)).toBe("0:00");
    expect(formatClock(372)).toBe("6:12");
  });

  it("uses first and last initials", () => {
    expect(initialsOf("Ramon dela Cruz")).toBe("RC");
    expect(initialsOf("Ana Reyes")).toBe("AR");
  });
});
