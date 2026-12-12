const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const a=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8'),b=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
const visible=a.slice(a.indexOf('function visibleInventoryGO190'),a.indexOf('function validInventoryRarityGO190'));
const helper=a.slice(a.indexOf('/* GO191:'),a.indexOf('function selectedRecycleItems()'));
const select=new Function(visible+'\n'+helper+';return visibleRecycleSelectionGO191')();
test('manual recycling confirmation excludes hidden and deleted items',()=>{
 const items=[{id:'a',slot:'weapon',rarity:'RARE'},{id:'b',slot:'weapon',rarity:'COMMUN'},{id:'c',slot:'armor',rarity:'RARE'}],ids=new Set(['a','b','c','removed']);
 assert.deepEqual(select(items,'weapon','RARE',ids).map(x=>x.id),['a']);
 assert.deepEqual(select(items,'ALL','RARE',ids).map(x=>x.id),['a','c']);
 assert.deepEqual(select(items,'armor','COMMUN',ids),[]);
 assert.deepEqual(select(items,'ALL','ALL',ids).map(x=>x.id),['a','b','c']);
 assert.equal(ids.size,4);assert.equal(items.length,3);
 assert.ok(b.includes("if(!recycleSelectMode)return; askRecycleIds(selectedRecycleItems().map(it=>it.id)"));
 assert.ok(b.includes("S.inventory.filter(x=>recycleSlots.has(x.slot))"));
 assert.ok(b.includes("const r = recycleBatch(recycleRarity)"));
 assert.ok(a.includes("selectedRecycleItems().length+' · +'"));
 assert.ok(a.includes("dis:!selectedRecycleItems().length"));
});
