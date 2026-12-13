const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("GO210 isolated sources compile and retire legacy reward paths",()=>{
 const g1=read("forge-lab-game-1.js"),g2=read("forge-lab-game-2.js"),g3=read("forge-lab-game-3.js"),g4=read("forge-lab-game-4.js"),g5=read("forge-lab-game-5.js"),html=read("forge-lab.html");
 for(const source of [g1,g2,g3,g4,g5])assert.doesNotThrow(()=>new Function(source));
 assert.ok(g2.includes("const SMOKE = true;"));assert.match(html,/src="forge-lab-game-3\.js\?v=\d+"/);assert.ok(!read("index.html").includes("forge-lab-game-3.js"));
 assert.doesNotMatch(g1,/effect:\s*"dust"|refund\.poussiere/);assert.doesNotMatch(g3,/a:"poussiere"|b:"poussiere"/);assert.doesNotMatch(g4,/st\.poussiere\s*\+=/);
 assert.ok(g4.includes("function scrInventaire() { return scrEquipement(); }"));assert.ok(g5.includes("upgradeItem: () => false"));assert.ok(g5.includes("forgeEquipGO209: (id,seq)"));
});
test("GO231 reversible replacement preserves gold until explicit sale and stale decisions fail",()=>{
 const f=require("../forge-flow-go208.js"),s={gold:100,inventory:[],poussiere:0,equipped:{arme:{id:"old",slot:"arme",rarity:"RARE"}},forgeFlowGO208:{version:1,sequence:0,pending:[]}},drop={id:"new",slot:"arme",rarity:"EPIQUE"};
 const staged=f.stageDrops(s,[drop]);assert.ok(staged.ok);const seq=staged.state.forgeFlowGO208.sequence;
 const a=f.resolveDrop(staged.state,"new","equip",seq),b=f.resolveDrop(staged.state,"new","sell",seq),c=f.stageDrops(s,[drop],()=>false);
 assert.equal(a.state.gold,100);assert.equal(a.state.forgeFlowGO208.pending[0].id,"old");const settled=f.resolveDrop(a.state,"old","sell",a.state.forgeFlowGO208.sequence);assert.equal(settled.state.gold,112);assert.equal(settled.pending,0);assert.equal(a.state.equipped.arme.id,"new");assert.equal(b.state.gold,120);assert.equal(b.state.equipped.arme.id,"old");assert.equal(c.state.gold,120);assert.equal(c.pending,0);assert.equal(a.state.poussiere,0);assert.equal(s.gold,100);assert.equal(f.resolveDrop(a.state,"new","equip",seq).ok,false);
});
