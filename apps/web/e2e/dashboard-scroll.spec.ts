import { test, expect, type Locator, type Page } from "@playwright/test";
import { completeOnboarding, registerOwner } from "./helpers/onboarding";

async function expectContentBelowTheFold(content: Locator) {
  await expect
    .poll(() => content.evaluate((el) => el.scrollHeight - el.clientHeight))
    .toBeGreaterThan(0);
}

async function expectOnlyContentScrolls(page: Page) {
  const content = page.getByRole("main");
  await expectContentBelowTheFold(content);

  await content.click({ position: { x: 4, y: 4 } });
  await page.keyboard.press("End");
  await expect
    .poll(() =>
      content.evaluate((el) =>
        Math.round(el.scrollHeight - el.clientHeight - el.scrollTop),
      ),
    )
    .toBeLessThanOrEqual(1);

  expect(
    await page.evaluate(() => ({
      documentOverflow:
        document.documentElement.scrollHeight - window.innerHeight,
      scrollY: window.scrollY,
    })),
  ).toEqual({ documentOverflow: 0, scrollY: 0 });
  await expect(page.getByRole("banner")).toBeInViewport({ ratio: 1 });
}

test.describe("dashboard scrolling on a phone", () => {
  test("only the content area scrolls when a checkbox is below the fold", async ({
    page,
  }) => {
    await registerOwner(page);
    await completeOnboarding(page);
    await page.setViewportSize({ width: 375, height: 812 });

    await page
      .getByTestId("bottom-tab-bar")
      .getByRole("link", { name: "Patients" })
      .click();
    await page.getByRole("link", { name: "New patient" }).first().click();
    await page.getByLabel("Full name").fill("Scroll Patient");
    await page.getByLabel("Contact").fill("09171234567");
    await expectOnlyContentScrolls(page);

    await page.getByLabel(/consents to clinic data processing/i).check();
    await page.getByRole("button", { name: "Save" }).click();
    await expect(
      page.getByRole("heading", { name: "Scroll Patient" }),
    ).toBeVisible();
    await expectOnlyContentScrolls(page);
  });
});
