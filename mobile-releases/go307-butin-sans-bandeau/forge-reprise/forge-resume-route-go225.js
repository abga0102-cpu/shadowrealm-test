/* GO225 candidate: explicit local preference, never a migration by itself. */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports){module.exports=api;return;}
 root.ShadowreachForgeRouteGO225=api;
 // Classic entry only: the laboratory has already scoped its own storage.
 if(root.__srClassicEntryGO225!==true)return;
 try{
  const native=root.localStorage;
  if(!api.preferred(native))return;
  root.__srResumeCopyGO225=true;
  const scope=root.ShadowreachForgeScopeFactoryGO225.create(native);
  Object.defineProperty(root,"localStorage",{configurable:false,get:()=>scope.ancillary});
  if(root.localStorage!==scope.ancillary)throw Error("scope-unavailable");
  root.location.replace(new URL("./forge-lab.html?labCutover=1",root.location.href).href);
 }catch(e){if(root.__srResumeCopyGO225)root.__srRouteErrorGO225=String(e.message||e);}
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const KEY="shadowreach.forge-laboratory.go225.resume.v1";
 function preferred(storage){return storage.getItem(KEY)==="1";}
 function setPreferred(storage,enabled){
  try{if(enabled)storage.setItem(KEY,"1");else storage.removeItem(KEY);return preferred(storage)===enabled;}catch(_){return false;}
 }
 return Object.freeze({KEY,preferred,setPreferred});
});
