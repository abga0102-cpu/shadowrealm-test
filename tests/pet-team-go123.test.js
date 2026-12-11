const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8'),authority=fs.readFileSync(path.join(__dirname,'..','familiar-flat-stats-v286.js'),'utf8');
const code=src.slice(src.indexOf('function petTeamIdsGO123('),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function(code+'\nreturn {ids:petTeamIdsGO123,stats:petTeamStatsGO123,set:petTeamSetGO123};')();
const make=()=>({recordFloor:101,activePetId:'a',pets:[{id:'a',damage:10,hp:100},{id:'b',damage:20,hp:200},{id:'c',damage:30,hp:300},{id:'d',damage:40,hp:400}]});
const metric=p=>({damage:p.damage,hp:p.hp});
test('old saves keep the primary, additive stats and three distinct slots',()=>{
 const s=make(),before=JSON.stringify(s);
 assert.deepEqual(api.ids(s),['a']);assert.deepEqual(api.stats(s,metric),{damage:10,hp:100});assert.equal(JSON.stringify(s),before);
 assert.equal(api.set(s,'b',1),true);assert.equal(api.set(s,'c',2),true);assert.deepEqual(api.ids(s),['a','b','c']);assert.deepEqual(api.stats(s,metric),{damage:60,hp:600});
 assert.equal(api.set(s,'d',3),false);assert.equal(api.set(s,'missing',1),false);
 assert.equal(api.set(s,'c',0),true);assert.deepEqual(api.ids(s),['c','b','a']);
 assert.equal(api.set(s,null,1),true);assert.deepEqual(api.ids(s),['c','a']);
});
test('malformed saves, duplicates, removed pets, and empty collection are safe',()=>{
 const s=make();s.supportPetIdsGO123=['a','b','b','missing','c','d'];s.pets.push(s.pets[0]);
 assert.deepEqual(api.ids(s),['a','b','c']);assert.deepEqual(api.stats(s,metric),{damage:60,hp:600});
 s.pets=s.pets.filter(p=>p.id!=='b');assert.deepEqual(api.ids(s),['a','c','d']);
 assert.deepEqual(api.ids({pets:[]}),[]);
 assert.equal(api.set(s,'d',-1),false);
});
test('live flat-stat authority reads the sum and keeps the original multiplier path',()=>{
 assert.ok(authority.includes('petTeamStatsGO123(s,stats)'));
 assert.ok(authority.includes('d.damage+ps.damage*dm'));assert.ok(authority.includes('d.maxHP+ps.hp*hm'));
});
