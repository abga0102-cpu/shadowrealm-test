const test=require("node:test"),assert=require("node:assert/strict");
const flow=require("../forge-flow-go208.js"),migration=require("../forge-migration-go211.js");
const item=(id,slot="arme",rarity="RARE")=>({id,slot,rarity,damage:120,hp:3,upgradeLevel:19,affixes:[{key:"crit",value:4}]});
const profile=()=>({version:4,playerName:"Fixture",level:80,floor:222,recordFloor:250,gold:1000,minerai:800,poussiere:4200,inventory:[item("stored")],equipped:{arme:item("worn")},forge:{level:35,lifetimeCount:1200,autoForge:true,autoBatch:5},pets:[{id:"p"}],skills:{s1:{level:4}},tree:{levels:{n1_06:5}},gems:299,harvest:{gold:80},runesGO129:{a:4}});
const raw=()=>JSON.stringify(profile());
function storage(source){const map=new Map([["main",source]]);return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};}
test("legacy migration preserves all other keys, exact equipped stats and source bytes",()=>{
 const before=raw(),p=migration.prepare(before);assert.ok(p.ok);assert.equal(p.removedItems,1);assert.equal(p.removedDust,4200);
 const old=JSON.parse(before);for(const k of Object.keys(old).filter(k=>!["inventory","poussiere"].includes(k)))assert.deepEqual(p.state[k],old[k]);
 assert.deepEqual(p.state.inventory,[]);assert.equal(p.state.poussiere,0);assert.equal(p.raw,before);
});
test("backup precedes main write and retry is idempotent",()=>{
 const before=raw(),st=storage(before),writes=[];const write=st.setItem;st.setItem=(k,v)=>{writes.push(k);write(k,v);};
 const r=migration.commit(st,"main","backup",before,true);assert.ok(r.verified);assert.deepEqual(writes,["backup","main"]);assert.equal(st.getItem("backup"),before);
 const after=st.getItem("main");assert.ok(migration.commit(st,"main","backup",after,true).alreadyMigrated);assert.deepEqual(writes,["backup","main"]);
});
test("reject malformed profiles, invalid dust and unsafe storage key",()=>{
 for(const v of ["",null,"{}","null","[1]","{",JSON.stringify({...profile(),poussiere:-1}),JSON.stringify({...profile(),equipped:{arme:item("x","casque")}})])assert.equal(migration.prepare(v).ok,false);
 const st=storage(raw());assert.equal(migration.commit(st,"main","main",raw(),true).reason,"invalid-keys");assert.equal(migration.commit(st,"main","backup",raw(),false).reason,"exclusive-lock-required");
});
test("no write when source changes or backup conflicts",()=>{
 const before=raw(),st=storage(before);assert.equal(migration.commit(st,"main","backup","wrong",true).ok,false);assert.equal(st.getItem("backup"),null);
 st.setItem("backup","old");assert.equal(migration.commit(st,"main","backup",before,true).reason,"backup-conflict");assert.equal(st.getItem("main"),before);
});
test("quota failure and silent backup failure cannot replace original",()=>{
 const before=raw();for(const silent of [true,false]){const st=storage(before);st.setItem=(k,v)=>{if(k==="backup"){if(!silent)throw Error("quota");return;}st.map.set(k,v);};
 const r=migration.commit(st,"main","backup",before,true);assert.equal(r.ok,false);assert.equal(r.blockWrites,true);assert.equal(st.getItem("main"),before);}
});
test("uncertain main write retains original backup and blocks further writes",()=>{
 const before=raw(),st=storage(before);st.setItem=(k,v)=>{if(k==="main")throw Error("quota");st.map.set(k,v);};
 const r=migration.commit(st,"main","backup",before,true);assert.equal(r.blockWrites,true);assert.equal(st.getItem("backup"),before);assert.equal(st.getItem("main"),before);
});
test("interrupted pending decisions survive reload, stale clicks cannot credit twice",()=>{
 const p=migration.prepare(raw()),r=flow.stageDrops(p.state,[item("new","arme","DIVIN"),item("next","casque","RARE")]);
 const reloaded=migration.prepare(JSON.stringify(r.state));assert.ok(reloaded.ok);assert.equal(reloaded.changed,false);assert.deepEqual(reloaded.state,r.state);
 const seq=r.state.forgeFlowGO208.sequence,a=flow.resolveDrop(reloaded.state,"new","equip",seq);assert.ok(a.ok);assert.equal(a.state.gold,1000);assert.equal(a.state.forgeFlowGO208.pending[0].id,"worn");assert.equal(flow.resolveDrop(a.state,"new","equip",seq).ok,false);
 const restored=migration.prepare(JSON.stringify(a.state));assert.ok(restored.ok);const sold=flow.resolveDrop(restored.state,"worn","sell",restored.state.forgeFlowGO208.sequence);assert.equal(sold.state.gold,1012);assert.equal(flow.resolveDrop(sold.state,"worn","sell",restored.state.forgeFlowGO208.sequence).ok,false);const b=flow.resolveDrop(sold.state,"next","sell",sold.state.forgeFlowGO208.sequence);assert.equal(b.state.gold,1024);assert.equal(b.pending,0);
});
