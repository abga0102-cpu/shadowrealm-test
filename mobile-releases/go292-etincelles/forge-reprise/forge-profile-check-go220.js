/* GO220: read-only profile compatibility preflight. Never writes or logs a profile. */
(function(root,factory){
 const node=typeof module==="object"&&module.exports;
 const api=factory(node?require("./forge-migration-go211.js"):root.ShadowreachForgeMigration);
 if(node)module.exports=api;else root.ShadowreachForgeProfileCheck=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(migration){
 "use strict";
 const REQUIRED=Object.freeze(["version","playerName","level","exp","statPoints","stats","gold","gems","minerai","poussiere","eclat","essence","apples","floor","step","recordFloor","checkpoint","bossClears","megaBossClears","equipped","inventory","forge","skills","skillSlots","skillMastery","pets","eggs","eggSlots","eggSlotGemBought","eggSlotModelV2","activePetId","petMastery","stars","raids","pe","universalKeys","adKeysToday","lastKeyReset","bossRewardsClaimed","megaFloorRewardsClaimed","sanctuary","tree","raidKeyAlloc","rebirth","warScore","ascension","ascensionAvailable","accels","lastSeen","harvest","economyDebt","economyRebaseV2","economyRebaseV3","economyRebaseV4","eventDay","eventClaims","eventProgress","power","autoSkills","firstSeen","simulatedMs","tutorial","recommendationDismissed","raidKeyLossCompensationV1"]);
 function prepare(raw,required=REQUIRED){
  const plan=migration.prepare(raw);if(!plan.ok)return plan;
  const state=plan.state;
  if(state.migrations?.campaign800V322!==true)return {ok:false,reason:"campaign-800-version-unconfirmed"};
  for(const key of required)if(!Object.hasOwn(state,key))return {ok:false,reason:"missing-field:"+key};
  for(const key of ["floor","recordFloor","checkpoint"]){if(!Number.isInteger(state[key])||state[key]<1||state[key]>800)return {ok:false,reason:"invalid-campaign-field:"+key};}
  if(state.pendingBossFloor!==undefined&&(!Number.isInteger(state.pendingBossFloor)||state.pendingBossFloor<0||state.pendingBossFloor>800))return {ok:false,reason:"invalid-pending-boss"};
  return plan;
 }
 return Object.freeze({REQUIRED,prepare});
});
