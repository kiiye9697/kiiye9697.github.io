import { test, expect } from "@playwright/test";

test("portfolio anchors and resume emblems remain visible", async ({ page }) => {
  await page.goto("/portfolio/");
  await expect(page.locator("#selected")).toBeVisible();
  await expect(page.locator("#research")).toBeVisible();
  await page.goto("/resume/");
  await expect(page.locator('.lfc-resume a[href="/pdfs/resume.pdf"]')).toBeVisible();
  const emblems = page.locator(".lfc-resume .lr-emblem");
  expect(await emblems.count()).toBeGreaterThan(0);
  for (const img of await emblems.all()) {
    await expect(img).toBeVisible();
    await expect(img).toHaveJSProperty("complete", true);
    expect(await img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
  }
});

test("curated gallery filters photography and game imagery", async ({ page }) => {
  await page.goto("/gallery/");
  await expect(page.locator(".photo-entry:visible")).toHaveCount(6);
  await expect(page.locator(".photo-entry .photo-open")).toHaveCount(6);
  await page.getByRole("button", { name: "游戏世界", exact: true }).click();
  await expect(page.locator(".photo-entry:visible")).toHaveCount(4);
  await expect(page.locator("[data-filter-status]")).toContainText("4 幅图像");
  await page.getByRole("button", { name: "现实地点", exact: true }).click();
  await expect(page.locator(".photo-entry:visible")).toHaveCount(2);
  await expect(page.locator(".photo-entry:visible").first()).toContainText("安菲尔德");
  await page.getByRole("button", { name: "全部", exact: true }).click();
  await expect(page.locator(".photo-entry:visible")).toHaveCount(6);
  await page.goto("/echoes/");
  await expect(page.locator(".echo-empty")).toContainText("暂时还没有发布碎碎念");
  await expect(page.locator(".echo-feed article")).toHaveCount(0);
});

test("capture Echo pages at desktop and mobile sizes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const [name, width, height] of [["desktop",1440,1000],["mobile",390,844],["small",320,740]] as const) {
    await page.setViewportSize({ width, height });
    for (const [route,label] of [["/","home"],["/portfolio/","portfolio"],["/gallery/","gallery"],["/echoes/","echoes"],["/projects/sdf-baker/","sdf"]]) {
      await page.goto(route);
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator("main h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
      expect(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor)).toBe('rgb(10, 8, 9)');
      await page.screenshot({path:`../../outputs/echo-${label}-${name}.png`});
      if (name !== 'small') await page.screenshot({path:`../../outputs/echo-${label}-${name}-full.png`,fullPage:true});
    }
  }
});

test("new collections remain readable with JavaScript disabled", async ({ browser }) => {
  const context = await browser.newContext({javaScriptEnabled:false,viewport:{width:320,height:740}});
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:4322/gallery/');
  await expect(page.locator('.photo-entry')).toHaveCount(6);
  await expect(page.locator('.photo-entry').first()).toBeVisible();
  await page.goto('http://127.0.0.1:4322/echoes/');
  await expect(page.locator('.echo-empty')).toBeVisible();
  await context.close();
});
