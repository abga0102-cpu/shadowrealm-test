/* Optional 3D armory prototype pack. Gameplay, equipment and save data are read-only. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
if(q.get('swordPreview')!=='1')return;
const rig=window.SRWeaponRig;if(!rig?.profileFor)return;
const local=q.get('swordReference')==='1';
const root=new URL('assets/armurerie-premium/',document.baseURI);
const names={epee:'Épée',hache:'Hache',masse:'Masse',dague:'Dague',arc:'Arc',arbalete:'Arbalète',baton:'Bâton'};
const fileNames={epee:'Epee',hache:'Hache',masse:'Masse',dague:'Dague',arc:'Arc',arbalete:'Arbalete',baton:'Baton'};
const melee=new Set(['epee','hache','masse','dague']);
const registered=Object.keys(names).map(id=>({id,name:names[id],art:new URL(fileNames[id]+'_COMBAT.webp',root).href,model:new URL(fileNames[id]+(id==='epee'?'_60K.glb':'_3D.glb'),root).href,ready:false}));
const find=id=>registered.find(a=>a.id===id);
const equipped=()=>{try{return S.equipped?.arme||null;}catch(_){return null;}};
const eligible=it=>!!it&&it.slot==='arme'&&it.rarity==='LEGENDAIRE';
let selected=local?(q.get('armoryPreview')||(q.get('axePreview')==='1'?'hache':'')):'';
if(!find(selected))selected='';
function canDemo(id,it){
 if(!local||!id||id==='epee')return false;
 if(!it)return melee.has(id);
 return it.weaponType===id||(melee.has(id)&&melee.has(it.weaponType));
}
function target(weapon,it){
 const demo=find(selected);
 if(demo?.ready&&canDemo(selected,it))return demo;
 const actual=find(weapon);
 return eligible(it)&&it.weaponType===weapon&&actual?.ready&&weapon!=='epee'?actual:null;
}
// Ranged weapon angles and anchor motion are inherited from the actual
// combat renderer. Replace the old bottom-center origin with measured grip.
function rangedGeometry(old,size,p){
 if(!old||!(size>0)||!p)return null;
 const n=k=>parseFloat(old[k]);
 const left=n('left'),top=n('top'),width=n('width'),height=n('height');
 if(![left,top,width,height].every(Number.isFinite)||width<=0||height<=0)return null;
 const h=size*p.length,w=h*p.aspect;
 return {left:left+width/2-p.grip.x*w,top:top+height-p.grip.y*h,width:w,height:h,
 originX:p.grip.x*100,originY:p.grip.y*100,transform:old.transform||'none'};
}
const tpl=document.createElement('template');
function rangedHTML(old,asset,color,size){
 tpl.innerHTML=old;
 const node=tpl.content.querySelector('.srWeapon'),g=rangedGeometry(node?.style,size,rig.profileFor(asset.id));
 tpl.content.replaceChildren();if(!g)return null;
 const c=/^#[0-9a-f]{6}$/i.test(color)?color:'#e4b85e';
 const inner='position:absolute;left:'+g.left+'px;top:'+g.top+'px;width:'+g.width+'px;height:'+g.height+'px;transform-origin:'+g.originX+'% '+g.originY+'%;transform:'+g.transform;
 return '<div class="srWeapon" data-sr-ranged-rig="'+asset.id+'" style="position:absolute;inset:0;z-index:6;pointer-events:none;transform-origin:50% 92%"><div style="'+inner+'"><img src="'+asset.art+'" style="width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 0 3px '+c+'99)"></div></div>';
}
const originalWeapon=weaponHTML,originalDraw=drawArena;
weaponHTML=function(weapon,color,attacking,t,size){
 const old=originalWeapon.apply(this,arguments),asset=target(weapon,equipped());
 if(!asset)return old;
 return (melee.has(asset.id)?rig.htmlFor(asset.id,asset.art,color,attacking,t,size):rangedHTML(old,asset,color,size))||old;
};
drawArena=function(){
 const result=originalDraw.apply(this,arguments);
 if(document.hidden)return result;
 try{
  const hero=arenaNodes?.layer?.querySelector('[data-sr-unit-key="hero"]'),it=equipped();
  if(!hero)return result;
  const asset=target(it?.weaponType||'epee',it);
  if(!asset)return result;
  const body=hero.querySelector(':scope > img');
  if(!body)return result;
  let layer=hero.querySelector(':scope > [data-sr-rig="'+asset.id+'"],:scope > [data-sr-ranged-rig="'+asset.id+'"]');
  if(!layer&&melee.has(asset.id)){
   const html=rig.htmlFor(asset.id,asset.art,'#e4b85e',combat.heroAttacking>0,performance.now(),parseFloat(hero.style.width)||64);
   if(html){hero.querySelector(':scope > .srWeapon')?.remove();hero.insertAdjacentHTML('beforeend',html);layer=hero.querySelector(':scope > [data-sr-rig="'+asset.id+'"]');}
  }
  if(layer){if(melee.has(asset.id))rig.syncHero(hero);else layer.style.transform=body.style.transform||'none';}
 }catch(e){window.__srArmoryPreviewError=String(e?.message||e);}
 return result;
};
// Use the game's active equipment rarity ladder, not the historical save ladder.
const rarityIds=EQUIP_FORGE_RARITY_ORDER.slice();
const axeShapes=new Set(['COMMUN','PEU_COMMUN','RARE','EPIQUE','HEROIQUE','MYTHIQUE','ARTEFACT','LEGENDAIRE','IMMORTEL','DIVIN']);
function rarityView(asset,tier,shapes=false){
 if(shapes&&asset.id==='hache'&&rarityIds.includes(tier)&&axeShapes.has(tier))return {art:new URL('Hache_Forme_'+tier+'.svg',root).href,model:new URL('Hache_Forme_'+tier+'.glb',root).href,variant:null,shape:true};
 if(shapes&&asset.id==='epee'&&rarityIds.includes(tier)&&tier!=='LEGENDAIRE')return {art:new URL('Epee_Forme_'+tier+'.webp',root).href,model:new URL('Epee_Forme_'+tier+'.glb',root).href,variant:null,shape:true};
 if(!rarityIds.includes(tier)||tier==='LEGENDAIRE')return {art:asset.art,model:asset.model,variant:null};
 const prefix=fileNames[asset.id];
 return {art:new URL(prefix+'_'+tier+'.webp',root).href,model:new URL(prefix+'_RARITIES.glb',root).href,variant:tier};
}
let dialog=null,library=null,viewGeneration=0;
function inspect(){
 if(dialog)return;
 const d=document.createElement('dialog');dialog=d;
 d.style.cssText='width:min(94vw,480px);max-height:92dvh;overflow:auto;background:#101b2c;color:#f6e8c1;border:1px solid #d6ad61;border-radius:14px;padding:14px;box-sizing:border-box';
 d.innerHTML='<header style="display:flex;justify-content:space-between"><strong>ARMURERIE · 7 MODÈLES 3D</strong><button type="button" data-close>✕</button></header><div data-tabs style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px"></div><label style="display:block;margin:10px 0;color:#e5d6b3;font-size:12px">Rareté visuelle <select data-rarity style="width:100%;margin-top:5px;padding:8px;background:#253149;color:white;border:1px solid #d6ad61;border-radius:7px"></select></label><label data-shape-label style="display:block;margin:8px 0;font-size:12px"><input type="checkbox" data-shapes checked> Nouvelles silhouettes 3D (prototypes)</label><h3 data-title style="margin:10px 0"></h3><div data-view style="height:min(48dvh,350px);min-height:180px;background:#192639;border-radius:10px;overflow:hidden"></div><p data-info role="status" style="font-size:12px"></p><button type="button" data-test style="width:100%;padding:10px">Tester en combat</button><button type="button" data-stop style="width:100%;padding:9px;margin-top:6px">Revenir à l’arme équipée</button>';
 d.querySelector('[data-close]').onclick=()=>d.close();
 d.addEventListener('close',()=>{viewGeneration++;d.remove();dialog=null;},{once:true});document.body.append(d);d.setAttribute('aria-label','Armurerie 3D');d.showModal();
 const view=d.querySelector('[data-view]'),info=d.querySelector('[data-info]'),tabs=d.querySelector('[data-tabs]'),test=d.querySelector('[data-test]');
 const rarity=d.querySelector('[data-rarity]');
 for(const id of rarityIds){const option=document.createElement('option');option.value=id;option.textContent=RARITY[id]?.label||id;rarity.append(option);}
 rarity.value='LEGENDAIRE';
 const shapes=d.querySelector('[data-shapes]');
 shapes.onchange=()=>show(current);
 let current=find(selected)||find('epee');
 rarity.onchange=()=>show(current);
 function show(asset){
  current=asset;const g=++viewGeneration,tier=rarity.value,skin=rarityView(asset,tier,shapes.checked);
  d.querySelector('[data-shape-label]').hidden=asset.id!=='epee'&&asset.id!=='hache';
  d.querySelector('[data-title]').textContent=asset.name+' · '+(RARITY[tier]?.label||tier)+(skin.shape?' · nouvelle silhouette':skin.variant?' · essai matériaux':asset.id==='epee'?' · modèle validé':' · prototype');
  for(const button of tabs.children)button.setAttribute('aria-pressed',String(button.dataset.id===asset.id));
  test.disabled=!!skin.shape||!!skin.variant||!asset.ready||!canDemo(asset.id,equipped());
  const hint=skin.shape?'Prototype de géométrie distincte, non équipé en combat.':skin.variant?'Matériaux expérimentaux, silhouette identique. '+(asset.id==='epee'?'Aperçu 3D simplifié 12k. ':'')+'Combat désactivé pour ce coloris.':asset.id==='epee'?'Test de l’épée disponible dans la forge.':test.disabled?'Équipe une arme compatible pour le test en combat.':'Test cosmétique uniquement, sans changement de statistiques.';
  // Inspection must not depend on the presence of a combat sprite.
  const fallback=document.createElement('img');fallback.alt=asset.name+' · '+(RARITY[tier]?.label||tier);fallback.onerror=()=>{if(g!==viewGeneration)return;fallback.onerror=null;fallback.alt='Rendu 2D indisponible';if(view.contains(fallback))info.textContent='Rendu 2D indisponible. '+hint;};fallback.style.cssText='width:100%;height:100%;object-fit:contain';view.replaceChildren(fallback);info.textContent=hint;if(skin.art)fallback.src=skin.art;else fallback.alt='Rendu 2D pas encore produit';
  if(!library)library=customElements.get('model-viewer')?Promise.resolve():import('https://cdn.jsdelivr.net/npm/@google/model-viewer@4.0.0/dist/model-viewer.min.js').then(()=>customElements.whenDefined('model-viewer')).catch(e=>{library=null;throw e;});
  library.then(()=>{
   if(dialog!==d||g!==viewGeneration)return;
   const v=document.createElement('model-viewer');v.style.cssText='width:100%;height:100%;display:block';
   for(const [k,val] of Object.entries({'camera-controls':'','touch-action':'pan-y','environment-image':'neutral','camera-orbit':'0deg 90deg 110%','field-of-view':'30deg','alt':asset.name+' Shadowreach'}))v.setAttribute(k,val);
   v.addEventListener('load',()=>{if(g!==viewGeneration)return;if(skin.variant&&!v.availableVariants?.includes(skin.variant)){view.replaceChildren(fallback);info.textContent='Variante 3D indisponible. '+hint;return;}info.textContent='Glisse pour tourner le modèle 3D. '+hint;});
   v.addEventListener('error',()=>{if(g===viewGeneration){view.replaceChildren(fallback);info.textContent='3D indisponible. '+(!skin.art||(fallback.complete&&fallback.naturalWidth===0)?'Rendu 2D indisponible. ':'Aperçu 2D si disponible. ')+hint;}});
   if(skin.variant)v.setAttribute('variant-name',skin.variant);
   view.replaceChildren(v);v.setAttribute('src',skin.model);
  }).catch(()=>{if(dialog===d&&g===viewGeneration)info.textContent='Lecteur 3D indisponible. '+hint;});
 }
 registered.forEach(asset=>{const b=document.createElement('button');b.type='button';b.dataset.id=asset.id;b.textContent=asset.name;b.onclick=()=>show(asset);tabs.append(b);});
 test.onclick=()=>{if(!test.disabled&&rarity.value==='LEGENDAIRE'&&current.ready&&canDemo(current.id,equipped())){selected=current.id;d.close();}};
 d.querySelector('[data-stop]').onclick=()=>{selected='';d.close();};
 show(current);
}
function mount(){
 if(!local||document.getElementById('srAxeInspect'))return;
 const b=document.createElement('button');b.id='srAxeInspect';b.type='button';b.textContent='Armurerie · 7 armes 3D';
 b.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 92px);right:10px;z-index:9998;background:#15253b;color:#ffe4a0;border:1px solid #d6ad61;border-radius:8px;padding:8px 10px;font:600 12px system-ui';
 b.onclick=inspect;document.body.append(b);
}
mount();
for(const a of registered){const probe=new Image();probe.onload=()=>{a.ready=true;};probe.src=a.art;}
window.SRArmoryPreview={snapshot:()=>({selected,available:registered.filter(a=>a.ready).map(a=>a.id),compatible:canDemo(selected,equipped())}),rangedGeometry,rarityView};
})();
