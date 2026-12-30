import {test,expect,type Page} from "@playwright/test";
import {tiers} from "../src/lib/membership/plans";

const errors = new WeakMap<Page,string[]>();
test.beforeEach(async ({page}) => {
  test.setTimeout(100000);
  const messages:string[] = [];
  errors.set(page,messages);
  page.on("pageerror",e=>messages.push(e.message));
  page.on("console",m=>{if(m.type()==="error")messages.push(m.text());});
});
test.afterEach(async ({page})=>{expect(errors.get(page)).toEqual([]);});

async function open(page:Page, reduced=false) {
  await page.goto("/#membership");
  await page.evaluate(()=>document.fonts.ready);
  if (!reduced) await page.locator("#membership[data-end]").waitFor({state:"attached"});
  await page.locator(".club-deck img").evaluateAll(images=>Promise.all(images.map(img=>(img as HTMLImageElement).decode())));
  await expect(page.locator(".club-offer")).toHaveCSS("opacity","1");
}
async function seek(page:Page, percent:number) {
  await page.locator("#membership").evaluate((el,p)=>{
    const start=Number(el.dataset.start);
    scrollTo(0,Math.round(start+(Number(el.dataset.end)-start)*p/100));
  },percent);
  await page.waitForTimeout(850);
}
const shot=(page:Page,name:string)=>page.screenshot({path:"screenshots/membership/"+name+".png"});
const button=(page:Page,index:number)=>page.locator(".club-selector button").nth(index);
const join=(page:Page)=>page.locator(".club-magnet button");
async function centered(page:Page,i:number) {
  await expect(button(page,i)).toHaveAttribute("aria-checked","true");
  await expect(page.locator(".club-deck")).not.toHaveClass(/swapping/);
  const card=page.locator(".club-card").nth(i);
  await expect(card).toHaveAttribute("aria-pressed","true");
  const frame=await card.evaluate(el=>{
    const box=el.getBoundingClientRect();
    return {offset:Math.abs(box.left+box.width/2-innerWidth/2),ratio:box.width/box.height,
      onTop:el.contains(document.elementFromPoint(innerWidth/2,box.top+box.height/2))};
  });
  expect(frame.offset).toBeLessThan(1.5);
  expect(frame.ratio).toBeCloseTo(1392/804,2);
  expect(frame.onTop).toBe(true);
}
for(const mode of ["desktop","mobile"]) {
  test(mode+" entrance, deck and summary",async ({page})=>{
    await page.setViewportSize(mode==="mobile"?{width:390,height:844}:{width:1440,height:900});
    await open(page);
    const save=(name:string)=>shot(page,mode+"-"+name);
    await seek(page,0);
    await expect(page.locator(".seat-book")).toBeInViewport();
    await expect(page.locator(".studio-finale")).toHaveCSS("opacity","1");
    for (const [name,p] of Object.entries({transition:12,entrance:24,stack:40,fan:53,glint:72,signature:100})) {
      await seek(page,p);
      await save(name);
    }
    await centered(page,1);
    for(const i of [0,2,1]) {
      const card=page.locator(".club-card").nth(i);
      const click=await card.evaluate(el=>{
        const r=el.getBoundingClientRect();
        for(let x=10;x<innerWidth;x+=8) if(el.contains(document.elementFromPoint(x,r.y+r.height/2)))return {x,y:r.y+r.height/2};
        return null;
      });
      expect(click).toBeTruthy();
      await page.mouse.click(click!.x,click!.y);
      await page.mouse.move(5,10);
      await page.waitForTimeout(1120);
      await centered(page,i);
      if (i!==1) await save(tiers[i].id);
    }
    await page.getByRole("radio",{name:"Annually"}).click();
    await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
    await page.waitForTimeout(690);
    await save("annual");
    await join(page).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.waitForTimeout(600);
    await save("drawer");
    await page.keyboard.press("Escape");
    await seek(page,-5);
    await seek(page,100);
    await centered(page,1);
    await expect(page.locator(".club-in strong")).toHaveText("₹19,990");
  });
}

test("tier prices, keyboard, fast changes, pointer and focus lock",async ({page})=>{
  await page.setViewportSize({width:1440,height:900});
  await open(page);
  const card=page.locator(".club-card").nth(1);
  const box=(await card.boundingBox())!;
  await page.mouse.move(box.x+box.width*.9,box.y+box.height*.2);
  await page.waitForTimeout(550);
  expect(await card.evaluate(el=>new DOMMatrix(getComputedStyle(el.firstElementChild!).transform).m43)).toBeCloseTo(15,0);
  await shot(page,"tilt");
  await page.mouse.move(10,10);
  await page.waitForTimeout(600);
  expect(await card.evaluate(el=>new DOMMatrix(getComputedStyle(el.firstElementChild!).transform).m43)).toBe(0);
  const totals=["₹9,990","₹19,990","₹34,990"], savings=["₹1,998","₹3,998","₹6,998"];
  const monthly=["₹999","₹1,999","₹3,499"], equivalents=["₹832.5","₹1,665.83","₹2,915.83"];
  await button(page,1).focus();
  await page.keyboard.press("Home");
  const y=await page.evaluate(()=>scrollY);
  for(let i=0;i<3;i++){
    if(i>0)await page.keyboard.press("ArrowRight");
    await expect(button(page,i)).toBeFocused();
    await expect(page.locator(".club-in strong")).toHaveText(monthly[i]);
    await expect(page.locator(".club-benefits li")).toHaveText([...tiers[i].benefits]);
    await page.keyboard.press("Tab");
    await page.keyboard.press("ArrowRight");
    await expect(page.locator(".club-in strong")).toHaveText(totals[i]);
    await expect(page.locator(".club-saving")).toContainText(savings[i]);
    await expect(page.locator(".club-saving")).toContainText(equivalents[i]);
    await expect(page.locator(".club-saving")).toContainText("2 months included");
    await expect(page.locator(".club-benefits h3")).toHaveText("Included each month");
    if(i<2)await page.keyboard.press("ArrowLeft");
    await page.keyboard.press("Shift+Tab");
  }
  expect(await page.evaluate(()=>scrollY)).toBe(y);
  for(const i of [1,2,0,1,0,2])await button(page,i).click();
  await page.waitForTimeout(1000);
  await centered(page,2);
  await page.evaluate(()=>scrollTo(0,document.body.scrollHeight));
  const end=await page.evaluate(()=>scrollY);
  const dialog=page.getByRole("dialog");
  await join(page).click();
  await expect(dialog).toContainText("₹34,990");
  await expect(dialog).toContainText("₹6,998");
  await expect(dialog).toContainText("Checkout is not connected");
  await expect(dialog.getByText("Continue")).toBeDisabled();
  await expect(dialog.locator("li")).toHaveCount(7);
  await expect(dialog.getByRole("button",{name:/Close/})).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  await expect(dialog.getByText("Change plan")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(dialog.getByRole("button",{name:/Close/})).toBeFocused();
  await page.mouse.move(40,120);
  await page.mouse.wheel(0,-700);
  await page.waitForTimeout(480);
  expect(await page.evaluate(()=>scrollY)).toBe(end);
  await page.mouse.click(40,120);
  await expect(dialog).toHaveCount(0);
  await expect(join(page)).toBeFocused();
  expect(await page.evaluate(()=>scrollY)).toBe(end);
  await join(page).click();
  await dialog.getByText("Change plan").click();
  await expect(button(page,2)).toBeFocused();
  await seek(page,0);
  await seek(page,100);
  await centered(page,2);
  await expect(page.locator(".club-in strong")).toHaveText("₹34,990");
});

test("ten viewport layouts and no overflow",async ({page})=>{
  await open(page);
  await seek(page,100);
  for(const [width,height] of [[1920,1080],[1920,875],[1440,900],[1366,768],[1280,720],[1024,768],[768,1024],[430,932],[390,844],[375,812]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(1020);
    await expect.poll(()=>page.locator("#membership").evaluate(el=>Math.abs(scrollY-Number(el.dataset.end)))).toBeLessThan(4);
    await shot(page,"size-"+width+"x"+height);
    await centered(page,1);
    const bounds=await page.evaluate(()=>{
      const title=document.querySelector(".club-intro h2 span")!.getBoundingClientRect();
      const deck=Array.from(document.querySelectorAll(".club-card"),el=>el.getBoundingClientRect());
      return {overflow:document.documentElement.scrollWidth-innerWidth,title:title.width,
        left:deck[0].left,right:deck[2].right,focus:deck[1].width};
    });
    expect(bounds.overflow).toBe(0);
    expect(bounds.title).toBeLessThan(width);
    if(width>=768) {
      expect(bounds.left).toBeGreaterThan(0);
      expect(bounds.right).toBeLessThan(width);
    }
    expect(bounds.focus).toBeLessThanOrEqual(481);
    await expect(page.locator(".club-card").nth(1)).toBeInViewport({ratio:.99});
  }
});

test("reduced motion keeps plan selection and summary usable",async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await open(page,true);
  await expect(page.locator(".pin-spacer")).toHaveCount(0);
  await button(page,0).click();
  await centered(page,0);
  await expect(page.locator(".club-in strong")).toHaveText("₹999");
  await join(page).click();
  await page.getByRole("button",{name:/Close membership/}).click();
  await expect(join(page)).toBeFocused();
});

test.describe("phone gestures",()=>{
  test.use({isMobile:true,hasTouch:true,viewport:{width:390,height:844}});
  test("swiping the card preserves native page scrolling",async ({page})=>{
    await open(page);
    const client=await page.context().newCDPSession(page);
    async function swipe(dx:number,dy:number){
      const box=(await page.locator('.club-card[aria-pressed="true"]').boundingBox())!;
      for(let i=0;i<=12;i++){
        await client.send("Input.dispatchTouchEvent",{type:i?"touchMove":"touchStart",
          touchPoints:[{x:245+dx*i/12,y:box.y+65+dy*i/12}]});
        await page.waitForTimeout(22);
      }
      await client.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
      await page.waitForTimeout(960);
    }
    const y=await page.evaluate(()=>scrollY);
    await swipe(-150,0);
    await centered(page,2);
    expect(await page.evaluate(()=>scrollY)).toBe(y);
    await swipe(0,-130);
    expect(await page.evaluate(()=>scrollY)).toBeGreaterThan(y+60);
    await join(page).tap();
    await page.getByRole("button",{name:/Close membership/}).tap();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  });
});
