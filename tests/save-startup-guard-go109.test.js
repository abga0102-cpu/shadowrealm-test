// GO109: test the exact persistence owner in isolation; migration is mocked.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const segment = src.slice(src.indexOf('const SAVE_BACKUP_PREFIX'),src.indexOf('/* -------- daily reset & offline'));
const run = new Function('localStorage','window','console','migrate','SMOKE','dirty','S','SAVE_KEY',segment+'\nreturn {loadSave,saveNow};');
const key='shadowreach.save.local';
const valid=fs.readFileSync(path.join(__dirname,'fixtures','saves','minimal-old-save.json'),'utf8');
const cases=[
 ['legacy',{[key]:valid},false], ['new',{},false],
 ['null',{[key]:'null'},true], ['array',{[key]:'[]'},true],
 ['number',{[key]:'42'},true], ['string',{[key]:'"hero"'},true],
 ['empty object',{[key]:'{}'},true], ['empty bytes',{[key]:''},true],
 ['bad JSON',{[key]:'bad'},true], ['partial',{[key]:'{"level":12}'},true],
 ['invalid floor',{[key]:'{"v":1,"floor":0,"inventory":[],"equipped":{}}'},true],
 ['bad record',{[key]:'{"v":1,"level":2,"recordFloor":"bad","inventory":[],"equipped":{}}'},true],
 ['backup',{'shadowreach.save.backup.v340.1':valid},true],
 ['bad backup then valid',{'shadowreach.save.backup.v340.1':'bad','shadowreach.save.backup.v340.2':valid},true],
 ['best pin',{'shadowreach.save.best.v433':valid},true],
 ['preimport',{'shadowreach.save.preimport.v207':valid},true],
 ['rescue',{'shadowreach.save.rescue.v430':valid},true],
 ['unrelated',{theme:'blue'},false]
];
for(const [name,initial,blocked] of cases)test(name,()=>{
 const items={...initial};const w={};let writes=0,migrations=0;
 const storage={get length(){return Object.keys(items).length},key:i=>Object.keys(items)[i],getItem:k=>items[k]??null,setItem:(k,v)=>{writes++;items[k]=v}};
 const f=run(storage,w,{warn(){}},s=>{migrations++;return s},false,false,{level:1},key);
 const loaded=f.loadSave();
 assert.equal(w.__srSaveLoadGuardV430.blocked,blocked);
 assert.equal(f.saveNow(),!blocked);
 assert.equal(writes,blocked?0:1);
 assert.equal(migrations,name==='legacy'?1:0);
 if(blocked)assert.deepEqual(items,initial);
 if(name==='legacy')assert.equal(loaded.level,7);
});
