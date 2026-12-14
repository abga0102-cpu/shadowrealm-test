/* =========================================================================
   ARENA RENDERER — port of src/ui/CombatArena.tsx
   Absolutely-positioned DOM sprites, driven by requestAnimationFrame with
   the same 0.22 lerp smoothing and layered-sine idle animation as the app.
   ========================================================================= */
const RANGED_IDS = ["arc", "arbalete", "baton"];

/* V417 visual rollback: keep the experimental equipment renderer isolated
   after live-device validation showed incorrect scale/alignment. QA can opt in
   with ?equipV410=1 while the renderer is rebuilt against the live hero. */
const HERO_EQUIP_V410_ENABLED = (() => {
  try {
    return typeof location !== "undefined" &&
      new URLSearchParams(location.search).get("equipV410") === "1" && false; // GO230: incompatible experimental layers suspended
  } catch (_) {
    return false;
  }
})();
if (typeof window !== "undefined") window.__srEquipV410Enabled = HERO_EQUIP_V410_ENABLED;

/* ---- Dynamic Hero Equipment Layer Manager ---- */
/* V409: the V2 PNGs are cropped 192px-wide atlas slices, not 192x192
   full-canvas sprites. Keep their native aspect ratio and place each slice
   on an explicit 192x192 hero coordinate system. */
const EQUIP_CANVAS = 192;
/* V415 calibration: atlas rows are 192px wide, but their visible art was
   authored for a much larger reference body than the 64px live hero.  Treat
   every row as a local sprite and calibrate it around the live body's centre,
   rather than stretching the whole 192px strip over the hero. */
const EQUIP_PARTS_CONFIG = [
  { part: "armure_torse_arriere", slot: "armure",   plane: "back",  x: 37, y: 57,  w: 118, h: 39 },
  { part: "ceinture_arriere",     slot: "ceinture", plane: "back",  x: 45, y: 91,  w: 102, h: 34 },
  { part: "bottes_jambieres",     slot: "bottes",   plane: "legs",  x: 45, y: 108, w: 102, h: 38 },
  { part: "bottes",               slot: "bottes",   plane: "legs",  x: 45, y: 137, w: 102, h: 34 },
  { part: "ceinture_avant",       slot: "ceinture", plane: "front", x: 45, y: 90,  w: 102, h: 30 },
  { part: "armure_torse_avant",   slot: "armure",   plane: "front", x: 37, y: 55,  w: 118, h: 49 },
  { part: "armure_epaules",       slot: "armure",   plane: "front", x: 30, y: 49,  w: 132, h: 44 },
  { part: "casque",               slot: "casque",   plane: "front", x: 52, y: 15,  w: 88,  h: 38 },
  { part: "collier",              slot: "collier",  plane: "front", x: 57, y: 49,  w: 78,  h: 30 },
  { part: "gants",                slot: "gants",    plane: "front", x: 27, y: 76,  w: 138, h: 42 },
  { part: "anneau",               slot: "anneau",   plane: "front", x: 126,y: 82,  w: 28,  h: 18 }
];

function normRarityKey(rarity) {
  if (!rarity) return null;
  const s = String(rarity).trim().toLowerCase();
  if (s === "peu_commun" || s === "peu commun" || s === "peu-commun") return "peu_commun";
  if (s === "epique" || s === "épique") return "epique";
  if (s === "heroique" || s === "héroïque") return "heroique";
  if (s === "legendaire" || s === "légendaire") return "legendaire";
  return s;
}

const PRELOADED_EQUIP_URLS = new Set();
let cachedEquipSig = "";
let cachedEquipBody = "";

function equipPct(n) {
  return ((Number(n) || 0) * 100 / EQUIP_CANVAS).toFixed(4) + "%";
}

function getEquipSig(equipped) {
  if (!equipped || typeof equipped !== "object") return "";
  let s = "";
  for (let i = 0; i < EQUIP_PARTS_CONFIG.length; i++) {
    const cfg = EQUIP_PARTS_CONFIG[i];
    const item = equipped[cfg.slot];
    if (item && item.rarity) s += cfg.part + ":" + normRarityKey(item.rarity) + ";";
  }
  return s;
}

function placedEquipImgHTML(cfg, src, extraClass) {
  const scale = Number(cfg.scale || 1);
  return '<img class="srEquipLayer ' + (extraClass || "") + '" data-equip-part="' + cfg.part +
    '" data-anchor-x="' + cfg.x + '" data-anchor-y="' + cfg.y + '" src="' + src +
    '" style="position:absolute;left:' + equipPct(cfg.x) + ';top:' + equipPct(cfg.y) +
    ';width:' + equipPct(cfg.w) + ';height:' + equipPct(cfg.h) +
    ';pointer-events:none;transform:scale(' + scale + ');transform-origin:50% 50%">';
}

function legEquipLayerHTML(cfg, src) {
  const art = placedEquipImgHTML(cfg, src, "srEquipLegArt");
  return '<div class="srEquipLegLayer" data-equip-part="' + cfg.part +
    '" style="position:absolute;inset:0;pointer-events:none">' +
    '<div class="srEquipLegIdle">' + art + '</div>' +
    '<div class="srEquipLegHalf srEquipLegLeft" style="display:none">' + art + '</div>' +
    '<div class="srEquipLegHalf srEquipLegRight" style="display:none">' + art + '</div>' +
    '</div>';
}

function getEquipBodyHTML(equipped) {
  const sig = getEquipSig(equipped);
  if (sig === cachedEquipSig) return cachedEquipBody;
  let back = "", front = "", legs = "";
  for (let i = 0; i < EQUIP_PARTS_CONFIG.length; i++) {
    const cfg = EQUIP_PARTS_CONFIG[i];
    const item = equipped && equipped[cfg.slot];
    if (!item || !item.rarity) continue;
    const rKey = normRarityKey(item.rarity);
    if (!rKey) continue;
    const src = "art/equipment/" + rKey + "/" + cfg.part + ".png";
    if (!PRELOADED_EQUIP_URLS.has(src)) {
      PRELOADED_EQUIP_URLS.add(src);
      preloadImg(src);
    }
    if (cfg.plane === "legs") legs += legEquipLayerHTML(cfg, src);
    else if (cfg.plane === "back") back += placedEquipImgHTML(cfg, src, "");
    else front += placedEquipImgHTML(cfg, src, "");
  }
  cachedEquipSig = sig;
  cachedEquipBody = JSON.stringify({ back, front, legs });
  return cachedEquipBody;
}

// Coordinates share the hero sheet's 358:348 frame. Each attack has its own
// shoulder, glove and boot anchors. Keep the artwork behind the foreground arm.
const outfitPoses238 = [
 // brow, shoulder, chest, belt, near/far glove, near/far boot, pendant
 [[125,28,-9],[98,73,-12],[117,85,5],[120,101,5],[90,115,12],[148,116,-16],[81,171,10],[141,166,-14],[129,78]],
 [[147,28,8],[110,87,35],[118,98,19],[113,114,14],[157,113,-65],[84,101,10],[40,174,24],[165,173,-20],[140,88]],
 [[145,27,6],[110,84,38],[119,96,12],[117,112,12],[90,47,12],[100,60,-45],[49,173,25],[163,174,-20],[139,85]],
 [[156,28,12],[104,82,28],[116,100,21],[108,114,15],[138,109,-50],[172,136,-45],[44,175,25],[152,172,-14],[142,91]],
 [[140,28,4],[101,85,18],[105,100,12],[99,114,10],[137,101,-61],[178,90,-70],[28,174,22],[153,175,-14],[124,90]]
];
let outfitKey238='', outfitFrames238=[];
function outfit238(items,frame=0){
 const slots=['casque','armure','ceinture','gants','bottes','collier','anneau'];
 const colors=slots.map(slot=>RARITY[items?.[slot]?.rarity]?.c);
 const key=colors.join('|');
 if(key!==outfitKey238){outfitFrames238=[];outfitKey238=key;}
 if(outfitFrames238[frame]!==undefined)return outfitFrames238[frame];
 const anchors=outfitPoses238[frame];
 function plate(slot,i,path,trim,flip=false){
  if(!colors[slot])return '';
  const [x,y,a=0]=anchors[i];
  return '<g data-worn="'+slots[slot]+'" transform="translate('+x+' '+y+') rotate('+a+') scale('+(flip?-1:1)+' 1)" fill="'+colors[slot]+'">'+
   '<path d="'+path+'" stroke="#1b111b" stroke-width="1.6"/>'+
   (slot===0||slot===1?'<path d="M0 -6 5 0 0 7 -5 0Z" fill="#67ffe2" stroke="#38251a" stroke-width="1.5"/>':'')+
   '<path d="'+trim+'" fill="none" stroke="#ffe59e" stroke-width="1.25"/>'+
   '<path d="'+path+'" fill="url(#metal238-'+frame+')" pointer-events="none"/></g>';
 }
 const boots=i=>plate(4,i,'M-8 -17 Q0 -21 8 -17 L6 -5 11 2 9 5 -10 5 -8 -4Z','M-7 -14 0 -11 7 -14 M-8 0 Q0 -4 9 0',i===6);
 const cuff=i=>plate(3,i,'M-7 -10 7 -10 6 -2 4 3 -5 3 -7 -2Z','M-6 -7 0 -4 6 -7');
 const layers='<g class="bootNear282">'+boots(6)+'</g><g class="bootFar282">'+boots(7)+'</g>'+
  plate(1,2,'M-16 -9 -6 -6 1 -2 9 -7 16 -9 14 2 11 11 1 17 -12 11 -15 2Z','M-14 -4 1 4 14 -4 M-12 3 1 12 12 3 M1 0V15')+
  plate(2,3,'M-15 -4 14 -4 15 3 -15 3Z','M-5 -3 4 -3 4 2 -5 2Z')+
  plate(5,8,'M0 -5 5 0 0 7 -5 0Z','M-2 0 0 -2 2 0')+
  plate(1,1,'M-18 7 Q-17 -10 -4 -13 L8 -10 15 -2 11 8 1 5 -9 8 -16 13Z','M-16 5 Q-8 -8 3 -6 L13 1 M-12 7 -4 1 7 2')+
  plate(0,0,'M-27 -15 -15 -6 -11 -13 -5 -5 0 -17 6 -5 12 -13 15 -6 26 -15 19 1 7 4 0 12 -7 4 -20 1Z','M-19 -5 -4 0 0 5 5 0 17 -4')+
  cuff(5)+cuff(4)+plate(6,4,'M-4 3 -1 2 1 5 -3 7Z','M-3 4 0 4');
 return outfitFrames238[frame]=layers?'<svg class="outfit238" aria-hidden="true" viewBox="0 0 200 194.413" preserveAspectRatio="xMidYMax meet"><defs><linearGradient id="metal238-'+frame+'" x2="0.15" y2="1"><stop stop-color="#fff" stop-opacity=".48"/><stop offset=".37" stop-opacity="0"/><stop offset="1" stop-color="#120c27" stop-opacity=".68"/></linearGradient></defs>'+layers+'</svg>':'';
}
function heroPortraitGO207(equipped){
 return '<div class="srHeroPortraitGO230" role="img" aria-label="Héros équipé"><img src="'+ASSETS.hero+'" alt="">'+outfit238(equipped)+'</div>';
}
/* GO202: reuse decoded equipment planes until their actual markup changes.
   Pose transforms remain per-frame; loadout art and its layering remain unchanged. */
function makeEquipmentPlaneReaderGO202(parse=JSON.parse){
  let previous=null,body=null;
  return raw=>{
    if(!raw){previous=null;body=null;return null;}
    if(raw!==previous){const decoded=parse(raw);previous=raw;body=decoded;}
    return body;
  };
}
const readEquipmentPlanesGO202=makeEquipmentPlaneReaderGO202();
function heroEquipmentLayersHTML(equipped, tilt, sc) {
  if (!HERO_EQUIP_V410_ENABLED) return "";
  const raw = getEquipBodyHTML(equipped);
  const body = readEquipmentPlanesGO202(raw);
  if (!body) return "";
  if (!body.back && !body.front && !body.legs) return "";
  const tf = "rotate(" + tilt + "deg) scale(" + sc + ")";
  /* Legs render before the front torso plane at the same stack level so
     belts/torso pieces naturally cover the upper edge of the greaves. */
  return (body.back ? '<div class="srEquipPoseWrap srEquipBackWrap" style="position:absolute;inset:0;z-index:1;pointer-events:none;transform-origin:50% 92%;transform:' + tf + '">' + body.back + '</div>' : '') +
    (body.legs ? '<div class="srEquipLegWrap" style="position:absolute;inset:0;z-index:5;pointer-events:none;transform-origin:50% 92%;transform:' + tf + '">' + body.legs + '</div>' : '') +
    (body.front ? '<div class="srEquipPoseWrap srEquipFrontWrap" style="position:absolute;inset:0;z-index:5;pointer-events:none;transform-origin:50% 92%;transform:' + tf + '">' + body.front + '</div>' : '');
}
/* width-to-height of each sprite, so none of them stretch */
const WEAPON_ASPECT = { epee: 0.543, hache: 0.359, masse: 0.258, dague: 0.301, arc: 0.219, arbalete: 0.664, baton: 0.93 };
const WEAPON_SILVER = "#d6dae4";
/* Fighters are deliberately smaller in the same arena: this increases the
   perceived meeting distance and leaves more room to read projectiles/VFX. */
const ARENA_H = 286, CHAR = 64;   // sprite unit; scaled to the arena at draw time

const P = { hero: HERO_START, en: {} };   // smoothed positions
let arenaEl = null, arenaNodes = null, arenaT = 0;
let arenaCombatRef = null; // ARENA_STABILITY_V36
let lastTrack = "", lastSub = "", lastDecor = "";         // header caches, so rAF skips DOM writes
let floorFlash = null;                    // brief "ÉTAGE N" beat between floors

/* ---- scenery ---------------------------------------------------------------
   Props are picked to suit the biome and laid out one per horizontal third so
   they never stack. The layout is seeded off the floor, so it is stable for as
   long as you are on that floor and only changes when the scene does. */
const DECOR_BY_ENV = {
  env_forest:    ["stump", "bush", "rock_moss", "boulder", "dead_tree"],
  env_ruins:     ["column", "wall", "rock_moss", "brazier", "boulder"],
  env_ice:       ["crystal", "boulder", "rock_moss", "dead_tree"],
  env_demon:     ["bones", "brazier", "dead_tree", "boulder"],
  env_dragon:    ["bones", "dead_tree", "boulder", "rock_moss"],
  env_celestial: ["crystal", "column", "wall", "boulder"],
};
function decorHTML(bgKey, seed) {
  const list = (DECOR_BY_ENV[bgKey] || DECOR_BY_ENV.env_forest).slice();
  let st = Math.abs(seed * 2654435761) % 233280 + 7;
  const rnd = () => (st = (st * 9301 + 49297) % 233280) / 233280;
  // draw without replacement: picking independently collides far too often
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    const t = list[i]; list[i] = list[j]; list[j] = t;
  }
  let h = "";
  for (let i = 0; i < 3; i++) {
    const x = 10 + i * 33 + rnd() * 16;          // % across, one per third
    const ht = 13 + rnd() * 13;                  // % of arena height
    const flip = rnd() < 0.5 ? " scaleX(-1)" : "";
    h += '<img src="' + ASSETS["prop_" + list[i]] + '" style="position:absolute;left:' + x.toFixed(1) +
      "%;bottom:" + (18.5 + rnd() * 3).toFixed(1) + "%;height:" + ht.toFixed(1) +
      "%;transform:translateX(-50%)" + flip + '">';
  }
  return h;
}

// The clearing is a single seeded drawing. Its horizon and projected floor
// share the measured fight line, including on short phones and after resize.
function clearing300(node,w,h,foot){
 const key=[w,h,Math.round(foot)].join('/');
 if(node.dataset.geometry===key)return;
 const d=Math.min(2,window.devicePixelRatio||1.5);
 node.width=w*d;node.height=h*d;
 const g=node.getContext('2d'),W=400,H=h*400/w,Y=foot*400/w;
 g.scale(node.width/W,node.height/H);
 let seed=501;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 const grad=(a,b,colors)=>{
   const p=g.createLinearGradient(0,a,0,b);
   colors.forEach((v,i)=>p.addColorStop(i/(colors.length-1),v));return p;
 };
 const shape=(c,pts)=>{
   g.fillStyle=c;g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fill();
 };
 const oval=(c,x,y,a,b,r=0)=>{
   g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,Math.PI*2);g.fill();
 };
 const stroke=(c,b,...p)=>{
   g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(...p[0]);for(const pt of p.slice(1))g.lineTo(...pt);g.stroke();
 };
 const horizon=Y*.66,sun=218,sy=horizon*.64;
 const sky=g.createRadialGradient(sun,sy,8,sun,sy,245);
 ['#fff3c1','#ffc46a','#bc7360','#22607a','#0d2f47'].forEach((v,i)=>sky.addColorStop(i/4,v));
 g.fillStyle=sky;g.fillRect(0,0,W,H);
 // Ridge lines in progressively denser mist.
 for(let l=0;l<3;l++){
   const y=horizon-32+17*l;
   const c=['#e6a766','#b16951','#754454'][l];
   for(let x=-15;x<425;x+=6+rnd()*7){
     const height=(.22+Math.abs(x-sun)/200)*(35+65*rnd());
     for(let k=0;k<4;k++){
       const a=y-height+k*height*.19,b=5+3*k;
       shape(c,[[x,a],[x-b,a+height*.48],[x+2,a+height*.4],[x+b,a+height*.47]]);
     }
   }
   g.fillStyle=grad(y-60,y+5,['#d5ffc400','#ffdc969e']);g.fillRect(0,y-60,W,68);
 }
 // The old gate and the staircase share a vanishing point.
 const vx=205,gate=horizon-6,rad=Math.min(44,Y*.135);
 for(let j=0;j<2;j++){
   const x=vx+(j?1:-1)*rad;
   for(let k=0;k<5;k++){
     g.fillStyle=k%2?'#467671':'#4e8378';g.fillRect(x-9,gate-9*k-9,18,8.5);
     g.fillStyle='#98b779';g.fillRect(x+(j?-9:6),gate-9*k-9,3,8.5);
   }
 }
 for(let i=0;i<15;i++){
   const a=Math.PI+i*Math.PI/15,b=a+Math.PI/15-.017;
   const at=(t,r)=>[vx+Math.cos(t)*r,gate-45+Math.sin(t)*r];
   shape(i%2?'#507e70':'#416965',[at(a,rad-9),at(a,rad+10),at(b,rad+10),at(b,rad-9)]);
   stroke('#c1dc84',2,at(a,rad+10),at(b,rad+10));
   if(i%2)oval('#b4fff3',...at((a+b)/2,rad),1.5,2);
 }
 const opening=g.createRadialGradient(vx,gate-25,2,vx,gate-25,rad);
 opening.addColorStop(0,'#ffffdf');opening.addColorStop(.55,'#ceffaeac');opening.addColorStop(1,'#b5ffe800');
 g.fillStyle=opening;g.fillRect(vx-rad,gate-25-rad,2*rad,2*rad);
 const z=Y-horizon;
 g.fillStyle=grad(gate,H,['#98c47d','#497c51','#336451','#143b3c']);g.fillRect(0,gate,W,H-gate);
 for(let j=0;j<6;j++){
   const a=gate+j*z*.05,b=28+j*5;
   g.fillStyle='#406654';g.fillRect(vx-b,a,2*b,z*.055);
   g.fillStyle='#bdd689';g.fillRect(vx-b,a,2*b,z*.022);
 }
 // Project rows of stone paving. Depth and surface detail grow toward camera.
 const floor=horizon+z*.24;
 g.fillStyle=grad(floor,H,['#9dab69','#c6bd83','#817955','#334b40']);
 shape(g.fillStyle,[[vx-55,floor],[vx+55,floor],[640,H],[-240,H]]);
 const project=(x,v)=>[vx+x*v,horizon+z*v];
 for(let v=.24,row=0;v<(H-horizon)/z;row++){
   const next=v*1.24;
   for(let col=-6;col<=6;col++){
     const x=col*74+(row%2)*37;
     const a=project(x,v),b=project(x+72,v);
     shape(['#5e60442b','#ffdc932d','#3154442d'][Math.floor(rnd()*3)],[a,b,project(x+72,next-.009),project(x,next-.009)]);
     stroke('#ffeda352',v,a,b);
   }
   v=next;
 }
 for(let i=0;i<1300;i++){
   const x=rnd()*400,y=floor+rnd()*(H-floor),v=(y-horizon)/z;
   oval(i%3?'#143f3924':'#fff79d4a',x,y,(.4+rnd()*3)*v,.35*v);
 }
 for(const r of [131,136,157]){g.beginPath();g.ellipse(vx,Y,r,r*.235,0,0,Math.PI*2);g.strokeStyle='#ffed9d8c';g.lineWidth=r===136?2:1;g.stroke()}
 for(let i=0;i<24;i++){
   const a=i*Math.PI/12,x=vx+146*Math.cos(a),y=Y+34*Math.sin(a);
   shape('#fff2ab9e',[[x-5,y],[x,y-2],[x+5,y],[x,y+2]]);
 }
 // Buttress roots and dense leaf clusters frame the playable strip.
 for(const side of [0,1]){
   g.save();if(side){g.translate(400,0);g.scale(-1,1)}
   for(let j=0;j<7;j++){
     const x=137-j*23+rnd()*14,y=horizon+j*4+rnd()*20,a=5+j*3;
     const bark=['#528776','#3e7268','#305e5a','#254e4b','#14383b','#122c33','#102832'][j];
     shape(bark,[[x-a*1.6,-2],[x+a*1.8,-2],[x+a,y*.52],[x+a*.8,y-28],[x+a*3,y],[x-a*3,y+8],[x-a*.8,y-23]]);
     shape('#a8cc793e',[[x+a*1.8,-2],[x+a,y*.52],[x+a*.8,y-28],[x+a*3,y],[x+a*.4,y-15],[x+a*.6,y*.48]]);
     for(let k=0;k<13;k++){
       const b=x+(rnd()-.5)*a*1.65;
       stroke('#102b363d',rnd()*1.7,[b,0],[b*.97,y*.45],[b+rnd()*8,y-10]);
     }
     // Moss and vines break up the tree line.
     for(let k=0;k<48;k++){
       const t=rnd()*Math.PI*2;
       oval(k%3?'#1e4944':'#557542',x+a*1.9*Math.cos(t),y+9*Math.sin(t),rnd()*12,3+rnd()*8);
     }
     for(let k=0;k<5;k++){
       const u=x+rnd()*44,v=y*(.27+rnd()*.51);
       stroke(bark,1,[u,0],[u-3,v*.58],[u,v]);
       for(let r=0;r<6;r++)oval('#527b484d',u+r%2*4-2,v-r*8,2,5,r%2?.6:-.6);
     }
     for(let k=0;k<120;k++){
       const t=rnd()*6.28,r=rnd()*51;
       oval(k%3?bark:'#92b95252',x+r*Math.cos(t),y*.23+r*Math.sin(t),3+rnd()*9,2+rnd()*4,t);
     }
   }
   for(let k=0;k<760;k++){
     const x=rnd()*175,y=horizon+z*.39-(175-x)*.18*rnd()-rnd()*22;
     oval(['#1d5247','#38673b','#699547','#a9be4e'][Math.floor(rnd()*4)],x,y,1+rnd()*6,1+rnd()*2,-rnd());
   }
   for(let j=0;j<24;j++){
     const x=rnd()*145,y=horizon+z*.35-rnd()*14;
     for(let i=0;i<7;i++){
       const dx=rnd()*19-8;
       shape(i%2?'#42763b':'#9cbb4b',[[x,y],[x+dx,y-6-rnd()*20],[x+4,y]]);
     }
   }
   g.restore();
 }
 const beam=grad(sy,H,['#fff8a41c','#fff8a400']);
 for(let i=0;i<9;i++){
   const x=195+rnd()*77;
   shape(beam,[[x,sy-54],[x+2+rnd()*9,sy-54],[x-85,H],[x-135,H]]);
 }
 for(let i=0;i<900;i++){
   const x=rnd()*400,y=H-rnd()*Math.max(3,Math.pow(Math.abs(200-x)/200,3)*(H-Y)*.83);
   const c=['#0c3534','#1d5442','#427742','#86a745'][i%4];
   oval(c,x,y,4+rnd()*12,1+rnd()*3,x<200?-rnd():rnd());
   if(i%23===0)oval('#ffe97b',x,y-3,2,1.8);
 }
 node.dataset.geometry=key;
}

function arenaHTML() {
  return '' +
    '<div id="arenaBg"></div><canvas id="clearing300" aria-hidden="true"></canvas>' +
    '<div id="arenaShade"></div>' +
    '<div id="aDecor"></div>' +
    '<div class="floorTag"><div class="floorTxt" id="aLabel"></div>' +
      '<div class="fTrack" id="aTrack"></div><div class="row gap6" id="aSub"></div></div>' +
    '<div id="quietTeam283" aria-hidden="true"></div>' +
    '<div id="aLayer"></div>' +
    '<div id="banner" class="hide"></div>';
}

/* GO181: reset visual positions when combat changes, including in an arena that stays mounted. */
function syncArenaCombatGO181(previous,next,positions,heroStart){
  if(previous===next)return previous;
  positions.hero=next?next.heroX:heroStart;
  positions.en={};
  return next;
}
function mountArena(el) {
  arenaEl = el;
  el.innerHTML = arenaHTML();
  arenaNodes = {
    forest: el.querySelector("#clearing300"),
    bg: el.querySelector("#arenaBg"),
    decor: el.querySelector("#aDecor"),
    label: el.querySelector("#aLabel"),
    track: el.querySelector("#aTrack"),
    sub: el.querySelector("#aSub"),
    pets: el.querySelector("#quietTeam283"),
    layer: el.querySelector("#aLayer"),
    banner: el.querySelector("#banner"),
  };
  // ARENA_STABILITY_V36: a UI re-render must not reset fighter smoothing mid-combat.
  // Reset positions only when the actual combat instance changes. This removes
  // the occasional visible jump caused by remounting the arena for unrelated UI updates.
  arenaCombatRef=syncArenaCombatGO181(arenaCombatRef,combat,P,HERO_START);
  lastTrack = lastSub = lastDecor = "";   // fresh nodes, so force the next write
  arenaNodes.bg.style.backgroundImage = 'url("' + bgFor(combat && combat.bg) + '")';
}

/* thousands-separated integer, French thin space (sheet shows "ÉTAGE 4 281") */
function fmtInt(n) {
  return String(Math.floor(n)).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
}
const MINI_SKULL = '<svg viewBox="0 0 24 24" aria-hidden="true">' +
  '<path d="M12 3c4.4 0 7.4 3 7.4 7 0 2.4-1 4-2.2 5v2c0 1.2-1 2-2.2 2H9c-1.2 0-2.2-.8-2.2-2v-2C5.6 14 4.6 12.4 4.6 10c0-4 3-7 7.4-7Z" fill="#FFF0F0"/>' +
  '<ellipse cx="9.1" cy="10.4" rx="2" ry="2.3" fill="#7A1216"/><ellipse cx="14.9" cy="10.4" rx="2" ry="2.3" fill="#7A1216"/>' +
  '<path d="M11.2 13.8h1.6l-.8 2.2Z" fill="#7A1216"/></svg>';
/* the 10-floor block leading to a boss, as a node track */
function floorTrack(floor) {
  const base = Math.floor((floor - 1) / RULES.BOSS_EVERY) * RULES.BOSS_EVERY + 1;
  let h = "";
  for (let i = 0; i < RULES.BOSS_EVERY; i++) {
    const f = base + i;
    if (i) h += '<i class="' + (f <= floor ? "on" : "") + '"></i>';
    let cls = "sdot";
    if (isBoss(f)) cls += " boss"; else if (isElite(f)) cls += " elite";
    if (f < floor) cls += " on";
    if (f === floor) cls += " cur";
    h += '<span class="' + cls + '">' + (isBoss(f) ? MINI_SKULL : "") + "</span>";
  }
  return h;
}

/* V480 · Mega-Boss has its own progression track. Every Mega stage is a Boss;
   never reuse the Campaign track because its odd 5-floor markers are Elites. */
function megaBossTrack(floor) {
  const level = megaLevelForFloor(floor);
  const block = 10;
  const base = Math.floor((level - 1) / block) * block + 1;
  let h = "";
  for (let i = 0; i < block; i++) {
    const lv = base + i;
    if (i) h += '<i class="' + (lv <= level ? "on" : "") + '"></i>';
    let cls = "sdot boss";
    if (lv < level) cls += " on";
    if (lv === level) cls += " cur";
    h += '<span class="' + cls + '">' + MINI_SKULL + "</span>";
  }
  return h;
}


/* ---- weapon visual (port of WeaponVisual) ---- */
/* The weapon hangs off the hero's hand, and the hand moves with the pose. Each
   frame carries the hand position (as a fraction of the sprite box) and the
   angle the arm holds it at; the weapon's grip is planted on that point, so it
   stays attached instead of floating beside him.

   Anchors were read off the sprites directly -- see the decile grid used to
   place them. The idle entry doubles as the rest pose between swings. */
const HERO_HAND = [
  { x: 0.61, y: 0.62, rot: 24 },   // idle — hand at his side
  { x: 0.85, y: 0.58, rot: 12 },   // attack1 — arm out and down
  { x: 0.56, y: 0.34, rot: -55 },  // attack2 — wound up across the chest
  { x: 0.82, y: 0.62, rot: 28 },   // attack3 — coming down
  { x: 0.88, y: 0.43, rot: -6 },   // attack4 — fully extended
];
function heroHand(attacking) {
  if (!(attacking > 0)) return HERO_HAND[0];
  const p = Math.min(0.999, Math.max(0, 1 - attacking / ATTACK_WINDOW));
  // Exactly the frame the sprite is showing. Interpolating between anchors was
  // worse: the weapon drifted off the hand mid-frame and snapped back, because
  // the sprite itself steps between poses rather than tweening. Stepping with
  // it keeps the grip planted for every rendered frame.
  const f = attackFrames("hero");
  const n = f.length || HERO_HAND.length - 1;
  return HERO_HAND[1 + Math.min(n - 1, Math.floor(p * n))] || HERO_HAND[0];
}
/* GO144: size the original premium axe artwork to its painted bounds and
   attach the lower grip to the hand, not the centre of its transparent canvas.
   Keep the old image until the premium asset is available. Visual only. */
const AXE_GRIP_GO144=Object.freeze({
 COMMUN:[83,328,340],PEU_COMMUN:[78,328,340],RARE:[93,328,340],
 EPIQUE:[106,328,340],HEROIQUE:[104,328,340],MYTHIQUE:[110,324,330.88],
 ARTEFACT:[118,319,318.54],LEGENDAIRE:[114,322,324.58],
 IMMORTEL:[125,312,300.28],DIVIN:[128,316,310.46]
});
function combatWeaponVisualGO144(s,weapon,size){
 const ranged=RANGED_IDS.includes(weapon),baseH=size*(ranged?0.70:0.64);
 const item=s&&s.equipped&&s.equipped.arme,art=ASSETS["weapon_"+weapon];
 const premium=weapon==="hache"&&premiumEquipmentArtGO140("arme",item);
 const grip=premium&&AXE_GRIP_GO144[item.rarity];
 if(grip){
  preloadImg(premium);
  if(imgReady(premium)){
   const h=baseH*384/grip[2],w=h*256/384;
   return {art:premium,h,w,gx:grip[0]/256,gy:grip[1]/384};
  }
 }
 return {art,h:baseH,w:baseH*(WEAPON_ASPECT[weapon]||0.4),gx:0.5,gy:1};
}

function weaponHTML(weapon, color, attacking, t, size) {
  const {art,h,w,gx,gy}=combatWeaponVisualGO144(S,weapon,size);
  const sway = Math.sin(t * 0.0034) * 2.5;
  if (!art) return staffHTML(color, attacking ? 55 : sway, size);

  const hand = heroHand(attacking);
  const ranged = RANGED_IDS.includes(weapon);
  const rot = hand.rot * (ranged ? 0.45 : 1) + (attacking ? 0 : sway);
  // the grip is the sprite's bottom centre, so plant that on the hand
  return '<div class="srWeapon" style="position:absolute;left:' + (hand.x * size - w * gx).toFixed(1) +
    "px;top:" + (hand.y * size - h * gy).toFixed(1) + "px;width:" + w.toFixed(1) +
    "px;height:" + h.toFixed(1) + "px;transform-origin:"+(gx*100).toFixed(2)+"% "+(gy*100).toFixed(2)+"%;transform:rotate(" + rot.toFixed(1) +
    'deg)"><img src="' + art + '" style="width:100%;height:100%;object-fit:contain;display:block;' +
    "filter:drop-shadow(0 0 5px " + color + '99)"></div>';
}
/* the one weapon still drawn by hand */
function staffHTML(color, swing, size) {
  const ax = size * 0.60, ay = size * 0.30;
  return '<div style="position:absolute;left:' + ax + "px;top:" + (ay - size * 0.12) +
    "px;transform:rotate(" + (swing * 0.25) + 'deg)">' +
    '<div style="width:4px;height:' + (size * 0.6) + 'px;background:#6b4b2a;border-radius:2px"></div>' +
    '<div style="position:absolute;top:-7px;left:-6px;width:16px;height:16px;border-radius:8px;' +
    "background:" + color + ";box-shadow:0 0 9px " + color + '"></div></div>';
}

/* ---------------------------- skill VFX -----------------------------------
   One effect family per `fx` tag on a skill, matching the reference sheet's
   VFX strips. Everything is vector/CSS driven off a single 0..1 progress value
   so the whole thing costs nothing and scales with the arena.
   -------------------------------------------------------------------------- */
/* Effects ran fast enough to read as a flicker. Everything is roughly half
   again as long, and the heavier the effect the more it gained -- a Cataclysme
   should take its time. */
const VFX_DUR = {
  // Effets plus réactifs : ils restent lisibles mais ne bloquent plus le rythme du combat.
  impact: 0.62, pierce: 0.72, vortex: 1.10, bolt: 0.70, wave: 0.96,
  meteor: 1.28, aura: 1.18, curse: 1.02, poison: 1.18, heal: 1.05, cataclysm: 1.65,
};
function vfxDur(kind) { return VFX_DUR[kind] || 0.4; }


/* Build the whole effect layer for the current frame. */
function skillVfxHTML(c, scale, groundY, uni, vs) {
  const cast = (c.skillFxs || []).map((fx) => oneVfxHTML(c, fx, scale, groundY, uni, vs)).join("");
  const now = Date.now();
  if (c.bursts && c.bursts.length) c.bursts = c.bursts.filter((b) => now - b.born < b.max * 1000);
  const burst = (c.bursts || []).map((b) => oneBurstHTML(b, scale, groundY, vs, uni)).join("");
  if (!cast && !burst) return "";
  return '<div class="vfx" data-skill-vfx-go199="1" style="position:absolute;inset:0;pointer-events:none;z-index:6">' +
    cast + burst + "</div>";
}
/* Painted VFX are pure white with an alpha falloff, so they are used as CSS
   MASKS rather than drawn directly: the mask carries the shape and the
   intensity, and the skill's own colour is painted underneath it. A second
   white layer rides the same mask, which turns the densest part of the sprite
   into a hot core for free. One sprite therefore serves all 18 skill colours. */
const VFX_STRETCH = { pierce: 1, bolt: 1 };   // span the hero-to-target gap
function vfxLayer(key, x, y, w, h, col, op, tf) {
  const m = "url(" + ASSETS["vfx_" + key] + ") center/" +
    (VFX_STRETCH[key] ? "100% 100%" : "contain") + " no-repeat";
  const box = "position:absolute;left:" + (x - w / 2).toFixed(1) + "px;top:" + (y - h / 2).toFixed(1) +
    "px;width:" + w.toFixed(1) + "px;height:" + h.toFixed(1) + "px;" +
    (tf ? "transform:" + tf + ";" : "") + "-webkit-mask:" + m + ";mask:" + m + ";";
  return '<div style="' + box + "background:" + col + ";opacity:" + op.toFixed(3) +
    ";filter:drop-shadow(0 0 " + (w * 0.05).toFixed(1) + "px " + col + ')"></div>' +
    '<div style="' + box + "background:#FFFFFF;opacity:" + (op * 0.4).toFixed(3) + '"></div>';
}

/* The basic attack reuses the same masked-sprite trick: the arc sweeps through
   the swing and fades as it goes, so it reads as a trail rather than a flash. */
/* A bow does not swing. The slash arc used to play for every weapon, so an
   archer drew a sword trail and a Baton cast by slashing. Ranged weapons get a
   release flash at the hand instead -- the projectile carries the rest. */
function releaseHTML(attacking, size, col) {
  const q = Math.min(1, Math.max(0, 1 - attacking / ATTACK_WINDOW));
  const hand = heroHand(attacking);
  const d = size * (0.20 + q * 0.30);
  const m = "url(" + ASSETS.vfx_spark + ") center/contain no-repeat";
  return '<div class="slash" style="left:' + (hand.x * size - d / 2).toFixed(1) +
    "px;top:" + (hand.y * size - d / 2 - size * 0.10).toFixed(1) + "px;width:" + d.toFixed(1) +
    "px;height:" + d.toFixed(1) + "px;opacity:" + ((1 - q) * 0.85).toFixed(3) +
    ";background:" + col + ";-webkit-mask:" + m + ";mask:" + m + '"></div>';
}
function slashHTML(attacking, size) {
  const q = Math.min(1, Math.max(0, 1 - attacking / ATTACK_WINDOW));
  const d = size * (0.95 + q * 0.45);
  const m = "url(" + ASSETS.vfx_slash + ") center/contain no-repeat";
  return '<div class="slash" style="left:' + (size * 0.86 - d / 2).toFixed(1) +
    "px;top:" + (size * 0.44 - d / 2).toFixed(1) + "px;width:" + d.toFixed(1) +
    "px;height:" + d.toFixed(1) + "px;opacity:" + (1 - q * q).toFixed(3) +
    ";transform:rotate(" + (-38 + q * 80).toFixed(0) + "deg) scaleX(-1);-webkit-mask:" + m +
    ";mask:" + m + '"></div>';
}

/* One-shot bursts sit outside the skill system: they are fired by events rather
   than by a cast, and a death has to outlive the enemy that caused it. */
const BURST_DUR = { hit: 0.30, crit: 0.50, death: 0.72 };
function addBurst(c, kind, x, color) {
  if (!c.bursts) c.bursts = [];
  c.bursts.push({ kind, x, color, born: Date.now(), max: BURST_DUR[kind] });
  if (c.bursts.length > 18) c.bursts.shift();
}
function oneBurstHTML(b, scale, groundY, vs, uni) {
  const p = Math.max(0, Math.min(1, (Date.now() - b.born) / (b.max * 1000)));
  const x = b.x * scale, y = groundY - (uni || CHAR) / 2;
  if (b.kind === "hit") {
    const d = (18 + p * 40) * scale;
    return vfxLayer("impact", x, y, d, d, b.color, (1 - p) * 0.75);
  }
  if (b.kind === "crit") {
    const d = (36 + p * 92) * scale;
    return vfxLayer("crit", x, y, d, d, b.color, 1 - p, "rotate(" + (p * 26).toFixed(0) + "deg)");
  }
  const d = (48 + p * 52) * scale;              // death: rises as it thins out
  return vfxLayer("death", x, y - p * 28 * scale, d, d, b.color, (1 - p) * 0.9);
}

/* The hit flash is the same sprite trick, driven off the flash timer the units
   already carry, so it needs no new state of its own. */
function sparkHTML(life, max, size, col) {
  const p = Math.max(0, Math.min(1, 1 - life / max));
  const d = size * (0.5 + p * 0.5);
  const m = "url(" + ASSETS.vfx_spark + ") center/contain no-repeat";
  return '<div class="slash" data-impact-go183="1" style="left:' + (size * 0.5 - d / 2).toFixed(1) +
    "px;top:" + (size * 0.46 - d / 2).toFixed(1) + "px;width:" + d.toFixed(1) +
    "px;height:" + d.toFixed(1) + "px;opacity:" + (1 - p).toFixed(3) +
    ";background:" + col + ";-webkit-mask:" + m + ";mask:" + m + '"></div>';
}

/* GO172: keep single-target effects attached to the enemy actually selected
   at cast time, including the final impact after that enemy dies. */
function skillVfxTargetsGO172(c,fx){
 const foes=c.enemies||[],selected=fx.monoTargetGO172;
 if(!selected)return foes.filter(e=>e.alive);
 const found=foes.find(e=>e.id===selected.id);
 return [found||selected];
}
/* GO197: each targeted effect uses its own sprite center, including mixed boss waves. */
function skillVfxAnchorsGO197(foes,positions,scale,groundY,unitSize,verticalScale=1){
 // GO201: match the actual small and airborne sprite geometry.
 return foes.map(e=>({x:(positions[e.id]!=null?positions[e.id]:e.x)*scale,y:groundY-unitSize*(e.boss?1.45:e.small?0.5:1)/2-(e.flying>0?44*verticalScale:0)}));
}
function oneVfxHTML(c, fx, scale, groundY, uni, vs) {
  const kind = fx.fx || "impact";
  const dur = fx.max || vfxDur(kind);
  const rawP = Math.max(0, Math.min(1, 1 - fx.life / dur));
  // Courbe d'animation continue : départ et fin sans cassure visuelle.
  const p = rawP * rawP * (3 - 2 * rawP);
  const col = fx.color;
  const fade = Math.pow(1 - rawP, 0.72);
  // A unit is drawn at left = x*scale - size/2, top = groundY - size, so its
  // centre is (x*scale, groundY - size/2). The old anchors were x + 26 and a
  // flat groundY - 30, which put every effect low and to the right of whatever
  // it was supposed to be hitting.
  const hx = P.hero * scale;
  const foes = skillVfxTargetsGO172(c, fx);
  const anchors = skillVfxAnchorsGO197(foes,P.en,scale,groundY,uni||CHAR,vs||1);
  const fxs = anchors.map(a=>a.x);
  const cx = fxs.length ? fxs.reduce((a, b) => a + b, 0) / fxs.length : hx + 120;
  const foeSize = foes.some((e) => e.boss) ? (uni || CHAR) * 1.45 : (uni || CHAR);
  const midY = groundY - foeSize / 2;
  const S = scale;                    // every effect stays proportional to the arena
  let h = "";

  if (kind === "impact") {
    // one burst per target, punching outward from nothing
    anchors.forEach(({x,y}) => {
      const execution=fx.id==="execution",d=(execution?42+p*112:30+p*86)*S;
      h += vfxLayer("impact", x, y, d, d, col, fade,execution?"rotate("+((p*22).toFixed(0))+"deg)":undefined);
    });
  } else if (kind === "pierce") {
    // a lance driven from the hero out through the furthest target
    const far = Math.max.apply(null, fxs.concat([hx + 60 * S]));
    const w = Math.max(30 * S, (far - hx) * Math.min(1, p * 1.7)) + 34 * S;
    h += vfxLayer("pierce", hx + w / 2 - 16 * S, midY, w, w * 0.34, col, fade);
  } else if (kind === "bolt") {
    // a chain from the hero to each enemy, snapping taut then fading
    anchors.forEach(({x,y}) => {
      const w = Math.abs(x - hx) + 30 * S;
      h += vfxLayer("bolt", (hx + x) / 2, y, w, w * 0.42, col, Math.min(1, p * 4) * fade);
    });
  } else if (kind === "wave") {
    // two ground rings, the second trailing the first, flattened into perspective
    for (let i = 0; i < 2; i++) {
      const q = Math.max(0, p - i * 0.22);
      if (q <= 0) continue;
      const d = q * 300 * S;
      h += vfxLayer("wave", hx, groundY - 10 * (vs || 1), d, d, col, (1 - q) * 0.95, "scaleY(0.36)");
    }
  } else if (kind === "vortex") {
    // spins up as it grows
    const d = (40 + p * 140) * S;
    h += vfxLayer("vortex", cx, midY, d, d, col, fade, "rotate(" + (p * 300).toFixed(0) + "deg)");
  } else if (kind === "meteor") {
    // comet falls in, then reuses the impact burst for the detonation
    if (p < 0.55) {
      const q = p / 0.55, d = 130 * S;
      h += vfxLayer("meteor", cx - 100 * S + q * 100 * S, -50 * S + q * (midY + 50 * S), d, d, col, 0.95);
    } else {
      const q = (p - 0.55) / 0.45, d = (50 + q * 130) * S;
      h += vfxLayer("impact", cx, midY, d, d, col, 1 - q);
    }
  } else if (kind === "cataclysm") {
    // full-arena wash, then a starburst over the whole wave
    const d = (70 + p * 260) * S;
    h += '<div style="position:absolute;inset:0;background:' + col +
      ";opacity:" + (fade * 0.22).toFixed(3) + '"></div>';
    h += vfxLayer("cataclysm", cx, midY - 8 * S, d, d, col, fade, "rotate(" + (p * 36).toFixed(0) + "deg)");
  } else if (kind === "aura" || kind === "heal") {
    // buffs sit on the hero for their whole duration, so they swell and settle
    const w = 84 * S, ht = 112 * S;
    h += vfxLayer(kind, hx, groundY - ht / 2 + 10 * S, w, ht, col, Math.sin(p * Math.PI) * 0.95);
  } else if (kind === "curse") {
    // a ring stamped over each target with its runes bearing down
    anchors.forEach(({x,y}) => { const d = (44 + p * 44) * S; h += vfxLayer("curse", x, y, d, d, col, fade); });
  } else if (kind === "poison") {
    // a cloud that swells, drifts upward and thins out
    anchors.forEach(({x,y}) => {
      const d = (46 + p * 38) * S;
      h += vfxLayer("poison", x, y - p * 18 * S, d, d, col, Math.sin(p * Math.PI) * 0.95);
    });
  }
  // A single cast seal at the caster, regardless of target count.
  if (fx.id && col && !(typeof matchMedia==="function" && matchMedia("(prefers-reduced-motion: reduce)").matches)) {
    const radius=(uni||CHAR)*(.29+.27*p);
    h+='<svg aria-hidden="true" class="cast238" viewBox="-50 -50 100 100" style="color:'+col+';left:'+hx+'px;top:'+(groundY-(uni||CHAR)*.43)+'px;width:'+radius*2+'px;opacity:'+fade+';transform:translate(-50%,-50%) rotate('+Math.round(p*72)+'deg)">'+
      '<circle r="44" stroke-dasharray="31 4"/><path d="M0 -43 37 22H-37Z M0 43 37 -22H-37Z"/><circle r="23" stroke-width="1"/></svg>';
  }
  return h;
}

/* ---------------------------- sprite animation ----------------------------
   A sprite animates if ASSETS holds "<key>_attackN" entries. The swing plays
   across the unit's existing attack window, so timing needs no new state:
   heroAttacking / e.attacking already count down from ATTACK_WINDOW.
   Sprites with no frames simply keep their single image.
   -------------------------------------------------------------------------- */
const ATTACK_WINDOW = 0.2;
const FRAME_CACHE = {};
/* An attack frame is only ever named when a swing starts, so the browser had
   never fetched it: the <img> src changed to a cold URL and the sprite rendered
   nothing until the download finished. That is the character vanishing on the
   first blow. Two defences -- fetch the frames when the fighter appears, and
   fall back to the idle sprite for any frame that is not decoded yet, so a slow
   network degrades to "no attack pose" instead of "no character". */
const IMG_CACHE = {};
// GO275: "complete" only means the download ended, not that the image is
// decoded. Keep the existing pose until a replacement is ready to paint.
const IMG_DECODED_GO275 = new WeakSet();
function preloadImg(url) {
  if (!url) return null;
  if (!IMG_CACHE[url]) {
    const im = new Image();
    IMG_CACHE[url] = im;
    im.src = url;
    if (typeof im.decode === "function") {
      im.decode().then(() => { if (im.complete && im.naturalWidth > 0) IMG_DECODED_GO275.add(im); }, () => {});
    }
  }
  return IMG_CACHE[url];
}
function imgReady(url) {
  const im = IMG_CACHE[url];
  return !!(im && im.complete && im.naturalWidth > 0 &&
    (typeof im.decode !== "function" || IMG_DECODED_GO275.has(im)));
}
function preloadFrames(key) {
  if (!key) return;
  preloadImg(ASSETS[key]);
  attackFrames(key).forEach(preloadImg);
}
function attackFrames(key) {
  if (FRAME_CACHE[key]) return FRAME_CACHE[key];
  const out = [];
  for (let i = 1; ASSETS[key + "_attack" + i]; i++) out.push(ASSETS[key + "_attack" + i]);
  FRAME_CACHE[key] = out;
  return out;
}
/* which image to draw for a unit right now */
function spriteFrame(key, attacking, t) {
  if (key === "hero" && HERO_EQUIP_V410_ENABLED && ASSETS.hero_bare_v412) return ASSETS.hero_bare_v412;
  const f = attackFrames(key);
  if (!f.length || !(attacking > 0)) return ASSETS[key];
  // attacking counts DOWN, so progress runs 0 -> 1 across the swing
  const p = Math.min(0.999, Math.max(0, 1 - attacking / ATTACK_WINDOW));
  const url = f[Math.floor(p * f.length)];
  // never hand the DOM a frame that would render as a hole
  return imgReady(url) ? url : ASSETS[key];
}

/* Read of a fight, in the nameplate. Compares how long you need to put this
   enemy down against how long it needs to put you down, using the same derived
   stats the combat itself runs on. Under half the time it needs is comfortable,
   past four fifths is genuinely dangerous. Colour-blind players still have the
   tier colour on the pill and the health bars, so this adds a read rather than
   being the only one. */
const THREAT_C = { easy: "#57E07A", even: "#F5C542", hard: "#FF5A5A" };
function threatOf(c, e) {
  const d = D;
  const dps = Math.max(1, d.damage * d.attackSpeed * (1 + d.critChance / 100 * (d.critMult - 1)));
  const ttk = Math.max(0, e.maxHP) / dps;                       // seconds to kill it
  const foeDps = Math.max(0.01, (e.dmg || 1) / 1.4) * (1 - Math.min(85, d.dmgRed) / 100);
  const ttl = Math.max(0.01, (c.heroMaxHP || d.maxHP)) / foeDps; // seconds to be killed
  const r = ttk / ttl;
  return r < 0.45 ? "easy" : r < 1.05 ? "even" : "hard";
}
/* GO141: retain the actual fighter and image nodes, even while animation
   frames, effects, and health bars change. No combat state is modified. */
function patchArenaNodeGO141(old,fresh){
  for(const attr of Array.from(old.attributes))if(!fresh.hasAttribute(attr.name))old.removeAttribute(attr.name);
  for(const attr of Array.from(fresh.attributes))if(old.getAttribute(attr.name)!==attr.value)old.setAttribute(attr.name,attr.value);
}
/* GO145: patch simple permanent combat decorations in place; effects with
   variable structures retain their existing render path. */
/* GO180: retain identical equipped sprite layers across animation frames.
   A changed loadout still replaces the layer, so old equipment cannot linger. */
function stableEquipmentLayerGO180(live,fresh){
  const cls=fresh.getAttribute("class");
  if(!["srEquipPoseWrap srEquipBackWrap","srEquipLegWrap","srEquipPoseWrap srEquipFrontWrap"].includes(cls))return fresh;
  const old=Array.from(live.children).find(n=>n.tagName===fresh.tagName&&n.getAttribute("class")===cls);
  if(!old||typeof fresh.innerHTML!=="string"||old.innerHTML!==fresh.innerHTML)return fresh;
  patchArenaNodeGO141(old,fresh);
  return old;
}
function stableDecorationGO145(live,fresh){
  if(fresh.hasAttribute("data-impact-go183")){
    const old=Array.from(live.children).find(n=>n.hasAttribute("data-impact-go183"));
    return patchArenaEffectGO183(old,fresh);
  }
  const cls=fresh.getAttribute("class");
  if(!["ushadow","aura","hpMini","hpMini foe","foeTag"].includes(cls))return stableEquipmentLayerGO180(live,fresh);
  const old=Array.from(live.children).find(n=>n.tagName===fresh.tagName&&n.getAttribute("class")===cls);
  if(!old)return fresh;
  if(cls==="hpMini"||cls==="hpMini foe"){
    if(old.children.length!==1||fresh.children.length!==1||old.children[0].tagName!=="I"||fresh.children[0].tagName!=="I")return fresh;
    patchArenaNodeGO141(old.children[0],fresh.children[0]);
  }else if(old.children.length||fresh.children.length)return fresh;
  else if(old.textContent!==fresh.textContent)old.textContent=fresh.textContent;
  patchArenaNodeGO141(old,fresh);
  return old;
}
/* GO183: retain keyed floating damage and impact nodes while their styles change. */
function arenaFloatAgeGO183(born,now){
  const age=(now-born)/900;
  return Number.isFinite(age)&&age<1?Math.max(0,age):null;
}
function arenaFloatKeyGO183(f){
  return f.id==null?null:String(f.id)+":"+String(f.born);
}
function patchArenaEffectGO183(live,fresh){
  if(!live||live.tagName!==fresh.tagName)return fresh;
  const old=Array.from(live.children),next=Array.from(fresh.children);
  if(old.length!==next.length||old.some((n,i)=>n.tagName!==next[i].tagName||n.getAttribute("class")!==next[i].getAttribute("class")||n.children.length||next[i].children.length))return fresh;
  patchArenaNodeGO141(live,fresh);
  for(let i=0;i<old.length;i++){
    patchArenaNodeGO141(old[i],next[i]);
    if(old[i].textContent!==next[i].textContent)old[i].textContent=next[i].textContent;
  }
  return live;
}

function reconcileArenaGO141(layer,html){
  const template=document.createElement("template");template.innerHTML=html;
  const old=Array.from(layer.children),fighters=new Map(old.filter(n=>n.hasAttribute("data-fighter-go141")).map(n=>[n.getAttribute("data-fighter-go141"),n]));
  const floats=new Map(old.filter(n=>n.hasAttribute("data-float-go183")).map(n=>[n.getAttribute("data-float-go183"),n]));
  // GO199: keep the effect layer and its flat sprite masks when the structure matches.
  // Changed effect structures take the original fresh-node path.
  const currentVfx=old.find(n=>n.hasAttribute("data-skill-vfx-go199"));
  const projectiles=new Map(old.filter(n=>n.hasAttribute("data-projectile-go203")).map(n=>[n.getAttribute("data-projectile-go203"),n]));
  const next=Array.from(template.content.children).map(fresh=>{
    if(fresh.hasAttribute("data-projectile-go203")){
      const key=fresh.getAttribute("data-projectile-go203"),live=projectiles.get(key);
      projectiles.delete(key);
      // Preserve same-art images; changed projectile artwork uses a fresh node.
      if(live&&live.children.length===fresh.children.length&&Array.from(live.children).every((n,i)=>n.getAttribute("src")===fresh.children[i].getAttribute("src")))return patchArenaEffectGO183(live,fresh);
      return fresh;
    }
    if(fresh.hasAttribute("data-skill-vfx-go199"))return patchArenaEffectGO183(currentVfx,fresh);
    if(fresh.hasAttribute("data-float-go183")){
      const key=fresh.getAttribute("data-float-go183"),live=floats.get(key);
      floats.delete(key);
      return patchArenaEffectGO183(live,fresh);
    }
    const key=fresh.getAttribute("data-fighter-go141"),live=key&&fighters.get(key);
    if(!live)return fresh;
    const skin=key==="hero" && live.querySelector(":scope > .heroSkin238");
    const nextSkin=key==="hero" && fresh.querySelector(":scope > .heroSkin238");
    if(Boolean(skin)!==Boolean(nextSkin))return fresh;
    const image=(skin||live).querySelector(":scope > img");
    const target=(nextSkin||fresh).querySelector(":scope > img");
    if(!image||!target)return fresh;
    patchArenaNodeGO141(live,fresh);
    // Keep an already-loaded image visible when a requested frame is still cold.
    const requestedSrc=target.getAttribute("src");
    const keepCurrentPose=image.getAttribute("src")!==requestedSrc&&!imgReady(requestedSrc)&&image.complete&&image.naturalWidth>0;
    if(keepCurrentPose){
      preloadImg(target.getAttribute("src"));target.setAttribute("src",image.getAttribute("src"));
    }
    if(skin){
      patchArenaNodeGO141(skin,nextSkin);
      // Keep the SVG anchored to the displayed pose while a new frame loads.
      if(!keepCurrentPose){
        const outfit=skin.querySelector(".outfit238"),nextOutfit=nextSkin.querySelector(".outfit238");
        if(nextOutfit&&!nextOutfit.isEqualNode(outfit)){
          if(outfit)outfit.replaceWith(nextOutfit);
          else skin.append(nextOutfit);
        }else if(outfit&&!nextOutfit)outfit.remove();
      }
    }
    patchArenaNodeGO141(image,target);
    // Update lightweight children without ever detaching the main sprite.
    // GO143: retain the existing weapon image as well as the fighter.
    const existingWeapon=live.querySelector(":scope > .srWeapon"),freshWeapon=fresh.querySelector(":scope > .srWeapon");
    const weaponImg=existingWeapon&&existingWeapon.querySelector("img"),nextWeaponImg=freshWeapon&&freshWeapon.querySelector("img");
    const keepWeapon=weaponImg&&nextWeaponImg&&weaponImg.getAttribute("src")===nextWeaponImg.getAttribute("src");
    const children=Array.from(fresh.children).map(n=>n===(nextSkin||target)?(skin||image):keepWeapon&&n===freshWeapon?existingWeapon:stableDecorationGO145(live,n));
    if(keepWeapon){patchArenaNodeGO141(existingWeapon,freshWeapon);patchArenaNodeGO141(weaponImg,nextWeaponImg);}
    const keep=new Set(children);
    for(const n of Array.from(live.children))if(!keep.has(n)&&!n.classList.contains("feet282"))n.remove();
    let cursor=live.firstElementChild;
    for(const n of children){if(n===cursor)cursor=cursor.nextElementSibling;else live.insertBefore(n,cursor);}
    return live;
  });
  const retained=new Set(next);
  for(const n of old)if(!retained.has(n))n.remove();
  let cursor=layer.firstElementChild;
  for(const n of next){if(n===cursor){cursor=cursor.nextElementSibling;}else layer.insertBefore(n,cursor);}
}

/* ---- the per-frame arena draw ---- */
/* GO182: only paint banner transitions; boss celebration is visual-only and plays once. */
const arenaBossCelebratedGO182 = new WeakSet();
const arenaBannerAnimationsGO182 = new WeakMap();
function paintArenaBannerGO182(b,c,flash,colors){
  const flashing=!!(c&&flash&&c.status!=="lost");
  const won=!!(c&&c.status==="won"&&!flashing);
  const lost=!!(c&&c.status==="lost");
  const text=flashing?"ÉTAGE "+fmtInt(flash.floor):won?"VICTOIRE":lost?"VAINCU":"";
  const cancel=()=>{
    const old=arenaBannerAnimationsGO182.get(b);
    if(old){old.cancel();arenaBannerAnimationsGO182.delete(b);}
  };
  if(!text){
    if(b.className!=="hide"){cancel();b.className="hide";}
    return;
  }
  if(b.className==="hide"||b.textContent!==text){
    cancel();
    b.textContent=text;
    b.style.color=lost?colors.red:colors.gold;
    b.className="";
  }
  const boss=won&&(c.boss||(c.enemies||[]).some(e=>e.boss));
  if(!boss||arenaBossCelebratedGO182.has(c))return;
  arenaBossCelebratedGO182.add(c);
  if((typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches)||typeof b.animate!=="function")return;
  cancel();
  // Opacity only: no extra DOM nodes, layout, particles, timers or progression changes.
  try{
    const animation=b.animate([{opacity:0.35},{opacity:1}],{duration:280,easing:"ease-out"});
    arenaBannerAnimationsGO182.set(b,animation);
  }catch(_){/* The readable static banner is the fallback. */}
}

/* GO203: bound visual health percentages without touching combat HP. */
function arenaHealthPercentGO203(hp,max){
 return Number.isFinite(hp)&&Number.isFinite(max)&&max>0?Math.max(0,Math.min(100,hp/max*100)):0;
}
/* GO205: visual-only target lookup and bounded floating damage labels. */
function nearestVisualEnemyGO205(enemies){
 let target;
 for(const e of enemies)if(e.alive&&(!target||e.x<target.x))target=e;
 return target;
}
function damageFloatLeftGO205(x,scale,width,critical){
 const half=40*(critical?1.16:1),center=x*scale;
 if(!Number.isFinite(width)||width<2*half||!Number.isFinite(center))return Number.isFinite(width)?width/2-40:0;
 return Math.max(half,Math.min(width-half,center))-40;
}
/* GO245: a shared visual ground for the Home forge arena. Keep the
   existing ground on other combat screens and on cramped heights where
   lifting the line would collide with the stage/nameplates. */
function forgeHomeGroundGO245(height,width,stageBottom){
  const normal=height*(1-22/ARENA_H);
  const unit=CHAR*Math.min(width/AW,height/ARENA_H);
  // GO251: reserve readable nameplates, but do not anchor the fight at
  // the bottom just because the comparison sheet is closed.
  const clearance=unit*1.45*.78+36;
  // On Home, leave the foreground visible but set the fighters on the front terrace.
  return Math.min(normal,Math.max(height*.81,stageBottom+clearance));
}

/* Keep the foot line above the actual panel, including shake/bob clearance.
   Only the presentation coordinate is constrained; every effect uses it. */
function forgeGroundBelowSheetGO246(ground,sheetTop){
  return Math.max(0,Math.min(ground,sheetTop-18));
}
/* GO261: the equipped familiar follows the hero visually; no combat state writes. */
const forgeCompanionReducedMotion261=typeof matchMedia==="function"?matchMedia("(prefers-reduced-motion: reduce)"):null;
// Arena illustrations only. Unrevised element/species pairs keep their existing art.
const arenaFamiliarArt297 = {
  "art/pet_loup_feu.png":"art/familiers/pet_loup_feu-go297.webp",
  "art/pet_felin_electrique.png":"art/familiers/pet_felin_electrique-go297.webp",
  "art/pet_oiseau_feu.png":"art/familiers/pet_oiseau_feu-go297.webp"
};
// A separate plane never inherits aLayer hit shake, lunge or recoil.
// Lowest opaque paw row on a 160px bottom-aligned contain box.
// Cut-paper silhouettes. The stance half of each cycle cancels horizontal travel.
function step301(distance,span,phase){
 const u=((distance/span+phase)%1+1)%1;
 return [span*(u<.5?.25-u:u-.75),u<.5?0:-span*.19*Math.sin((u-.5)*Math.PI*2)];
}
function knight301(distance,t,attack){
 const lean=Math.sin(attack*Math.PI),wind=Math.sin(t*.004);
 const legs=[0,1].map(i=>{
   const [dx,dy]=step301(distance,30,i*.5),x=38+i*21+dx,y=97+dy;
   return `<path fill="${i?'#43627a':'#233447'}" d="M${39+i*14} 68 L${x+8} ${y-10}l6 5v5h-21L${x-6} ${y-12}Z"/>`;
 });
 return `<svg class="amber301" viewBox="0 0 100 100" stroke="#142438" stroke-width="3" stroke-linejoin="round">
 ${legs.join('')}
 <g transform="rotate(${lean*14+wind*1.6} 48 73)">
 <path fill="#ad3041" d="M37 41 Q15 51 3 ${76+wind*6}l14 -5 -4 10 34 -13Z"/>
 <path fill="#ff7740" stroke="none" d="M36 44L9 ${70+wind*6} 29 57Z"/>
 <path fill="#24637a" d="M31 43H62L67 72 49 81 27 72Z"/>
 <path fill="#f3ab49" d="M32 63H65V71H32Z"/>
 <path fill="#e25532" d="M35 23Q12 24 11 39Q8 5 38 6L53 17Z"/>
 <path fill="#467089" d="M29 44L27 25Q42 1 68 18L76 30 67 49 44 53Z"/>
 <path fill="#ffdb83" stroke="none" d="M31 24Q49 5 67 20L47 18Z"/>
 <path fill="#10253b" d="M44 28L77 25 70 40 51 42Z"/>
 <path fill="#fff49c" stroke="none" d="M50 30L61 33 55 37 51 36ZM68 32L74 28 70 36H68Z"/>
 <path fill="#ffc056" d="M60 13L69 16 68 27 62 34 58 26Z"/>
 <path fill="#ef5435" d="M29 39L52 46 69 43 63 53 44 56 26 48Z"/>
 <path fill="#ffbd56" d="M19 58Q23 40 43 52L46 61 31 66Z"/>
 <path fill="#32516b" d="M24 61L39 63 43 73 30 77 23 72Z"/>
 <path fill="#e69942" d="M58 54L${73+lean*10} 48l5 11 -16 7Z"/>
 </g></svg>`;
}
function chief301(distance,attack,t){
 const strike=Math.sin(attack*Math.PI);
 const feet=[0,1].map(i=>{
   const [dx,dy]=step301(distance,30,i*.5);
   return `<path fill="#554051" d="M${32+i*26} 68l${dx} ${19+dy} -7 5v5h23l-2 -12 -3 -12Z"/>`;
 });
 return `<svg class="amber301" viewBox="0 0 100 100" stroke="#262139" stroke-width="3" stroke-linejoin="round" fill="#809e49">
 ${feet.join('')}
 <g transform="rotate(${-16*strike+Math.sin(t*.004)*2} 48 78)">
 <path fill="#82364a" d="M24 50L68 38 87 76 52 83 21 75Z"/>
 <path fill="#f3a43a" d="M26 65L70 60 74 70 29 74Z"/>
 <path d="M24 26L7 20 17 42 21 55 54 59 64 44 85 17 60 27 49 18Z"/>
 <path fill="#d74732" d="M21 25L33 8 40 14 56 3 55 14 70 14 60 28Z"/>
 <path fill="#fff098" d="M19 30L30 37 22 39ZM38 37L53 30 47 41 39 42Z"/>
 <path fill="#fff1bc" d="M22 51L19 42 28 49 42 49 49 41 45 54Z"/>
 <path fill="#544963" d="M55 54L68 36 83 44 92 61 74 68Z"/>
 <path fill="#f8d58a" d="M66 43L68 31 76 43 90 38 83 51Z"/>
 <g transform="rotate(${-80*strike} 63 68)">
 <path fill="#513447" d="M34 59L76 69 74 75 32 65Z"/>
 <path fill="#96bcc2" d="M29 51L43 54 36 80 13 74 10 63 26 66Z"/>
 <path fill="#fff2c6" stroke="none" d="M13 68L36 76 34 80 15 73Z"/>
 <path d="M57 60L71 58 79 72 67 79 55 73Z"/>
 </g></g></svg>`;
}
function companion301(species,element){
 const coat=({feu:'#ea6434',glace:'#79dada',electrique:'#ffbd36',toxique:'#9ecc54'})[element]||'#b0bac2';
 const cat=species==='felin',bird=species==='oiseau',drake=species==='dragonnet';
 const legs=[22,38,57,71].map((x,i)=>`<path data-paw="${i}" fill="${i%2?coat:'#603e48'}" d="M${x-6} 62h13v23l5 5v6H${x-5}Z"/>`).join('');
 return `<svg class="amber301" viewBox="0 0 100 100" stroke="#18283b" stroke-width="4" stroke-linejoin="round" fill="${coat}">
 ${bird?'<path d="M59 60L5 92 18 73 3 78 35 45Z"/><path fill="#fff2b0" d="M36 52L3 6 32 19 51 43Z"/>':
 `<path d="${cat?'M23 70Q-10 42 13 16Q29 9 19 32Q8 44 30 57Z':'M33 59L3 28Q-4 70 28 73Z'}"/>${legs}`}
 <path d="M16 62Q20 40 54 48L78 37 74 68Q30 84 16 62Z"/>
 <path fill="#fff0bf" stroke="none" d="M33 66L61 56 81 48 71 69 55 77Z"/>
 <path d="${bird?'M44 46L34 20 53 27Q81 5 86 43L63 57Z':drake?'M44 53L32 20 55 30 73 7 76 32 97 44 84 57 53 60Z':cat?'M40 43L43 13 58 26 75 24 90 12 88 47Q78 69 49 57Z':'M37 57L49 37 45 9 63 25 81 14 82 35 98 42 83 56 62 59Z'}"/>
 <path fill="#fff6c1" stroke="none" d="M51 40L68 48 89 41 80 54 61 55Z"/>
 <path fill="#122335" d="M63 34l8 3 -3 5 -4 -1Z"/>
 ${bird?'<path fill="#ffcf49" d="M82 34L98 44 81 47Z"/><path class="plume301" d="M52 56L3 22 12 45 6 44Q25 76 52 56Z"/>':'<path d="M50 61L75 65" stroke="#166275" stroke-width="7"/>'}
 </svg>`;
}
function paintTeam283(layer,team,x,ground,unit,forest,frameWidth,frameHeight){
  if(!layer)return;
  const images=team.map(p=>{const original=petArt(p);return arenaFamiliarArt297[original]||original;});
  const key=Number(forest)+images.join("|");
  if(layer.dataset.team!==key){
    layer.dataset.team=key;
    layer.replaceChildren(...team.map((p,i)=>{
      const slot=document.createElement("span"),img=document.createElement("img");
      const species=petSpecies(p).id;
      img.src=images[i];img.alt="";img.draggable=false;
      img.dataset.companionSpecies=species;
      slot.dataset.companionSpecies=species;
      slot.dataset.gait=species==="oiseau"?"winged":"ground";
      if(forest)slot.innerHTML=companion301(species,p.element);
      else slot.appendChild(img);
      return slot;
    }));
    delete layer.dataset.pose;
  }
  if(!team.length)return;
  if(forest){
    let groundIndex=0,airIndex=0;
    const n=team.filter(p=>petSpecies(p).id!=="oiseau").length;
    const size=Math.max(17,Math.min(unit*.52,frameWidth*.106,(frameHeight-ground+unit*.20)/Math.max(1,n*.86)));
    const poses=team.map(p=>{
      if(petSpecies(p).id==="oiseau"){
        const i=airIndex++;
        return [Math.max(3,x-unit*.88-size*.7*i)+i*size*.24,ground-unit*1.04-size*.52-i*size*.56,size];
      }
      const i=groundIndex++,v=.47+i*.18+Math.max(0,1-x/(unit*1.75))*.42;
      const side=Math.max(2,x-unit*.45-size*(i+1)*.86);
      const left=Math.max(side,3+(n-1-i)*size*.94);
      const depth=Math.min(unit*v,Math.max(0,frameHeight-ground-4));
      const projected=size*(1+depth/Math.max(1,ground*.34)*.35);
      return [left,ground+depth-projected,projected];
    });
    const moving=layer._lastX301!==undefined&&Math.abs(layer._lastX301-x)>.06;
    layer._lastX301=x;
    const key=Number(moving)+'/'+poses.flat().map(Math.round).join('/');
    if(layer.dataset.pose!==key){
      layer.dataset.pose=key;
      poses.forEach(([x,y,d],i)=>{
        const slot=layer.children[i];
        slot.style.width=d+'px';
        slot.querySelectorAll('[data-paw]').forEach((paw,j)=>{
          const [dx,dy]=step301(moving?Math.round(x)*100/d:0,32,j===0||j===3?0:.5);
          paw.setAttribute('transform','translate('+dx+' '+dy+')');
        });
        slot.style.setProperty('--floor300',(ground-y-d*.06)+'px');
        slot.style.setProperty('--cast300',((x+d/2-frameWidth*.54)*.08)+'px');
        slot.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px)';
      });
    }
    return;
  }
  const rear=Math.max(4,x-5);
  const desired=Math.max(19,Math.min(50,unit*(team.length===1?.64:.52)));
  const slotsInTeam=[...layer.children];
  const walkers=slotsInTeam.filter(slot=>slot.dataset.gait==="ground").length;
  // Fade into a more open floor formation near the left edge, not a pile.
  // Never borrow space from the attack side or lift a terrestrial companion.
  const tight=walkers>1?Math.max(0,Math.min(1,(unit*1.08-x)/(unit*.24))):0;
  const edgeFit=Math.max(19,(rear-3)/(1+(walkers-1)*.52));
  const size=Math.max(1,Math.min(desired,rear-3,desired+(edgeFit-desired)*tight));
  const ordinaryRear=Math.max(3,Math.min(rear-size,x-unit*.50-3-size));
  const behind=ordinaryRear+(Math.max(3,rear-size)-ordinaryRear)*tight;
  const spread=walkers>1?Math.min(size*1.04,(behind-3)/(walkers-1)):0;
  const compressed=Math.max(0,1-spread/(size*1.04));
  let land=0,air=0;
  const slots=slotsInTeam.map(slot=>{
    if(slot.dataset.gait==="winged"){
      const i=air++;
      const left=Math.max(3,Math.min(rear-size,x-size*(1.60+i*.66)-unit*.32));
      return [left,ground-size-unit*(.64+i*.29),size].map(Math.round);
    }
    const i=land++;
    const left=behind-spread*i;
    const depth=unit*.025+i*((1-tight)*(1+compressed*Math.min(4,unit*.085))+tight*Math.min(8,size*.42));
    return [left,ground-size*.92+depth,size].map(Math.round);
  });
  const pose=slots.join("/");
  if(layer.dataset.pose===pose)return;
  layer.dataset.pose=pose;
  slots.forEach(([left,top,size],i)=>{
    const style=layer.children[i].style;
    style.width=size+"px";
    style.transform="translate("+left+"px,"+top+"px)";
  });
}
let lastPaint281=null,visualStep281=0;
// Only interpolate the current simulation interval. Never write into combat.
function visualTime281(left){
  return left>0?Math.max(0,left-visualStep281):0;
}
function drawArena() {
  if (!arenaEl || !arenaNodes || !document.body.contains(arenaEl)) return;
  const c = combat;
  arenaCombatRef=syncArenaCombatGO181(arenaCombatRef,c,P,HERO_START);
  const now281=performance.now();
  const elapsed281=lastPaint281===null?16:Math.min(50,now281-lastPaint281);
  lastPaint281=now281;
  arenaT += elapsed281;
  visualStep281=c?.status==="fight"?Math.min(.033,Math.max(0,(Date.now()-lastTick)/1000)):0;
  const t = arenaT;
  const w = arenaEl.clientWidth || 360;
  const scale = w / AW;
  // The arena became elastic, but the draw still used ARENA_H, so the ground
  // line sat at a fixed 228px. On a short arena that put every sprite below the
  // visible area -- the fight was being drawn off-screen. Both the ground line
  // and the sprite size now come from the height the arena actually has, and
  // the sprite is capped by whichever axis is tighter so it always fits.
  const h = arenaEl.clientHeight || ARENA_H;
  const vs = h / ARENA_H;
  const uni = CHAR * Math.min(scale, vs);
  let groundY = h - 22 * vs;
  const homeScreen=arenaEl.closest('#screen');
  if(homeScreen?.querySelector('#homeForge.dock239')){
    const frame=arenaEl.getBoundingClientRect();
    const stage=arenaEl.querySelector('.floorTag')?.getBoundingClientRect();
    // A real dock in this screen identifies Home even during a class
    // transition. The shared raised ground also applies before a stage
    // measurement is available; never fall back to the old bottom line.
    const stageBottom=stage?.height>0?Math.max(0,stage.bottom-frame.top):Math.min(h*.34,115);
    groundY=forgeHomeGroundGO245(h,w,stageBottom);
    // GO246: the rendered sheet is authoritative during comparison. The
    // computed max-height is not its actual top after resize/reflow.
    const sheet=document.querySelector('#overlay:has(.srForgeChoiceGO209)>.card');
    if(sheet){
      const card=sheet.getBoundingClientRect();
      const layer=arenaNodes.layer.getBoundingClientRect();
      if(card.height>0&&layer.height>0){
        const origin=Math.max(frame.top+arenaEl.clientTop,layer.top);
        groundY=forgeGroundBelowSheetGO246(groundY,card.top-origin);
      }
    }
  }
  {
    const sh = c && c.shake && c.shake.until > Date.now() ? c.shake : null;
    const k = sh ? (sh.until - Date.now()) / 170 : 0;
    const off = sh ? sh.mag * k : 0;
    const tf = off > 0.15
      ? "translate(" + (Math.sin(arenaT * 0.9) * off).toFixed(2) + "px," +
        (Math.cos(arenaT * 1.3) * off * 0.6).toFixed(2) + "px)"
      : "";
    if (arenaNodes.layer.style.transform !== tf) arenaNodes.layer.style.transform = tf;
  }

  if (!c) { paintTeam283(arenaNodes.pets,[]); if(arenaNodes.layer.innerHTML)arenaNodes.layer.innerHTML = ""; paintArenaBannerGO182(arenaNodes.banner,null,null,C); return; }

  const forgeHomeScene = !!homeScreen?.querySelector('#homeForge.dock239');
  const forgeFocusEnemy = forgeHomeScene ? (c.enemies.find(e => e.alive && e.boss) || c.enemies.find(e => e.alive)) : null;
  // ---- header: title, floor-block track, status pills (sheet §4) ----
  const label = c.ctx === "campaign" ? "Étage " + fmtInt(c.floor)
    : c.ctx === "mega" ? "Méga " + megaLevelForFloor(c.floor) + " · Boss normal " + fmtInt(c.floor) + " ×10"
    : c.ctx === "arenaLive" ? "Arène · Duel réel"
    : c.raidId ? RAIDS[c.raidId].name : "Épreuve d'Ascension";
  if (arenaNodes.label.textContent !== label) arenaNodes.label.textContent = label;

  const track = c.ctx === "campaign" ? floorTrack(c.floor)
    : c.ctx === "mega" ? megaBossTrack(c.floor) : "";
  if (lastTrack !== track) { arenaNodes.track.innerHTML = track; lastTrack = track; }

  const alive = c.enemies.filter((e) => e.alive).length;
  const total = c.enemies.length + c.pending;
  let sub;
  if (c.ctx === "campaign") {
    sub = '<span class="fPill">' + ic("swords", 10) + "Vague " + c.step + "/" + campaignWaveCount(c.floor) + "</span>" +
      (forgeHomeScene
        ? '<button type="button" class="fPill forgeEnemyList255" data-act="forgeEnemies255" aria-label="Voir les ennemis du combat">Ennemis ' + (total - alive) + "/" + total + ' <span aria-hidden="true">⌄</span></button>'
        : '<span class="fPill">Ennemis ' + (total - alive) + "/" + total + "</span>") +
      (c.boss ? '<span class="fPill boss">' + ic("skull", 10) + "BOSS</span>"
        : c.elite ? '<span class="fPill elite">' + ic("crown", 10) + "ÉLITE</span>" : "");
  } else if (c.ctx === "mega") {
    sub = '<span class="fPill boss">' + ic("skull", 10) + "MÉGA-BOSS ×10</span>" +
      '<span class="fPill boss">' + ic("skull", 10) + "Étage Méga " + megaLevelForFloor(c.floor) + "</span>";
  } else if (c.ctx === "arenaLive") {
    const ae=c.enemies.find(e=>e.arenaProfile),ap=ae&&ae.arenaProfile;
    sub='<span class="fPill">'+ic("swords",10)+'TEMPS RÉEL</span>'+(ap?'<span class="fPill">'+esc(ARENA_BUILDS[ap.kind]?.label||"Bot")+' · '+fmt(ap.power||arenaProfilePower(ap))+' P</span>':'');
  } else if(c.raidPracticeGO117){
    const t=c.practiceSpecialGO118,now=Date.now(),cfg=RAID_PRACTICE_SPECIAL_GO118[c.raidId];
    const status=t&&t.warning>0?('⚠ '+cfg.name+' · '+t.warning.toFixed(1)+' s'):t&&t.vulnerable>0?('VULNÉRABLE · '+t.vulnerable.toFixed(1)+' s'):'Prépare ta garde';
    sub='<span class="fPill">Phase '+(t?t.phase:1)+'/2</span><span class="fPill '+(t&&t.warning>0?'boss':'')+'">'+esc(status)+'</span>';
    const guard=document.getElementById('raidPracticeGuardStatusGO118');
    if(guard){const label=now<(c.practiceGuardUntil||0)?'Garde active · '+Math.ceil((c.practiceGuardUntil-now)/1000)+' s':now<(c.practiceGuardReady||0)?'Recharge · '+Math.ceil((c.practiceGuardReady-now)/1000)+' s':'Garde disponible';if(guard.textContent!==label)guard.textContent=label;}
  } else if (c.raidId) {
    sub = '<span class="fPill">Niveau ' + c.raidLevel + "</span>" +
      (c.raidId === "or" ? '<span class="fPill">Vague ' + (5 - c.pending) + "/5</span>"
        : '<span class="fPill">Ennemis ' + (total - alive) + "/" + total + "</span>");
  } else {
    sub = '<span class="fPill elite">' + ic("star", 10) + "Gardien · Épreuve" + "</span>";
  }
  if (lastSub !== sub) { arenaNodes.sub.innerHTML = sub; lastSub = sub; }
  const forest=forgeHomeScene&&c.ctx==="campaign"&&c.bg==="env_forest";
  if(arenaEl.classList.contains("grove300")!==forest)arenaEl.classList.toggle("grove300",forest);
  if(forest)clearing300(arenaNodes.forest,w,h,groundY);
  const bgUrl = forest?"none":'url("' + bgFor(c.bg) + '")';
  if (arenaNodes.bg.style.backgroundImage !== bgUrl) arenaNodes.bg.style.backgroundImage = bgUrl;
  // The Home arena backdrop already includes foreground and terrain. Keep
  // the fight on that painted ground, without a second layer of loose props.
  const dKey = forgeHomeScene ? 'forge-home:painted-scene' : c.bg + "|" + (c.ctx === "campaign" ? c.floor : c.raidId || c.ctx);
  if (lastDecor !== dKey) {
    arenaNodes.decor.innerHTML = forgeHomeScene ? '' : decorHTML(c.bg, c.floor || 1);
    lastDecor = dKey;
  }

  // smoothing toward the simulation snapshot
  // V154: slightly tighter visual follow reduces the last bit of skating without exposing simulation steps.
  P.hero += (c.heroX - P.hero) * (1-Math.pow(.84,elapsed281/16.667));
  const live = {};
  c.enemies.forEach((e) => {
    live[e.id] = 1;
    if (P.en[e.id] == null) P.en[e.id] = e.x;
    P.en[e.id] += (e.x - P.en[e.id]) * (1-Math.pow(.87,elapsed281/16.667));
  });
  Object.keys(P.en).forEach((id) => { if (!live[id]) delete P.en[id]; });

  const wt = WEAPON_TYPES[D.weapon] || WEAPON_TYPES.epee;
  const tgt = nearestVisualEnemyGO205(c.enemies);
  // the walk cycle now follows the same rule the movement does, so an archer
  // closing the gap is animated as walking rather than gliding
  const heroMoving = !!tgt && c.heroAttacking <= 0 && (tgt.x - c.heroX) > wt.range + 2;

  // best equipped rarity → aura
  let bestIdx = -1, auraRar = null;
  Object.values(S.equipped).forEach((it) => {
    if (it) { const i = equipRank(it.rarity); if (i > bestIdx) { bestIdx = i; auraRar = it.rarity; } }
  });
  const auraColor = (auraRar && auraRar !== "COMMUN") ? RARITY[auraRar].c : null;
  const weaponColor = S.equipped.arme ? RARITY[S.equipped.arme.rarity].c : WEAPON_SILVER;

  let html = "";

  // projectiles
  c.projs.forEach((p) => {
    const pa = ASSETS["proj_" + (p.kind || "arrow")];
    const projectedX=Number.isFinite(p.toX)?p.x+(p.toX-p.x)*.5*visualStep281/.033:p.x;
    const key=p.id==null?"":' data-projectile-go203="'+esc(String(p.id))+'"';
    html += pa
      ? '<div class="proj"'+key+' style="left:' + (projectedX * scale - 11) + "px;top:" + (groundY - 30 * vs) +
        'px;width:22px;height:10px;background:none;box-shadow:none"><img src="' + pa +
        '" style="width:100%;height:100%;object-fit:contain;display:block;filter:drop-shadow(0 0 5px ' +
        p.color + ')"></div>'
      : '<div class="proj"'+key+' style="left:' + (projectedX * scale - 5) + "px;top:" + (groundY - 26 * vs) + "px;" +
        "background:" + p.color + ";box-shadow:0 0 7px " + p.color + '"></div>';
  });

  // ---- hero ----
  {
    const size = uni;
    // Marche naturelle : aucun saut vertical. Le déplacement vient de heroX,
    // avec seulement un léger transfert de poids pour éviter l'effet de glisse.
    const heroTime281=visualTime281(c.heroAttacking);
    const walkPhase = t * 0.0115;
    const idle = forest||heroMoving ? 0 : Math.sin(t * 0.0036) * 0.8;
    const hop = 0;
    const tilt = heroMoving ? Math.sin(walkPhase) * 2.35 : Math.sin(t * 0.0030) * 0.8;
    const attackP = heroTime281 > 0 ? Math.max(0, Math.min(1, 1 - heroTime281 / ATTACK_WINDOW)) : 0;
    const lunge = heroTime281 > 0 ? Math.sin(attackP * Math.PI) * 9 : 0;
    const knock = c.heroHit > 0 ? -Math.min(5, c.heroHit * 16) : 0;
    const sc = 1;   // the hero holds one size: no breathing, no attack punch
    const auraPulse = 1 + Math.sin(t * 0.006) * 0.06;
    const hpPct = arenaHealthPercentGO203(c.heroHP,c.heroMaxHP);
    const visualWeapon = (S.equipped && S.equipped.arme) ? D.weapon : null;
    const team=forgeHomeScene&&c.ctx==="campaign"
      ?petTeamIdsGO123(S).map(id=>S.pets.find(p=>p?.id===id)):[];
    paintTeam283(arenaNodes.pets,team,P.hero*scale,groundY,size,forest,w,h);

    const stance=heroTime281>0?'strike':heroMoving?'stride':'idle';
    const heroSrc=RANGED_IDS.includes(D.weapon)?ASSETS.hero:spriteFrame("hero",heroTime281,t);
    const pose=attackFrames("hero").indexOf(heroSrc)+1;
    html += '<div class="unit" data-fighter-go141="hero" data-stance="'+stance+'" style="left:' + (P.hero * scale - size / 2) + 'px;top:' + (groundY - size) + 'px;' +
      'width:' + size + 'px;height:' + size + 'px;transform:translate(' + (forest?0:lunge + knock) + 'px,' + (idle + hop) + 'px);z-index:4">' +
      '<div class="ushadow" style="width:' + (size * 0.6) + 'px;left:' + (size * 0.2) + 'px;top:' + (size - 8) + 'px"></div>' +
      (auraColor ? '<div class="aura" style="left:' + (size * 0.05) + 'px;top:' + (size * 0.02) + 'px;width:' + (size * 0.9) + 'px;' +
        'height:' + (size * 0.94) + 'px;background:' + auraColor + '22;border-color:' + auraColor + '99;' +
        'transform:scale(' + auraPulse + ');box-shadow:0 0 14px ' + auraColor + '"></div>' : '') +

      (forest?knight301(heroMoving?P.hero*scale*100/size:0,t,attackP):'<div class="heroSkin238" style="transform:rotate('+tilt+'deg) scale('+sc+')"><img src="'+heroSrc+'" alt="">'+outfit238(S.equipped,pose)+'</div>')+
      (visualWeapon ? weaponHTML(visualWeapon, weaponColor, heroTime281 > 0, t, size) : '') +
      (heroTime281 > 0 && visualWeapon
        ? (RANGED_IDS.includes(visualWeapon)
            ? releaseHTML(heroTime281, size, weaponColor)
            : slashHTML(heroTime281, size))
        : '') +
      (c.heroHit > 0 ? sparkHTML(c.heroHit, 0.15, size, '#FF9A5A') : '') +
      '<div class="hpMini" style="top:-12px"><i style="width:' + hpPct + '%"></i></div>' +
      '</div>';
  }

  // ---- enemies ----
  c.enemies.filter((e) => e.alive || e.hitFlash > 0).forEach((e) => {
    const size = e.boss ? uni * 1.45 : (e.small ? uni * 0.5 : uni);
    const x = (P.en[e.id] != null ? P.en[e.id] : e.x) * scale;
    const phase = (x % 100) / 16;
    const idle = forest?0:Math.sin(t * 0.0045 + phase) * 2 + Math.sin(t * 0.0019 + phase) * 1;
    const tilt = Math.sin(t * 0.0045 + phase) * 2.4;
    const enemyTime281=visualTime281(e.attacking);
    const enemyAttackP = enemyTime281 > 0 ? Math.max(0, Math.min(1, 1 - enemyTime281 / ATTACK_WINDOW)) : 0;
    const lunge = (enemyTime281 > 0 ? -Math.sin(enemyAttackP * Math.PI) * 10 : 0) + (e.recoil > 0 ? visualTime281(e.recoil) * 44 : 0);
    const knock = e.hitFlash > 0 ? Math.min(5, e.hitFlash * 18) : 0;
    const hpPct = arenaHealthPercentGO203(e.hp,e.maxHP);
    html += '<div class="unit" data-fighter-go141="enemy-' + esc(String(e.id)) + '" data-stance="'+(enemyTime281>0?'strike':'idle')+'" style="' + (e.vanish > 0 ? "opacity:.22;filter:brightness(.4);" : "") +
      (e.tint ? "filter:drop-shadow(0 0 7px " + e.tint + ") saturate(1.5);" : "") +
      "left:" + (x - size / 2) + 'px;top:' + (groundY - size - (e.flying > 0 ? 44 * vs : 0)) + 'px;' +
      'width:' + size + 'px;height:' + size + 'px;transform:translate(' + (forest&&e.type.img==="boss_chefgobelin"?0:lunge + knock) + 'px,' + idle + 'px);z-index:3">' +
      '<div class="ushadow" style="width:' + (size * 0.6) + 'px;left:' + (size * 0.2) + 'px;top:' + (size - 8) + 'px"></div>' +
      (forest&&e.type.img==='boss_chefgobelin'?chief301(x*100/size,enemyAttackP,t):'<img src="' + (spriteFrame(e.type.img, enemyTime281) || ASSETS.enemy_goblin) + '" ' +
      'style="transform:scaleX(-1) rotate(' + tilt + 'deg)">') +
      (e.hitFlash > 0 ? sparkHTML(e.hitFlash, 0.15, size, '#FFFFFF') : '') +
      '<div class="hpMini foe" style="top:-12px"><i style="width:' + hpPct + '%;background:' +
      (e.boss ? "#E5484D" : "#ff7b3f") + '"></i></div>' +
      // Avoid stacked labels at melee range; all names remain in the roster.
      (!forgeHomeScene || e === forgeFocusEnemy
        ? '<div class="foeTag" style="color:' + THREAT_C[threatOf(c, e)] + '">' +
          esc(e.name || e.type.name) + "</div>"
        : '') +
      ((!forgeHomeScene || e === forgeFocusEnemy) ? (() => {
        return abilitiesOf(e).map((a) => {
          const st = a.state ? a.state(e) : "";
          return st ? '<div class="foeAbil" style="color:' + a.c + ";border-color:" + a.c + '">' + st + "</div>" : "";
        }).join("");
      })() : '') +
      '</div>';
  });

  // ---- skill VFX layer ----
  html += skillVfxHTML(c, scale, groundY, uni, vs);

  // ---- damage floats ----
  const now = Date.now();
  c.floats.forEach((f) => {
    const age = arenaFloatAgeGO183(f.born,now);
    if(age===null)return;
    const floatKey=arenaFloatKeyGO183(f);
    // CRITIQUE! / BLOCK! / ESQUIVE! headers over the number, per the sheet
    const lbl = f.text || (f.blocked ? "BLOCK !" : f.dodged ? "DODGE !" : f.crit ? "CRITIQUE !" : "");
    const lblCol = f.text ? f.color : f.blocked ? "#FF5A5F" : f.dodged ? "#4AA8FF" : "#FFC83D";
    const val = f.text || f.blocked || f.dodged ? "" : (f.heal ? "+" : "-") + fmt(f.val);
    html += '<div class="float"' + (f.crit&&!f.text&&!f.blocked&&!f.dodged?' data-critical-go206="1"':'') + ''+(floatKey===null?'':' data-float-go183="'+esc(floatKey)+'"')+' style="left:' + damageFloatLeftGO205(f.x,scale,w,f.crit) + 'px;top:' + (groundY - (52 + age * 46) * vs) + 'px;' +
      'width:80px;opacity:' + (1 - age) + ';transform:scale(' + (f.crit ? 1.16 : 1) + ')">' +
      (lbl ? '<span class="fLbl" style="color:' + lblCol + '">' + lbl + "</span>" : "") +
      (val ? '<span class="fVal" style="color:' + (f.heal ? "#57E07A" : f.color) +
        ";font-size:" + (f.crit ? 21 : 15) + 'px">' + val + "</span>" : "") + "</div>";
  });

  reconcileArenaGO141(arenaNodes.layer,html);

  // victory / defeat banner
  const flashing = floorFlash && Date.now() < floorFlash.until;
  if (!flashing && floorFlash) floorFlash = null;
  paintArenaBannerGO182(arenaNodes.banner,c,flashing?floorFlash:null,C);
}

/* Skill cooldown rings and the active-effect chips have to move every frame,
   so they are driven from the render loop rather than the DOM re-render. */
/* GO204: skip unchanged HUD writes while retaining the exact countdown display. */
function paintSkillCooldownGO204(el,arc,txt,left,frac){
 const offset=String(125.6*(1-frac)),label=left>0.05?(left>=10?left.toFixed(0):left.toFixed(1)):"",cooling=left>0.05;
 if(arc&&arc.getAttribute("stroke-dashoffset")!==offset)arc.setAttribute("stroke-dashoffset",offset);
 if(txt&&txt.textContent!==label)txt.textContent=label;
 if(el.classList.contains("cooling")!==cooling)el.classList.toggle("cooling",cooling);
}
function updateCombatHud() {
  const bar = document.getElementById("skillbar");
  if (bar) {
    bar.querySelectorAll(".slot[data-skill]").forEach((el) => {
      const id = el.dataset.skill;
      const left = combat && combat.skillCds ? Math.max(0, combat.skillCds[id] || 0) : 0;
      const max = (combat && combat.skillCdMax && combat.skillCdMax[id]) ||
        (SKILL_BY_ID[id] ? SKILL_BY_ID[id].cd : 1);
      const arc = el.querySelector(".cdArc");
      const txt = el.querySelector(".cdTxt");
      const frac = max > 0 ? Math.max(0, Math.min(1, left / max)) : 0;
      paintSkillCooldownGO204(el,arc,txt,left,frac);
    });
  }
  // an effect belongs to the skill that cast it, so it shows on that icon
  const live = {};
  [].concat(fxList(combat, "buffs"), fxList(combat, "debuffs")).forEach((b) => {
    const d = SKILL_BY_EFFKEY[b.key];
    if (d) live[d.id] = b.left;
  });
  document.querySelectorAll(".slot[data-skill]").forEach((el) => {
    const bub = el.querySelector(".fxBub");
    if (!bub) return;
    const left = live[el.dataset.skill];
    if (left > 0.05) {
      const t = left >= 10 ? Math.ceil(left) + "s" : left.toFixed(1) + "s";
      if (bub.textContent !== t) bub.textContent = t;
      if(bub.style.display!=="")bub.style.display = "";
    } else if (bub.style.display !== "none") {
      bub.style.display = "none";
    }
  });
}
let hudTick281=null,hudCombat281=null,hudBar281=null;
function rafLoop() {
  if(!document.hidden){
    drawArena();
    const bar=document.getElementById("skillbar");
    if(lastTick!==hudTick281||combat!==hudCombat281||bar!==hudBar281){
      updateCombatHud();
      hudTick281=lastTick;hudCombat281=combat;hudBar281=bar;
    }
  }
  requestAnimationFrame(rafLoop);
}

/* ---------------- SANCTUAIRE / FUSION ----------------
   Horizontal conversion system. No timer: a valid recipe resolves instantly.
   The Sanctuaire opens after the first Mega-Boss clear. Recipes use existing
   resources so this system does not create a second economy by itself. */
const SANCT_ING = {
  minerai:   { label: "Minerai", icon: "hammer", unit: "Minerai" },
  eclat:     { label: "Éclats", icon: "book", unit: "Éclats" },
  essence:   { label: "Essence", icon: "flame", unit: "Essence" },
};
const SANCT_RECIPES = [
  { id:"r1", a:"minerai", aq:100, b:"minerai", bq:100, out:"a1", qty:1, name:"Étincelle temporelle", secret:false },
  { id:"r2", a:"eclat", aq:20, b:"essence", bq:20, out:"a5", qty:1, name:"Convergence mystique", secret:false },
  { id:"r4", a:"eclat", aq:50, b:"essence", bq:50, out:"a30", qty:1, name:"Résonance parfaite", secret:true },
  { id:"r6", a:"minerai", aq:300, b:"eclat", bq:30, out:"seal", qty:1, name:"Sceau de stabilité", secret:false },
];
function sanctuaryUnlocked(st) {
  return !!(st && st.megaBossClears && Object.keys(st.megaBossClears).some((k) => st.megaBossClears[k]));
}
function sanctRecipeFor(a,b) {
  return SANCT_RECIPES.find((r) => (r.a===a && r.b===b) || (r.a===b && r.b===a)) || null;
}
function sanctNeedFor(r,key) {
  let n=0; if(r.a===key)n+=r.aq; if(r.b===key)n+=r.bq; return n;
}
function sanctFuse() {
  if (!sanctuaryUnlocked(S)) return {ok:false,msg:"Sanctuaire verrouillé"};
  const a=S.sanctuary.slotA, b=S.sanctuary.slotB;
  if(!a || !b) return {ok:false,msg:"Place deux ressources dans le cercle"};
  const r=sanctRecipeFor(a,b);
  if(!r) return {ok:false,msg:"Aucune réaction… Cette combinaison ne forme rien."};
  for(const k of Object.keys(SANCT_ING)) {
    const need=sanctNeedFor(r,k); if(need && (S[k]||0)<need) return {ok:false,msg:"Ressources insuffisantes"};
  }
  update((st)=>{
    for(const k of Object.keys(SANCT_ING)) { const need=sanctNeedFor(r,k); if(need) st[k]-=need; }
    if (r.out === "seal") st.sanctuary.stabilitySeals=(st.sanctuary.stabilitySeals||0)+r.qty;
    else st.accels[r.out]=(st.accels[r.out]||0)+r.qty;
    st.sanctuary.discovered[r.id]=true; st.sanctuary.fusions=(st.sanctuary.fusions||0)+1;
    st.sanctuary.slotA=null; st.sanctuary.slotB=null;
  });
  return {ok:true,recipe:r};
}
function sanctSetSlot(key) {
  if(!SANCT_ING[key]) return;
  update((st)=>{
    if(!st.sanctuary.slotA) st.sanctuary.slotA=key;
    else if(!st.sanctuary.slotB) st.sanctuary.slotB=key;
    else { st.sanctuary.slotA=st.sanctuary.slotB; st.sanctuary.slotB=key; }
  });
}
function sanctClearSlot(which){ update((st)=>{ if(which==='a') st.sanctuary.slotA=null; else st.sanctuary.slotB=null; }); }

/* =========================================================================
   UI — port of the app/ screens (expo-router) to a plain-DOM router
   ========================================================================= */
let route = "accueil";
// Preserve the compact Home "Plus" drawer across the 1s live HUD re-render.
let homeMoreOpen = false;
let goalDetailsOpen = false;
let renderQueued = false;
let raidResult = null;      // { raidId, won, reward } pending modal
let megaResult = null;      // first-clear state and Apple reward
let trialRunning = false;

/* Arena de simulation: laboratoire PvP local, sans récompenses ni données serveur.
   La population est synthétique tant que la télémétrie de vrais joueurs n'existe pas. */
let arenaSimCfg = { progression: "j7", ratio: "natural", build: "random", count: 100 };
let arenaSimResult = null;
let arenaMatrixResult = null;
let arenaMatrixProgress = null;
let arenaMatrixRun = null;

const TABS = [
  { id: "accueil",       label: "Accueil",       icon: "castle" },
  { id: "developpement", label: "Développement", icon: "tree" },
  { id: "parametres",    label: "Réglages",      icon: "gear" },
];
const TAB_IDS = TABS.map((t) => t.id);
const TIMER_SCREENS = ["accueil", "arbre", "familiers", "raid", "mega", "competences"];
function isTimerScreen() { return TIMER_SCREENS.includes(route); }

function nav(to) {
  if (to === "inventaire" || to === "personnage") to = "equipement";
  route = to;
  const sc = document.getElementById("screen");
  if (sc) sc.scrollTop = 0;
  render();
}
function scheduleRender() {
  if (renderQueued) return;
  renderQueued = true;
  requestAnimationFrame(() => { renderQueued = false; render(); });
}

/* ---------------- small html helpers ---------------- */
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function bar(pct, color, h) {
  h = h || 6;
  // `color` doubles as currentColor so the fill picks up its own bloom
  return '<div class="bar" style="height:' + h + 'px"><i style="width:' + Math.max(0, Math.min(100, pct)) +
    "%;background:linear-gradient(180deg," + shade(color, 14) + "," + color + ");color:" + color + '"></i></div>';
}
/* labelled meter used by the pity / mastery readouts (sheet §14) */
function meter(pct, color, label) {
  return '<div class="meter"><i style="width:' + Math.max(0, Math.min(100, pct)) +
    "%;background:linear-gradient(180deg," + shade(color, 16) + "," + color + ')"></i>' +
    (label ? "<span>" + label + "</span>" : "") + "</div>";
}
function btn(label, opts) {
  opts = opts || {};
  const cls = "btn " + (opts.cls || "") + (opts.small ? " sm" : "");
  return '<button class="' + cls + '"' + (opts.act ? ' data-act="' + opts.act + '"' : "") +
    (opts.arg !== undefined ? ' data-arg="' + esc(opts.arg) + '"' : "") +
    (opts.arg2 !== undefined ? ' data-arg2="' + esc(opts.arg2) + '"' : "") +
    (opts.primary ? ' data-primary="true"' : "") +
    (opts.dis ? " disabled" : "") +
    (opts.style ? ' style="' + opts.style + '"' : "") + ">" + label + "</button>";
}
function rtag(r) {
  const c = RARITY[r].c;
  return '<span class="tag" style="color:' + c + ";border-color:" + c + "88;background:linear-gradient(180deg," + c +
    "26," + c + '0d);box-shadow:0 0 9px ' + c + '3d,inset 0 1px 0 #ffffff1a">' + RARITY[r].label + "</span>";
}
function topbar(title, right) {
  return '<div id="topbar"><div class="back" data-act="back">' + ic("back", 15) +
    '</div><h2 class="title flex1">' + title + "</h2>" + (right || "") + "</div>";
}
function ratesTable(rates, nextRates, curLabel, nextLabel, order) {
  // Without a next-level column this is just eight name/value pairs, so it
  // pairs up into two columns and costs half the height.
  const twoUp = !nextRates;
  let h = '<div class="rateBox' + (twoUp ? " twoUp" : "") + '"><div class="rateHead"><span class="nm">Rareté</span><b>' +
    curLabel + "</b>" + (nextRates ? "<b>" + nextLabel + '</b><b style="color:' + C.green + '">Gain</b>' : "") + "</div>";
  if (twoUp) h += '<div class="rateCols">';
  (order || RARITY_ORDER).forEach((r) => {
    const cur = rates[r], nxt = nextRates ? nextRates[r] : cur, delta = nxt - cur;
    if (cur < 0.05 && nxt < 0.05) return;
    h += '<div class="rateRow"><span class="nm"><i class="rdot" style="background:' + RARITY[r].c +
      ";color:" + RARITY[r].c + '"></i>' + RARITY[r].label + "</span>" +
      "<b>" + cur.toFixed(cur < 10 ? 1 : 0) + "%</b>" +
      (nextRates ? '<b style="color:' + RARITY[r].c + '">' + nxt.toFixed(nxt < 10 ? 1 : 0) + "%</b>" +
        '<b style="color:' + (delta >= 0.05 ? C.green : delta <= -0.05 ? C.red : C.textMute) + '">' +
        (Math.abs(delta) < 0.05 ? "—" : (delta >= 0.05 ? "+" : "") + delta.toFixed(1) + "%") + "</b>" : "") +
      "</div>";
  });
  return h + (twoUp ? "</div>" : "") + "</div>";
}

/* ---------------------------- info popups ---------------------------------
   Same shape as the Arbre's node popup: what it is, what it does, and where it
   comes from. Anything the player can see a number for should be able to
   explain itself without guesswork.
   -------------------------------------------------------------------------- */
const RESOURCE_INFO = {
  gold:      { icon: "gold", c: "#F5C542", label: "Or", get: (s) => s.gold,
    desc: "Sert uniquement à payer les améliorations de Forge, le seul puits d'Or du jeu.",
    from: ["Étages — petite source régulière", "Raid Or — source principale", "Récolte automatique", "Vente directe des équipements forgés"] },
  gems:      { icon: "gem", c: "#FF4D8D", label: "Rubis", get: (s) => s.gems,
    desc: "Monnaie premium : offres de la Boutique et emplacements d'Œuf supplémentaires.",
    from: ["Accomplissements : 1 rubis par récompense gratuite réclamée", "Paliers d’Ascension", "Bonus Premium concernés"] },
  minerai:   { icon: "minerai", c: "#4A90D9", label: "Minerai", get: (s) => s.minerai,
    desc: "Sert à forger de l'équipement.",
    from: ["Raid Minerai", "Récolte automatique"] },
  eclat:     { icon: "eclat", c: "#C79BFF", label: "Points de Compétence", get: (s) => s.eclat,
    desc: "Sert à invoquer des Compétences. Une invocation coûte " + skillSummonCost(S) + " points." + ((S.economyDebt && S.economyDebt.eclat) ? " Rééquilibrage en cours : les prochains Éclats remboursent d’abord " + fmt(S.economyDebt.eclat) + " Éclats historiques." : ""),
    from: ["Raid Compétence", "Récolte automatique — 25 % d'une entrée par heure"] },
  essence:   { icon: "essence", c: "#FFC29B", label: "Essence animale", get: (s) => s.essence,
    desc: "Sert à invoquer des œufs de Familier. Une invocation coûte " + PET_SUMMON_COST + " Essence." + ((S.economyDebt && S.economyDebt.essence) ? " Rééquilibrage en cours : les prochaines Essences remboursent d’abord " + fmt(S.economyDebt.essence) + " Essences historiques." : ""),
    from: ["Raid Familier", "Récolte automatique — 25 % d'une entrée par heure"] },
  apples:    { icon: "paw", c: "#8ED05A", label: "Pommes", get: (s) => s.apples || 0,
    desc: "Sert à améliorer le niveau des Familiers. Une récompense de première victoire uniquement.",
    from: ["Première victoire contre chaque Méga-Boss",
      "Remboursement des doublons fusionnés et de l’Ascension Familier"] },
  pa:        { icon: "pa", c: "#FFD65E", label: "Points de Statistique", get: (s) => s.statPoints,
    desc: "S'attribuent librement entre Santé, Dégâts, Chance critique et Réduction critique.",
    from: ["Réserve historique de points, plus aucun gain par niveau"] },
  pe:        { icon: "chart", c: "#3FCFD6", label: "Points d'Évolution", get: (s) => s.pe,
    desc: "Seule ressource de l'Arbre personnel : ouvre un nœud, puis paie chacun de ses niveaux suivants.",
    from: ["Raid Évolution — seule source, jamais la Récolte automatique"] },
  key:       { icon: "key", c: "#E8B44A", label: "Clés de Raid", get: (s) => s.universalKeys,
    desc: "Une clé est consommée uniquement après une victoire en Raid. En cas de défaite ou d’abandon, elle est conservée. La Récolte automatique n'en consomme aucune.",
    from: ["Recharge quotidienne", "Publicité", "Nœuds « Clé de Raid » de l'Arbre"] },
};
const STAT_INFO = {
  maxhp:      { label: "PV Max", c: "#E5484D", icon: "heart", get: () => fmt(D.maxHP),
    desc: "Points de vie totaux. Tomber à zéro fait échouer la vague en cours.",
    from: ["Points de Santé (+20 / point)", "Équipement (Casque, Armure, Chaussures)", "Familier actif", "Forge"] },
  damage:     { label: "Dégâts", c: "#F0883E", icon: "flame", get: () => fmt(D.damage),
    desc: "Dégâts d'une attaque de base, avant critique.",
    from: ["Points de Dégâts (+2,2 / point)", "Équipement (Arme, Gants, Anneau)", "Familier actif", "Forge", "Maîtrises"] },
  atkspeed:   { label: "Vitesse d'attaque", c: "#F5C542", icon: "bolt", get: () => D.attackSpeed.toFixed(2),
    desc: "Nombre d'attaques par seconde.", from: ["Bonus d'équipement", "Familier Électrique (+8 %)"] },
  movespeed:  { label: "Vitesse de déplacement", c: "#3FCFD6", icon: "haste", get: () => fmt(D.moveSpeed),
    desc: "Vitesse d'approche vers l'ennemi au début de chaque vague.", from: ["Bonus d'équipement"] },
  crit:       { label: "Chance Critique", c: "#F5C542", icon: "target", get: () => D.critChance.toFixed(1) + "%",
    desc: "Probabilité qu'une attaque soit critique. Plafonnée à " + CRIT_CHANCE_CAP + " %.",
    from: ["Points de Chance Critique (+0,2 / point)", "Bonus d'équipement"] },
  critmult:   { label: "Dégâts Critiques", c: "#FF5AA0", icon: "sparkle", get: () => "x" + D.critMult.toFixed(2),
    desc: "Multiplicateur appliqué aux dégâts lors d'un coup critique.", from: ["Bonus d'équipement"] },
  critred:    { label: "Réduction Critique", c: "#4A90D9", icon: "shield", get: () => D.critRed.toFixed(1) + "%",
    desc: "Réduit la probabilité que les ennemis te touchent en critique. Plafonnée à " + CRIT_RED_CAP + " %.",
    from: ["Points de Réduc. Crit (+0,3 / point)"] },
  dmgred:     { label: "Réduction de Dégâts", c: "#4A90D9", icon: "shield", get: () => D.dmgRed.toFixed(1) + "%",
    desc: "Réduit tous les dégâts subis.", from: ["Aucune source active"] },
  regen:      { label: "Régénération", c: "#3FB950", icon: "heal", get: () => D.regen.toFixed(2) + "%/s",
    desc: "Pourcentage de tes PV max régénéré chaque seconde en combat.", from: ["Aucune source active"] },
  lifesteal:  { label: "Vol de Vie", c: "#3FA7FF", icon: "droplet", get: () => D.lifesteal.toFixed(2) + "%",
    desc: "Part des dégâts infligés qui te sont rendus en PV.", from: ["Bonus d'équipement"] },
  bossdmg:    { label: "Dégâts Boss", c: "#E5484D", icon: "skull", get: () => "+" + D.bossDmg.toFixed(0) + "%",
    desc: "Dégâts supplémentaires contre les Boss et les Élites.", from: ["Aucune source active"] },
  block:      { label: "Chance de blocage", c: "#72A7E8", icon: "shield", get: () => D.blockChance.toFixed(1) + "%",
    desc: "Chance de bloquer une attaque ennemie.", from: ["Bonus d'équipement"] },
  doubleatk:  { label: "Double attaque", c: "#F5C542", icon: "swords", get: () => D.doubleAtk.toFixed(1) + "%",
    desc: "Chance qu'une attaque de base frappe une seconde fois.", from: ["Bonus d'équipement"] },
  melee:      { label: "Dégâts mêlée", c: "#F0883E", icon: "sword", get: () => "+" + D.meleeDmg.toFixed(1) + "%",
    desc: "Bonus de dégâts quand ton arme est utilisée au corps à corps.", from: ["Bonus d'équipement"] },
  ranged:     { label: "Dégâts distance", c: "#8FEFF4", icon: "forward", get: () => "+" + D.rangedDmg.toFixed(1) + "%",
    desc: "Bonus de dégâts pour les attaques à distance.", from: ["Bonus d'équipement"] },
  skilldmg:   { label: "Dégâts des Compétences", c: "#C79BFF", icon: "eclat", get: () => "+" + D.skillDmgBonus.toFixed(1) + "%",
    desc: "Augmente les dégâts infligés par tes compétences actives.", from: ["Arbre personnel", "Bonus d'équipement"] },
  skillcd:    { label: "Recharge Compétences", c: "#B15CF6", icon: "clock", get: () => "-" + D.skillCdCut.toFixed(1) + "%",
    desc: "Réduit le temps de recharge de tes compétences actives.", from: ["Bonus d'équipement"] },
  weapon:     { label: "Arme", c: "#EDE9F5", icon: "sword", get: () => WEAPON_TYPES[D.weapon].name,
    desc: "Type d'arme équipée. Il détermine la portée, la cadence et le style d'attaque.",
    from: ["Arme équipée — chaque type a sa portée et sa vitesse"] },
};
function showInfoModal(title, icon, col, value, desc, from) {
  openModal(
    '<div class="row gap10" style="margin-bottom:11px">' +
      '<div class="imini" style="width:42px;height:42px;background:linear-gradient(180deg,' + col + '33,' + col +
        '0f);border-color:' + col + '80">' + ic(icon, 23) + "</div>" +
      '<div class="flex1"><div class="mute tiny b">ACTUEL</div>' +
        '<div class="bb" style="font-size:19px;color:' + col + '">' + value + "</div></div></div>" +
    '<div class="notice" style="border-left-color:' + col + '">' + esc(desc) + "</div>" +
    (from && from.length
      ? '<div class="mt10"><div class="mute tiny b" style="letter-spacing:.6px;margin-bottom:6px">PROVENANCE</div>' +
        from.map((l) => '<div class="row gap6 tiny b mt4" style="color:var(--textDim)">' +
          ic("chevron", 9) + esc(l) + "</div>").join("") + "</div>"
      : "") +
    '<div class="mt12">' + btn("Fermer", { cls: "dark", small: true, act: "closeModal" }) + "</div>",
    title);
}
function showResourceInfo(key) {
  const r = RESOURCE_INFO[key];
  if (r) showInfoModal(r.label, r.icon, r.c, fmt(r.get(S)), r.desc, r.from);
}
function showStatInfo(key) {
  const t = STAT_INFO[key];
  if (t) showInfoModal(t.label, t.icon, t.c, t.get(), t.desc, t.from);
}

/* ---------------- toast + modal ---------------- */
let toastTimer = null;
let powerDeltaPending = 0, powerDeltaTimer = null;
function queuePowerDelta(delta) {
  if (!Number.isFinite(delta) || !delta) return;
  powerDeltaPending += Math.round(delta);
  clearTimeout(powerDeltaTimer);
  powerDeltaTimer = setTimeout(() => {
    const value = powerDeltaPending; powerDeltaPending = 0;
    const old = document.getElementById("powerDelta"); if (old) old.remove();
    const el = document.createElement("div");
    el.id = "powerDelta"; el.className = "powerDelta " + (value > 0 ? "up" : "down");
    el.innerHTML = '<small>Puissance</small>' + (value > 0 ? "+" : "") + fmt(value);
    document.body.appendChild(el);
    setTimeout(() => { if (el.parentNode) el.remove(); }, 1950);
  }, 90);
}
function toast(msg, ok, sub, icon) {
  const old = document.getElementById("toast");
  if (old) old.remove();
  const el = document.createElement("div");
  el.id = "toast";
  el.className = "nban " + (ok ? "green" : "gold");
  el.innerHTML = ic(icon || (ok ? "check" : "cross"), 20) +
    '<div><div class="nt">' + esc(msg) + "</div>" +
    (sub ? '<div class="ns">' + esc(sub) + "</div>" : "") + "</div>";
  document.getElementById("app").appendChild(el);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { const t = document.getElementById("toast"); if (t) t.remove(); }, 1700);
}
/* framed dialog: optional gold title bar + close chip, body below (sheet §6) */
/* Sections used to collapse behind a toggle. Nothing hides now: the header
   stays as a divider and the body is always on screen, so every screen reads at
   a glance and nothing costs an extra click to reach. */
function fold(key, title, body, style) {
  return '<section class="fold" data-fold="' + key + '"' +
    (style ? ' style="' + style + '"' : "") + '><div class="foldT">' + title + "</div>" + body + "</section>";
}
function openModal(html, title) {
  closeModal();
  const ov = document.createElement("div");
  ov.id = "overlay";
  ov.innerHTML = '<div class="card frame">' +
    (title ? '<div class="mhead"><span class="mt">' + title + '</span>' +
      '<div class="mx" data-act="closeModal">' + ic("cross", 10) + "</div></div>" : "") +
    '<div class="mbody">' + html + "</div></div>";
  ov.addEventListener("click", (e) => { if (e.target === ov) closeModal(); });
  document.getElementById("app").appendChild(ov);
}
function isHarvestOpen() {
  const ov = document.getElementById("overlay");
  return !!(ov && ov.getAttribute("data-modal") === "harvest");
}
function refreshHarvestModal() {
  const ov = document.getElementById("overlay");
  if (!ov) return;
  const body = ov.querySelector(".mbody");
  if (body) body.innerHTML = harvestModalHTML();
  if (typeof queueDecisionHierarchyV30 === "function") queueDecisionHierarchyV30();
}
function closeModal() {
  const ov = document.getElementById("overlay");
  if (ov) ov.remove();
}
/* a rate can legitimately be fractional (12.5 Compétence/h), so keep one
   decimal below 100 and drop it once the number is big enough not to care */
function fmtRate(v) {
  if (v >= 100) return fmt(Math.round(v));
  return (Math.round(v * 10) / 10).toString().replace(".", ",");
}
function harvestHoursLabelGO147(hours){return Number(hours).toLocaleString("fr-FR",{maximumFractionDigits:2});}
function harvestModalHTML() {
  const h = S.harvest, cap = harvestCapSeconds(S), eff = harvestEfficiency(S);
  const rates = harvestRates(S);
  const full = h.secs >= cap;
  const pct = Math.min(100, (h.secs / cap) * 100);

  const row = (icon, col, label, amount, rate) =>
    '<div class="itemRow" style="border-left-color:' + col + '">' +
      '<div class="imini" style="width:30px;height:30px;border-color:' + col + '80">' + ic(icon, 17) + "</div>" +
      '<div class="flex1"><div class="b small">' + label + "</div>" +
        '<div class="mute tiny b">' + fmtRate(rate) + " / heure</div></div>" +
      '<div class="bb" style="font-size:15px;color:' + col + '">+' + fmt(Math.floor(amount)) + "</div>" +
    "</div>";

  return '<div class="between tiny b" style="margin-bottom:5px">' +
      '<span class="mute">Temps accumulé</span>' +
      '<span style="color:' + (full ? "var(--goldLit)" : "var(--textDim)") + '">' +
        fmtDur(Math.floor(h.secs)) + " / " + harvestHoursLabelGO147(afkCapHours(S)) + " h</span></div>" +
    '<div style="margin-bottom:10px">' + meter(pct, full ? C.gold : C.blue,
      full ? "Réserve pleine" : Math.round(pct) + "%") + "</div>" +

    '<div class="row gap6" style="margin-bottom:12px">' +
      '<div class="card flex1 center" style="padding:8px 6px">' +
        '<div class="mute tiny b">AUTONOMIE</div>' +
        '<div class="bb" style="font-size:15px;color:var(--blueLit)">' + harvestHoursLabelGO147(afkCapHours(S)) + " h</div>" +
        '<div class="mute tiny">durée max de stockage</div></div>' +
      '<div class="card flex1 center" style="padding:8px 6px">' +
        '<div class="mute tiny b">EFFICACITÉ</div>' +
        '<div class="bb" style="font-size:15px;color:#8FEFF4">+' + eff + "%</div>" +
        '<div class="mute tiny">quantité produite</div></div>' +
    "</div>" +

    '<div class="sect" style="margin:0 0 8px">Ressources accumulées</div>' +
    row("minerai", "#4A90D9", "Minerai", h.minerai, rates.minerai) +
    row("essence", "#F0883E", "Essence animale", h.essence, rates.essence) +
    row("eclat", "#B15CF6", "Points de Compétence", h.eclat, rates.eclat) +
    row("gold", "#F5C542", "Or", h.gold, rates.gold) +

    (full ? '<div class="notice center mt8 tiny b" style="color:var(--goldLit)">' +
      "Réserve pleine — réclame pour relancer la production</div>" : "") +

    '<div class="mt10">' + btn(ic("check", 14) + "RÉCLAMER",
      { cls: "green", act: "harvestClaim", dis: harvestIsEmpty(S) }) + "</div>";
}

/* Nothing here is reversible, so the dialog spells out every consequence and
   the confirm button is deliberately the second step, not the first. */
function showRaidAscendModal(rid) {
  if (!canAscendRaid(S, rid)) return;
  const meta = RAIDS[rid], r = S.raids[rid];
  const line = (icon, col, label, val) =>
    '<div class="kv"><span class="dim row gap6">' + ic(icon, 11) + esc(label) + "</span>" +
    '<b style="color:' + col + '">' + esc(val) + "</b></div>";
  openModal(
    '<div class="center" style="margin-bottom:10px">' +
      '<div class="bb" style="font-size:22px;color:var(--goldLit);letter-spacing:2px">★</div>' +
      '<div class="mute tiny b mt4">' + raidStars(S, rid) + " ★ → " + (raidStars(S, rid) + 1) + " ★</div></div>" +
    '<div class="notice" style="border-left-color:' + meta.color + '">' +
      esc(meta.name) + " repart au niveau 1.</div>" +
    '<div class="sect" style="margin:12px 0 6px">Réinitialisé</div>' +
    line("cross", "var(--redLit)", "Niveau du raid", r.level + " → 1") +
    '<div class="sect" style="margin:12px 0 6px">Conservé</div>' +
    line("check", "var(--greenLit)", "Clés de ce raid", String(r.keys)) +
    line("check", "var(--greenLit)", "Record", String(r.record)) +
    line("check", "var(--greenLit)", "Les quatre autres raids", "intacts") +
    '<div class="notice center mt10 tiny b" style="color:var(--redLit);border-left-color:var(--red)">' +
      "Cette action est définitive.</div>" +
    '<div class="col gap6 mt10">' +
      btn(ic("star", 14) + "Ascensionner " + esc(meta.name), { cls: "purple", small: true,
        act: "ascendRaidDo", arg: rid }) +
      btn("Annuler", { cls: "dark", small: true, act: "closeModal" }) + "</div>",
    "Ascension · " + esc(meta.name));
}
function showAscendModal(sys) {
  if (!ASCENSION[sys] || !canAscend(S, sys)) return;
  const p = ascensionPreview(S, sys);
  const line = (icon, col, label, val) =>
    '<div class="kv"><span class="dim row gap6">' + ic(icon, 11) + esc(label) + "</span>" +
    '<b style="color:' + col + '">' + esc(val) + "</b></div>";
  openModal(
    '<div class="center" style="margin-bottom:10px">' +
      '<div class="bb" style="font-size:22px;color:var(--goldLit);letter-spacing:2px">★'.repeat(1) +
      '</div><div class="mute tiny b mt4">' + p.stars + " ★ → " + p.nextStars + " ★</div></div>" +
    '<div class="notice" style="border-left-color:#B15CF6">' + esc(p.gain) +
      ' — base permanente ' + p.baseNow + "% → <b>" + p.baseAfter + "%</b></div>" +
    /* Section 3 defines the first star and nothing beyond it, so the multiplier
       holds rather than being invented. That leaves a trap: a second Ascension
       would wipe everything and grant no extra power. Say so plainly instead of
       letting the player find out afterwards. */
    (p.baseAfter === p.baseNow
      ? '<div class="notice mt6" style="border-left-color:var(--red);color:var(--redLit)">' +
        "Aucun gain de puissance supplémentaire n'est défini au-delà de la première " +
        "étoile. Cette Ascension réinitialiserait tout sans rien ajouter.</div>"
      : "") +
    '<div class="sect" style="margin:12px 0 6px">Réinitialisé</div>' +
    p.reset.map((r) => line("cross", "var(--redLit)", r[0], r[1])).join("") +
    '<div class="sect" style="margin:12px 0 6px">Conservé</div>' +
    p.keep.map((r) => line("check", "var(--greenLit)", r[0], r[1])).join("") +
    '<div class="notice center mt10 tiny b" style="color:var(--redLit);border-left-color:var(--red)">' +
      "Cette action est définitive.</div>" +
    '<div class="col gap6 mt10">' +
      btn(ic("star", 14) + "Confirmer l'Ascension", { cls: "purple", act: "ascendDo", arg: sys }) +
      btn("Annuler", { cls: "dark", small: true, act: "closeModal" }) + "</div>",
    "Ascension " + p.label);
}

function showHarvestModal() {
  openModal(harvestModalHTML(), "Récolte automatique");
  const ov = document.getElementById("overlay");
  if (ov) ov.setAttribute("data-modal", "harvest");
}

/* The upgrade sheet answers "what does this buy me?" before it asks for the
   gold. The rarity table used to sit permanently on the home panel, where it
   was reference material nobody reads twice; here it is the whole point --
   current rates against the ones the next level unlocks. The confirm at the
   foot is the only place the upgrade actually fires. */
function showForgeUpgrade() {
  const lv = S.forge.level;
  const atMax = lv >= RULES.FORGE_MAX;
  const cost = forgeUpgCostFor(S);
  const time = forgeUpgTimeFor(S);
  const goldOk = S.gold >= cost;
  const busy = S.forge.upgradeEnd > Date.now();
  const cut = Math.min(FORGE_COST_CUT_CAP, Math.abs(treeSum(S, "forgeCost")));
  const cur = gateForgeRates(getRates("forge", lv, S.ascension, starsOf(S, "forge")), lv);
  const nxt = atMax ? null
    : gateForgeRates(getRates("forge", lv + 1, S.ascension, starsOf(S, "forge")), lv + 1);

  let action, note = "";
  if (atMax) {
    action = btn("Forge au niveau maximum", { cls: "ghost", small: true, dis: true });
  } else if (busy) {
    action = btn(ic("clock", 13) + "Amélioration en cours", { cls: "ghost", small: true, dis: true });
    note = "Termine ou accélère l'amélioration en cours depuis l'Accueil.";
  } else if (!goldOk) {
    action = btn(ic("hammer", 13) + "Améliorer · " + fmt(cost) + " Or", { small: true, dis: true });
    note = "Il te manque " + fmt(cost - S.gold) + " Or — tente le Raid Or.";
  } else {
    action = btn(ic("hammer", 14) + "Améliorer · " + fmt(cost) + " Or",
      { cls: "green", small: true, act: "forgeUpgrade" });
  }

  openModal(
    '<div class="center" style="margin-bottom:6px">' + ic("hammer", 28) + "</div>" +
    '<div class="modalT center" style="color:var(--goldLit)">NIV.' + lv +
      (atMax ? "" : ' <span style="color:var(--textMute)">→</span> NIV.' + (lv + 1)) + "</div>" +
    '<div class="dim tiny center" style="margin:3px 0 7px">' +
      (atMax ? "La Forge ne peut plus progresser."
        : "Chaque niveau améliore les taux de rareté de tout ce que tu forges.") + "</div>" +

    (atMax ? "" :
      '<div class="mute tiny b center" style="letter-spacing:.5px;margin-bottom:2px">CE QUE CE NIVEAU CHANGE</div>' +
      ratesTable(cur, nxt, "Niv." + lv, "Niv." + (lv + 1), EQUIP_RARITY_ORDER)) +

    '<div class="card mt6" style="padding:7px 9px">' +
      (atMax ? "" :
        '<div class="kv"><span class="dim">Coût</span><b class="row gap4" style="color:' +
          (goldOk ? "var(--goldLit)" : "var(--textMute)") + '">' + ic("gold", 12) + fmt(cost) + "</b></div>" +
        (cut > 0 ? '<div class="kv"><span class="dim">Réduction de l\'Arbre</span><b style="color:var(--greenLit)">−' +
          cut + "%</b></div>" : "") +
        '<div class="kv"><span class="dim">Durée</span><b class="row gap4">' + ic("clock", 12) +
          (time <= 0 ? "Instantané" : fmtTime(time)) + "</b></div>") +
    "</div>" +

    '<div class="mt8">' + action + "</div>" +
    (note ? '<div class="mute tiny center mt6" style="line-height:1.45">' + note + "</div>" : "") +
    '<div class="mt6">' + btn("Fermer", { cls: "ghost", small: true, act: "closeModal" }) + "</div>",
    "Améliorer la Forge");
}
/* ---------------- HUD ---------------- */
function renderHUD() {
  const hud = document.getElementById("hud");
  hud.innerHTML =
    '<div class="pbox" data-act="go" data-arg="heros" title="Héros · Points de statistiques">' +
      '<div class="avatar"><img src="' + ASSETS.hero + '"></div>' +
      '<div class="flex1" style="margin-left:8px">' +
        '<div class="row gap6"><span class="pname flex1">' + esc(S.playerName) + "</span>" +
          '<span class="power">' + ic("swords", 11) + fmt(S.power) + "</span>" +
          (S.statPoints > 0 ? '<span class="dot" style="position:static;flex:0 0 auto" title="Points de statistiques disponibles"></span>' : "") + "</div>" +
        '<div class="mute tiny mt6">Forge · niv. '+fmt(S.forge.level)+' · '+esc(typeof window.__srCampaignLabel==="function"?window.__srCampaignLabel(S.recordFloor):"Étage "+S.recordFloor)+'</div>'+ 
      "</div></div>" +
    '<div class="col gap6" style="align-items:flex-end">' +
      '<div class="row gap4">' +
        '<div class="curr" data-act="resInfo" data-arg="gold" style="cursor:pointer">' + ic("gold", 15) + "<b>" + fmt(S.gold) + "</b>" +
          '<span class="plus" data-act="go" data-arg="raid">' + ic("plus", 10) + "</span></div>" +
        '<div class="curr" data-act="resInfo" data-arg="gems" style="cursor:pointer">' + ic("gem", 15) + "<b>" + fmt(S.gems) + "</b>" +
          '<span class="plus" data-act="go" data-arg="boutique">' + ic("plus", 10) + "</span></div>" +
      "</div>" +
      '<div class="row gap4 homeShortcuts243">' +
        '<div class="curr" data-act="resInfo" data-arg="minerai" style="cursor:pointer">' + ic("minerai", 15) + "<b>" + fmt(S.minerai) + "</b>" +
          '<span class="plus" data-act="go" data-arg="accueil">' + ic("plus", 10) + "</span></div>" +
        '<div class="hudBtn' + (harvestNotify(S) ? " ready" : "") + '" role="button" aria-label="Récolte automatique" data-act="harvest" title="Récolte automatique">' +
          ic("moon", 14) + (harvestNotify(S) ? '<span class="dot"></span>' : "") + "</div>" +
        '<div class="hudBtn" role="button" aria-label="Chat Monde" data-act="go" data-arg="chat" title="Chat Monde">' + ic("chat", 14) + "</div>" +
        '<div class="menuBtn" data-act="go" data-arg="parametres">' + ic("menu", 15) + "</div>" +
      "</div>" +
    "</div>";
}

/* ---------------- tabs ---------------- */
function renderTabs() {
  const el = document.getElementById("tabs");
  const active = TAB_IDS.includes(route) ? route : null;
  el.innerHTML = TABS.map((t) => {
    let badge = false;
    if (t.id === "developpement") badge = S.eclat >= skillSummonCost(S) || (!S.tree.active && TREE_NODES.some((n) => treeCanBuy(S, n)));
    if (t.id === "equipement") badge = S.inventory.length > 0 || S.statPoints > 0;
    if (t.id === "accueil") badge = false;
    const label=({accueil:"Accueil",developpement:"Progression",parametres:"Menu"})[t.id]||t.label;
    return '<button type="button" class="tab' + (active === t.id ? ' on" aria-current="page' : '') +
      '" aria-label="' + esc(label) + '" data-act="go" data-arg="' + t.id + '">' +
      ic(t.icon, 21) + '<span hidden>' + esc(label) + '</span>' +
      (badge ? '<span class="dot" aria-hidden="true"></span>' : '') + '</button>';
  }).join("");
}
