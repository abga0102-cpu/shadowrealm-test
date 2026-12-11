/* Native FileReader regression with the exact existing importer.
   Fresh blank page and synthetic storage, not the live game or a player's data.
   Full-runtime coverage stays in phase-import-validation-v508.spec.js. */
const {test,expect}=require('@playwright/test');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../import-save-guard-v207.js'),'utf8');
const good=JSON.stringify({version:207,level:7,inventory:[],equipped:{},raids:{a:{keys:0}},universalKeys:0});
const cases=[
 ['valid',{},good,true],['invalid',{},'{"level":1}',false],['invalid JSON',{},'{broken',false],
 ['backup full',{backupFails:true},good,false],['backup ignored',{backupLies:true},good,false],
 ['concurrent change',{changed:true},good,false],['missing safety',{safetyMissing:true},good,false],
 ['empty',{empty:true,safetyMissing:true},good,true],['save failure',{saveFails:true},good,false],
 ['smoke',{smoke:true,safetyMissing:true},good,true]
];
for(const [name,opts,payload,success] of cases){
 test('GO105 native import: '+name,async({page})=>{
  await page.setContent('<!doctype html><html><body></body></html>');
  await page.evaluate(opts=>{
   const active=JSON.stringify({version:207,level:12,inventory:[],equipped:{},raids:{a:{keys:9}},universalKeys:9});
   const data=new Map(opts.empty?[]:[['shadowreach.save.local',active]]);
   const calls={saved:0,migrated:0,started:0,completed:0,notices:[],snapshots:0};
   Object.defineProperty(window,'localStorage',{configurable:true,value:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,String(v))}});
   window.ACT={};window.S={sentinel:true,level:12};window.SMOKE=!!opts.smoke;window.RAID_IDS=['a'];
   window.migrate=raw=>{calls.migrated++;return {...raw,raids:{a:{keys:3}},universalKeys:3}};
   window.computePower=()=>1;window.refreshDerived=()=>{};window.todayStr=()=> '2026-12-11';window.raidKeyResetDayKey=()=> '2026-12-11';
   window.saveNow=()=>{calls.saved++;if(opts.saveFails)return false;if(!opts.smoke)data.set('shadowreach.save.local',JSON.stringify(window.S));return true};
   window.startCampaign=()=>calls.started++;window.nav=()=>{};window.toast=message=>calls.notices.push(message);
   if(!opts.safetyMissing)window.__srSaveSafetyV340={snapshot(raw,force){
    calls.snapshots++;if(raw!==active||force!==true||opts.backupFails)return false;
    if(!opts.backupLies)data.set('shadowreach.save.backup.v340.1',raw);
    if(opts.changed)data.set('shadowreach.save.local','changed');
    return true;
   }};
   const old=HTMLInputElement.prototype.click;
   HTMLInputElement.prototype.click=function(){if(this.type==='file'){this.id='import-probe';document.body.append(this);return}return old.call(this)};
   const read=FileReader.prototype.readAsText;
   FileReader.prototype.readAsText=function(...args){this.addEventListener('loadend',()=>calls.completed++,{once:true});return read.apply(this,args)};
   window.probeResult=()=>({calls,state:window.S,active,main:data.get('shadowreach.save.local')??null,backup:data.get('shadowreach.save.backup.v340.1')??null});
  },opts);
  await page.addScriptTag({content:source});
  await page.evaluate(()=>window.ACT.importSave());
  await page.locator('#import-probe').setInputFiles({name:'test.json',mimeType:'application/json',buffer:Buffer.from(payload)});
  await page.waitForFunction(()=>window.probeResult().calls.completed===1);
  const r=await page.evaluate(()=>window.probeResult());
  expect(r.calls.completed).toBe(1);
  expect(r.calls.started).toBe(Number(success));
  expect(r.state.level===7).toBe(success);
  if(success){
   expect(r.state.raids.a.keys).toBe(0);
   expect(r.state.universalKeys).toBe(0);
   if(!opts.smoke){
    expect(JSON.parse(r.main).level).toBe(7);
    if(!opts.empty)expect(r.backup).toBe(r.active);
   }
  }else{
   expect(r.state.sentinel).toBe(true);
   expect(r.main).toBe(opts.changed?'changed':r.active);
   if(!opts.saveFails)expect(r.calls.saved).toBe(0);
  }
 });
}
