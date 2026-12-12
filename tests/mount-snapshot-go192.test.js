const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const helper=src.slice(src.indexOf('function mountInfoMatchesGO192('),src.indexOf('function mountMatchesFilterGO144('));
const matches=new Function('MOUNT_FUSION_COST_GO124','MOUNT_STAR_CAP_GO124',helper+';return mountInfoMatchesGO192')(3,3);
test('all mount filters preserve ownership, fusion, training and role eligibility',()=>{
 const items=[{id:'a',owned:true,copies:3,stars:1,next:5,role:'charge'},{id:'b',owned:true,copies:3,stars:3,next:null,role:'armor'},{id:'c',owned:false,copies:0,stars:0,next:5,role:'guard'},{id:'d',owned:true,copies:0,stars:0,next:10,role:'guard'}],before=JSON.stringify(items);
 const expected={all:['a','b','c','d'],owned:['a','b','d'],locked:['c'],fusion:['a'],training:['a','d'],charge:['a'],armor:['b'],guard:['c','d']};
 for(const [filter,ids] of Object.entries(expected))assert.deepEqual(items.filter(m=>matches(m,filter)).map(m=>m.id),ids);
 assert.equal(matches(null,'all'),false);assert.equal(JSON.stringify(items),before);
 assert.ok(src.includes('const items=MOUNTS_GO122.map(def=>mountInfoGO122(S,def.id)).filter(Boolean)'));
 assert.ok(src.includes('mountFiltersHTMLGO127(items)+(rows'));
});
