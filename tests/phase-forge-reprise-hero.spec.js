const { test, expect } = require('@playwright/test');

test('Forge reprise keeps the equipped hero painted across combat poses', async ({ page }) => {
  await page.goto('/mobile-releases/go251/forge-reprise/forge-lab.html');
  await page.waitForSelector('#forgeRestore258');
  const restored = await page.evaluate(async () => {
    const player = defaultState('Test Forge');
    player.migrations = { ...player.migrations, campaign800V322: true };
    player.floor = player.recordFloor = 624; // Immortel 2-4
    player.checkpoint = 620;
    player.stats.sante = 1000000;
    player.equipped.arme = { id: 'axe-test', slot: 'arme', weaponType: 'hache', rarity: 'ARTEFACT', level: 1 };
    player.equipped.armure = { id: 'armor-test', slot: 'armure', rarity: 'EPIQUE', level: 1 };
    const original = JSON.stringify(player);
    const copy = JSON.stringify(ShadowreachForgeMigration.prepare(original).state);
    return ShadowreachForgeCutoverLab.restorePair(navigator.locks,
      ShadowreachForgeScopeGO223.checkpointStorage, copy, original, Object.keys(player));
  });
  expect(restored.ok).toBe(true);
  await page.reload();
  const hero = page.locator('[data-fighter-go141="hero"]');
  await expect(hero.locator('.heroSkin238 > img')).toBeVisible();
  const result = await hero.evaluate(async () => {
    await Promise.all([ASSETS.hero, ...attackFrames('hero')].map(async src => {
      await preloadImg(src).decode();
    }));
    const unit = document.querySelector('[data-fighter-go141="hero"]');
    const skin = unit.querySelector('.heroSkin238');
    const body = skin.querySelector('img');
    const frames = [];
    for (const progress of [0, 0.125, 0.375, 0.625, 0.875, 0]) {
      // A new snapshot asks the mobile frame limiter to paint immediately.
      combat = { ...combat, heroAttacking: progress ? ATTACK_WINDOW * (1 - progress) : 0 };
      drawArena();
      const live = document.querySelector('[data-fighter-go141="hero"]');
      const image = live.querySelector('.heroSkin238 > img');
      frames.push({
        retained: image === body && image.parentElement === skin && live === unit,
        pose: image.getAttribute('src'),
        equipped: !!live.querySelector('.heroSkin238 .outfit238 [data-worn="armure"]'),
        weapon: !!live.querySelector(':scope > .srWeapon'),
        aura: !!live.querySelector(':scope > .aura')
      });
    }
    return { frames, expected: [ASSETS.hero, ...attackFrames('hero'), ASSETS.hero] };
  });
  expect(result.frames.map(frame => frame.pose)).toEqual(result.expected);
  for (const frame of result.frames) {
    expect(frame).toMatchObject({ retained: true, equipped: true, weapon: true, aura: true });
  }

  // Compare actual WebKit paints with just the body toggled. Pause the game
  // clock so weapon motion, enemies and the aura cannot change the crop.
  const dismiss = page.getByRole('button', { name: 'Compris', exact: true });
  if (await dismiss.isVisible()) await dismiss.click();
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 200));
  const body = hero.locator('.heroSkin238 > img');
  await body.evaluate(image => image.decode());
  const clip = await hero.boundingBox();
  const capture = style => page.screenshot({ clip, scale: 'css', animations: 'disabled', style });
  const visible = await capture('');
  const hidden = await capture('.heroSkin238 > img { visibility: hidden !important }');
  const changedPixels = await page.evaluate(async ([shown, masked]) => {
    async function pixels(base64) {
      const img = new Image();
      img.src = 'data:image/png;base64,' + base64;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, img.width, img.height).data;
    }
    const [a, b] = await Promise.all([pixels(shown), pixels(masked)]);
    let changed = 0;
    for (let i = 0; i < a.length; i += 4) {
      if (Math.max(...[0, 1, 2].map(c => Math.abs(a[i+c] - b[i+c]))) > 20) changed++;
    }
    return changed;
  }, [visible.toString('base64'), hidden.toString('base64')]);
  expect(changedPixels).toBeGreaterThan(clip.width * clip.height * 0.04);
});
