/* For the isolated rehearsal: fixed enemy HP, independent of equipped gear. */
(function(){
'use strict';
if(!window.__srPracticeRequested317)return;
const native=spawnCampaign;
spawnCampaign=function(s){
 const c=native.apply(this,arguments),floor=Number(c.floor),wave=Math.max(1,Number(c.step)||1);
 if(floor>300)return c;
 for(const e of c.enemies||[]){
  let hp=e.maxHP;
  // Floor 1 is the short start with a bare hero. With forged gear, early normal
  // enemies can stand a common hit but a strong piece still has real impact.
  if(floor===1)hp=Math.max(hp,24);
  else if(floor<=20){
   const early=210+12*(floor-2);
   hp=Math.max(hp,early*(e.boss?1.52:e.elite?1.30:1));
  }
  if(!e.boss&&!e.elite)hp*=1+(Math.min(3,wave)-1)*(.06+.05*floor/300);
  e.hp=e.maxHP=Math.ceil(hp);
 }
 return c;
};
})();
