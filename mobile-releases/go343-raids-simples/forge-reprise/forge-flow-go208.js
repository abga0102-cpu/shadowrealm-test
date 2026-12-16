/* GO208: isolated, deterministic forge transaction core. Not loaded by the game until integration.
 * Keep the legacy inventory array empty for save/import compatibility; pending decisions are separate.
 * No currency multiplier, Dust, upgrades, or legacy sale credit enters these rules.
 */
(function(root,factory){
 const api=factory();
 if(typeof module==="object"&&module.exports)module.exports=api;
 else root.ShadowreachForgeFlow=api;
})(typeof globalThis!=="undefined"?globalThis:this,function(){
 "use strict";
 const VERSION=1;
 const SLOT_LIST=Object.freeze(["arme","casque","armure","gants","bottes","collier","anneau","ceinture"]);
 const PRICE=Object.freeze({COMMUN:5,PEU_COMMUN:8,RARE:12,EPIQUE:20,HEROIQUE:30,MYTHIQUE:45,ARTEFACT:65,LEGENDAIRE:90,INFERNAL:125,IMMORTEL:175,DIVIN:250});
 const clone=value=>JSON.parse(JSON.stringify(value));
 const record=value=>!!value&&typeof value==="object"&&!Array.isArray(value);
 const nonnegative=value=>Number.isSafeInteger(value)&&value>=0;
 function rarityKey(raw){
  if(typeof raw!=="string")return "";
  const key=raw.trim().normalize("NFD").replace(/[\u0300-\u036f]/g,"").toUpperCase().replace(/[^A-Z0-9]+/g,"_").replace(/^_+|_+$/g,"");
  return key==="ANCESTRAL"?"INFERNAL":key;
 }
 function salePrice(item){
  const key=rarityKey(item&&item.rarity);
  return Object.hasOwn(PRICE,key)?PRICE[key]:null;
 }
 function validItem(item,slot){
  return record(item)&&typeof item.id==="string"&&item.id.length>0&&SLOT_LIST.includes(item.slot)&&(!slot||item.slot===slot)&&salePrice(item)!==null;
 }
 function inspect(state,requireFlow){
  if(!record(state)||!Array.isArray(state.inventory)||!record(state.equipped)||!Number.isFinite(state.gold)||state.gold<0)return "invalid-state";
  const seen=new Set();
  for(const [slot,item] of Object.entries(state.equipped)){
   if(!SLOT_LIST.includes(slot))return "unknown-slot";
   if(item==null)continue;
   if(!validItem(item,slot)||seen.has(item.id))return "invalid-equipped";
   seen.add(item.id);
  }
  if(!requireFlow)return null;
  if(state.inventory.length||state.poussiere!==0)return "legacy-resource-present";
  const flow=state.forgeFlowGO208;
  if(!record(flow)||flow.version!==VERSION||!Array.isArray(flow.pending)||!nonnegative(flow.sequence))return "invalid-flow";
  for(const item of flow.pending){
   if(!validItem(item)||seen.has(item.id))return "duplicate-or-invalid-drop";
   seen.add(item.id);
  }
  return null;
 }
 function reject(reason){return {ok:false,reason};}
 function accept(state,detail={}){return {ok:true,state,...detail};}
 function migrateLegacy(state){
  const issue=inspect(state,false);if(issue)return reject(issue);
  if(state.forgeFlowGO208!==undefined){
   const current=inspect(state,true);return current?reject(current):accept(clone(state),{changed:false,removedItems:0,removedDust:0});
  }
  const next=clone(state),removedItems=next.inventory.length,removedDust=Number.isFinite(next.poussiere)?Math.max(0,next.poussiere):0;
  next.inventory=[];
  next.poussiere=0;
  next.forgeFlowGO208={version:VERSION,sequence:0,pending:[]};
  const err=inspect(next,true);
  return err?reject(err):accept(next,{changed:true,removedItems,removedDust});
 }
 function addGold(state,amount){
  if(!nonnegative(amount))return false;
  const sum=state.gold+amount;
  if(!Number.isFinite(sum)||sum>Number.MAX_SAFE_INTEGER||sum-state.gold!==amount)return false;
  state.gold=sum;return true;
 }
 function stageDrops(state,drops,keep=()=>true,options={}){
  const issue=inspect(state,true);if(issue)return reject(issue);
  const append=options?.append===true;
  const hadPending=state.forgeFlowGO208.pending.length>0;
  if(hadPending&&!append)return reject("decision-pending");
  if(!Array.isArray(drops)||!drops.length||typeof keep!=="function")return reject("invalid-drops");
  const next=clone(state),ids=new Set(Object.values(next.equipped).filter(Boolean).map(it=>it.id));
  for(const item of next.forgeFlowGO208.pending)ids.add(item.id);
  let sold=0,credited=0;
  try{
   for(const drop of drops){
    if(!validItem(drop)||ids.has(drop.id))return reject("duplicate-or-invalid-drop");
    ids.add(drop.id);
    // Filter receives a clone, not the live drop or the candidate state.
    if(keep(clone(drop)))next.forgeFlowGO208.pending.push(clone(drop));
    else{sold++;credited+=salePrice(drop);if(!nonnegative(credited))return reject("gold-overflow");}
   }
  }catch(_){return reject("invalid-filter");}
  if(append&&Number.isInteger(options.cap)&&next.forgeFlowGO208.pending.length>options.cap)return reject("tray-full");
  if(!addGold(next,credited))return reject("gold-overflow");
  // Appending behind the head never invalidates an already rendered decision.
  if(!append||!hadPending){
   if(!nonnegative(next.forgeFlowGO208.sequence+1))return reject("sequence-overflow");
   next.forgeFlowGO208.sequence++;
  }
  return accept(next,{sold,credited,pending:next.forgeFlowGO208.pending.length});
 }
 function resolveDrop(state,id,action,sequence){
  const issue=inspect(state,true);if(issue)return reject(issue);
  const flow=state.forgeFlowGO208,head=flow.pending[0];
  if(!head||head.id!==id||sequence!==flow.sequence)return reject("stale-decision");
  if(action!=="equip"&&action!=="sell")return reject("invalid-action");
  const next=clone(state),item=next.forgeFlowGO208.pending.shift();
  // Equipping swaps the two pieces. Only an explicit sale disposes of a piece.
  const replaced=action==="equip"?next.equipped[item.slot]||null:null;
  const sold=action==="sell"?item:null;
  const credited=sold?salePrice(sold):0;
  if(!addGold(next,credited))return reject("gold-overflow");
  if(action==="equip"){
   next.equipped[item.slot]=item;
   if(replaced)next.forgeFlowGO208.pending.unshift(replaced);
  }
  if(!nonnegative(next.forgeFlowGO208.sequence+1))return reject("sequence-overflow");
  next.forgeFlowGO208.sequence++;
  return accept(next,{credited,soldId:sold?sold.id:null,equippedId:action==="equip"?item.id:null,swappedId:replaced?replaced.id:null,pending:next.forgeFlowGO208.pending.length});
 }
 // A caller must stop further writes on uncertain storage; never retry a decision blindly.
 // expectedRaw comes from the same save key immediately before the caller prepares a candidate.
 function commitVerified(storage,key,expectedRaw,state){
  const issue=inspect(state,true);if(issue)return reject(issue);
  let serialized;
  try{serialized=JSON.stringify(state);if(storage.getItem(key)!==expectedRaw)return reject("save-conflict");}
  catch(_){return reject("save-read-failed");}
  try{
   storage.setItem(key,serialized);
   if(storage.getItem(key)!==serialized)return {ok:false,reason:"save-unverified",blockWrites:true};
   return {ok:true,raw:serialized};
  }catch(_){return {ok:false,reason:"save-unverified",blockWrites:true};}
 }
 return Object.freeze({VERSION,PRICE,SLOT_LIST,salePrice,inspect,migrateLegacy,stageDrops,resolveDrop,commitVerified});
});
