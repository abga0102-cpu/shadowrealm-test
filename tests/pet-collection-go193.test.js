const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('/* GO193:'),src.indexOf('function scrFamiliers()'));
const {groupPets,summary}=new Function(code+';return {groupPets:petCollectionGroupsGO193,summary:petGroupSummaryGO193}')();
test('grouped pet collection preserves rarity, first strongest tie, identity and element counts',()=>{
 const pets=Array.from({length:600},(_,i)=>({id:i,rarity:['A','B','C'][i%3],level:i%7,element:['fire','water','earth','air'][i%4]}));
 const before=JSON.stringify(pets),groups=groupPets(pets);
 for(const r of ['A','B','C']){
  const list=pets.filter(p=>p.rarity===r);
  assert.deepEqual(groups[r],list);
  let calls=0;const actual=summary(groups[r],p=>{calls++;return {id:p.element}});
  assert.equal(actual.best,list.slice().sort((a,b)=>(b.level||0)-(a.level||0))[0]);
  assert.equal(calls,list.length);
  for(const el of ['fire','water','earth','air'])assert.equal(actual.counts[el]||0,list.filter(p=>p.element===el).length);
 }
 assert.equal(summary([],p=>p).best,null);assert.equal(JSON.stringify(pets),before);
 assert.ok(src.includes('const byRar = petCollectionGroupsGO193(S.pets)'));
 assert.ok(src.includes('group.counts[el.id]||0'));
});
