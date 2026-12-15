/* Rune completion economy proposal. Pure/local prototype; no live currency
   migration, clan scoring or timer hooks until the complete reward audit. */
(function(root,factory){
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.ShadowreachRuneEconomyGO129=api;
})(typeof globalThis!=='undefined'?globalThis:this,function(){
 'use strict';
 const RUNES=Object.freeze([
  {id:'COMMUN',label:'Commune',value:1},{id:'RARE',label:'Rare',value:5},
  {id:'EPIQUE',label:'Épique',value:15},{id:'MYTHIQUE',label:'Mythique',value:30},
  {id:'LEGENDAIRE',label:'Légendaire',value:60}
 ].map(Object.freeze));
 const LEGACY=Object.freeze({a1:{COMMUN:1},a5:{RARE:1},a10:{RARE:2},a15:{EPIQUE:1},a20:{EPIQUE:1,RARE:1},a30:{MYTHIQUE:1},a60:{LEGENDAIRE:1}});
 const WAR_ACTION=Object.freeze({forge:'forge_gold',tree:'tree_research',egg:'familiar_hatch'});
 const count=v=>Number.isSafeInteger(v)&&v>=0?v:0;
 const empty=()=>Object.fromEntries(RUNES.map(r=>[r.id,0]));
 function value(stock){
  let total=0;
  for(const r of RUNES){total+=count(stock&&stock[r.id])*r.value;if(!Number.isSafeInteger(total))throw new RangeError('Rune stock overflow');}
  return total;
 }
 function convertLegacy(stock){
  const next=empty(),unmapped=[];
  for(const [key,n] of Object.entries(stock||{})){
   if(!Number.isSafeInteger(n)||n<0)throw new RangeError('Invalid legacy stock');
   if(!Object.prototype.hasOwnProperty.call(LEGACY,key)){if(n>0)unmapped.push(key);continue;}
   for(const [id,q] of Object.entries(LEGACY[key])){
    next[id]+=n*q;if(!Number.isSafeInteger(next[id]))throw new RangeError('Rune stock overflow');
   }
  }
  if(unmapped.length)throw new Error('Unmapped accelerators: '+unmapped.join(', '));
  value(next);return next;
 }
 // All denominations divide the next one. Descending bounded selection
 // finds an exact payment if one exists for a fixed target value.
 // Search at most 60 target values for the minimum affordable overpayment.
 // Legacy keys remain an award inbox for any old authority still writing
 // them. Drain only after full validation; never silently erase bad stock.
 function reconcile(state){
  const legacy=convertLegacy(state.accels||{}),stock=state.runesGO129||{},next=empty();
  for(const key of Object.keys(stock))if(!RUNES.some(r=>r.id===key)||!Number.isSafeInteger(stock[key])||stock[key]<0)throw new Error('Invalid rune stock');
  for(const r of RUNES)next[r.id]=count(stock[r.id])+legacy[r.id];
  value(next);
  if(Object.values(next).some(n=>!Number.isSafeInteger(n)))throw new RangeError('Rune stock overflow');
  return {...state,runesGO129:next,accels:Object.fromEntries(Object.keys(LEGACY).map(k=>[k,0]))};
 }
 function grant(state,key,qty){
  if(!Object.prototype.hasOwnProperty.call(LEGACY,key)||!Number.isSafeInteger(qty)||qty<0)throw new Error('Invalid rune award');
  const next=reconcile(state),credit=convertLegacy({[key]:qty});
  for(const r of RUNES)next.runesGO129[r.id]+=credit[r.id];
  value(next.runesGO129);
  if(Object.values(next.runesGO129).some(n=>!Number.isSafeInteger(n)))throw new RangeError('Rune stock overflow');
  return next;
 }
 function rewardLabel(key,qty){
  const stock=convertLegacy({[key]:qty});
  return RUNES.filter(r=>stock[r.id]).map(r=>stock[r.id]+' rune(s) '+r.label.toLowerCase()+'(s)').join(' + ');
 }

 function bestPayment(stock,required){
  if(!Number.isSafeInteger(required)||required<1)return null;
  let total;try{total=value(stock);}catch(_){return null;}
  if(total<required)return null;
  for(let target=required;target<=Math.min(total,required+59);target++){
   let left=target;const payment=empty();
   for(const r of [...RUNES].reverse()){
    const n=Math.min(count(stock&&stock[r.id]),Math.floor(left/r.value));
    payment[r.id]=n;left-=n*r.value;
   }
   if(left===0)return {payment,spent:target,excess:target-required,quantity:Object.values(payment).reduce((a,b)=>a+b,0)};
  }
  return null;
 }
 function timer(state,target){
  if(!state||!target)return null;
  if(target.type==='forge'&&state.forge)return {owner:state.forge,key:'upgradeEnd',action:WAR_ACTION.forge};
  if(target.type==='tree'&&state.tree&&state.tree.active)return {owner:state.tree,key:'activeEnd',action:WAR_ACTION.tree};
  if(target.type==='egg'&&typeof target.id==='string'&&Array.isArray(state.eggs)){
   const matches=state.eggs.filter(e=>e&&e.id===target.id);
   if(matches.length===1)return {owner:matches[0],key:'hatchEnd',action:WAR_ACTION.egg};
  }
  return null;
 }
 function quote(state,target,now){
  const t=timer(state,target);
  if(!t||!Number.isSafeInteger(now)||now<1)return null;
  const end=t.owner[t.key];
  if(!Number.isSafeInteger(end)||end<=now)return null;
  const efficiency=Number.isFinite(state.runeEfficiencyGO130)?Math.max(1,state.runeEfficiencyGO130):1;
  const required=Math.ceil((end-now)/60000/efficiency);
  const choices=RUNES.map(r=>{
   const quantity=Math.ceil(required/r.value),spent=quantity*r.value;
   return {id:r.id,quantity,spent,excess:spent-required,affordable:count(state.runesGO129&&state.runesGO129[r.id])>=quantity};
  });
  return {end,required,choices,best:bestPayment(state.runesGO129,required)};
 }
 // An explicitly selected payment can contain multiple rarities. An extra
 // unnecessary rune is rejected; unavoidable rounding is not scoreable.
 // Return a new state: callers must persist/settle atomically in the future.
 function complete(state,target,expectedEnd,payment,now){
  const q=quote(state,target,now);
  if(!q||q.end!==expectedEnd||!payment||typeof payment!=='object'||Array.isArray(payment))return null;
  const stock=state.runesGO129||{},nextStock=empty(),used=empty();
  for(const key of Object.keys(payment))if(!RUNES.some(r=>r.id===key)||!Number.isSafeInteger(payment[key])||payment[key]<0)return null;
  for(const r of RUNES){
   used[r.id]=count(payment[r.id]);const n=count(stock[r.id]);
   if(used[r.id]>n)return null;nextStock[r.id]=n-used[r.id];
  }
  let spent;try{spent=value(used);}catch(_){return null;}
  if(spent<q.required||RUNES.some(r=>used[r.id]>0&&spent-r.value>=q.required))return null;
  const next={...state,runesGO129:nextStock};
  if(target.type==='forge')next.forge={...state.forge,upgradeEnd:now};
  else if(target.type==='tree')next.tree={...state.tree,activeEnd:now};
  else next.eggs=state.eggs.map(e=>e.id===target.id?{...e,hatchEnd:now}:e);
  return {state:next,spent,required:q.required,excess:spent-q.required,
   event:{action:WAR_ACTION[target.type],runeValue:spent,eligibleValue:q.required}};
 }
 // Proposal only: server day and validated settlement required. The actual
 // existing clan rules determine whether that underlying action is eligible.
 function previewWarPoints(event,day,rules,pointsPerUnit=1){
  if(!event||!rules||typeof rules.canContribute!=='function'||!Object.values(WAR_ACTION).includes(event.action)||!rules.canContribute(day,event.action))return 0;
  if(!Number.isSafeInteger(event.runeValue)||!Number.isSafeInteger(event.eligibleValue)||event.eligibleValue<1||event.runeValue<event.eligibleValue||!Number.isSafeInteger(pointsPerUnit)||pointsPerUnit<1)return 0;
  const score=event.eligibleValue*pointsPerUnit;
  return Number.isSafeInteger(score)?score:0;
 }
 return Object.freeze({RUNES,convertLegacy,value,bestPayment,quote,complete,previewWarPoints,reconcile,grant,rewardLabel});
});
