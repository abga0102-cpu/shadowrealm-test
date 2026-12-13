const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','combat-animation-v169.js'),'utf8');
const code=src.slice(src.indexOf('/* GO198:'),src.indexOf('function resetVisualGaitGO184('));
const prune=new Function(code+';return pruneEnemyGaitGO198')();
test('GO198 retire departed gait state while retaining visible enemies and hit flashes',()=>{
 const a={phase:.7},b={phase:.2},c={phase:.1},states=new Map([[1,a],[2,b],[3,c]]);
 prune(states,[{id:1,alive:true},{id:2,alive:false,hitFlash:.1}]);
 assert.equal(states.size,2);assert.equal(states.get(1),a);assert.equal(states.get(2),b);assert.equal(states.has(3),false);
 prune(states,[{id:1,alive:true}]);assert.equal(states.has(2),false);assert.equal(states.get(1),a);
 prune(states,[]);assert.equal(states.size,0);prune(states,[]);assert.equal(states.size,0);
 assert.ok(src.includes('pruneEnemyGaitGO198(enemyState,rendered)'));assert.ok(src.includes('if(!units.length){pruneEnemyGaitGO198(enemyState,[]);return;}'));
 assert.ok(src.includes('const rendered=c.enemies.filter(e=>e.alive||e.hitFlash>0)'));
});
