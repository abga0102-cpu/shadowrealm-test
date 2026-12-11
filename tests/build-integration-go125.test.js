const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
const core=read('game-1.js'),engine=read('game-2.js');
const authority=['familiar-flat-stats-v286.js','forge-star-global-authority-v294.js','familiar-state-stars-authority-v303.js'].map(read).join('\n');
const api=new Function('window','document','localStorage',core+'\n'+authority+'\nreturn {create:defaultState,migrate,derive:computeDerived,power:computePower,ids:petTeamIdsGO123,set:petTeamSetGO123,cap:petSlotCapacityGO124,mount:mountForgeStateGO124,training:mountStateGO122,project:mountPermanentPreviewGO125,stat:window.__srPetContributionGO124};')({}, {}, {getItem:()=>null});
function fixture(){
 const s=api.create('Compatibility');s.level=83;s.exp=987654;s.statPoints=25;s.stats={sante:90,degats:120,crit:0,critred:12};s.recordFloor=151;s.floor=151;s.gold=1234567;s.gems=456;s.minerai=98765;
 s.pets=[{id:'a',rarity:'RARE',species:'dragonnet',element:'normal'},{id:'b',rarity:'RARE',species:'loup',element:'normal'},{id:'c',rarity:'RARE',species:'oiseau',element:'normal'}];s.activePetId='a';
 return s;
}
test('real core + three derived authorities: three pets sum correctly, no mutation during calculation',()=>{
 const s=fixture(),base=api.derive({...s,activePetId:null}),single=api.derive(s);
 assert.equal(api.set(s,'b',1),true);assert.equal(api.set(s,'c',2),true);
 const raw=s.pets.map(p=>api.stat(p,s)).reduce((a,p)=>({damage:a.damage+p.damage,hp:a.hp+p.hp}),{damage:0,hp:0});
 const before=JSON.stringify(s),d=api.derive(s);
 assert.equal(d.petFlatDamage,raw.damage);assert.equal(d.petFlatHP,raw.hp);assert.ok(d.damage>single.damage);assert.ok(d.maxHP>single.maxHP);
 assert.equal(d.damage,Math.floor(base.damage+raw.damage*1.02));assert.equal(d.maxHP,Math.floor(base.maxHP+raw.hp*1.01));assert.equal(api.power(s),d._power);assert.equal(JSON.stringify(s),before);
});
test('native migrate roundtrip keeps legacy progress and new valid build fields',()=>{
 const s=fixture();api.set(s,'b',1);api.set(s,'c',2);
 s.mountTrainingGO122={active:'coursier',wins:{coursier:10}};s.mountForgeGO124={seals:7,copies:{coursier:2},stars:{coursier:1}};
 const old=JSON.parse(JSON.stringify(s)),m=api.migrate(old,'Compatibility');
 for(const k of ['level','exp','statPoints','gold','gems','minerai','recordFloor','floor','playerName'])assert.equal(m[k],s[k]);
 assert.deepEqual(m.stats,s.stats);assert.deepEqual(api.ids(m),['a','b','c']);assert.equal(api.cap(m),3);
 assert.deepEqual(api.mount(m),s.mountForgeGO124);assert.deepEqual(api.training(m),s.mountTrainingGO122);
 assert.equal(api.power(m),api.power(s));assert.equal(old.activePetId,'a');
});
test('old saves keep their existing primary; invalid optional references are removed without deleting pets',()=>{
 const s=fixture(),m=api.migrate(JSON.parse(JSON.stringify(s)),'Compatibility');
 assert.deepEqual(api.ids(m),['a']);assert.equal(m.pets.length,3);assert.equal(api.power(m),api.power(s));
 const bad={...s,activePetId:'missing',supportPetIdsGO123:['b','b','missing','c'],mountTrainingGO122:{active:'bad',wins:{coursier:999,bad:99}},mountForgeGO124:{seals:999,copies:{coursier:99,bad:99},stars:{coursier:99}}};
 const n=api.migrate(JSON.parse(JSON.stringify(bad)),'Compatibility');
 assert.deepEqual(api.ids(n),['b','c']);assert.equal(n.activePetId,'b');assert.equal(n.pets.length,3);assert.equal(api.cap(n),3);assert.deepEqual(n.mountForgeGO124,{seals:100,copies:{coursier:9},stars:{coursier:3}});assert.deepEqual(n.mountTrainingGO122,{active:null,wins:{coursier:20}});
});
test('mount projections are estimates only and do not alter derived combat state',()=>{
 const s=fixture(),d=api.derive(s),before=JSON.stringify(s);
 assert.equal(api.project({role:'charge',bonus:10},d).weaponDamage,Math.round(d.damage*1.1));
 assert.equal(api.project({role:'armor',bonus:20},d).effectiveHP,Math.round(d.maxHP/.8));
 assert.equal(api.project({role:'guard',bonus:25},d).guardCooldown,9);
 assert.equal(JSON.stringify(s),before);assert.equal(api.power(s),d._power);
});
test('real rehearsal constructor settlement callback is single-use',()=>{
 const block=engine.slice(engine.indexOf('function startRaidPracticeGO117('),engine.indexOf('function startRaid(raidId'));
 const harness=new Function('state',`let S=state,D={maxHP:100},combat={ctx:"campaign",status:"fight"};const AW=320,HERO_START=20,RAID_BOSSES={or:{name:"Test",tier:"BOSS",abils:[]}},ENEMY_TYPES=[{},{}];const raidPracticeAllowedGO117=()=>true,makeEnemy=()=>({alive:true,boss:true}),flushRewards=()=>{},mountSnapshotGO122=()=>null;`+block+'\nreturn {start:startRaidPracticeGO117,fight:()=>combat};')({});
 let calls=0;assert.equal(harness.start('or',1,()=>{calls++}),true);
 const fight=harness.fight();fight.onEnd(true);fight.onEnd(true);assert.equal(calls,1);assert.equal(fight.practiceSettledGO125,true);
});


test('GO135 combined rune migration retains equipped team, mount inventory and derived power',()=>{
 const runes=require('../rune-economy-go129.js');
 const native=new Function('window','document','localStorage',core+'\n'+authority+'\nreturn {create:defaultState,migrate,derive:computeDerived,power:computePower,ids:petTeamIdsGO123,set:petTeamSetGO123,mount:mountForgeStateGO124,training:mountStateGO122};')({ShadowreachRuneEconomyGO129:runes},{},{getItem:()=>null});
 const s=fixture();native.set(s,'b',1);native.set(s,'c',2);
 s.mountTrainingGO122={active:'coursier',wins:{coursier:10}};
 s.mountForgeGO124={seals:7,copies:{coursier:2},stars:{coursier:1}};
 s.accels={a15:4,a20:2};
 const before=JSON.stringify(s),a=native.migrate(JSON.parse(before),'Compatibility'),b=native.migrate(JSON.parse(JSON.stringify(a)),'Compatibility');
 for(const next of [a,b]){
  assert.deepEqual(native.ids(next),['a','b','c']);
  assert.deepEqual(native.mount(next),native.mount(s));assert.deepEqual(native.training(next),native.training(s));
  assert.equal(native.power(next),native.power(s));
  assert.equal(runes.value(next.runesGO129),100);
  assert.equal(runes.value(runes.convertLegacy(next.accels)),0);
  for(const key of ['playerName','gold','gems','minerai','recordFloor','floor'])assert.equal(next[key],s[key]);
 }
 assert.deepEqual(a.runesGO129,b.runesGO129);assert.equal(JSON.stringify(s),before);
});
