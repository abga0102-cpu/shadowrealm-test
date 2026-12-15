/* SHADOWREACH · Home layout authority V219 / V379 / V461 · Lean consolidation
   Sole Home geometry, render lifecycle and UI compatibility authority.
   V119 compatibility decoration is absorbed here so Home has one runtime owner.
   UI-only: no combat values, economy, progression or save data are changed. */
(function(){
'use strict';
if(window.__srHomeLayoutAuthorityV219)return;
window.__srHomeLayoutAuthorityV219=true;
window.__srStarterRoadmapLayoutV461=true;window.__srStarterRoadmapLayoutV462=true;
window.__srHomeFramePhase2B=true;
window.__srHomeLayoutPhase2B=true;
window.__srHomeLayoutCompatV119=true;
var style=document.createElement('style');
style.id='srHomeLayoutAuthorityV219';
style.textContent=`
#app.srHomeFullArena{position:relative!important;overflow:hidden!important;--srHudH:108px;--srSkillH:62px;--srForgeH:228px}
#app.srHomeFullArena>#hud{position:absolute!important;left:0!important;right:0!important;top:0!important;z-index:70!important;height:var(--srHudH)!important;min-height:var(--srHudH)!important;max-height:var(--srHudH)!important;overflow:visible!important;flex:none!important;padding:4px 9px 3px!important;background:linear-gradient(180deg,#07101df2 0%,#0a1422d4 76%,#08101b70 92%,transparent 100%)!important;border:0!important;box-shadow:none!important;pointer-events:auto!important;align-items:flex-start!important}
#app.srHomeFullArena>#hud::after{display:none!important}
#app.srHomeFullArena>#hud>.pbox{align-self:flex-start!important;margin-top:0!important;transform:none!important}
#app.srHomeFullArena>#hud>.col{align-items:flex-end!important;align-self:flex-start!important;margin-top:0!important}
#app.srHomeFullArena>#hud>.col>.row{justify-content:flex-end!important}
#app.srHomeFullArena>#hud .curr[data-arg="minerai"]{display:none!important}
#app.srHomeFullArena>#screen.fixed{flex:1 1 auto!important;min-height:0!important;overflow:hidden!important;display:flex!important;flex-direction:column!important;padding:0!important;margin:0!important}
#app.srHomeFullArena>#screen.fixed>.recommendedWrap{display:none!important}
#app.srHomeFullArena #screen.fixed>.campaignWorld{position:relative!important;flex:1 1 0!important;min-height:0!important;height:auto!important;margin:0!important;overflow:hidden!important;background:#070b13!important}
#app.srHomeFullArena #screen.fixed #arenaSlot{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;min-height:0!important;max-height:none!important;display:block!important}
#app.srHomeFullArena #screen.fixed #arena{height:100%!important;min-height:100%!important;border-top:0!important}
#app.srHomeFullArena #arenaBg{background-position:center center!important}
#app.srHomeFullArena #aLayer .unit{scale:.78!important;transform-origin:50% 100%!important}
#app.srHomeFullArena .worldDev{display:none!important}
#app.srHomeFullArena .worldNavLayer{position:absolute!important;inset:0!important;z-index:32!important;pointer-events:none!important}
#app.srHomeFullArena .worldAction,#app.srHomeFullArena .worldMenu{pointer-events:auto!important}
#app.srHomeFullArena .worldRebirth,#app.srHomeFullArena .worldDefis{left:10px!important;right:auto!important;width:82px!important;height:34px!important;min-width:0!important;padding:2px 5px!important;border-radius:9px!important;box-shadow:0 2px 0 #0A1020,0 3px 7px #0007!important}
#app.srHomeFullArena .worldRebirth{top:calc(var(--srHudH) + 58px)!important;bottom:auto!important}
#app.srHomeFullArena .worldDefis{display:none!important;top:calc(var(--srHudH) + 108px)!important;bottom:auto!important}
#app.srHomeFullArena .worldRebirth img,#app.srHomeFullArena .worldDefis img{width:18px!important;height:18px!important;object-fit:contain!important}
#app.srHomeFullArena .worldRebirth span,#app.srHomeFullArena .worldDefis span{font-size:8px!important;line-height:1!important;white-space:nowrap!important}
#app.srHomeFullArena .worldRebirth .worldDot,#app.srHomeFullArena .worldDefis .worldDot{width:7px!important;height:7px!important;top:1px!important;right:1px!important}
#app.srHomeFullArena .worldMenu{left:8px!important;top:auto!important;bottom:7px!important;right:auto!important}
#app.srHomeFullArena .srStarterRoadmapV461{position:absolute;z-index:34;right:7px;top:calc(var(--srHudH) + 92px);width:min(148px,40vw);box-sizing:border-box;padding:5px 6px 5px;border:1px solid #4b7097;border-left:3px solid #8feff4;border-radius:9px;background:linear-gradient(145deg,#122a3fe8,#091522ee);box-shadow:0 3px 9px #0008,inset 0 1px #ffffff12;color:var(--text);pointer-events:none;backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
#app.srHomeFullArena .srStarterRoadmapV461[data-act]{pointer-events:auto;cursor:pointer}
#app.srHomeFullArena .srStarterRoadmapV461.ready{border-color:#54c885;border-left-color:#65e39b;box-shadow:0 4px 12px #0009,0 0 13px #45d58a24,inset 0 1px #ffffff12}
#app.srHomeFullArena .srStarterKickerV461{display:flex;align-items:center;gap:3px;color:#8feff4;font:900 6.3px/1 system-ui;letter-spacing:.42px}
#app.srHomeFullArena .srStarterKickerV461 span{margin-left:auto;color:#d6e8f4}
#app.srHomeFullArena .srStarterRoadmapV461>b{display:block;margin-top:3px;color:#fff0bd;font:900 9.4px/1.05 Georgia,serif;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#app.srHomeFullArena .srStarterRoadmapV461>small{display:block;margin-top:2px;color:#b7c7d9;font:700 6.8px/1.15 system-ui;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#app.srHomeFullArena .srStarterBarV461{height:2px;margin-top:4px;border-radius:999px;background:#ffffff12;overflow:hidden}
#app.srHomeFullArena .srStarterBarV461>i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#55b8e8,#8feff4)}
#app.srHomeFullArena .srStarterRoadmapV461.ready .srStarterBarV461>i{background:linear-gradient(90deg,#3fb950,#65e39b)}
#app.srHomeFullArena .srStarterRoadmapV461>em{display:block;margin-top:3px;color:#7eeea8;font:900 6.2px/1 system-ui;font-style:normal;text-align:right;letter-spacing:.35px}
#app.srHomeFullArena .srStarterRoadmapV461.srStarterTightV463{width:min(126px,36vw);padding:4px 5px}
#app.srHomeFullArena .srStarterRoadmapV461.srStarterTightV463>small,#app.srHomeFullArena .srStarterRoadmapV461.srStarterTightV463 .srStarterBarV461{display:none!important}
#app.srHomeFullArena .srStarterRoadmapV461.srStarterTightV463>b{font-size:8.8px;margin-top:2px}
#app.srHomeFullArena .srStarterRoadmapV461.srStarterTightV463>em{margin-top:2px}
#app.srHomeFullArena #arena .floorTag{top:calc(var(--srHudH) + 2px)!important;bottom:auto!important;z-index:22!important;gap:3px!important}
#app.srHomeFullArena #arena .floorTxt{font-size:15px!important}
#app.srHomeFullArena #arena .fTrack{transform:scale(.90)!important;transform-origin:center!important}
#app.srHomeFullArena #arena #aSub{gap:5px!important}
#app.srHomeFullArena #screen.fixed>#skillbar{flex:0 0 var(--srSkillH)!important;height:var(--srSkillH)!important;min-height:var(--srSkillH)!important;max-height:var(--srSkillH)!important;margin:0!important;overflow:hidden!important}
#app.srHomeFullArena #screen.fixed>#fxbar{display:none!important}
#app.srHomeFullArena #screen.fixed>.pad.mt4{box-sizing:border-box!important;flex:0 0 var(--srForgeH)!important;height:var(--srForgeH)!important;min-height:var(--srForgeH)!important;max-height:var(--srForgeH)!important;margin:0!important;padding:2px 8px 4px!important;overflow:hidden!important}
#app.srHomeFullArena .homeForge{box-sizing:border-box!important;height:100%!important;max-height:100%!important;overflow:visible!important;padding:5px 7px!important;margin:0!important;display:flex!important;flex-direction:column!important;min-height:0!important}
#app.srHomeFullArena .homeForge .fgFilter{display:flex!important;align-items:center!important}
#app.srHomeFullArena .homeForge .homeCompactEnd{display:block!important}
@media(max-height:700px){#app.srHomeFullArena{--srForgeH:214px}}
#app.srHomeFullArena .homeForge .iBtn{box-sizing:border-box!important;width:28px!important;height:28px!important;min-width:28px!important;min-height:28px!important;max-width:28px!important;max-height:28px!important;flex:0 0 28px!important;padding:0!important;margin:0!important;border-radius:50%!important;display:inline-flex!important;align-items:center!important;justify-content:center!important;line-height:1!important;aspect-ratio:1/1!important;font-family:var(--fd)!important;font-size:13px!important;font-weight:900!important;color:var(--goldLit)!important;background:linear-gradient(180deg,#18253d,#0d1627)!important;border:1px solid var(--goldDim)!important;box-shadow:inset 0 1px 0 #ffffff20,0 1px 3px #0008!important}
#app.srHomeFullArena #rewardFeed{right:8px!important;top:calc(var(--srHudH) + 10px)!important;width:min(176px,46%)!important;gap:3px!important;z-index:66!important;pointer-events:none!important}
#app.srHomeFullArena #rewardFeed .rewardPop{padding:4px 7px!important;min-height:0!important;border-radius:8px!important;background:linear-gradient(180deg,#17263ee8,#0b1425df)!important;box-shadow:0 2px 6px #0006!important;backdrop-filter:blur(3px)!important;-webkit-backdrop-filter:blur(3px)!important;pointer-events:auto!important}
#app.srHomeFullArena #rewardFeed .rewardPop .rpT{font-size:10px!important;line-height:1.15!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
#app.srHomeFullArena #rewardFeed .rewardPop .rpS{font-size:8.5px!important;line-height:1.15!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}
#app.srHomeFullArena #rewardFeed .rewardPop.clickable::after{display:none!important}
#screen .equipFiltersCompat{display:flex!important;gap:5px!important;overflow-x:auto!important;overflow-y:hidden!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:2px 1px 5px!important;scrollbar-width:none!important;-webkit-overflow-scrolling:touch}
#screen .equipFiltersCompat::-webkit-scrollbar{display:none!important}
#screen .equipFiltersCompat>span{flex:0 0 auto!important;min-width:max-content!important;width:auto!important;padding:7px 10px!important;border:1px solid var(--border)!important;border-radius:10px!important;white-space:nowrap!important;overflow:visible!important;text-overflow:clip!important;background:linear-gradient(180deg,#2A3752,#161F32)!important}
#screen .equipFiltersCompat>span.on{background:linear-gradient(180deg,#5FB4F5,#1E72C8)!important;border-color:#5FB4F5!important;color:#fff!important}
#screen .equipFiltersCompat + .row{flex-wrap:wrap!important;align-items:stretch!important}
#screen .equipFiltersCompat + .row>.btn{flex:1 1 145px!important}
#screen .settingsStatGridCompat{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:7px!important}
#screen .settingsStatGridCompat>.settingsStatCellCompat{width:auto!important;min-width:0!important}
#screen .settingsStatGridCompat .kv{min-height:50px!important;padding:7px 8px!important;border:1px solid var(--borderSoft)!important;border-radius:9px!important;background:#0E1728!important;display:flex!important;flex-direction:column!important;align-items:flex-start!important;justify-content:center!important;gap:2px!important}
#screen .settingsStatGridCompat .kv>span,#screen .settingsStatGridCompat .kv>b{display:block!important;max-width:100%!important;white-space:normal!important;overflow-wrap:anywhere!important;line-height:1.25!important}
#screen .settingsStatGridCompat .kv>span{font-size:11px!important;color:#AAB8D0!important}
#screen .settingsStatGridCompat .kv>b{font-size:13px!important}
#toast{max-width:calc(100% - 24px)!important;left:12px!important;right:12px!important;margin:0 auto!important}
#app.srHomeFullArena #tutorialCard{bottom:calc(var(--srForgeH) + var(--srSkillH) + 68px + env(safe-area-inset-bottom))!important}
#app.srHomeFullArena:has(#tutorialCard) #toast{bottom:calc(var(--srForgeH) + var(--srSkillH) + 160px + env(safe-area-inset-bottom))!important}
@media(max-width:430px){#app.srHomeFullArena .srStarterRoadmapV461{right:6px;width:min(142px,39vw);padding:5px 6px}#app.srHomeFullArena .srStarterRoadmapV461>small{font-size:6.6px}}
@media(max-width:370px){#app.srHomeFullArena{--srHudH:104px;--srSkillH:58px;--srForgeH:180px}#app.srHomeFullArena .srStarterRoadmapV461{right:5px;width:min(132px,40vw);padding:4px 5px}#app.srHomeFullArena .worldRebirth,#app.srHomeFullArena .worldDefis{width:76px!important;height:32px!important;left:8px!important}#app.srHomeFullArena .worldRebirth{top:calc(var(--srHudH) + 54px)!important}#app.srHomeFullArena .worldDefis{top:calc(var(--srHudH) + 100px)!important}#app.srHomeFullArena .worldRebirth span,#app.srHomeFullArena .worldDefis span{font-size:7.5px!important}#app.srHomeFullArena #aLayer .unit{scale:.75!important}#app.srHomeFullArena #arena .floorTag{top:calc(var(--srHudH) + 1px)!important}#app.srHomeFullArena #arena .fTrack{transform:scale(.84)!important}#screen .settingsStatGridCompat{grid-template-columns:1fr!important}#app.srHomeFullArena #rewardFeed{width:min(164px,48%)!important;right:6px!important}}
@media(max-height:720px){#app.srHomeFullArena{--srHudH:100px;--srSkillH:56px;--srForgeH:174px}#app.srHomeFullArena .srStarterRoadmapV461{padding:4px 5px}#app.srHomeFullArena .srStarterRoadmapV461>small{font-size:6.4px}#app.srHomeFullArena>#hud{top:0!important;padding-top:3px!important}#app.srHomeFullArena .worldRebirth,#app.srHomeFullArena .worldDefis{height:31px!important}#app.srHomeFullArena .worldRebirth{top:calc(var(--srHudH) + 50px)!important}#app.srHomeFullArena .worldDefis{top:calc(var(--srHudH) + 94px)!important}#app.srHomeFullArena #arena .floorTag{top:calc(var(--srHudH) + 1px)!important}}
`;
/* V526: restore the original combat arena height on iPhone.
   Keep Roman mastery inside the existing scrollable forge slot rather than
   enlarging the slot at the expense of the battle. */
style.textContent += `
#app.srHomeFullArena{--srForgeH:228px!important}
@media(max-height:700px){#app.srHomeFullArena{--srForgeH:214px!important}}
@media(max-width:370px){#app.srHomeFullArena{--srForgeH:180px!important}}
@media(max-height:720px){#app.srHomeFullArena{--srForgeH:174px!important}}
#app.srHomeFullArena #screen.fixed>.pad.mt4{overflow-y:auto!important;overflow-x:hidden!important;overscroll-behavior:contain!important;-webkit-overflow-scrolling:touch!important;scrollbar-width:thin!important}
#app.srHomeFullArena #screen.fixed>.pad.mt4>.homeForge{height:auto!important;max-height:none!important;min-height:100%!important;overflow:visible!important;flex-shrink:0!important}
#app.srHomeFullArena #homeForge .srRomanMasteryV525{display:block!important;visibility:visible!important;flex:0 0 auto!important}
`;
style.textContent += `
/* GO243: single compact resource row, preserve the test-banner clearance.
   Shortcut controls float at the arena edges, not in a second header row. */
#app.srHomeFullArena:has(.dock239){--srHudH:72px!important}
#app.srHomeFullArena:has(.dock239)>#hud{padding:20px 5px 3px!important;gap:4px!important;align-items:flex-start!important;background:linear-gradient(180deg,#0b2035 0%,#0b2035dd 82%,transparent)!important;border:0!important;box-shadow:none!important;pointer-events:none!important}
#app.srHomeFullArena:has(.dock239)>#hud::before,#app.srHomeFullArena:has(.dock239)>#hud::after{display:none!important}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox,#app.srHomeFullArena:has(.dock239)>#hud>.col{transform:none!important;margin:0!important;pointer-events:auto!important}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox{height:44px!important;min-height:44px!important;max-height:44px!important;padding:2px 4px!important;overflow:hidden!important}
#app.srHomeFullArena:has(.dock239)>#hud .avatar{width:30px!important;height:30px!important;min-width:30px!important}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox>.flex1{margin-left:5px!important;min-width:0}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox .row{flex-direction:column!important;align-items:flex-start!important;gap:2px!important}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox .pname{font-size:11px!important;line-height:12px!important;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox .power{font-size:10px!important;line-height:13px!important;padding:0 3px!important;white-space:nowrap}
#app.srHomeFullArena:has(.dock239)>#hud>.pbox .mute.tiny{display:none!important}
#app.srHomeFullArena:has(.dock239)>#hud>.col{flex:0 0 auto!important;position:static!important;padding-top:5px!important}
#app.srHomeFullArena:has(.dock239)>#hud>.col>.row:first-child{gap:3px!important}
#app.srHomeFullArena:has(.dock239)>#hud .curr{height:32px!important;min-height:32px!important;gap:2px!important;padding:1px 2px!important}
#app.srHomeFullArena:has(.dock239)>#hud .curr>b{font-size:11px!important;padding:0!important;white-space:nowrap}
#app.srHomeFullArena:has(.dock239)>#hud .curr>.plus{width:19px!important;height:19px!important;min-width:19px!important;max-height:19px!important;flex:0 0 19px!important}
#app.srHomeFullArena:has(.dock239)>#hud .homeShortcuts243{position:absolute!important;left:4px!important;right:auto!important;top:calc(var(--srHudH) + 4px)!important;display:flex!important;flex-direction:column!important;gap:3px!important;pointer-events:none!important}
#app.srHomeFullArena:has(.dock239)>#hud .homeShortcuts243 .menuBtn{display:none!important}
#app.srHomeFullArena:has(.dock239)>#hud .homeShortcuts243 .hudBtn,#app.srHomeFullArena:has(.dock239)>#srSystemInfoBtn{width:40px!important;height:44px!important;min-width:40px!important;max-width:40px!important;min-height:44px!important;flex:0 0 44px!important;background:#0b2035b8!important;border:1px solid #97c5eb77!important;border-radius:12px!important;box-shadow:none!important;color:#e3efff!important;pointer-events:auto!important}
#app.srHomeFullArena:has(.dock239)>#srSystemInfoBtn{position:absolute!important;right:4px!important;top:calc(var(--srHudH) + 4px)!important;z-index:71!important;font-size:17px!important}
#app.srHomeFullArena:has(.dock239) #arena .floorTag{top:calc(var(--srHudH) + 5px)!important;left:46px!important;right:46px!important;gap:3px!important}
#app.srHomeFullArena:has(.dock239) #arena .floorTxt{font-size:14px!important;letter-spacing:.5px!important;min-width:0!important;max-width:100%;padding:2px 5px!important}
#app.srHomeFullArena:has(.dock239) #arena .floorTag .fTrack{margin:0!important}
#app.srHomeFullArena:has(.dock239)>#toast{top:auto!important;bottom:calc(var(--srForgeH) + var(--srSkillH) + 64px + env(safe-area-inset-bottom))!important;right:8px!important;left:auto!important;max-width:min(170px,48%)!important}
#app.srHomeFullArena:has(.dock239) #rewardFeed{top:auto!important;bottom:calc(var(--srForgeH) + var(--srSkillH) + 100px + env(safe-area-inset-bottom))!important}
@media(max-width:370px){#app.srHomeFullArena:has(.dock239) #arena .floorTag{left:44px!important;right:44px!important}#app.srHomeFullArena:has(.dock239) #arena .floorTag .pill{font-size:9px!important;padding-inline:4px!important}#app.srHomeFullArena:has(.dock239)>#hud .curr>b{font-size:10px!important}}
`;
document.head.appendChild(style);
var app=document.getElementById('app'),screen=document.getElementById('screen');
function important(el,prop,value){if(el)el.style.setProperty(prop,value,'important');}

function eggReadyCandidate(){
  try{
    if(typeof S==='undefined'||!S||!Array.isArray(S.eggs))return null;
    var now=Date.now(),ready=S.eggs.filter(function(e){return !!(e&&Number(e.hatchEnd)>0&&Number(e.hatchEnd)<=now);});
    if(!ready.length)return null;
    ready.sort(function(a,b){
      var ar=0,br=0;
      try{ar=typeof PET_RARITY_ORDER!=='undefined'?PET_RARITY_ORDER.indexOf(a.rarity):0;}catch(_){}
      try{br=typeof PET_RARITY_ORDER!=='undefined'?PET_RARITY_ORDER.indexOf(b.rarity):0;}catch(_){}
      return br-ar;
    });
    return ready[0];
  }catch(_){return null;}
}
function eggReadyCount(){
  try{
    if(typeof S==='undefined'||!S||!Array.isArray(S.eggs))return 0;
    var now=Date.now();
    return S.eggs.filter(function(e){return !!(e&&Number(e.hatchEnd)>0&&Number(e.hatchEnd)<=now);}).length;
  }catch(_){return 0;}
}
function eggReadyArt(r){
  var key=String(r||'COMMUN').toLowerCase().replace(/é|è|ê|ë/g,'e').replace(/[^a-z0-9]+/g,'_');
  if(key==='peu_commun')key='commun';
  return 'art/eggs/'+key+'.png';
}
function eggReadyLabels(e){
  var rar=String((e&&e.rarity)||'COMMUN'),rarLabel=rar,species='';
  try{if(typeof RARITY!=='undefined'&&RARITY[rar]&&RARITY[rar].label)rarLabel=RARITY[rar].label;}catch(_){}
  try{if(typeof PET_SPECIES_BY_ID!=='undefined'&&e&&PET_SPECIES_BY_ID[e.species])species=PET_SPECIES_BY_ID[e.species].label;}catch(_){}
  return {rarity:rarLabel,species:species};
}
function decorateEggReady(){
  if(!screen)return;
  var world=screen.querySelector('.campaignWorld');
  var existing=screen.querySelector('.srEggReadyV377');
  var egg=eggReadyCandidate();
  if(!world||!egg){if(existing)existing.remove();return;}
  var labels=eggReadyLabels(egg),readyCount=eggReadyCount();
  var sig=String(egg.id||'')+'|'+String(egg.rarity||'')+'|'+String(egg.species||'')+'|'+readyCount;
  if(existing&&existing.getAttribute('data-sig')===sig)return;
  if(existing)existing.remove();
  var card=document.createElement('button');
  card.type='button';
  card.className='srEggReadyV377';
  card.setAttribute('data-act','go');
  card.setAttribute('data-arg','familiers');
  card.setAttribute('data-sig',sig);
  card.setAttribute('aria-label','Œuf prêt à éclore');
  card.innerHTML='<span class="srEggReadyCopyV377"><b>Œuf prêt à éclore'+(readyCount>1?' · '+readyCount:'')+'</b><small>'+labels.rarity.toUpperCase()+(labels.species?' · '+labels.species.toLowerCase():'')+(readyCount>1?' · voir les autres':'')+'</small></span><span class="srEggReadyNestV377"><img src="'+eggReadyArt(egg.rarity)+'" alt=""></span><span class="srEggReadyChevronV377">›</span>';
  world.appendChild(card);
}

function positionStarterRoadmapV463(){
  if(!screen)return;
  var world=screen.querySelector('.campaignWorld');
  var card=screen.querySelector('.srStarterRoadmapV461');
  var floor=screen.querySelector('#arena .floorTag');
  if(!world||!card||!floor)return;

  /* The stage label is gameplay information and always wins over onboarding UI.
     Place the compact roadmap below the ENTIRE floor tag (title + progress + wave
     chips), regardless of horizontal overlap. This fixes cases where a narrow
     right-hand card still covered "FACILE x-x" on iPhone-sized viewports. */
  card.classList.remove('srStarterTightV463');
  var wr=world.getBoundingClientRect(),fr=floor.getBoundingClientRect();
  var gap=8;
  var desired=Math.ceil(fr.bottom-wr.top+gap);
  card.style.setProperty('top',desired+'px','important');

  var cr=card.getBoundingClientRect();
  if(cr.bottom>wr.bottom-8){
    card.classList.add('srStarterTightV463');
    cr=card.getBoundingClientRect();
    var maxTop=Math.max(8,Math.floor(wr.height-cr.height-8));
    desired=Math.min(desired,maxTop);
    /* Never move it back into the protected stage band when room exists below. */
    if(wr.height-(fr.bottom-wr.top)>=cr.height+gap)desired=Math.ceil(fr.bottom-wr.top+gap);
    card.style.setProperty('top',desired+'px','important');
  }
  card.setAttribute('data-stage-safe-v463','1');
}

/* GO242: measure the real stage and navigation before placing the forge sheet.
   Do not guess percentages: the premium stage tag has different offsets on
   short screens. This only touches an open laboratory comparison. */
function positionForgeChoiceGO242(){
  if(!app||!screen)return;
  var overlay=app.querySelector('#overlay');
  if(!overlay||!overlay.querySelector('.srForgeChoiceGO209'))return;
  var floor=screen.querySelector('#arena .floorTag');
  var arena=screen.querySelector('#arena');
  var tabs=app.querySelector('#tabs');
  if(!floor||!arena||!tabs)return;
  var or=overlay.getBoundingClientRect(),fr=floor.getBoundingClientRect(),ar=arena.getBoundingClientRect(),tr=tabs.getBoundingClientRect();
  if(!or.height||!fr.height||!ar.height||!tr.height)return;
  var lower=Math.min(or.bottom,tr.top);
  var upper=Math.max(fr.bottom+6,ar.top+ar.height*.5);
  /* Protect the actual combat line, not merely the stage title. */
  if(screen.querySelector('#homeForge.dock239')&&typeof forgeHomeGroundGO245==='function'){
    var ground=forgeHomeGroundGO245(arena.clientHeight||ar.height,arena.clientWidth||ar.width,Math.max(0,fr.bottom-ar.top));
    upper=Math.max(upper,ar.top+ground+12);
  }
  var bottom=Math.max(0,Math.ceil(or.bottom-lower));
  var available=Math.max(0,Math.floor(lower-upper));
  var nextHeight=available+'px',nextBottom=bottom+'px';
  if(overlay.style.getPropertyValue('--srForgeSheetHeight')!==nextHeight)overlay.style.setProperty('--srForgeSheetHeight',nextHeight);
  if(overlay.style.getPropertyValue('--srForgeSheetBottom')!==nextBottom)overlay.style.setProperty('--srForgeSheetBottom',nextBottom);
}
window.__srPositionForgeChoiceGO242=positionForgeChoiceGO242;

function decorate(){
  if(!screen)return;
  positionForgeChoiceGO242();
  decorateEggReady();
  positionStarterRoadmapV463();
  var info=screen.querySelector('.homeForge .iBtn');
  if(info){
    ['width','height','min-width','min-height','max-width','max-height'].forEach(function(p){important(info,p,'28px');});
    important(info,'flex','0 0 28px');important(info,'padding','0');important(info,'margin','0');important(info,'border-radius','50%');important(info,'display','inline-flex');important(info,'align-items','center');important(info,'justify-content','center');important(info,'line-height','1');
    info.setAttribute('role','button');info.setAttribute('tabindex','0');info.setAttribute('aria-label','Informations sur les raretés');
  }
  var title=screen.querySelector('#topbar h2.title');var label=title&&String(title.textContent||'').trim();
  if(label==='Équipement'){var seg=screen.querySelector('.seg');if(seg)seg.classList.add('equipFiltersCompat');}
  if(label==='Réglages'){
    var card=screen.querySelector('.pad.mt6 > .card.frame');
    if(card){var rows=card.querySelectorAll('.row');for(var i=0;i<rows.length;i++){var row=rows[i];if(row.style&&row.style.flexWrap==='wrap'){row.classList.add('settingsStatGridCompat');for(var j=0;j<row.children.length;j++)row.children[j].classList.add('settingsStatCellCompat');break;}}}
  }
}
function sync(){
  if(!app||!screen)return;
  // V520: the Home content can mount after BottomNav has already fired.
  // Reconcile V83's compact state during this owner's existing scoped
  // #screen render cycle; do not add another broad MutationObserver.
  if(typeof window.__srSyncCampaignCompactV83==='function')window.__srSyncCampaignCompactV83();
  var home=screen.classList.contains('fixed')&&!!screen.querySelector('.campaignWorld');
  app.classList.toggle('srHomeFullArena',home);
  decorate();
}
var queued=false;function schedule(){if(queued)return;queued=true;requestAnimationFrame(function(){queued=false;sync();});}
window.__srApplyHomeCompatV119=decorate;
window.__srPositionStarterRoadmapV463=positionStarterRoadmapV463;
window.__srSyncHomeLayoutV219=sync;window.__srSyncHomeFramePhase2B=sync;
window.addEventListener('sr:bottomnavrendered',schedule);
var lastViewportWidth=Math.round(window.innerWidth||0);
function stableResizeSchedule(){
  var width=Math.round(window.innerWidth||0);
  // V436: Safari's address/tool bars change the visible height while scrolling.
  // Home geometry is flex-based, so a height-only resize must not redecorate
  // the whole Home tree. Width/orientation changes remain real layout changes.
  if(width===lastViewportWidth){positionForgeChoiceGO242();return;}
  lastViewportWidth=width;
  schedule();
}
window.addEventListener('resize',stableResizeSchedule,{passive:true});window.addEventListener('orientationchange',function(){lastViewportWidth=Math.round(window.innerWidth||0);schedule();},{passive:true});
/* V518: a Home rerender replaces the roadmap before its queued animation frame.
   Reconcile only fresh, unpositioned roadmap nodes during the existing direct
   #screen child mutation. Keep the scheduled frame for the remaining layout. */
try{var homeObserver=new MutationObserver(function(){
  if(app&&app.classList.contains('srHomeFullArena')&&screen.querySelector('.srStarterRoadmapV461:not([data-stage-safe-v463])')){
    positionStarterRoadmapV463();
  }
  // Reconcile compact state at the actual mount, before a potentially delayed Safari frame.
  if(typeof window.__srSyncCampaignCompactV83==='function')window.__srSyncCampaignCompactV83();
  schedule();
});homeObserver.observe(screen,{childList:true,subtree:false});}catch(_){}
/* V530: refresh the egg badge without re-positioning the entire Home layout every second. */
var eggTicker=setInterval(function(){if(app&&app.classList.contains('srHomeFullArena')&&!document.hidden){try{decorateEggReady();}catch(_){}}},1000);
window.addEventListener('pagehide',function(){try{clearInterval(eggTicker);}catch(_){}});sync();
})();