const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const core=read('game-1.js'),renderer=read('game-3.js'),mountUI=read('game-4.js'),animation=read('combat-animation-v169.js'),actions=read('game-5.js');
const premium=core.slice(core.indexOf('const PREMIUM_AXE_RARITIES_GO140'),core.indexOf('function equippedWeaponIconGO143'));
const grip=renderer.slice(renderer.indexOf('const AXE_GRIP_GO144'),renderer.indexOf('function weaponHTML('));
const aspect=renderer.match(/const WEAPON_ASPECT = [^\n]+/)[0];
test('all ten premium axes keep a loaded fallback and use the original proportions and a finite grip',()=>{
 const loaded=new Set(),ready=new Set();
 const api=new Function('ASSETS','preloadImg','imgReady','RANGED_IDS',premium+aspect+'\n'+grip+'\nreturn {visual:combatWeaponVisualGO144,grips:AXE_GRIP_GO144};')({weapon_hache:'legacy-axe.png',weapon_epee:'legacy-sword.png'},p=>loaded.add(p),p=>ready.has(p),['arc','arbalete','baton']);
 for(const rarity of Object.keys(api.grips)){
  const s={equipped:{arme:{weaponType:'hache',rarity}}},url='assets/armurerie-premium/Hache_Forme_'+rarity+'.svg',before=JSON.stringify(s);
  assert.equal(api.visual(s,'hache',100).art,'legacy-axe.png');assert.ok(loaded.has(url));ready.add(url);
  const v=api.visual(s,'hache',100);assert.equal(v.art,url);assert.ok(Math.abs(v.w/v.h-2/3)<1e-10);
  assert.ok(v.gx>0&&v.gx<1&&v.gy>0&&v.gy<1);assert.equal(JSON.stringify(s),before);
 }
 assert.equal(api.visual({equipped:{arme:{weaponType:'hache',rarity:'INFERNAL'}}},'hache',100).art,'legacy-axe.png');
 assert.equal(api.visual({equipped:{arme:{weaponType:'epee',rarity:'DIVIN'}}},'epee',100).art,'legacy-sword.png');
 assert.ok(renderer.includes('combatWeaponVisualGO144(S,weapon,size)'));assert.ok(animation.includes('combatWeaponVisualGO144(S,weapon,size)'));
});
test('mount filters correctly distinguish locked, trainable and fusable mounts without changing saved data',()=>{
 const mount=core.slice(core.indexOf('const MOUNTS_GO122='),core.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
 const filter=mountUI.slice(mountUI.indexOf('function mountMatchesFilterGO144'),mountUI.indexOf('function mountFiltersHTMLGO127'));
 const api=new Function(mount+filter+'\nreturn {defs:MOUNTS_GO122,match:mountMatchesFilterGO144};')();
 const s={recordFloor:151,mountTrainingGO122:{active:'coursier',wins:{coursier:20}},mountForgeGO124:{copies:{coursier:3,cerf:5},stars:{cerf:3}}},before=JSON.stringify(s);
 const matching=(state,filter)=>api.defs.filter(d=>api.match(state,d,filter)).map(d=>d.id);
 assert.deepEqual(matching(s,'fusion'),['coursier']);assert.deepEqual(matching(s,'training'),['sanglier','lynx','griffon','rhinoceros','cerf']);
 assert.deepEqual(matching(s,'locked'),[]);assert.deepEqual(matching({recordFloor:3},'locked'),['sanglier','lynx','griffon','rhinoceros','cerf']);
 assert.deepEqual(matching({recordFloor:3},'fusion'),[]);assert.equal(JSON.stringify(s),before);
 assert.ok(actions.includes('["all","owned","locked","fusion","training","charge","armor","guard"].includes(id)'));
});