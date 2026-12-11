const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('function raidContractPeriodGO119('),src.indexOf('function startRaidPracticeGO117('));
const api=new Function('RAID_IDS',code+'\nreturn {period:raidContractPeriodGO119,view:raidContractViewGO119,record:raidContractRecordGO119};')(['or','minerai','competence','familier','evolution']);
const fri=new Date(2026,11,11,12),sat=new Date(2026,11,12,12),mon=new Date(2026,11,14,12);
const fight=(raidId,guards=0)=>({raidPracticeGO117:true,raidId,practiceSpecialGO118:{guards}});
test('victories update daily and weekly objectives, distinct bosses and capped guards',()=>{
 let r=api.record(null,fight('or',1),true,fri);
 assert.equal(r.daily,true);assert.equal(r.dailyGuard,true);assert.deepEqual(r.bosses,['or']);assert.equal(r.guards,1);
 const snapshot=JSON.stringify(r);
 let n=api.record(r,fight('or',2),true,fri);assert.equal(n.bosses.length,1);assert.equal(n.guards,3);assert.equal(JSON.stringify(r),snapshot);
 n=api.record(n,fight('minerai',9),true,fri);assert.equal(n.guards,5);assert.equal(n.bosses.length,2);
 n=api.record(n,fight('familier'),true,fri);assert.equal(n.bosses.length,3);
});
test('day and Monday reset independently and old saves are read without mutation',()=>{
 const r=api.record(null,fight('or',2),true,fri),s=api.view(r,sat),m=api.view(r,mon);
 assert.equal(s.daily,false);assert.equal(s.dailyGuard,false);assert.equal(s.guards,2);assert.equal(s.bosses.length,1);
 assert.equal(m.bosses.length,0);assert.equal(m.guards,0);assert.equal(api.view(undefined,fri).daily,false);
 assert.equal(api.period(fri).week,api.period(sat).week);assert.ok(api.period(mon).week>api.period(fri).week);
});
test('losses, unrelated battles and invalid ids cannot complete contracts',()=>{
 assert.equal(api.record(null,fight('or',5),false,fri),null);
 assert.equal(api.record(null,{...fight('or'),raidPracticeGO117:false},true,fri),null);
 assert.equal(api.record(null,fight('invalid'),true,fri),null);
 const p=api.period(fri),r=api.view({...p,bosses:['or','or','bad'],guards:-4},fri);assert.deepEqual(r.bosses,['or']);assert.equal(r.guards,0);
});
