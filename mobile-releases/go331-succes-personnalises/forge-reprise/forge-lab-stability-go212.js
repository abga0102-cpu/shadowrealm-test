/* SHADOWREACH V304 · Progression stability authority / V501 Forge Ascensions / V491 Dust power
   One late authority for approved progression rules.
   - Ascension multipliers remain: Forge x2 from 1★ onward,
     Skill x1.5 at 1★, Familiar x1 / x1.5 / x2.1 / x3.
   - V501 caps Forge Ascension at 2★:
     ★ removes Commun from equipment drops, ★★ removes Peu commun.
     No higher rarity is removed and rarity unlocks no longer depend on Forge stars.
   - Raid rewards keep the approved V290/V291 curves.
   - Dust cost stays in V283 and success chance in V301.
   - V491 owns only Dust-upgrade stat power: +6% base stat per successful level.
   This layer changes no save schema and performs no destructive migration. */
(function(){'use strict';
if(window.__srProgressionStabilityV304)return;window.__srProgressionStabilityV304=true;

var PET_STAR=[1,1.5,2.1,3],FORGE_STAR=[1,2],SKILL_STAR=[1,1.5];
var FORGE_ASCEND_MAX_STARS_V501=2;
var FORGE_REMOVED_RARITY_BY_STAR_V501={1:'Commun',2:'Peu commun'};
function pick(table,stars){stars=Math.max(0,Math.floor(Number(stars)||0));return table[Math.min(stars,table.length-1)];}
try{
  ascendPowerMul=function(stars,sys){
    if(sys==='pet')return pick(PET_STAR,stars);
    if(sys==='skill')return pick(SKILL_STAR,stars);
    if(sys==='forge'||sys==null)return pick(FORGE_STAR,stars);
    return 1;
  };
}catch(_){ }

try{
  if(typeof canAscend==='function'&&!canAscend.__srV501){
    var oldCanAscend=canAscend;
    canAscend=function(s,sys){
      if(sys==='forge'){
        var stars=0,level=0,max=50;
        try{stars=Math.max(0,Math.floor(Number(starsOf(s,'forge'))||0));}catch(_){ }
        try{level=Number(masteryLevel(s,'forge'))||0;max=Number(masteryMax('forge'))||50;}catch(_){ }
        return level>=max&&stars<FORGE_ASCEND_MAX_STARS_V501;
      }
      return oldCanAscend(s,sys);
    };
    canAscend.__srV501=true;canAscend.__srPrevious=oldCanAscend;
  }
}catch(_){ }

try{
  if(typeof ascensionPreview==='function'&&!ascensionPreview.__srV501){
    var oldAscensionPreview=ascensionPreview;
    ascensionPreview=function(s,sys){
      var out=oldAscensionPreview(s,sys);
      if(sys!=='forge'||!out)return out;
      var next=Math.max(1,Math.floor(Number(out.nextStars)||1));
      var removed=FORGE_REMOVED_RARITY_BY_STAR_V501[next]||'';
      if(removed){
        out.gain=(next===1?'Puissance de base des équipements ×2 · ':'')+'Retire '+removed+' des équipements forgés';
      }
      return out;
    };
    ascensionPreview.__srV501=true;ascensionPreview.__srPrevious=oldAscensionPreview;
  }
}catch(_){ }

function peReward(level){level=Math.max(1,Math.floor(Number(level)||1));return 100+3*(level-1);}
function summonReward(level){level=Math.max(1,Math.floor(Number(level)||1));return 250+10*(level-1);}
try{
  if(typeof raidReward==='function'&&!raidReward.__srV304){
    var oldRaidReward=raidReward;
    raidReward=function(type,level){
      if(type==='evolution')return peReward(level);
      if(type==='competence'||type==='familier')return summonReward(level);
      return oldRaidReward.apply(this,arguments);
    };
    raidReward.__srV304=true;raidReward.__srPrevious=oldRaidReward;
  }
}catch(_){ }

/* GO212: keep earned gear stats exactly as stored. No upgrade or dust-power replay. */
try{
  if(typeof S!=='undefined'&&S){
    S.progressionStabilityVersion=304;
    if(typeof computePower==='function')S.power=computePower(S);
    if(typeof computeDerived==='function'&&typeof D!=='undefined')D=computeDerived(S);
    if(typeof saveNow==='function')saveNow();
    if(typeof scheduleRender==='function')scheduleRender();
  }
}catch(_){ }

window.__srProgressionStabilityConfigV304={
  stars:{forge:FORGE_STAR,skill:SKILL_STAR,pet:PET_STAR},
  forgeRarityAscensionV501:{maxStars:FORGE_ASCEND_MAX_STARS_V501,removedByStar:FORGE_REMOVED_RARITY_BY_STAR_V501,powerStopsGrowingAfterStar:1},
  raids:{evolution:{base:100,perLevel:3},competence:{base:250,perLevel:10},familier:{base:250,perLevel:10}},
  dust:{retired:true},
  destructiveMigration:false
};
})();
