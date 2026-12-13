const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('function patchArenaNodeGO141'),src.indexOf('/* ---- the per-frame arena draw ---- */'));
const health=new Function(src.slice(src.indexOf('/* GO203: bound'),src.indexOf('function drawArena()'))+';return arenaHealthPercentGO203')();
class Node{
 constructor(tag,attrs={},children=[],text=''){this.tagName=tag;this.a={...attrs};this.children=[];this.parentNode=null;this.complete=true;this.naturalWidth=32;this.textContent=text;children.forEach(x=>this.appendChild(x))}
 get attributes(){return Object.entries(this.a).map(([name,value])=>({name,value}))}getAttribute(k){return this.a[k]??null}hasAttribute(k){return k in this.a}setAttribute(k,v){this.a[k]=String(v)}removeAttribute(k){delete this.a[k]}
 get firstElementChild(){return this.children[0]??null}get nextElementSibling(){const p=this.parentNode;return p?p.children[p.children.indexOf(this)+1]??null:null}
 remove(){const p=this.parentNode;if(p){p.children.splice(p.children.indexOf(this),1);this.parentNode=null}}
 appendChild(n){this.insertBefore(n,null)}
 insertBefore(n,c){if(n===c)return;n.remove();const i=c?this.children.indexOf(c):this.children.length;if(i<0)throw Error('bad cursor');this.children.splice(i,0,n);n.parentNode=this;return n}
 querySelector(q){return this.children.find(x=>q===':scope > .srWeapon'?x.a.class==='srWeapon':x.tagName==='IMG')??null}
}

test('GO203 projectiles retain identity and image through movement, but retire or replace changed art',()=>{
 const make=(id,x,art)=>new Node('DIV',{class:'proj','data-projectile-go203':String(id),style:'left:'+x+'px'},art?[new Node('IMG',{src:art})]:[]);
 let fresh=[];const doc={createElement(){return {set innerHTML(v){this.content=new Node('TEMPLATE',{},fresh)},content:null}}};
 const reconcile=new Function('document','imgReady','preloadImg',code+';return reconcileArenaGO141')(doc,()=>true,()=>{});
 const p=make(1,0,'arrow.png'),q=make(2,0,null),layer=new Node('DIV',{},[p,q]),img=p.children[0];
 for(let i=0;i<120;i++){fresh=[make(1,i,'arrow.png'),make(2,i,null)];reconcile(layer,'');assert.equal(layer.children[0],p);assert.equal(p.children[0],img);assert.equal(layer.children[1],q);assert.equal(p.a.style,'left:'+i+'px');}
 fresh=[make(1,121,'magic.png')];reconcile(layer,'');assert.notEqual(layer.children[0],p);assert.equal(layer.children[0].children[0].a.src,'magic.png');assert.equal(layer.children.length,1);
 fresh=[];reconcile(layer,'');assert.equal(layer.children.length,0);
});
test('GO203 health bar geometry is finite and bounded',()=>{
 for(const [hp,max,expected] of [[50,100,50],[150,100,100],[-5,100,0],[1,0,0],[NaN,100,0],[100,Infinity,0]])assert.equal(health(hp,max),expected);
 assert.ok(src.includes('arenaHealthPercentGO203(c.heroHP,c.heroMaxHP)'));assert.ok(src.includes('arenaHealthPercentGO203(e.hp,e.maxHP)'));
});
