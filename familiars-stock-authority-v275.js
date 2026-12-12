/* SHADOWREACH V275 — Egg stock authority
   Fixes V274 being superseded by the later async Familiar renderer stack.
   - Stored eggs: strongest rarity first.
   - Summon x1/x10 controls live inside the Eggs tab.
   - Duplicate summon controls are removed from Progression.
   UI-only: costs, rates, timers, save format and hatch mechanics are untouched. */
(function(){
'use strict';
if(window.__srFamStockAuthorityV275)return;
window.__srFamStockAuthorityV275=true;

function install(){
  if(typeof SCREENS==='undefined'||!SCREENS||typeof SCREENS.familiers!=='function')return false;
  /* Wait for the final Familiar renderer chain (V240 + V241) so this layer
     cannot be overwritten a few milliseconds later. */
  if(!window.__srFamScrollLayoutV240||!window.__srFamTabsMergeV241)return false;
  if(SCREENS.familiers.__srFamStockAuthorityV275)return true;

  var base=SCREENS.familiers;
  function rank(r){return typeof PET_RARITY_ORDER!=='undefined'?PET_RARITY_ORDER.indexOf(r):-1;}
  function storedStockSummary(stored){
    var counts=new Map();
    stored.forEach(function(e){if(e&&typeof e.rarity==='string')counts.set(e.rarity,(counts.get(e.rarity)||0)+1);});
    return Array.from(counts,function(pair){return {rarity:pair[0],count:pair[1]};}).sort(function(a,b){return rank(b.rarity)-rank(a.rarity);});
  }
  function storedCardPairs(cards,stored){
    var byId=new Map(),duplicates=new Set();
    stored.forEach(function(e){if(!e||e.id==null)return;var id=String(e.id);if(byId.has(id))duplicates.add(id);else byId.set(id,e);});
    return cards.map(function(node,i){
      var button=node.querySelector('[data-act="startEgg"]'),id=button&&button.getAttribute('data-arg');
      return {node:node,egg:id!=null&&!duplicates.has(id)?byId.get(id):null,i:i};
    }).sort(function(a,b){return rank(b.egg&&b.egg.rarity)-rank(a.egg&&a.egg.rarity)||a.i-b.i;});
  }
  function stockPanel(stored){
    var summary=storedStockSummary(stored);
    var used=eggsHatching(S).length,ready=eggsHatching(S).filter(function(e){return e.hatchEnd<=Date.now();}).length;
    return '<div class="fam275Stock"><b>Œufs en stock · '+stored.length+'</b><div class="tiny mt4">Éclosions : '+used+'/'+S.eggSlots+(used>=S.eggSlots?' · '+(ready?'Récupère un œuf prêt pour libérer une place.':'Tous les emplacements sont occupés.'):' · Emplacement libre')+'</div>'+
      (summary.length?'<div class="fam275StockCounts">'+summary.map(function(row){
        var info=typeof RARITY!=='undefined'&&Object.prototype.hasOwnProperty.call(RARITY,row.rarity)?RARITY[row.rarity]:null;
        return '<span>'+esc(info?info.label:'Autre')+' <b>×'+row.count+'</b></span>';
      }).join('')+'</div>':'')+'</div>';
  }
  function summonPanel(){
    var cost=Number(typeof PET_SUMMON_COST!=='undefined'?PET_SUMMON_COST:0)||0;
    return '<section class="fam275Summon">'+
      '<div class="fam275SummonHead"><b>Invoquer des œufs</b><span>'+ic('essence',10)+' '+fmt(S.essence||0)+'</span></div>'+
      '<div class="row gap6">'+
      btn(ic('egg',12)+' Invoquer · '+cost,{small:true,act:'summonEgg',arg:1,dis:(S.essence||0)<cost})+
      btn('x10 · '+(cost*10),{small:true,act:'summonEgg',arg:10,dis:(S.essence||0)<cost*10,style:'max-width:100px'})+
      '</div></section>';
  }

  function renderV275(){
    var html=base();
    try{
      var tpl=document.createElement('template');tpl.innerHTML=html;
      var root=tpl.content.querySelector('.famScroll240');
      if(!root)return html;
      var active=root.querySelector('.fam240Tab.on');
      var tab=active&&active.getAttribute('data-fam240-tab');
      var scroll=root.querySelector('.fam240Body .fam240Scroll');
      if(!scroll)return html;

      if(tab==='eggs'){
        var grid=scroll.querySelector('.fam240StoredGrid');
        if(grid){
          var stored=typeof eggsStored==='function'?eggsStored(S):[];
          var cards=Array.prototype.slice.call(grid.querySelectorAll(':scope > .fam240Stored'));
          var pairs=storedCardPairs(cards,stored);
          pairs.forEach(function(p){grid.appendChild(p.node);});
          var holder=document.createElement('div');holder.innerHTML=summonPanel();
          if(holder.firstElementChild)scroll.insertBefore(holder.firstElementChild,grid);
          var stockHolder=document.createElement('div');stockHolder.innerHTML=stockPanel(stored);
          if(stockHolder.firstElementChild)scroll.insertBefore(stockHolder.firstElementChild,grid);
        }
      }else if(tab==='progress'){
        var summonBtns=scroll.querySelectorAll('[data-act="summonEgg"]');
        summonBtns.forEach(function(b){
          var row=b.closest('.row');
          if(row)row.remove();else b.remove();
        });
      }
      return tpl.innerHTML;
    }catch(_){return html;}
  }
  renderV275.__srFamStockAuthorityV275=true;
  SCREENS.familiers=renderV275;

  if(!document.getElementById('famStockAuthorityV275Style')){
    var st=document.createElement('style');st.id='famStockAuthorityV275Style';st.textContent=`
.fam275Summon{margin:2px 0 8px;padding:8px;border:1px solid rgba(232,180,74,.34);border-radius:10px;background:linear-gradient(145deg,#18170f,#101827)}
.fam275SummonHead{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px}.fam275SummonHead b{font:900 10px var(--fd);color:var(--goldLit)}.fam275SummonHead span{font-size:8px;color:#ffc29b;font-weight:800}
.fam275Stock{margin:0 0 8px;padding:7px 8px;border:1px solid rgba(232,180,74,.22);border-radius:8px;font-size:10px;color:var(--text)}.fam275StockCounts{display:flex;flex-wrap:wrap;gap:4px 8px;margin-top:5px}.fam275StockCounts span{font-size:9px;color:var(--textDim);white-space:nowrap}.fam275StockCounts b{color:var(--goldLit)}
`;
    document.head.appendChild(st);
  }
  if(typeof render==='function')render();
  return true;
}

var tries=0;
(function waitFinal(){
  if(install())return;
  if(++tries<120)setTimeout(waitFinal,50);
})();
})();