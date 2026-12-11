const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8');
const code=src.slice(src.indexOf('const MOUNTS_GO122='),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function(code+'\nreturn {best:mountRoleRecommendationsGO127,defs:MOUNTS_GO122};')();
test('recommendations only rank owned mounts within a role and include mastery and stars',()=>{
 const s={recordFloor:151};const before=JSON.stringify(s),r=api.best(s);
 assert.equal(r.charge.id,'griffon');assert.equal(r.armor.id,'rhinoceros');assert.equal(r.guard.id,'cerf');assert.equal(JSON.stringify(s),before);
 s.mountTrainingGO122={active:'coursier',wins:{coursier:20}};s.mountForgeGO124={stars:{coursier:3}};assert.equal(api.best(s).charge.id,'coursier');
 const early=api.best({recordFloor:3});assert.equal(early.charge.id,'coursier');assert.equal(early.armor,null);assert.equal(early.guard,null);
});
test('all six mounts have distinct local SVG crest assets',()=>{
 const art=api.defs.map(m=>fs.readFileSync(path.join(__dirname,'..','art','mounts',m.id+'.svg'),'utf8'));
 assert.equal(new Set(art).size,6);
 for(const svg of art){assert.ok(svg.startsWith('<svg xmlns='));assert.ok(svg.endsWith('</svg>'));assert.ok(!/<script|<image|href=/.test(svg));}
});
