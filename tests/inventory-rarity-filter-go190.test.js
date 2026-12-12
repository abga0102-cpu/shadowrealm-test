const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const a=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8'),b=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
const helper=a.slice(a.indexOf('function visibleInventoryGO190'),a.indexOf('function showInventoryRarityGO190'));
const {visible,valid}=new Function(helper+';return {visible:visibleInventoryGO190,valid:validInventoryRarityGO190}')();
test('rarity and slot filters intersect without modifying inventory',()=>{
 const items=[{id:'a',slot:'weapon',rarity:'RARE'},{id:'b',slot:'weapon',rarity:'COMMUN'},{id:'c',slot:'armor',rarity:'RARE'}];
 assert.deepEqual(visible(items,'ALL','ALL'),items);assert.deepEqual(visible(items,'weapon','RARE').map(x=>x.id),['a']);assert.deepEqual(visible(items,'ALL','RARE').map(x=>x.id),['a','c']);assert.deepEqual(visible(items,'armor','COMMUN'),[]);assert.equal(items.length,3);
 assert.equal(valid('ALL',['RARE']),true);assert.equal(valid('RARE',['RARE']),true);assert.equal(valid('invalid',['RARE']),false);
 assert.ok(a.includes('const list = visibleInventoryGO190(S.inventory,invFilter,equipRarityFilterGO190)'));
 assert.ok(b.includes("if(a!==equipRarityFilterGO190){equipRarityFilterGO190=a;recycleSelectedIds.clear();}"));
 assert.ok(b.includes("route==='equipement'?equipRarityFilterGO190:'ALL'"));
 assert.ok(b.includes("if(!recycleSelectMode)return; const list=visibleInventoryGO190"));
 assert.ok(b.includes("const r = recycleBatch(recycleRarity)"));
 assert.ok(b.includes("S.inventory.filter(x=>recycleSlots.has(x.slot))"));
});
