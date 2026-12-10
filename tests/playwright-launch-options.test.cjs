'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.join(__dirname,'playwright.config.js'),'utf8');
const specs=['phase-save.spec.js','phase-accomplishments-tabs-v550.spec.js'];
function load(platform,env={}){
 const module={exports:{}};
 const requireMock=id=>{
  if(id==='@playwright/test')return {defineConfig:x=>x,devices:{'Desktop Chrome':{browserName:'chromium'},'iPhone 13':{browserName:'webkit',hasTouch:true}}};
  if(id==='node:path')return path;
  if(id==='./spec-kind')return {classify:()=>({browser:specs})};
  throw Error('Unexpected import '+id);
 };
 vm.runInNewContext(source,{module,require:requireMock,__dirname,process:{platform,env}});
 return module.exports;
}
test('Windows uses python, POSIX keeps python3; all serve the repository root',()=>{
 for(const platform of ['win32','linux','darwin']){
  const c=load(platform);
  assert.equal(c.webServer.command,(platform==='win32'?'python':'python3')+' -m http.server 8080 --bind 127.0.0.1 --directory .');
  assert.equal(c.webServer.cwd,path.resolve(__dirname,'..'));
  assert.equal(c.webServer.url,'http://127.0.0.1:8080/index.html');
  assert.equal(c.use.baseURL,'http://127.0.0.1:8080');
  assert.equal(c.webServer.reuseExistingServer,true);
 }
});
test('local Edge is opt-in and does not change mandatory Chromium or WebKit gates',()=>{
 for(const platform of ['win32','linux']){
  const normal=load(platform),edge=load(platform,{SHADOWREACH_CHROMIUM_CHANNEL:'msedge'}),ci=load(platform,{CI:'true',SHADOWREACH_CHROMIUM_CHANNEL:'msedge'});
  assert.equal(normal.projects[0].use.channel,undefined);
  assert.equal(edge.projects[0].use.channel,'msedge');
  assert.equal(ci.projects[0].use.channel,undefined);
  assert.equal(ci.webServer.reuseExistingServer,false);
  for(const c of [normal,edge,ci]){
   assert.equal(c.projects.length,2);
   assert.equal(c.projects[1].name,'webkit-iphone');
   assert.equal(c.projects[1].use.browserName,'webkit');
   assert.equal(c.projects[1].use.hasTouch,true);
   assert.equal(c.projects[1].use.trace,'off');
   assert.deepEqual(Array.from(c.testMatch),specs.map(n=>'**/'+n));
   assert.equal(c.timeout,45000);assert.equal(c.expect.timeout,7000);
  }
 }
 assert.throws(()=>load('win32',{SHADOWREACH_CHROMIUM_CHANNEL:'unknown'}),/must be msedge/);
});
