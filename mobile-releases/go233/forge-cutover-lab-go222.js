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
 return Object.freeze({KEY,BACKUP,stage,open});
});
