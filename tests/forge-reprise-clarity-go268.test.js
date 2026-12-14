const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root='mobile-releases/go251/forge-reprise/';
const read=p=>fs.readFileSync(path.join(__dirname,'../'+root+p),'utf8');
test('GO268 filter reflects real sale prices, busy state and manual costs without mutating state',()=>{
 const source=read('forge-lab-game-2.js');
 const extract=source.match(/function showForgeFilterPicker\([^\n]*\) \{[^]*?\n\}/)[0];
 const flow=require('../'+root+'forge-flow-go208.js');
 const state={forge:{level:36,autoBatch:3,autoForge:false,filter:false,keep:{COMMUN:false}},minerai:100};
 let pending=[],anim=false,output='',manual=[];
 const order=['COMMUN','RARE'];
 const render=new Function('S','forgeBatch','forgeDiscarded','forgeCost','forgePendingGO209','forgeAnimActive','btn','ic','fmt','orderFor','RARITY','rarityAllowed','forgeRarityRequirement','ShadowreachForgeFlow','openModal',extract+'\nreturn showForgeFilterPicker;')(
  state,()=>3,()=>['COMMUN'],()=>20,()=>pending,()=>anim,(label,opts)=>{if(opts.act==='forgeFromAuto254')manual.push(opts);return '<button>'+label+'</button>'},()=>'',String,()=>order,{COMMUN:{c:'#888',label:'Commun'},RARE:{c:'#fff',label:'Rare'}},r=>r==='COMMUN',()=>({pill:'Niv. 40'}),flow,s=>{output=s});
 const run=()=>{manual=[];const before=JSON.stringify(state);render('filter');assert.equal(JSON.stringify(state),before);};
 run();assert.match(output,/VENTE SI FILTRE ACTIF · \+5 Or/);assert.match(output,/aria-pressed="false"/);assert.match(output,/Minerai disponible : 100/);assert.equal(manual.length,2);assert.ok(manual.every(o=>!o.dis));
 state.forge.filter=true;run();assert.match(output,/VENTE AUTO · \+5 Or/);assert.match(output,/1 à vendre/);
 pending=[{id:'p'}];run();assert.ok(manual.every(o=>o.dis));assert.match(output,/comparaisons en attente/);
 pending=[];anim=true;run();assert.ok(manual.every(o=>o.dis));assert.match(output,/Forge en cours/);
 anim=false;state.minerai=10;run();assert.ok(manual.every(o=>o.dis));assert.match(output,/Minerai insuffisant/);
 state.minerai=40;run();assert.equal(manual[0].dis,false);assert.equal(manual[1].dis,true);
});
test('GO268 comparison describes actual swap and explicit gold sale',()=>{
 const source=read('forge-lab-game-5.js');
 assert.ok(source.includes('btn(cur?"ÉCHANGER":"ÉQUIPER"'));
 assert.ok(source.includes('remet l’ancienne à comparer'));
 assert.ok(source.includes('fmt(ShadowreachForgeFlow.salePrice(it))'));
 assert.ok(source.includes('act:"forgeEquipGO209",arg:it.id,arg2:seq'));
 assert.ok(source.includes('act:"forgeSellGO209",arg:it.id,arg2:seq'));
});
