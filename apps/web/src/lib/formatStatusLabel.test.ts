import { describe, expect, it } from "vitest";
import { formatAuditAction, formatStatusLabel } from "./formatStatusLabel";

describe("formatStatusLabel", () => {
  it("sentence-cases status tokens", () => {
    expect(formatStatusLabel("pending")).toBe("Pending");
    expect(formatStatusLabel("partially_paid")).toBe("Partially paid");
    expect(formatStatusLabel("pending_enrollment")).toBe("Pending enrollment");
  });

  it("keeps known acronyms uppercase", () => {
    expect(formatStatusLabel("sms")).toBe("SMS");
    expect(formatStatusLabel("whatsapp")).toBe("WhatsApp");
    expect(formatStatusLabel("ai_assistant")).toBe("AI assistant");
    expect(formatStatusLabel("hmo")).toBe("HMO");
  });

  it("leaves already sentence-cased labels alone", () => {
    expect(formatStatusLabel("No Show")).toBe("No Show");
  });
});

describe("formatAuditAction", () => {
  it("turns action codes into sentence case", () => {
    expect(formatAuditAction("clinic.updated")).toBe("Clinic updated");
    expect(formatAuditAction("invoice.payment_recorded")).toBe(
      "Invoice payment recorded",
    );
    expect(formatAuditAction("appointment.status_changed")).toBe(
      "Appointment status changed",
    );
  });
});
