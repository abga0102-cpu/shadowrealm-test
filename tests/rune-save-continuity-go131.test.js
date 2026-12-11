const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8'),runes=require('../rune-economy-go129.js');
const api=new Function('window','document','localStorage',src+'\nreturn {create:defaultState,migrate};')({ShadowreachRuneEconomyGO129:runes},{},{getItem:()=>null});
function fixture(){const s=api.create('Ancien héros');s.level=83;s.exp=987654;s.statPoints=25;s.recordFloor=151;s.floor=151;s.forge.level=22;s.gold=1234567;s.gems=456;s.minerai=98765;return s;}
test('native migration preserves historical stock value, does not restore spent starter items and is idempotent',()=>{
 const s=fixture();s.accels={a15:4,a20:2};const before=JSON.stringify(s);
 const a=api.migrate(JSON.parse(before),'Héros');
 assert.equal(runes.value(a.runesGO129),100);assert.equal(runes.value(runes.convertLegacy(a.accels)),0);
 assert.equal(JSON.stringify(s),before);
 for(const k of ['playerName','level','exp','statPoints','floor','recordFloor','gold','gems','minerai'])assert.equal(a[k],s[k]);
 assert.equal(a.forge.level,22);
 const b=api.migrate(JSON.parse(JSON.stringify(a)),'Héros');assert.deepEqual(b.runesGO129,a.runesGO129);assert.deepEqual(b.accels,a.accels);
});
test('existing rune save with missing or empty old keys never receives default stock again',()=>{
 for(const old of [undefined,{}, {a1:0}]){
 const s=fixture();s.accels=old;s.runesGO129={RARE:3};const a=api.migrate(JSON.parse(JSON.stringify(s)),'Héros');
 assert.equal(runes.value(a.runesGO129),15);assert.equal(runes.value(runes.convertLegacy(a.accels)),0);
 }
});
test('unknown or damaged legacy stock is retained, no automatic loss',()=>{
 for(const old of [{a120:3},{a1:-1}]){
 const s=fixture();s.accels=old;const a=api.migrate(s,'Héros');assert.deepEqual(a.accels,old);assert.equal(a.runesGO129,undefined);
 }
});