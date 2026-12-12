const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
const code=src.slice(src.indexOf('function summarizeSkillSummonsGO156('),src.indexOf('function showSkillResult(res)'));
const summarize=new Function('RARITY_ORDER',code+';return summarizeSkillSummonsGO156')(['COMMUN','RARE','DIVIN']);
test('grouped skill reveals preserve every roll, actual levels, progress and power',()=>{
 const results=[{"id":"a","rarity":"COMMUN","dup":false},{"id":"a","rarity":"COMMUN","dup":true,"beforeLevel":1,"afterLevel":2,"leveled":true,"count":0,"need":2,"globalPowerGain":120},{"id":"b","rarity":"RARE","dup":false},{"id":"a","rarity":"COMMUN","dup":true,"beforeLevel":2,"afterLevel":2,"leveled":false,"count":1,"need":2},{"id":"c","rarity":"DIVIN","dup":true,"beforeLevel":50,"afterLevel":50,"leveled":false,"count":4,"need":0}],before=JSON.stringify(results),rows=summarize(results);
 assert.deepEqual(rows.map(r=>r.id),['a','b','c']);assert.equal(rows[0].rolls,3);assert.equal(rows[0].upgrades,1);assert.equal(rows[0].lastLevel,2);assert.equal(rows[0].power,120);assert.equal(rows[0].count,1);assert.equal(rows[2].need,0);assert.equal(rows.reduce((n,r)=>n+r.rolls,0),results.length);assert.equal(JSON.stringify(results),before);
 assert.deepEqual(summarize([]),[]);assert.equal(summarize(Array.from({length:20},(_,i)=>({id:'s'+i,rarity:'RARE',dup:false}))).length,20);
});
