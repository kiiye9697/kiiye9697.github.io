import {test,expect} from '@playwright/test';

test('full resolution loads on opening; arrows and Escape work with focus restoration',async({page})=>{
 const requests:string[]=[];page.on('request',request=>requests.push(request.url()));
 const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/gallery/');
 const cards=page.locator('.photo-entry');await expect(cards).toHaveCount(6);
 await cards.first().scrollIntoViewIfNeeded();
 await expect.poll(()=>cards.first().locator('img').evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth>0)).toBe(true);
 expect(requests.filter(url=>url.includes('-full.webp'))).toHaveLength(0);
 const open=cards.first().locator('.photo-open');await open.click();
 const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();
 await expect(page.getByRole('button',{name:'关闭大图'})).toBeFocused();
 await expect(dialog).toContainText('4595 × 3441');
 await expect.poll(()=>dialog.locator('img').evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth===4595)).toBe(true);
 await page.keyboard.press('ArrowRight');await expect(dialog).toContainText('天际 · 雪山与极光');
 await expect.poll(()=>dialog.locator('img').evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth===3840)).toBe(true);
 await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(open).toBeFocused();
 expect(await page.evaluate(()=>document.body.style.overflow)).not.toBe('hidden');expect(errors).toEqual([]);
});

test('mobile gallery opens and closes without horizontal overflow',async({page})=>{
 await page.setViewportSize({width:320,height:740});await page.goto('/gallery/');
 await page.getByRole('button',{name:'游戏世界',exact:true}).click();
 await page.locator('.photo-entry:visible .photo-open').first().click();
 await expect(page.getByRole('dialog')).toBeVisible();
 await page.getByRole('button',{name:'下一张',exact:true}).click();
 await expect(page.getByRole('dialog')).toContainText('无尽空间 2');
 await page.mouse.click(1,1);await expect(page.getByRole('dialog')).not.toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('without JavaScript images and direct full-size links remain available',async({browser})=>{
 const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
 const page=await context.newPage();await page.goto('http://127.0.0.1:4322/gallery/');
 await expect(page.locator('.photo-entry')).toHaveCount(6);
 for(const card of await page.locator('.photo-entry').all()){
  await expect(card).toBeVisible();await expect(card.locator('.photo-open')).toHaveAttribute('href',/-full\.webp$/);
  await expect(card.locator('.photo-credit')).toContainText('来源');
 }
 await context.close();
});
