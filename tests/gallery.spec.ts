import { test, expect } from "@playwright/test";

test("gallery routes retain real content and work at narrow widths", async ({
  page,
}) => {
  for (const route of [
    "/",
    "/portfolio/",
    "/projects/",
    "/projects/classic-sponza-urp/",
    "/projects/sdf-baker/",
  ]) {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(route);
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
  }
  await page.goto("/projects/");
  await expect(page.locator("#selected a[href*='anfield']")).toHaveCount(0);
  await expect(page.locator(".lps-study-card")).toHaveCount(5);
  await expect(page.locator(".lps-upcoming a")).toHaveCount(0);
  await page.locator('a[href="/projects/sdf-baker/"]').click();
  await expect(page.locator("h1")).toContainText("基于 SHM 方法的网格 SDF 烘焙工具");
  await expect(page.locator("main")).not.toContainText("Classic Sponza");
});

test("gallery has visible content and usable links without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:4322/");
  await expect(page.locator("h1")).toBeVisible();
  await expect(page.locator(".lfc-home h1")).toContainText("孙浩然");
  await expect(page.locator("#experience h2")).toBeVisible();
  await expect(page.locator("#works h2")).toBeVisible();
  await expect(page.locator("#works .lh-work-card")).toHaveCount(3);
  await expect(page.locator(".nav-links a")).toHaveText(["首页", "作品集", "简历", "技术贴", "照片墙"]);
  await expect(page.locator(".photo-entry")).toHaveCount(0);
  await page.locator('.lh-hero a[href="#works"]').click();
  await expect(page).toHaveURL(/#works$/);
  await page.locator('.nav-links a[href="/portfolio/"]').click();
  await expect(page).toHaveURL(/\/portfolio\/$/);
  await expect(page.locator("h1")).toBeVisible();
  await context.close();
});

