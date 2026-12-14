const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname,'../mobile-releases/go251/forge-reprise/forge-lab-game-5.js'),'utf8');
const code = source.match(/function checkTutorial\([^]*?\n\}\nfunction tutorialNext/)[0].replace(/\nfunction tutorialNext$/,'');
function fixture({seen={},key='combat',allowed=['combat'],pending=null,expected='accueil',activeRoute='accueil',card=true}={}){
 let existing=card?{removed:false,remove(){this.removed=true;existing=null;}}:null;
 let cleared=0,appended=[],frames=0;
 const S={tutorial:{seen:{...seen}}}, initial=JSON.stringify(S);
 const doc={getElementById(id){if(id==='tutorialCard')return existing;if(id==='app')return {appendChild(el){appended.push(el);existing=el}};},createElement(){return {attrs:{},setAttribute(k,v){this.attrs[k]=v},remove(){existing=null}}}};
 const api=new Function('S','document','route','tutorialKeysForRoute','pendingTutorialStepForRoute','clearTutorialGuide','esc','requestAnimationFrame','updateTutorialGuide','initialKey', 'let tutorialCurrentKey=initialKey;\n'+code+'\nreturn {check:checkTutorial,key:()=>tutorialCurrentKey};')(S,doc,activeRoute,()=>allowed,()=>pending,()=>cleared++,String,()=>frames++,()=>{},key);
 const before=existing;
 api.check(expected);
 return {before,existing,cleared,appended,frames,key:api.key(),stateUnchanged:initial===JSON.stringify(S)};
}
test('restored acknowledged tutorial is removed without touching profile',()=>{
 const r=fixture({seen:{combat:true}});
 assert.equal(r.before.removed,true);assert.equal(r.existing,null);assert.equal(r.key,null);
 assert.equal(r.cleared,1);assert.equal(r.appended.length,0);assert.equal(r.stateUnchanged,true);
});
test('unacknowledged current tutorial remains visible',()=>{
 const r=fixture();assert.equal(r.existing,r.before);assert.equal(r.cleared,0);assert.equal(r.key,'combat');assert.equal(r.stateUnchanged,true);
});
test('acknowledged card is replaced by next legitimate step',()=>{
 const r=fixture({seen:{combat:true},allowed:['combat','forge'],pending:{key:'forge',title:'Forge',sub:'Info'}});
 assert.equal(r.before.removed,true);assert.equal(r.key,'forge');assert.equal(r.appended.length,1);assert.equal(r.appended[0].attrs['data-tutorial-key'],'forge');assert.equal(r.frames,1);assert.equal(r.stateUnchanged,true);
});
test('route mismatch preserves existing card until the route is mounted',()=>{
 const r=fixture({seen:{combat:true},expected:'equipement'});
 assert.equal(r.existing,r.before);assert.equal(r.cleared,0);assert.equal(r.stateUnchanged,true);
});
test('card from another route is cleared even when not seen',()=>{
 const r=fixture({allowed:['forge'],pending:{key:'forge',title:'Forge',sub:'Info'}});
 assert.equal(r.before.removed,true);assert.equal(r.key,'forge');assert.equal(r.appended.length,1);assert.equal(r.stateUnchanged,true);
});
test('no existing card and no pending tutorial produces no change',()=>{
 const r=fixture({card:false,key:null,seen:{combat:true}});assert.equal(r.existing,null);assert.equal(r.cleared,0);assert.equal(r.appended.length,0);assert.equal(r.stateUnchanged,true);
});