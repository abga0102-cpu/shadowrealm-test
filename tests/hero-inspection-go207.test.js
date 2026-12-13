const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const g=read('game-3.js'),eq=read('game-4.js'),ui=read('game-5.js');
const code=g.slice(g.indexOf('const EQUIP_CANVAS'),g.indexOf('/* GO202:'));
const portrait=new Function('ASSETS','EQUIP_RARITY_ORDER',code+';return heroPortraitGO207')({hero_bare_v412:'art/hero-bare-v412.png'},['RARE','COMMUN']);
test('GO207 static portrait uses one base and ordered equipped atlas parts without mutating state',()=>{
 const gear=Object.freeze({armure:Object.freeze({rarity:'RARE'}),bottes:Object.freeze({rarity:'COMMUN'}),casque:Object.freeze({rarity:'INVALID'}),arme:Object.freeze({rarity:'RARE'})}),before=JSON.stringify(gear);
 const html=portrait(gear);
 assert.ok(html.includes('art/hero-bare-v412.png'));assert.ok(html.includes('art/equipment/rare/armure_torse_arriere.png'));assert.ok(html.includes('art/equipment/rare/armure_torse_avant.png'));assert.ok(html.includes('art/equipment/commun/bottes.png'));
 assert.ok(html.indexOf('armure_torse_arriere.png')<html.indexOf('hero-bare-v412.png'));assert.ok(html.indexOf('hero-bare-v412.png')<html.indexOf('bottes.png'));assert.ok(html.indexOf('bottes.png')<html.indexOf('armure_torse_avant.png'));
 assert.equal((html.match(/data-equip-part="bottes"/g)||[]).length,1);assert.ok(!html.includes('/invalid/'));assert.ok(!html.includes('srEquipLegHalf'));assert.equal(JSON.stringify(gear),before);
 assert.ok(!portrait({}).includes('data-equip-part'));assert.ok(eq.includes('Voir le héros équipé'));assert.ok(ui.includes('openModal(heroPortraitGO207(gear)'));assert.ok(ui.includes('const gear=S.equipped'));
});
