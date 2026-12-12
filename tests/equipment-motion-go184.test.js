const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','combat-animation-v169.js'),'utf8');
const helpers=src.slice(src.indexOf('  function setPoseStyleGO184'),src.indexOf('  function disableLegs'));
const {setStyle,reset}=new Function(helpers+';return {setStyle:setPoseStyleGO184,reset:resetVisualGaitGO184}')();
test('stable style values are not rewritten; new values and empty reset still apply',()=>{
 let writes=0,v='4';const n={style:{get zIndex(){return v},set zIndex(x){writes++;v=x}}};
 for(let i=0;i<120;i++)setStyle(n,'zIndex','4');assert.equal(writes,0);
 setStyle(n,'zIndex','6');assert.equal(writes,1);assert.equal(v,'6');
 setStyle(n,'zIndex','');assert.equal(writes,2);assert.equal(v,'');
 setStyle(null,'zIndex','6');assert.equal(writes,2);
});
test('new combat clears stale walking and enemy gait before rendering its weapon',()=>{
 const state={init:true,lastLogical:88,travel:100,visual:90,dir:1,phase:.7,moving:true},enemies=new Map([[1,{}]]);
 reset(state,enemies);assert.deepEqual(state,{init:false,lastLogical:0,travel:0,visual:0,dir:0,phase:0,moving:false});assert.equal(enemies.size,0);
 const draw=src.slice(src.indexOf('drawArena=function(){'),src.indexOf('const style=document.createElement'));
 assert.ok(draw.indexOf('resetVisualGaitGO184(heroState,enemyState)')<draw.indexOf('baseDraw169()'));
 assert.ok(draw.includes('if(window.__srRuntimePerf217&&window.__srRuntimePerf217.mobile)disableLegs(unit,img);else{const morph=profileForEnemy'));
});
