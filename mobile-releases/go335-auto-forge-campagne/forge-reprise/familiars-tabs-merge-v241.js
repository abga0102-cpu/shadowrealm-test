/* Shadowreach V241 — Familiers : 3 onglets cohérents.
   - Supprime l'onglet « Plus ».
   - Fusion intégrée sous Collection.
   - Accélérateurs intégrés sous Œufs.
   - Aucun MutationObserver, aucun changement économie/sauvegarde/gameplay. */
(function(){
  'use strict';
  if(window.__srFamTabsMergeV241)return;
  window.__srFamTabsMergeV241=true;
  if(typeof SCREENS==='undefined'||!SCREENS||typeof SCREENS.familiers!=='function')return;

  var base=SCREENS.familiers;

  function accelRow(e){
    return '<div class="fam240Accel"><span style="color:'+RARITY[e.rarity].c+'">'+RARITY[e.rarity].label+' · '+fmtTime(Math.max(0,(e.hatchEnd-Date.now())/1000))+'</span><div>'+runeFinishButtonGO130("egg:"+e.id)+'</div></div>';
  }

  function fusionBlock(){
    var rarities=PET_RARITY_ORDER.filter(function(r){return petFusionPlanGO264(S,r).valid;});
    return '<section class="fam241Integrated"><div class="fam240MiniHead">Fusion</div><p class="famProgHint254">Les renforts équipés sont protégés.</p><div class="fam240Fusion">'+rarities.map(function(r){
      var plan=petFusionPlanGO264(S,r),protectedCount=plan.protectedPets.length;
      return '<div><span style="color:'+RARITY[r].c+'">'+RARITY[r].label+' · '+plan.available+'/'+plan.need+' disponibles'+(protectedCount?' · '+protectedCount+' protégé'+(protectedCount>1?'s':''):'')+'</span>'+
        btn('Voir la fusion',{small:true,cls:plan.core?'purple':'ghost',act:'previewPetFusion264',arg:r,style:'width:auto;min-height:44px;padding:4px 8px;font-size:12px'})+'</div>';
    }).join('')+'</div><p class="famProgHint254">Légendaire et Divin ne se fusionnent pas.</p></section>';

  }

  function acceleratorBlock(){
    var active=eggsHatching(S).filter(function(e){return e.hatchEnd>Date.now();});
    return '<section class="fam241Integrated"><div class="fam240MiniHead">Fin immédiate · Rubis</div>'+
      (active.length?active.map(accelRow).join(''):'<div class="fam240Empty compact">Aucune éclosion active.</div>')+'</section>';
  }

  SCREENS.familiers=function(){
    var html=base();
    var tpl=document.createElement('template');
    tpl.innerHTML=html;
    var root=tpl.content.querySelector('.famScroll240');
    if(!root)return html;

    var plus=root.querySelector('[data-fam240-tab="utility"]');
    if(plus)plus.remove();
    var tabs=root.querySelector('.fam240Tabs');
    if(tabs)tabs.classList.add('fam241ThreeTabs');

    var activeTab=root.querySelector('.fam240Tab.on');
    var id=activeTab&&activeTab.getAttribute('data-fam240-tab');
    var scroll=root.querySelector('.fam240Body .fam240Scroll');
    if(scroll){
      var spacer=scroll.querySelector('.fam240BottomSpace');
      var wrap=document.createElement('div');
      if(id==='collection')wrap.innerHTML=fusionBlock();
      else if(id==='eggs')wrap.innerHTML=acceleratorBlock();
      if(wrap.firstElementChild)scroll.insertBefore(wrap.firstElementChild,spacer||null);
    }
    return tpl.innerHTML;
  };

  var style=document.createElement('style');
  style.id='famTabsMergeV241Style';
  style.textContent=`
.fam240Tabs.fam241ThreeTabs{grid-template-columns:repeat(3,minmax(0,1fr))!important}
.fam241Integrated{margin-top:12px;padding-top:10px;border-top:1px solid rgba(215,174,88,.20)}
.fam241Integrated .fam240MiniHead{margin-bottom:6px;color:var(--goldLit);font:900 10px var(--fd)}
.fam241Integrated .fam240Fusion{padding-bottom:2px}
`;
  document.head.appendChild(style);
})();