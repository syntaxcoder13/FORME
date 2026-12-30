import { test, expect, type Page } from "@playwright/test";
import { services, priceFrom } from "../src/lib/services/services";

const errors = new WeakMap<Page,string[]>();
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

test.beforeEach(async ({ page }) => {
  test.setTimeout(120000);
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", e => messages.push(e.message));
  page.on("console", m => { if (m.type() === "error") messages.push(m.text()); });
  await page.goto("/");
  await page.locator(".story[data-pinned]").waitFor();
  await page.evaluate(() => document.fonts.ready);

});

const shot = (page: Page, name: string) => page.screenshot({ path: "screenshots/services/" + name + ".png" });

async function seek(page: Page, fraction: number) {
  await page.evaluate(f => {
    const { start, end } = document.getElementById("services")!.dataset;
    window.scrollTo(0, Number(start) + (Number(end) - Number(start)) * f);
  }, fraction);
  await page.waitForTimeout(920);
}

async function current(page: Page, index: number) {
  const item = services[index];
  await expect(page.locator(".ritual-row[aria-current]")).toContainText(item.name);
  await expect(page.locator(".service-details")).toContainText(item.duration);
  await expect(page.locator(".service-details")).toContainText(priceFrom(item.price));
  const tool = page.locator('[data-tool="' + item.id + '"]');
  await expect(tool).toHaveCSS("opacity", "1");
  await expect(tool.locator("img")).toBeVisible();
  await tool.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  await expect.poll(() => page.locator(".tool-layer").evaluateAll(layers =>
    layers.filter(el => Number(getComputedStyle(el).opacity) > 0).length)).toBe(1);
}

test("service curtain, all seven forward and reverse, and rapid scrolling", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator("#services")).toHaveAttribute("data-start", "8100");
  for (const [name, position] of [["makeover",8], ["lift",8.35], ["curtain",8.4], ["entrance",8.68]] as const) {
    await page.evaluate(y => window.scrollTo(0, y * innerHeight), position);
    await page.waitForTimeout(900);
    await shot(page, name);
    if (name === "lift") {
      const box = (await page.locator(".customer").boundingBox())!;
      expect(box.y).toBeGreaterThan(300);
      expect(box.width).toBeLessThan(720);
    }
  }
  for (let i = 0; i < services.length; i++) {
    await seek(page, i * .14 + .06);
    await current(page, i);
    await page.waitForTimeout(520);
    await shot(page, services[i].id);
  }
  await seek(page, .33);
  await current(page, 2);
  await page.evaluate(async () => {
    for (const f of [1, .1, .85, .2, .93]) {
      window.scrollTo(0, innerHeight * (9 + 3.15 * f));
      await new Promise(resolve => setTimeout(resolve, 85));
    }
  });
  await current(page, 6);
  await page.evaluate(() => scrollTo(0, innerHeight * 8));
  await page.waitForTimeout(900);
  await expect(page.locator("#services")).toBeHidden();
  await expect(page.locator(".compare-look")).toBeEnabled();
  await shot(page, "reverse");
});

test("navigation, preview priority, focus, dialog, skip and direct hash", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.locator('nav a[href="#services"]').click();
  const section = page.locator("#services");
  await expect(section).toBeFocused({ timeout: 7000 });
  await current(page, 0);
  const rows = page.locator(".ritual-row");
  for (const i of [2,5,4,3,6,1,4]) {
    await rows.nth(i).hover();
    expect(await page.locator(".tool-layer").evaluateAll(els => els.filter(e => Number(getComputedStyle(e).opacity) > 0).length)).toBeLessThanOrEqual(2);
  }
  await current(page, 4);
  await page.mouse.move(900,350);
  await current(page, 0);
  await rows.nth(2).hover();
  await current(page, 2);
  await seek(page,.52);
  await current(page, 3);
  await page.mouse.move(900,350);
  await page.keyboard.press("Tab");
  await expect(page.locator(".skip-rituals")).toBeFocused();
  await rows.first().focus();
  await page.keyboard.press("ArrowDown");
  await current(page, 1);
  const y = await page.evaluate(() => scrollY);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Beard Sculpt");
  await expect(dialog.locator("li")).toHaveCount(3);
  await expect(dialog.getByRole("button", { name: "Book this ritual" })).toBeDisabled();
  await page.waitForTimeout(600);
  await shot(page,"drawer");
  await page.mouse.move(150, 250);
  await page.mouse.wheel(0, 640);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button", { name: "Close details" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(rows.nth(1)).toBeFocused();
  expect(await page.evaluate(() => scrollY)).toBe(y);
  await rows.nth(5).click();
  await expect(dialog).toContainText("Facial");
  await page.mouse.click(30, 170);
  await expect(dialog).toHaveCount(0);
  await page.mouse.move(1030,220);
  await current(page, 5);
  await page.locator(".skip-rituals").click();
  await current(page, 6);
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(10935);
  await page.goto("/#services");
  await page.reload();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(8100);
  await current(page, 0);
});

test("responsive layouts, short screens and reduced motion", async ({ page }) => {
  for (const [width, height] of [[1920,875],[1440,900],[1366,768],[1024,768],[768,1024],[430,932],[390,844],[375,812],[1024,560]]) {
    const desktop = width > height && height >= 640;
    await page.setViewportSize({ width, height });
    await expect(page.locator("#services")).toHaveAttribute("data-start", String(Math.round(height * (width > height ? 9 : 6.32))));
    await seek(page, 0);
    await current(page, 0);
    await shot(page, "layout-" + width + "x" + height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    if (desktop) await expect(page.locator(".ritual-actions")).toBeInViewport({ratio:.99});
    else {
      await page.evaluate(() => window.scrollBy(0, document.getElementById("services")!.getBoundingClientRect().bottom - innerHeight));
      await page.waitForTimeout(360);
      await shot(page, "list-" + width);
    }
    await expect(page.locator(".ritual-row").last()).toBeInViewport({ ratio: .99 });
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await page.locator(".explore").click();
  await page.locator(".ritual-row").nth(3).hover();
  await current(page,3);
  await expect(page.locator(".tool-float")).toHaveCSS("transform", "none");
});

test.describe("touch services", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test("explore, swipe, tap, sheet, and ordinary vertical scroll", async ({ page }) => {
    await page.locator(".explore").tap();
    await expect(page.locator("#services")).toBeFocused({ timeout: 7000 });
    await current(page, 0);
    const session = await page.context().newCDPSession(page);
    async function drag(dx: number, dy: number) {
      for (let i=0;i<9;i++) {
        await session.send("Input.dispatchTouchEvent", { type: i === 0 ? "touchStart" : "touchMove",
          touchPoints: [{ x: 240 + dx*i/8, y: 440 + dy*i/8 }] });
        await page.waitForTimeout(25);
      }
      await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    }
    await drag(-140,0);
    await current(page,1);
    await page.locator(".service-details button").tap();
    await expect(page.getByRole("dialog")).toContainText("Beard Sculpt");
    await page.waitForTimeout(550);
    await shot(page,"sheet");
    await page.getByLabel("Close details").tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(page.locator(".service-details button")).toBeFocused();
    await drag(0,-290);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(5450);
    await page.waitForTimeout(650);
    await shot(page,"touch-list");
    await page.locator(".ritual-row").last().tap({ timeout: 6000 });
    await expect(page.getByRole("dialog")).toContainText("Women's Styling");
    await page.getByLabel("Close details").tap();
    await current(page,6);
  });
});
