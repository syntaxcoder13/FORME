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
  page.locator("#footer").screenshot({ path: `screenshots/footer/${name}.png` });

async function scrollToFooter(page: Page) {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".hero[data-ready]").waitFor({ state: "attached" });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(1400);
  await expect(page.locator("#footer")).toBeVisible();
  await page.locator(".ft-char-img").evaluate((img: HTMLImageElement) => img.decode());
}

test("footer renders, cycles speech bubble messages, navigates, and scrolls back to top", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await scrollToFooter(page);

  await expect(page.locator("#ft-heading")).toHaveText("See you soon.");
  await expect(page.locator(".ft-copy")).toContainText("FORME® Studio");
  await expect(page.locator(".ft-links a")).toHaveCount(5);

  const imgBox = (await page.locator(".ft-char-img").boundingBox())!;
  expect(Math.abs(imgBox.width - imgBox.height)).toBeLessThan(2);

  await shot(page, "1440-default");

  // Interactive speech bubble Easter egg cycling all 4 messages
  const trigger = page.locator(".ft-char-trigger");
  const bubble = page.locator("#ft-speech-bubble");
  await trigger.click();
  await expect(bubble).toHaveText("Looking sharp!");
  await page.waitForTimeout(450);
  await shot(page, "1440-bubble");
  await trigger.click();
  await expect(bubble).toHaveText("See you in the chair.");
  await trigger.click();
  await expect(bubble).toHaveText("Don't forget your next trim!");
  await trigger.click();
  await expect(bubble).toHaveText("Good hair. Great company.");

  // Back to top returns smoothly to 0
  await page.getByRole("button", { name: "Back to top" }).click();
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 10000 }).toBeLessThan(5);

  // Return to footer and verify Book a chair scrolls to #booking
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(600);
  await page.getByRole("button", { name: /Book a chair/i }).click();
  await expect(page.locator("#booking")).toBeInViewport({ timeout: 8000 });
});

test("footer layout checks at 1024px, 768px, and 390px with zero overflow", async ({ page }) => {
  for (const [width, height] of [
    [1024, 768],
    [768, 1024],
    [390, 844],
  ]) {
    await page.setViewportSize({ width, height });
    await scrollToFooter(page);
    const footerW = await page.locator("#footer").evaluate(el => Math.ceil(el.scrollWidth));
    expect(footerW, `footer overflow at ${width}x${height}`).toBeLessThanOrEqual(width);
    await shot(page, `${width}x${height}`);
  }
});

test("reduced motion keeps footer fully accessible and visible", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await scrollToFooter(page);
  await page.locator(".ft-char-trigger").focus();
  await expect(page.locator("#ft-speech-bubble")).toHaveCSS("opacity", "1");
  await shot(page, "1440-reduced");
});
