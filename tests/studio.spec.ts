import { test, expect, type Page } from "@playwright/test";
import { scenes } from "../src/lib/studio/studioConfig";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  test.setTimeout(100000);
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", error => messages.push(error.message));
  page.on("console", m => { if (m.type() === "error") messages.push(m.text()); });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

async function open(page: Page, hash = "") {
  await page.goto("/" + hash);
  await page.evaluate(() => document.fonts.ready);
  await page.locator("#studio[data-start]").waitFor({ state: "attached" });
}
const shot = (page: Page, name: string) => page.screenshot({ path: "screenshots/studio/" + name + ".png" });
async function seek(page: Page, p: number) {
  await page.locator("#studio").evaluate((el, value) => {
    const start = Number(el.dataset.start);
    scrollTo(0, Math.round(start + (Number(el.dataset.end) - start) * value / 100));
  }, p);
  await page.waitForTimeout(950);
}
async function checkFrame(page: Page) {
  const result = await page.locator("#studio").evaluate(el => ({
    top: Math.round(el.getBoundingClientRect().top),
    overflow: document.documentElement.scrollWidth - innerWidth,
    count: el.querySelectorAll(".studio-scene:not([hidden])").length,
  }));
  expect(Math.abs(result.top)).toBeLessThanOrEqual(1);
  expect(result.overflow).toBe(0);
  expect(result.count).toBe(1);
}

for (const mode of ["desktop","mobile"]) {
  test(mode + " architectural sequence and reverse", async ({ page }) => {
    const desktop = mode === "desktop";
    await page.setViewportSize(desktop ? { width:1440, height:900 } : { width:390, height:844 });
    await open(page);
    const stage = page.locator("#studio");
    if (desktop) {
      await seek(page,-10);
      await shot(page,"noah");
      await seek(page,-5);
      await shot(page,"handoff");
    }
    for (const p of [0,6,12,20,30,46,60,76,90,100]) {
      await seek(page,p);
      await expect(stage).toHaveAttribute("data-loaded","true");
      await shot(page,mode+"-"+p);
      await checkFrame(page);
      const index = Math.max(0, scenes.findLastIndex(scene => scene.start <= p));
      await expect(stage).toHaveAttribute("data-scene",scenes[index].id);
      expect(await page.locator(".studio-finale").evaluate(el => el.hasAttribute("inert"))).toBe(p < 95);
    }
    await page.locator(".seat-book").click();
    await expect(page.locator("#studio-status")).toHaveText("Online booking coming soon");
    await page.keyboard.press("Escape");
    await expect(page.locator("#studio-status")).toBeEmpty();
    for (const p of [60,46,30,20,0]) {
      await seek(page,p);
      await checkFrame(page);
      await expect(stage).toHaveAttribute("data-scene",scenes[Math.max(0, scenes.findLastIndex(s => s.start <= p))].id);
    }
    if (desktop) {
      await seek(page,-10);
      await expect(stage).toBeHidden();
      await expect(page.locator("#artists")).toBeVisible();
      await expect(page.locator("#artists")).not.toHaveAttribute("inert");
    }
  });
}

test("navigation, delayed decode, chapter keys and reload", async ({page}) => {
  await page.setViewportSize({width:1920,height:875});
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const requests: string[] = [];
  page.on("request", r => { if (r.url().includes("/images/studio/") && !r.url().endsWith("preview.webp")) requests.push(r.url()); });
  await page.route("**/wash-area.webp",async route => { await gate; await route.continue(); });
  await open(page);
  await page.waitForTimeout(650);
  expect(requests).toEqual([]);
  const stage = page.locator("#studio");
  await page.locator('a[href="#studio"]').click();
  await expect(stage).toBeFocused({timeout:8000});
  await seek(page,60);
  await expect(stage).toHaveAttribute("data-scene","styling-area");
  release();
  await expect(stage).toHaveAttribute("data-loaded","true");
  await expect(stage).toHaveAttribute("data-scene","wash-area");
  await page.locator(".studio-progress button").nth(1).press("Enter");
  await expect(stage).toHaveAttribute("data-scene","reception");
  await page.waitForTimeout(1100);
  await seek(page,46);
  await page.reload();
  await expect(stage).toHaveAttribute("data-scene","styling-area");
  await page.waitForTimeout(1000);
  await checkFrame(page);
  await expect(stage).toHaveAttribute("data-scene","styling-area");
  await seek(page,100);
  await expect(page.locator(".seat-book")).toBeInViewport({ ratio:.99 });
});

test("slow wheel entry and the four editorial cuts", async ({ page }) => {
  await page.setViewportSize({width:1440,height:900});
  await open(page,"#studio");
  await expect(page.locator("#studio")).toHaveAttribute("data-loaded","true");
  await page.waitForTimeout(950);
  await page.mouse.move(720,450);
  for (let i=0; i<20; i++) {
    await page.mouse.wheel(0,36);
    await page.waitForTimeout(65);
    await expect(page.locator(".studio-scene:not([hidden])")).toHaveCount(1);
  }
  await expect(page.locator(".studio-progress")).toHaveCSS("opacity","1");
  for (const scene of scenes.slice(1)) {
    await seek(page,scene.start + 1.55);
    const layers = page.locator(".studio-scene:not([hidden])");
    await expect(layers).toHaveCount(2);
    const masks = await layers.evaluateAll(nodes => nodes.map(n => getComputedStyle(n).clipPath));
    expect(masks.filter(mask => mask === "none")).toHaveLength(1);
    await shot(page,"cut-" + scene.transition);
  }
});

test("resizing the studio and final chair at all requested sizes", async ({page}) => {
  await open(page,"#studio");
  await expect(page.locator("#studio")).toHaveAttribute("data-loaded","true");
  await seek(page,100);
  for (const [width,height] of [[1920,1080],[1920,875],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[375,812]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(1100);
    await shot(page,"chair-"+width+"x"+height);
    await checkFrame(page);
    await expect(page.locator(".seat-book")).toBeInViewport({ ratio:.99 });
    await expect(page.locator("#studio")).toHaveAttribute("data-scene","chair-closeup");
  }
});

test("static gallery under reduced motion",async ({page}) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:390,height:844});
  await page.goto("/#studio");
  await expect(page.locator(".studio-chapter .pin-spacer")).toHaveCount(0);
  await expect(page.locator(".studio-scene:visible")).toHaveCount(5);
  await expect(page.locator(".studio-caption:visible")).toHaveCount(4);
  await expect(page.locator("#studio")).toHaveAttribute("data-loaded","true");
  await page.locator(".seat-book").click();
  await expect(page.locator("#studio-status")).toHaveText("Online booking coming soon");
  await shot(page,"static");
});

test.describe("touch", () => {
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  test("a vertical gesture advances the tour", async ({page}) => {
    await open(page,"#studio");
    await expect(page.locator("#studio")).toHaveAttribute("data-loaded","true");
    await page.waitForTimeout(950);
    const initial = await page.evaluate(() => scrollY);
    const client = await page.context().newCDPSession(page);
    for (let y=690; y>=290; y-=20) {
      await client.send("Input.dispatchTouchEvent",{type:y===690?"touchStart":"touchMove",touchPoints:[{x:225,y}]});
      await page.waitForTimeout(32);
    }
    await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(initial+300);
  });
});
