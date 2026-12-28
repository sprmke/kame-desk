import { act, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { api, type ActivityLogEntry, type Invoice } from "@/lib/apiClient";
import { queryClient } from "@/lib/queryClient";
import { InvoiceDetailPage } from "./InvoiceDetailPage";

vi.mock("@tanstack/react-router", () => ({
  Link: ({ children }: { children: ReactNode }) => <a href="/">{children}</a>,
}));

vi.mock("@/lib/auth", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/auth")>()),
  getClinicId: () => "clinic-1",
}));

const issued: Invoice = {
  id: "inv-1",
  clinic_id: "clinic-1",
  patient_id: "patient-1",
  appointment_id: null,
  invoice_number: "INV-0001",
  status: "partially_paid",
  subtotal: "1000.00",
  total: "1000.00",
  void_reason: null,
  issued_at: "2026-01-05T02:00:00Z",
  voided_at: null,
  created_by_user_id: "user-1",
  created_at: "2026-01-05T02:00:00Z",
  updated_at: "2026-01-05T02:00:00Z",
  line_items: [],
  amount_paid: "600.00",
  balance_due: "400.00",
  financing_available: true,
  financing_status: null,
};

describe("InvoiceDetailPage activity card", () => {
  let root: Root;
  let invoice: Invoice;
  let activity: ActivityLogEntry[];

  function write(summary: string, changes: Partial<Invoice>) {
    invoice = { ...invoice, ...changes };
    activity = [
      {
        id: `log-${activity.length}`,
        clinic_id: "clinic-1",
        actor_user_id: "user-1",
        actor_name: "Test Staff",
        actor_type: "user",
        action: "invoice.test",
        target_type: "invoice",
        target_id: "inv-1",
        summary,
        metadata: null,
        created_at: "2026-01-05T03:00:00Z",
      },
      ...activity,
    ];
    return Promise.resolve(invoice);
  }

  function button(name: string) {
    const match = [...document.querySelectorAll("button")].find(
      (el) => el.textContent?.trim() === name,
    );
    if (!match) throw new Error(`no "${name}" button`);
    return match;
  }

  async function click(name: string) {
    await act(async () => button(name).click());
  }

  async function fill(id: string, value: string) {
    const input = document.getElementById(id) as HTMLInputElement;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        HTMLInputElement.prototype,
        "value",
      )?.set?.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  }

  async function shows(text: string) {
    await act(() =>
      vi.waitFor(() => expect(document.body.textContent).toContain(text)),
    );
  }

  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
    invoice = issued;
    activity = [];
    vi.spyOn(api, "getInvoice").mockImplementation(async () => invoice);
    vi.spyOn(api, "listActivityLog").mockImplementation(async () => ({
      items: activity,
      total: activity.length,
      page: 1,
      page_size: 20,
    }));

    const container = document.body.appendChild(document.createElement("div"));
    root = createRoot(container);
    await act(async () =>
      root.render(
        <QueryClientProvider client={queryClient}>
          <InvoiceDetailPage patientId="patient-1" invoiceId="inv-1" />
        </QueryClientProvider>,
      ),
    );
    await shows("No activity yet");
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    document.body.replaceChildren();
    queryClient.clear();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("shows a payment right after it is recorded", async () => {
    vi.spyOn(api, "recordPayment").mockImplementation(() =>
      write("Payment recorded", {
        status: "paid",
        amount_paid: "1000.00",
        balance_due: "0.00",
      }),
    );

    await click("Pay");
    await click("Record");

    await shows("Payment recorded");
    expect(api.listActivityLog).toHaveBeenCalledTimes(2);
    expect(button("Pay").disabled).toBe(true);
  });

  it("shows a credit right after it is issued", async () => {
    vi.spyOn(api, "createCreditNote").mockImplementation(() =>
      write("Credit note issued", { amount_credited: "100.00" }),
    );

    await fill("credit-amount", "100.00");
    await fill("credit-reason", "Overcharged");
    await click("Issue credit");

    await shows("Credit note issued");
    await shows("Credited");
  });

  it("shows the financing request right after it is sent", async () => {
    vi.spyOn(api, "sendInvoiceToFinancing").mockImplementation(() =>
      write("Invoice sent to financing partner", {
        financing_status: "requested",
      }),
    );

    await click("Send to financing");

    await shows("Invoice sent to financing partner");
    await shows("Financing: requested");
  });
});
