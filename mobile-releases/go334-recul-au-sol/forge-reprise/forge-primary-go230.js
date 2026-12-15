/* GO230: deterministic primary stats for newly forged items only.
 * Use the existing V283 base curve and mean quality. The actual worn legacy
 * piece is an ordering anchor; it is never modified. Affixes remain untouched.
 */
(function(root,factory){const api=factory();if(typeof module==="object"&&module.exports)module.exports=api;else root.ShadowreachForgePrimaryGO230=api;})(typeof globalThis!=="undefined"?globalThis:this,function(){
"use strict";
const ORDER=Object.freeze(["COMMUN","PEU_COMMUN","RARE","EPIQUE","HEROIQUE","MYTHIQUE","ARTEFACT","LEGENDAIRE","INFERNAL","IMMORTEL","DIVIN"]);
const QUALITY=Object.freeze({COMMUN:.40,PEU_COMMUN:.425,RARE:.45,EPIQUE:.50,HEROIQUE:.53,MYTHIQUE:.56,ARTEFACT:.62,LEGENDAIRE:.68,INFERNAL:.73,IMMORTEL:.78,DIVIN:.83});
function rarity(r){return r==="ANCESTRAL"?"INFERNAL":r;}
const ATTACK=new Set(["arme","gants","collier","anneau"]);
const HEALTH=new Set(["casque","armure","bottes","ceinture"]);
function field(slot){if(ATTACK.has(slot))return "damage";if(HEALTH.has(slot))return "hp";throw Error("unknown-slot");}
function value(n){if(!Number.isFinite(n)||n<0||n>Number.MAX_SAFE_INTEGER)throw Error("invalid-primary");return Math.floor(n);}
function upper(n){return Math.max(n+1,Math.ceil(n*1.01));}
function lower(n){return Math.min(n-1,Math.floor(n/1.01));}
// Construct a single ordered ladder for all drops of a slot in this batch.
// If a worn legacy item is unusually high or low, only conflicting new tiers
// are adjusted. All ordinary tiers retain the former mean stat values.
function ladder(slot,worn,stats){
 const stat=field(slot),key=stat==="damage"?"d":"h";
 const out=ORDER.map(r=>Math.max(1,value(stats(slot,r,QUALITY[r])[key])));
 for(let i=1;i<out.length;i++)out[i]=Math.max(out[i],out[i-1]+1);
 if(worn){const rank=ORDER.indexOf(rarity(worn.rarity)),anchor=value(Number(worn[stat]));if(rank<0||anchor<1)throw Error("invalid-worn-primary");
  // For a same-rarity new piece, retain the old value if it is higher.
  // Lower tiers must still remain below the actually worn item, even if it
  // is unusually weak. Higher tiers must beat either same-tier possibility.
  out[rank]=Math.max(out[rank],anchor);
  let cap=anchor;
  for(let i=rank-1;i>=0;i--){cap=lower(cap);if(cap<1)throw Error("legacy-primary-too-small");out[i]=Math.min(out[i],cap);cap=out[i];}
  for(let i=rank+1;i<out.length;i++)out[i]=Math.max(out[i],upper(out[i-1]));
 }
 if(out.some((n,i)=>!Number.isSafeInteger(n)||n<1||(i>0&&n<=out[i-1])))throw Error("unordered-primary");
 return out;
}
// New drops only. A campaign setback must not undo the highest level reached.
function campaignLootTier(recordFloor){
 const floor=Math.min(800,Math.max(1,Math.floor(Number(recordFloor)||1)));
 const level=1+Math.floor((floor-1)/3), steps=level-1;
 return {level,percent:100+5*Math.min(20,steps)+Math.max(0,steps-20)*0.7};
}
function apply(drops,equipped,stats,campaignTier){
 const curve=campaignTier?((slot,rare,q)=>{
  const raw=stats(slot,rare,q),m=campaignTier.percent/100;
  return {d:Math.floor(raw.d*m+1e-8),h:Math.floor(raw.h*m+1e-8)};
 }):stats;
 const cache=new Map();
 for(const it of drops){
  const r=rarity(it.rarity),rank=ORDER.indexOf(r);if(rank<0)throw Error("unknown-rarity");
  if(!cache.has(it.slot))cache.set(it.slot,ladder(it.slot,equipped[it.slot]||null,curve));
  const n=cache.get(it.slot)[rank],stat=field(it.slot);
  it.damage=it.baseDamage=stat==="damage"?n:0;
  it.hp=it.baseHp=stat==="hp"?n:0;
  it.statQuality=QUALITY[r];it.power=n;
  // originalPower is retained as a pre-mastery value for compatibility only;
  // fixed gold sales do not depend on either stat.
  it.forgePrimaryGO230=true;
  if(campaignTier)it.forgeLootLevel330=campaignTier.level;
 }
 return drops;
}
return Object.freeze({ORDER,QUALITY,field,ladder,apply,campaignLootTier});
});
