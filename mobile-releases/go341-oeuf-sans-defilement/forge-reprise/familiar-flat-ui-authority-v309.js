/* SHADOWREACH V309 · Familiar presentation authority
   Keeps the approved flat-stat Familiar model while owning the final visual pass.

   The late Familiar UI stack (V234/V240/V241/V275...) can finish loading after
   the static progression authorities. V309 therefore remains the final bounded
   presentation wrapper and now gives the live Familiar screen one coherent,
   premium layout without changing gameplay or replacing existing actions.

   Presentation responsibilities:
   - removes every retired Apple control/counter and inert Familiar level;
   - displays the authoritative flat DGT/PV contribution from V305;
   - exposes the Familiar's existing elemental effect (including attack speed);
   - keeps Collection, Eggs, Progression, summon, hatch, accelerator, fusion,
     rates and equip actions intact while reorganising them visually;
   - adapts the three-panel desktop composition to a natural mobile layout;
   - tolerates the asynchronous Familiar renderer chain and reclaims final
     presentation ownership only when SCREENS.familiers actually changes.

   No economy, save schema, owned Familiar, rarity, fusion or combat value changes. */
(function(){'use strict';
if(window.__srFamiliarFlatUIV309)return;
window.__srFamiliarFlatUIV309=true;

var installs=0,lastOwner=null;

function activePet(){try{return (S.pets||[]).find(function(p){return p&&p.id===S.activePetId;})||null;}catch(_){return null;}}
function flatStats(p){if(!p)return {damage:0,hp:0};try{if(typeof window.__srPetContributionGO124==='function')return window.__srPetContributionGO124(p,S);if(typeof window.__srV305PetStats==='function')return window.__srV305PetStats(p,S);if(typeof window.__srV286PetStats==='function')return window.__srV286PetStats(p,S);}catch(_){ }return {damage:0,hp:0};}
function compact(n){n=Math.max(0,Math.round(Number(n)||0));try{if(typeof fmt==='function')return fmt(n);}catch(_){ }try{return new Intl.NumberFormat('fr-FR').format(n);}catch(_){return String(n);}}
function safeText(v){try{if(typeof esc==='function')return esc(String(v==null?'':v));}catch(_){ }return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
function rarityInfo(p){try{return RARITY[p.rarity]||{label:String((p&&p.rarity)||''),c:'#9fb0c8'};}catch(_){return {label:String((p&&p.rarity)||''),c:'#9fb0c8'};}}
function rarityLabel(p){return rarityInfo(p).label;}
function petById(id){try{return (S.pets||[]).find(function(p){return p&&p.id===id;})||null;}catch(_){return null;}}
function starsLabel(){var st=0;try{st=Math.max(0,Math.floor(Number(S.stars&&S.stars.pet)||0));}catch(_){ }return st>0?' · '+st+'★':'';}
function sortedPets(){try{return (S.pets||[]).slice().sort(function(a,b){var ar=typeof PET_RARITY_ORDER!=='undefined'?PET_RARITY_ORDER.indexOf(a.rarity):-1;var br=typeof PET_RARITY_ORDER!=='undefined'?PET_RARITY_ORDER.indexOf(b.rarity):-1;return br-ar;});}catch(_){return [];}}
function markStats(node,ps,mode){if(!node)return;node.setAttribute('data-fam-flat-damage',String(Math.round(ps.damage||0)));node.setAttribute('data-fam-flat-hp',String(Math.round(ps.hp||0)));if(mode==='compact')node.innerHTML='<b>'+ic('sword',9)+' +'+compact(ps.damage)+' DGT</b><i>'+ic('heart',9)+' +'+compact(ps.hp)+' PV</i>';else if(mode==='legacy')node.innerHTML='<b>'+ic('sword',12)+' +'+compact(ps.damage)+' DGT</b><b>'+ic('heart',12)+' +'+compact(ps.hp)+' PV</b>';else node.innerHTML='<b>'+ic('sword',11)+' +'+compact(ps.damage)+' DGT</b><b>'+ic('heart',11)+' +'+compact(ps.hp)+' PV</b>';}
function rewriteLevelNode(node,p){if(node&&p)node.textContent=rarityLabel(p)+starsLabel();}
function elementInfo(p){try{return petElement(p)||{id:'normal',label:'Normal',c:'#9fb0c8',icon:'paw',desc:''};}catch(_){return {id:'normal',label:'Normal',c:'#9fb0c8',icon:'paw',desc:''};}}
function elementIcon(el,size){try{return ic(el.icon||'paw',size||14);}catch(_){return '◆';}}
function shortEffectGO299(el){
 var labels={normal:"+10 % aux dégâts du familier",feu:"Brûle les ennemis chaque seconde",glace:"Attaques ennemies ralenties de 12 %",electrique:"+8 % de vitesse d’attaque",toxique:"Ennemis : +10 % de dégâts subis"};
 return labels[el.id]||el.desc||"Aucun effet supplémentaire";
}
function nextFamiliarGO299(tab){
 var now=Date.now(),hatching=eggsHatching(S),ready=hatching.find(function(e){return e.hatchEnd<=now;});
 var stored=eggsStored(S),ids=petTeamIdsGO123(S),capacity=petSlotCapacityGO124(S),owned=(S.pets||[]).length;
 var heading,text,action='',tabLink='<button type="button" class="btn sm blue" data-fam240-tab="eggs">Voir mes œufs</button>';
 if(ready){heading="Ton œuf est prêt";text="Récupère ton nouveau familier.";action=btn("Faire éclore",{small:true,cls:"green",act:"collectEgg",arg:ready.id});}
 else if(owned>ids.length&&ids.length<capacity){heading=ids.length?"Ajoute un renfort":"Équipe ton premier familier";text="Choisis un emplacement puis un familier.";action=btn("Voir mon équipe",{small:true,cls:"blue",act:"scrollFamiliarTeamGO299"});}
 else if(stored.length&&hatching.length<Number(S.eggSlots)){heading="Mets un œuf à éclore";text="Choisis un œuf de ta réserve.";action=tab==='eggs'?'':tabLink;}
 else if(hatching.length){heading="Éclosion en cours";text="Reviens quand l’œuf est prêt.";action=tab==='eggs'?'':tabLink;}
 else if(stored.length){heading="Œufs en réserve";text="Vérifie les places disponibles dans le nid.";action=tab==='eggs'?'':tabLink;}
 else if(!ids.length){heading="Obtiens ton premier œuf";text="Invoque un œuf dans l’onglet Œufs.";action=tab==='eggs'?'':tabLink;}
 else return "";
 return '<section class="famGuide299" aria-label="Prochaine étape"><div><b>'+heading+'</b><p>'+text+'</p></div>'+action+'</section>';
}
function infoCard(p,ps){if(!p)return '<section class="famV325InfoCard empty"><b>Aucun familier équipé</b><span>Équipe un familier depuis ta collection.</span></section>';var r=rarityInfo(p),el=elementInfo(p),species='Familier';try{species=petSpecies(p).label||species;}catch(_){ }return '<section class="famV325InfoCard"><div class="famV325InfoHead"><div><small>FAMILIER ACTIF</small><b>'+safeText(species)+'</b></div><span style="--rc:'+r.c+'">'+safeText(r.label)+starsLabel()+'</span></div><div class="famV325StatGrid"><div><span>'+ic('sword',13)+' Dégâts</span><b>+'+compact(ps.damage)+' DGT</b></div><div><span>'+ic('heart',13)+' Santé</span><b>+'+compact(ps.hp)+' PV</b></div></div><div class="famV325Element" style="--ec:'+el.c+'"><i>'+elementIcon(el,17)+'</i><div><small>EFFET ÉLÉMENTAIRE · '+safeText(el.label)+'</small><b>'+safeText(shortEffectGO299(el))+'</b></div></div></section>';}
var selectedSlotGO123=0;
function petSelectedSlotGO150(s,selected){
 const max=Math.min(petSlotCapacityGO124(s)-1,petTeamIdsGO123(s).length);
 return Math.max(0,Math.min(max,Number.isInteger(selected)?selected:0));
}
function petSlotLabelGO150(i){return i===0?"Principal":"Renfort "+i;}
function teamPanelGO123(){
 selectedSlotGO123=petSelectedSlotGO150(S,selectedSlotGO123);
 var ids=petTeamIdsGO123(S),capacity=petSlotCapacityGO124(S),total=petTeamStatsGO123(S,function(p){return flatStats(p);});
 var slots=[0,1,2].map(function(i){
  var p=petById(ids[i]),active=selectedSlotGO123===i;
  return '<button type="button" class="btn sm '+(active?'blue':'ghost')+'" style="min-width:0;flex:1;display:flex;flex-direction:column;align-items:center;padding:6px" data-act="petSlotGO123" data-arg="'+i+'" aria-pressed="'+String(active)+'" '+(i>=capacity||i>ids.length?'disabled':'')+'>'+(p?'<img src="'+safeText(petArt(p))+'" alt="" style="height:34px;width:34px;object-fit:contain">':'<span style="font-size:20px">+</span>')+'<span>'+ petSlotLabelGO150(i)+'</span><small>'+ (p?safeText(rarityLabel(p)):i>=capacity?(window.__srPracticeRequested317?safeText(practiceSlotMilestone333('pet',i)):'Après étage '+PET_SLOT_FLOORS_GO124[i]):'Vide')+'</small></button>';
 }).join('');
 return '<section class="card frame famProgTeam254"><div class="between"><b>Mon équipe</b><span class="pill">'+ids.length+'/'+capacity+'</span></div>'+
  '<p class="famRole299"><b>Principal</b> : dégâts, PV et effet. <b>Renforts</b> : dégâts et PV.</p>'+
  '<div class="row gap4 mt6" role="group" aria-label="Emplacements de l’équipe">'+slots+'</div>'+
  '<p class="famProgHint254"><b>'+petSlotLabelGO150(selectedSlotGO123)+' sélectionné</b> · Choisis un familier ci-dessous.</p>'+
  '<p class="famProgTotal254"><span>+'+compact(total.damage)+' DGT</span><span>+'+compact(total.hp)+' PV</span></p>'+
  '<details class="famProgHelp254" data-prog-details="familiar-team"'+
  (typeof srProgressOpen254!=='undefined'&&srProgressOpen254.has('familiar-team')?' open':'')+
  '><summary>Détails de l’équipe</summary><p class="famProgHint254">Seul le familier principal applique son effet élémentaire.</p>'+
  btn("Retirer de l’équipe",{small:true,cls:"ghost",act:"petRemoveGO123",dis:selectedSlotGO123>=ids.length})+'</details></section>';
}
function showFamiliarChoice262(id,slot){
 if(route!=='familiers')return;
 var p=petById(id);if(!p)return;
 var ids=petTeamIdsGO123(S),previous=ids.indexOf(id);
 slot=petSelectedSlotGO150(S,slot);
 var current=petById(ids[slot]),model=Object.assign({},S);
 var effect=elementInfo(p),name=petFullName(p),stats=flatStats(p);
 var changed=petTeamSetGO123(model,id,slot);
 var total=computeDerived(Object.assign({},S)),next=changed?computeDerived(model):total;
 var diff=function(n){n=Math.round(n);return (n>0?'+':n<0?'−':'')+compact(Math.abs(n));};
 var text=changed?(previous>=0?'Échange avec '+petSlotLabelGO150(previous):current?'Remplace '+petFullName(current):'Ajoute un familier à ton équipe')
   :(previous===slot?'Déjà équipé ici':'Déjà dans l’équipe. Choisis un emplacement occupé pour les échanger.');
 var img='<img src="'+safeText(petArt(p))+'" alt="" width="58" height="58" style="object-fit:contain">';
 var controls=changed?btn('Équiper · '+petSlotLabelGO150(slot),{cls:'green',act:'petConfirmChoice262',arg:id,arg2:slot}):'';
 openModal('<section class="famChoice262"><div class="row gap8">'+img+'<div><b>'+safeText(name)+'</b><p>'+safeText(rarityLabel(p))+' · '+safeText(effect.label)+'</p></div></div>'+
  '<p>Apporte <b>+'+compact(stats.damage)+' dégâts</b> et <b>+'+compact(stats.hp)+' points de vie</b>.</p>'+
  '<p><b>'+petSlotLabelGO150(slot)+'</b> · '+safeText(text)+'</p>'+
  (changed?'<p>Pour ton héros : <b>'+diff(next.damage-total.damage)+' dégâts</b> · <b>'+diff(next.maxHP-total.maxHP)+' points de vie</b>.</p>':'')+
  '<p>'+(effect.id==='normal'?'Normal : le bonus de 10 % aux dégâts du familier est déjà compté.':slot===0?'Effet du principal : '+safeText(effect.desc):'En renfort, seuls les dégâts et les points de vie s’ajoutent.')+'</p>'+
  '<div class="row gap8">'+controls+btn('Fermer',{cls:'ghost',act:'closeModal'})+'</div></section>','Choisir un familier');
}
if(typeof ACT==='object'&&ACT){
 ACT.petInspectChoice262=function(id){showFamiliarChoice262(id,selectedSlotGO123);};
 ACT.petInspectPrincipal262=function(id){showFamiliarChoice262(id,0);};
 ACT.petConfirmChoice262=function(id,rawSlot){
  var slot=Number(rawSlot);
  if(route!=='familiers'||rawSlot==null||!Number.isInteger(slot)||!petById(id))return;
  var changed=false;update(function(s){changed=petTeamSetGO123(s,id,slot);});
  if(changed){selectedSlotGO123=slot;closeModal();toast('Familier équipé',true);}
 };
 ACT.scrollFamiliarTeamGO299=function(){if(route==="familiers"){var team=document.querySelector(".famProgTeam254");if(team){team.scrollIntoView({block:"start"});team.querySelector("button:not(:disabled)")?.focus({preventScroll:true});}}};
 ACT.petSlotGO123=function(i){i=Number(i);if(!Number.isInteger(i)||i<0||i>=petSlotCapacityGO124(S)||i>petTeamIdsGO123(S).length)return;selectedSlotGO123=i;render();};
 ACT.petTeamEquipGO123=function(id){if(route!=="familiers"||!petById(id))return;selectedSlotGO123=petSelectedSlotGO150(S,selectedSlotGO123);update(function(s){petTeamSetGO123(s,id,selectedSlotGO123);});};
 ACT.petRemoveGO123=function(){if(route!=="familiers")return;update(function(s){petTeamSetGO123(s,null,selectedSlotGO123);});selectedSlotGO123=petSelectedSlotGO150(S,selectedSlotGO123);render();};
}

var pendingPetFusion264=null;
function petFusionLine264(p){
 return (p.id===S.activePetId?'Principal · ':'')+safeText(petFullName(p));
}
function showPetFusion264(rarity){
 if(route!=='familiers')return;
 var plan=petFusionPlanGO264(S,rarity),r=RARITY[rarity];
 if(!r)return;
 pendingPetFusion264=plan.core?{rarity:rarity,signature:plan.signature}:null;
 var target=plan.nextRarity&&RARITY[plan.nextRarity].label;
 var held=plan.protectedPets.length?'<p><b>Renforts protégés :</b> '+plan.protectedPets.map(petFusionLine264).join(', ')+'.</p>':'';
 var main;
 if(plan.core){
  var pendingTraits=!(plan.core.species&&plan.core.element);
  main='<p class="famFusionOutcome264"><b>Résultat : '+safeText(target)+'</b><br>'+ (pendingTraits?'Espèce ou élément manquant attribué à la fusion.':'Garde l’espèce et l’élément de '+petFusionLine264(plan.core)+'.')+'</p>'+
   '<p><b>Utilisés dans la fusion ('+plan.consumed.length+')</b></p><ol>'+plan.consumed.map(function(p,i){return '<li>'+petFusionLine264(p)+(i===0?' <small>· transmet ses traits</small>':'')+'</li>';}).join('')+'</ol>'+
   '<p>'+ (plan.principalConsumed?'Le nouveau familier prendra la place de ton principal.':'Ton familier principal ne change pas.')+'</p>';
 }else{
  main='<p>'+ (plan.valid?plan.available+' sur '+plan.need+' disponibles. Il en manque '+(plan.need-plan.available)+'.':'Cette rareté ne peut pas être fusionnée.')+'</p>';
 }
 openModal('<section class="famChoice262 famFusionPlan264">'+main+held+
   '<div class="row gap8">'+(plan.core?btn('Confirmer la fusion',{cls:'purple',act:'confirmPetFusion264',arg:rarity}):'')+
   btn(plan.core?'Annuler':'Fermer',{cls:'ghost',act:'closeModal'})+'</div></section>','Fusion · '+safeText(r.label));
}
if(typeof ACT==='object'&&ACT){
 ACT.previewPetFusion264=showPetFusion264;
 ACT.confirmPetFusion264=function(rarity){
  var pending=pendingPetFusion264;
  if(route!=='familiers'||!pending||pending.rarity!==rarity)return;
  var plan=petFusionPlanGO264(S,rarity);
  pendingPetFusion264=null;
  if(!plan.core||plan.signature!==pending.signature){showPetFusion264(rarity);toast('La sélection a changé. Vérifie la fusion.');return;}
  closeModal();
  ACT.fuse(rarity);
 };
}

function rosterMarkup(active){var pets=sortedPets(),ids=petTeamIdsGO123(S);if(!pets.length)return '<div class="famV325RosterEmpty">Aucun familier.</div>';return pets.map(function(p){var r=rarityInfo(p),el=elementInfo(p),slot=ids.indexOf(p.id),on=slot>=0,art='';try{art=petArt(p)||'';}catch(_){ }var species='Familier';try{species=petSpecies(p).label||species;}catch(_){ }return '<button class="famV325Pet '+(on?'active':'')+'" data-act="petInspectChoice262" data-arg="'+safeText(p.id)+'" aria-label="'+safeText('Voir '+species+' · '+r.label+' · '+petSlotLabelGO150(selectedSlotGO123))+'" style="--rc:'+r.c+';--ec:'+el.c+'"><span class="famV325PetArt">'+(art?'<img src="'+safeText(art)+'" alt="">':'')+'</span><b>'+safeText(species)+'</b><small><i></i>'+safeText(r.label)+'</small>'+(on?'<span class="tiny" style="color:var(--goldLit);font-weight:800">'+petSlotLabelGO150(slot)+'</span>':'')+'</button>';}).join('');}
/* GO116: compare owned familiars with the current complete hero build.
   Pure ranking. Elemental combat effects are shown separately, not invented
   as numerical damage multipliers. */
function familiarBuildRankGO116(state,derive,score){
 var current=derive(Object.assign({},state));
 var baseline=score(current),best={offense:null,survival:null,power:null};
 var seen=new Set();
 (state.pets||[]).forEach(function(p){
  if(!p||typeof p.id!=='string')return;
  var key=JSON.stringify([p.rarity,p.species,p.element]);
  if(seen.has(key))return;seen.add(key);
  var d;try{var candidate=Object.assign({},state);petTeamSetGO123(candidate,p.id,0);d=derive(candidate);}catch(_){return;}
  var s=score(d),row={pet:p,damage:d.damage,hp:d.maxHP,power:d._power,offense:s.offense,survival:s.survival};
  Object.keys(best).forEach(function(k){if(Number.isFinite(row[k])&&(!best[k]||row[k]>best[k][k]||(row[k]===best[k][k]&&p.id===state.activePetId)))best[k]=row;});
 });
 return {current:{damage:current.damage,hp:current.maxHP,power:current._power,offense:baseline.offense,survival:baseline.survival},best:best};
}
var pendingPetTeamsGO128=null;
function showFamiliarBuildGO116(){
 if(!(S.pets||[]).length){toast("Aucun familier possédé.");return;}
 var stat=window.__srPetContributionGO124||window.__srV305PetStats;
 if(typeof stat!=="function"){toast("Calcul indisponible.");return;}
 var result=petTeamPlansGO128(S,stat,computeDerived,equipCompareScores);
 pendingPetTeamsGO128=result.best;
 var labels={offense:"Offensif",survival:"Survie",power:"Puissance globale"};
 function delta(n,base){var diff=Math.round(n-base);return (diff>0?"+":diff<0?"−":"")+compact(Math.abs(diff));}
 var rows=Object.keys(labels).map(function(k){
  var r=result.best[k];if(!r||!r.ids.length)return "";
  var on=r.ids.join()===result.current.ids.join();
  var members=r.ids.map(function(id,i){
   var p=petById(id);if(!p)return "";
   return '<div class="row gap6 mt4"><img src="'+safeText(petArt(p))+'" alt="" style="width:38px;height:38px;object-fit:contain"><div class="flex1"><b>'+safeText(petFullName(p))+' · '+safeText(rarityLabel(p))+'</b><div class="tiny mute">'+(i===0?"Principal":"Renfort "+i)+'</div></div></div>';
  }).join("");
  return '<div class="card mt6" style="padding:9px"><div class="b small">'+labels[k]+'</div>'+members+
   '<div class="tiny mt6">Dégâts : '+compact(r.damage)+' ('+delta(r.damage,result.current.damage)+') · PV : '+compact(r.hp)+' ('+delta(r.hp,result.current.hp)+')</div><div class="tiny">Puissance : '+compact(r.power)+' ('+delta(r.power,result.current.power)+')</div>'+
   btn(on?"Équipe actuelle":"Équiper cette équipe",{small:true,cls:on?"ghost":"green",act:"equipPetTeamGO128",arg:k,dis:on})+'</div>';
 }).join("");
 openModal('<div class="modalT">ATELIER DES ÉQUIPES</div><p class="mute tiny">'+result.evaluated+' compositions évaluées (recherche limitée). Les effets élémentaires en combat ne sont pas simulés. Aucun changement sans confirmation.</p>'+rows+'<div class="mt8">'+btn("Fermer",{small:true,cls:"ghost",act:"closeModal"})+'</div>',"Atelier des équipes");
}
if(typeof ACT==='object'&&ACT){
 ACT.showFamiliarBuildGO116=showFamiliarBuildGO116;
 ACT.equipPetTeamGO128=function(k){
  if(route!=="familiers"||!pendingPetTeamsGO128||!Object.prototype.hasOwnProperty.call(pendingPetTeamsGO128,k))return;
  var row=pendingPetTeamsGO128[k];if(!row)return;
  var ok=false;update(function(s){ok=applyPetTeamPlanGO128(s,row.ids);});
  pendingPetTeamsGO128=null;
  if(ok){closeModal();toast("Équipe équipée",true);}else toast("Composition indisponible");
 };
 ACT.equipFamiliarBuildGO116=function(id){if(!petById(id))return;setActivePet(id);closeModal();toast("Familier actif",true);};
}
function familiarBuildButtonGO116(){return '<div style="padding:6px 0">'+btn("Comparer les équipes",{small:true,cls:"blue",act:"showFamiliarBuildGO116",dis:!(S.pets||[]).length})+'</div>';}

function addCycleButtons(hero,active){if(!hero||!active)return;var pets=sortedPets();if(pets.length<2)return;var idx=pets.findIndex(function(p){return p.id===active.id;});if(idx<0)return;var prev=pets[(idx+pets.length-1)%pets.length],next=pets[(idx+1)%pets.length];[['prev',prev,'‹'],['next',next,'›']].forEach(function(x){var b=document.createElement('button');b.className='famV325Cycle '+x[0];b.setAttribute('data-act','petInspectPrincipal262');b.setAttribute('data-arg',x[1].id);b.textContent=x[2];b.setAttribute('aria-label',x[0]==='prev'?'Voir le familier précédent':'Voir le familier suivant');hero.appendChild(b);});}
function decorateTabs(tabs){if(!tabs)return;var defs={collection:['paw','Infos'],eggs:['egg','Œufs'],progress:['sparkle','Progression']};Object.keys(defs).forEach(function(id){var btn=tabs.querySelector('[data-fam240-tab="'+id+'"]');if(btn)btn.innerHTML='<span>'+ic(defs[id][0],14)+'</span><b>'+defs[id][1]+'</b>';});}
function applyPremiumLayout(content,active,ps){var shell=content.querySelector('.famScroll240');if(!shell||shell.classList.contains('famV325'))return;var hero=shell.querySelector('.fam240Hero'),hatch=shell.querySelector('.fam240Hatching'),tabs=shell.querySelector('.fam240Tabs'),body=shell.querySelector('.fam240Body');if(!hero||!tabs||!body)return;shell.classList.add('famV325');decorateTabs(tabs);if(active){var el=elementInfo(active),info=hero.querySelector('.fam240HeroInfo');if(info&&!info.querySelector('.famV325HeroElement')){var badge=document.createElement('span');badge.className='famV325HeroElement';badge.style.setProperty('--ec',el.c);badge.innerHTML=elementIcon(el,12)+' '+safeText(el.label);info.appendChild(badge);}addCycleButtons(hero,active);}var current=tabs.querySelector('.fam240Tab.on'),id=current&&current.getAttribute('data-fam240-tab');if(id==='collection'){var scroll=body.querySelector('.fam240Scroll'),grid=scroll&&scroll.querySelector('.fam240Grid');if(grid)grid.remove();if(scroll){var holder=document.createElement('div');holder.innerHTML=infoCard(active,ps);if(holder.firstElementChild)scroll.insertBefore(holder.firstElementChild,scroll.firstChild);}}var roster=document.createElement('aside');roster.className='famV325Roster';roster.innerHTML='<div class="famV325RosterHead"><div><small>COLLECTION</small><b>Mes familiers</b></div><span>'+sortedPets().length+'</span></div>'+teamPanelGO123()+familiarBuildButtonGO116()+'<div class="famV325RosterGrid">'+rosterMarkup(active)+'</div>';var center=document.createElement('section');center.className='famV325Center';center.insertAdjacentHTML("afterbegin",nextFamiliarGO299(id));center.appendChild(hero);if(hatch)center.appendChild(hatch);var right=document.createElement('aside');right.className='famV325Right';right.appendChild(tabs);if(shell.classList.contains('famStarter341')){shell.dataset.starterTab341=id||'collection';if(id==='eggs'){if(hatch)right.appendChild(hatch);var scroll=body.querySelector('.fam240Scroll'),stock=scroll?.querySelector('.fam240StoredGrid');if(stock?.querySelector('.fam240Stored'))scroll.prepend(stock);else stock?.remove();}}right.appendChild(body);var layout=document.createElement('div');layout.className='famV325Layout';layout.appendChild(roster);layout.appendChild(center);layout.appendChild(right);while(shell.firstChild)shell.removeChild(shell.firstChild);shell.appendChild(layout);}
function modernize(html){if(typeof html!=='string')return html;var tpl=document.createElement('template');try{tpl.innerHTML=html;}catch(_){return html;}var root=tpl.content;root.querySelectorAll('[data-act="fuse"]').forEach(function(b){b.setAttribute('data-act','previewPetFusion264');});Array.prototype.slice.call(root.querySelectorAll('[data-arg="apples"],.fam240Res.apple,[data-act="upgradePet"]')).forEach(function(el){el.remove();});Array.prototype.slice.call(root.querySelectorAll('.famDetailsBody,.mute,.tiny')).forEach(function(el){if(/Pommes? investies/i.test(el.textContent||''))el.textContent='La progression des Familiers se fait par rareté, fusion et Ascension.';});var active=activePet(),ps=flatStats(active);if(active){markStats(root.querySelector('.fam240HeroStats'),ps,'current');rewriteLevelNode(root.querySelector('.fam240HeroInfo span'),active);markStats(root.querySelector('.famActiveMini'),ps,'compact');rewriteLevelNode(root.querySelector('.famActiveTxt i'),active);markStats(root.querySelector('.famNsStats'),ps,'legacy');Array.prototype.slice.call(root.querySelectorAll('.famNsHero .pill')).forEach(function(el){if(/^\s*Niv\./i.test(el.textContent||''))el.remove();});var bonus=root.querySelector('.famBonusMain');if(bonus){bonus.setAttribute('data-fam-flat-damage',String(Math.round(ps.damage||0)));bonus.setAttribute('data-fam-flat-hp',String(Math.round(ps.hp||0)));bonus.innerHTML='<div class="famSubtle">BONUS FAMILIER</div><b>'+ic('sword',14)+' +'+compact(ps.damage)+' DGT</b><div class="tiny" style="color:var(--redLit);margin-top:3px">'+ic('heart',10)+' +'+compact(ps.hp)+' PV</div>';}}Array.prototype.slice.call(root.querySelectorAll('.fam240Pet,.famNsPet,.famTile')).forEach(function(tile){var p=petById(tile.getAttribute('data-arg'));if(!p)return;var lv=tile.querySelector('small,.famTileLv');if(lv)rewriteLevelNode(lv,p);});Array.prototype.slice.call(root.querySelectorAll('.famComparePet')).forEach(function(card){var lv=Array.prototype.slice.call(card.querySelectorAll('.tiny')).find(function(el){return /^\s*Niv\./i.test(el.textContent||'');});if(lv)lv.remove();});applyPremiumLayout(root,active,ps);return tpl.innerHTML;}
function installStyles(){if(document.getElementById('famPremiumVisualV325Style'))return;var st=document.createElement('style');st.id='famPremiumVisualV325Style';st.textContent=`
#screen:has(.famV325){display:block!important;overflow-y:auto!important;background:radial-gradient(circle at 51% 21%,rgba(61,135,255,.17),transparent 31%),linear-gradient(155deg,#07101d,#091526 48%,#050a13)!important}.famV325{padding:8px 10px calc(82px + env(safe-area-inset-bottom,0px))!important;overflow:visible!important}.famV325Layout{height:calc(100dvh - 155px);min-height:520px;max-height:720px;display:grid;grid-template-columns:minmax(190px,240px) minmax(290px,1fr) minmax(290px,380px);gap:10px}.famV325Roster,.famV325Center,.famV325Right{min-width:0;min-height:0;border:1px solid rgba(79,132,200,.43);border-radius:15px;background:linear-gradient(180deg,rgba(14,27,47,.92),rgba(7,16,29,.94));box-shadow:inset 0 1px 0 rgba(255,255,255,.045),0 14px 32px rgba(0,0,0,.20);overflow:hidden}.famV325Roster{display:flex;flex-direction:column;padding:10px}.famV325RosterHead{display:flex;justify-content:space-between;padding:2px 2px 9px;border-bottom:1px solid rgba(98,145,204,.19)}.famV325RosterHead div{display:flex;flex-direction:column}.famV325RosterHead small{font-size:7px;font-weight:900;letter-spacing:1.25px;color:#7faee8}.famV325RosterHead b{font:900 13px var(--fd);color:#f5f8ff}.famV325RosterHead>span{padding:5px 8px;border-radius:999px;background:#111f35;border:1px solid #365b88;color:#9fc9ff;font-size:8px}.famV325RosterGrid{flex:1;overflow-y:auto;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(96px,1fr);gap:7px;padding-top:9px}.famV325Pet{border:1px solid color-mix(in srgb,var(--rc) 56%,#26364d);border-radius:11px;background:linear-gradient(160deg,rgba(26,43,68,.92),rgba(8,17,31,.98));padding:6px 4px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--text)}.famV325Pet.active{border-color:#f2bd4f;box-shadow:0 0 0 1px rgba(242,189,79,.62),0 0 18px rgba(242,189,79,.18)}.famV325PetArt{width:58px;height:58px}.famV325PetArt img{width:100%;height:100%;object-fit:contain;filter:drop-shadow(0 6px 9px rgba(0,0,0,.35))}.famV325Pet>b{font:900 9px var(--fd)}.famV325Pet small{font-size:6.7px;color:#9eafc5}.famV325Pet small i{display:inline-block;width:5px;height:5px;border-radius:50%;background:var(--ec);margin-right:4px}.famV325Center{position:relative;display:flex;flex-direction:column;background:radial-gradient(circle at 50% 44%,rgba(39,123,232,.25),transparent 29%),linear-gradient(180deg,rgba(12,29,51,.84),rgba(5,14,26,.96))}.famV325 .fam240Hero{flex:1;min-height:0!important;border:0!important;background:transparent!important;display:flex!important;flex-direction:column;align-items:center;justify-content:center;padding:16px 42px 10px!important}.famV325 .fam240Hero>img{width:min(78%,310px)!important;height:min(45vh,320px)!important;object-fit:contain!important;filter:drop-shadow(0 18px 24px rgba(0,0,0,.48))}.famV325 .fam240HeroInfo{align-items:center!important;text-align:center}.famV325 .fam240HeroInfo>b{font:900 clamp(20px,2.4vw,30px) var(--fd)!important}.famV325HeroElement{display:inline-flex!important;gap:4px;margin-top:3px;padding:4px 8px;border-radius:999px;border:1px solid var(--ec);color:var(--ec)!important;font-size:7px!important}.famV325 .fam240HeroStats{display:flex!important;gap:7px!important}.famV325 .fam240HeroStats b{padding:7px 9px;border-radius:9px;background:rgba(5,14,26,.60);font-size:8px!important}.famV325Cycle{position:absolute;z-index:3;top:46%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;border:1px solid rgba(114,166,227,.45);background:rgba(7,17,31,.72);color:#dcecff;font-size:28px}.famV325Cycle.prev{left:10px}.famV325Cycle.next{right:10px}.famV325 .fam240Hatching{margin:0 10px 10px;padding:9px;border:1px solid rgba(84,137,201,.30);border-radius:11px;background:rgba(7,17,30,.72)}.famV325Right{display:flex;flex-direction:column;padding:10px}.famV325 .fam240Tabs{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:6px!important;margin-bottom:9px}.famV325 .fam240Tab{border:1px solid #2d4567!important;border-radius:10px!important;background:rgba(12,25,43,.94)!important;color:#91a8c4!important;padding:8px 5px!important}.famV325 .fam240Tab.on{border-color:#3da9ff!important;color:#eaf6ff!important;background:linear-gradient(180deg,#123b68,#0b2748)!important}.famV325 .fam240Body{flex:1;min-height:0!important;overflow:hidden!important}.famV325 .fam240Scroll{height:100%!important}.famV325InfoCard{margin:1px 0 9px;padding:10px;border:1px solid rgba(77,132,199,.36);border-radius:12px;background:linear-gradient(145deg,rgba(16,34,58,.94),rgba(8,19,34,.94))}.famV325InfoHead{display:flex;justify-content:space-between}.famV325InfoHead>div{display:flex;flex-direction:column}.famV325InfoHead small{font-size:6.5px;color:#6fa7e7}.famV325InfoHead>span{padding:4px 7px;border-radius:999px;border:1px solid var(--rc);color:var(--rc);font-size:7px}.famV325StatGrid{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:9px}.famV325StatGrid>div{padding:8px;border-radius:9px;background:rgba(6,15,28,.52);display:flex;flex-direction:column}.famV325StatGrid span{font-size:7px;color:#90a6c0}.famV325Element{display:grid;grid-template-columns:31px 1fr;gap:8px;align-items:center;margin-top:7px;padding:8px;border:1px solid var(--ec);border-radius:9px}.famV325Element>i{color:var(--ec)}.famV325Element>div{display:flex;flex-direction:column}.famV325Element small{font-size:6.5px;color:var(--ec)}.famV325Element b{font-size:8px}
@media(max-width:900px){.famV325Layout{height:auto;min-height:0;max-height:none;display:flex;flex-direction:column}.famV325Center{order:1;min-height:330px}.famV325Roster{order:2;min-height:126px}.famV325Right{order:3;min-height:390px;overflow:visible}.famV325RosterGrid{display:grid;grid-auto-flow:column;grid-auto-columns:84px;grid-template-columns:none;grid-template-rows:96px;overflow-x:auto;overflow-y:hidden}.famV325 .fam240Body{overflow:visible!important}.famV325 .fam240Scroll{height:auto!important;overflow:visible!important}.famV325 .fam240Hero>img{height:190px!important}.famV325 .fam240Hatching{margin:0 8px 8px}}
@media(max-width:520px){.famV325 .fam240Hero{padding:12px 36px 7px!important}.famV325 .fam240Hero>img{height:158px!important}.famV325Cycle{width:34px;height:34px}.famV325Roster,.famV325Right{padding:8px}}

.famFusionPlan264 ol{padding-left:22px;margin:6px 0 12px;color:#e5f0ff;line-height:1.55}.famFusionPlan264 li small{color:#c0cde0}.famChoice262 .famFusionOutcome264{background:#1b3653;padding:10px;border-radius:8px}.famChoice262 p{margin:8px 0;font:500 14px/1.45 system-ui;color:#d9e7fb}.famChoice262 button{min-height:44px}
.famV325 .famGuide299{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;margin-bottom:6px;border:1px solid #496487;border-radius:10px;background:#1a2c46;color:#f6f7fb}
.famV325 .famGuide299 b{font:800 13px/1.2 system-ui}
.famV325 .famGuide299 p,.famV325 .famRole299{font:500 12px/1.3 system-ui;color:#d4e0ef;margin:3px 0 0}
.famV325 .famGuide299 button{min-height:44px;min-width:76px;max-width:45%;flex-shrink:0;white-space:normal}
.famV325 .famProgTeam254{padding:9px;margin:6px 0;border-radius:12px;border-color:#51678b}
.famV325 .famProgHint254{font:500 13px/1.35 system-ui;color:#c0cde0;margin:6px 0}
.famV325 .famProgHint254 b{color:#f5dcad}
.famV325 .famProgTotal254{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}
.famV325 .famProgTotal254 span{background:#1b3653;color:#f4f8ff;border-radius:6px;padding:4px 7px;font:800 12px system-ui}
.famV325 .famProgHelp254 summary{min-height:44px;box-sizing:border-box;display:flex;align-items:center;color:#e5f0ff;cursor:pointer;font:700 13px system-ui}
.famV325 .famProgHelp254 summary::after{content:'+';margin-left:auto;font-size:18px;color:#edcc96}
.famV325 .famProgHelp254[open] summary::after{content:'−'}
.famV325 .famProgTeam254 button,.famV325 .fam240Tab,.famV325 .famV325Cycle{min-height:44px}
.famV325 .famV325Cycle{min-width:44px}
.famV325 button:focus-visible,.famV325 summary:focus-visible{outline:2px solid #ffe39d;outline-offset:2px}
.famV325 .famV325Pet>b{font:800 11px/1.25 system-ui;text-align:center;overflow-wrap:anywhere}
.famV325 .famV325Pet small,.famV325 .famV325HeroElement{font-size:10px!important}
.famV325 .fam240HeroStats b,.famV325 .famV325InfoHead small,.famV325 .famV325InfoHead>span,.famV325 .famV325StatGrid span,.famV325 .famV325Element small,.famV325 .famV325Element b{font-size:11px!important}
.famV325 .famV325RosterHead small,.famV325 .famV325RosterHead>span{font-size:10px}
@media(max-width:520px){
 .famV325 .famV325Center{min-height:0}
 .famV325 .fam240Hero>img{height:clamp(112px,30vw,150px)!important;width:min(78%,200px)!important}
 .famV325 .famV325Right{min-height:0}
 .famV325 .famV325RosterGrid{grid-auto-columns:minmax(86px,26%);grid-template-rows:minmax(103px,auto)}
 .famV325 .famProgTeam254 button small{overflow-wrap:anywhere;text-align:center}
}
` ;document.head.appendChild(st);}
function installStarterStyle341(){
 if(document.getElementById('famStarterStyle341'))return;
 const st=document.createElement('style');st.id='famStarterStyle341';st.textContent=`
@media(max-width:900px){
#screen .famStarter341.famV325{padding-bottom:8px!important}
#screen .famStarter341 .famV325Right{order:0;min-height:0}
#screen .famStarter341[data-starter-tab341="eggs"] .famV325Roster,
#screen .famStarter341[data-starter-tab341="eggs"] .famV325Center{display:none!important}
#screen .famStarter341 .fam240Tab,#screen .famStarter341 .fam240Stored button,#screen .famStarter341 .fam240HatchCard button{min-height:44px!important;font-size:12px!important}
#screen .famStarter341 .fam240HatchGrid{grid-template-columns:1fr}
#screen .famStarter341 .fam240HatchCard{height:auto;min-height:48px}
#screen .famStarter341 .fam240HatchCard small{font-size:13px!important}
#screen .famStarter341 .fam240StoredGrid{grid-template-columns:1fr}
#screen .famStarter341 .fam240BottomSpace{display:none}
}
`;document.head.appendChild(st);
}
function install(){installStarterStyle341();try{installStyles();if(typeof SCREENS==='undefined'||!SCREENS||typeof SCREENS.familiers!=='function')return false;var current=SCREENS.familiers;if(current.__srV309){lastOwner=current;return false;}if(current===lastOwner)return false;var base=current;var wrapped=function(){var html=modernize(base.apply(this,arguments));try{if(SCREENS.familiers!==wrapped)install();}catch(_){ }return html;};wrapped.__srV309=true;wrapped.__srPrevious=base;SCREENS.familiers=wrapped;lastOwner=wrapped;installs++;window.__srFamiliarFlatUIInstallCountV309=installs;return true;}catch(_){return false;}}
[0,40,120,260,520,900,1500,2400,3600].forEach(function(ms){setTimeout(function(){var changed=install();try{if(changed&&route==='familiers'&&typeof scheduleRender==='function')scheduleRender();}catch(_){ }},ms);});try{window.addEventListener('load',install,{once:true});}catch(_){ }install();
window.__srFamiliarFlatUIConfigV309={applesVisible:false,legacyLevelsVisible:false,flatStatsVisible:true,elementEffectsVisible:true,premiumLayout:true,currentActionsPreserved:true,asyncRendererSafe:true,renderTimeOwnerRecovery:true,destructiveMigration:false,economyRebalanced:false,saveSchemaChanged:false};
})();