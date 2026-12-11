const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8'),combat=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('const MOUNTS_GO122='),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function(code+'\nreturn {defs:MOUNTS_GO122,owned:mountOwnedGO122,state:mountStateGO122,info:mountInfoGO122,equip:mountEquipGO122,snapshot:mountSnapshotGO122,record:mountRecordWinGO122};')();
test('six distinct mounts unlock from completed campaign thresholds and never spend resources',()=>{
 assert.equal(api.defs.length,6);assert.equal(new Set(api.defs.map(x=>x.id)).size,6);
 for(const m of api.defs){
  const s={recordFloor:m.floor,gems:50,minerai:500,inventory:[]};assert.equal(api.owned(s,m.id),false);assert.equal(api.equip(s,m.id),false);
  s.recordFloor++;assert.equal(api.owned(s,m.id),true);assert.equal(api.equip(s,m.id),true);
  assert.equal(api.snapshot(s).id,m.id);assert.equal(s.gems,50);assert.equal(s.minerai,500);assert.deepEqual(s.inventory,[]);
 }
});
test('mastery grows only for the mount captured at fight start, caps at rank five and does not change legacy stats',()=>{
 const s={recordFloor:151,level:99,exp:123,statPoints:20,stats:{degats:4},gold:50};
 api.equip(s,'coursier');const fight={raidPracticeGO117:true,mountGO122:api.snapshot(s)};api.equip(s,'cerf');
 assert.equal(api.record(s,fight,false),false);assert.equal(api.record(s,{...fight,raidPracticeGO117:false},true),false);
 for(let i=0;i<20;i++)assert.equal(api.record(s,fight,true),true);
 assert.equal(api.record(s,fight,true),false);assert.equal(api.info(s,'coursier').rank,5);assert.equal(api.info(s,'coursier').bonus,8);
 assert.equal(api.info(s,'cerf').wins,0);assert.equal(api.snapshot(s).id,'cerf');assert.equal(s.level,99);assert.equal(s.exp,123);assert.equal(s.statPoints,20);assert.equal(s.gold,50);
});
test('missing or malformed save fields normalize without mutations, combat hooks are rehearsal-scoped',()=>{
 const s={recordFloor:151,mountTrainingGO122:{active:'bad',wins:{coursier:900,cerf:-7,bad:999,lynx:Infinity}}};
 const before=JSON.stringify(s);assert.deepEqual(api.state(s),{active:null,wins:{coursier:20}});assert.equal(JSON.stringify(s),before);
 assert.deepEqual(api.state({recordFloor:1}),{active:null,wins:{}});
 assert.ok(combat.includes("c.raidPracticeGO117&&c.mountGO122&&c.mountGO122.role==='armor'"));
 assert.ok(combat.includes("c.raidPracticeGO117&&c.mountGO122&&c.mountGO122.role==='charge'&&e.boss&&damageSrc==='weapon'"));
 const guard= new Function(combat.slice(combat.indexOf('function raidPracticeGuardGO117('),combat.indexOf('function raidPracticeDamageGO117('))+'\nreturn raidPracticeGuardGO117;')();
 const c={raidPracticeGO117:true,status:'fight',mountGO122:{role:'guard',bonus:20}};
 assert.equal(guard(c,1000),true);assert.equal(c.practiceGuardReady,10600);assert.equal(guard(c,10599),false);assert.equal(guard(c,10600),true);
 assert.equal(guard({status:'fight',mountGO122:c.mountGO122},1000),false);
});
