const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('function suggestEquipmentBuild('),src.indexOf('function equipmentBuildPlannerHTML('));
const suggest=new Function(code+'\nreturn suggestEquipmentBuild;')();
const item=(id,slot,damage,hp)=>({id,slot,damage,hp,power:damage+hp});
const state={equipped:{arme:item('old-a','arme',10,10),casque:item('old-b','casque',10,10)},inventory:[item('atk','arme',60,1),item('tank','arme',1,80),item('balanced','arme',40,40),item('hat','casque',15,30)],gold:100};
const slots=['arme','casque'];
const derive=s=>{const a=Object.values(s.equipped).filter(Boolean);const damage=a.reduce((n,it)=>n+it.damage,0),hp=a.reduce((n,it)=>n+it.hp,0);return {damage,hp,_power:Math.sqrt(damage*hp)}};
const score=d=>({offense:d.damage,survival:d.hp});
test('three objectives select different sets without modifying live state',()=>{
 const original=JSON.stringify(state);
 assert.deepEqual(suggest(state,slots,'offense',derive,score),{arme:'atk',casque:'hat'});
 assert.deepEqual(suggest(state,slots,'survival',derive,score),{arme:'tank',casque:'hat'});
 assert.deepEqual(suggest(state,slots,'power',derive,score),{arme:'balanced',casque:'hat'});
 assert.equal(JSON.stringify(state),original);
});
test('invalid mode, empty bag, downgrades and invalid trial never replace gear',()=>{
 assert.equal(suggest(state,slots,'unknown',derive,score),null);
 assert.deepEqual(suggest({...state,inventory:[]},slots,'power',derive,score),{});
 assert.deepEqual(suggest({...state,inventory:[item('bad','arme',0,0),item('foreign','unknown',999,999)]},slots,'power',derive,score),{});
 assert.equal(suggest(state,slots,'power',()=>{throw Error('bad')},score),null);
});
test('large bags have a bounded number of expensive derived computations',()=>{
 const inventory=Array.from({length:5000},(_,i)=>item('i'+i,'arme',i+1,5000-i));
 let calls=0;
 const r=suggest({...state,inventory},slots,'offense',s=>{calls++;return derive(s)},score);
 assert.equal(r.arme,'i4999');
 assert.ok(calls<=37);
});
test('planner routes to existing preview only, not the equipment commit path',()=>{
 const actions=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
 const block=actions.slice(actions.indexOf('  suggestEquipmentBuild: (mode)'),actions.indexOf('  clearEquipPreview:'));
 assert.ok(block.includes('equipPreviewSet=candidate'));
 assert.ok(!/equipItem\(|saveNow\(|update\(/.test(block));
});
