const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const g1=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8'),g2=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const helpers=g1.slice(g1.indexOf('const HERO_FEATURE_FLOORS_GO120'),g1.indexOf('const CRIT_CHANCE_CAP'));
const settle=g2.slice(g2.indexOf('function applyHeroAscensionGO121'),g2.indexOf('function doAscension(expectedStage'));
const runes=require('../rune-economy-go129.js');
const grant=g2.slice(g2.indexOf('function grantRunesGO130('),g2.indexOf('function runeRewardLabelGO130('));
const rewards=JSON.parse(g1.match(/const ASCENSION_GEMS = (\[[^\]]+\]);/)[1]);
const api=new Function('RULES','RAID_IDS','ASCENSION_GEMS','window',helpers+'\n'+grant+'\n'+settle+'\nreturn {plan:heroAscensionPlanGO121,apply:applyHeroAscensionGO121,bonus:heroStatPowerBonusPct};')({MAX_LEVEL:100},['or','minerai'],rewards,{ShadowreachRuneEconomyGO129:runes});
const make=()=>({level:20,exp:123,statPoints:12,stats:{sante:10,degats:20,critred:5},recordFloor:100,floor:100,ascension:0,bossClears:{},gems:50,accels:{a30:1},raids:{or:{keys:5},minerai:{keys:1}},inventory:[{id:'x'}],pets:[{id:'y'}],skills:{a:{level:4}}});
const cap=()=>6;
test('all milestones require a cleared boss or a surpassed floor, never XP',()=>{
 for(const [stage,floor] of [100,300,600].entries()){
  const s={...make(),ascension:stage,floor,recordFloor:floor};
  assert.equal(api.plan(s).ready,false);assert.equal(api.plan({...s,bossClears:{[floor]:true}}).ready,true);assert.equal(api.plan({...s,recordFloor:floor+1}).ready,true);assert.equal(api.plan(s).trialFloor,floor+20);
 }
 assert.equal(api.plan({...make(),ascension:3}),null);
});
test('victory settlement preserves the build and pays existing rewards at most once per stage',()=>{
 const s=make();s.bossClears['100']=true;
 const keep=()=>JSON.stringify([s.level,s.exp,s.statPoints,s.stats,s.inventory,s.pets,s.skills,s.recordFloor]);
 const before=keep(),snapshot=JSON.stringify(s);
 assert.equal(api.apply(s,0,false,cap),false);assert.equal(JSON.stringify(s),snapshot);
 assert.equal(api.apply(s,1,true,cap),false);
 assert.equal(api.apply(s,0,true,cap),true);
 assert.equal(s.ascension,1);assert.equal(s.gems,150);assert.equal(s.accels.a30,0);assert.equal(s.runesGO129.MYTHIQUE,3);assert.equal(runes.value(s.runesGO129),90);assert.equal(s.raids.or.keys,6);assert.equal(s.raids.minerai.keys,3);assert.equal(keep(),before);
 assert.equal(api.apply(s,0,true,cap),false);assert.equal(api.apply(s,1,true,cap),false);assert.equal(s.gems,150);assert.equal(runes.value(s.runesGO129),90);
});
test('legacy entitlement works once and historical points remain unchanged',()=>{
 const s={...make(),recordFloor:10,floor:10,level:100};
 assert.equal(api.plan(s).legacy,true);assert.equal(api.plan(s).trialFloor,30);
 assert.equal(api.apply(s,0,true,cap),true);assert.equal(api.plan(s).ready,false);
 assert.equal(api.bonus(s),235);assert.equal(api.bonus({stats:{},statPoints:0}),0);
});

test('GO148 all three ascensions grant 100, 200, 300 rubies once, without reducing an existing balance',()=>{
 assert.deepEqual(rewards,[100,200,300]);
 const s={...make(),gems:700,recordFloor:601,floor:601,bossClears:{100:true,300:true,600:true}};
 for(const [stage,amount] of rewards.entries()){
  const before=s.gems;
  assert.equal(api.apply(s,stage,true,cap),true);
  assert.equal(s.gems,before+amount);
  assert.equal(api.apply(s,stage,true,cap),false);
  assert.equal(s.gems,before+amount);
 }
 assert.equal(s.gems,1300);
});
