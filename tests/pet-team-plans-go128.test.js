const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8');
const code=src.slice(src.indexOf('function petTeamIdsGO123('),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function(code+'\nreturn {plans:petTeamPlansGO128,apply:applyPetTeamPlanGO128,ids:petTeamIdsGO123};')();
const stat=p=>({damage:p.d,hp:p.h});
const derive=s=>{const ids=api.ids(s),p=s.pets.filter(p=>ids.includes(p.id));const damage=100+p.reduce((a,p)=>a+p.d,0),maxHP=100+p.reduce((a,p)=>a+p.h,0);return {damage,maxHP,_power:Math.round(Math.sqrt(damage*maxHP))}};
const score=d=>({offense:d.damage,survival:d.maxHP});
const make=()=>({recordFloor:101,activePetId:'a',pets:[{id:'a',d:10,h:100},{id:'b',d:100,h:10},{id:'c',d:90,h:20},{id:'d',d:20,h:90},{id:'e',d:70,h:70}]});
test('plans rank complete distinct owned teams without mutating state',()=>{
 const s=make(),before=JSON.stringify(s),r=api.plans(s,stat,derive,score);
 assert.equal(JSON.stringify(s),before);
 assert.deepEqual([...r.best.offense.ids].sort(),['b','c','e']);
 assert.deepEqual([...r.best.survival.ids].sort(),['a','d','e']);
 for(const v of Object.values(r.best)){assert.equal(v.ids.length,3);assert.equal(new Set(v.ids).size,3);assert.ok(v.power>=r.current.power)}
 assert.equal(api.apply(s,r.best.offense.ids),true);assert.deepEqual(api.ids(s),r.best.offense.ids);
 assert.equal(api.apply(s,['a','a']),false);assert.equal(api.apply(s,['missing']),false);
});
test('early players and large inventories respect unlocked capacity and bounded work',()=>{
 const s=make();s.recordFloor=2;const r=api.plans(s,stat,derive,score);assert.equal(r.best.offense.ids.length,1);assert.equal(api.apply(s,['a','b']),false);
 s.recordFloor=101;s.pets=Array.from({length:300},(_,i)=>({id:'p'+i,d:i+1,h:301-i}));s.activePetId='p0';
 const large=api.plans(s,stat,derive,score);assert.ok(large.evaluated<=1+2925);assert.equal(large.best.power.ids.length,3);
});