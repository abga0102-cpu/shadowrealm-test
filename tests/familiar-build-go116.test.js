const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','familiar-flat-ui-authority-v309.js'),'utf8');
const rank=new Function(src.slice(src.indexOf('function familiarBuildRankGO116('),src.indexOf('function showFamiliarBuildGO116('))+'\nreturn familiarBuildRankGO116;')();
const pets=[{id:'a',rarity:'RARE',species:'loup',element:'normal'},{id:'b',rarity:'RARE',species:'oiseau',element:'glace'},{id:'c',rarity:'RARE',species:'dragonnet',element:'electrique'}];
const state={pets,activePetId:'a',gold:100};
const values={a:[100,10,40],b:[10,100,40],c:[60,60,60]};
const derive=s=>{const [damage,maxHP,_power]=values[s.activePetId]||[0,0,0];return {damage,maxHP,_power}};
const score=d=>({offense:d.damage,survival:d.maxHP});
test('owned familiars rank differently across three builds and state stays intact',()=>{
 const snapshot=JSON.stringify(state),r=rank(state,derive,score);
 assert.equal(r.best.offense.pet.id,'a');assert.equal(r.best.survival.pet.id,'b');assert.equal(r.best.power.pet.id,'c');
 assert.equal(r.current.damage,100);assert.equal(JSON.stringify(state),snapshot);
});
test('empty collections and duplicate species/rarity/element are handled',()=>{
 assert.equal(rank({...state,pets:[]},derive,score).best.power,null);
 let calls=0;rank({...state,pets:[...pets,{...pets[0],id:'duplicate'}]},s=>{calls++;return derive(s)},score);assert.equal(calls,4);
});
test('equipment happens only after a validated explicit action',()=>{
 assert.ok(src.includes('if(!petById(id))return;setActivePet(id)'));
 assert.ok(src.includes('familiarBuildButtonGO116()+'));
});
