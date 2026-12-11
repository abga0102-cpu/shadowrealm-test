const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../rune-economy-go129.js'),rules=require('../clan-war-rules.js');
test('all seven known legacy stocks retain equivalent value, unknown positive stock blocks migration',()=>{
 const old={a1:11,a5:2,a10:3,a15:4,a20:5,a30:6,a60:7};
 const n=api.convertLegacy(old);
 assert.deepEqual(n,{COMMUN:11,RARE:13,EPIQUE:9,MYTHIQUE:6,LEGENDAIRE:7});
 assert.equal(api.value(n),11+10+30+60+100+180+420);
 assert.throws(()=>api.convertLegacy({a120:1}));
 assert.throws(()=>api.convertLegacy({a1:-1}));
 assert.throws(()=>api.convertLegacy({a1:1.5}));
});
const now=1000000,end=now+16*60000;
const make=()=>({forge:{upgradeEnd:end,level:12},tree:{active:'n1',activeEnd:end},eggs:[{id:'one',hatchEnd:end},{id:'stored',hatchEnd:0}],runesGO129:{COMMUN:20,RARE:10,EPIQUE:2,MYTHIQUE:1,LEGENDAIRE:1},gold:50});
test('one payment finishes each timer and leaves collection and unrelated resources alone',()=>{
 for(const t of [{type:'forge'},{type:'tree'},{type:'egg',id:'one'}]){
 const s=make(),before=JSON.stringify(s),q=api.quote(s,t,now);
 assert.equal(q.required,16);assert.equal(q.choices.find(r=>r.id==='MYTHIQUE').quantity,1);
 const r=api.complete(s,t,end,{EPIQUE:1,COMMUN:1},now);
 assert.equal(r.spent,16);assert.equal(r.excess,0);assert.equal(r.state.runesGO129.EPIQUE,1);assert.equal(r.state.runesGO129.COMMUN,19);
 assert.equal(r.state.gold,50);assert.equal(r.state.forge.level,12);assert.equal(r.state.eggs.length,2);
 assert.equal(api.quote(r.state,t,now),null);assert.equal(api.complete(r.state,t,end,{EPIQUE:1,COMMUN:1},now),null);assert.equal(JSON.stringify(s),before);
 }
});
test('reject invalid, unaffordable, stale, idle or deliberately excessive payments',()=>{
 const s=make(),t={type:'forge'};
 for(const pay of [{COMMUN:15},{COMMUN:17},{LEGENDAIRE:1,COMMUN:1},{MYTHIQUE:2},{FAKE:16},{COMMUN:-1},{COMMUN:16.5}])assert.equal(api.complete(s,t,end,pay,now),null);
 assert.equal(api.complete(s,t,end+1,{COMMUN:16},now),null);
 assert.equal(api.quote(s,{type:'egg',id:'stored'},now),null);
 assert.equal(api.quote(s,{type:'invalid'},now),null);
 assert.equal(api.quote(s,t,end),null);
 const r=api.complete(s,t,end,{LEGENDAIRE:1},now);
 assert.equal(r.spent,60);assert.equal(r.excess,44);
 assert.equal(api.previewWarPoints(r.event,2,rules,10),160);
 assert.equal(api.previewWarPoints(r.event,3,rules,10),0);
});
test('war eligibility uses existing day rules; rarity value cannot inflate scoring through overpayment',()=>{
 for(const [t,yes,no] of [[{type:'forge'},2,1],[{type:'tree'},5,4],[{type:'egg',id:'one'},3,2]]){
 const a=api.complete(make(),t,end,{COMMUN:16},now),b=api.complete(make(),t,end,{LEGENDAIRE:1},now);
 assert.equal(api.previewWarPoints(a.event,yes,rules,10),160);
 assert.equal(api.previewWarPoints(b.event,yes,rules,10),160);
 assert.equal(api.previewWarPoints(b.event,no,rules,10),0);
 }
 assert.equal(api.previewWarPoints({action:'unknown',runeValue:1,eligibleValue:1},2,rules,10),0);
});


test('GO134 rarity scoring matrix uses real clan calendar and never credits excess',()=>{
 const days={forge_gold:[2,4],tree_research:[2,5],familiar_hatch:[3,5]};
 let checked=0;
 for(const [action,eligibleDays] of Object.entries(days)){
  for(const rune of api.RUNES)for(let eligibleValue=1;eligibleValue<=rune.value;eligibleValue++){
   const event={action,runeValue:rune.value,eligibleValue};
   for(let day=1;day<=7;day++){
    assert.equal(api.previewWarPoints(event,day,rules),eligibleDays.includes(day)?eligibleValue:0);
    checked++;
   }
  }
 }
 assert.equal(checked,2331);
});
