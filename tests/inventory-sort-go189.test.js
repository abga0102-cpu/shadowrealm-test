const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const helper=src.slice(src.indexOf('/* GO189:'),src.indexOf('function scrInventaire()'));
const sort=new Function(helper+';return sortInventoryGO189')();
test('inventory sorts preserve original rarity/power ordering, ties and input identity',()=>{
 const list=Array.from({length:300},(_,i)=>({id:i,rarity:['A','B','C'][i%3],power:(i*17)%23,slot:i%2?'weapon':'armor'}));
 const ranks={A:1,B:2,C:3},rank=r=>ranks[r],before=list.map(x=>x.id);
 for(const subset of [list,list.filter(x=>x.slot==='weapon'),[],list.slice(0,1)]){
  for(const mode of ['rarity','power']){
   let calls=0;const actual=sort(subset,mode,r=>{calls++;return rank(r)});
   const r=(a,b)=>rank(b.rarity)-rank(a.rarity),p=(a,b)=>(Number(b.power)||0)-(Number(a.power)||0);
   assert.deepEqual(actual,subset.slice().sort(mode==='power'?(a,b)=>p(a,b)||r(a,b):(a,b)=>r(a,b)||p(a,b)));
   assert.ok(calls<=3);assert.notEqual(actual,subset);
  }
  assert.deepEqual(sort(subset,'rarity',rank,true),subset.slice().sort((a,b)=>rank(b.rarity)-rank(a.rarity)||b.power-a.power));
 }
 assert.deepEqual(list.map(x=>x.id),before);
 assert.ok(src.includes('sortInventoryGO189(list,equipInventorySort,equipRank)'));
 assert.ok(src.includes('sortInventoryGO189(list,"rarity",equipRank,true)'));
});
