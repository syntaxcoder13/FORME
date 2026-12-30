import { test, expect, type Page } from "@playwright/test";

const sizes = [
  [1440, 900], [390, 844], [1920, 1080], [1920, 875], [1366, 768], [1280, 720],
  [1024, 768], [768, 1024], [430, 932], [375, 812],
];

async function loadHero(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => {
    if (message.type() === "error") errors.push(message.text());
    if (message.type() === "warning") console.warn(message.text());
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".portrait img").evaluate((img: HTMLImageElement) => img.decode());
  return errors;
}

test("hero fits all target screens", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = await loadHero(page);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName("FORME®");
    await expect(page.locator(".hero-type text")).toHaveText(["F", "O", "R", "M", "E"]);
    await expect(page.locator(".masthead .wordmark")).toHaveText("FORME®");
    await expect(page.locator(".hero")).toHaveCSS("opacity", "1");
    await expect(page.locator(".badge-ring")).toHaveCSS("animation-name", "none");
    await expect(page.getByRole("button", { name: /Book a cut/ })).toBeDisabled();
    await expect(page.locator(".explore")).toBeInViewport({ ratio: 1 });
    const bounds = await page.evaluate(() => {
      const rect = (selector: string) => document.querySelector(selector)!.getBoundingClientRect();
      const image = rect(".portrait img");
      return {
        viewport: [document.documentElement.scrollWidth, document.documentElement.scrollHeight],
        bottom: image.bottom,
        scissors: image.x + image.width * 0.86,
        left: rect(".hero-type g:first-child text").left,
        right: rect(".hero-type g:last-child text").right,
        ratio: image.width / image.height,
      };
    });
    const servicesHeight = await page.locator("#services").evaluate(s => s.clientHeight);
    const artistHeight = await page.locator("#artists").evaluate(s => s.clientHeight);
    const studioHeight = await page.locator("#studio").evaluate(s => s.clientHeight);
    const clubHeight = await page.locator("#membership").evaluate(s => s.clientHeight);
    expect(bounds.viewport[0]).toBe(width);
    expect(Math.abs(bounds.viewport[1] - (height * 3 + servicesHeight + artistHeight + studioHeight + clubHeight))).toBeLessThanOrEqual(2);
    await expect(page.locator(".story")).not.toHaveAttribute("data-pinned");
    expect(bounds.bottom).toBeGreaterThanOrEqual(height - 0.1);
    expect(bounds.scissors).toBeLessThan(width);
    expect(bounds.ratio).toBeCloseTo(1, 2);
    expect(bounds.left).toBeGreaterThan(0);
    expect(bounds.right).toBeLessThan(width);
    await page.screenshot({ path: `screenshots/${width}x${height}.png` });
  }
  expect(errors).toEqual([]);
});

test("entrance completes, motion stays bounded and keyboard focus shows pending destinations", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const errors = await loadHero(page);
  await page.waitForSelector(".hero[data-ready]");
  const frames = await page.evaluate(async () => {
    const root = document.querySelector(".hero")!;
    const samples = [];
    const start = performance.now();
    do {
      await new Promise(requestAnimationFrame);
      const style = (selector: string) => getComputedStyle(root.querySelector(selector)!);
      samples.push({
        letter: new DOMMatrix(style(".hero-type text").transform).f,
        portrait: Number(style(".portrait").opacity),
        nav: Number(style(".masthead").opacity),
        indicator: Number(style(".scroll-hint").opacity),
      });
    } while (performance.now() - start < 2000);
    return samples;
  });
  expect(frames.some(f => f.letter > 0 && f.portrait < 1)).toBeTruthy();
  expect(frames.some(f => f.portrait > 0 && f.nav === 0)).toBeTruthy();
  expect(frames.at(-1)).toEqual({ letter: 0, portrait: 1, nav: 1, indicator: 1 });
  await expect(page.locator(".badge-ring")).toHaveCSS("animation-duration", "25s");
  await expect(page.locator(".comb")).toHaveCSS("animation-name", "none");
  await page.screenshot({ path: "screenshots/desktop.png" });

  const offset = (selector: string) => page.locator(selector).evaluate(element => {
    const { e, f } = new DOMMatrix(getComputedStyle(element).transform);
    return { x: e, y: f };
  });
  const box = (await page.locator(".booking-target").boundingBox())!;
  await page.mouse.move(box.x + box.width - 16, box.y + 16);
  await expect.poll(async () => (await offset(".booking")).x).toBeGreaterThan(7);
  const button = await offset(".booking");
  expect(Math.hypot(button.x, button.y)).toBeLessThanOrEqual(8.001);
  await expect.poll(async () => (await offset(".portrait-motion")).x).toBeGreaterThan(8);
  const portrait = await offset(".portrait-motion");
  expect(Math.abs(portrait.x)).toBeLessThanOrEqual(10);
  expect(Math.abs(portrait.y)).toBeLessThanOrEqual(6);
  expect((await offset(".hero-type")).x).toBeLessThan(0);
  await page.mouse.move(720, 450);
  await page.keyboard.press("Tab");
  await expect(page.locator(".masthead .wordmark")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator('nav a[href="#studio"]')).toBeFocused();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".portrait-motion")).toHaveCSS("transform", "none");
  await expect(page.locator(".hero")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
});

test("touch layout keeps scissors visible and skips pointer effects", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2,
    baseURL: test.info().project.use.baseURL,
  });
  const errors = await loadHero(page);
  await page.waitForSelector(".hero[data-ready]");
  await expect(page.locator(".badge")).toHaveCSS("opacity", "1");
  await page.mouse.move(350, 52);
  await expect(page.locator(".portrait-motion")).toHaveCSS("transform", "none");
  await expect(page.locator(".booking")).toHaveCSS("transform", "none");
  await page.screenshot({ path: "screenshots/mobile.png" });
  await page.touchscreen.tap(320, 38);
  await expect(page.locator(".booking .pending-note")).toHaveCSS("opacity", "1");
  expect(errors).toEqual([]);
  await page.close();
});

test.describe("server-rendered fallback", () => {
  test.use({ javaScriptEnabled: false });
  test("remains visible without JavaScript", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator(".hero")).toHaveCSS("opacity", "1");
    await expect(page.locator(".portrait img")).toBeVisible();
    await expect(page.locator(".hero-type text")).toHaveCount(5);
  });
});
