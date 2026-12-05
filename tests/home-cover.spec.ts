import { expect, test } from "@playwright/test";

test("home cover shows the full squad, cycles photos and opens the album", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const cover = page.locator(".scene-photo");
  await expect(cover).toBeVisible();
  await cover.evaluate((img: HTMLImageElement) => img.decode());
  await expect(cover).toHaveCSS("animation-name", "none");
  await expect(page.locator(".scene-caption a").first()).toHaveAttribute("href", "/gallery/#champions");
  await expect(cover).toHaveAttribute("src", "/images/lfc-champions.webp");
  await page.getByRole("button", {name:"下一张冠军照片"}).click();
  await expect(cover).toHaveAttribute("alt", /捧杯/);
  await page.locator('.scene-caption a[href="/gallery/#champions"]').click();
  await expect(page.locator("#champions figure")).toHaveCount(5);
});

test("identity types both names and respects reduced motion", async ({ page }) => {
  await page.goto("/");
  const name = page.locator("[data-type-name]");
  const role = page.locator("[data-type-role]");
  await expect(name).toHaveText("kiiye9697", {timeout: 12000});
  await expect(role).toHaveText("Graphics Engineer");
  await expect(name).toHaveText("孙浩然", {timeout: 12000});
  await expect(role).toHaveText("Technical Artist");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(name).toHaveText("孙浩然 / kiiye9697");
  await expect(role).toHaveText("Technical Artist / Graphics Engineer");
});
