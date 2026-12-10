/* Regression tests for import guard. Run: node tests/import-save-validation-v508.test.js */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../import-save-guard-v207.js'),'utf8');
function run(json,opts={}){
  let saved=0,migrated=0,started=0,notices=[],snapshots=0;
  const active=JSON.stringify({version:207,level:12,inventory:[],equipped:{}});
  const data=new Map(opts.empty?[]:[['shadowreach.save.local',active]]);
  const localStorage={getItem(k){if(opts.storageReadFails)throw Error('Storage unavailable');return data.get(k)??null;}};
  const safety={snapshot(raw,force){snapshots++;assert.equal(raw,active);assert.equal(force,true);if(opts.backupFails)return false;if(!opts.backupLies)data.set('shadowreach.save.backup.v340.1',raw);if(opts.changedDuringBackup)data.set('shadowreach.save.local','changed');return true;}};
  const ctx={window:opts.safetyMissing?{}:{__srSaveSafetyV340:safety},localStorage,SMOKE:!!opts.smoke,ACT:{},S:{sentinel:true},console:{warn(){}},Number,JSON,String,Array,Object,Error,
    document:{createElement(){return {files:[{name:'save.json'}],click(){this.onchange();}};}},
    FileReader:class{readAsText(){this.result=json;this.onload();}},
    migrate(raw){migrated++;if(opts.migrateThrows)throw Error('migration failed');return {...raw,inventory:raw.inventory||[],raids:raw.raids||{}};},
    RAID_IDS:[],todayStr(){return '2026-10-28';},raidKeyResetDayKey(){return '2026-10-29';},computePower(){if(opts.powerThrows)throw Error('bad power');return 1;},
    refreshDerived(){},saveNow(){saved++;return !opts.saveFails;},startCampaign(){started++;},nav(){},toast(msg){notices.push(msg);}};
  vm.createContext(ctx);vm.runInContext(source,ctx);ctx.ACT.importSave();
  return {saved,migrated,started,S:ctx.S,notices,snapshots,backup:data.get('shadowreach.save.backup.v340.1'),active};
}
for(const bad of [
  '{}','null','[]','0','"hello"','{"level":1}',
  '{"stats":{},"forge":{},"level":1}',
  '{"version":207,"level":1,"inventory":[],"equipped":[]}',
  '{"version":207,"level":1,"inventory":{},"equipped":{}}',
  '{"version":207,"level":1,"inventory":[],"equipped":{},"pets":{}}'
]){
  const r=run(bad);assert.equal(r.saved,0,bad);assert.equal(r.migrated,0,bad);assert.equal(r.S.sentinel,true,bad);
}
for(const fixture of ['minimal-old-save.json','legacy-accessory.json','malformed-slots.json']){
  const json=fs.readFileSync(path.join(__dirname,'fixtures/saves',fixture),'utf8');
  const r=run(json);assert.equal(r.saved,1,fixture);assert.equal(r.started,1,fixture);
}
const good=JSON.stringify({version:207,playerName:'Test',level:5,stats:{},forge:{},raids:{},inventory:[],equipped:{},pets:[]});
const ok=run(good);assert.equal(ok.S.lastKeyReset,'2026-10-29');assert.equal(ok.S.eventDay,'2026-10-28');assert.equal(ok.saved,1);assert.equal(ok.migrated,1);assert.equal(ok.started,1);assert.equal(ok.S.level,5);
for(const opts of [{saveFails:true},{migrateThrows:true},{powerThrows:true}]){
  const r=run(good,opts);assert.equal(r.S.sentinel,true,JSON.stringify(opts));assert.equal(r.started,0,JSON.stringify(opts));
}
// Replacement must never start when the previous durable save is not protected.
for(const opts of [{backupFails:true},{backupLies:true},{safetyMissing:true},{storageReadFails:true},{changedDuringBackup:true}]){
 const r=run(good,opts);assert.equal(r.saved,0,JSON.stringify(opts));assert.equal(r.started,0,JSON.stringify(opts));assert.equal(r.S.sentinel,true,JSON.stringify(opts));
}
assert.equal(ok.snapshots,1);assert.equal(ok.backup,ok.active);
for(const opts of [{empty:true,safetyMissing:true},{smoke:true,safetyMissing:true}]){
 const r=run(good,opts);assert.equal(r.snapshots,0);assert.equal(r.saved,1);assert.equal(r.started,1);
}
assert.equal(run('{}').snapshots,0);
assert.equal(run(good,{migrateThrows:true}).snapshots,0);
assert.equal(run(good,{powerThrows:true}).snapshots,0);
console.log('Import validation: invalid input rejected, legacy fixtures accepted, backup failure blocks replacement, failures rolled back.');
