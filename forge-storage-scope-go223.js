/* GO223 — scope all ordinary storage accesses in cutover rehearsal.
 * This is a cooperative compatibility boundary, not a browser security sandbox.
 * Only the dedicated checkpoint adapter can use the two cutover keys directly.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports){module.exports=api;return;}
 root.ShadowreachForgeScopeFactoryGO225=api;
 if(new URLSearchParams(location.search).get("labCutover")!=="1")return;
 try{
  const scope=api.create(root.localStorage);
  Object.defineProperty(root,"localStorage",{configurable:false,get:()=>scope.ancillary});
  if(root.localStorage!==scope.ancillary)throw Error("storage-scope-unavailable");
  root.ShadowreachForgeScopeGO223=scope;
 }catch(e){root.__srScopeErrorGO223=String(e.message||e);}
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const KEY="shadowreach.forge-laboratory.go222.cutover.v1",BACKUP=KEY+".original",PREFIX="shadowreach.forge-laboratory.go223.aux.";
 function create(native){
  const keyOf=k=>PREFIX+String(k);
  const keys=()=>{const out=[];for(let i=0;i<native.length;i++){const k=native.key(i);if(k&&k.startsWith(PREFIX))out.push(k.slice(PREFIX.length));}return out;};
  const ancillary=Object.freeze({
   get length(){return keys().length;},
   key(i){return keys()[i]??null;},
   getItem(k){return native.getItem(keyOf(k));},
   setItem(k,v){native.setItem(keyOf(k),String(v));},
   removeItem(k){native.removeItem(keyOf(k));},
   clear(){for(const k of keys())native.removeItem(keyOf(k));}
  });
  const allowed=k=>{if(k!==KEY&&k!==BACKUP)throw Error("checkpoint-key-refused");return k;};
  const checkpointStorage=Object.freeze({getItem:k=>native.getItem(allowed(k)),setItem:(k,v)=>native.setItem(allowed(k),String(v))});
  const routeStorage=Object.freeze({getItem(k){if(k!=="shadowreach.forge-laboratory.go225.resume.v1")throw Error("route-key-refused");return native.getItem(k);},setItem(k,v){if(k!=="shadowreach.forge-laboratory.go225.resume.v1")throw Error("route-key-refused");native.setItem(k,v);},removeItem(k){if(k!=="shadowreach.forge-laboratory.go225.resume.v1")throw Error("route-key-refused");native.removeItem(k);}});
 return Object.freeze({ancillary,checkpointStorage,routeStorage,readOriginal:()=>native.getItem("shadowreach.save.local")});
 }
 return Object.freeze({KEY,BACKUP,PREFIX,create});
});
