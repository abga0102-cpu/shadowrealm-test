/* SHADOWREACH · Accomplishments canonical mobile UI v139 · Progression Pass
   Campaign milestones follow the 800-stage structure with five 20-stage chapters
   per difficulty; Boss milestones require the actual Boss clear.
   V326: Arena-facing Pass Progression with Étages / Défis and a visible Premium lane.
   V342: Forge milestones follow the approved Gold-only ladder.
   V466: premium visual hierarchy, per-objective progress and claim feedback only.
   V481: exposes an explicit visual marker consumed by the canonical v138 decorator
   so the mobile redesign survives its post-render decoration.
   V546: Fusion accomplishments gain a visible Chapter 2 (2 500 → 17 500),
   historical Fusion progress is preserved, and Premium uses only tiny Gem rewards.
   Reward values, completion conditions and save semantics remain unchanged. */
(function(){
'use strict';
if(window.__srAccomplishmentsCanonicalV139)return;
window.__srAccomplishmentsCanonicalV139=true;window.__srFusionRewardsBuild='511:5000/10000';
var activeTab='etages';
var activeRewardFilter='all';
var lastClaimFx=null;
function n(v){return Math.max(0,Number(v)||0);}
function claimed(id){return !!(S.accomplishments&&S.accomplishments.claimed&&S.accomplishments.claimed[id]);}
function premiumClaimed(id){return !!(S.accomplishments&&S.accomplishments.premiumClaimed&&S.accomplishments.premiumClaimed[id]);}
function premiumOwned(){var a=S.accomplishments||{};return !!(a.premiumPass||a.premiumPassOwned);}
function raids(){return n(S.accomplishments&&S.accomplishments.raidWins);}
function forge(){return n(S.forge&&S.forge.level);}
function floor(){return n(S.recordFloor);}
function targetIsBoss(target){try{if(typeof isBoss==='function')return !!isBoss(target);}catch(_){}var stage=((Math.max(1,Number(target)||1)-1)%20)+1;return stage%5===0;}
function floorDone(target){target=Math.max(1,Math.floor(Number(target)||1));if(targetIsBoss(target))return !!(S.bossClears&&S.bossClears[String(target)]);return floor()>=target;}
function stageLabel(target){target=Math.max(1,Math.min(800,Math.floor(Number(target)||1)));try{if(typeof window.__srCampaignStageLabel==='function')return window.__srCampaignStageLabel(target);}catch(_){}var within=((target-1)%100)+1;return (Math.floor((within-1)/20)+1)+'-'+(((within-1)%20)+1);}
function fusions(){var st=S.sanctuary||{},a=S.accomplishments||{};return Math.max(n(st.mergeCrafts),n(st.mergeFusions),n(st.fusions),n(a.fusionCount));}
function ensureTitles(){S.titles=S.titles&&typeof S.titles==='object'?S.titles:{};if(typeof S.equippedTitle!=='string')S.equippedTitle='';}
function divineUnlocked(){ensureTitles();var st=S.sanctuary||{};return !!(st.divineTitleUnlocked||S.titles.divin);}
function saveTitle(){try{dirty=true;if(typeof saveNow==='function')saveNow();}catch(_){} }
function syncTitleButton(b){var equipped=S.equippedTitle==='divin';b.textContent=equipped?'Équipé':'Équiper';b.classList.remove('gold','dark');b.classList.add(equipped?'dark':'gold');}
function escText(v){return String(v==null?'':v).replace(/[&<>"']/g,function(ch){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch];});}
function installTitleInteraction(){
 if(window.__srAccomplishmentsTitleInteractionV139)return;
 window.__srAccomplishmentsTitleInteractionV139=true;
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('[data-ach-title="divin"]'):null;
  if(!b)return;e.preventDefault();e.stopPropagation();if(!divineUnlocked())return;
  S.equippedTitle=S.equippedTitle==='divin'?'':'divin';saveTitle();syncTitleButton(b);
 },true);
}
var ITEMS={
 Forge:[
  ['forge10',10,'Forge niveau 10','7 500 Or'],['forge15',15,'Forge niveau 15','10 000 Or'],
  ['forge20',20,'Forge niveau 20','20 000 Or'],['forge25',25,'Forge niveau 25','30 000 Or'],
  ['forge30',30,'Forge niveau 30','10 000 Minéraux'],['forge35',35,'Forge niveau 35','100 000 Or'],
  ['forge40',40,'Forge niveau 40','200 000 Or'],['forge45',45,'Forge niveau 45','300 000 Or'],
  ['forge50',50,'Forge niveau 50','500 000 Or']
 ],
 Fusions:[
  ['fusion50',50,'50 Fusions','500 Minéraux'],['fusion150',150,'150 Fusions','750 Minéraux'],
  ['fusion250',250,'250 Fusions','1 000 Minéraux'],['fusion350',350,'350 Fusions','1 500 Minéraux'],
  ['fusion500',500,'500 Fusions','2 000 Minéraux'],['fusion1000',1000,'1 000 Fusions','5 000 Minéraux'],
  ['fusion1500',1500,'1 500 Fusions','10 000 Minéraux'],
  ['fusion2500',2500,'2 500 Fusions','10 000 Minéraux'],
  ['fusion5000',5000,'5 000 Fusions','15 000 Minéraux + 5 Sceaux de stabilité'],
  ['fusion7500',7500,'7 500 Fusions','15 000 Minéraux + 10 Sceaux de stabilité'],
  ['fusion10000',10000,'10 000 Fusions','15 000 Minéraux + 1 Catalyseur d’infusion'],
  ['fusion12500',12500,'12 500 Fusions','15 000 Minéraux + 1 Catalyseur d’infusion'],
  ['fusion15000',15000,'15 000 Fusions','15 000 Minéraux + 1 Catalyseur d’infusion'],
  ['fusion17500',17500,'17 500 Fusions','15 000 Minéraux + 5 Catalyseurs d’infusion']
 ],
 Raids:[
  ['raid10',10,'10 Raids accomplis','5 000 Or'],['raid20',20,'20 Raids accomplis','30 Pièces de fusion Communes'],
  ['raid50',50,'50 Raids accomplis','20 Pièces de fusion Rares + choix : 500 Étincelles OU 500 Essences','choice'],
  ['raid150',150,'150 Raids accomplis','1 500 000 Or + 1 000 Étincelles + 1 000 Essences + 50 Pièces de fusion Rares']
 ],
 Etages:[
  ['floor25',45,'Vaincre Facile · 3-5','250 Essences'],
  ['floor50',100,'Terminer Facile · 5-20','2 000 Minerais + 5 000 Or'],
  ['floor75',145,'Vaincre Difficile · 3-5','50 000 Or + 500 Étincelles + 30 Pièces de fusion Communes'],
  ['floor100',200,'Terminer Difficile · 5-20','100 000 Or + 500 Étincelles + 500 Essences + 30 Pièces de fusion Communes'],
  ['floor150',300,'Terminer Expert · 5-20','150 000 Or + 750 Étincelles + 750 Essences + 15 Pièces de fusion Rares'],
  ['floor200',400,'Terminer Cauchemar · 5-20','1 000 Étincelles + 1 000 Essences + 20 Pièces de fusion Rares'],
  ['floor250',500,'Terminer Infernal · 5-20','1 250 Étincelles + 1 250 Essences + 10 Pièces de fusion Épiques'],
  ['floor300',600,'Terminer Abyssal · 5-20','1 500 Étincelles + 1 500 Essences + 15 Pièces de fusion Épiques'],
  ['floor350',700,'Terminer Immortel · 5-20','2 000 Étincelles + 2 000 Essences + 10 Pièces de fusion Mythiques'],
  ['floor400',800,'Terminer Divin · 5-20','2 500 Étincelles + 2 500 Essences + 20 Pièces de fusion Mythiques + 1 Clé universelle']
 ]
};
var PREMIUM_TEXT={
 fusion50:'10 000 Or',fusion150:'20 000 Or',fusion250:'30 000 Or',fusion350:'40 000 Or',fusion500:'60 000 Or',fusion1000:'120 000 Or',fusion1500:'200 000 Or',
 fusion2500:'1 rubis',fusion5000:'1 rubis',fusion7500:'2 rubis',fusion10000:'2 rubis',fusion12500:'3 rubis',fusion15000:'3 rubis',fusion17500:'5 rubis',
 raid10:'2 500 Or',raid20:'10 Pièces Communes',raid50:'5 Pièces Rares + 250 Essences',raid150:'250 000 Or + 250 Étincelles + 250 Essences + 10 Pièces Rares',
 floor25:'100 Essences',floor50:'750 Minerais + 2 500 Or',floor75:'200 Étincelles + 10 Pièces Communes',floor100:'200 Étincelles + 200 Essences + 10 Pièces Communes',floor150:'250 Étincelles + 250 Essences + 5 Pièces Rares',floor200:'300 Étincelles + 300 Essences + 5 Pièces Rares',floor250:'350 Étincelles + 350 Essences + 3 Pièces Épiques',floor300:'400 Étincelles + 400 Essences + 4 Pièces Épiques',floor350:'500 Étincelles + 500 Essences + 3 Pièces Mythiques',floor400:'750 Étincelles + 750 Essences + 5 Pièces Mythiques'
};
function value(cat){return cat==='Forge'?forge():cat==='Fusions'?fusions():cat==='Raids'?raids():floor();}
function itemDone(cat,x){return cat==='Etages'?floorDone(x[1]):value(cat)>=x[1];}
function catDone(cat){var list=ITEMS[cat],done=0;for(var i=0;i<list.length;i++)if(itemDone(cat,list[i]))done++;return done;}
function allProgress(){var cats=['Forge','Fusions','Raids','Etages'],done=0,total=0,claimable=0;for(var c=0;c<cats.length;c++){var list=ITEMS[cats[c]];for(var i=0;i<list.length;i++){total++;if(itemDone(cats[c],list[i])){done++;if(!claimed(list[i][0]))claimable++;if(cats[c]!=='Forge'&&premiumOwned()&&!premiumClaimed(list[i][0]))claimable++;}}}return {done:done,total:total,claimable:claimable};}
function progressInfo(cat,x){
 var done=itemDone(cat,x),cur=value(cat),target=Math.max(1,n(x[1])),pct=0,label='';
 if(cat==='Etages'){
  pct=Math.max(0,Math.min(100,Math.round(Math.min(cur,target)/target*100)));
  if(!done&&cur>=target)pct=Math.min(96,pct);
  label=done?'Objectif atteint':('Étape actuelle · '+stageLabel(Math.max(1,cur)));
 }else{
  pct=Math.max(0,Math.min(100,Math.round(Math.min(cur,target)/target*100)));
  label=done?'Objectif atteint':(Math.min(cur,target)+' / '+target);
 }
 return {done:done,pct:done?100:pct,label:label};
}
function claimableFor(cat,x,done){
 if(!done)return false;
 if(!claimed(x[0]))return true;
 return cat!=='Forge'&&premiumOwned()&&!premiumClaimed(x[0]);
}
function fullyClaimedFor(cat,x,done){
 if(!done||!claimed(x[0]))return false;
 return cat==='Forge'||!premiumOwned()||premiumClaimed(x[0]);
}
function catGlyph(cat){return cat==='Etages'?'◆':cat==='Forge'?'⚒':cat==='Fusions'?'✦':cat==='Raids'?'⚔':'♛';}
function catLabel(cat){return cat==='Etages'?'Étages':cat;}
function catTitle(cat,count,total){return '<div class="achCatTitle"><span class="achCatIcon466" aria-hidden="true">'+catGlyph(cat)+'</span><span>'+escText(catLabel(cat))+'</span><span class="achCategorySummary">'+count+' / '+total+'</span></div>';}
function launcherState(){var list=ITEMS.Etages,done=0;for(var i=0;i<list.length;i++)if(itemDone('Etages',list[i]))done++;var a=allProgress();return {done:done,total:list.length,claimable:a.claimable,stage:stageLabel(Math.max(1,floor()))};}
window.__srAccomplishmentsLauncherStateV139=launcherState;
function installStyles(){
 if(document.getElementById('srAchPassV139Style'))return;
 var st=document.createElement('style');st.id='srAchPassV139Style';st.textContent=`
.srAch139 .achRewardFilters{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0;width:100%;max-width:100%;min-width:0;box-sizing:border-box}.srAch139 .achRewardFilters button{flex:1 1 75px;width:0;min-width:0!important;max-width:100%;box-sizing:border-box;min-height:44px;padding:5px 3px;font-size:11px;white-space:normal;overflow-wrap:anywhere}.srAch139 .achFilterEmpty{padding:12px;text-align:center;color:#c1cee2;font-size:12px}.srAch139 .achFilterEmpty[hidden]{display:none!important}#overlay .srAch139[data-ach-filter-mode="claimable"] .achPassRow[data-ach-id]:not([data-ach-state="claimable"]),#overlay .srAch139[data-ach-filter-mode="progress"] .achPassRow[data-ach-id]:not([data-ach-state="progress"]),#overlay.srPassOverlay331 .srAch139[data-ach-filter-mode="claimable"] .achPassRow[data-ach-id]:not([data-ach-state="claimable"]),#overlay.srPassOverlay331 .srAch139[data-ach-filter-mode="progress"] .achPassRow[data-ach-id]:not([data-ach-state="progress"]){display:none!important}

.srAch139{--achGold:#d7ae58;--achGold2:#f0d58e;--achBlue:#5d9fe8;--achPanel:#111b2b;--achPanel2:#172338;color:#e8eef7}
.srAch139 .achPassHero{border:1px solid rgba(215,174,88,.42);border-radius:16px;padding:14px;background:radial-gradient(circle at 85% 0,rgba(215,174,88,.13),transparent 34%),linear-gradient(180deg,#17243a,#101a2a);box-shadow:inset 0 1px 0 rgba(255,255,255,.05),0 8px 20px rgba(0,0,0,.28)}
.srAch139 .achPassKicker{font-size:9px;letter-spacing:1.6px;color:#cdb979;font-weight:900}.srAch139 .achPassTitle{font-size:21px;line-height:1.08;margin-top:3px;font-weight:900}.srAch139 .achPassSub{margin-top:5px;font-size:11px;line-height:1.35;color:#93a2b7}
.srAch139 .achPassTop{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.srAch139 .achPassPrice{flex:0 0 auto;border:1px solid rgba(215,174,88,.55);border-radius:10px;padding:7px 9px;background:#1b2432;color:#f0d58e;font-size:10px;font-weight:850;text-align:center}.srAch139 .achPassPrice small{display:block;color:#8493a8;font-size:8px;font-weight:700;margin-top:2px}
.srAch139 .achPassMeter{height:7px;border-radius:999px;background:#0a111d;overflow:hidden;margin-top:11px;border:1px solid #27364d}.srAch139 .achPassMeter>i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#597dff,#67c7ff,#e0bd68);box-shadow:0 0 10px rgba(95,164,255,.32)}.srAch139 .achPassMeta{display:flex;justify-content:space-between;gap:8px;margin-top:5px;color:#8d9caf;font-size:9px}
.srAch139 .achHeroStats466{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-top:10px}.srAch139 .achHeroStat466{display:flex;align-items:center;justify-content:space-between;gap:7px;padding:7px 9px;border:1px solid #2b4167;border-radius:10px;background:linear-gradient(180deg,#13223c,#0d182b);color:#a9b9cf;font-size:9px;font-weight:800}.srAch139 .achHeroStat466 b{font-size:12px;color:#eef5ff}.srAch139 .achHeroStat466.claimable{border-color:#8a6925;background:linear-gradient(180deg,#30271a,#1d1a16);color:#d6bd76}.srAch139 .achHeroStat466.claimable b{color:#ffe28c}
.srAch139 .achTabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:10px 0}.srAch139 .achTab{border:1px solid #2b3a52;border-radius:11px;padding:9px 8px;background:#121d2d;color:#91a0b4;font-weight:850;font-size:11px}.srAch139 .achTab.on{border-color:rgba(215,174,88,.65);background:#332a18;color:#f0d58e;box-shadow:inset 0 1px 0 rgba(255,255,255,.08)}
.srAch139 .achLaneHead,.srAch139 .achPassRow{display:grid;grid-template-columns:minmax(125px,1.28fr) minmax(105px,.9fr) minmax(105px,.9fr);gap:7px;align-items:stretch}.srAch139 .achLaneHead{padding:0 8px 5px;color:#8291a5;font-size:8px;font-weight:800;letter-spacing:.9px;text-transform:uppercase}.srAch139 .achLaneHead span:nth-child(3){color:#d7ae58}
.srAch139 .achPassRow{position:relative;margin:7px 0;padding:9px;border:1px solid #2a394f;border-radius:13px;background:linear-gradient(180deg,#162237,#111a2a);box-shadow:inset 0 1px 0 rgba(255,255,255,.035),0 4px 12px rgba(0,0,0,.14);transition:border-color .18s ease,box-shadow .18s ease,transform .18s ease}
.srAch139 .achPassRow.achRowClaimable466{border-color:#aa8130;box-shadow:inset 0 1px 0 rgba(255,241,180,.08),0 0 0 1px rgba(233,185,71,.12),0 5px 16px rgba(0,0,0,.18),0 0 16px rgba(230,179,59,.11)}
.srAch139 .achPassRow.achRowClaimable466:after{content:"À RÉCLAMER";position:absolute;right:8px;top:-6px;padding:3px 6px;border-radius:999px;border:1px solid #ad7d24;background:#382a14;color:#ffe18a;font:900 6.5px/1 system-ui;letter-spacing:.65px;box-shadow:0 3px 8px rgba(0,0,0,.28)}
.srAch139 .achPassRow.achRowClaimed466{opacity:.78;background:linear-gradient(180deg,#132033,#0e1827)}
.srAch139 .achObjective{min-width:0;padding:3px 4px}.srAch139 .achObjectiveHead466{display:flex;align-items:flex-start;gap:7px}.srAch139 .achObjectiveMark466{flex:0 0 auto;width:22px;height:22px;display:grid;place-items:center;border-radius:7px;border:1px solid #3a5277;background:#14243a;color:#78b7ff;font-size:10px;font-weight:950}.srAch139 .achRowDone466 .achObjectiveMark466{border-color:#37694b;background:#142d20;color:#72e695}.srAch139 .achObjectiveCopy466{min-width:0;flex:1}
.srAch139 .achObjective b{display:block;font-size:11px;line-height:1.2}.srAch139 .achObjective small{display:block;color:#8190a5;font-size:9px;margin-top:3px}.srAch139 .achObjectiveProgress466{height:4px;margin-top:7px;border-radius:999px;border:1px solid #263a55;background:#09111d;overflow:hidden}.srAch139 .achObjectiveProgress466 i{display:block;height:100%;border-radius:inherit;background:linear-gradient(90deg,#4d7be8,#67c4ff);box-shadow:0 0 8px rgba(86,158,255,.28)}.srAch139 .achRowDone466 .achObjectiveProgress466 i{background:linear-gradient(90deg,#36a861,#78e696)}
.srAch139 .achReward{min-width:0;border-left:1px solid #29394f;padding:3px 4px 3px 9px;display:flex;flex-direction:column;justify-content:space-between;gap:7px}.srAch139 .achReward.premium{border-left-color:rgba(215,174,88,.28);background:linear-gradient(90deg,rgba(215,174,88,.035),transparent);border-radius:0 7px 7px 0}.srAch139 .achRewardText{font-size:9px;line-height:1.3;color:#b6c1d0;overflow-wrap:anywhere}.srAch139 .achReward.premium .achRewardText{color:#dec98c}.srAch139 .achReward .btn{width:100%;min-height:30px;padding:6px 7px;font-size:9px}.srAch139 .achRowClaimable466 .achReward .btn[data-primary="true"]{box-shadow:0 0 0 1px rgba(255,221,118,.2),0 0 13px rgba(232,182,56,.18)}
.srAch139 .achState{display:flex;align-items:center;justify-content:center;min-height:28px;border:1px solid #33435a;border-radius:8px;color:#8291a6;font-size:9px;font-weight:800}.srAch139 .achState.done{color:#69d389;border-color:#335d46;background:rgba(30,99,58,.10)}.srAch139 .achState.locked{color:#a99359;border-color:#5a4c2c;background:rgba(215,174,88,.035)}
.srAch139 .achCatTitle{display:flex;align-items:center;gap:6px;margin:15px 1px 7px;font-size:10px;letter-spacing:1.1px;color:#dcc47e;font-weight:900;text-transform:uppercase}.srAch139 .achCatIcon466{width:22px;height:22px;display:grid;place-items:center;border-radius:7px;border:1px solid #3c5378;background:#14233a;color:#8fc4ff;font-size:10px;box-shadow:inset 0 1px 0 rgba(255,255,255,.05)}.srAch139 .achCategorySummary{font-size:8px;color:#73839a;margin-left:auto;font-weight:750;letter-spacing:.2px}
.srAch139 .achClaimFlash466{position:relative;overflow:hidden;margin:0 0 9px;padding:9px 11px;border:1px solid #7d6732;border-radius:11px;background:linear-gradient(135deg,#2d2718,#172339);color:#ffe39a;font-size:10px;font-weight:900;text-align:center;box-shadow:0 5px 15px rgba(0,0,0,.20),0 0 18px rgba(226,179,59,.13);animation:achClaimFlash466 2.1s ease both}.srAch139 .achClaimFlash466:before{content:"";position:absolute;inset:-70%;background:conic-gradient(transparent,rgba(255,224,122,.10),transparent,rgba(110,193,255,.10),transparent);animation:achClaimSpin466 1.7s linear both;pointer-events:none}
.srAch139 .achPassNote{margin-top:8px;padding:8px 10px;border-radius:9px;border:1px solid #29394f;background:#0f1927;color:#8291a5;font-size:9px;line-height:1.35}.srAch139 .achPassNote b{color:#d9c684}
.srAchEntry466{border-color:#3e5d8d!important;background:radial-gradient(circle at 92% 10%,rgba(229,182,65,.10),transparent 32%),linear-gradient(180deg,#172841,#101b2d)!important}.srAchEntry466 .srAchEntryIcon466{width:32px;height:32px;display:grid;place-items:center;border-radius:10px;border:1px solid #9a7428;background:#302716;color:#ffe18a;font-size:17px}
@keyframes achClaimFlash466{0%{opacity:0;transform:translateY(-5px) scale(.97)}14%{opacity:1;transform:none}78%{opacity:1}100%{opacity:.18}}@keyframes achClaimSpin466{to{transform:rotate(130deg)}}
@media(max-width:560px){.srAch139 .achLaneHead{grid-template-columns:1fr 1fr}.srAch139 .achLaneHead span:first-child{display:none}.srAch139 .achPassRow{grid-template-columns:1fr 1fr}.srAch139 .achObjective{grid-column:1/-1;padding:2px 3px 7px;border-bottom:1px solid #26364b}.srAch139 .achReward{border-left:0;padding:3px 4px}.srAch139 .achReward.premium{border-left:1px solid rgba(215,174,88,.22);padding-left:8px}.srAch139 .achPassTitle{font-size:19px}.srAch139 .achHeroStats466{gap:5px}.srAch139 .achHeroStat466{padding:6px 7px;font-size:8px}.srAch139 .achHeroStat466 b{font-size:11px}.srAch139 .achPassRow.achRowClaimable466:after{right:6px}}
@media(max-width:390px){.srAch139 .achObjectiveMark466{width:20px;height:20px}.srAch139 .achCatTitle{margin-top:12px}.srAch139 .achPassRow{padding:7px}}

/* V550: compact fantasy presentation, no reward or save changes. */
.srAch139{--achGold:#e7bc69;background:radial-gradient(ellipse at 85% 0,rgba(73,32,92,.2),transparent 42%),#0b1424;padding:10px;border-radius:14px}
.srAch139 .achPassHero{border-color:#b88a4a;border-radius:10px;background:linear-gradient(135deg,rgba(30,47,76,.97),rgba(9,17,32,.98));box-shadow:inset 0 0 0 1px rgba(248,216,138,.1),0 10px 22px #050a16}
.srAch139 .achPassTitle{font-family:Georgia,serif;color:#f9dfaa;font-size:clamp(22px,4vw,32px);letter-spacing:.2px;text-shadow:0 2px 9px #000}
.srAch139 .achPassMeter{height:10px;border-color:#a67a48}.srAch139 .achPassMeter>i{background:linear-gradient(90deg,#8d1257,#e23e9b,#ffc1e8);box-shadow:0 0 12px #df3696}
.srAch139 .achTabs{grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:12px 0}
.srAch139 .achTab{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;min-height:54px;border:1px solid #435472;border-radius:8px;background:linear-gradient(#1a2a42,#101b2d);color:#e7d7bd;font-size:19px}
.srAch139 .achTab span{font:800 10px/1.2 system-ui}.srAch139 .achTab.on{border-color:#ffcf6a;background:linear-gradient(#44301c,#1d2433);color:#ffdb8c;box-shadow:inset 0 0 0 1px #795a31,0 0 12px #bd792c66}
.srAch139 .achCatTitle{font-family:Georgia,serif;color:#f1d69c;font-size:14px}
.srAch139 .achPassRow{border:1px solid #85613c;border-radius:8px;background:linear-gradient(105deg,#1b2a41,#0d182a);box-shadow:inset 0 1px #b79a5d30,0 5px 14px #0005}
.srAch139 .achPassRow.achRowClaimable466{border-color:#ffd278;box-shadow:0 0 0 1px #bd8b42,0 0 16px #f2aa4550}
.srAch139 .achObjectiveMark466{width:35px;height:35px;border:1px solid #bd914b;border-radius:50%;background:radial-gradient(#69401e,#17243a);color:#f7d390;font-size:16px}
.srAch139 .achRowDone466 .achObjectiveMark466{background:radial-gradient(#537445,#183125);border-color:#e0c276;color:#dcffb6}
.srAch139 .achObjective b{font-family:Georgia,serif;color:#f4e0b4;font-size:13px}
.srAch139 .achObjectiveProgress466{height:7px;border-color:#8d704a}.srAch139 .achObjectiveProgress466 i,.srAch139 .achRowDone466 .achObjectiveProgress466 i{background:linear-gradient(90deg,#8e1457,#f354b4)}
.srAch139 .achRewardText{color:#f0d6b1;font-size:10px}.srAch139 .achReward.premium .achRewardText{color:#f0c97e}
.srAch139 .achReward .btn[data-primary="true"]{background:linear-gradient(#ffe39a,#b9842f);border:1px solid #ffe5a5;color:#2c1b0b;font-weight:900;box-shadow:0 2px 8px #0008}
@media(max-width:560px){.srAch139{padding:6px}.srAch139 .achPassRow{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);gap:5px}.srAch139 .achObjective{grid-column:1/-1}.srAch139 .achTab{min-height:47px;padding:5px 2px;font-size:17px}.srAch139 .achTab span{font-size:9px}.srAch139 .achRewardText{font-size:9px}}
/* Responsive Pass: allow the hero, reward tracks and controls to shrink throughout the mobile layout. */
@media(max-width:560px){
.srAch139 .achPassTop{flex-wrap:wrap;min-width:0}
.srAch139 .achPassTop>div{min-width:0;flex:1 1 100%}
.srAch139 .achPassPrice{flex:0 1 auto;max-width:100%;white-space:normal;overflow-wrap:break-word}
.srAch139 .achHeroStats466{grid-template-columns:repeat(2,minmax(0,1fr))}
.srAch139 .achHeroStat466{min-width:0;flex-wrap:wrap}
.srAch139 .achPassRow,.srAch139 .achLaneHead{min-width:0;max-width:100%;box-sizing:border-box}
.srAch139 .achLaneHead{grid-template-columns:repeat(2,minmax(0,1fr))}
.srAch139 .achObjectiveCopy466,.srAch139 .achRewardText,.srAch139 .achPassMeta>span,.srAch139 .achCatTitle>span:not(.achCatIcon466){min-width:0;overflow-wrap:anywhere;white-space:normal}
.srAch139 .achReward>div{min-width:0;max-width:100%;box-sizing:border-box}
.srAch139 .achReward>div:has(>[data-ach-choice]){grid-template-columns:minmax(0,1fr)}
.srAch139 .achTabs{min-width:0}
.srAch139 .achTab{min-width:0}
/* Narrow viewport: explicit shrinkable tracks and border-box controls. */
#overlay .srAch139 .achRewardFilters{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:4px}
#overlay .srAch139 .achRewardFilters button{width:100%;min-width:0!important;max-width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere}
#overlay .srAch139 .achTabs{grid-template-columns:repeat(4,minmax(0,1fr));max-width:100%}
#overlay .srAch139 .achTab{width:100%;min-width:0!important;max-width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere}
#overlay .srAch139 .achReward .btn,#overlay .srAch139 .achState{min-width:0!important;max-width:100%;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere}
#overlay .srAch139 .achTitleRow466{grid-template-columns:minmax(0,1fr) minmax(0,.8fr)!important}
#overlay .srAch139 .achPassTop,#overlay .srAch139 .achPassHero,#overlay .srAch139 .achHeroStats466,#overlay .srAch139 .achCategoryWrap481{min-width:0;max-width:100%;box-sizing:border-box}
#overlay .srAch139 .achPassTitle,#overlay .srAch139 .achPassSub,#overlay .srAch139 .achPassNote,#overlay .srAch139 .achHeroStat466>span,#overlay .srAch139 .achHeroStat466>b{overflow-wrap:anywhere;white-space:normal}
}
.srAch139 .achGroup308{margin:10px 0}
.srAch139 .achGroup308 h3{margin:0 0 5px;color:#ffdeb0;font:700 14px/1.25 system-ui}
.srAch139 .achFold308{margin:7px 0;border:1px solid #66513c;border-radius:8px;background:#182237;padding:0 8px;color:#f5e3c8}
.srAch139 .achFold308>summary{min-height:44px;padding:11px 0;box-sizing:border-box;cursor:pointer;font:650 13px/1.5 system-ui;overflow-wrap:anywhere}
.srAch139 .achGroup308 .achPassRow.achRowClaimable466:after{content:none}
#overlay .srAch139.passSimple289 .achGroup308 .achObjective .achObjectiveCopy466>b{font-size:14px!important;line-height:1.25!important}
#overlay .srAch139.passSimple289 .achGroup308 .achObjective .achObjectiveCopy466>small{color:#c6d4e9;font-size:13px!important;line-height:1.25!important}
#overlay .srAch139 .achGroup308 .achRewardText{font-size:13px;line-height:1.25;overflow-wrap:anywhere}
#overlay .srAch139 .achGroup308 .achReward button{min-height:46px!important}
@media(prefers-reduced-motion:reduce){.srAch139 .achPassRow,.srAch139 .achClaimFlash466,.srAch139 .achClaimFlash466:before{animation:none!important;transition:none!important}}
`;
 document.head.appendChild(st);
}

function freeAction(x,done){if(claimed(x[0]))return '<span class="achState done">Récupéré</span>';if(!done)return '<span class="achState">En cours</span>';if(x[4]==='choice')return '<div style="display:grid;gap:4px"><button class="btn sm" data-ach="'+x[0]+'" data-ach-choice="eclat">+500 Étincelles</button><button class="btn sm" data-ach="'+x[0]+'" data-ach-choice="essence">+500 Essences</button></div>';return '<button class="btn sm" data-ach="'+x[0]+'" data-primary="true">Récupérer</button>';}
function premiumAction(cat,x,done){if(cat==='Forge')return '<span class="achState locked">Sans bonus Premium</span>';if(!premiumOwned())return '<span class="achState locked">Premium</span>';if(premiumClaimed(x[0]))return '<span class="achState done">Récupéré</span>';if(!done)return '<span class="achState">En cours</span>';return '<button class="btn sm" data-ach-premium="'+x[0]+'" data-primary="true">Récupérer</button>';}
function rewardState(cat,x){var done=itemDone(cat,x);return claimableFor(cat,x,done)?'claimable':fullyClaimedFor(cat,x,done)?'claimed':done?'done':'progress';}
function filterMatch(cat,x){return activeRewardFilter==='all'||rewardState(cat,x)===activeRewardFilter;}
function row(cat,x){
 var p=progressInfo(cat,x),done=p.done,claimable=claimableFor(cat,x,done),allClaimed=fullyClaimedFor(cat,x,done);
 var premiumText=cat==='Forge'?'Aucun bonus Premium':(PREMIUM_TEXT[x[0]]||'Bonus Premium');
 var cls='achPassRow achRow'+(done?'Done466':'Progress466')+(claimable?' achRowClaimable466':'')+(allClaimed?' achRowClaimed466':'');
 return '<div class="'+cls+'" data-ach-id="'+escText(x[0])+'" data-ach-state="'+(claimable?'claimable':allClaimed?'claimed':done?'done':'progress')+'"'+(cat==='Etages'?' data-ach-floors-v138="1" data-ach-floors-v137-safe="1"':'')+'>'+
  '<div class="achObjective"><div class="achObjectiveHead466"><span class="achObjectiveMark466" aria-hidden="true">'+(done?'✓':'◆')+'</span><div class="achObjectiveCopy466"><b>'+escText(x[2])+'</b><small>'+escText(done?'':p.label)+'</small></div></div><div class="achObjectiveProgress466" aria-hidden="true"><i style="width:'+p.pct+'%"></i></div></div>'+
  '<div class="achReward"><div class="achRewardText">'+escText(x[3]+' + 1 rubis')+'</div>'+freeAction(x,done)+'</div>'+
  (cat==='Forge'?'':'<details class="passBonus289"'+(premiumOwned()?' open':'')+'><summary>Bonus Premium</summary><div class="achReward premium"><div class="achRewardText">'+escText(premiumText)+'</div>'+premiumAction(cat,x,done)+'</div></details>')+'</div>';
}
// Keep all objectives and the existing claim handlers; only change what opens first.
function groupedRows(cat,list){
 var buckets={claimable:[],progress:[],finished:[]};
 list.forEach(function(x){var state=rewardState(cat,x);buckets[state==='claimed'||state==='done'?'finished':state].push(x);});
 function markup(xs){return xs.map(function(x){return row(cat,x);}).join('');}
 function fold(label,xs){return xs.length?'<details class="achFold308"><summary>'+label+' · '+xs.length+'</summary>'+markup(xs)+'</details>':'';}
 function section(label,xs){return xs.length?'<section class="achGroup308"><h3>'+label+'</h3>'+markup(xs)+'</section>':'';}
 if(activeRewardFilter==='claimable')return section('À récupérer',buckets.claimable);
 if(activeRewardFilter==='progress')return section('Objectifs en cours',buckets.progress);
 return section('À récupérer',buckets.claimable.slice(0,2))+
  fold('Autres récompenses prêtes',buckets.claimable.slice(2))+
  section('Prochain objectif',buckets.progress.slice(0,1))+
  fold('Autres objectifs',buckets.progress.slice(1))+
  fold('Terminés',buckets.finished);
}
function laneHead(){return '<div class="achLaneHead"><span>Objectif</span><span>Gratuit</span><span>Premium</span></div>';}
function floorsView(){var list=ITEMS.Etages,done=catDone('Etages');return '<div data-ach-floor-overview-v138="1" data-ach-floor-overview-v137="1">'+catTitle('Etages',done,list.length)+groupedRows('Etages',list)+'</div>';}
function fusionChapterHead(n,done,total){return '<div class="achPassNote" data-ach-fusion-chapter="'+n+'" style="margin:9px 0 7px;border-color:#3b5274;background:#101c2d"><div class="between"><b>Fusions · Chapitre '+n+'</b><span class="pill">'+done+' / '+total+'</span></div></div>';}
function fusionChallengeRows(){var list=ITEMS.Fusions,c1=list.filter(function(x){return x[1]<2500;}),c2=list.filter(function(x){return x[1]>=2500&&x[1]<=17500;}),d1=0,d2=0;c1.forEach(function(x){if(itemDone('Fusions',x))d1++;});c2.forEach(function(x){if(itemDone('Fusions',x))d2++;});return fusionChapterHead(1,d1,c1.length)+groupedRows('Fusions',c1)+fusionChapterHead(2,d2,c2.length)+groupedRows('Fusions',c2);}
function challengesView(){var cats=['Forge','Fusions','Raids'];var correction='';try{var a=S.accomplishments||{};if(a.claimed&&a.claimed.fusion1000&&!a.fusion1000GoldCorrectionV516Done){correction='<div class="achPassRow" style="display:block;margin:12px 0;padding:13px;border:1px solid #c89b52;border-radius:12px;background:#16283c;color:#f9e5bc"><b>Correction · 1 000 fusions</b><p style="font-size:12px;line-height:1.5;margin:8px 0">Tu as reçu les 5 000 minéraux. Si 600 000 or ont aussi été ajoutés par erreur, tu peux les retirer une seule fois. Cette action est irréversible.</p><button type="button" class="btn sm" data-sr-fusion-gold-correct-516="1" style="width:100%;min-height:44px">Retirer 600 000 or reçus en trop</button></div>';}}catch(_){}return cats.filter(function(cat){return activeTab==='defis'||cat.toLowerCase()===activeTab;}).map(function(cat){return '<div>'+catTitle(cat,catDone(cat),ITEMS[cat].length)+(cat==='Fusions'?fusionChallengeRows():groupedRows(cat,ITEMS[cat]))+'</div>';}).join('')+correction+'<details class="achFold308"><summary>Titres</summary>'+titleSection()+'</details>';}
function titleSection(){
 ensureTitles();var unlocked=divineUnlocked(),eq=S.equippedTitle==='divin';
 return '<div data-ach-titles-v134="1">'+catTitle('Titres',unlocked?1:0,1)+
 '<div class="achPassRow achTitleRow466 '+(unlocked?'achRowDone466':'achRowProgress466')+'" style="grid-template-columns:1fr minmax(110px,.8fr)">'+
 '<div class="achObjective"><div class="achObjectiveHead466"><span class="achObjectiveMark466" aria-hidden="true">'+(unlocked?'✓':'♛')+'</span><div class="achObjectiveCopy466"><b style="color:#f0c761">Divin</b><small>Sacrifier un Divin · '+(unlocked?'1 / 1':'0 / 1')+'</small></div></div><div class="achObjectiveProgress466"><i style="width:'+(unlocked?100:0)+'%"></i></div></div>'+
 '<div class="achReward" style="border-left:1px solid #29394f">'+(unlocked?'<button class="btn sm '+(eq?'dark':'')+'" data-ach-title="divin" data-primary="'+(eq?'false':'true')+'">'+(eq?'Équipé':'Équiper')+'</button>':'<span class="achState locked">Verrouillé</span>')+'</div></div></div>';
}
function hero(){
 var p=allProgress(),premium=premiumOwned();
 return '<header class="achPassHero" data-ach-overview-v135="1"><h2>Accomplissements</h2>'+
  '<button class="passClose289" type="button" data-act="closeModal" aria-label="Fermer">×</button>'+
  '<p>'+p.done+' / '+p.total+' terminés'+(p.claimable?' · '+p.claimable+' à récupérer':'')+'</p>'+
  '</header>';
}
function claimFlash(){
 if(!lastClaimFx||Date.now()-lastClaimFx.at>2600)return '';
 return '<div class="achClaimFlash466" role="status">✦ '+(lastClaimFx.premium?'Bonus Premium récupéré':'Récompense récupérée')+' ✦</div>';
}
function rewardFilterBar(){var cats=activeTab==='etages'?['Etages']:['Forge','Fusions','Raids'].filter(function(c){return activeTab==='defis'||c.toLowerCase()===activeTab;});var count=0;cats.forEach(function(c){ITEMS[c].forEach(function(x){if(filterMatch(c,x))count++;});});return '<div class="achRewardFilters" role="group" aria-label="Filtrer les objectifs">'+[['all','Tous'],['claimable','À récupérer'],['progress','En cours']].map(function(pair){return '<button type="button" class="btn sm '+(activeRewardFilter===pair[0]?'':'ghost')+'" data-ach-filter="'+pair[0]+'" aria-pressed="'+(activeRewardFilter===pair[0])+'">'+pair[1]+'</button>';}).join('')+'</div>'+'<p class="achFilterEmpty" role="status"'+(count?' hidden':'')+'>Aucun objectif correspondant dans cette catégorie.</p>';}
function html(){return '<div class="srAch139 passSimple289" data-ach-filter-mode="'+activeRewardFilter+'" data-ach-canonical-v139="1" data-ach-visual-v466="1" data-ach-visual-v481="1" style="width:100%;max-width:100%;min-width:0;box-sizing:border-box;overflow-x:hidden">'+hero()+claimFlash()+'<div class="achTabs"><button class="achTab '+(activeTab==='forge'?'on':'')+'" data-ach-tab="forge" aria-pressed="'+(activeTab==='forge'?'true':'false')+'">⚒<span>Forge</span></button><button class="achTab '+(activeTab==='fusions'?'on':'')+'" data-ach-tab="fusions" aria-pressed="'+(activeTab==='fusions'?'true':'false')+'">✦<span>Fusions</span></button><button class="achTab '+(activeTab==='raids'?'on':'')+'" data-ach-tab="raids" aria-pressed="'+(activeTab==='raids'?'true':'false')+'">⚔<span>Raids</span></button><button class="achTab '+(activeTab==='etages'?'on':'')+'" data-ach-tab="etages" aria-pressed="'+(activeTab==='etages'?'true':'false')+'">♜<span>Étages</span></button></div>'+rewardFilterBar()+(activeTab==='etages'?floorsView():challengesView())+'<details class="achFold308"><summary>À propos des récompenses</summary><div class="achPassNote"><b>Forge :</b> récompenses en Or uniquement selon les 9 paliers dédiés. <b>Premium :</b> ajoute un bonus sur les autres jalons éligibles sans remplacer la voie gratuite.</div><button class="passPremium289" type="button" data-ach-premium-info="1">'+(premiumOwned()?'Premium actif':'Premium · 9,99 €')+'</button></details><div class="mt10"><button class="btn ghost" data-act="closeModal" style="width:100%">Fermer</button></div></div>';}
function reopen(){try{if(typeof openModal==='function')openModal(html(),'Pass Progression');}catch(_){} }
function applyRewardFilter(root){
 if(!root)return;
 root.setAttribute('data-ach-filter-mode',activeRewardFilter);
 root.querySelectorAll('[data-ach-filter]').forEach(function(b){var selected=b.getAttribute('data-ach-filter')===activeRewardFilter;b.setAttribute('aria-pressed',String(selected));b.classList.toggle('ghost',!selected);});
 var count=0;root.querySelectorAll('[data-ach-id][data-ach-state]').forEach(function(row){if(activeRewardFilter==='all'||row.getAttribute('data-ach-state')===activeRewardFilter)count++;});
 var empty=root.querySelector('.achFilterEmpty');if(empty)empty.hidden=count!==0;
}
function installInteractions(){
 if(window.__srAccomplishmentsPassInteractionV139)return;window.__srAccomplishmentsPassInteractionV139=true;
 document.addEventListener('click',function(e){
  var filter=e.target&&e.target.closest?e.target.closest('.srAch139 [data-ach-filter]'):null;if(filter){e.preventDefault();e.stopPropagation();var mode=filter.getAttribute('data-ach-filter');if(['all','claimable','progress'].indexOf(mode)>=0){activeRewardFilter=mode;reopen();}return;}
  var t=e.target&&e.target.closest?e.target.closest('[data-ach-tab]'):null;if(t){e.preventDefault();e.stopPropagation();var next=t.getAttribute('data-ach-tab');activeTab=['forge','fusions','raids','etages','defis'].indexOf(next)>=0?next:'etages';reopen();return;}
  var info=e.target&&e.target.closest?e.target.closest('[data-ach-premium-info]'):null;if(info){e.preventDefault();e.stopPropagation();try{if(typeof toast==='function')toast(premiumOwned()?'Pass Premium actif':'Pass Premium · 9,99 €',premiumOwned());}catch(_){}return;}
 },true);
 if(!window.__srAccomplishmentsClaimFeedbackV466){
  window.__srAccomplishmentsClaimFeedbackV466=true;
  window.addEventListener('sr:accomplishmentclaimed',function(e){var d=e&&e.detail||{};lastClaimFx={id:String(d.id||''),premium:!!d.premium,at:Date.now()};});
 }
}
function installProgressEntry(){
 if(window.__srAccomplishmentsProgressEntryV139)return;
 if(typeof SCREENS==='undefined'||!SCREENS||typeof SCREENS.developpement!=='function')return;
 window.__srAccomplishmentsProgressEntryV139=true;
 var oldProgress=SCREENS.developpement;
 SCREENS.developpement=function(){
  var h=oldProgress();
  try{
   var box=document.createElement('div');box.innerHTML=h;
   var pad=box.querySelector('.pad.mt6,.pad.mt8,.pad');
   if(!pad||pad.querySelector('[data-act="accomplishments"]'))return box.innerHTML;
   var p=allProgress();var entry=document.createElement('div');entry.className='card lit srAchEntry466';entry.dataset.act='accomplishments';entry.style.cssText='cursor:pointer;margin-bottom:8px';
   entry.innerHTML='<div class="between" style="gap:10px"><div style="display:flex;align-items:center;gap:9px;min-width:0"><span class="srAchEntryIcon466" aria-hidden="true">♛</span><div><b>Pass Progression</b><div class="mute tiny mt3">'+p.done+'/'+p.total+' terminés'+(p.claimable?' · '+p.claimable+' à réclamer':'')+'</div></div></div><span class="pill">Ouvrir</span></div>';
   if(pad.classList.contains('progress287')){
    var pass=document.createElement('button');pass.type='button';pass.className=entry.className;pass.dataset.act='accomplishments';
    pass.innerHTML='<span class="between"><span style="display:flex;align-items:center;gap:8px">'+
     '<span class="srAchEntryIcon466" aria-hidden="true">♛</span><strong>Pass Progression</strong></span>'+
     (p.claimable?'<span class="passClaim287">'+p.claimable+' à réclamer</span>':'')+'</span>';
    pad.prepend(pass);
   }else pad.insertBefore(entry,pad.firstChild);
   return box.innerHTML;
  }catch(_){return h;}
 };
}
/* V512: the mobile presentation layer can rehydrate legacy reward labels after
   canonical rendering. Reconcile only the free fusion reward text in the live
   Pass; never touch premium lanes, claim state or payouts. */
function reconcileFusionLabels512(){
 try{
  var root=document.querySelector('.srAch139');if(!root)return;
  [['fusion1000','5 000 Minéraux + 1 rubis'],['fusion1500','10 000 Minéraux + 1 rubis']].forEach(function(pair){
   var row=root.querySelector('[data-ach-id="'+pair[0]+'"]');
   if(!row)return;
   var free=row.querySelector('.achReward:not(.premium) .achRewardText');
   if(free&&free.textContent.trim()!==pair[1])free.textContent=pair[1];
  });
 }catch(_){}
}
function installFusionLabels512(){
 if(window.__srFusionLabels512)return;window.__srFusionLabels512=true;
 var pending=false;
 function schedule(){if(pending)return;pending=true;requestAnimationFrame(function(){pending=false;reconcileFusionLabels512();});}
 if(typeof MutationObserver==='function'&&document.body){
  var ob=new MutationObserver(function(mutations){
   for(var i=0;i<mutations.length;i++){
    var m=mutations[i],node=m.target;
    if(node&&node.nodeType===3)node=node.parentElement;
    if(node&&node.closest&&node.closest('.srAch139')){schedule();break;}
    if(m.addedNodes&&m.addedNodes.length){schedule();break;}
   }
  });
  ob.observe(document.body,{childList:true,subtree:true,characterData:true});
 }
 document.addEventListener('click',function(e){if(e.target&&e.target.closest&&e.target.closest('[data-ach-tab]'))setTimeout(schedule,0);},true);
 schedule();
}
function install(){
 if(typeof S==='undefined'||typeof ACT==='undefined'||typeof openModal!=='function')return;
 installStyles();
 installFusionLabels512();
 ACT.accomplishments=function(){openModal(html(),'Pass Progression');};
 installTitleInteraction();installInteractions();installProgressEntry();
 try{window.dispatchEvent(new CustomEvent('sr:accomplishments-ready'));}catch(_){}
}
install();
})();