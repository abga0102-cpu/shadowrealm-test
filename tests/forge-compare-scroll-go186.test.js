const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','forge-comparison-authority-v146.js'),'utf8');
const helpers=src.slice(src.indexOf('/* GO186:'),src.indexOf('function takeBest()'));
const {rank,scroll}=new Function(helpers+';return {rank:rankPendingGO186,scroll:compareScrollGO186}')();
test('comparison ranks each current candidate once and preserves stable tie order',()=>{
 const pending={a:{id:'a'},b:{id:'b'},c:{id:'c'},d:{id:'d'}},items={a:5,b:9,c:9,d:-1};let calls=0;
 const ordered=rank(['a','b','c','d'],pending,id=>items[id],value=>{calls++;return value});
 assert.deepEqual(ordered,['b','c','a','d']);assert.equal(calls,4);assert.deepEqual(rank([],{},()=>null,()=>0),[]);
 const scores=[-5,0,9,10,9,-2];for(let n=1;n<=6;n++){const slots=scores.slice(0,n).map((_,i)=>String(i)),p=Object.fromEntries(slots.map(id=>[id,{id}]));assert.deepEqual(rank(slots,p,id=>scores[Number(id)],x=>x),slots.slice().sort((a,b)=>scores[Number(b)]-scores[Number(a)]));}
});
test('comparison retains scroll on same item and resets on the next',()=>{
 const root={getAttribute:key=>key==='data-compare-item-go186'?'a':null,scrollTop:137};
 assert.equal(scroll(root,'a'),137);assert.equal(scroll(root,'b'),0);assert.equal(scroll(null,'a'),0);assert.equal(scroll({...root,scrollTop:-10},'a'),0);
 assert.ok(src.includes("root.setAttribute('data-compare-item-go186',String(it.id))"));
 assert.ok(src.includes('position(root);if(scroll)root.scrollTop=scroll;'));
 assert.ok(src.includes('if(autoPending.length)return autoPending.shift()'));
});
