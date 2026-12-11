/* Browser regression: real save import path, not just the VM mock. */
const { test, expect } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');
const legacy = fs.readFileSync(path.join(__dirname, 'fixtures/saves/minimal-old-save.json'), 'utf8');

async function ready(page) {
  await page.route('**/npm/**', route => route.abort());
  await page.goto('/index.html');
  await page.waitForFunction(() =>
    typeof ACT === 'object' && typeof ACT.importSave === 'function' &&
    typeof S === 'object' && Array.isArray(S.inventory) &&
    window.__srImportSaveGuardV207 === true, null, { timeout: 15000 });
  await expect(page.locator('#srBootDiagnostic')).toHaveCount(0);
}

async function importJson(page, json) {
  // A trusted user click supplies browser activation for the native picker.
  await page.evaluate(() => nav('parametres'));
  const button = page.locator('[data-fold="save"] [data-act="importSave"]');
  if (!(await button.isVisible())) await page.locator('[data-fold="save"] .foldT').click();
  await expect(button).toBeVisible();
  const [file] = await Promise.all([
    page.waitForEvent('filechooser'),
    button.click()
  ]);
  await file.setFiles({ name: 'shadowreach-save.json', mimeType: 'application/json', buffer: Buffer.from(json) });
}

test('invalid JSON cannot replace the running hero', async ({ page }) => {
  await ready(page);
  await page.evaluate(() => {
    window.__srImportPriorState = S;
    window.__srImportFileReadComplete = false;
    const originalRead = FileReader.prototype.readAsText;
    FileReader.prototype.readAsText = function(...args) {
      this.addEventListener('loadend', () => { window.__srImportFileReadComplete = true; }, { once: true });
      return originalRead.apply(this, args);
    };
  });
  await importJson(page, '{"stats":{},"level":2}');
  await page.waitForFunction(() => window.__srImportFileReadComplete === true);
  expect(await page.evaluate(() => S === window.__srImportPriorState)).toBe(true);
});

test('legacy save imports in the real game, persists progress and uses raid-local day', async ({ page }) => {
  await ready(page);
  await importJson(page, legacy);
  await expect.poll(() => page.evaluate(() => S.level)).toBe(7);
  const result = await page.evaluate(() => {
    const stored = JSON.parse(localStorage.getItem('shadowreach.save.local') || 'null');
    return {
      gold: S.gold, floor: S.floor,
      dayAligned: S.lastKeyReset === raidKeyResetDayKey(Date.now()),
      storedLevel: stored && stored.level, storedGold: stored && stored.gold,
      storedFloor: stored && stored.floor,
      storedDay: stored && stored.lastKeyReset
    };
  });
  expect(result.gold).toBeGreaterThanOrEqual(321);
  // Campaign combat keeps running after import, so floor may advance immediately.
  expect(result.floor).toBeGreaterThanOrEqual(4);
  expect(result.dayAligned).toBe(true);
  expect(result.storedLevel).toBe(7);
  expect(result.storedGold).toBeGreaterThanOrEqual(321);
  expect(result.storedFloor).toBeGreaterThanOrEqual(4);
  expect(result.storedDay).toBe(await page.evaluate(() => raidKeyResetDayKey(Date.now())));
});

test('storage write failure rolls back the active hero without replacing its save', async ({ page }) => {
  await ready(page);
  const initial = await page.evaluate(() => {
    window.__srImportPriorState = S;
    window.__srImportFileReadComplete = false;
    const oldRead = FileReader.prototype.readAsText;
    FileReader.prototype.readAsText = function(...args) {
      this.addEventListener('loadend', () => { window.__srImportFileReadComplete = true; }, { once: true });
      return oldRead.apply(this, args);
    };
    const originalSetItem = Storage.prototype.setItem;
    window.__srRestoreSetItem = () => { Storage.prototype.setItem = originalSetItem; };
    Storage.prototype.setItem = function(key, value) {
      if (key === 'shadowreach.save.local') throw new DOMException('Storage full', 'QuotaExceededError');
      return originalSetItem.call(this, key, value);
    };
    return localStorage.getItem('shadowreach.save.local');
  });
  try {
    await importJson(page, legacy);
    await page.waitForFunction(() => window.__srImportFileReadComplete === true);
    const result = await page.evaluate(() => ({
      sameHero: S === window.__srImportPriorState,
      persisted: localStorage.getItem('shadowreach.save.local')
    }));
    expect(result.sameHero).toBe(true);
    expect(result.persisted).toBe(initial);
  } finally {
    await page.evaluate(() => window.__srRestoreSetItem && window.__srRestoreSetItem());
  }
});

test('explicit import recovers a blocked startup without deleting recovery evidence', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.removeItem('shadowreach.save.local');
    localStorage.setItem('shadowreach.save.rescue.v430', '{"legacy":"protected"}');
  });
  await ready(page);
  expect(await page.evaluate(() => window.__srSaveLoadGuardV430.blocked)).toBe(true);
  await page.evaluate(() => document.getElementById('srSaveRecoveryPanelV341')?.remove());
  await importJson(page, legacy);
  await expect.poll(() => page.evaluate(() => window.__srLastImportGO138?.ok)).toBe(true);
  const restored=await page.evaluate(() => ({
    blocked:window.__srSaveLoadGuardV430.blocked,
    level:JSON.parse(localStorage.getItem('shadowreach.save.local')).level,
    rescue:localStorage.getItem('shadowreach.save.rescue.v430')
  }));
  expect(restored).toEqual({blocked:false,level:7,rescue:'{"legacy":"protected"}'});
});
