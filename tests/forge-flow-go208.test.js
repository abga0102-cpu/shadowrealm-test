const test=require('node:test'),assert=require('node:assert/strict');
const api=require('../forge-flow-go208.js');
test("fixed prices for all rarities, aliases, and hostile inputs",()=>{
 const values=[5,8,12,20,30,45,65,90,125,175,250];
 Object.keys(api.PRICE).forEach((rarity,i)=>{assert.equal(api.salePrice({rarity,power:1e12,upgradeLevel:500,srForgeRecycleGoldV547:1e9}),values[i]);});
 assert.equal(api.salePrice({rarity:"Épique"}),20);assert.equal(api.salePrice({rarity:"Peu commun"}),8);assert.equal(api.salePrice({rarity:"ANCESTRAL"}),125);
 for(const rarity of ["UNKNOWN","constructor","__proto__",null,17])assert.equal(api.salePrice({rarity}),null);
});
const item=(id,slot="armure",rarity="RARE",extra={})=>({id,slot,rarity,damage:0,hp:245,upgradeLevel:9,affixes:[{key:"crit",value:5}],...extra});
const old=item("old","armure","EPIQUE",{srForgeRecycleGoldV547:99999});
const legacy=()=>({version:4,playerName:"Test",level:80,floor:222,recordFloor:250,gold:1000,minerai:800,poussiere:54321,inventory:[item("stored"),item("stored2","arme","DIVIN")],equipped:{armure:old,arme:null},forge:{level:35,lifetimeCount:1200,autoForge:true,autoBatch:5},pets:[{id:"pet",rarity:"ANCESTRAL"}],skills:{s1:{level:4}},tree:{points:8},gems:299,infusionCatalysts:5});
const migrated=()=>api.migrateLegacy(legacy()).state;
test("migration removes stock and dust without compensation, preserving worn stats and all other progression",()=>{
 const s=legacy(),before=JSON.stringify(s),r=api.migrateLegacy(s);
 assert.equal(r.ok,true);assert.equal(r.changed,true);assert.equal(r.removedItems,2);assert.equal(r.removedDust,54321);
 assert.deepEqual(r.state.inventory,[]);assert.equal(r.state.poussiere,0);assert.equal(r.state.gold,s.gold);
 for(const key of Object.keys(s).filter(k=>k!=="inventory"&&k!=="poussiere"))assert.deepEqual(r.state[key],s[key]);
 assert.equal(JSON.stringify(s),before);
 const twice=api.migrateLegacy(r.state);assert.equal(twice.ok,true);assert.equal(twice.changed,false);assert.deepEqual(twice.state,r.state);
 assert.equal(api.migrateLegacy({...s,equipped:{armure:item("x","arme")}}).ok,false);
 assert.equal(api.migrateLegacy({...r.state,forgeFlowGO208:{version:99}}).ok,false);
});
test("manual and automatic filtered batches use the same fixed sale value, with no stock",()=>{
 const s=migrated(),before=JSON.stringify(s),drops=[item("a","arme","COMMUN"),item("b","armure","DIVIN"),item("c","casque","RARE")];
 const r=api.stageDrops(s,drops,it=>it.rarity!=="COMMUN");
 assert.equal(r.ok,true);assert.equal(r.sold,1);assert.equal(r.credited,5);assert.equal(r.state.gold,1005);assert.equal(r.state.poussiere,0);assert.deepEqual(r.state.inventory,[]);
 assert.deepEqual(r.state.forgeFlowGO208.pending.map(it=>it.id),["b","c"]);assert.equal(JSON.stringify(s),before);
 assert.equal(api.stageDrops(r.state,[item("d")]).reason,"decision-pending");
 const direct=api.stageDrops(s,[drops[0]]);const sold=api.resolveDrop(direct.state,"a","sell",direct.state.forgeFlowGO208.sequence);assert.equal(sold.state.gold,r.state.gold);assert.equal(sold.state.poussiere,0);
 const all=api.stageDrops(s,drops,()=>false);assert.equal(all.pending,0);assert.equal(all.credited,267);assert.equal(all.state.gold,1267);
});
test("equip swaps reversibly, sell settles once, empty slot equips directly and stale clicks fail",()=>{
 let s=api.stageDrops(migrated(),[item("new","armure","DIVIN"),item("new2","arme","MYTHIQUE")]).state;
 const seq=s.forgeFlowGO208.sequence;
 assert.equal(api.resolveDrop(s,"new2","sell",seq).reason,"stale-decision");
 assert.equal(api.resolveDrop(s,"new","keep",seq).reason,"invalid-action");
 const r=api.resolveDrop(s,"new","equip",seq);
 assert.equal(r.ok,true);assert.equal(r.credited,0);assert.equal(r.soldId,null);assert.equal(r.swappedId,"old");assert.equal(r.state.gold,1000);assert.equal(r.state.equipped.armure.id,"new");assert.deepEqual(r.state.forgeFlowGO208.pending.map(i=>i.id),["old","new2"]);
 assert.equal(api.resolveDrop(r.state,"new","equip",seq).reason,"stale-decision");
 const resumed=api.migrateLegacy(JSON.parse(JSON.stringify(r.state)));assert.equal(resumed.changed,false);assert.deepEqual(resumed.state,r.state);
 const back=api.resolveDrop(resumed.state,"old","equip",resumed.state.forgeFlowGO208.sequence);assert.deepEqual(back.state.equipped.armure,old);assert.equal(back.state.gold,1000);assert.equal(back.state.forgeFlowGO208.pending[0].id,"new");
 const sale=api.resolveDrop(back.state,"new","sell",back.state.forgeFlowGO208.sequence);assert.equal(sale.credited,250);assert.equal(sale.state.gold,1250);assert.deepEqual(sale.state.equipped.armure,old);
 assert.equal(api.resolveDrop(sale.state,"new","sell",back.state.forgeFlowGO208.sequence).reason,"stale-decision");
 const r2=api.resolveDrop(sale.state,"new2","equip",sale.state.forgeFlowGO208.sequence);assert.equal(r2.credited,0);assert.equal(r2.state.equipped.arme.id,"new2");assert.equal(r2.pending,0);
 const r3=api.stageDrops(r2.state,[item("last","armure","INFERNAL")]);const r4=api.resolveDrop(r3.state,"last","sell",r3.state.forgeFlowGO208.sequence);
 assert.equal(r4.credited,125);assert.deepEqual(r4.state.equipped.armure,old);assert.equal(r4.state.gold,1375);assert.equal(r4.state.poussiere,0);assert.deepEqual(r4.state.inventory,[]);
});
test("reject malformed drops, duplicates including worn IDs, unknown slot, overflow and filter errors",()=>{
 const s=migrated(),before=JSON.stringify(s);
 for(const drops of [[],[item("old")],[item("dup"),item("dup")],[item("bad","invented")],[item("bad","arme","UNKNOWN")],[{id:"x"}],null])assert.equal(api.stageDrops(s,drops).ok,false);
 assert.equal(api.stageDrops(s,[item("a")],()=>{throw Error("bad")}).reason,"invalid-filter");
 assert.equal(api.stageDrops({...s,gold:Number.MAX_SAFE_INTEGER},[item("a")],()=>false).reason,"gold-overflow");
 assert.equal(JSON.stringify(s),before);
});
test("verified save rejects conflicting writes and blocks ambiguous commit results",()=>{
 const s=migrated(),r=api.stageDrops(s,[item("new")]),original=JSON.stringify(s);
 let raw=original,writes=0;
 const storage={getItem:()=>raw,setItem:(k,v)=>{writes++;raw=v}};
 assert.equal(api.commitVerified(storage,"save","wrong",r.state).reason,"save-conflict");assert.equal(writes,0);
 const commit=api.commitVerified(storage,"save",original,r.state);assert.equal(commit.ok,true);assert.equal(writes,1);assert.deepEqual(JSON.parse(raw),r.state);
 const broken={getItem:()=>original,setItem:()=>{throw Error("quota")}};
 assert.equal(api.commitVerified(broken,"save",original,r.state).blockWrites,true);
 const ignored={getItem:()=>original,setItem:()=>{}};
 assert.equal(api.commitVerified(ignored,"save",original,r.state).blockWrites,true);
 assert.equal(api.commitVerified({getItem:()=>{throw Error("read")}},"save",original,r.state).reason,"save-read-failed");
});
test("long deterministic sequence conserves worn equipment and credits each disposal once",()=>{
 let s=migrated(),expected=s.gold;
 const rarities=Object.keys(api.PRICE);
 for(let batch=0;batch<100;batch++){
  const drops=Array.from({length:5},(_,i)=>item("batch"+batch+"-"+i,api.SLOT_LIST[(batch+i)%8],rarities[(batch+i)%rarities.length]));
  const r=api.stageDrops(s,drops,it=>it.rarity!=="COMMUN");assert.equal(r.ok,true);
  expected+=drops.filter(it=>it.rarity==="COMMUN").reduce((n,it)=>n+api.salePrice(it),0);s=r.state;
  let stepNo=0;
  while(s.forgeFlowGO208.pending.length){
   const head=s.forgeFlowGO208.pending[0],action=(batch+stepNo++)%2?"equip":"sell";
   const sold=action==="sell"?head:null;expected+=sold?api.salePrice(sold):0;
   const step=api.resolveDrop(s,head.id,action,s.forgeFlowGO208.sequence);assert.equal(step.ok,true);
   s=JSON.parse(JSON.stringify(step.state));assert.equal(s.gold,expected);assert.equal(s.poussiere,0);assert.equal(s.inventory.length,0);assert.equal(api.inspect(s,true),null);
  }
 }
 assert.equal(s.floor,222);assert.equal(s.forge.lifetimeCount,1200);assert.deepEqual(s.pets,legacy().pets);
});
