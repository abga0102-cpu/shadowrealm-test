const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const flow=require("../forge-flow-go208.js"),primary=require("../forge-primary-go230.js");
function harness(failMode){
 const source=read("forge-lab-game-2.js"),code=source.slice(source.indexOf("function forgeSummon(n) {"),source.indexOf("/* tree-adjusted forge upgrade cost"));
 const initial={gold:100,minerai:50,inventory:[],poussiere:0,equipped:{},forge:{level:25,summonCount:0,lifetimeCount:199},eventProgress:{forge:0},forgeFlowGO208:{version:1,sequence:0,pending:[]}};
 return new Function("flow","primary","initial","mode",`
 let S=JSON.parse(JSON.stringify(initial)),index=0,dirty=false;
 const ShadowreachForgeFlow=flow,ShadowreachForgePrimaryGO230=primary,starMul=()=>1,saveLoadGuardV430={blocked:false},SLOTS=["arme"],Math=Object.assign(Object.create(globalThis.Math),{random:()=>0.5});
 const base=[550,1100,2200,8800,17600,35200,140800,563200,2252800,9011200,36044800];
 const window={__srForgeLifetimeMasteryV445:{info:s=>({rank:s.forge.lifetimeCount>=200?1:0,roman:"I",bonusPct:s.forge.lifetimeCount>=200?30:0}),applyState:()=>{},applyItem:(i,s)=>{i.power=130;i.damage=130;},statsFor:(slot,rar,q,star,pct)=>({d:Math.floor(base[primary.ORDER.indexOf(rar)]*q*star*(1+pct/100)),h:0})}};
 const forgePendingGO209=()=>S.forgeFlowGO208.pending,forgeBatchAllowedGO209=n=>n,forgeCost=()=>10,gateForgeRates=r=>r,getRates=()=>({RARE:100}),starsOf=()=>0,rarityAllowed=()=>true,treeSum=()=>0,orderFor=()=>["RARE"],capRarityForForge=r=>r,rollRarity=()=>"RARE",forgeKeeps=()=>true;
 const makeItem=()=>{index++;if(mode==="roll"&&index===2)throw Error("roll failed");return {id:"item"+index,slot:"arme",rarity:"RARE",power:100,damage:100};};
 const update=fn=>{fn(S);if(mode==="derived")throw Error("derived failed");dirty=true;},forgeCheckpointGO214=()=>({ok:mode!=="save"}),refreshDerived=()=>{},scheduleRender=()=>{},toast=()=>{},console={warn:()=>{}};
 `+code+`\nconst result=forgeSummon(3);return {state:S,result};`)(flow,primary,initial,failMode);
}
test("a failed roll or derived calculation rolls back all resource and mastery changes",()=>{for(const mode of ["roll","derived","save"]){const r=harness(mode);assert.equal(r.result.length,0);assert.equal(r.state.minerai,50);assert.equal(r.state.forge.lifetimeCount,199);assert.equal(r.state.forge.summonCount,0);assert.equal(r.state.forgeFlowGO208.pending.length,0);assert.equal(r.state.eventProgress.forge,0);}});
test("successful multi-forge charges once per paid roll and uses final mastery for each result",()=>{const r=harness("ok");assert.equal(r.result.length,3);assert.equal(r.state.minerai,20);assert.equal(r.state.forge.lifetimeCount,202);assert.equal(r.state.eventProgress.forge,3);assert.equal(r.state.forgeFlowGO208.pending.length,3);assert.ok(r.result.every(i=>i.power===1287));assert.ok(r.state.forgeFlowGO208.pending.every(i=>i.damage===1287&&i.forgePrimaryGO230));});
test("isolated stability authority keeps raid and ascension rules without reviving upgrade writes",()=>{const c=read("forge-lab-stability-go212.js");const r=new Function("const window={};let ascendPowerMul=()=>0,raidReward=()=>-1,canAscend=()=>true,ascensionPreview=()=>null;let upgradeItem=()=>({ok:false,reason:'retired'});"+c+";return {raid:raidReward('evolution',5),forge:ascendPowerMul(1,'forge'),upgrade:upgradeItem().reason};")();assert.equal(r.raid,112);assert.equal(r.forge,2);assert.equal(r.upgrade,"retired");assert.ok(!c.includes("s.poussiere-="));assert.ok(!read("index.html").includes("forge-lab-stability-go212.js"));});
