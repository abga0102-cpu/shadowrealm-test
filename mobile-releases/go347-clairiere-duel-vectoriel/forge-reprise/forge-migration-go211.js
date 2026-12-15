/* GO211 — fail-closed migration protocol. No browser storage access until called.
 * The caller must hold exclusive ownership of the save (e.g. a Web Lock).
 * This module does not acquire a lock, and is not activated on live profiles.
 */
(function(root,factory){
 const api=factory(typeof module==="object"&&module.exports?require("./forge-flow-go208.js"):root.ShadowreachForgeFlow);
 if(typeof module==="object"&&module.exports)module.exports=api;else root.ShadowreachForgeMigration=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(flow){
 "use strict";
 const fail=(reason,blockWrites=false)=>({ok:false,reason,blockWrites});
 const obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
 function prepare(raw){
  if(typeof raw!=="string"||!raw.length)return fail("missing-source");
  let old;try{old=JSON.parse(raw);}catch(_){return fail("invalid-json");}
  if(!obj(old)||!Array.isArray(old.inventory)||!obj(old.equipped)||!obj(old.forge)||
    !Number.isFinite(old.gold)||old.gold<0||
    ![old.level,old.floor,old.recordFloor].some(v=>typeof v==="number"&&Number.isFinite(v)&&v>=1))return fail("invalid-profile");
  if(old.poussiere!==undefined&&(!Number.isFinite(old.poussiere)||old.poussiere<0))return fail("invalid-retired-currency");
  let r;try{r=flow.migrateLegacy(old);}catch(_){return fail("migration-failed");}
  if(!r.ok)return fail(r.reason);
  const untouched=Object.keys(old).filter(k=>!["inventory","poussiere","forgeFlowGO208"].includes(k));
  if(untouched.some(k=>JSON.stringify(old[k])!==JSON.stringify(r.state[k])))return fail("progression-changed");
  return {ok:true,raw,state:r.state,changed:r.changed,removedItems:r.removedItems,removedDust:r.removedDust};
 }
 function commit(storage,mainKey,backupKey,expectedRaw,exclusive){
  if(exclusive!==true)return fail("exclusive-lock-required");
  if(typeof mainKey!=="string"||!mainKey||typeof backupKey!=="string"||!backupKey||mainKey===backupKey)return fail("invalid-keys");
  const plan=prepare(expectedRaw);if(!plan.ok)return plan;
  try{
   if(storage.getItem(mainKey)!==expectedRaw)return fail("save-conflict");
   if(!plan.changed)return {...plan,alreadyMigrated:true};
   const prior=storage.getItem(backupKey);
   if(prior!==null&&prior!==expectedRaw)return fail("backup-conflict");
   if(prior===null)storage.setItem(backupKey,expectedRaw);
   if(storage.getItem(backupKey)!==expectedRaw)return fail("backup-unverified",true);
   if(storage.getItem(mainKey)!==expectedRaw)return fail("save-conflict");
  }catch(_){return fail("backup-or-read-failed",true);}
  const result=flow.commitVerified(storage,mainKey,expectedRaw,plan.state);
  if(!result.ok)return {...result,backupKey};
  return {...plan,backupKey,verified:true};
 }
 return Object.freeze({prepare,commit});
});
