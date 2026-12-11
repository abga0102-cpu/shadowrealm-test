const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8');
const code=src.slice(src.indexOf('const HERO_FEATURE_FLOORS_GO120'),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function('RULES',code+'\nreturn {floor:heroCampaignFloorGO120,unlocked:heroFeatureUnlockedGO120,ascension:legacyHeroAscensionReadyGO120,defs:HERO_FEATURE_FLOORS_GO120};')({MAX_LEVEL:100});
test('fresh saves advance via campaign, not character level, and former access stays grandfathered',()=>{
 for(const [feature,n] of Object.entries(api.defs)){
  const s={level:1,floor:1,recordFloor:n-1};assert.equal(api.unlocked(s,feature),false);
  assert.equal(api.unlocked({...s,recordFloor:n},feature),true);assert.equal(api.unlocked({...s,level:n},feature),true);
 }
 assert.equal(api.unlocked({skills:{hit:{level:1}}},'skills'),true);
 assert.equal(api.unlocked({megaBossClears:{10:true}},'mega'),true);
 assert.equal(api.unlocked({onboardingV317:{raidUnlocked:true}},'raid'),true);
 assert.equal(api.unlocked({level:100},'invalid'),false);
});
test('legacy ascension stays single-use and new eligibility is not invented',()=>{
 assert.equal(api.ascension({level:100,ascension:0}),true);
 assert.equal(api.ascension({level:100,ascension:1,legacyHeroAscensionUsedGO120:true}),false);
 assert.equal(api.ascension({level:1,recordFloor:800,ascension:0}),false);
 assert.equal(api.ascension({level:100,ascension:3}),false);
});
