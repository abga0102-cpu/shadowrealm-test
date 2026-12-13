const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('/* GO205:'),src.indexOf('function drawArena()'));
const {nearest,left}=new Function(code+';return {nearest:nearestVisualEnemyGO205,left:damageFloatLeftGO205}')();
test('GO205 visual nearest target preserves ties and ignores defeated foes',()=>{
 const a={x:10,alive:true},b={x:10,alive:true},c={x:2,alive:false},d={x:20,alive:true},list=Object.freeze([d,a,b,c]);
 assert.equal(nearest(list),a);assert.equal(nearest([b,a]),b);assert.equal(nearest([c]),undefined);assert.equal(nearest([]),undefined);
 for(let i=0;i<120;i++){const wave=Array.from({length:20},(_,j)=>({x:(j*31+i*7)%89,alive:j%3!==0}));assert.equal(nearest(wave),wave.filter(e=>e.alive).sort((a,b)=>a.x-b.x)[0]);}
});
test('GO205 critical and normal labels stay inside realistic arena edges',()=>{
 assert.equal(left(0,1,360,false),0);assert.equal(left(360,1,360,false),280);assert.equal(left(180,1,360,false),140);
 assert.ok(Math.abs(left(0,1,360,true)-6.4)<.001);assert.ok(Math.abs(left(360,1,360,true)-273.6)<.001);
 assert.equal(left(100,2,400,true),160);assert.equal(left(0,1,50,false),-15);
 assert.ok(src.includes('damageFloatLeftGO205(f.x,scale,w,f.crit)'));assert.ok(src.includes('const tgt = nearestVisualEnemyGO205(c.enemies)'));assert.ok(src.includes('const age = arenaFloatAgeGO183(f.born,now)'));
});
