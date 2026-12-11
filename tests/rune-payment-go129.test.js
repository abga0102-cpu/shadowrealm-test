const test=require('node:test'),assert=require('node:assert/strict'),api=require('../rune-economy-go129.js');
test('recommended mix minimizes spent value across bounded inventories',()=>{
 const ids=api.RUNES.map(r=>r.id);
 for(let seed=0;seed<70;seed++){
  const stock=Object.fromEntries(ids.map((id,i)=>[id,(seed*(i+3)+i*i)%4]));
  let attainable=new Set([0]);
  for(const r of api.RUNES){const next=new Set();for(const n of attainable)for(let k=0;k<=stock[r.id];k++)next.add(n+k*r.value);attainable=next;}
  const values=[...attainable].sort((a,b)=>a-b);
  for(let required=1;required<=api.value(stock)+1;required++){
   const expected=values.find(n=>n>=required),plan=api.bestPayment(stock,required);
   assert.equal(plan?plan.spent:undefined,expected);
   if(plan){assert.equal(api.value(plan.payment),expected);assert.ok(api.RUNES.every(r=>plan.payment[r.id]<=stock[r.id]));}
  }
 }
});
test('recommended mix can settle native-shaped timer once, insufficient stock cannot',()=>{
 const now=1000,end=now+16*60000,s={forge:{upgradeEnd:end},runesGO129:{COMMUN:1,EPIQUE:1,MYTHIQUE:1}},target={type:'forge'};
 const q=api.quote(s,target,now);assert.equal(q.best.spent,16);assert.equal(q.best.excess,0);
 const result=api.complete(s,target,end,q.best.payment,now);assert.equal(result.state.forge.upgradeEnd,now);
 assert.equal(api.quote(result.state,target,now),null);assert.equal(api.bestPayment({COMMUN:2},3),null);
});
