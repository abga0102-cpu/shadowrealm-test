/* GO222: isolated rehearsal of the exact-source cutover. No live save key. */
(function(root,factory){
 const node=typeof module==="object"&&module.exports;
 const api=factory(node?require("./forge-session-go214.js"):root.ShadowreachForgeSession,node?require("./forge-profile-check-go220.js"):root.ShadowreachForgeProfileCheck,node?require("./forge-cutover-go221.js"):root.ShadowreachForgeCutover);
 if(node)module.exports=api;else root.ShadowreachForgeCutoverLab=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(sessions,profiles,cutover){
 "use strict";
 const KEY="shadowreach.forge-laboratory.go222.cutover.v1",BACKUP=KEY+".original";
 async function stage(locks,storage,raw,required){
  const plan=profiles.prepare(raw,required);if(!plan.ok)return plan;if(!plan.changed)return {ok:false,reason:"legacy-source-required"};
  const owner=await sessions.openLocked(locks,storage,KEY);if(!owner.ok)return owner;
  try{
   const read=owner.session.readVerified();if(!read.ok)return read;
   if(read.raw!==null&&read.raw!==raw)return {ok:false,reason:"rehearsal-already-exists"};
   if(storage.getItem(BACKUP)!==null&&storage.getItem(BACKUP)!==raw)return {ok:false,reason:"backup-conflict"};
   if(read.raw===null)storage.setItem(KEY,raw);
   return storage.getItem(KEY)===raw?{ok:true}:{ok:false,reason:"source-unverified"};
  }catch(_){return {ok:false,reason:"source-stage-failed"};}
  finally{await owner.close();}
 }
 function open(locks,storage,approvedSource,required){return cutover.open(locks,storage,KEY,BACKUP,{approvedSource,required});}
 function inspectRestore(copyRaw,originalRaw,required){
  const copy=profiles.prepare(copyRaw,required),original=profiles.prepare(originalRaw,required);
  if(!copy.ok||copy.changed)return {ok:false,reason:"copy-invalid"};
  if(!original.ok||!original.changed)return {ok:false,reason:"original-invalid"};
  const birth=copy.state.firstSeen;
  if(!Number.isSafeInteger(birth)||birth<1||birth!==original.state.firstSeen)return {ok:false,reason:"different-profile"};
  if(!Number.isInteger(copy.state.forge?.level)||copy.state.forge.level<1)return {ok:false,reason:"copy-invalid"};
  return {ok:true,state:copy.state,level:copy.state.forge.level};
 }
 async function restorePair(locks,storage,copyRaw,originalRaw,required){
  const plan=inspectRestore(copyRaw,originalRaw,required);
  if(!plan.ok)return plan;
  const owner=await sessions.openLocked(locks,storage,KEY);if(!owner.ok)return owner;
  try{
   const read=owner.session.readVerified();if(!read.ok)return read;
   if(read.raw!==null)return {ok:false,reason:"save-already-present"};
   const backup=storage.getItem(BACKUP);
   if(backup!==null&&backup!==originalRaw)return {ok:false,reason:"backup-conflict"};
   if(backup===null)storage.setItem(BACKUP,originalRaw);
   if(storage.getItem(BACKUP)!==originalRaw)return {ok:false,reason:"backup-unverified"};
   const saved=owner.session.checkpoint(plan.state);
   return saved.ok&&owner.session.readVerified().ok?{ok:true}:{ok:false,reason:saved.reason||"copy-unverified"};
  }catch(_){return {ok:false,reason:"restore-failed"};}
  finally{await owner.close();}
 }
 return Object.freeze({KEY,BACKUP,stage,open,inspectRestore,restorePair});
});
