import { test, expect } from '@playwright/test';

test('NTC explanation, linked material selector and A/B divider', async ({ page }) => {
  await page.goto('/ntc/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('#principle h2')).toHaveText('用特征与网络表示整组贴图');
  await expect(page.locator('#case h2')).toHaveText('接入 Unity 的材质纹理访问');
  await expect(page.locator('#reading')).toContainText('不是 Shader 耗时');
  await page.locator('#curveMaterial').selectOption('Floor');
  await expect(page.locator('#curveCaption')).toContainText('Floor / Color / mip 0 / 2048 × 2048', { timeout: 30000 });
  await expect(page.locator('#quality')).toContainText('地面 / 颜色');
  await page.locator('#material').selectOption('2');
  await expect(page.locator('#curveMaterial')).toHaveValue('Column_A');
  await expect(page.locator('#curveCaption')).toContainText('Column_A / Color', { timeout: 30000 });
  await page.locator('#wipe').focus();
  await page.keyboard.press('Home');
  await expect(page.locator('#wipe')).toHaveAttribute('aria-valuenow', '0');
  await page.keyboard.press('End');
  await expect(page.locator('#wipe')).toHaveAttribute('aria-valuenow', '100');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('report separates general principles from case implementation', async ({ page }) => {
  await page.goto('/writing/31-ntc-unity-material-texture-compression/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'NTC 的基本原理', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Unity 案例的实现', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: '误差指标怎么读', exact: true })).toBeVisible();
});


test('portfolio NTC card opens the showcase directly', async ({ page }) => {
  await page.goto('/portfolio/', { waitUntil: 'domcontentloaded' });
  const card=page.locator('.gallery-study').filter({hasText:'NTC 材质纹理压缩与 Unity 接入'});
  await expect(card).toHaveAttribute('href','/ntc/');
  await expect(card.locator('img')).toHaveAttribute('alt',/NTC.*实际画面/);
  await card.click();
  await expect(page).toHaveURL(/\/ntc\/$/);
  await expect(page.locator('h1')).toHaveText('NTC 材质纹理压缩');
});
