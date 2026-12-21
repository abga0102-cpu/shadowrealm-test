const { test, expect } = require('@playwright/test');

const encounters = [
  { floors: [19, 59, 99], id: 'hurleur', name: 'Hurleur des Marais', original: 'assassin',
    role: 'elite', abilities: ['ombre'] },
  { floors: [20, 45, 70], id: 'sonneur', name: 'Sonneur des Abysses', original: 'golem',
    role: 'boss', abilities: ['zoneBrulante', 'bouclier'] },
  { floors: [29, 69, 109], id: 'veuve', name: 'Veuve de Dentelle', original: 'abyssal',
    role: 'elite', abilities: ['orbes'] }
];

test('Eclipse monsters alternate with the original opponents and keep their combat profiles', async ({ page }) => {
  await page.route('**/npm/**', route => route.abort());
  await page.goto('/index.html?smoke=1');
  await page.waitForFunction(() => window.__srCampaignMeta && typeof spawnCampaign === 'function');

  for (const { floors, id, name, original, role, abilities } of encounters) {
    const [first, previous, repeat] = await page.evaluate(stages => stages.map(floor => {
      const state = defaultState('QA');
      state.floor = floor;
      state.step = campaignWaveCount(floor);
      const [enemy] = spawnCampaign(state).enemies;
      const type = enemy.type;
      return {
        id: type.id, name: enemy.name, img: type.img,
        profile: {
          boss: enemy.boss, elite: enemy.elite, tier: enemy.tier,
          ranged: enemy.ranged, projectile: enemy.ranged ? type.proj : null,
          hpMul: type.hpMul, dmgMul: type.dmgMul,
          abilities: enemy.abils || [enemy.abil]
        }
      };
    }), floors);

    expect(first).toMatchObject({ id, name: expect.stringContaining(name), img: `${role}_${id}` });
    expect(previous).toMatchObject({ id: original, img: `${role}_${original}` });
    expect(first.profile).toEqual(previous.profile);
    expect(first.profile).toMatchObject({ boss: role === 'boss', elite: role === 'elite', abilities });
    if (id === 'veuve') expect(first.profile.projectile).toBe('magic');
    expect(repeat).toEqual(first);

    // Sample the attack countdown only after the spawn has loaded all three images.
    const key = first.img;
    await page.waitForFunction(k => [k, k + '_attack1', k + '_attack2'].every(
      pose => imgReady(ASSETS[pose])
    ), key);
    const poses = await page.evaluate(k =>
      [0, 0.75, 0.25].map(remaining => spriteFrame(k, remaining * ATTACK_WINDOW)), key);
    expect(poses).toEqual([
      `art/${key}.png`, `art/frames/${key}_attack1.png`, `art/frames/${key}_attack2.png`
    ]);
  }
});
