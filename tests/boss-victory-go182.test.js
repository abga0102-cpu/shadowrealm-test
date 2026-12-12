const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8'),helper=src.slice(src.indexOf('/* GO182: only paint banner'),src.indexOf('function drawArena()'));
const colors={gold:'gold',red:'red'};
function fixture(reduced=false){
  const paint=new Function('fmtInt','matchMedia',helper+';return paintArenaBannerGO182')(String,()=>({matches:reduced}));
  let writes=0,animations=0,cancels=0,cls='hide',text='',color='';
  const b={get className(){return cls},set className(v){writes++;cls=v},get textContent(){return text},set textContent(v){writes++;text=v},style:{get color(){return color},set color(v){writes++;color=v}},animate(frames,options){animations++;assert.equal(options.duration,280);assert.equal(frames[1].opacity,1);return {cancel(){cancels++}}}};
  return {b,paint,stats:()=>({writes,animations,cancels})};
}
test('boss victory plays once; repeat frames do not rewrite or restart',()=>{
 const f=fixture(),c={status:'won',boss:true};f.paint(f.b,c,null,colors);
 assert.equal(f.b.textContent,'VICTOIRE');assert.equal(f.b.style.color,'gold');assert.deepEqual(f.stats(),{writes:3,animations:1,cancels:0});
 for(let i=0;i<120;i++)f.paint(f.b,c,null,colors);
 assert.deepEqual(f.stats(),{writes:3,animations:1,cancels:0});
 f.paint(f.b,null,null,colors);assert.equal(f.b.className,'hide');assert.equal(f.stats().cancels,1);
 f.paint(f.b,{status:'won',enemies:[{boss:true}]},null,colors);assert.equal(f.stats().animations,2);
});
test('normal victories, defeats and floor transitions retain priority without boss effects',()=>{
 const f=fixture();f.paint(f.b,{status:'won'},null,colors);assert.equal(f.stats().animations,0);
 const boss={status:'won',boss:true};f.paint(f.b,boss,{floor:42},colors);assert.equal(f.b.textContent,'ÉTAGE 42');assert.equal(f.stats().animations,0);
 f.paint(f.b,boss,null,colors);assert.equal(f.stats().animations,1);
 f.paint(f.b,{status:'lost',boss:true},{floor:43},colors);assert.equal(f.b.textContent,'VAINCU');assert.equal(f.b.style.color,'red');assert.equal(f.stats().cancels,1);
});
test('reduced motion and missing Web Animations API keep a static readable victory',()=>{
 const f=fixture(true);f.paint(f.b,{status:'won',boss:true},null,colors);assert.equal(f.b.textContent,'VICTOIRE');assert.equal(f.stats().animations,0);
 const g=fixture();delete g.b.animate;g.paint(g.b,{status:'won',boss:true},null,colors);assert.equal(g.b.textContent,'VICTOIRE');assert.equal(g.stats().animations,0);
});
