const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('function skillVfxAnchorsGO197('),src.indexOf('function oneVfxHTML('));
const anchors=new Function(code+';return skillVfxAnchorsGO197')();
test('GO201 targeted effects follow small, flying and boss sprite centers at different arena heights',()=>{
 const foes=[{id:1,x:40,small:true},{id:2,x:70,boss:true,flying:1},{id:3,x:100,flying:.1},{id:4,x:120}],before=JSON.stringify(foes);
 assert.deepEqual(anchors(foes,{1:42},2,200,40,.5),[{x:84,y:190},{x:140,y:149},{x:200,y:158},{x:240,y:180}]);
 assert.deepEqual(anchors(foes,{},1,200,40,1),[{x:40,y:190},{x:70,y:127},{x:100,y:136},{x:120,y:180}]);
 assert.deepEqual(anchors([{id:1,x:2,boss:true,small:true}],{},1,200,40),[{x:2,y:171}]);
 assert.deepEqual(anchors([],{},1,100,30),[]);
 assert.equal(JSON.stringify(foes),before);
 assert.ok(src.includes('skillVfxAnchorsGO197(foes,P.en,scale,groundY,uni||CHAR,vs||1)'));
 assert.ok(src.includes('const size = e.boss ? uni * 1.45 : (e.small ? uni * 0.5 : uni)'));
 assert.ok(src.includes('groundY - size - (e.flying > 0 ? 44 * vs : 0)'));
});
