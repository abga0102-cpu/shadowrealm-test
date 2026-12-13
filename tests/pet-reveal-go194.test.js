const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8'),js=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
test('GO194 pet reveals use scoped short animations, compact dimensions and reduced-motion fallback',()=>{
 const block=css.slice(css.indexOf('/* GO194:'));
 assert.ok(block.includes('prefers-reduced-motion:no-preference'));
 assert.ok(block.includes('prefers-reduced-motion:reduce'));
 assert.ok(block.includes('animation:none!important'));
 assert.ok(block.includes('.48s'));
 assert.ok(block.includes('clamp(104px,28vh,150px)'));
 assert.ok(block.includes('opacity:1'));
 assert.ok(js.includes('class="srHatchRevealGO173 srPetRevealGO194"'));
 assert.ok(js.includes('class="srHatchRevealGO173 srFusionRevealGO174 srPetRevealGO194"'));
 assert.ok(js.includes('class="srHatchRevealGO173 srMountEvolutionGO175"'));
 assert.ok(js.includes('Familier ajouté à ta collection.'));
 assert.ok(js.includes('refund>0?'));
});
