/* GO221 — candidate cutover protocol. Not loaded by the current application.
 * A caller must first retire every legacy writer. The lock only coordinates
 * cooperating clients; it cannot stop old builds from writing localStorage.
 */
(function(root,factory){
 const node=typeof module==="object"&&module.exports;
 const api=factory(node?require("./forge-session-go214.js"):root.ShadowreachForgeSession,node?require("./forge-profile-check-go220.js"):root.ShadowreachForgeProfileCheck);
 if(node)module.exports=api;else root.ShadowreachForgeCutover=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(sessions,profiles){
 "use strict";
 const fail=reason=>({ok:false,reason});
 async function open(locks,storage,mainKey,backupKey,options={}){
  if(typeof mainKey!=="string"||!mainKey||typeof backupKey!=="string"||!backupKey||mainKey===backupKey)return fail("invalid-keys");
  const owner=await sessions.openLocked(locks,storage,mainKey);if(!owner.ok)return owner;
  let keep=false;
  try{
   const read=owner.session.readVerified();if(!read.ok)return read;
   if(read.raw===null)return fail("missing-source");
   const plan=profiles.prepare(read.raw,options.required);if(!plan.ok)return fail(plan.reason);
   if(plan.changed){
    // Approval is bound to the exact original bytes; never auto-convert a different save.
    if(options.approvedSource!==read.raw)return fail("migration-approval-required");
    const prior=storage.getItem(backupKey);
    if(prior!==null&&prior!==read.raw)return fail("backup-conflict");
    if(prior===null)storage.setItem(backupKey,read.raw);
    if(storage.getItem(backupKey)!==read.raw)return fail("backup-unverified");
    // checkpoint compares the original again, before writing and verifying.
    const committed=owner.session.checkpoint(plan.state);if(!committed.ok)return committed;
   }else{
    // Do not accept an already migrated save with a missing or invalid rollback source.
    const prior=storage.getItem(backupKey),old=profiles.prepare(prior,options.required);
    if(!old.ok||!old.changed)return fail("original-backup-unavailable");
   }
   keep=true;return {ok:true,state:plan.state,migrated:plan.changed,session:owner.session,close:owner.close};
  }catch(_){return fail("cutover-storage-failed");}
  finally{if(!keep)await owner.close();}
 }
 return Object.freeze({open});
});
