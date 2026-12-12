const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const helpers=src.slice(src.indexOf('/* GO183: retain keyed'),src.indexOf('function reconcileArenaGO141'));
const patcher=src.slice(src.indexOf('function patchArenaNodeGO141'),src.indexOf('/* GO145'));
const {age,key,patch}=new Function(patcher+helpers+';return {age:arenaFloatAgeGO183,key:arenaFloatKeyGO183,patch:patchArenaEffectGO183}')();
function node(tag,attrs={},children=[],text=''){
 const values={...attrs};
 return {tagName:tag,children,textContent:text,get attributes(){return Object.entries(values).map(([name,value])=>({name,value}))},getAttribute:k=>values[k]??null,hasAttribute:k=>Object.hasOwn(values,k),setAttribute(k,v){values[k]=v},removeAttribute(k){delete values[k]}};
}
test('float age ignores expired and invalid values and clamps future timestamps',()=>{
 assert.equal(age(1000,1000),0);assert.equal(age(1000,1450),0.5);assert.equal(age(1000,1900),null);assert.equal(age(2000,1900),0);assert.equal(age(NaN,1000),null);
 assert.equal(key({id:42,born:1000}),'42:1000');assert.equal(key({born:1000}),null);assert.notEqual(key({id:42,born:1000}),key({id:42,born:1001}));
});
test('retains the floating label and number while updating styles and text',()=>{
 const label=node('SPAN',{class:'fLbl'},[],'CRITIQUE !'),num=node('SPAN',{class:'fVal'},[],'-10');
 const live=node('DIV',{class:'float',style:'opacity:1'},[label,num]);
 const fresh=node('DIV',{class:'float',style:'opacity:.5'},[node('SPAN',{class:'fLbl'},[],'CRITIQUE !'),node('SPAN',{class:'fVal'},[],'-11')]);
 assert.equal(patch(live,fresh),live);assert.equal(live.children[0],label);assert.equal(live.children[1],num);assert.equal(num.textContent,'-11');assert.equal(live.getAttribute('style'),'opacity:.5');
 const incompatible=node('DIV',{class:'float'},[node('SPAN',{class:'fVal'},[],'+5')]);assert.equal(patch(live,incompatible),incompatible);assert.equal(patch(null,fresh),fresh);
});
test('impact nodes retain identity and update opacity',()=>{
 const live=node('DIV',{class:'slash','data-impact-go183':'1',style:'opacity:1'});
 const fresh=node('DIV',{class:'slash','data-impact-go183':'1',style:'opacity:.4'});
 assert.equal(patch(live,fresh),live);assert.equal(live.getAttribute('style'),'opacity:.4');
 assert.ok(src.includes('floats.delete(key)'));assert.ok(src.includes('if(age===null)return;'));
});
