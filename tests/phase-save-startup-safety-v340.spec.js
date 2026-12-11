const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');

test('V340 gates per-save compensation until canonical boot and keeps backups', async ({ page }) => {
  const stage = fs.readFileSync(path.join(root, 'stage-gold-balance-v338.js'), 'utf8');
  const safety = fs.readFileSync(path.join(root, 'save-safety-v340.js'), 'utf8');
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  expect(stage).toContain("document.readyState!=='complete'");
  expect(stage).toContain("window.addEventListener('load',startAfterBoot,{once:true})");
  expect(stage).toContain('window.__srStageGoldCompensationStartupSafeV340=true;');
  expect(stage).not.toContain('setTimeout(function(){applyWhenReady(0);},0);\n})();');

  const game5Pos = index.indexOf('game-5.js');
  const safetyPos = index.indexOf('save-safety-v340.js');
  expect(game5Pos).toBeGreaterThan(-1);
  expect(safetyPos).toBeGreaterThan(game5Pos);

  expect(safety).toContain("var SAVE_KEY='shadowreach.save.local';");
  expect(safety).toContain("var BACKUP_PREFIX='shadowreach.save.backup.v340.';");
  expect(safety).toContain('var BACKUP_SLOTS=12;');
  expect(safety).toContain('snapshot();');
  expect(safety).toContain('saveNow=safeSaveNow;');

  await page.goto('/index.html?smoke=1');
  await page.waitForFunction(() =>
    document.readyState === 'complete' &&
    window.__srSaveSafetyV340 &&
    window.__srStageGoldCompensationStartupSafeV340
  );
  const state = await page.evaluate(() => ({
    ready: document.readyState,
    backupSlots: window.__srSaveSafetyV340.backupSlots,
    stageSafe: window.__srStageGoldCompensationStartupSafeV340
  }));
  expect(state.ready).toBe('complete');
  expect(state.backupSlots).toBe(12);
  expect(state.stageSafe).toBe(true);
});

test('V433 safety invariants required before recovery consolidation (read-only contract)', async () => {
  const safety = fs.readFileSync(path.join(root, 'save-safety-v340.js'), 'utf8');
  const index = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

  // Fail closed: the old V341 implementation must not replace V433 protection.
  // Source-only assertions; never read or modify a player's localStorage.
  expect(safety).toMatch(/var BACKUP_SLOTS=12;/);
  expect(safety).toContain("var BEST_KEY='shadowreach.save.best.v433';");
  expect(safety).toContain("var ANCESTRAL_KEY='shadowreach.familiar.ancestral.v433';");
  expect(safety).toContain('snapshot(activeRaw,true)');
  expect(safety).toContain('pinAncestral');
  // Match the real V433 contracts on main, not nonexistent helper names.
  expect(safety).toContain("var META_KEY='shadowreach.save.backup.meta.v433';");
  expect(safety).toContain('var MIN_INTERVAL=5*60*1000;');
  expect(safety).toContain('function stronger(candidate,best)');
  expect(safety).toContain('function pinBest(raw)');
  expect(safety).toContain('function pinAncestral(s)');
  expect(safety).toContain('if(!force&&first&&now-lastSnapshotAt()<MIN_INTERVAL)return true;');
  expect(safety).toContain("if(validRaw(activeRaw)&&(!snapshot(activeRaw,true)||localStorage.getItem(BACKUP_PREFIX+'1')!==activeRaw||localStorage.getItem(SAVE_KEY)!==activeRaw))return false;");
  expect(safety).toContain('smokeIsolated:true');
  expect(index).toContain('PAUSED_SANCTUARY');
});


test('V341 recovery must fail closed if pre-restore snapshot fails (read-only source guard)', async () => {
  const safety = fs.readFileSync(path.join(root, 'save-safety-v340.js'), 'utf8');
  // V433 restore() already refuses replacement when snapshot(activeRaw,true) fails.
  // A consolidated V341 restoreCandidate() must provide the same guarantee.
  const begin = safety.indexOf('function restoreCandidate(key)');
  const end = safety.indexOf('function esc(', begin);
  expect(begin).toBeGreaterThan(-1);
  expect(end).toBeGreaterThan(begin);
  const restoreCandidate = safety.slice(begin, end);
  expect(restoreCandidate).toContain('if(localStorage.getItem(candidate.key)!==candidate.raw)return false;');
  expect(restoreCandidate).toContain('var activeRaw=localStorage.getItem(SAVE_KEY),activeState=parse(activeRaw);');
  expect(restoreCandidate).toMatch(/if\(activeState&&\(!snapshot\(activeRaw,true\)\|\|localStorage\.getItem\(BACKUP_PREFIX\+'1'\)!==activeRaw\|\|localStorage\.getItem\(SAVE_KEY\)!==activeRaw\)\)\{[\s\S]*?return false;\s*\}/);
  expect(restoreCandidate.indexOf('if(localStorage.getItem(candidate.key)')).toBeLessThan(restoreCandidate.indexOf('snapshot(activeRaw,true)'));
  expect(restoreCandidate.indexOf('snapshot(activeRaw,true)')).toBeLessThan(restoreCandidate.indexOf('localStorage.setItem(SAVE_KEY,'));
  // This test never touches real browser storage or player saves.
});

test('V433 direct backup restore refuses overwrite when active snapshot fails (read-only)', async () => {
  const safety = fs.readFileSync(path.join(root, 'save-safety-v340.js'), 'utf8');
  const begin = safety.indexOf('function restore(slot)');
  const end = safety.indexOf('function ', begin + 1);
  expect(begin).toBeGreaterThan(-1);
  const body = safety.slice(begin, end > begin ? end : undefined);
  // A direct slot restore must also fail closed, not just the recovery-center UI.
  expect(body).toContain('snapshot(activeRaw,true)');
  expect(body).toContain('if(!restorableState(parse(raw)))return false;');
  expect(body).toMatch(/if\(validRaw\(activeRaw\)&&\(!snapshot\(activeRaw,true\)\|\|localStorage\.getItem\(BACKUP_PREFIX\+'1'\)!==activeRaw\|\|localStorage\.getItem\(SAVE_KEY\)!==activeRaw\)\)return false;/);
  expect(body.indexOf('snapshot(activeRaw,true)')).toBeLessThan(body.indexOf('localStorage.setItem(SAVE_KEY,'));
  // Source-only guard; no user save is opened or changed.
});
