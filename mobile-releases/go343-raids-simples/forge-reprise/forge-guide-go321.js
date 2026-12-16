/* A non-interactive pointer for the first Forge lesson of the rehearsal. */
(function(){
'use strict';
if(!window.__srPracticeRequested317)return;
const style=document.createElement('style');style.textContent=`
body[data-forge-lesson321] #app #tutorialCard[data-tutorial-key="forge"],
body[data-forge-lesson321] #tutorialGuide,
body[data-forge-lesson321] #app .srStarterRoadmapV461{display:none!important}
body[data-forge-lesson321]:has(#overlay .dropOnly307) #srPracticeSwitch317{display:none!important}
.forgeFocus321{outline:2px solid #ffdd83!important;outline-offset:3px;box-shadow:0 0 15px #f4bc4670!important}
#forgeGuide321{position:fixed;z-index:640;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:4px;width:min(224px,calc(100vw - 16px));transform:translateX(-50%)}
#forgeGuide321[hidden]{display:none}
#forgeGuide321 span{background:#12243a;color:#fff4d1;border:1px solid #efcd76;border-radius:20px;box-shadow:0 3px 12px #020512c7;padding:7px 12px;font:800 13px/1.2 system-ui,sans-serif;text-align:center}
#forgeGuide321 svg{width:34px;height:40px;flex:none;filter:drop-shadow(0 3px 4px #07111ded);animation:forgePoint321 .85s ease-in-out infinite alternate}
#forgeGuide321.below321{flex-direction:column-reverse}
#forgeGuide321.below321 svg{animation-name:forgePointUp321}
@keyframes forgePoint321{to{transform:translateY(4px)}}
@keyframes forgePointUp321{from{transform:rotate(180deg)}to{transform:translateY(-4px) rotate(180deg)}}
@media(prefers-reduced-motion:reduce){#forgeGuide321 svg{animation:none}#forgeGuide321.below321 svg{transform:rotate(180deg)}}
`;document.head.append(style);
const pointer=document.createElement('div');pointer.id='forgeGuide321';pointer.hidden=true;
const caption=document.createElement('span');caption.id='forgeHint321';caption.setAttribute('role','status');
pointer.append(caption);
pointer.insertAdjacentHTML('beforeend','<svg viewBox="0 0 40 48" aria-hidden="true"><path d="M12 2h13v6c5 3 10 8 10 15v6c0 3-4 4-6 2 0 4-4 5-7 2-1 4-5 5-8 1v7c0 6-8 6-8 0V22L2 17c-2-3 0-7 4-5l6 3z" fill="#ffdb7d" stroke="#291d14" stroke-width="2.5" stroke-linejoin="round"/><path d="M11 20v17" stroke="#fff1ba" stroke-width="2" stroke-linecap="round"/></svg>');
document.body.append(pointer);
const symbol=pointer.querySelector('svg');
let target=null,frame=0;
function reset(){
 if(target){target.classList.remove('forgeFocus321');if(target.getAttribute('aria-describedby')==='forgeHint321')target.removeAttribute('aria-describedby');}
 target=null;pointer.hidden=true;
}
function pulse(next,txt){
 if(!next||next.disabled||next.getAttribute('aria-disabled')==='true'){reset();return;}
 const r=next.getBoundingClientRect();
 const x=r.left+r.width*.5;
 if(r.width<6||r.height<6||r.top<0||r.bottom>innerHeight+1||x<0||x>innerWidth){reset();return;}
 if(target!==next){reset();target=next;next.classList.add('forgeFocus321');if(!next.hasAttribute('aria-describedby'))next.setAttribute('aria-describedby','forgeHint321');}
 if(caption.textContent!==txt)caption.textContent=txt;
 if(pointer.hidden)pointer.hidden=false;
 const below=r.top<90;
 pointer.classList.toggle('below321',below);
 const top=below?r.bottom+6:r.top-pointer.offsetHeight-7;
 const shownX=Math.min(innerWidth-pointer.offsetWidth/2-7,Math.max(pointer.offsetWidth/2+7,x));
 pointer.style.left=shownX+'px';pointer.style.top=Math.max(2,top)+'px';
 symbol.style.position='relative';symbol.style.left=(x-shownX+7)+'px';
}
function sync(){
 const state=typeof S==='undefined'?null:S;
 const tutorial=state?.tutorial, count=Number(state?.forge?.summonCount)||0;
 const first=!count&&!!tutorial?.forgeIntroReadyV321&&!tutorial?.seen?.forge&&typeof route!=='undefined'&&route==='accueil';
 const awaiting=count===1&&!!tutorial?.forgeIntroCompletedV321&&!!forgePendingGO209()[0];
 const result=awaiting&&!!document.querySelector('#overlay .dropOnly307');
 const review=awaiting&&typeof route!=='undefined'&&route==='accueil'&&!document.getElementById('overlay');
 if(first||result||review)document.body.dataset.forgeLesson321='true';
 else delete document.body.dataset.forgeLesson321;
 const back=document.getElementById('srPracticeSwitch317');
 if(back){const label=first||review?'Ma partie':'Partie test · Ma partie';if(back.textContent!==label)back.textContent=label;}
 if(result){
  const item=forgePendingGO209()[0];if(!item){reset();return;}
  const cmp=forgeComparisonGO232(state,item), equip=!cmp.current||cmp.delta>0;
  pulse(document.querySelector('#overlay .dropOnly307 [data-act="'+(equip?'forgeEquipGO209':'forgeSellGO209')+'"]'),equip?(cmp.current?'Échange pour la meilleure pièce':'Équipe ta première pièce'):'Vends la pièce moins forte');
  return;
 }
 if(review){
  const tray=document.querySelector('#homeForge .forgeTray362');
  if(tray){
   if(!tray.open)pulse(tray.querySelector('summary'),'Touche « Butin » pour voir ta pièce');
   else{
    const cmp=forgeComparisonGO232(state,forgePendingGO209()[0]),equip=!cmp.current||cmp.delta>0;
    pulse(document.querySelector('#homeForge .forgeTrayReview362 [data-act="'+(equip?'forgeEquipGO209':'forgeSellGO209')+'"]'),equip?'Équipe ta pièce':'Vends la pièce moins forte');
   }
   return;
  }
  pulse(document.querySelector('#homeForge [data-act="forgeReviewGO209"]'),'Touche « Décider » pour voir ta pièce');
  return;
 }
 if(first&&!document.getElementById('overlay')){
  pulse(document.querySelector('#homeForge [data-act="forgeFromAuto254"][data-arg="1"]'),'Touche le cristal pour forger');
  return;
 }
 reset();
}
function request(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;sync();});}
const root=document.getElementById('app');
if(root)new MutationObserver(events=>{if(events.some(e=>!(e.target.nodeType===1&&e.target.closest?.('#arenaSlot'))))request();}).observe(root,{childList:true,subtree:true});
window.addEventListener('sr:modal-state',request);
document.addEventListener('toggle',event=>{if(event.target.matches?.('.forgeTray362'))request();},true);
window.addEventListener('resize',request,{passive:true});window.addEventListener('scroll',request,{passive:true,capture:true});
window.visualViewport?.addEventListener('resize',request,{passive:true});
request();
})();
