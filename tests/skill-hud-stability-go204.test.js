const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('/* GO204:'),src.indexOf('function updateCombatHud()'));
const paint=new Function(code+';return paintSkillCooldownGO204')();
test('GO204 unchanged cooldowns skip DOM writes while transitions keep exact values',()=>{
 let offset='',label='',cool=false,writes=0;
 const arc={getAttribute:()=>offset,setAttribute:(k,v)=>{writes++;offset=v}};
 const txt={get textContent(){return label},set textContent(v){writes++;label=v}};
 const el={classList:{contains:()=>cool,toggle:(k,v)=>{writes++;cool=v}}};
 paint(el,arc,txt,12,.5);assert.equal(offset,'62.8');assert.equal(label,'12');assert.equal(cool,true);assert.equal(writes,3);
 for(let i=0;i<120;i++)paint(el,arc,txt,12,.5);
 assert.equal(writes,3);
 paint(el,arc,txt,2.4,.1);assert.equal(label,'2.4');assert.equal(writes,5);
 paint(el,arc,txt,0,0);assert.equal(label,'');assert.equal(cool,false);assert.equal(offset,'125.6');assert.equal(writes,8);
 paint(el,null,null,0,0);assert.equal(writes,8);
 assert.ok(src.includes('paintSkillCooldownGO204(el,arc,txt,left,frac)'));
 assert.ok(src.includes('if(bub.style.display!=="")bub.style.display = "";'));
 assert.ok(src.includes('fxList(combat, "buffs")'));
});
