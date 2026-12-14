const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../mobile-releases/go251/forge-reprise/forge-lab-panel.js'),'utf8');
test('GO267 Forge settings preserve the live disclosure across Home redraws',()=>{
 const extract=name=>{const m=source.match(new RegExp('function '+name+'\\([^\\n]*\\)\\s*\\{[^]*?\\n\\}'));assert.ok(m,name);return m[0]};
 const harness=new Function('document','S','speedOpen','setSpeedOpen','fmt','ic','upgradeHTML','forgeAccelHTML','ascendCta','forgeAnimActive','wornGrid239','actionsHTML',
  'var world284={preview:()=>String()},srForgeSettingsOpen267=false,srForgeScroll531=0,srForgeParentScroll532=0;'+
  extract('forgeHTML')+'\n'+extract('rememberForgeScroll531')+'\nfunction forgeParent532(){return null}\nreturn {remember:rememberForgeScroll531,html:forgeHTML};');
 let node=null,speed=false;
 const S={forge:{level:36,upgradeEnd:0},minerai:100};
 const api=harness({getElementById:()=>node},S,()=>speed,v=>{speed=v},String,()=>'',()=>'',()=>'',()=>'',()=>false,()=>'',()=> '');
 const opened=()=>api.html().includes('<details class="settings239" open>');
 assert.equal(opened(),false);
 node={scrollTop:12,querySelector:()=>({open:true})};api.remember();assert.equal(opened(),true);
 api.remember();assert.equal(opened(),true);
 S.forge.upgradeEnd=9000000000000;speed=true;assert.equal(opened(),true);
 node={scrollTop:12,querySelector:()=>({open:false})};api.remember();assert.equal(speed,false);assert.equal(opened(),false);
 node={scrollTop:12,querySelector:()=>({open:true})};api.remember();assert.equal(opened(),true);
 node=null;api.remember();assert.equal(opened(),false);
 assert.equal(S.minerai,100);assert.equal(S.forge.level,36);
});
