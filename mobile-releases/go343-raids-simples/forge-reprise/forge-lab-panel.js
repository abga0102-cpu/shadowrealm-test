/* SHADOWREACH · Forge Panel Authority V266 / V458
   Canonical renderer-level Home Forge authority.
   V458 restores the always-visible Auto-Forge filter and owns the organized
   Auto-Forge/filter modal layout. UI-only: no economy/progression/save changes.
*/
(function(){
'use strict';
if(window.__srForgePanelAuthorityV266)return;window.__srForgePanelAuthorityV266=true;
if(typeof S==='undefined'||!S.forge||typeof SCREENS==='undefined'||!SCREENS.accueil)return;
var nativeAccueil=SCREENS.accueil;
var SPEED_KEY='shadowreach.forge.speed.open.v266';
function safe(fn,fallback){try{return fn();}catch(_){return fallback==null?'':fallback;}}
function esc2(s){return String(s==null?'':s).replace(/[&<>\"]/g,function(c){return c==='&'?'&amp;':c==='<'?'&lt;':c==='>'?'&gt;':'&quot;';});}
function speedOpen(){try{return sessionStorage.getItem(SPEED_KEY)==='1';}catch(_){return false;}}
function setSpeedOpen(v){try{sessionStorage.setItem(SPEED_KEY,v?'1':'0');}catch(_){} }
try{var forgeStyle522=document.createElement('style');forgeStyle522.textContent='#homeForge.srForgePanel266 .srForgeLifetime445{display:block!important;visibility:visible!important;opacity:1!important;flex:0 0 auto!important;height:auto!important;min-height:65px!important;overflow:visible!important;padding:10px!important;margin:9px 0!important;border:1px solid #d3ad6a!important;border-radius:11px!important;background:linear-gradient(110deg,#192a3d,#1d2340)!important}#homeForge.srForgePanel266 .srForgeLifetimeTop445{display:flex!important;justify-content:space-between!important;gap:8px!important}#homeForge.srForgePanel266 .srForgeLifetimeMeta445{display:flex!important;flex-wrap:wrap!important;gap:5px!important}';document.head.appendChild(forgeStyle522);}catch(_){}
try{var forgeStyle519=document.createElement('style');forgeStyle519.id='srForgeVisual519';forgeStyle519.textContent='#homeForge.srForgePanel266{border:1px solid #e6b75b!important;border-radius:17px!important;background:radial-gradient(ellipse at 83% 5%,#74412675,transparent 50%),radial-gradient(ellipse at 12% 65%,#225b8a65,transparent 55%),linear-gradient(145deg,#14273e,#0a1424 65%,#261522)!important;box-shadow:inset 0 1px 0 #ffda8855,0 0 22px #e9953433!important}#homeForge.srForgePanel266 .srForgeHead266{border-bottom:1px solid #e2ae6755!important;padding-bottom:9px!important}#homeForge.srForgePanel266 .srForgeHeadLeft266>b{font-size:15px!important;color:#ffe3a5!important;text-shadow:0 0 12px #ff9b50!important}#homeForge.srForgePanel266 .srForgeActions266{gap:8px!important}#homeForge.srForgePanel266 .srForgeInlineAccels511{max-height:none!important;height:auto!important;overflow:visible!important;border:1px solid #edb965!important;background:linear-gradient(140deg,#142f4c,#171c38)!important;box-shadow:0 0 15px #ebb25722!important}#homeForge.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedList266{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr))!important;overflow:visible!important}#homeForge.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedChip266{min-height:50px!important;touch-action:manipulation!important;pointer-events:auto!important}';document.head.appendChild(forgeStyle519);}catch(_){}
try{var forgeStyle514=document.createElement('style');forgeStyle514.textContent=".srForgePanel266{padding:10px 10px 12px!important;border-color:#c89a46!important;background:linear-gradient(145deg,#14273b 0%,#0a172a 62%,#271a18 100%)!important;box-shadow:inset 0 1px 0 #f5cb7655,0 0 18px #ff8b2225!important}.srForgePanel266 .srForgeHead266{min-height:32px;height:auto;flex-basis:auto;border-bottom:1px solid #bd8c4755;padding-bottom:6px}.srForgePanel266 .srForgeHeadLeft266>b{font-size:13px;text-shadow:0 0 8px #ffb64877}.srForgePanel266 .srForgeLifetime445{padding:8px;margin:8px 0;background:linear-gradient(100deg,#1c2233,#142d40)}.srForgePanel266 .srForgeFilter266{margin-top:8px!important}.srForgePanel266 .srForgeUpgrade266{margin-top:9px!important;min-height:43px!important;padding:7px!important}.srForgePanel266 .srForgeLootReserve266{min-height:0!important;height:0!important;flex:0 0 0!important;overflow:hidden!important}.srForgePanel266 .srForgeUpgrade266.running .srForgeSpeedPop266{display:none!important}.srForgePanel266 .srForgeInlineAccels511{position:relative;z-index:3;display:block;clear:both;box-sizing:border-box;width:100%;margin:9px 0;padding:10px;border:1px solid #d3a65c;border-radius:12px;background:linear-gradient(120deg,#112b40,#0c1a2d);box-shadow:inset 0 0 15px #e0a64a17}.srForgePanel266 .srForgeInlineAccels511>b{display:block;font:800 11px/1.35 system-ui;color:#b8f6ff;margin-bottom:9px;letter-spacing:.4px}.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedList266{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;overflow:visible}.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedChip266{box-sizing:border-box;width:100%;min-width:0;min-height:48px;padding:9px 6px;font-size:12px;position:relative;z-index:4;touch-action:manipulation;white-space:normal;border:1px solid #69a7cb;border-radius:9px;background:linear-gradient(180deg,#214a65,#102638);color:#fff}.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedChip266 b{color:#f7d587}.srForgePanel266 .srForgeUpgrade266.running .srForgeSpeedBtn266{min-height:34px;height:34px;min-width:100px;font-size:11px}@media(max-width:390px){.srForgePanel266 .srForgeInlineAccels511 .srForgeSpeedList266{gap:6px}.srForgePanel266 .srForgeInlineAccels511{padding:8px}}";document.head.appendChild(forgeStyle514);}catch(_){}
function forgeAccelHTML(){return runeFinishButtonGO130("forge");}
function speedPopover(){var open=speedOpen();return '<div class="srForgeSpeedPop266 '+(open?'open':'')+'" aria-hidden="'+(open?'false':'true')+'"><div class="srForgeSpeedPopHead266"><b>Runes</b><button type="button" class="srForgeSpeedClose266" aria-label="Fermer">×</button></div><div class="srForgeSpeedList266">'+forgeAccelHTML()+'</div></div>';}
function speedBtn(){return '<button type="button" class="srForgeSpeedBtn266 '+(speedOpen()?'open':'')+'" aria-expanded="'+(speedOpen()?'true':'false')+'">⚡<span>Runes</span></button>';}
function upgradeHTML(){var atMax=safe(function(){return S.forge.level>=RULES.FORGE_MAX;},false);if(atMax)return '<div class="srForgeUpgrade266 max"><b>Forge au niveau maximum</b></div>';var now=Date.now(),end=Number(S.forge.upgradeEnd||0),upgrading=end>now,done=end>0&&!upgrading;if(done)return '<div class="srForgeUpgrade266"><div class="srForgeUpText266"><b>Amélioration terminée</b><span class="mute tiny">Niv.'+(S.forge.level+1)+' prêt</span></div>'+safe(function(){return btn('Récupérer',{cls:'green',small:true,act:'forgeCollect',style:'width:auto;flex:0 0 auto'});},'<button data-act="forgeCollect">Récupérer</button>')+'</div>';if(upgrading){var total=Math.max(1,safe(function(){return forgeUpgTimeFor(S);},1)),remain=Math.max(0,(end-now)/1000),pct=Math.max(0,Math.min(100,100-remain/total*100));var progress=safe(function(){return bar(pct,C.gold,3);},'<div class="srForgeProgressFallback266"><i style="width:'+pct+'%"></i></div>');return '<div class="srForgeUpgrade266 running"><div class="srForgeUpText266 flex1"><div class="srForgeUpLine266"><b>Niv.'+(S.forge.level+1)+'</b><span>'+safe(function(){return fmtTime(remain);},Math.ceil(remain)+'s')+'</span></div>'+progress+'</div>'+speedBtn()+speedPopover()+'</div>';}var cost=safe(function(){return forgeUpgCostFor(S);},0),ok=Number(S.gold||0)>=cost,time=safe(function(){return forgeUpgTimeFor(S);},0);return '<div class="srForgeUpgrade266"><div class="srForgeUpText266"><span class="mute tiny">Prochaine amélioration</span><b>Niv.'+(S.forge.level+1)+' · '+safe(function(){return fmt(cost);},cost)+' or · '+(time<=0?'Instantané':safe(function(){return fmtTime(time);},time+'s'))+'</b></div>'+safe(function(){return btn('Améliorer',{small:true,cls:ok?'green':'',act:'forgeUpgradeAsk',dis:!ok,style:'width:auto;flex:0 0 auto'});},'<button data-act="forgeUpgradeAsk" '+(!ok?'disabled':'')+'>Améliorer</button>')+'</div>';}
let trayOpen362=false;
document.addEventListener('toggle',event=>{
 if(event.target.matches?.('#homeForge .forgeTray362'))trayOpen362=event.target.open;
},true);
function forgeDeck362(){
 const pending=forgePendingGO209(),n=pending.length,top=pending[0],active=S.forge.autoForge,busy=forgeAnimActive();
 const space=forgeHasSpace362(),enough=S.minerai>=forgeCost(S.forge.level);
 const beat=forgeTrayBeat362,elapsed=beat?Date.now()-beat.at:999;
 const fresh=elapsed>=0&&elapsed<540?pending.find(it=>it.id===beat.item):null;
 const hot=elapsed>=0&&elapsed<540;
 const delay=busy?Math.max(0,forgeAnim.duration-(forgeAnim.until-Date.now())):hot?elapsed:0;
 const talisman='<svg class="forgeGem362" viewBox="0 0 128 88" aria-hidden="true" focusable="false">'+
  '<ellipse cx="64" cy="79" rx="49" ry="5" fill="#624a36" opacity=".22"/>'+
  '<path d="M22 58l16-9h52l16 9 10 12-15 9H27L12 70Z" fill="#54645f" stroke="#283b35" stroke-width="2"/>'+
  '<path d="m22 58 16-9h52l16 9-17 10H38Z" fill="#a5a18b" stroke="#465b4f" stroke-width="1.7"/>'+
  '<path d="m28 69 14 2h45l13-3M30 74h13m43 0h14" fill="none" stroke="#ced1a9" stroke-width="1.6" stroke-linecap="round"/>'+
  '<g class="forgeQuartz362" stroke="#284b50" stroke-width="1.6" stroke-linejoin="round">'+
  '<path d="m34 58-12-19 4-13 18 12 9 23Z" fill="#649d9d"/><path d="m76 61 11-27 17-11 3 14-13 21Z" fill="#78af9c"/>'+
  '<path d="M43 32 64 6l20 19 5 13-13 25H51Z" fill="#75cec4"/>'+
  '<path d="M43 32 59 38 51 63Z" fill="#357e8d"/><path d="m59 38 5-32 20 19Z" fill="#c6f2df"/>'+
  '<path d="m59 38 25-13 5 13-13 25Z" fill="#49a89c"/><path d="m59 38 17 25H51Z" fill="#79d6c5"/>'+
  '<path d="m53 28 11-15-3 15-6 7Zm28 3-9 5 7-1Z" fill="#f3ffdb" stroke="none"/></g>'+
  '<path class="forgeLight362" d="M64 12 68 31 86 37 68 41 63 58 58 42 39 36 58 31Z" fill="#fff5a9"/></svg>';
 const buttons=btn(active?'Arrêter l’auto':'Lancer l’auto',{cls:active?'dark':'green',act:'forgeTrayAuto362'})+
  btn('Réglages',{cls:'ghost',act:'forgeFilter'});
 let review='';
 if(n){
  const m=forgeComparisonGO232(S,top),cur=m.current,it=top,field=m.primaryLabel==='ATQ'?'damage':'hp';
  const stats=(cur?fmtEquipStat(Number(cur[field]||0))+' → ':'')+fmtEquipStat(Number(it[field]||0))+' '+m.primaryLabel;
  const bonus=(it.affixes||[]).map(dropBonus304).filter(Boolean);
  review='<div class="forgeTrayReview362"><b>'+esc2(equipmentDisplayName(it))+'</b><strong>'+esc2(stats)+'</strong>'+
   (bonus.length?'<p>'+bonus.map(esc2).join(' · ')+'</p>':'')+'<div>'+
   btn('Équiper',{cls:'green',act:'forgeEquipGO209',arg:it.id,arg2:S.forgeFlowGO208.sequence})+
   btn('Vendre · '+fmt(ShadowreachForgeFlow.salePrice(it))+' Or',{cls:'dark',act:'forgeSellGO209',arg:it.id,arg2:S.forgeFlowGO208.sequence})+
   '</div></div><div class="forgeTrayRoll362" aria-label="Pièces accumulées">'+pending.map((j,i)=>'<span title="'+esc2(equipmentDisplayName(j))+'">'+(i+1)+' · '+esc2(equipmentDisplayName(j))+'</span>').join('')+'</div>';
 }
 return '<div class="forgeDeck362" data-forge-motion362="'+(busy?'charge':hot?'impact':'still')+'" style="--forge-delay362:-'+delay+'ms">'+
  '<div class="forgeBench362"><button type="button" class="strike279 forgeStrike362" data-act="forgeFromAuto254" data-arg="1" '+
  (!enough||!space||busy?'disabled':'')+' aria-label="Forger une pièce">'+talisman+'<b>Forger</b></button>'+
  '<details class="forgeTray362"'+(trayOpen362?' open':'')+'><summary class="forgeTrayToggle362"><i aria-hidden="true">'+ic('bag',19)+'</i>'+
  '<b>Butin</b><span>'+n+(n===1?' pièce':' pièces')+'</span></summary></details>'+
  (fresh?'<div class="forgeFly362" aria-hidden="true">'+slotIcon(fresh.slot,29,fresh,true)+'</div>':'')+'</div>'+
  '<div class="forgeDeckActions362">'+buttons+'</div>'+
  (!space?'<p class="forgeBenchNote362">Plateau plein : examine une pièce.</p>':active&&!enough?'<p class="forgeBenchNote362">Auto en attente de minerai.</p>':'')+
  '<div class="forgeTrayBody362">'+(review||'<p class="forgeBenchNote362">Les pièces gardées arrivent ici.</p>')+'</div></div>';
}
function actionsHTML(){
 if(forgeTrayMode362())return forgeDeck362();
 const striking=forgeAnimActive();
 if(forgePendingGO209().length)return '<div class="srForgeActions266">'+btn("Décider · "+forgePendingGO209().length+" pièce(s)",{cls:"green",act:"forgeReviewGO209",style:"min-height:44px"})+'</div>';
 const active=S.forge.autoForge, batch=Math.max(1,Number(S.forge.autoBatch||1));
 const label=active?'Auto ×'+batch:'Auto';
 // The strike belongs to the crystal, not to the layout around it.
 const feedback=striking?' data-striking="true" aria-disabled="true" aria-busy="true" style="--strike-offset:-'+
  Math.max(0,FORGE_ANIM_MS-(forgeAnim.until-Date.now()))+'ms"':'';
 const manual='<button type="button" class="strike279" data-act="forgeFromAuto254" data-arg="1" aria-label="Forger une pièce"'+feedback+'>'+
  '<svg viewBox="0 0 126 80" aria-hidden="true" focusable="false">'+
  '<ellipse cx="63" cy="72" rx="53" ry="6" fill="#9d664c" opacity=".3"/>'+
  '<g stroke="#252239" stroke-width="3" stroke-linejoin="round">'+
  '<path fill="#385786" d="M37 60 17 40 19 21 41 31 54 57M83 58 89 26 111 17 109 40 96 59"/>'+
  '<path fill="#56e2ff" d="M63 2 87 23 78 59 49 59 39 23Z"/>'+
  '<path fill="#98604a" d="M19 48 43 55H83L107 48 104 62 112 69 94 74H32L14 69 22 62Z"/></g>'+
  '<path fill="#078ade" d="M40 23 58 29 63 55 50 55ZM84 23 76 54 63 55 71 30Z"/>'+
  '<path fill="#243f9d" d="M62 54 56 29 71 29ZM22 27 38 35 44 51 35 46ZM106 23 95 36 91 49 104 37Z"/>'+
  '<path fill="#b9fffa" d="M63 5 56 29 42 23ZM63 5 83 23 71 29ZM20 24 38 33 32 37ZM107 21 92 29 92 38Z"/>'+
  '<path fill="white" d="M50 9 52 18 61 20 52 22 50 31 48 22 39 20 48 18Z"/>'+
  '<path fill="#ffca68" d="M21 51 44 57H82L105 51 102 57 84 62H42L24 57ZM19 68 36 65H90L107 68 92 72H34Z"/>'+
  '<path stroke="#342336" stroke-width="3" fill="#36eaff" d="M63 49 74 61 63 74 52 61Z"/></svg>'+
  (striking?'<span class="forgeSparks292" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>':'')+
  '<span class="stock283">'+ic('minerai',14)+' '+fmt(S.minerai)+'</span></button>';
 return '<div class="srForgeActions266">'+manual+btn(label,{cls:active?'green':'blue',act:'forgeFilter',style:'flex:1;min-width:0'})+'</div>';
}
// Forge mastery is shared. Each card shows the actual stat of the worn item.
function wornGrid239(){
 return '<div class="worn239" role="group" aria-label="Équipement porté">'+SLOTS.map(function(slot){
  const item=S.equipped[slot],label=SLOT_LABEL[slot];
  const tone=item&&RARITY[item.rarity]?RARITY[item.rarity].c:'#45637e';
  const attack=MASTERY_STAT[slot]==='dmg';
  const value=item?(attack?'ATQ ':'PV ')+fmtEquipStat(Number(item[attack?'damage':'hp'])||0):label;
  const title=item?equipmentDisplayName(item)+' · '+value:label+' · Vide';
  return '<button type="button" class="gear239" data-act="itemDetail" data-arg="'+esc2(item?item.id:'')+
   '" data-arg2="'+slot+'" aria-label="'+esc2(title)+'" style="--metal:'+tone+'">'+
   slotIcon(slot,32,item)+'<span>'+esc2(value)+'</span></button>';
 }).join('')+'</div>';
}
// Session-only world chat. Transport is loaded only after explicit consent.
// world-transport284.js bundles joinRoom from trystero 0.25.4 (esbuild 0.25.12, ESM).
const world284=(()=>{
 const log=[],peers=new Set(),muted=new Set(),recent=new Map();
 let room=null,action=null,busy=false,pending=false,unread=0,last=0,epoch=0,waitTimer=0,relayRequest=null,joinIssue=false;
 const dialog=document.createElement('dialog');
 dialog.id='world284';
 dialog.setAttribute('aria-label','Chat Monde');
 dialog.innerHTML='<header><strong>Monde</strong><small role="status"></small><button aria-label="Fermer">×</button></header>'+
 '<section role="log"></section><p aria-live="polite"></p><button class="join284">Rejoindre le salon</button>'+
 '<button type="button" class="retry284" hidden>Réessayer la connexion</button>'+
 '<form><input aria-label="Message" maxlength="160" placeholder="Ton message…" autocomplete="off" enterkeyhint="send"><button>Envoyer</button></form>';
 document.body.append(dialog);
 const find=q=>dialog.querySelector(q),feed=find('section'),join=find('.join284'),retry=find('.retry284'),input=find('input');
 const unlocked=()=>typeof S!=='undefined'&&Number(S?.level)>=RULES.CHAT_UNLOCK_LEVEL;
 const clean=(v,n)=>typeof v==='string'?v.replace(/[\x00-\x1f\u202a-\u202e\u2066-\u2069]/g,' ').trim().slice(0,n):'';
 const strip=document.createElement('button');
 strip.type='button';strip.className='worldPeek284';
 strip.setAttribute('aria-label','Ouvrir le chat Monde');strip.setAttribute('aria-controls','world284');
 strip.innerHTML=ic('chat',18)+'<span></span><i aria-hidden="true"></i>';
 document.getElementById('tabs')?.before(strip);
 let shownText='',shownBadge='';
 function syncPreview(){
   const text=log.slice(-2).map(m=>'<span><b>'+esc2(m.name)+' :</b> '+esc2(m.text)+'</span>').join('')||
    '<span class="worldEmpty285">'+(!unlocked()?'Chat au niveau '+RULES.CHAT_UNLOCK_LEVEL:room?(peers.size?'Écrire un message':'En attente de joueurs…'):'Chat Monde')+'</span>';
   if(text!==shownText){strip.querySelector(':scope>span').innerHTML=text;shownText=text}
   const badge=String(unread||'›');
   if(badge!==shownBadge){strip.querySelector(':scope>i:last-child').textContent=badge;strip.classList.toggle('hasUnread285',!!unread);shownBadge=badge}
 }
 function status(){
   syncPreview();
   find('small').textContent=busy?'Connexion…':room?peers.size+' autre'+(peers.size===1?' joueur':'s joueurs'):'Hors ligne';
   join.textContent=room?'Quitter le salon':'Rejoindre le salon';
   join.disabled=busy||!unlocked();
   retry.hidden=!room||!!peers.size||!joinIssue;
   find('form').hidden=!room;
   find('form button').disabled=pending||!peers.size||!clean(input.value,160);
 }
 function paint(){
   const bottom=feed.scrollHeight-feed.clientHeight-feed.scrollTop<35;
   feed.replaceChildren();
   for(const m of log){
     const row=document.createElement('div'),name=document.createElement('b');
     name.textContent=m.name;
     row.append(name,document.createTextNode(' '+m.text));
     if(m.peer){
       const hide=document.createElement('button');
       hide.textContent='Masquer';hide.setAttribute('aria-label','Masquer '+m.name);
       hide.onclick=()=>{muted.add(m.peer);for(let i=log.length-1;i>=0;i--)if(log[i].peer===m.peer)log.splice(i,1);paint()};
       row.append(hide);
     }
     feed.append(row);
   }
   if(bottom)feed.scrollTop=feed.scrollHeight;
   status();
 }
 function add(m){
   log.push(m);if(log.length>60)log.shift();
   if(!dialog.open&&m.peer)unread=Math.min(99,unread+1);
   paint();
 }
 const info=text=>{find('p').textContent=text};
 const consent='Salon public en direct. Connexion directe entre joueurs ou via un relais si configuré ; adresse IP potentiellement visible. Pseudos non vérifiés. Messages de cette session uniquement.';
 const waiting='Aucun autre joueur joignable pour le moment. Tu peux réessayer ou rester dans le salon.';
 function cancelWait(){clearTimeout(waitTimer);waitTimer=0}
 function reportUnavailable(text){if(!room||peers.size)return;joinIssue=true;info(text);status()}
 function armWait(token){cancelWait();waitTimer=setTimeout(()=>{if(token===epoch)reportUnavailable(waiting)},12000)}
 async function roomConfig(){
   const config={appId:'shadowreach-world-284'};
   const configured=document.querySelector('meta[name="shadowreach-world-relay"]')?.content?.trim();
   if(!configured)return config;
   try{
     const endpoint=new URL(configured,location.href);
     if(endpoint.origin!==location.origin||!['https:','http:'].includes(endpoint.protocol))return config;
     const ctl=new AbortController();relayRequest=ctl;
     const timer=setTimeout(()=>ctl.abort(),4000);
     try{
       const response=await fetch(endpoint,{cache:'no-store',credentials:'same-origin',redirect:'error',signal:ctl.signal});
       if(!response.ok)return config;
       const {iceServers}=await response.json();
       if(!Array.isArray(iceServers))return config;
       const turnConfig=iceServers.slice(0,4).flatMap(server=>{
         if(typeof server?.username!=='string'||!server.username||typeof server.credential!=='string'||!server.credential)return [];
         const urls=[server.urls].flat().filter(url=>typeof url==='string'&&/^turns?:[^\s]+$/i.test(url)).slice(0,4);
         return urls.length?[{urls,username:server.username,credential:server.credential}]:[];
       });
       if(turnConfig.length)config.turnConfig=turnConfig;
     }finally{clearTimeout(timer);if(relayRequest===ctl)relayRequest=null}
   }catch{/* Direct mode remains available when the optional relay cannot be reached. */}
   return config;
 }
 function leave(){
   ++epoch;cancelWait();relayRequest?.abort();relayRequest=null;
   const old=room;room=action=null;busy=pending=joinIssue=false;last=0;
   peers.clear();recent.clear();muted.clear();log.length=unread=0;input.value='';
   if(old)Promise.resolve(old.leave()).catch(()=>{});
   info(consent);paint();
 }
 async function connect(){
   if(room||!unlocked()||busy)return;
   const token=++epoch;
   busy=true;status();
   try{
     const [mod,config]=await Promise.all([import('./world-transport284.js?v=284'),roomConfig()]);
     if(token!==epoch)return;
     room=mod.joinRoom(config,'monde',{onJoinError:()=>{
       if(token===epoch)reportUnavailable('Connexion directe indisponible pour le moment. Tu peux réessayer.');
     }});
     action=room.makeAction('chat284');
     room.onPeerJoin=id=>{if(token===epoch){cancelWait();peers.add(id);joinIssue=false;info('Salon public · Ne partage aucune donnée personnelle.');status()}};
     room.onPeerLeave=id=>{if(token===epoch){peers.delete(id);recent.delete(id);if(!peers.size){info('Recherche de joueurs en ligne…');armWait(token)}status()}};
     action.onMessage=(m,{peerId})=>{
       if(token!==epoch||!peers.has(peerId)||muted.has(peerId)||Date.now()-(recent.get(peerId)||0)<900)return;
       const name=clean(m?.name,24),text=clean(m?.text,160);
       if(!name||!text)return;
       recent.set(peerId,Date.now());add({name,text,peer:peerId});
     };
     busy=false;if(!peers.size){info('Recherche de joueurs en ligne…');armWait(token)}status();
   }catch{if(token===epoch){leave();info('Connexion indisponible. Réessaie plus tard. '+consent)}}
 }
 join.onclick=()=>room?leave():connect();
 retry.onclick=()=>{leave();return connect()};
 input.oninput=status;
 find('form').onsubmit=async e=>{
   e.preventDefault();
   const text=clean(input.value,160),name=clean(S.playerName,24)||'Héros',token=epoch;
   if(!text||!action||!peers.size||pending)return;
   if(Date.now()-last<1000)return info('Patiente une seconde avant de renvoyer.');
   last=Date.now();pending=true;status();
   try{
     await action.send({name,text});
     if(token!==epoch)return;
     add({name:'Moi',text});input.value='';feed.scrollTop=feed.scrollHeight;
     info('Salon public · Messages de cette session.');
   }catch{if(token===epoch)info('Envoi impossible. Réessaie.')}
   finally{if(token===epoch){pending=false;status()}}
 };
 find('header button').onclick=()=>dialog.close();
 window.addEventListener('pagehide',leave);
 window.addEventListener('click',e=>{
   if(!e.target.closest?.('.worldPeek284,[data-act="go"][data-arg="chat"]'))return;
   e.preventDefault();e.stopImmediatePropagation();
   unread=0;
   if(!room)info(unlocked()?consent:'Chat disponible au niveau '+RULES.CHAT_UNLOCK_LEVEL);
   status();dialog.showModal();feed.scrollTop=feed.scrollHeight;
 },true);
 return {syncPreview};
})();

function forgeHTML(){
 const upgrading=Number(S.forge.upgradeEnd||0);
 const state=upgrading?(upgrading>Date.now()?' · En cours':' · Prêt'):'';
 const ore=fmt(S.minerai);
 const label='Forge niv. '+S.forge.level+state;
 const summary='<summary><strong>'+label+'</strong><span>⌄</span></summary>';
 const settingsOpen=srForgeSettingsOpen267||(upgrading>Date.now()&&speedOpen());
 const settings='<details class="settings239"'+(settingsOpen?' open':'')+'>'+summary+
  '<div class="tools239">'+upgradeHTML()+
  (upgrading>Date.now()&&speedOpen()?'<div class="srForgeInlineAccels511" role="region" aria-label="Runes de forge"><div class="srForgeSpeedList266">'+forgeAccelHTML()+'</div></div>':'')+
  '<div class="mastery239"></div>'+ascendCta('forge')+
  '<div class="links239"><button data-act="go" data-arg="equipement">Détails du héros</button><button data-act="rarityInfo">Raretés</button><a class="srArmoryGalleryLink" href="armurerie.html" target="_blank" rel="noopener">Armurerie ↗</a></div></div></details>';
 return '<div class="card frame homeForge srForgePanel266 dock239" id="homeForge">'+
  '<div class="dockHead239">'+settings+'<span class="srForgeMineral266" aria-label="Minerai">'+ic('minerai',14)+'<b>'+ore+'</b></span>'+'</div>'+
  wornGrid239()+actionsHTML()+'</div>';
}
function replaceForge(html){try{var t=document.createElement('template');t.innerHTML=String(html||'');var old=t.content.querySelector('#homeForge');if(!old)return html;var holder=document.createElement('template');holder.innerHTML=forgeHTML();var neu=holder.content.firstElementChild;if(!neu)return html;old.replaceWith(neu);return t.innerHTML;}catch(e){console.warn('Forge renderer V266 fallback',e);return html;}}
/* V531: preserve the Forge's own scroll position across Home redraws.
   The panel is replaced on each render, otherwise a tap on accelerators
   can make its content jump back to the top. No gameplay/save changes. */
var srForgeSettingsOpen267=false; // presentation only, never persisted in the player save
var srForgeScroll531=0;
var srForgeParentScroll532=0;
function forgeParent532(){var el=document.getElementById('homeForge');return el&&el.closest('#screen.fixed>.pad.mt4');}
function rememberForgeScroll531(){
 try{
  var el=document.getElementById('homeForge');
  if(el){
   srForgeScroll531=Math.max(0,el.scrollTop||0);
   var settings=el.querySelector('.settings239');
   if(settings){
    srForgeSettingsOpen267=!!settings.open;
    // A deliberate collapse also closes the Rune subpanel; a render must not reopen it.
    if(!srForgeSettingsOpen267&&speedOpen())setSpeedOpen(false);
   }
  }else srForgeSettingsOpen267=false;
  var parent=forgeParent532();
  if(parent)srForgeParentScroll532=Math.max(0,parent.scrollTop||0);
 }catch(_){}
}
SCREENS.accueil=function(){
 rememberForgeScroll531();
 world284.syncPreview();
 return replaceForge(nativeAccueil.apply(this,arguments));
};
function restoreForgeScroll531(){
 try{var el=document.getElementById('homeForge');if(el&&Math.abs(el.scrollTop-srForgeScroll531)>1)el.scrollTop=srForgeScroll531;var parent=forgeParent532();if(parent&&Math.abs(parent.scrollTop-srForgeParentScroll532)>1)parent.scrollTop=srForgeParentScroll532;}catch(_){}
}
if(typeof MutationObserver==='function'){
 var srScrollQueued531=false;
 new MutationObserver(function(records){
  // Restore only after a new Home Forge node is inserted, not on every route.
  if(typeof route!=='undefined'&&route!=='accueil')return;
  var insertedForge=records.some(function(record){
   return Array.prototype.some.call(record.addedNodes||[],function(node){
    return node&&((node.id==='homeForge')||(node.querySelector&&node.querySelector('#homeForge')));
   });
  });
  if(!insertedForge||srScrollQueued531)return;
  srScrollQueued531=true;
  requestAnimationFrame(function(){
   srScrollQueued531=false;
   if(typeof route!=='undefined'&&route!=='accueil')return;
   restoreForgeScroll531();
  });
 }).observe(document.getElementById('screen')||document.body,{childList:true,subtree:false});
}
document.addEventListener('scroll',function(e){
 // The shared parent scroller also exists on other screens: do not memorize it.
 if(typeof route!=='undefined'&&route!=='accueil')return;
 if(!document.getElementById('homeForge'))return;
 var el=e.target;
 if(el&&el.id==='homeForge')srForgeScroll531=Math.max(0,el.scrollTop||0);if(el&&el.matches&&el.matches('#screen.fixed>.pad.mt4'))srForgeParentScroll532=Math.max(0,el.scrollTop||0);
},true);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest?e.target.closest('.srForgeSpeedBtn266,.srForgeSpeedClose266'):null;if(!b)return;e.preventDefault();e.stopPropagation();setSpeedOpen(b.classList.contains('srForgeSpeedBtn266')?!speedOpen():false);try{if(typeof scheduleRender==='function')scheduleRender();else if(typeof render==='function')render();}catch(_){}},true);

/* V383 · Forge upgrade tap authority.
   The Forge panel is rendered by this late authority, while the generic ACT
   dispatcher lives earlier in game-5. On mobile, later interaction layers can
   consume the same tap before the delegated handler completes. Own the two
   Forge-upgrade actions here so a valid tap always opens the confirmation and
   the confirmation always starts the upgrade. */
function forgeUpgradeResult383(r){
  try{
    if(typeof toast!=='function')return;
    if(r&&r.ok)toast(r.instant?'Forge améliorée !':'Amélioration lancée',true);
    else toast(r&&r.reason==='gold'?'Or insuffisant':r&&r.reason==='max'?'Forge au maximum':r&&r.reason==='busy'?'Amélioration en cours':"Impossible d'améliorer la Forge");
  }catch(_){}
}
document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-act="forgeUpgradeAsk"],[data-act="forgeUpgrade"]'):null;
  if(!b)return;
  if(b.disabled||b.getAttribute('aria-disabled')==='true')return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if(b.getAttribute('data-act')==='forgeUpgradeAsk'){
    try{
      if(typeof showForgeUpgrade==='function'){showForgeUpgrade();return;}
    }catch(err){try{console.error('Forge upgrade sheet failed',err);}catch(_){}}
  }
  try{
    if(typeof closeModal==='function')closeModal();
    var r=typeof upgradeForge==='function'?upgradeForge():{ok:false,reason:'missing'};
    forgeUpgradeResult383(r);
    if(typeof scheduleRender==='function')scheduleRender();
    else if(typeof render==='function')render();
  }catch(err){
    try{console.error('Forge upgrade tap failed',err);}catch(_){}
    forgeUpgradeResult383({ok:false,reason:'error'});
  }
},true);
var st=document.createElement('style');st.id='srForgePanelAuthorityV266Style';st.textContent='\
.srForgePanel266{position:relative;box-sizing:border-box!important;padding:5px 7px 5px!important;overflow:visible!important}.srForgeLifetime445{margin-top:3px;padding:4px 6px;border:1px solid #735f2f;border-radius:8px;background:linear-gradient(180deg,#1a1720,#0d1320);box-sizing:border-box}.srForgeLifetimeTop445,.srForgeLifetimeMeta445{display:flex;align-items:center;justify-content:space-between;gap:6px}.srForgeLifetimeTop445 b{font:900 8.5px/1 Georgia,serif;color:var(--goldLit);letter-spacing:.35px}.srForgeLifetimeTop445 span{font:900 8.5px/1 system-ui;color:#9ef2f8}.srForgeLifetimeBar445{height:3px;margin-top:4px;border-radius:99px;background:#0a0f19;overflow:hidden}.srForgeLifetimeBar445 i{display:block;height:100%;background:linear-gradient(90deg,#6d5c2c,#f5c542);border-radius:99px}.srForgeLifetimeMeta445{margin-top:3px;color:var(--dim);font:800 7.5px/1 system-ui}.srForgeHead266{display:flex;align-items:center;justify-content:space-between;gap:7px;height:24px;flex:0 0 24px}.srForgeHeadLeft266,.srForgeMineral266{display:flex;align-items:center;gap:5px}.srForgeHeadLeft266>b{font:900 11px/1 Georgia,serif;color:var(--goldLit);letter-spacing:.4px;white-space:nowrap}.srForgeHammer266{width:21px;height:21px;border:1px solid var(--goldDim);border-radius:7px;display:grid;place-items:center}.srForgeMineral266{color:var(--blueLit);font-size:10px;white-space:nowrap}.srForgeUpgrade266{position:relative;margin-top:3px;min-height:31px;flex:0 0 31px;border:1px solid #314762;border-radius:9px;background:#0b1525;padding:3px 6px;display:flex;align-items:center;gap:6px;box-sizing:border-box}.srForgeUpgrade266.max{justify-content:center;color:var(--greenLit);min-height:27px;flex-basis:27px}.srForgeUpText266{display:flex;flex-direction:column;gap:1px;min-width:0}.srForgeUpText266>b,.srForgeUpLine266 b{font-size:8.5px;color:var(--goldLit)}.srForgeUpLine266{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:8.5px;color:var(--goldLit)}.srForgeSpeedBtn266{height:24px;min-width:64px;border:1px solid #2e7186;border-radius:8px;background:linear-gradient(180deg,#102a38,#0a1c27);color:#aaf1fb;display:flex;align-items:center;justify-content:center;gap:3px;font:900 8.5px system-ui;flex:0 0 auto}.srForgeSpeedBtn266.open{border-color:#55d9e3;box-shadow:0 0 0 1px #55d9e344 inset}.srForgeSpeedPop266{display:none;position:absolute;z-index:120;left:5px;right:5px;top:calc(100% + 3px);border:1px solid #2e7186;border-radius:10px;background:#071521f7;box-shadow:0 10px 28px #000c;padding:7px}.srForgeSpeedPop266.open{display:block}.srForgeSpeedPopHead266{display:flex;align-items:center;justify-content:space-between;color:#aaf1fb;font-size:9px;margin-bottom:5px}.srForgeSpeedClose266{width:24px;height:24px;border:1px solid #3b5873;border-radius:7px;background:#101c2b;color:#d7e7f8;font-weight:900}.srForgeSpeedList266{display:flex;gap:5px;overflow-x:auto}.srForgeSpeedChip266{flex:0 0 auto;border:1px solid #3fcfd6;border-radius:999px;background:#0c1e2b;color:#9ef2f8;padding:6px 9px;font:800 9px system-ui}.srForgeLootReserve266{height:auto!important;min-height:66px!important;max-height:none!important;margin-top:3px;flex:1 1 auto!important;overflow:visible;min-width:0}.srForgeActions266{display:flex;align-items:stretch;gap:5px;margin-top:3px;height:37px;flex:0 0 37px}.srForgeActions266>.btn{min-height:37px!important;height:37px!important}.srForgeActionLabel266,.srForgeBatchLabel266{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;line-height:1}.srForgeActionLabel266 small,.srForgeBatchLabel266 small{font-size:7px;opacity:.8;display:flex;gap:2px;align-items:center}.srForgeActions266 .tgl{flex:0 0 88px;min-width:88px;height:37px!important}.srForgeAuto266.on span{color:#78e996;font-size:8px}.srForgeFilter266{margin-top:3px!important;height:25px!important;min-height:25px!important;max-height:25px!important;padding:2px 6px!important;flex:0 0 25px;box-sizing:border-box!important}.srForgeFilter266 .pill{font-size:7px!important;padding:2px 5px!important}@media(max-width:390px){.srForgePanel266{padding-left:6px!important;padding-right:6px!important}.srForgeHeadLeft266>b{font-size:10.5px}.srForgeLootReserve266{min-height:60px!important}.srForgeActions266{height:35px;flex-basis:35px}.srForgeActions266>.btn,.srForgeActions266 .tgl{height:35px!important;min-height:35px!important}.srForgeActions266 .tgl{flex-basis:82px;min-width:82px}.srForgeSpeedBtn266{min-width:58px}.srForgeFilter266{height:24px!important;min-height:24px!important;max-height:24px!important;flex-basis:24px}}@media(max-height:720px){.srForgeLootReserve266{min-height:52px!important}.srForgeUpgrade266{min-height:29px;flex-basis:29px}.srForgeActions266{height:34px;flex-basis:34px}.srForgeActions266>.btn,.srForgeActions266 .tgl{height:34px!important;min-height:34px!important}.srForgeFilter266{height:23px!important;min-height:23px!important;max-height:23px!important;flex-basis:23px}}@media(prefers-reduced-motion:reduce){.srForgeSpeedBtn266{transition:none!important}}';document.head.appendChild(st);

/* V384 · Mobile Forge layout repair
   Keep Speed fully above the action row, give the three forge actions stable
   columns, and let the discard filter breathe on its own row. */
try{
  var layout384=document.getElementById('srForgeMobileLayoutV384Style')||document.createElement('style');
  layout384.id='srForgeMobileLayoutV384Style';
  layout384.textContent='\
#homeForge.srForgePanel266{padding-bottom:8px!important;overflow:visible!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266.running{min-height:40px!important;height:40px!important;flex:0 0 40px!important;padding:5px 94px 5px 8px!important;overflow:visible!important;z-index:6!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266.running .srForgeUpText266{width:100%!important;min-width:0!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266.running .srForgeSpeedBtn266{position:absolute!important;right:7px!important;top:6px!important;bottom:auto!important;width:80px!important;min-width:80px!important;height:28px!important;min-height:28px!important;margin:0!important;padding:0 8px!important;z-index:8!important;box-sizing:border-box!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266.running .srForgeSpeedPop266{top:calc(100% + 5px)!important;left:6px!important;right:6px!important;z-index:140!important}\
#homeForge.srForgePanel266 .srForgeLootReserve266{min-height:56px!important}\
#homeForge.srForgePanel266 .srForgeActions266{display:grid!important;grid-template-columns:minmax(0,1fr) 76px 92px!important;align-items:stretch!important;gap:7px!important;margin-top:7px!important;height:42px!important;min-height:42px!important;flex:0 0 42px!important;position:relative!important;z-index:3!important}\
#homeForge.srForgePanel266 .srForgeActions266>.btn{width:100%!important;min-width:0!important;max-width:none!important;height:42px!important;min-height:42px!important;flex:none!important;margin:0!important;box-sizing:border-box!important}\
#homeForge.srForgePanel266 .srForgeActions266 .tgl{width:100%!important;min-width:0!important;max-width:none!important;height:42px!important;min-height:42px!important;flex:none!important;margin:0!important;box-sizing:border-box!important}\
#homeForge.srForgePanel266 .srForgeFilter266{display:flex!important;align-items:center!important;gap:7px!important;margin-top:8px!important;height:auto!important;min-height:35px!important;max-height:none!important;padding:6px 9px!important;flex:0 0 auto!important;box-sizing:border-box!important;position:relative!important;z-index:2!important}\
#homeForge.srForgePanel266 .srForgeFilter266>.flex1{min-width:0!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important;font-size:9px!important;line-height:1.15!important}\
#homeForge.srForgePanel266 .srForgeFilter266 .pill{flex:0 0 auto!important;font-size:8px!important;line-height:1!important;padding:4px 7px!important;margin-left:2px!important}\
@media(max-width:390px){\
#homeForge.srForgePanel266 .srForgeUpgrade266.running{padding-right:88px!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266.running .srForgeSpeedBtn266{right:6px!important;width:74px!important;min-width:74px!important}\
#homeForge.srForgePanel266 .srForgeLootReserve266{min-height:52px!important}\
#homeForge.srForgePanel266 .srForgeActions266{grid-template-columns:minmax(0,1fr) 68px 86px!important;gap:6px!important;height:40px!important;min-height:40px!important;flex-basis:40px!important}\
#homeForge.srForgePanel266 .srForgeActions266>.btn,#homeForge.srForgePanel266 .srForgeActions266 .tgl{height:40px!important;min-height:40px!important}\
#homeForge.srForgePanel266 .srForgeFilter266{margin-top:7px!important;min-height:34px!important;padding:6px 8px!important}\
}\
@media(max-height:720px){\
#homeForge.srForgePanel266 .srForgeLootReserve266{min-height:46px!important}\
#homeForge.srForgePanel266 .srForgeActions266{margin-top:5px!important;height:38px!important;min-height:38px!important;flex-basis:38px!important}\
#homeForge.srForgePanel266 .srForgeActions266>.btn,#homeForge.srForgePanel266 .srForgeActions266 .tgl{height:38px!important;min-height:38px!important}\
#homeForge.srForgePanel266 .srForgeFilter266{margin-top:6px!important;min-height:32px!important;padding-top:5px!important;padding-bottom:5px!important}\
}';
  if(!layout384.parentNode)document.head.appendChild(layout384);
  window.__srForgeMobileLayoutV384=true;
}catch(_){}

/* V458 · Compact Home Forge geometry + organized Auto-Forge/filter sheet.
   The fixed Home Forge lane was created before the mastery row existed; the
   accumulated rows could push the filter below the lane's clipped bottom.
   Keep every control in-flow and make only the rarity list scroll inside the modal. */
try{
  var layout458=document.getElementById('srForgeFilterLayoutV458Style')||document.createElement('style');
  layout458.id='srForgeFilterLayoutV458Style';
  layout458.textContent='\
#homeForge.srForgePanel266{padding:4px 7px 6px!important;display:flex!important;flex-direction:column!important;min-height:0!important}\
#homeForge.srForgePanel266 .srForgeHead266{height:22px!important;flex:0 0 22px!important}\
#homeForge.srForgePanel266 .srForgeLifetime445{margin-top:2px!important;padding:3px 6px!important;flex:0 0 auto!important}\
#homeForge.srForgePanel266 .srForgeLifetimeBar445{height:2px!important;margin-top:3px!important}\
#homeForge.srForgePanel266 .srForgeLifetimeMeta445{margin-top:2px!important}\
#homeForge.srForgePanel266 .srForgeUpgrade266{margin-top:2px!important;min-height:28px!important;flex:0 0 28px!important;padding-top:2px!important;padding-bottom:2px!important}\
#homeForge.srForgePanel266 .srForgeLootReserve266{margin-top:2px!important;min-height:58px!important;height:58px!important;flex:0 0 58px!important;overflow:hidden!important}\
#homeForge.srForgePanel266 .srForgeLootReserve266 #srForgeLoot273{height:58px!important;max-height:58px!important}\
#homeForge.srForgePanel266 .srForgeActions266{margin-top:4px!important;height:38px!important;min-height:38px!important;flex:0 0 38px!important;gap:6px!important}\
#homeForge.srForgePanel266 .srForgeActions266>.btn,#homeForge.srForgePanel266 .srForgeActions266 .tgl{height:38px!important;min-height:38px!important}\
#homeForge.srForgePanel266 .srForgeFilter266{display:flex!important;visibility:visible!important;opacity:1!important;margin-top:4px!important;height:30px!important;min-height:30px!important;max-height:30px!important;flex:0 0 30px!important;padding:4px 8px!important;border-color:#684fa3!important;background:linear-gradient(180deg,#18142a,#0f1220)!important}\
#homeForge.srForgePanel266 .srForgeFilter266>.flex1{font-size:8.5px!important;white-space:nowrap!important;overflow:hidden!important;text-overflow:ellipsis!important}\
#homeForge.srForgePanel266 .srForgeFilter266 .pill{font-size:7.5px!important;padding:3px 6px!important}\
#overlay>.card>.mbody:has(.srForgeFilterModal458){padding:10px 10px 9px!important;overflow:hidden!important}\
.srForgeFilterModal458{display:flex;flex-direction:column;gap:8px;max-height:calc(88vh - 96px);min-height:0;overflow-y:auto;overscroll-behavior:contain;padding-right:2px;scrollbar-width:thin}\
.srForgeFilterSection458{border:1px solid #2e4668;border-radius:11px;background:linear-gradient(180deg,#111c2f,#0a1424);padding:8px;box-sizing:border-box}\
.srForgeFilterSection458.auto{border-color:#386b59;background:linear-gradient(180deg,#10251f,#0a1718)}\
.srForgeFilterSection458.filter{border-color:#5c477c}\
.srForgeFilterSectionHead458{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:7px}\
.srForgeFilterSectionHead458>div{min-width:0}.srForgeFilterSectionHead458 b{display:block;font:900 10px/1.1 Georgia,serif;letter-spacing:.55px;color:var(--goldLit)}\
.srForgeFilterSectionHead458 small{display:block;margin-top:2px;font:700 8px/1.15 system-ui;color:var(--textDim)}\
.srForgeAutoTop458{display:grid;grid-template-columns:1fr 1fr;gap:6px;align-items:stretch}\
.srForgeAutoTop458 .tgl{width:100%!important;min-width:0!important;height:34px!important;min-height:34px!important;box-sizing:border-box!important}\
.srForgeAutoCycle458{height:34px;border:1px solid #31556e;border-radius:9px;background:#0b1827;padding:4px 8px;display:flex;align-items:center;justify-content:space-between;gap:7px;box-sizing:border-box}\
.srForgeAutoCycle458 span{font-size:8px;font-weight:800;color:var(--textDim)}.srForgeAutoCycle458 b{font-size:12px;color:#8feff4}\
.srAutoBatch458{margin-top:6px!important;padding:0!important;border:0!important;background:transparent!important}\
.srAutoBatch458 .srBatchBtns266{margin-top:0!important}.srAutoBatch458 .srBatchGateNote266{margin-top:4px!important;font-size:7.5px!important}\
.srForgeFilterActions458{display:grid;grid-template-columns:1fr 1fr;gap:6px}.srForgeFilterActions458>.btn{width:100%!important;min-width:0!important}\
.srForgeFilterHint458{margin-top:6px;padding:5px 7px;border-radius:8px;background:#0a1120;border:1px solid #202f48;color:var(--textDim);font-size:7.8px;line-height:1.3}\
.srForgeRarityGrid458{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:5px;margin-top:7px}\
.srForgeRarity458{appearance:none;min-width:0;min-height:39px;border:1px solid color-mix(in srgb,var(--rc) 42%,#31425d);border-left:3px solid var(--rc);border-radius:9px;background:#0b1423;color:var(--text);padding:5px 6px;display:grid;grid-template-columns:23px minmax(0,1fr) 18px;align-items:center;gap:5px;text-align:left;box-sizing:border-box}\
.srForgeRarity458.recycle{background:linear-gradient(180deg,#241322,#130e18);border-color:#7b405a}.srForgeRarity458.locked{opacity:.48}\
.srForgeRarityIcon458{width:22px;height:22px;border-radius:6px;border:1px solid color-mix(in srgb,var(--rc) 50%,#34455f);display:grid;place-items:center;color:var(--rc)}\
.srForgeRarityText458{min-width:0}.srForgeRarityText458 b{display:block;color:var(--rc);font-size:8.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.srForgeRarityText458 small{display:block;margin-top:2px;color:var(--textDim);font-size:6.8px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
.srForgeRarityState458{font-size:11px;font-weight:900;color:var(--greenLit);text-align:center}.srForgeRarity458.recycle .srForgeRarityState458{color:#ff8290}\
.srForgeFilterFooter458{position:sticky;bottom:-9px;z-index:4;margin:8px -10px -9px;padding:7px 10px 0;background:linear-gradient(180deg,transparent,#0a1220 30%)}\
.srForgeFilterFooter458>.btn{width:100%!important}\
@media(max-width:390px){.srForgeRarityGrid458{gap:4px}.srForgeRarity458{padding:4px 5px;grid-template-columns:21px minmax(0,1fr) 16px}.srForgeFilterSection458{padding:7px}.srForgeFilterModal458{gap:6px}}\
@media(max-height:700px){#homeForge.srForgePanel266 .srForgeLifetimeMeta445{display:none!important}#homeForge.srForgePanel266 .srForgeLootReserve266{min-height:52px!important;height:52px!important;flex-basis:52px!important}#homeForge.srForgePanel266 .srForgeLootReserve266 #srForgeLoot273{height:52px!important;max-height:52px!important}.srForgeFilterModal458{max-height:calc(86vh - 86px)}.srForgeRarity458{min-height:36px}}';
  if(!layout458.parentNode)document.head.appendChild(layout458);
}catch(_){}

try{if(typeof render==='function')render();}catch(_){}
window.__srForgePanelAuthorityV266={version:266,revision:458,build:forgeHTML,forgeLifetimeMasteryV445:true,filterLayoutV458:true};
})();