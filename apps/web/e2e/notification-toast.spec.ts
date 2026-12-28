import { test, expect, type Page } from "@playwright/test";
import { completeOnboarding, registerOwner } from "./helpers/onboarding";

const ALERTS = [
  { type: "visit.arrived", title: "Patient arrived" },
  { type: "invoice.payment_recorded", title: "Payment recorded" },
];

async function sendAlertsFromAnotherUser(page: Page) {
  await page.routeWebSocket(/\/ws\/clinic\//, (ws) => {
    for (const { type, title } of ALERTS) {
      ws.send(
        JSON.stringify({
          event: "notification.created",
          data: {
            notification_id: type,
            type,
            title,
            body: "E2E Patient",
            href: "/dashboard/waiting-room",
            actor_user_id: "another-user",
            created_at: new Date().toISOString(),
          },
        }),
      );
    }
  });
}

async function gapsBesideIcon(page: Page, title: string) {
  const toast = page
    .locator("[data-sonner-toast]")
    .filter({ has: page.getByText(title, { exact: true }) });
  await expect(toast).toBeVisible();
  const box = (selector: string) =>
    toast.locator(selector).evaluate((el) => {
      const { left, right } = el.getBoundingClientRect();
      return { left, right };
    });
  const icon = await box("[data-icon] > *");
  return {
    title: (await box("[data-title]")).left - icon.right,
    name: (await box("[data-description]")).left - icon.right,
  };
}

test("live alert toasts keep a gap between the icon and the text", async ({
  page,
}) => {
  await registerOwner(page);
  await completeOnboarding(page);
  await sendAlertsFromAnotherUser(page);

  for (const width of [375, 820, 1280]) {
    await page.setViewportSize({ width, height: 812 });
    await page.goto("/dashboard");

    for (const { title } of ALERTS) {
      const gaps = await gapsBesideIcon(page, title);
      expect.soft(gaps.title, `${title}: title at ${width}`).toBeGreaterThan(4);
      expect.soft(gaps.name, `${title}: name at ${width}`).toBeGreaterThan(4);
    }
  }
});
