const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('function mountDisplayOrderGO154('),src.indexOf('function scrMountsGO122()'));
const sort=new Function('MOUNT_FUSION_COST_GO124','MOUNT_STAR_CAP_GO124',code+';return mountDisplayOrderGO154')(3,3);
test('active and fusion-ready mounts lead the filtered collection without changing ownership or order of source data',()=>{
 const items=[{"id":"a","owned":false,"floor":2},{"id":"b","owned":true,"floor":10,"copies":3,"stars":3},{"id":"c","owned":true,"floor":30,"copies":3,"stars":1},{"id":"d","owned":true,"floor":60,"copies":0,"stars":0},{"id":"e","owned":false,"floor":100}],before=JSON.stringify(items);
 assert.deepEqual(sort(items,'d').map(m=>m.id),['d','c','b','a','e']);
 assert.deepEqual(sort(items,'a').map(m=>m.id),['c','b','d','a','e']);
 assert.deepEqual(sort(items,null).map(m=>m.id),['c','b','d','a','e']);
 assert.deepEqual(sort([],null),[]);
 assert.equal(JSON.stringify(items),before);
});
