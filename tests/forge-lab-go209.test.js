const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
const read=p=>fs.readFileSync(path.join(__dirname,"..",p),"utf8");
test("GO209 candidate is separate and excludes retired owners",()=>{
 const html=read("forge-lab.html"),g2=read("forge-lab-game-2.js"),g5=read("forge-lab-game-5.js"),g4=read("forge-lab-game-4.js");
 for(const name of ["save-safety-v340.js","import-save-guard-v207.js","forge-compare-v95.js","forge-arena-preview-v142.js","forge-arena-stability-v143.js","forge-worn-details-v145.js","forge-comparison-authority-v146.js","forge-equipment-safety-v151.js","power-source-integrity-v256.js","auto-forge-compare-v199.js","forge-ux-v273.js","dust-economy-authority-v293.js","dust-chance-floor-v301.js","forge-dust-integrity-v344.js","legacy-equipment-preflight-v302.js","import-progression-authority-v299.js","updates-journal-v533.js"])assert.ok(!html.includes('src="'+name));
 assert.ok(g2.includes("const SMOKE = true;"));
 assert.ok(g2.includes("ShadowreachForgeFlow.stageDrops(st,drops"));
 assert.ok(g2.includes("ShadowreachForgeFlow.resolveDrop(S,id,action"));
 assert.ok(g2.includes("if(forgePendingGO209().length){showForgeResult([]);return false;}"));
 assert.ok(g2.includes("if(!forgeAnim&&S.minerai>=forgeCost(S.forge.level))"));
 assert.ok(g5.includes("forgeEquipGO209: (id,seq)"));assert.ok(g5.includes("forgeSellGO209: (id,seq)"));
 assert.ok(g4.includes('topbar("Équipement",'));assert.ok(!read("index.html").includes("forge-lab-game-"));
 for(const p of ["forge-lab-game-1.js","forge-lab-game-2.js","forge-lab-game-4.js","forge-lab-game-5.js","forge-lab-panel.js"])assert.doesNotThrow(()=>new Function(read(p)));
});
