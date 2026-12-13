/* GO215: dedicated laboratory persistence only. Never accesses the player key. */
(function(root,factory){
 const node=typeof module==="object"&&module.exports;
 const api=factory(node?require("./forge-session-go214.js"):root.ShadowreachForgeSession,node?require("./forge-migration-go211.js"):root.ShadowreachForgeMigration);
 if(node)module.exports=api;else root.ShadowreachForgeLabPersistence=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(sessions,migration){
 "use strict";
 const KEY="shadowreach.forge-laboratory.go215.save.v1";
 const SOURCE_KEY=KEY+".legacy-source.v1";
 async function open(locks,storage){
  const owner=await sessions.openLocked(locks,storage,KEY);
  if(!owner.ok)return owner;
  const read=owner.session.readVerified();
  if(!read.ok){await owner.close();return {ok:false,reason:read.reason};}
  let state=null;
  if(read.raw!==null){
   const plan=migration.prepare(read.raw);
   if(!plan.ok||plan.changed){await owner.close();return {ok:false,reason:"invalid-lab-checkpoint"};}
   state=plan.state;
  }
  // One immutable original per rehearsal. Do not silently overwrite it.
  function archiveSource(raw){
   const plan=migration.prepare(raw);if(!plan.ok)return plan;
   if(owner.session.blocked)return {ok:false,reason:"session-blocked"};
   const checked=owner.session.readVerified();if(!checked.ok)return checked;
   try{
    const previous=storage.getItem(SOURCE_KEY);
    if(previous!==null&&previous!==raw)return {ok:false,reason:"source-backup-conflict"};
    if(previous===null)storage.setItem(SOURCE_KEY,raw);
    if(storage.getItem(SOURCE_KEY)!==raw)return {ok:false,reason:"source-backup-unverified"};
    return {ok:true};
   }catch(_){return {ok:false,reason:"source-backup-failed"};}
  }
  return {ok:true,session:owner.session,state,archiveSource,close:owner.close};
 }
 return Object.freeze({KEY,SOURCE_KEY,open});
});
