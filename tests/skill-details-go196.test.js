const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('/* GO196:'),src.indexOf('function showSkillCard(id)'));
const display=new Function(code+';return skillCooldownDisplayGO196')();
test('skill card cooldown is a read-only estimate consistent with base casting rules',()=>{
 for(const [base,cut] of [[10,0],[12,25],[20,80],[4,7.5]]){const x=display(base,cut);assert.equal(x.base,base);assert.equal(x.seconds,base*(1-cut/100));assert.equal(x.reduction,cut);}
 assert.equal(display(10,100).reduction,80);
 assert.equal(display(10,-10).seconds,10);
 assert.equal(display(10,NaN).seconds,10);
 assert.equal(display(NaN,10),null);
 assert.ok(src.includes('Recharge de base'));
 assert.ok(src.includes('Avec ton équipement (estimée)'));
 assert.ok(src.includes('const cooldown=skillCooldownDisplayGO196(def.cd,D.skillCdCut)'));
 assert.ok(src.includes('skillEffectLine(def, lv + 1)'));
 assert.ok(src.includes('c.skillCds[sid] = def.cd * (1 - (dv.skillCdCut || 0) / 100)'));
});
