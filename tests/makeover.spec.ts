import { expect, test, type Page } from "@playwright/test";

const stops = [0, 12, 22, 30, 37, 45, 52, 60, 67, 75, 82, 93, 100];

async function open(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto("/");
  await page.locator('#haircut[data-loaded="true"]').waitFor({ state: "attached" });
  return errors;
}

async function seek(page: Page, percent: number) {
  await page.evaluate(p => {
    const mobile = innerWidth <= innerHeight;
    const y = (mobile ? 2.4 + 3.2 * p : 3.5 + 4.5 * p) * innerHeight;
    window.scrollTo(0, Math.round(y));
  }, percent / 100);
  await page.waitForTimeout(850);
}

test("makeover reflows across landscape, tablet and phone sizes", async ({ page }) => {
  test.setTimeout(95000);
  const errors = await open(page);
  for (const [width, height] of [[1920,875], [1440,900], [1366,768], [1024,768],
    [768,1024], [430,932], [390,844], [375,812]]) {
    await page.setViewportSize({ width, height });
    await expect.poll(() => page.locator(".pin-spacer:has(> .story)").evaluate(s => s.clientHeight - innerHeight))
      .toBe(Math.round((width > height ? 12.15 : 6.32) * height));
    await seek(page, 100);
    await page.screenshot({ path: `screenshots/makeover/final-${width}x${height}.png` });
    await expect(page.locator(".book-look")).toBeInViewport({ ratio: .99 });
    await expect(page.locator(".look-caption:last-child")).toHaveCSS("opacity", "1");
    await expect(page.locator(".compare-look")).toBeInViewport({ ratio: .99 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  expect(errors).toEqual([]);
});

test("reduced motion renders an unpinned, instant before and after", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors = await open(page);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.locator(".show-before").click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "0");
  await expect(page.locator(".look-caption").first()).toBeVisible();
  await page.locator(".show-after").click();
  await expect(page.getByRole("progressbar")).toHaveAttribute("aria-valuenow", "100");
  expect(errors).toEqual([]);
});

test("a damaged intermediate image falls back to a registered portrait", async ({ page }) => {
  await page.route("**/03-taper.png", route => route.fulfill({ contentType: "image/png", body: "invalid" }));
  const errors = await open(page);
  const portrait = () => page.locator("#haircut").evaluate((canvas: HTMLCanvasElement) => {
    const ctx = canvas.getContext("2d")!;
    return [[627,627], [485,398], [550,210], [705,406]].map(([x,y]) =>
      [...ctx.getImageData(x * canvas.width / 1254, y * canvas.height / 1254, 1, 1).data]);
  });
  await seek(page, 52);
  const fallback = await portrait();
  expect(fallback.every(pixel => pixel[3] > 240)).toBe(true);
  await seek(page, 67);
  expect(fallback).toEqual(await portrait());
  expect(errors).toEqual([]);
});

for (const [name, width, height] of [["desktop", 1440, 900], ["mobile", 390, 844]] as const) {
  test(`${name} haircut sweeps, reverses and compares`, async ({ browser, baseURL }) => {
    test.setTimeout(100000);
    const page = await browser.newPage({
      baseURL, viewport: { width, height }, isMobile: name === "mobile", hasTouch: name === "mobile",
    });
    const errors = await open(page);
    const shot = (id: number | string) => page.screenshot({ path: `screenshots/makeover/${name}-${id}.png` });
    const bar = page.getByRole("progressbar");
    const compare = page.locator(".compare-look");
    const original = page.locator("#haircut");
    const pixels = () => original.evaluate((canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext("2d")!;
      const sample = (x: number, y: number) => [...ctx.getImageData(x * canvas.width / 1254, y * canvas.height / 1254, 1, 1).data];
      return { stable: [[705,406],[846,431],[875,610],[590,784],[180,903]].map(([x,y]) => sample(x,y)), hair: sample(358,630) };
    });
    let reference;
    for (const stop of stops) {
      await seek(page, stop);
      await shot(stop);
      await expect(page.locator(".pin-spacer:has(> .story)")).toHaveCount(1);
      if (stop >= 22) {
        const current = await pixels();
        if (!reference) reference = current;
        expect(current.stable).toEqual(reference.stable);
        if (stop === 82) expect(current.hair[3]).toBe(0);
        const progress = Math.max(0, Math.min(100, (stop - 22) / .6));
        expect(Math.abs(Number(await bar.getAttribute("aria-valuenow")) - progress)).toBeLessThan(1);
      }
    }
    await expect(page.locator(".book-look")).toBeInViewport();
    await expect(page.locator(".book-look")).toBeDisabled();
    await expect(compare).toBeEnabled();
    const box = (await compare.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + 16);
    await page.mouse.down();
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await shot("held");
    await page.mouse.up();
    await expect(bar).toHaveAttribute("aria-valuenow", "100");
    await page.mouse.down();
    await expect(compare).toHaveAttribute("aria-pressed", "true");
    await compare.dispatchEvent("pointercancel", { pointerId: 1 });
    await expect(compare).toHaveAttribute("aria-pressed", "false");
    await page.mouse.up();
    await compare.focus();
    await page.keyboard.down("Space");
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await page.keyboard.up("Space");
    await expect(bar).toHaveAttribute("aria-valuenow", "100");
    await compare.press("Enter");
    await expect(bar).toHaveAttribute("aria-valuenow", "0");
    await page.locator(".show-after").click();
    await expect(bar).toHaveAttribute("aria-valuenow", "100");
    if (name === "mobile") {
      await page.locator(".show-before").tap();
      await expect(bar).toHaveAttribute("aria-valuenow", "0");
      await page.locator(".show-after").tap();
      await expect(bar).toHaveAttribute("aria-valuenow", "100");
      await compare.tap();
      await expect(compare).toHaveAttribute("aria-pressed", "false");
    }
    await seek(page, 30);
    await shot("reverse");
    await seek(page, 0);
    await shot("reset");
    expect(errors).toEqual([]);
    await page.close();
  });
}
