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

test('GO140 actual equipment icons use the matching original model, with legacy fallback', async ({page}) => {
  await page.goto('/index.html?smoke=1');
  await page.waitForFunction(()=>typeof premiumEquipmentArtGO140==='function');
  const rarities=['COMMUN','PEU_COMMUN','RARE','EPIQUE','HEROIQUE','MYTHIQUE','ARTEFACT','LEGENDAIRE','IMMORTEL','DIVIN'];
  const result=await page.evaluate(rarities=>rarities.map(rarity=>{
    const item=Object.freeze({weaponType:'hache',rarity});
    return {path:premiumEquipmentArtGO140('arme',item),html:slotIcon('arme',27,item)};
  }),rarities);
  for(let i=0;i<rarities.length;i++){
    expect(result[i].path).toBe('assets/armurerie-premium/Hache_Forme_'+rarities[i]+'.svg');
    expect(result[i].html).toContain(result[i].path);
    expect((await page.request.get('/'+result[i].path)).ok()).toBe(true);
  }
  expect(await page.evaluate(()=>premiumEquipmentArtGO140('arme',{weaponType:'hache',rarity:'INFERNAL'}))).toBeNull();
  expect(await page.evaluate(()=>premiumEquipmentArtGO140('arme',{weaponType:'epee',rarity:'DIVIN'}))).toBeNull();
});
