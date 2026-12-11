const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('function forgePlanChance('),src.indexOf('function forgePlanHTML('));
const {forgePlanChance:chance,forgePlanRows:rows}=new Function(code+'\nreturn {forgePlanChance,forgePlanRows};')();
test('probability boundaries and numerical stability',()=>{
 assert.equal(chance(0,100),0);
 assert.equal(chance(100,0),0);
 assert.equal(chance(100,1),100);
 assert.equal(chance(50,2),75);
 assert.ok(Math.abs(chance(1,100)-(1-Math.pow(.99,100))*100)<1e-10);
 assert.ok(chance(.00001,1)>0);
 assert.equal(chance(50,1e9),100);
});
test('rarity thresholds respect active filters and normalized roll weights',()=>{
 const order=['common','rare','epic'],rates={common:60,rare:30,epic:10};
 const snapshot=JSON.stringify(rates);
 const all=rows(rates,order,()=>true,25);
 assert.equal(all[0].probability,100);
 assert.equal(all[1].probability,40);
 assert.equal(all[2].probability,10);
 assert.ok(all[1].hundred>=all[1].budget&&all[1].budget>=all[1].ten);
 const filtered=rows(rates,order,r=>r!=='rare',25);
 assert.equal(filtered[1].probability,10);
 assert.equal(filtered[0].probability,70);
 assert.equal(rows(rates,order,()=>false,100)[0].budget,0);
 assert.equal(rows({common:6,rare:3,epic:1},order,()=>true,0)[1].probability,40);
 assert.equal(JSON.stringify(rates),snapshot);
});
test('planner is integrated into the existing rarity modal without changing the forge owner',()=>{
 assert.ok(src.includes('rows + forgePlanHTML(rates, lv)'));
 assert.ok(src.includes('rarityAllowed(r,lv,S)&&forgeKeeps(S,r)'));
});
