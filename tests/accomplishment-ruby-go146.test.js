const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','accomplishments-claim-v140.js'),'utf8');
const code=src.slice(src.indexOf('var LEVEL_STEPS'),src.indexOf('window.__srClaimPremiumAccomplishmentV140')).replace('syncFusionHistoryV546();','');
for(const useUpdate of [true,false])test('one ruby per free accomplishment, no retroactive or duplicate payment ('+useUpdate+')',()=>{
 const s={gems:700,forge:{level:50},level:100,sanctuary:{mergeCrafts:17500},accomplishments:{raidWins:150,premiumPassOwned:true,claimed:{forge10:true}},bossClears:Object.fromEntries([45,100,145,200,300,400,500,600,700,800].map(n=>[n,true]))};
 const api=new Function('S','update','setTimeout','window','CustomEvent','renderLevelAccomplishments',code+'\nreturn {claim,claimPremium,REWARDS};')(s,useUpdate?fn=>fn(s):undefined,()=>{},{dispatchEvent(){}},function(){},()=>{});
 for(const id of Object.keys(api.REWARDS)){
  const before=s.gems;
  if(id==='forge10'){assert.equal(api.claim(id,''),false);assert.equal(s.gems,before);continue;}
  assert.equal(api.claim(id,''),true);assert.equal(s.gems,before+1);assert.equal(s.accomplishments.claimed[id],true);
  assert.equal(api.claim(id,''),false);assert.equal(s.gems,before+1);
 }
 const prev=s.gems;assert.equal(api.claimPremium('fusion17500'),true);assert.equal(s.gems,prev+5);assert.equal(api.claimPremium('fusion17500'),false);
 s.forge.level=1;delete s.accomplishments.claimed.forge15;const balance=s.gems;assert.equal(api.claim('forge15',''),false);assert.equal(s.gems,balance);
});