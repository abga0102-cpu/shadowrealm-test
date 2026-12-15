/* Guided start: pause the local rehearsal's fight, never egg timers or save state. */
(function(){
'use strict';
if(!window.__srPracticeRequested317)return;
document.body.classList.add('starterUi325');
const style=document.createElement('style');style.textContent=`
body[data-starter-guide325] #arenaSlot *{animation-play-state:paused!important}
body[data-starter-guide325] #app #tutorialCard[data-tutorial-key="combat"],
body[data-starter-guide325] #app #tutorialCard[data-tutorial-key="familier"],
body[data-egg-guide-done325] #app #tutorialCard[data-tutorial-key="familier"],
body[data-starter-guide325] #tutorialGuide,
body[data-starter-guide325] #app .srStarterRoadmapV461{display:none!important}
#starterHole325{position:fixed;z-index:610;pointer-events:none;border:2px solid #ffe4a0;border-radius:12px;box-shadow:0 0 0 150vmax #06101ccb;box-sizing:border-box}
#starterHole325.full325{inset:0!important;width:auto!important;height:auto!important;border:0;border-radius:0;background:#06101cbd;box-shadow:none}
#starterLesson325{position:fixed;z-index:620;width:min(310px,calc(100vw - 20px));transform:translateX(-50%);background:#14263c;border:1px solid #efcc7b;color:#f7f4e3;border-radius:14px;box-sizing:border-box;padding:12px 14px;box-shadow:0 8px 24px #020508ad;font:14px/1.35 system-ui}
#starterLesson325[hidden],#starterHole325[hidden]{display:none}
#starterLesson325 b{display:block;color:#ffe4a0;font-size:18px;line-height:1.2}
#starterLesson325 .stamp325{display:inline-flex;align-items:center;margin-bottom:8px;min-height:23px;border:1px solid #e8ca76;border-radius:20px;padding:0 10px;color:#ffeabd;background:#75512b75;box-shadow:0 0 16px #f4ba4b45;font:800 10px system-ui;letter-spacing:1px}
#starterLesson325 .stamp325[hidden]{display:none}
#starterLesson325.spark325 .stamp325{animation:stamp325 360ms ease-out both}
@keyframes stamp325{from{transform:translateY(4px) scale(.93);opacity:.2}to{transform:none;opacity:1}}
@media(prefers-reduced-motion:reduce){#starterLesson325.spark325 .stamp325{animation:none}}
body.starterUi325 #app #screen.fixed>#skillbar{background:none!important;border:0!important;box-shadow:none!important;gap:4px;padding:1px 5px!important;justify-content:center}
body.starterUi325 #app #screen.fixed>#skillbar>.slot,
body.starterUi325 #app #screen.fixed>#skillbar>.autoSk,
body.starterUi325 #app #screen.fixed>#skillbar>.petMini{flex:0 1 44px!important;width:44px!important;min-width:0!important;height:44px!important;min-height:44px!important;max-width:44px!important;border-radius:50%!important;padding:0!important;background:#1022395e!important;border:1px solid #d5e5fa48!important;box-shadow:none!important;justify-content:center}
body.starterUi325 #app #screen.fixed>#skillbar .srSkillCardV392,
body.starterUi325 #app #screen.fixed>#skillbar .srSkillEmptyCardV392{background:none!important;box-shadow:none!important;border:0!important}
body.starterUi325 #app #screen.fixed>#skillbar .petMini>.flex1,
body.starterUi325 #app #screen.fixed>#skillbar .petMini>svg,
body.starterUi325 #app #screen.fixed>#skillbar .srWeaponSlotV392 .catBar{display:none!important}
body.starterUi325 #app #screen.fixed>#skillbar .petMini img{max-width:84%!important;max-height:84%!important;pointer-events:none}

#starterLesson325 p{margin:5px 0 9px}
#starterLesson325 button{min-height:44px;background:#102034;color:#f0f3f5;border:1px solid #506880;border-radius:8px;padding:5px 10px;font:700 13px system-ui}
#starterLesson325 button.primary325{width:100%;background:#ffda8b;color:#192637;border:0}
#starterLesson325 button.skip325{min-height:32px;padding:3px 6px;background:none;border:0;text-decoration:underline;font-size:12px}
#starterFinger325{display:block;position:fixed;z-index:625;pointer-events:none;width:29px;height:35px;filter:drop-shadow(0 3px 4px #07111ded)}
#starterFinger325[hidden]{display:none}
#starterHole325{border:2px solid #aaf7ed;border-radius:20px;box-shadow:0 0 0 150vmax #07122896,0 0 22px 4px #54ffe87d}
#starterHole325.full325{border-radius:0;background:radial-gradient(ellipse at 50% 46%,#10193424,#071021a4 90%);backdrop-filter:saturate(.88)}
#starterLesson325{--spell:#8afce2;--haze:#184c5d;--light:#effffb;isolation:isolate;width:min(312px,calc(100vw - 20px));padding:15px 19px;text-align:center;border:1px solid #b8ffed36;border-radius:32px 32px 24px 24px;background:radial-gradient(ellipse at 50% -18%,var(--haze),transparent 79%),linear-gradient(172deg,#142740ed 0%,#101e38fa 68%,#101a31fc);box-shadow:0 13px 36px #071020a5,inset 0 1px 14px #b1f8e110;color:var(--light)}
#starterLesson325[data-spell327="raid"]{--spell:#e0bbff;--haze:#573766;--light:#fff3ff;border-color:#e4b7ff55}
#starterLesson325[data-spell327="intro"]{--spell:#ffd997;--haze:#593866;--light:#fff5e3;border-color:#ffbcab50}
#starterLesson325::after{content:"";position:absolute;inset:auto 16% -1px;height:2px;pointer-events:none;background:linear-gradient(90deg,transparent,var(--spell),transparent);opacity:.67}
#starterLesson325 b{color:var(--light);font:850 23px/1.05 system-ui,sans-serif;letter-spacing:-.7px;margin:2px 0 8px;text-wrap:balance}
#starterLesson325 p{margin:0 auto 10px;color:#e3edf8;font:650 14px/1.45 system-ui;max-width:250px;text-wrap:pretty}
#starterLesson325 .stamp325{margin:0 auto 4px;line-height:1;height:auto;min-height:0;padding:0;background:none;box-shadow:none;border:0;color:var(--spell);letter-spacing:2px;text-shadow:0 0 12px var(--haze)}
#starterLesson325 .stamp325[hidden],#starterLesson325 .spellArt327[hidden]{display:none}
#starterLesson325 .spellArt327{position:relative;height:90px;display:grid;place-items:center;margin:-10px auto 1px;pointer-events:none;isolation:isolate}
#starterLesson325 .spellArt327::before{content:"";position:absolute;width:135px;height:90px;background:radial-gradient(ellipse,#adfff650,transparent 65%);opacity:.78;z-index:-1}
#starterLesson325[data-spell327="raid"] .spellArt327::before{background:radial-gradient(ellipse,#df9fff74,transparent 67%)}
#starterLesson325 .spellArt327 svg{width:128px;height:88px;overflow:visible;filter:drop-shadow(0 5px 16px #9efce64e)}
#starterLesson325.spark325 .spellArt327 svg{animation:spellReveal327 .52s cubic-bezier(.15,.83,.25,1) both}
@keyframes spellReveal327{0%{opacity:0;transform:translateY(8px) scale(.8)}70%{opacity:1;transform:translateY(-2px) scale(1.05)}100%{opacity:1;transform:none}}
#starterLesson325 button.primary325{width:auto;min-width:146px;padding:0 16px;border-radius:25px;background:linear-gradient(180deg,var(--light),var(--spell));color:#171e33;box-shadow:0 3px 0 #07102080,0 0 20px #c5fffa33;font-weight:850}
#starterLesson325 button.skip325{display:block;margin:4px auto -3px;color:#c5d8e6;font-size:12px}
#starterLesson325 button.skip325[hidden]{display:none}
@media(prefers-reduced-motion:reduce){#starterLesson325.spark325 .spellArt327 svg{animation:none}}
`;document.head.append(style);
const spark327='<path d="M17 37l2-6 2 6 6 2-6 2-2 6-2-6-6-2zM104 21l2-7 2 7 7 2-7 2-2 7-2-7-7-2zM95 63l2-5 2 5 5 2-5 2-2 5-2-5-5-2z" fill="#eafff8"/><circle cx="33" cy="12" r="2" fill="#eaffff"/><circle cx="25" cy="70" r="3" fill="#70f5d2"/><circle cx="115" cy="55" r="2" fill="#d2fff5"/>';
const orbit327='<ellipse cx="64" cy="71" rx="45" ry="12" fill="none" stroke="#6cf5ed" opacity=".6" stroke-dasharray="86 18 42 13"/><ellipse cx="64" cy="70" rx="35" ry="8" fill="#7ef7d0" opacity=".14"/>';
const spells327={
 egg:'<svg viewBox="0 0 128 90" aria-hidden="true"><defs><linearGradient id="egg326Grad" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#fff5c3"/><stop offset=".42" stop-color="#76f7dd"/><stop offset="1" stop-color="#5074ce"/></linearGradient></defs>'+orbit327+'<path d="M40 52c0-17 13-38 24-38 12 0 24 21 24 38 0 16-10 24-24 24S40 68 40 52z" fill="url(#egg326Grad)" stroke="#d7fff1" stroke-width="2"/><path d="M64 15c7 5 17 20 18 37 0 10-6 15-18 17C47 68 43 59 45 47c2-13 9-27 19-32z" fill="none" stroke="#faffde" opacity=".64"/><path d="M62 26l-5 13 10 5-6 11 8 4 2 7" fill="none" stroke="#effff8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M42 60q24 16 45-4" fill="none" stroke="#54f7d8" stroke-width="2" opacity=".9"/>'+spark327+'</svg>',
 raid:'<svg viewBox="0 0 128 90" aria-hidden="true"><defs><linearGradient id="rift326Grad" x1="0%" y1="0%" x2="95%" y2="100%"><stop stop-color="#131a49"/><stop offset=".58" stop-color="#6849c8"/><stop offset="1" stop-color="#eebffe"/></linearGradient><linearGradient id="arch327Grad" x1="0%" y1="0%" x2="100%" y2="95%"><stop stop-color="#a4a4fd"/><stop offset="1" stop-color="#352957"/></linearGradient></defs><path d="M22 75l21-14h44l20 14-13 9H34z" fill="#bf9eff" opacity=".25"/><path d="M35 64V30l10-17L64 6l20 7 9 17v34H79V33l-5-9-10-4-10 4-5 9v31z" fill="url(#arch327Grad)" stroke="#d4beff" stroke-width="2" stroke-linejoin="round"/><path d="M49 66V33l5-9 10-4 10 4 5 9v33z" fill="url(#rift326Grad)"/><path d="M64 22v43m0-31 6 9-6 10-6-10z" fill="none" stroke="#f8ceff" stroke-width="1.5" opacity=".75"/><path d="M38 31h9m36 0h8M37 50h10m36 0h8M47 16l7 7m27-7-7 7" fill="none" stroke="#2d234e" stroke-width="2" opacity=".6"/><path d="M44 65h40l7 6H37zM37 72h54l8 6H29zM29 79h70l8 6H21z" fill="#605598" stroke="#d2bbff" stroke-width="1.25" stroke-linejoin="round"/><path d="M58 67l-5 17m19-17 5 17" stroke="#e9bfff" stroke-width="1.4" opacity=".9"/><path d="M18 45v13m-6-7h12M106 31v14m-7-7h14" stroke="#e3c9ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="24" cy="27" r="2" fill="#c2acef"/><circle cx="107" cy="57" r="2.1" fill="#eccdff"/></svg>',
 intro:'<svg viewBox="0 0 128 90" aria-hidden="true">'+orbit327+'<path d="M64 10l21 22-4 23-17 20-18-20-4-23z" fill="#8bf5f5" stroke="#bffff7" stroke-width="2"/><path d="M64 10L64 75 46 55 42 32z" fill="#456aff"/><path d="M64 10l21 22-21 7-22-7z" fill="#d9fff6"/><path d="M64 39v36l17-20 4-23z" fill="#0ab4d7"/><path d="M35 44l-9 13 12 10 6-6m48-18 10 13-12 10-7-6" fill="#9d8eff" stroke="#d5e0ff" stroke-width="1.5"/>'+spark327+'</svg>'
};

const hole=document.createElement('div');hole.id='starterHole325';hole.hidden=true;
const panel=document.createElement('section');panel.id='starterLesson325';panel.hidden=true;
panel.setAttribute('aria-label','Guide du jeu');
panel.innerHTML='<div class="spellArt327" hidden></div><small class="stamp325" hidden></small><b id="starterTitle325"></b><p id="starterText325" role="status"></p><button class="primary325" type="button">C’est parti</button><button class="skip325" type="button">Passer le guide</button>';
const primary=panel.querySelector('.primary325'),skip=panel.querySelector('.skip325');
const finger=document.createElementNS('http://www.w3.org/2000/svg','svg');
finger.id='starterFinger325';finger.setAttribute('viewBox','0 0 40 48');finger.setAttribute('aria-hidden','true');finger.style.display='none';
finger.innerHTML='<path d="M12 2h13v6c5 3 10 8 10 15v6c0 3-4 4-6 2 0 4-4 5-7 2-1 4-5 5-8 1v7c0 6-8 6-8 0V22L2 17c-2-3 0-7 4-5l6 3z" fill="#ffdb7d" stroke="#291d14" stroke-width="2.5"/>';
document.body.append(hole,panel,finger);
let target=null,active='',frame=0,lastToken='',scrollAttempts=0;
const skipped=new Set();
function pause(on){
 window.__srStarterGuidePaused325=on;
 if(on)document.body.dataset.starterGuide325='active';
 else delete document.body.dataset.starterGuide325;
}
function close(){target=null;active='';panel.hidden=true;hole.hidden=true;finger.style.display='none';pause(false);}
function show(key,next,title,copy,badge=''){
 const token=key+':'+(next?.dataset.act||next?.dataset.fam240Tab||'');
 const isNew=token!==lastToken;
 if(isNew){lastToken=token;scrollAttempts=0;}
 let r=next?.getBoundingClientRect();
 if(next&&(!r||r.width<3||r.height<3||next.disabled||next.getAttribute('aria-disabled')==='true')){close();return;}
 if(r&&(r.top<60||r.bottom>innerHeight-35)&&scrollAttempts++<2){
  next.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});r=next.getBoundingClientRect();
 }
 if(r&&(r.top<0||r.bottom>innerHeight||r.right<4||r.left>innerWidth-4)){close();return;}
 target=next;active=key;pause(true);
 const h=panel.querySelector('b'),p=panel.querySelector('p');if(h.textContent!==title)h.textContent=title;if(p.textContent!==copy)p.textContent=copy;
 const kind=key==='intro'?'intro':key==='raid'?'raid':'egg';
 panel.dataset.spell327=kind;
 const art=panel.querySelector('.spellArt327');art.hidden=!badge;if(badge&&art.dataset.kind!==kind){art.dataset.kind=kind;art.innerHTML=spells327[kind];}
 const stamp=panel.querySelector('.stamp325');stamp.hidden=!badge;if(stamp.textContent!==badge)stamp.textContent=badge;
 if(isNew){panel.classList.remove('spark325');if(badge){void stamp.offsetWidth;panel.classList.add('spark325');}}
 primary.hidden=!!next;primary.textContent=key==='raid'?'Voir les raids':'C’est parti';skip.hidden=!next&&key!=='raid';
 panel.hidden=false;hole.hidden=false;hole.classList.toggle('full325',!r);
 panel.style.left='50%';
 if(!r){finger.style.display='none';panel.style.top=Math.max(70,(innerHeight-panel.offsetHeight)/2)+'px';return;}
 hole.style.left=(r.left-3)+'px';hole.style.top=(r.top-3)+'px';hole.style.width=(r.width+6)+'px';hole.style.height=(r.height+6)+'px';
 const above=r.top>=panel.offsetHeight+55;
 const top=above?r.top-panel.offsetHeight-44:r.bottom+44;
 panel.style.top=Math.max(8,Math.min(innerHeight-panel.offsetHeight-8,top))+'px';
 finger.style.display='block';finger.style.left=Math.max(4,Math.min(innerWidth-31,r.left+r.width*.5-8))+'px';
 finger.style.top=(above?r.top-39:r.bottom+5)+'px';finger.style.transform=above?'none':'rotate(180deg)';
}
function sync(){
 const state=typeof S==='undefined'?null:S;
 if(!state||!state.shadowreachPractice317||document.getElementById('overlay')){close();return;}
 if(route==='accueil'&&Number(state.floor)===1&&!state.tutorial?.seen?.combat&&!skipped.has('intro')){
  show('intro',null,'L’appel du cristal','Ton héros combat tout seul. Bientôt, le cristal te permettra de forger ta première pièce.','SHADOWREACH');return;
 }
 const o=state.onboardingV461,egg=state.eggs?.find(e=>String(e.id)===String(o?.starterEggId));
 const mini=document.querySelector('#skillbar .petMini');if(mini&&!mini.hasAttribute('aria-label'))mini.setAttribute('aria-label','Familiers');
 if(o?.starterEggStarted)document.body.dataset.eggGuideDone325='yes';
 if(!egg||o.starterEggStarted||skipped.has(String(egg.id))||eggIsHatching(egg)||eggStartReasonGO157(state,egg.id)){
  if(route==='accueil'&&state.onboardingV317?.raidUnlocked&&state.onboardingV317?.raidUnlockedReason==='minerai'&&!state.tutorial?.seen?.raid&&!skipped.has('raid')){
    show('raid',null,'Raids débloqués','Le portail du Raid Minerai est ouvert. Tu peux y refaire tes réserves.','UN PORTAIL S’OUVRE');return;
  }
  close();if(document.getElementById('forgeGuide321')?.hidden===false)pause(true);return;
 }
 const key=String(egg.id);
 if(route==='accueil'){
  const dest=document.querySelector('#skillbar [data-act="go"][data-arg="familiers"]');
  if(dest){show(key,dest,'Ton premier œuf','Ouvre Familiers pour le faire éclore.','TROUVAILLE');return;}
 }
 if(route==='familiers'){
  const tabs=document.querySelector('.fam240Tabs [data-fam240-tab="eggs"]');
  if(tabs&&!tabs.classList.contains('on')){show(key,tabs,'Ton premier œuf','Touche « Œufs ».');return;}
  const start=[...document.querySelectorAll('#screen [data-act="startEgg"]')].find(x=>x.dataset.arg===key);
  if(start){const label=start.textContent.trim().replace(/\s+/g,' ')||'Éclore';show(key,start,'Lance l’éclosion','Touche « '+label+' » pour lancer le minuteur.');return;}
 }
 close();
}
function request(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});}
primary.addEventListener('click',()=>{
 if(active==='raid'){
  skipped.add('raid');close();nav('raid');
  requestAnimationFrame(()=>{if(route==='raid'){checkTutorial('raid');if(tutorialCurrentKey==='raid')tutorialNext();}});
  return;
 }
 if(active!=='intro')return;
 skipped.add('intro');if(tutorialCurrentKey!=='combat')checkTutorial('accueil');if(tutorialCurrentKey==='combat')tutorialNext();close();
});
skip.addEventListener('click',()=>{if(active)skipped.add(active);close();});
window.addEventListener('click',e=>{
 if(!active||panel.contains(e.target)||(target&&target.contains(e.target)))return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
const root=document.getElementById('app');
if(root)new MutationObserver(events=>{if(events.some(e=>!(e.target.nodeType===1&&e.target.closest?.('#arenaSlot'))))request();}).observe(root,{childList:true,subtree:true});
window.addEventListener('sr:modal-state',request);
window.addEventListener('resize',request,{passive:true});
window.addEventListener('scroll',request,{passive:true,capture:true});
request();
})();
