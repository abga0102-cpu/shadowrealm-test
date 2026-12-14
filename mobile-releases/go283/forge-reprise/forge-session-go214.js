/* GO214: verified checkpoints; laboratory uses memory only.
 * Live use requires a real exclusive browser lock and retirement of legacy writers.
 */
(function(root,factory){
 const api=factory(typeof module==="object"&&module.exports?require("./forge-flow-go208.js"):root.ShadowreachForgeFlow);
 if(typeof module==="object"&&module.exports)module.exports=api;else root.ShadowreachForgeSession=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(flow){
 "use strict";
 function memoryStorage(){const data=new Map();return {getItem:k=>data.has(k)?data.get(k):null,setItem:(k,v)=>data.set(k,String(v))};}
 function create(storage,key,expectedRaw){
  let expected=expectedRaw,blocked=false,closed=false;
  return Object.freeze({
   checkpoint(state){
    if(closed||blocked)return {ok:false,reason:closed?"session-closed":"session-blocked",blockWrites:true};
    const r=flow.commitVerified(storage,key,expected,state);
    if(!r.ok){blocked=true;return {...r,blockWrites:true};}
    expected=r.raw;return r;
   },
   readVerified(){
    if(closed||blocked)return {ok:false,reason:"session-unavailable"};
    try{if(storage.getItem(key)!==expected){blocked=true;return {ok:false,reason:"save-conflict",blockWrites:true};}
      return {ok:true,raw:expected,state:expected===null?null:JSON.parse(expected)};
    }catch(_){blocked=true;return {ok:false,reason:"save-read-failed",blockWrites:true};}
   },
   close(){closed=true;},
   get blocked(){return blocked||closed;}
  });
 }
 // Web Locks API, no unsafe fallback. Close resolves after lock release.
 function openLocked(locks,storage,key){
  if(!locks||typeof locks.request!=="function")return Promise.resolve({ok:false,reason:"locks-unavailable"});
  return new Promise(resolve=>{
   let release,settled=false,session,requestDone;
   const finish=v=>{if(!settled){settled=true;resolve(v);}};
   try{
    requestDone=Promise.resolve(locks.request("shadowreach.save.owner:"+key,{mode:"exclusive",ifAvailable:true},async lock=>{
     if(!lock){finish({ok:false,reason:"save-in-use"});return;}
     try{session=create(storage,key,storage.getItem(key));}catch(_){finish({ok:false,reason:"save-read-failed"});return;}
     const hold=new Promise(r=>{release=r;});
     finish({ok:true,session,close(){session.close();release();return requestDone;}});
     await hold;
    })).catch(()=>{if(session)session.close();finish({ok:false,reason:"lock-failed"});});
   }catch(_){finish({ok:false,reason:"lock-failed"});}
  });
 }
 return Object.freeze({memoryStorage,create,openLocked});
});
