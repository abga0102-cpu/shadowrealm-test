const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('function skillCollectionOrderGO158'),src.indexOf('function scrCompetences()'));
const api=new Function('RARITY_ORDER','RULES','skillDupesNeeded',code+';return {skillCollectionOrderGO158,skillCollectionProgressGO158}')(['COMMUN','RARE','DIVIN'],{SKILL_MAX_LEVEL:50},l=>Math.min(l,6));
test('collection sorts equipped then owned then locked and reads the real duplicate threshold',()=>{
 const defs=[{"id":"a","rarity":"DIVIN"},{"id":"b","rarity":"COMMUN"},{"id":"c","rarity":"RARE"},{"id":"d","rarity":"DIVIN"}],state={"skills":{"b":{"level":2,"count":1},"c":{"level":5,"count":4},"d":{"level":50,"count":0}},"skillSlots":["b"]},before=JSON.stringify([defs,state]);
 assert.deepEqual(api.skillCollectionOrderGO158(defs,state).map(d=>d.id),['b','d','c','a']);
 assert.deepEqual(api.skillCollectionProgressGO158(state.skills.b),{max:false,count:1,need:2,pct:50});
 assert.deepEqual(api.skillCollectionProgressGO158(state.skills.c),{max:false,count:4,need:5,pct:80});
 assert.deepEqual(api.skillCollectionProgressGO158(state.skills.d),{max:true,count:0,need:0,pct:100});
 assert.equal(api.skillCollectionProgressGO158(null),null);
 assert.equal(JSON.stringify([defs,state]),before);
 assert.deepEqual(api.skillCollectionOrderGO158(defs,{skills:{},skillSlots:[]}).map(d=>d.id),['a','d','c','b']);
});
