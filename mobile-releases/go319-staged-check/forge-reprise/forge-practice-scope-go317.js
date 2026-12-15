/* GO317: separate browser-local rehearsal. No migration or original-profile reads. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports){module.exports=api;return;}
 if(!root.__srPracticeRequested317)return;
 try{
  const local=api.scope(root.localStorage,api.PREFIX+"local.");
  const session=api.scope(root.sessionStorage,api.PREFIX+"session.");
  Object.defineProperties(root,{
   localStorage:{get:()=>local,configurable:false},sessionStorage:{get:()=>session,configurable:false}
  });
  if(root.localStorage!==local||root.sessionStorage!==session)throw Error("isolation");
  root.ShadowreachPractice317=api;
 }catch(_){root.__srPracticeUnavailable317=true;}
})(typeof globalThis==="undefined"?this:globalThis,function(){
 "use strict";
 const PREFIX="shadowreach.practice.go317.";
 const KEY="profile.v1";
 function scope(native,prefix){
  const keyOf=k=>prefix+String(k);
  const own=()=>{const out=[];for(let i=0;i<native.length;i++){const k=native.key(i);if(k!==null&&k.startsWith(prefix))out.push(k.slice(prefix.length));}return out;};
  return Object.freeze({get length(){return own().length;},key:i=>own()[i]??null,
   getItem:k=>native.getItem(keyOf(k)),setItem:(k,v)=>native.setItem(keyOf(k),String(v)),
   removeItem:k=>native.removeItem(keyOf(k)),clear:()=>{for(const k of own())native.removeItem(keyOf(k));}});
 }
 const valid=s=>s&&typeof s==="object"&&!Array.isArray(s)&&s.shadowreachPractice317===true;
 function writeExport(state){if(!valid(state))throw Error("not-practice");return JSON.stringify({format:"shadowreach.practice.v1",profile:state},null,2);}
 function readExport(raw){if(typeof raw!=="string"||raw.length>4000000)throw Error("invalid-file");const e=JSON.parse(raw);if(e?.format!=="shadowreach.practice.v1"||!valid(e.profile))throw Error("not-practice");return JSON.stringify(e.profile);}
 return Object.freeze({PREFIX,KEY,scope,valid,writeExport,readExport});
});
