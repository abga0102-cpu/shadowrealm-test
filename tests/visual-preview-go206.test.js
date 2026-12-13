const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const ui=read('game-5.js'),g=read('game-3.js'),css=read('style.css');
const code=ui.slice(ui.indexOf('/* GO206:'),ui.indexOf('function scrParametres()'));
test('GO206 visual preview saves before reloading and does not change origin',()=>{
 let urls=[],notices=0,ok=false;
 const run=new Function('URL','location','persistBeforeReloadGO160','toast',code+';return switchEquipmentPreviewGO206')(URL,{href:'https://example.test/index.html?other=1#home',replace:u=>urls.push(u)},()=>ok,()=>notices++);
 assert.equal(run(true),false);assert.equal(urls.length,0);assert.equal(notices,1);
 ok=true;assert.equal(run(true),true);const on=new URL(urls[0]);assert.equal(on.origin,'https://example.test');assert.equal(on.searchParams.get('equipV410'),'1');assert.equal(on.searchParams.get('other'),'1');assert.equal(on.hash,'#home');
 const off=new Function('URL',code+';return equipmentPreviewURLGO206')(URL)(on.href,false);
 assert.equal(new URL(off).searchParams.has('equipV410'),false);
 assert.ok(ui.includes('equipmentPreviewGO206: (a) => switchEquipmentPreviewGO206(a==="1")'));assert.ok(ui.includes('Mode expérimental'));
 assert.ok(g.includes('data-critical-go206="1"'));assert.ok(css.includes('.float[data-critical-go206="1"] .fVal'));
});
