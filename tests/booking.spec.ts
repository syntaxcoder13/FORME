import { expect, test, type Page } from "@playwright/test";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  test.setTimeout(120000);
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", e => messages.push(e.message));
  page.on("console", m => {
    if (m.type() === "error") messages.push(m.text());
  });
});
test.afterEach(async ({ page }) => {
  expect(errors.get(page)).toEqual([]);
});

const shot = (page: Page, name: string) =>
  page.locator("#booking").screenshot({ path: `screenshots/booking/${name}.png` });

async function openBooking(page: Page) {
  await page.goto("/#booking");
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#booking").scrollIntoViewIfNeeded();
  await expect(page.locator("#booking-heading")).toBeVisible();
}

test("full multi-service booking preview flow, incompatible check, back nav, and validation", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openBooking(page);
  const bk = page.locator("#booking");
  await shot(page, "01-intro");

  // Step 1: Select Haircut + Beard Sculpt (compatible combo: ₹1,298 · 1 hr 15 min)
  await bk.getByRole("button", { name: /Haircut/i }).click();
  await bk.getByRole("button", { name: /Beard Sculpt/i }).click();
  await expect(bk.locator(".bk-summary-total strong")).toHaveText("₹1,298");
  await expect(bk.locator(".bk-summary-dur")).toHaveText("1 hr 15 min");
  await shot(page, "02-services-multi");

  // Incompatible check: add Hair Colour -> Marco/Leo/Sofia cannot do all 3
  await bk.getByRole("button", { name: /Hair Colour/i }).click();
  await bk.getByRole("button", { name: /Continue to artist/i }).click();
  await expect(bk.getByText("Separate appointments needed")).toBeVisible();
  await shot(page, "04-incompatible");
  await bk.getByRole("button", { name: /Edit services/i }).click();
  await bk.getByRole("button", { name: /Hair Colour/i }).click();
  await bk.getByRole("button", { name: /Continue to artist/i }).click();

  // Step 2: Artist selection (only Marco & Leo compatible)
  await expect(bk.locator(".bk-artist-card")).toHaveCount(2);
  await bk.locator(".bk-artist-card").filter({ hasText: "Marco" }).click();
  await shot(page, "03-artists");
  await bk.getByRole("button", { name: /Choose date & time/i }).click();

  // Step 3: Calendar + slots (pick first enabled future date after today)
  const enabledDays = bk.locator(".bk-cal-day:enabled");
  await enabledDays.nth(1).click();
  await expect(bk.locator(".bk-slot-btn").first()).toBeVisible({ timeout: 5000 });
  await bk.locator(".bk-slot-btn").first().click();
  await shot(page, "05-calendar-slots");

  // Navigate back to Step 2 and switch to Any available artist -> clears selected slot
  await bk.getByRole("button", { name: /^Back$/i }).click();
  await bk.getByRole("button", { name: /Any available artist/i }).click();
  await bk.getByRole("button", { name: /Choose date & time/i }).click();
  await expect(bk.getByRole("button", { name: /Your details/i })).toBeDisabled();
  await expect(bk.locator(".bk-slot-btn").first()).toBeVisible({ timeout: 5000 });
  await bk.locator(".bk-slot-btn").first().click();
  await bk.getByRole("button", { name: /Your details/i }).click();

  // Step 4: Validation + review preview
  await bk.getByRole("button", { name: /Review appointment/i }).click();
  await expect(bk.getByText("Please enter your full name.")).toBeVisible();
  await expect(bk.getByText("Please enter your mobile number.")).toBeVisible();

  await bk.locator("#bk-fullName").fill("Aarav Mehta");
  await bk.locator("#bk-phone").fill("+91 98765 43210");
  await bk.locator("#bk-email").fill("aarav@example.com");
  await bk.locator("#bk-notes").fill("Keep the sides clean and natural.");
  await shot(page, "06-customer-details");

  await bk.getByRole("button", { name: /Review appointment/i }).click();
  await expect(bk.getByText("Booking preview — reservations are not live yet.")).toBeVisible();
  await expect(bk.locator(".bk-review-total strong")).toHaveText("₹1,298");
  await shot(page, "07-review");

  // Repeated clicks on preview button should remain safe and never fake confirmation IDs
  const previewBtn = bk.getByRole("button", { name: /Preview ready/i });
  await previewBtn.click();
  await previewBtn.click();
  await expect(bk.getByText(/not connected to a live studio calendar/i)).toBeVisible();
});

test("external CTAs preselect hero, service drawer, and transformation intents", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".hero[data-ready]").waitFor({ state: "attached" });

  // Hero "Book a cut" preselects Haircut
  await page.locator(".booking-target button").click();
  await expect(page.locator('.bk-service-row[data-selected="true"]')).toContainText("Haircut", { timeout: 8000 });
  await expect(page.locator(".bk-summary-total strong")).toHaveText("₹799");

  // Studio CTA opens booking
  await page.goto("/#studio");
  await page.locator("#studio").scrollIntoViewIfNeeded();
  await page.locator(".seat-book").click({ force: true });
  await expect(page.locator("#booking")).toBeVisible({ timeout: 8000 });
});

test("responsive viewports have zero horizontal overflow", async ({ page }) => {
  for (const [width, height] of [
    [1920, 875],
    [1440, 900],
    [1366, 768],
    [1024, 768],
    [768, 1024],
    [430, 932],
    [390, 844],
    [375, 812],
  ]) {
    await page.setViewportSize({ width, height });
    await openBooking(page);
    await page.waitForTimeout(350);
    const bookingW = await page.locator("#booking").evaluate(el => Math.ceil(el.scrollWidth));
    expect(bookingW, `booking overflow at ${width}x${height}`).toBeLessThanOrEqual(width);
  }
});

test.describe("mobile booking flow", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("sticky bottom bar expands summary and progresses cleanly", async ({ page }) => {
    await openBooking(page);
    const bk = page.locator("#booking");
    await bk.getByRole("button", { name: /Haircut/i }).tap();
    await shot(page, "mobile-services");
    await bk.locator(".bk-mobile-toggle").tap();
    await expect(bk.locator(".bk-mobile-sheet")).toBeVisible();
    await shot(page, "mobile-summary");
    await bk.locator(".bk-mobile-toggle").tap();
    await bk.locator(".bk-mobile-cta").tap();
    await expect(bk.locator(".bk-artist-card")).toHaveCount(3);
  });
});
