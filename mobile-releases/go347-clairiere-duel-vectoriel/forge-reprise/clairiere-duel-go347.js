/* Clairière: vector characters, render-only articulated melee. */
const DUEL347=new URLSearchParams(location.search).get("duel")==="atelier";
const rigs347=new WeakMap(), poses347=new WeakMap();
const mix347=(a,b,t)=>a+(b-a)*t;
const ease347=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
function fighterArt347(orc){
 const edge=orc?"#292b20":"#302724", shade=orc?"#475043":"#343a48", hi=orc?"#8da45e":"#a6b0bd", base=orc?"#657a47":"#697a8c", leather=orc?"#513b39":"#773f41", face=orc?"#a4b96c":"#efbd88";
 const p=(d,f)=>`<path d="${d}" fill="${f}"/>`;
 const g=(i,t)=>`<g data-joint="${i}">${t}</g>`;
 const legs=p("M43 69l11 1-3 15-3 10H35l3-8Zm14 0 10 1 4 16 6 6-1 4H61l-4-10Z",shade)+p("M40 89h10l-2 7H34l1-4Zm21 0h10l6 4-1 3H62Z","#393336")+p("M42 77l8 1-2 7-7 1Zm20 2h7l1 7-7-2Z",base);
 const cloak=p(orc?"M46 41 36 50 31 68l7 10 16-9 12-17Z":"M45 42 37 47 30 63 18 76l10 5 26-9 6-21Z",leather);
 const body=p("M41 50q8-11 20-9l10 11-2 19-9 5-18-5-3-10Z",shade)+p("M50 46q10-2 15 4l3 9-5 8-14-2-4-12Z",base)+p("M51 47 64 50 64 55 52 54 46 58 47 51Z",hi)+p("M43 66q11 6 24 2v5q-11 4-24-2Z","#4c352d")+p("M55 69h6v4h-6Z","#e0aa63");
 const scarf=p("M43 41q9 5 21 0l-2 7-9 3-10-4Z",leather);
 const head=orc?
 p("M42 35 33 23l14 3q5-9 18-7l10 9 10 0-5 10-14 3-3 8-15-1Z",face)+p("M45 29 44 20 53 13 61 15l3-5 7 11 4 8-9-3-11 2Z","#444437")+p("M67 31l9 1-2 4-7-1Z","#383322")+p("M66 41l1-7 5 6-2 4Z","#f1dfab")+p("M54 38l7 4 3 6-12-2-6-4Z",base):
 p("M42 29q3-14 17-11l14 7 2 11-5 11-14 2-12-9Z",face)+p("M41 36l-4-7 3-10 6-3 8-7 9 3 4-3 9 8-2 9-5-5-7 2-8-3-7 8v9Z","#50352e")+p("M44 21l8-6 10-1 5 3-12 2-6 5Z","#a66c43")+p("M68 29h5l-1 5-3 0Z","#40342c")+p("M61 42l9-3-4 7-8 0Z","#d29469");
 const weapon=orc?
 p("M-12 -2 39 -2 41 3-12 3Z","#77553c")+p("M27 -4 33-10 44-12 51-6 49 9 41 14 29 10Z","#585248")+p("M34-9 44-10 48-5 34-3Z","#99947b")+p("M32 2h15l-1 5-15 1Z","#ad915b"):
 p("M-9-2 8-2 8 3-9 3Z","#573f39")+p("M7-5 11-5 11 6 7 6Z","#dbad65")+p("M11-4 37-3 48 0 38 4 11 4Z","#dee6df")+p("M13 1 42 0 37 3 12 3Z","#869aa7");
 return `<svg class="duel347" viewBox="0 0 100 100" aria-hidden="true"><g stroke="${edge}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${g("cloak",cloak)}${legs}${g("body",body+scarf)}${g("head",head)}${g("weapon",weapon)}<path data-joint="arm" stroke="${edge}" stroke-width="11" fill="none"/><path data-joint="light" stroke="${hi}" stroke-width="7" fill="none"/><circle data-joint="hand" r="4.3" fill="${orc?face:"#c7a687"}"/></g></svg>`;
}
function applyDuel347(layer,c,target,range){
 if(!DUEL347)return;
 const clear=()=>layer.querySelectorAll("svg.duel347").forEach(svg=>svg.remove());
 if(!target||target.type.img!=="enemy_orc"){clear();return;}
 let fighters=[layer.querySelector('[data-fighter-go141="hero"][data-claire-rig345]'),layer.querySelector('[data-fighter-go141="enemy-'+target.id+'"][data-claire-rig345]')];
 if(fighters.some(n=>!n)){clear();return;}
 const dist=target.x-c.heroX, now=performance.now();
 const projectedGap=Math.abs(parseFloat(fighters[1].style.left)-parseFloat(fighters[0].style.left))||48;
 fighters.forEach((unit,i)=>{
  let record=rigs347.get(unit);
  if(!record){
   const temp=document.createElement("template");temp.innerHTML=fighterArt347(i===1);
   record={svg:temp.content.firstElementChild};record.j=Object.fromEntries([...record.svg.querySelectorAll("[data-joint]")].map(x=>[x.dataset.joint,x]));
   rigs347.set(unit,record);
  }
  if(record.svg.parentNode!==unit)unit.appendChild(record.svg);
  unit.dataset.duel347=i?"orc":"hero";
  const act=i?target.attacking:c.heroAttacking, hit=i?target.hitFlash:c.heroHit;
  let motion=poses347.get(unit)||{act:0,recovery:0,stamp:now};
  const dt=Math.max(0,now-motion.stamp);motion.stamp=now;
  if(act>0)motion.recovery=1;else motion.recovery*=Math.exp(-dt/70);
  motion.act=act;poses347.set(unit,motion);
  const a=act>0?Math.max(0,.2-visualTime281(act)):0;
  let arm=0,strike=0;
  if(act>0){
   if(a<.055){arm=ease347(a/.055);}
   else if(a<.12){const f=ease347((a-.055)/.065);arm=1-f;strike=f;}
   else strike=mix347(1,.27,ease347((a-.12)/.08));
  } else strike=.27*motion.recovery;
  const walk=act<=0&&dist>(i?40.1:range+2.1);
  const bob=walk?Math.sin(arenaT*.014)*1.3:0;
  const kick=hit>0?Math.pow(Math.min(1,visualTime281(hit)/.19),2):0;
  const lean=8*strike-3*arm-8*kick;
  const lift=-3*arm+2*strike+2*kick+bob;
  const torso=`translate(${lean.toFixed(2)} ${lift.toFixed(2)}) rotate(${(strike*7-arm*8-kick*10).toFixed(2)} 54 69)`;
  const j=record.j;
  j.body.setAttribute("transform",torso);
  j.cloak.setAttribute("transform",`translate(${(lean*.68).toFixed(2)} 0) rotate(${(-strike*11+kick*9).toFixed(2)} 45 45)`);
  j.head.setAttribute("transform",`translate(${(lean-3*kick).toFixed(2)} ${(lift-2*kick).toFixed(2)}) rotate(${(-5*kick+4*arm).toFixed(2)} 56 41)`);
  const size=Math.max(1,parseFloat(unit.style.width)*1.24);
  const reach=Math.min(45,Math.max(24,(projectedGap+27)/size*100-19));
  const shoulder=[53+lean,53+lift], elbow=[49+lean+(reach*.51)*strike-8*arm,65+lift-15*arm-7*strike];
  const hand=[64+lean+reach*.67*strike-23*arm,64+lift-33*arm-11*strike];
  const path=`M${shoulder.map(v=>v.toFixed(2)).join(" ")} L${elbow.map(v=>v.toFixed(2)).join(" ")} L${hand.map(v=>v.toFixed(2)).join(" ")}`;
  j.arm.setAttribute("d",path);j.light.setAttribute("d",path);
  j.hand.setAttribute("cx",hand[0]);j.hand.setAttribute("cy",hand[1]);
  j.weapon.setAttribute("transform",`translate(${hand[0]} ${hand[1]}) rotate(${-57-68*arm+61*strike})`);
  unit.dataset.duelPhase347=act>0?(a<.055?"windup":a<.12?"swing":"follow"):hit>0?"impact":"guard";
 });
}
