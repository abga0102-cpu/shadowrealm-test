const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','runtime-performance-v217.js'),'utf8');
function run(src,mobile){
 let calls=0,now=0;const doc={hidden:false},state={arena:{isConnected:true},combat:{}},window={drawArena:()=>++calls,setInterval:()=>0};
 const init=new Function('window','document','navigator','matchMedia','performance','state','let arenaEl=state.arena,combat=state.combat,drawArena=window.drawArena;'+src+';return {draw:()=>{arenaEl=state.arena;combat=state.combat;return window.drawArena()}}');
 const api=init(window,doc,{userAgent:''},()=>({matches:mobile}),{now:()=>now},state);
 return {draw:api.draw,doc,state,time:v=>{now=v},calls:()=>calls};
}
test('mobile throttles repeat draws but immediately paints new combat, new arena and resumed visibility',()=>{const m=run(src,true);m.draw();assert.equal(m.calls(),1);m.time(10);m.draw();assert.equal(m.calls(),1);m.state.combat={};m.draw();assert.equal(m.calls(),2);m.state.arena={isConnected:true};m.draw();assert.equal(m.calls(),3);m.doc.hidden=true;m.draw();assert.equal(m.calls(),3);m.doc.hidden=false;m.draw();assert.equal(m.calls(),4);m.state.arena.isConnected=false;m.draw();assert.equal(m.calls(),4);m.state.arena.isConnected=true;m.draw();assert.equal(m.calls(),5);m.time(42);m.draw();assert.equal(m.calls(),6)});
test('desktop stays unthrottled',()=>{const d=run(src,false);d.draw();d.draw();assert.equal(d.calls(),2)});
