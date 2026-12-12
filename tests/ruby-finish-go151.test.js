const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('game-2.js'),code=src.slice(src.indexOf('const RUBY_FINISH_MS_GO151'),src.indexOf('function useAccelerator(target,key)'));
const now=1000000,targets=[{type:'forge'},{type:'tree'},{type:'egg',id:'a'}];
const make=ms=>({gems:100,lastSeen:42,forge:{level:18,upgradeEnd:now+ms},tree:{active:'n1',activeLevel:2,activeEnd:now+ms},eggs:[{id:'a',hatchEnd:now+ms},{id:'b',hatchEnd:now+ms}],runesGO129:{COMMUN:10}});
function api(s,blocked=false,persist=true){let writes=0;return new Function('S','saveLoadGuardV430','SMOKE','update','saveNow','refreshDerived','scheduleRender', 'let dirty=false;'+code+'\nreturn {quote:rubyFinishQuoteGO151,apply:applyRubyFinishGO151,complete:completeRubyFinishGO151};')(s,{blocked},false,fn=>fn(s),()=>{writes++;s.lastSeen=99;return persist},()=>{},()=>{});}
test('all three actions cost one ruby per started hour, preserve other timers and runes, prevent duplicate payments',()=>{
 for(const target of targets)for(const ms of [1,3600000,3600001,7200000,86400000]){
  const s=make(ms),a=api(s),before=JSON.stringify(s),q=a.quote(s,target,now),cost=Math.ceil(ms/3600000);
  assert.equal(q.cost,cost);assert.equal(JSON.stringify(s),before);
  assert.equal(a.apply(s,target,{...q,cost:cost+1},now),null);assert.equal(JSON.stringify(s),before);
  s.gems=cost-1;const insufficient=JSON.stringify(s);assert.equal(a.apply(s,target,q,now),null);assert.equal(JSON.stringify(s),insufficient);
  s.gems=100;assert.deepEqual(a.complete(target,q,now),{cost});assert.equal(s.gems,100-cost);
  assert.equal(a.complete(target,q,now),null);assert.equal(s.eggs[1].hatchEnd,now+ms);assert.deepEqual(s.runesGO129,{COMMUN:10});
 }
});
test('blocked or failed save does not consume rubies or complete a timer',()=>{
 for(const target of targets)for(const [blocked,persist] of [[true,true],[false,false]]){
  const s=make(3600000),a=api(s,blocked,persist),q=a.quote(s,target,now),before=JSON.stringify(s);
  assert.equal(a.complete(target,q,now),null);assert.equal(JSON.stringify(s),before);
 }
});
test('stale research and stored or duplicate eggs cannot be paid',()=>{
 const s=make(3600000),a=api(s),q=a.quote(s,{type:'tree'},now);s.tree.active='n2';const before=JSON.stringify(s);assert.equal(a.complete({type:'tree'},q,now),null);assert.equal(JSON.stringify(s),before);
 s.eggs[0].hatchEnd=0;assert.equal(a.quote(s,{type:'egg',id:'a'},now),null);s.eggs.push({id:'b',hatchEnd:now+3600000});assert.equal(a.quote(s,{type:'egg',id:'b'},now),null);
});
test('native forge/tree and all three familiar renderer layers expose payment, not retired leaf buttons',()=>{
 assert.ok(read('game-4.js').includes('Terminer · '));assert.ok(read('game-5.js').includes('act:"rubyFinishPayGO151"'));assert.ok(read('game-5.js').includes('):runeFinishButtonGO130("tree")'));
 for(const f of ['familiars-noscr-v234.js','familiars-scroll-layout-v240.js','familiars-tabs-merge-v241.js']){const c=read(f);assert.ok(c.includes('runeFinishButtonGO130("egg:"+e.id)'));assert.ok(!c.includes('Aucun accélérateur'));assert.ok(read('familiars-noscr-v231.js').includes(f+'?v=2026.12.12.go151-ruby-finish'));}
});
test('fractional deadlines from hatch speed discounts can be completed without rounding away time',()=>{
 for(const target of targets)for(const ms of [0.25,3600000.25,7200000.75]){
  const s=make(ms),a=api(s),q=a.quote(s,target,now),cost=Math.ceil(ms/3600000);
  assert.equal(q.cost,cost);assert.deepEqual(a.complete(target,q,now),{cost});assert.equal(s.gems,100-cost);assert.equal(a.complete(target,q,now),null);
 }
 for(const end of [Infinity,NaN,Number.MAX_SAFE_INTEGER+1,'3600000']){const s=make(3600000);s.eggs[0].hatchEnd=end;assert.equal(api(s).quote(s,{type:'egg',id:'a'},now),null);}
});
