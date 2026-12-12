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
test('120 frame changes keep the permanent fighter decorations, update bars and preserve weapon sprites',()=>{
 const unit=(id,src,weapon,aura=true,hp=100)=>new Node('DIV',{'data-fighter-go141':id},[new Node('DIV',{class:'ushadow'}),...(aura?[new Node('DIV',{class:'aura',style:'opacity:'+hp/100})]:[]),new Node('IMG',{src}),...(weapon?[new Node('DIV',{class:'srWeapon'},[new Node('IMG',{src:weapon})])]:[]),new Node('DIV',{class:'hpMini'},[new Node('I',{style:'width:'+hp+'%'})]),new Node('DIV',{class:'foeTag'},[],String(hp))]);
 let next;const doc={createElement(){return {set innerHTML(v){this.content=new Node('TEMPLATE',{},next)},content:null}}};
 const reconcile=new Function('document','imgReady','preloadImg',code+'\nreturn reconcileArenaGO141;')(doc,s=>s!=='cold',()=>{});
 const hero=unit('hero','hero','axe'),layer=new Node('DIV',{},[hero]);const original=[...hero.children],bar=original[4].children[0];
 for(let i=0;i<120;i++){next=[unit('hero',i%2?'attack':'cold','axe',true,i)];reconcile(layer,'');assert.equal(layer.children[0],hero);assert.ok(hero.children.every((n,j)=>n===original[j]));assert.equal(hero.children[4].children[0],bar);assert.equal(bar.a.style,'width:'+i+'%');assert.equal(hero.children[5].textContent,String(i));assert.notEqual(hero.children[2].a.src,'cold')}
 next=[unit('hero','hero','sword',false,80)];reconcile(layer,'');assert.ok(!hero.children.includes(original[1]));assert.equal(hero.children[2].children[0].a.src,'sword');assert.equal(hero.children[3],original[4]);
 next=[unit('hero','hero',null,true,20)];reconcile(layer,'');assert.equal(hero.children[1].a.class,'aura');assert.equal(hero.querySelector(':scope > .srWeapon'),null);assert.equal(hero.children[3].children[0],bar);
});