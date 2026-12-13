const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('/* GO197:'),src.indexOf('function oneVfxHTML('));
const anchors=new Function(code+';return skillVfxAnchorsGO197')();
test('targeted effects follow each individual normal or boss sprite, without changing targets',()=>{
 const foes=[{id:1,x:40},{id:2,x:70,boss:true}],before=JSON.stringify(foes);
 const a=anchors(foes,{1:42},2,200,40);
 assert.deepEqual(a,[{x:84,y:180},{x:140,y:171}]);
 assert.deepEqual(anchors([],{},2,200,40),[]);
 assert.deepEqual(anchors([{id:3,x:4}],{3:0},2,200,40),[{x:0,y:180}]);
 assert.equal(JSON.stringify(foes),before);
 assert.ok(src.includes('skillVfxTargetsGO172(c, fx)'));
 for(const marker of ['vfxLayer("impact", x, y,','vfxLayer("bolt", (hx + x) / 2, y,','vfxLayer("curse", x, y,','vfxLayer("poison", x, y -'])assert.ok(src.includes(marker));
 assert.ok(src.includes('const fade = Math.pow(1 - rawP, 0.72)'));
});
