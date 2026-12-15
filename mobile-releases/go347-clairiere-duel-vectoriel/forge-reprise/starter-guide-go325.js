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
body[data-starter-guide325] #app .srStarterRoadmapV461,
body[data-skill-guide338] #app .srStarterRoadmapV461{display:none!important}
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
`;document.head.append(style);
const hole=document.createElement('div');hole.id='starterHole325';hole.hidden=true;
const panel=document.createElement('section');panel.id='starterLesson325';panel.hidden=true;
panel.setAttribute('aria-label','Guide du jeu');
panel.innerHTML='<small class="stamp325" hidden></small><b id="starterTitle325"></b><p id="starterText325" role="status"></p><button class="primary325" type="button">C’est parti</button><button class="skip325" type="button">Passer le guide</button>';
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
function close(){target=null;active='';panel.hidden=true;hole.hidden=true;finger.style.display='none';delete document.body.dataset.skillGuide338;pause(false);}
let tutorialHoldUntil338=0,retry338=0;
function skillPending338(){
 const state=typeof S==='undefined'?null:S;
 const sid=state?.tutorial?.firstSkillPending338;
 return state?.shadowreachPractice317&&typeof sid==='string'&&!state.tutorial.seen?.firstSkill338&&
   Number(state.recordFloor)<=10&&!!state.skills?.[sid]&&state.skillSlots?.slice(0,skillSlotCount(state)).includes(sid)?sid:null;
}
window.__srFirstSkillPending338=skillPending338;
window.__srFirstSkillEnrol338=sid=>{
 if(!S?.shadowreachPractice317||!S.tutorial||S.tutorial.seen?.firstSkill338||!S.skills?.[sid])return;
 S.tutorial.firstSkillPending338=sid;saveNow();request();
};
window.__srFirstSkillTry338=()=>{tutorialHoldUntil338=Date.now()+45000;request();};
window.__srSkillGuideHold338=sid=>route==='accueil'&&sid===skillPending338()&&Date.now()<tutorialHoldUntil338;
function finishSkill338(seen){
 if(!skillPending338())return;
 if(seen){S.tutorial.seen=S.tutorial.seen||{};S.tutorial.seen.firstSkill338=true;}
 delete S.tutorial.firstSkillPending338;tutorialHoldUntil338=0;saveNow();
 if(active==='skill338')close();
}
window.__srFirstSkillCast338=sid=>{if(sid===skillPending338())finishSkill338(true);};
function trySkillGuide338(state){
 const sid=skillPending338();if(!sid||route!=='accueil')return false;
 const ready=combat?.ctx==='campaign'&&combat.status==='fight'&&combat.enemies?.some(e=>e.alive)&&
   (combat.skillCds?.[sid]||0)<=0.05&&!skillSealed(combat,sid)&&!skillsFizzle(combat);
 if(ready&&(!state.autoSkills||window.__srSkillGuideHold338(sid))){
  const exact=[...document.querySelectorAll('#skillbar [data-act="castSkill"]')].find(x=>x.dataset.arg===sid);
  if(exact){exact.setAttribute('aria-label','Lancer '+SKILL_BY_ID[sid].name);show('skill338',exact,SKILL_BY_ID[sid].name,'Touche cette icône pour lancer ta compétence. Le cercle se remplit avant de pouvoir la relancer.','PREMIÈRE COMPÉTENCE');return active==='skill338';}
 }
 if(!retry338&&(!state.autoSkills||Date.now()<tutorialHoldUntil338))retry338=setTimeout(()=>{retry338=0;request();},250);
 return false;
}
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
 target=next;active=key;
 if(key==='skill338')document.body.dataset.skillGuide338='active';else delete document.body.dataset.skillGuide338;
 pause(key!=='skill338'||!S.autoSkills);
 const h=panel.querySelector('b'),p=panel.querySelector('p');if(h.textContent!==title)h.textContent=title;if(p.textContent!==copy)p.textContent=copy;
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
  show('intro',null,'Ton aventure commence','Ton héros attaque tout seul. Ensuite, tu forgeras ta première pièce.','SHADOWREACH');return;
 }
 if(trySkillGuide338(state))return;
 const o=state.onboardingV461,egg=state.eggs?.find(e=>String(e.id)===String(o?.starterEggId));
 const mini=document.querySelector('#skillbar .petMini');if(mini&&!mini.hasAttribute('aria-label'))mini.setAttribute('aria-label','Familiers');
 if(o?.starterEggStarted)document.body.dataset.eggGuideDone325='yes';
 if(!egg||o.starterEggStarted||skipped.has(String(egg.id))||eggIsHatching(egg)||eggStartReasonGO157(state,egg.id)){
  if(route==='accueil'&&state.onboardingV317?.raidUnlocked&&state.onboardingV317?.raidUnlockedReason==='minerai'&&!state.tutorial?.seen?.raid&&!skipped.has('raid')){
    show('raid',null,'Raids débloqués','Le Raid Minerai te permet de refaire tes réserves pour forger.','NOUVEAU');return;
  }
  close();if(document.getElementById('forgeGuide321')?.hidden===false)pause(true);return;
 }
 const key=String(egg.id);
 if(route==='accueil'){
  const dest=document.querySelector('#skillbar [data-act="go"][data-arg="familiers"]');
  if(dest){show(key,dest,'Premier œuf obtenu','Ouvre Familiers pour le faire éclore.','NOUVEAU');return;}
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
skip.addEventListener('click',()=>{if(active==='skill338')finishSkill338(false);else if(active)skipped.add(active);close();});
window.addEventListener('click',e=>{
 if(!active||(active==='skill338'&&S.autoSkills)||panel.contains(e.target)||(target&&target.contains(e.target)))return;
 e.preventDefault();e.stopImmediatePropagation();
},true);
const root=document.getElementById('app');
if(root)new MutationObserver(events=>{if(events.some(e=>!(e.target.nodeType===1&&e.target.closest?.('#arenaSlot'))))request();}).observe(root,{childList:true,subtree:true});
window.addEventListener('sr:modal-state',request);
window.addEventListener('resize',request,{passive:true});
window.addEventListener('scroll',request,{passive:true,capture:true});
request();
})();
