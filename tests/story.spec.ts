import { test, expect, type Page } from "@playwright/test";

const stops = [0, 15, 30, 32, 35, 45, 60, 70, 76, 80, 90, 100];

async function visit(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => {
    if (m.type() === "error") errors.push(m.text());
  });
  await page.goto("/");
  await page.waitForSelector(".story[data-pinned]", { timeout: 8000 });
  await page.waitForSelector(".hero[data-ready]");
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".badge")).toHaveCSS("opacity", "1");
  return errors;
}

async function seek(page: Page, percent: number) {
  await page.evaluate(p => window.scrollTo(0, innerHeight * (innerWidth > innerHeight ? 3.5 : 2.4) * p / 100), percent);
  // Allow the 650ms scrub catch-up to settle before comparing geometry.
  await page.waitForTimeout(850);
}

test("recomputes the pinned composition on resize and orientation change", async ({ page }) => {
  test.setTimeout(95000);
  const errors = await visit(page);
  for (const [width, height] of [
    [1920, 1080], [1920, 875], [1366, 768], [1024, 768], [768, 1024],
    [430, 932], [375, 812], [1440, 900],
  ]) {
    await page.setViewportSize({ width, height });
    const track = Math.round(height * (width > height ? 12.15 : 6.32));
    await expect.poll(() => page.locator(".pin-spacer:has(> .story)").evaluate(s => s.clientHeight - innerHeight))
      .toBe(track);
    await seek(page, 60);
    await page.screenshot({ path: `screenshots/story/precision-${width}x${height}.png` });
    await expect(page.locator(".precision")).toBeVisible();
    await expect(page.locator(".paper-upper svg")).toBeInViewport({ ratio: .99 });
    await expect(page.locator(".craft-bottom")).toHaveCSS("opacity", "1");
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await expect(page.locator(".hero")).toBeVisible();
  await expect(page.locator(".precision")).toBeVisible();
  await expect(page.locator(".transformation")).toBeVisible();
  expect(errors).toEqual([]);
});

for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
  test(`${name} story plays and reverses`, async ({ browser, baseURL }) => {
    test.setTimeout(90000);
    const page = await browser.newPage({
      baseURL, viewport: { width, height }, hasTouch: name === "mobile", isMobile: name === "mobile",
    });
    const errors = await visit(page);
    const snapshot = (p: string | number) => page.screenshot({ path: `screenshots/story/${name}-${p}.png` });
    for (const p of stops) {
      await seek(page, p);
      await snapshot(p);
      await expect(page.locator(".pin-spacer:has(> .story)")).toHaveCount(1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await expect(page.locator(".transformation em")).toBeInViewport({ ratio: .99 });
    await seek(page, 60);
    await snapshot("reverse");
    await expect(page.locator(".precision")).toBeVisible();
    await expect(page.locator(".hero")).toBeHidden();
    await seek(page, 0);
    await snapshot("reset");
    await expect(page.locator(".hero")).toBeVisible();
    await expect(page.locator(".scissors")).toBeHidden();
    expect(errors).toEqual([]);
    await page.close();
  });
}
