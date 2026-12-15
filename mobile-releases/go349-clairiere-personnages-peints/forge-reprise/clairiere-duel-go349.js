/* Clairière: vector characters, render-only articulated melee. */
const DUEL347=new URLSearchParams(location.search).get("duel")==="atelier";
const rigs347=new WeakMap(), poses347=new WeakMap();
const mix347=(a,b,t)=>a+(b-a)*t;
const ease347=t=>(t=Math.min(1,Math.max(0,t)),t*t*(3-2*t));
function fighterArt347(orc){
 const id=orc?"orc348":"hero348";
 const ink=orc?"#2d3427":"#332c30";
 const p=(d,f,stroke="none",w=1)=>`<path d="${d}" fill="${f}" stroke="${stroke}" stroke-width="${w}"/>`;
 const line=(d,c,w=1)=>p(d,"none",c,w);
 const g=(i,t)=>`<g data-joint="${i}">${t}</g>`;
 const c=(x,y,r,f)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
 const color=(key)=>`url(#${id}-${key})`;
 const light=orc?"#dce4a0":"#fff0c4";
 const gr=(name,colors)=>`<linearGradient id="${id}-${name}" x1="0%" y1="0%" x2="83%" y2="100%">${colors.map((val,i)=>`<stop offset="${i/(colors.length-1)*100}%" stop-color="${val}"/>`).join("")}</linearGradient>`;
 const defs=[
 gr("hide",orc?["#c1d17c","#87994c","#526739"]:["#ffe3af","#dfa474","#a56345"]),
 gr("metal",orc?["#b6b790","#77785c","#3b4838"]:["#fff0c5","#afc1be","#4e666d","#2b3d4b"]),
 gr("hideDark",orc?["#8b9b57","#63814c","#3c5236"]:["#465f67","#3a414c","#1e303c"]),
 gr("cloth",orc?["#b47852","#6d4836","#46342c"]:["#f59b69","#b34744","#542f3a"]),
 gr("leather",["#b88257","#724a38","#42302b"]),
 gr("hair",orc?["#8e8360","#4c4434","#292c24"]:["#d69a58","#7b4232","#432e2a"]),
 gr("weapon",orc?["#e9d491","#928764","#4d5a50"]:["#fff8d5","#ccd9c5","#6a8c94"])
 ].join("");
 const legs=orc?
 p("M44 69Q51 72 56 70L50 84 47 93 47 96H27q-3-3 1-5l11-6 2-11ZM59 70q9-2 14-1l4 15 9 7 0 5H64q-3 0-3-4l-3-12Z",color("hideDark"),ink,1.8)+
 p("M31 89l11-7 8 2-3 11H28l0-3Zm34-6 12 0 9 8v4H64l-1-4Z",color("leather"),ink,1.2)+line("M33 90l10-5m25 0 9 1","#d5a168",1.3)+line("M32 94h12m23 0h14","#382c26",1.4):
 p("M43 69l12 1-3 14-5 11H34l1-8 5-3Zm15 1 11-2 1 12 6 10-1 6H58l-2-9Z",color("hideDark"),ink,1.6)+
 p("M41 79l11 1-2 7-11 0Zm18 1 11-1 4 8-12 1Z",color("metal"),ink,1.1)+
 p("M38 87 49 90 47 96H34q-3-1-1-4Zm23 2 11-3 5 6-1 4H59l-1-3Z",color("leather"),ink,1.1)+line("M37 94l9-1m16 0 10-2","#daaa72",1.2);
 const cape=orc?
 p("M48 40q-8 3-13 9L29 69 36 77 52 65 67 49Z",color("cloth"),ink,1.4)+p("M40 49 33 67 36 71 43 57Z","#c38c5c"):
 p("M49 39q-10 0-14 8l-8 14-15 12 7 2 6-2-1 6q14 1 22-10l11-19Z",color("cloth"),ink,1.45)+
 p("M39 46 32 60 17 73 25 69 30 72 38 59 44 48Z","#fbb079")+line("M45 51q-5 11-16 21","#79333a",2);
 const body=orc?
 p("M38 49q5-10 16-11 14 0 24 11l1 14-8 9-27 4-10-11Z",color("hide"),ink,1.75)+
 p("M41 55q12-8 18-6l8 6q-5 13-21 17l-7-10Z",color("hideDark"))+
 p("M32 53q3-10 13-12l10 4-1 9-13 8Z",color("metal"),ink,1.25)+
 p("M42 67l25-6 9 5-6 9H44Z",color("leather"),ink,1.1)+p("M56 66l9-2 2 6-8 2Z","#e6bd77",ink,.9)+line("M37 52q5-7 10-7m-2 13 5-4",light,1.2)+
 c(39,53,1.4,"#e7d28f")+c(72,57,1.4,"#e7d28f"):
 p("M42 49q8-11 20-8l11 9-2 19-9 5-19-4-7-13Z",color("hideDark"),ink,1.55)+
 p("M48 47q10-6 19 2l2 8-7 10-13-2-6-10Z",color("metal"),ink,1.15)+
 p("M46 51q10-3 17 0l-9 13-6-2Z","#b6c4ac")+p("M57 53l5 4-4 5-5-4Z","#f8daa0","#777464",.7)+
 p("M38 50q3-7 12-6l6 6-6 8-12 0Z",color("metal"),ink,1.1)+
 p("M41 66q10 5 28 1v6q-12 4-26-1Z",color("leather"),ink,1.1)+p("M53 69h8v5h-8Z","#ddb577",ink,.8)+
 p("M44 37q8 6 19 3l2 6-5 4-12-2-5-4Z",color("cloth"),ink,1.15)+line("M46 42q9 5 14 2m-20 8 8-4",light,1.15);
 const head=orc?
 p("M43 36 31 25l13 0q1-12 16-12 8 0 15 11l9 4-2 8-10 2-3 8-11 4-11-4Z",color("hide"),ink,1.65)+
 p("M35 28l9 3 2 5-6-3Z","#647a46")+p("M49 23q-2-9 5-14 6 5 6 1 3-6 6-6l10 15-2 7-7-6-7 1-8 5Z",color("hair"),ink,1.35)+
 line("M58 14l-2 5m10-7 5 7m-20 8-4 2",light,1.05)+
 p("M64 28q5-4 12 0l-2 4-7 1Z","#435833")+p("M69 29l6-1-2 4-4 0Z","#ffe49a")+
 p("M69 37l13-3-2 6-9 1Z",color("hideDark"))+p("M61 40q8 1 16-1l-2 6-11 2Z","#556641")+p("M68 43l1-9 5 7-2 4Z","#fff1c8",ink,.9)+
 line("M48 34q5-2 8 1m5 3 2 1","#5a5839",1.2):
 p("M42 26q6-13 20-10l11 7 1 9 5 3-5 5-5 7-11 2-12-8Z",color("hide"),ink,1.55)+
 p("M42 34l-6-5 2-10 5-5 6-1 6-7 7 4 6-2 7 6 3 9-7-3-7 3-9-3-5 5-1 9Z",color("hair"),ink,1.45)+
 p("M42 22l6-5 8-2 6-4 5 3-8 5-8 0-4 6Z","#e4a361")+
 line("M41 22l5-4m9-4 6-3",light,1.05)+p("M65 27q2-3 8-2l-1 6-4 1Z","#fff3d3")+c(70,28.5,1.65,"#514035")+
 line("M65 25l7-1m-4 15 4-1","#674537",1.05)+p("M58 42q4 1 10-2l-2 5-7 1Z","#b6795c")+
 p("M48 33q4-3 6 1l-2 6-5-3Z","#dfab7e",ink,.7);
 const weapon=orc?
 p("M-12-2 39-2 41 3-12 3Z",color("leather"),ink,1.4)+
 p("M27-3l7-10 11-2 10 7-2 12-9 10-13-4Z",color("weapon"),ink,1.65)+
 p("M35-11l10-2 8 5-8 3-15 1Z","#b8b088")+line("M36-11l8-1 6 4m-13 4-2 6 5 5","#ede0b0",1.3)+
 p("M27-5l6-4 3 17-5 4Z","#79594b",ink,.85):
 p("M-12-3H9v6H-12Z",color("leather"),ink,1.2)+line("M-10-2l4 4m1-4 4 4m1-4 4 4","#e7ae6e",.85)+
 p("M5-5q4-1 6-5l2 5v10l-2 6q-2-4-6-6Z","#e8b777",ink,1.1)+
 p("M12-4 39-3 51 0 40 4 12 4Z",color("weapon"),ink,1.15)+line("M15-2l25 0 7 2","#fff9d8",.95)+line("M17 1h24","#769393",.75);
 const armShade=orc?"#557348":"#52656d", armLight=orc?"#a5be70":"#bdc9b0", mitt=orc?"#b6c77e":"#d6b283";
 return `<svg class="duel347" viewBox="0 0 100 100" aria-hidden="true"><defs>${defs}</defs><g stroke-linecap="round" stroke-linejoin="round">${g("cloak",cape)}${legs}${g("body",body)}${g("head",head)}${g("weapon",weapon)}<path data-joint="arm" stroke="${ink}" stroke-width="${orc?13:10.4}" fill="none"/><path data-joint="light" stroke="${armShade}" stroke-width="${orc?10.3:8}" fill="none"/><path data-joint="seam" stroke="${armLight}" stroke-width="${orc?3.5:2.8}" fill="none"/><g data-joint="hand"><path d="M-5-2q2-4 6-3l4 2v5l-4 3-5-2Z" fill="${mitt}" stroke="${ink}" stroke-width="1.2"/><path d="M-2-3l3 0 2 1" fill="none" stroke="${light}" stroke-width="1"/></g></g></svg>`;
}
function applyDuel347(layer,c,target,range){
 if(!DUEL347)return;
 const clear=()=>layer.querySelectorAll(".duel347").forEach(node=>node.remove());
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
  j.hand.setAttribute("transform",`translate(${hand[0]} ${hand[1]}) rotate(${-24-36*arm+24*strike})`);
  j.seam.setAttribute("d",`M${shoulder[0]} ${shoulder[1]-1.7} Q${elbow[0]} ${elbow[1]-1.5} ${hand[0]-1.6} ${hand[1]-1.9}`);
  const point=renderPaint349(unit,record.svg,i,arm,strike,kick,bob);
  const wx=point?.x??hand[0],wy=point?.y??hand[1];
  j.weapon.setAttribute("transform",`translate(${wx} ${wy}) rotate(${(i?-102:-88)-46*arm+(i?104:92)*strike}) scale(${point?.x? .63 : 1})`);
  unit.dataset.duelPhase347=act>0?(a<.055?"windup":a<.12?"swing":"follow"):hit>0?"impact":"guard";
 });
}
