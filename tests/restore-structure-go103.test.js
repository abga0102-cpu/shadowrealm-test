/* GO103 structural and concurrent-confirmation regressions. Synthetic saves only. */
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'../save-safety-v340.js'),'utf8');
const MAIN='shadowreach.save.local',BACKUP='shadowreach.save.backup.v340.1';
const active=JSON.stringify({playerName:'Current',level:12,recordFloor:100,floor:99,stats:{},inventory:[],equipped:{},raids:{},gold:700,exp:3,pets:[]});
const valid=JSON.stringify({...JSON.parse(active),level:7,recordFloor:50,floor:49});
function setup(candidate,{duringConfirm=null,failBackup=false,initial=active,ignoreBackup=false,changeDuringBackup=false}={}){
 const data=new Map(initial===null?[]:[[MAIN,initial]]);let reloads=0,armed=false;
 const ctx={window:{confirm(){if(duringConfirm)duringConfirm(data);return true},addEventListener(){}},document:{readyState:'loading'},localStorage:{get length(){return data.size},key(i){return [...data.keys()][i]??null},getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(armed&&k===BACKUP){if(failBackup)throw Error('quota');if(ignoreBackup)return;if(changeDuringBackup)data.set(MAIN,'changed')}data.set(k,String(v))},removeItem:k=>data.delete(k)},location:{search:'',reload(){reloads++}},console:{warn(){}},Date,JSON,Number,Math,Array,Object,String,isFinite};
 vm.runInNewContext(source,ctx);data.set(BACKUP,candidate);armed=true;
 return {data,slot:()=>ctx.window.__srSaveSafetyV340.restore(1),ui:()=>ctx.window.__srSaveRecoveryV341.restoreCandidate(BACKUP),reloads:()=>reloads};
}
const bad=['{}','{"level":1}','null','[]','{broken',JSON.stringify({playerName:'Partial',level:1,stats:{},gold:0,exp:0}),JSON.stringify({...JSON.parse(valid),inventory:{}}),JSON.stringify({...JSON.parse(valid),equipped:[]}),JSON.stringify({...JSON.parse(valid),pets:{}}),JSON.stringify({...JSON.parse(valid),level:0})];
for(const raw of bad)for(const mode of ['slot','ui']){
 const t=setup(raw);assert.equal(t[mode](),false);assert.equal(t.data.get(MAIN),active);assert.equal(t.reloads(),0);
}
for(const mode of ['slot','ui']){
 const t=setup(valid);assert.equal(t[mode](),true);assert.equal(JSON.parse(t.data.get(MAIN)).level,7);assert.equal(t.data.get(BACKUP),active);assert.equal(t.reloads(),1);
}
const latest=JSON.stringify({...JSON.parse(active),gold:999,pets:[{id:'a',rarity:'ANCESTRAL'}],activePetId:'a'});
let t=setup(valid,{duringConfirm:data=>data.set(MAIN,latest)});
assert.equal(t.ui(),true);assert.equal(t.data.get(BACKUP),latest);assert.equal(JSON.parse(t.data.get(MAIN)).activePetId,'a');
t=setup(valid,{duringConfirm:data=>data.set(BACKUP,'{}')});
assert.equal(t.ui(),false);assert.equal(t.data.get(MAIN),active);assert.equal(t.reloads(),0);
for(const mode of ['slot','ui']){
 for(const opts of [{failBackup:true},{ignoreBackup:true},{changeDuringBackup:true}]){
  t=setup(valid,opts);assert.equal(t[mode](),false);assert.equal(t.data.get(MAIN),opts.changeDuringBackup?'changed':active);assert.equal(t.reloads(),0);
 }
}
for(const fixture of ['minimal-old-save.json','legacy-accessory.json','malformed-slots.json']){
 const raw=fs.readFileSync(path.join(__dirname,'fixtures/saves',fixture),'utf8');
 t=setup(raw);assert.equal(t.slot(),true);assert.equal(t.data.get(MAIN),raw);
}
console.log('GO103 save candidate checks passed.');
