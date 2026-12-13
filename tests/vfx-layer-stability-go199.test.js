const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('function patchArenaNodeGO141'),src.indexOf('/* ---- the per-frame arena draw ---- */'));
class Node{
 constructor(tag,attrs={},children=[],text=''){this.tagName=tag;this.a={...attrs};this.children=[];this.parentNode=null;this.complete=true;this.naturalWidth=32;this.textContent=text;children.forEach(x=>this.appendChild(x))}
 get attributes(){return Object.entries(this.a).map(([name,value])=>({name,value}))}getAttribute(k){return this.a[k]??null}hasAttribute(k){return k in this.a}setAttribute(k,v){this.a[k]=String(v)}removeAttribute(k){delete this.a[k]}
 get firstElementChild(){return this.children[0]??null}get nextElementSibling(){const p=this.parentNode;return p?p.children[p.children.indexOf(this)+1]??null:null}
 remove(){const p=this.parentNode;if(p){p.children.splice(p.children.indexOf(this),1);this.parentNode=null}}
 appendChild(n){this.insertBefore(n,null)}
 insertBefore(n,c){if(n===c)return;n.remove();const i=c?this.children.indexOf(c):this.children.length;if(i<0)throw Error('bad cursor');this.children.splice(i,0,n);n.parentNode=this;return n}
 querySelector(q){return this.children.find(x=>q===':scope > .srWeapon'?x.a.class==='srWeapon':x.tagName==='IMG')??null}
}

test('GO199 effect nodes survive 120 frames, update styles and retire when effects end',()=>{
 const make=(opacity,extra=false)=>new Node('DIV',{class:'vfx','data-skill-vfx-go199':'1'},[new Node('DIV',{style:'opacity:'+opacity}),new Node('DIV',{style:'opacity:'+opacity/2}),...(extra?[new Node('DIV',{style:'opacity:.2'})]:[])]);
 let fresh=[];const doc={createElement(){return {set innerHTML(v){this.content=new Node('TEMPLATE',{},fresh)},content:null}}};
 const reconcile=new Function('document','imgReady','preloadImg',code+';return reconcileArenaGO141')(doc,()=>true,()=>{});
 const effect=make(1),layer=new Node('DIV',{},[effect]),original=[...effect.children];
 for(let i=0;i<120;i++){
  const opacity=i/120;fresh=[make(opacity)];reconcile(layer,'');
  assert.equal(layer.children[0],effect);assert.equal(effect.children[0],original[0]);assert.equal(effect.children[1],original[1]);assert.equal(original[0].a.style,'opacity:'+opacity);
 }
 fresh=[make(.3,true)];reconcile(layer,'');assert.notEqual(layer.children[0],effect);assert.equal(layer.children[0].children.length,3);
 fresh=[];reconcile(layer,'');assert.equal(layer.children.length,0);
 assert.ok(src.includes('class="vfx" data-skill-vfx-go199="1"'));
});
