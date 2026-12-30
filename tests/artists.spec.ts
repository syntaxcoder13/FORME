import { expect, test, type Page } from "@playwright/test";
import { artists, stops } from "../src/lib/artists/artists";

const errors = new WeakMap<Page, string[]>();
test.beforeEach(async ({ page }) => {
  test.setTimeout(100000);
  const messages: string[] = [];
  errors.set(page, messages);
  page.on("pageerror", e => messages.push(e.message));
  page.on("console", m => { if (m.type() === "error") messages.push(m.text()); });
});
test.afterEach(async ({ page }) => { expect(errors.get(page)).toEqual([]); });

async function open(page: Page, hash = "") {
  await page.goto("/" + hash);
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".hero[data-ready]").waitFor({ state: "attached" });
}

const shot = (page: Page, name: string) => page.screenshot({ path: "screenshots/artists/" + name + ".png" });
async function seek(page: Page, percent: number) {
  await page.evaluate(p => {
    const end = Number(document.getElementById("services")!.dataset.end);
    scrollTo(0, end + Math.round(innerHeight * 3.2 * p / 100));
  }, percent);
  await page.waitForTimeout(900);
}

async function verify(page: Page, index: number) {
  const artist = artists[index];
  const panel = page.locator(".artist-panel").nth(index);
  const stage = page.locator("#artists");
  await expect(page.locator(".artist-selector [aria-current]")).toHaveText(artist.name);
  await expect(panel).toHaveAttribute("aria-hidden", "false");
  await expect(panel.locator("h3")).toHaveText(artist.name);
  await expect(panel.locator(".artist-role")).toHaveText(artist.role);
  await expect(panel.locator("li")).toHaveText([...artist.specialities]);
  await expect(stage.locator(".artist-button")).toHaveAccessibleName("Book " + artist.name);
  await expect(stage.locator(".artist-button")).toHaveAttribute("data-artist-id", artist.id);
  await expect.poll(() => stage.evaluate(el => getComputedStyle(el).backgroundColor))
    .toBe("rgb(" + artist.background.slice(1).match(/../g)!.map(s => parseInt(s, 16)).join(", ") + ")");
  await expect.poll(() => page.locator(".artist-panel").evaluateAll(els =>
    els.filter(el => getComputedStyle(el).visibility === "visible").length)).toBe(1);
  await panel.locator("img").evaluate((img: HTMLImageElement) => img.decode());
  const box = (await panel.locator("img").boundingBox())!;
  const width = page.viewportSize()!.width;
  expect(Math.abs(box.width - box.height)).toBeLessThan(1);
  expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThan(width * .035);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
}

test("artist intro, four scenes, reverse and fast scroll", async ({ page }) => {
  await page.setViewportSize({width:1440, height:900});
  await open(page);
  await expect(page.locator("#artists")).toHaveAttribute("data-start","11511");
  await expect(page.locator(".pin-spacer .pin-spacer")).toHaveCount(0);
  for (const [label, p] of [["services",0],["departure",2.5],["intro",6.4],["transition",33]] as const) {
    await seek(page,p);
    await shot(page,label);
  }
  for (let i=0;i<4;i++) {
    await seek(page,stops[i]);
    await verify(page,i);
    await shot(page,artists[i].id);
  }
  await seek(page,43);
  await verify(page,1);
  await shot(page,"reverse");
  await page.evaluate(async () => {
    for (const p of [15.35,12.5,14.9,13.1,14.166]) {
      scrollTo(0,p * innerHeight);
      await new Promise(resolve => setTimeout(resolve, 75));
    }
  });
  await verify(page,2);
  await seek(page,0);
  await expect(page.locator("#artists")).toBeHidden();
  await expect(page.locator("#services .ritual-list")).toHaveCSS("opacity","1");
  await expect(page.locator("#services .tool-stage")).toHaveCSS("opacity","1");
  await expect(page.locator(".ritual-row").last()).toBeInViewport();
});

test("navbar, rapid selection, arrows, keyboard, booking and skip",async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await open(page);
  await page.locator('a[href="#artists"]').click();
  await expect(page.locator("#artists")).toBeFocused({timeout:7500});
  await verify(page,0);
  const names = page.locator(".artist-selector button");
  for (const i of [1,2,3]) await names.nth(i).click();
  await verify(page,3);
  await page.getByRole("button",{name:"Previous artist"}).click();
  await verify(page,2);
  await page.locator(".artist-button").click();
  await expect(page.getByRole("status").filter({hasText:"Online booking coming soon"})).toBeVisible();
  await shot(page,"selection");
  await page.getByRole("button",{name:"Next artist"}).click();
  await verify(page,3);
  await names.first().click();
  await verify(page,0);
  await page.keyboard.press("ArrowRight");
  await verify(page,1);
  await page.keyboard.press("ArrowLeft");
  await verify(page,0);
  await page.locator(".skip-artists").click();
  await verify(page,3);
  await expect.poll(() => page.evaluate(() => Math.abs(document.querySelector(".artist-chapter")!.getBoundingClientRect().bottom - innerHeight))).toBeLessThan(2);
  await page.reload();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(11511);
  await verify(page,0);
});

test("artist layout at ten sizes, pointer bounds and resize at a stable scene", async ({page}) => {
  await page.setViewportSize({width:1440,height:900});
  await open(page,"#artists");
  await verify(page,0);
  await page.mouse.move(1420,840);
  await page.setViewportSize({width:1366,height:768});
  await page.waitForTimeout(1150);
  await verify(page,0);
  for (const [width,height] of [[1920,875],[1920,1080],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[375,812]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(480);
    if (width > height) {
      await seek(page,85);
      await page.mouse.move(width-15,height-8);
      await page.waitForTimeout(790);
      await verify(page,3);
      const bio = (await page.locator(".artist-panel").last().locator(".bio").boundingBox())!;
      const cta = (await page.locator(".artist-booking").boundingBox())!;
      expect(bio.y + bio.height).toBeLessThan(cta.y);
    } else {
      await page.evaluate(() => document.getElementById("artists")!.scrollIntoView());
      await page.locator(".artist-selector button").first().click();
      await verify(page,0);
    }
    await expect(page.locator(".artist-actions")).toBeInViewport({ratio:.98});
    await shot(page,"size-"+width+"x"+height);
  }
});

test("reduced motion keeps all artists instantly accessible",async ({ page }) => {
  await page.emulateMedia({reducedMotion:"reduce"});
  await open(page);
  await page.locator('a[href="#artists"]').click();
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  for (const i of [2,1,3,0]) {
    await page.locator(".artist-selector button").nth(i).click();
    await verify(page,i);
  }
});

test.describe("phone artist selector", () => {
  test.use({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  test("swipe, arrows, names, and vertical scroll",async ({page}) => {
    await open(page,"#artists");
    await verify(page,0);
    await expect(page.locator(".artist-chapter .pin-spacer")).toHaveCount(0);
    const session = await page.context().newCDPSession(page);
    async function drag(dx:number,dy:number) {
      for (let i=0;i<=8;i++) {
        await session.send("Input.dispatchTouchEvent",{ type:i===0?"touchStart":"touchMove",
          touchPoints:[{x:245+dx*i/8,y:335+dy*i/8}] });
        await page.waitForTimeout(30);
      }
      await session.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
    }
    await drag(-151,0);
    await verify(page,1);
    await shot(page,"mobile-leo");
    await page.getByRole("button",{name:"Next artist"}).tap();
    await verify(page,2);
    await shot(page,"mobile-sofia");
    await page.locator(".artist-selector button").last().tap();
    await verify(page,3);
    await shot(page,"mobile-noah");
    const y = await page.evaluate(() => scrollY);
    await drag(0,201);
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(y-60);
    await verify(page,3);
  });
});
