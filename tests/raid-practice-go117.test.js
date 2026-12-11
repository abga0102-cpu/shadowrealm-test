const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('function raidPracticeAllowedGO117('),src.indexOf('function startRaid(raidId'));
const api=new Function('RAID_IDS','RULES','raidCampaignReady',code+'\nreturn {allowed:raidPracticeAllowedGO117,guard:raidPracticeGuardGO117,damage:raidPracticeDamageGO117};')(['or','minerai'],{RAID_MAX_LEVEL:500},(s,l)=>s.recordFloor>=l);
test('eligibility does not bypass campaign or raid progression',()=>{
 const s={recordFloor:10,raids:{or:{level:12,keys:0}}};
 assert.equal(api.allowed(s,'or',10),true);assert.equal(api.allowed(s,'or',11),false);assert.equal(api.allowed(s,'or',13),false);assert.equal(api.allowed(s,'invalid',1),false);assert.equal(api.allowed(s,'or',0),false);
});
test('guard is temporary, has a cooldown and never affects paid combat',()=>{
 const c={raidPracticeGO117:true,status:'fight'};
 assert.equal(api.guard(c,1000),true);assert.equal(api.damage(c,100,1001),50);assert.equal(api.damage(c,100,4000),100);assert.equal(api.guard(c,12999),false);assert.equal(api.guard(c,13000),true);
 assert.equal(api.guard({status:'fight'},0),false);assert.equal(api.damage({practiceGuardUntil:99999},100,1),100);assert.equal(api.guard({...c,status:'won'},99999),false);
});
test('practice constructor uses native boss and independent reward-free settlement',()=>{
 const block=code.slice(code.indexOf('function startRaidPracticeGO117'));
 assert.ok(block.includes('makeEnemy("raid"'));assert.ok(block.includes('onEnd(!!won,fight)'));assert.ok(block.includes('fight.practiceSettledGO125=true'));assert.ok(!/raidReward\(|universalKeys\s*[-+]=|\.keys\s*[-+]=|\.record\s*=/.test(block));
});
