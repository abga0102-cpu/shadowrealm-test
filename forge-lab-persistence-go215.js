/* GO215: dedicated laboratory persistence only. Never accesses the player key. */
(function(root,factory){
 const node=typeof module==="object"&&module.exports;
 const api=factory(node?require("./forge-session-go214.js"):root.ShadowreachForgeSession,node?require("./forge-migration-go211.js"):root.ShadowreachForgeMigration);
 if(node)module.exports=api;else root.ShadowreachForgeLabPersistence=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(sessions,migration){
 "use strict";
 const KEY="shadowreach.forge-laboratory.go215.save.v1";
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
  return {ok:true,session:owner.session,state,close:owner.close};
 }
 return Object.freeze({KEY,open});
});
