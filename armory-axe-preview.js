/* Axe prototype: real 3D model and its rendered sprite. Visual only. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
if(q.get('swordPreview')!=='1')return;
const rig=window.SRWeaponRig;if(!rig?.htmlFor)return;
const demo=q.get('swordReference')==='1'&&q.get('axePreview')==='1';
const root=new URL('assets/armurerie-premium/',document.baseURI);
const art=new URL('Hache_COMBAT.webp',root).href,model=new URL('Hache_3D.glb',root).href;
const melee=new Set(['epee','hache','masse','dague']);
const equipped=()=>{try{return S.equipped?.arme||null;}catch(_){return null;}};
const isAxe=it=>!!it&&it.slot==='arme'&&it.weaponType==='hache'&&it.rarity==='LEGENDAIRE';
let ready=false;
const originalWeapon=weaponHTML,originalDraw=drawArena;
const eligible=(weapon,it)=>isAxe(it)&&weapon==='hache'||demo&&(!it||melee.has(weapon));
weaponHTML=function(weapon,color,attacking,t,size){
 if(ready&&eligible(weapon,equipped())){
  const html=rig.htmlFor('hache',art,color,attacking,t,size);
  if(html)return html;
 }
 return originalWeapon.apply(this,arguments);
};
drawArena=function(){
 const result=originalDraw.apply(this,arguments);
 if(!ready||document.hidden)return result;
 try{
  const hero=arenaNodes?.layer?.querySelector('[data-sr-unit-key="hero"]');
  const it=equipped();
  if(!hero||!eligible(it?.weaponType||'epee',it))return result;
  let layer=hero.querySelector(':scope > .srWeapon[data-sr-rig="hache"]');
  if(!layer){
   const html=rig.htmlFor('hache',art,'#e4b85e',combat.heroAttacking>0,performance.now(),parseFloat(hero.style.width)||64);
   if(html){hero.querySelector(':scope > .srWeapon')?.remove();hero.insertAdjacentHTML('beforeend',html);}
  }
  rig.syncHero(hero);
 }catch(e){window.__srAxePreviewError=String(e?.message||e);}
 return result;
};
let dialog=null,library=null;
function inspect(){
 if(dialog)return;
 const d=document.createElement('dialog');dialog=d;
 d.style.cssText='width:min(92vw,460px);max-height:88dvh;background:#101b2c;color:#f6e8c1;border:1px solid #d6ad61;border-radius:14px;padding:14px;box-sizing:border-box';
 d.innerHTML='<header style="display:flex;justify-content:space-between"><strong>HACHE · PROTOTYPE 3D</strong><button type="button" data-close>✕</button></header><div data-view style="height:min(55dvh,410px);background:#192639;border-radius:10px;margin:10px 0;overflow:hidden"></div><p data-info>Chargement du modèle…</p>';
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('close',()=>{d.remove();dialog=null;},{once:true});document.body.append(d);d.showModal();
 const view=d.querySelector('[data-view]'),info=d.querySelector('[data-info]');
 const fallback=document.createElement('img');fallback.src=art;fallback.style.cssText='width:100%;height:100%;object-fit:contain';view.append(fallback);
 if(!library)library=customElements.get('model-viewer')?Promise.resolve():import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js').then(()=>customElements.whenDefined('model-viewer')).catch(e=>{library=null;throw e;});
 library.then(()=>{
  if(dialog!==d)return;
  const v=document.createElement('model-viewer');v.style.cssText='width:100%;height:100%;display:block';
  for(const [k,val] of Object.entries({'camera-controls':'','touch-action':'pan-y','environment-image':'neutral','camera-orbit':'0deg 90deg 110%','field-of-view':'30deg','alt':'Prototype de hache Shadowreach'}))v.setAttribute(k,val);
  v.addEventListener('load',()=>{info.textContent='Glisse pour tourner le vrai modèle 3D.';});
  v.addEventListener('error',()=>{view.replaceChildren(fallback);info.textContent='Le modèle 3D n’a pas pu être chargé.';});
  view.replaceChildren(v);v.setAttribute('src',model);
 }).catch(()=>{if(dialog===d)info.textContent='Lecteur 3D indisponible. Le rendu fixe reste visible.';});
}
function mount(){
 if(!demo||!ready||document.getElementById('srAxeInspect'))return;
 const b=document.createElement('button');b.id='srAxeInspect';b.type='button';b.textContent='Hache prototype · 3D';
 b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);right:10px;z-index:9998;background:#15253b;color:#ffe4a0;border:1px solid #d6ad61;border-radius:8px;padding:8px 10px;font:600 12px system-ui';
 b.onclick=inspect;document.body.append(b);
}
const probe=new Image();probe.onload=()=>{ready=true;mount();};probe.src=art;
window.SRAxePreview={snapshot:()=>({ready,demo,active:ready&&eligible(equipped()?.weaponType||'epee',equipped())})};
})();
