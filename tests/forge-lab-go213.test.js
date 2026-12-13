const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path"),flow=require("../forge-flow-go208.js");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("GO213 QA checks new fixed-gold economy without retired dust upgrade requirements",()=>{
 const c=read("forge-lab-progression-qa-go213.js");
 const result=new Function("flow",`const window={ShadowreachForgeFlow:flow},EGG_TIMERS={ANCESTRAL:172800};const getRates=(k,l)=>({ANCESTRAL:l===50?5:0}),raidReward=(k,l)=>(k==="evolution"?100:250)+(l-1)*(k==="evolution"?3:10),ascendPowerMul=(s,k)=>k==="forge"?2:k==="skill"?1.5:[1,1.5,2.1,3][s];`+c+";return window.__srProgressionAuditV307;")(flow);
 assert.equal(result.forgeSaleContract,true);assert.equal(result.ok,true);assert.ok(!Object.hasOwn(result,"dustCost0"));assert.ok(read("forge-lab.html").includes("forge-lab-progression-qa-go213.js"));assert.ok(!read("index.html").includes("forge-lab-progression-qa-go213.js"));
});
