const { test, expect } = require('@playwright/test');
test('Armory gallery shows ten distinct static previews', async ({page}) => {
  await page.goto('/armurerie.html');
  await expect(page.getByRole('heading', {name:'Armurerie · Haches'})).toBeVisible();
  const cards=page.locator('figure[data-rarity]');
  await expect(cards).toHaveCount(10);
  const sources=await cards.locator('img').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('src')));
  expect(new Set(sources).size).toBe(10);
  for(const image of await cards.locator('img').all()){
    await image.scrollIntoViewIfNeeded();
    await expect.poll(()=>image.evaluate(n=>n.complete&&n.naturalWidth>0)).toBe(true);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
  await expect(page.locator('a[href="./index.html"]')).toBeVisible();
});
test('Forge exposes armory gallery without a game action', async ({page}) => {
  await page.goto('/index.html?smoke=1');
  await expect(page.locator('#tabs .tab')).toHaveCount(4,{timeout:15000});
  const link=page.locator('#homeForge a.srArmoryGalleryLink');
  await expect(link).toHaveCount(1,{timeout:15000});
  await expect(link).toHaveAttribute('href','armurerie.html');
  await expect(link).toHaveAttribute('target','_blank');
  expect(await link.getAttribute('data-act')).toBeNull();
});
