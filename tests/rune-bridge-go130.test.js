const test=require('node:test'),assert=require('node:assert/strict'),api=require('../rune-economy-go129.js');
test('legacy inbox conversion is idempotent and all keys are zeroed, no lost rewards',()=>{
 const s={accels:{a1:3,a10:2,a20:1,a60:1},gold:50};
 const before=JSON.stringify(s),a=api.reconcile(s);
 assert.equal(api.value(a.runesGO129),103);assert.equal(JSON.stringify(s),before);
 assert.deepEqual(api.reconcile(a),a);
 const b=api.grant(a,'a15',2);assert.equal(api.value(b.runesGO129),133);
 b.accels.a5=3;assert.equal(api.value(api.reconcile(b).runesGO129),148);
 assert.throws(()=>api.reconcile({...s,accels:{a120:1}}));
 assert.throws(()=>api.reconcile({...s,runesGO129:{RARE:-1}}));
 assert.throws(()=>api.grant(s,'a120',1));
});
test('retained efficiency discounts cost without altering stock and settlement remains single-use',()=>{
 const now=1000,end=now+60*60000,s=api.reconcile({accels:{a30:2},forge:{upgradeEnd:end}});
 const view={...s,runeEfficiencyGO130:1.5},t={type:'forge'};
 const q=api.quote(view,t,now);assert.equal(q.required,40);
 assert.equal(q.best.spent,60);assert.equal(q.best.excess,20);
 const done=api.complete(view,t,end,q.best.payment,now);
 assert.equal(done.state.forge.upgradeEnd,now);assert.equal(api.value(done.state.runesGO129),0);
 assert.equal(api.quote(done.state,t,now),null);assert.equal(s.forge.upgradeEnd,end);
});