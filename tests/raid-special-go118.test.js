const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('const RAID_PRACTICE_SPECIAL_GO118='),src.indexOf('function raidPracticeSpecialImpactGO118('));
const api=new Function(code+'\nreturn {tick:raidPracticeSpecialTickGO118,vuln:raidPracticeVulnerabilityGO118,defs:RAID_PRACTICE_SPECIAL_GO118};')();
function battle(id='or'){return {raidPracticeGO117:true,status:'fight',raidId:id,enemies:[{boss:true,alive:true,hp:100,maxHP:100}]}}
function advance(c,steps,now,impact){for(let i=0;i<steps;i++)api.tick(c,.1,now+i*100,impact)}
test('five bosses warn before impact, guard opens vulnerability, and cadence changes in phase two',()=>{
 for(const id of Object.keys(api.defs)){
  const c=battle(id),hits=[];const impact=(...a)=>hits.push(a);
  advance(c,41,0,impact);assert.equal(hits.length,0);assert.ok(c.practiceSpecialGO118.warning>0);
  c.practiceGuardUntil=10000;advance(c,26,4100,impact);assert.equal(hits.length,1);assert.equal(hits[0][1],true);assert.equal(c.practiceSpecialGO118.guards,1);assert.ok(c.practiceSpecialGO118.vulnerable>0);
  assert.equal(api.vuln(c,c.enemies[0],100),125);assert.equal(api.vuln(c,{boss:false},100),100);
  advance(c,41,6700,impact);assert.equal(api.vuln(c,c.enemies[0],100),100);
  c.enemies[0].hp=50;c.practiceSpecialGO118.wait=0;advance(c,1,10800,impact);assert.equal(c.practiceSpecialGO118.phase,2);advance(c,26,10900,impact);
  assert.equal(hits.length,2);assert.equal(hits[1][1],false);assert.equal(hits[1][0],api.defs[id].fraction*1.2);assert.ok(c.practiceSpecialGO118.wait<=10);
 }
});
test('paid fights, dead bosses and settled battles never receive experimental mechanics',()=>{
 for(const c of [{...battle(),raidPracticeGO117:false},{...battle(),status:'won'},{...battle(),enemies:[]}]){
  advance(c,100,0,()=>{throw Error('unexpected impact')});assert.equal(c.practiceSpecialGO118,undefined);
 }
 assert.equal(api.vuln({practiceSpecialGO118:{vulnerable:5}},{boss:true},100),100);
});
