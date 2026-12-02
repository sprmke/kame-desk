import { test, expect } from "@playwright/test";
import { completeOnboarding, registerOwner } from "./helpers/onboarding";

test.describe("navigation and layout regressions", () => {
  test("settings, insights, activity log, new appointment, and sidebar toggle", async ({
    page,
  }) => {
    await registerOwner(page);
    await completeOnboarding(page);

    await page.goto("/dashboard");
    await page.getByRole("link", { name: "Settings", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/settings\/account/);
    await expect(
      page.getByRole("heading", { name: "Account", level: 3 }),
    ).toBeVisible();

    await page.goto("/dashboard/insights");
    await expect(page).toHaveURL(/\/dashboard\/insights\/appointments/);
    const tabs = page.getByRole("navigation", { name: "Insights" });
    await expect(
      tabs.getByRole("link", { name: "Appointments" }),
    ).toBeVisible();
    await expect(tabs.getByRole("link", { name: "Revenue" })).toBeVisible();
    await expect(
      tabs.getByRole("link", { name: "Patient growth" }),
    ).toBeVisible();
    await expect(
      tabs.getByRole("link", { name: "Top diagnoses" }),
    ).toBeVisible();
    await expect(tabs.getByRole("link", { name: "NPS" })).toBeVisible();

    await page.getByRole("link", { name: "Activity log", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/activity-log/);
    await expect(
      page.getByRole("heading", { name: "Activity log" }),
    ).toBeVisible();

    await page.goto("/dashboard/appointments/new");
    await expect(
      page.getByRole("heading", { name: "New appointment" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Book" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Cancel" })).toBeVisible();

    await page.getByRole("button", { name: "Collapse sidebar" }).click();
    await expect(
      page.getByRole("button", { name: "Expand sidebar" }),
    ).toBeVisible();
    await expect(page.getByText("Collapse sidebar")).toHaveCount(0);
    await page.getByRole("button", { name: "Expand sidebar" }).click();
    await expect(
      page.getByRole("button", { name: "Collapse sidebar" }),
    ).toBeVisible();
  });
});
