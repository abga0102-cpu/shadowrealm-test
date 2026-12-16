/* Combat Animation V169
   Consolidated locomotion + planted-foot articulated walk + weapon choreography.
   Replaces V168 with continuous swing-foot rotation at lift-off and landing.
   Visual-only: combat speed, range, damage, cooldowns, rewards, progression and saves untouched.
*/
(function(){
  "use strict";
  if(typeof drawArena!=="function"||typeof weaponHTML!=="function")return;

  const VISUAL_ATTACK=0.28;
  const baseDraw169=drawArena;
  const heroState={init:false,lastLogical:0,travel:0,visual:0,dir:0,phase:0,moving:false};
  const enemyState=new Map();
  let visualCombatGO164=null;
  function fighterNodesGO164(units){
    return new Map(units.map(unit=>[unit.getAttribute("data-fighter-go141"),unit]).filter(pair=>pair[0]));
  }
  const PROFILES={
    hero:{upperBottom:40,splitTop:58,leftEnd:53,rightStart:47,step:0.040,lift:0.017},
    goblin:{upperBottom:43,splitTop:60,leftEnd:55,rightStart:45,step:0.036,lift:0.015},
    orc:{upperBottom:39,splitTop:57,leftEnd:54,rightStart:46,step:0.038,lift:0.014},
    skeleton:{upperBottom:42,splitTop:58,leftEnd:51,rightStart:49,step:0.043,lift:0.020}
  };

  function clamp01(v){return Math.max(0,Math.min(1,v));}
  function smooth01(v){v=clamp01(v);return v*v*(3-2*v);}
  function attackP(left){const n=Number(left||0);return n>0?clamp01(1-n/VISUAL_ATTACK):0;}
  function profileForEnemy(e,img){
    const t=e&&e.type||{};
    const k=[t.img,t.id,t.key,t.name,e&&e.img,e&&e.key,e&&e.name,e&&e.kind,e&&e.sprite,img&&img.src]
      .filter(Boolean).join(" ").toLowerCase();
    if(k.includes("goblin"))return PROFILES.goblin;
    if(k.includes("orc"))return PROFILES.orc;
    if(k.includes("skeleton")||k.includes("squelette"))return PROFILES.skeleton;
    return null;
  }
  function isHeroUnit(unit){
    if(!unit)return false;
    if(String(unit.style.zIndex||"")==="4")return true;
    const hp=unit.querySelector(":scope > .hpMini");
    return!!(hp&&!hp.classList.contains("foe"));
  }
  function handForP(p){
    if(typeof HERO_HAND==="undefined"||!HERO_HAND.length)return{x:0.61,y:0.62,rot:24};
    if(p<0.18)return HERO_HAND[0];
    const q=clamp01((p-0.18)/0.82),n=Math.max(1,HERO_HAND.length-1);
    return HERO_HAND[1+Math.min(n-1,Math.floor(q*n))]||HERO_HAND[0];
  }
  function rangedHand(weapon,p){
    if(weapon==="arc")return{x:0.66+Math.min(1,p/0.35)*0.06,y:0.57-Math.min(1,p/0.35)*0.09,rot:-13};
    if(weapon==="arbalete")return{x:0.69,y:0.54,rot:-7};
    return{x:0.64,y:0.52,rot:-27};
  }
  // Blend successive logical steps without continuing across teleports.
  function walkX281(st,x){
    if(!st.init||st.step281!==lastTick||st.goal281!==x){
      st.from281=st.init&&combat?.status==="fight"?(st.goal281??x):x;
      st.step281=lastTick;
      st.goal281=x;
    }
    if(Math.abs(x-st.from281)>18)return x;
    return st.from281+(x-st.from281)*visualStep281/.033;
  }
  function gaitPhase(st,logicalX,strideWorld,teleportWorld,active){
    if(!st.init){st.init=true;st.lastLogical=logicalX;st.visual=logicalX;st.travel=0;st.dir=0;st.phase=0;}
    const dx=logicalX-st.lastLogical;st.lastLogical=logicalX;
    if(Math.abs(dx)>teleportWorld){st.visual=logicalX;st.travel=0;st.dir=0;st.phase=0;st.moving=false;return{x:logicalX,phase:0,moving:false,dir:0,teleport:true};}
    if(Math.abs(dx)>0.0005){
      const dir=dx>0?1:-1;
      if(st.dir&&dir!==st.dir){st.travel=0;st.phase=0;}
      st.dir=dir;st.travel+=Math.abs(dx);st.phase=(st.travel/Math.max(0.5,strideWorld))%1;
    }
    const moving=Math.abs(dx)>0.0005&&active;st.moving=moving;
    if(moving){
      st.visual=logicalX;
      return{x:st.visual,phase:st.phase,moving:true,dir:st.dir};
    }
    st.visual+=(logicalX-st.visual)*0.78;
    if(Math.abs(logicalX-st.visual)<0.012)st.visual=logicalX;
    return{x:st.visual,phase:st.phase,moving:false,dir:st.dir||1};
  }
  function bodyPose(phase,profile){
    const q=phase*Math.PI*2,contact=(1-Math.cos(q))*0.5;
    const liftBase=profile==="boss"?0.38:(profile==="small"?0.72:0.52);
    const leanBase=profile==="boss"?0.30:(profile==="small"?0.88:0.58);
    const compression=profile==="boss"?0.0025:0.004;
    return{lift:-contact*liftBase,lean:Math.sin(q)*leanBase,squash:1-(1-contact)*compression,contact:1-contact};
  }
  function px(n){return Number(n||0).toFixed(2)+"px";}
  function heroEquipV410(unit){
    try{return !!(unit&&isHeroUnit(unit)&&typeof window!=="undefined"&&window.__srEquipV410Enabled);}catch(_){return false;}
  }
  /* GO184: avoid rewriting stable sprite layering and clear prior gait before the first paint. */
  function setPoseStyleGO184(node,key,value){
    if(node&&node.style[key]!==value)node.style[key]=value;
  }
  /* GO198: retire visual gait for enemies no longer rendered, even in small waves. */
  function pruneEnemyGaitGO198(states,rendered){
    if(!states.size)return;
    const visible=new Set(rendered.map(e=>e.id));
    for(const id of states.keys())if(!visible.has(id))states.delete(id);
  }
  function resetVisualGaitGO184(state,enemies){
    Object.assign(state,{init:false,lastLogical:0,travel:0,visual:0,dir:0,phase:0,moving:false});
    enemies.clear();
  }
  // Paint only the lower legs from the decoded sprite. A linear stance
  // cancels forward travel while the other foot swings through.
  const feet282=new WeakMap();
  function walk282(unit,img,gait,flip){
    if(!img?.complete||!img.naturalWidth||forgeCompanionReducedMotion261?.matches)return;
    const canvas=feet282.get(unit)||document.createElement("canvas");
    if(!feet282.has(unit)){
      canvas.className="feet282";
      canvas.setAttribute("aria-hidden","true");
      canvas.width=canvas.height=192;
      feet282.set(unit,canvas);
    }
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    const n=canvas.width,ratio=Math.min(n/img.naturalWidth,n/img.naturalHeight);
    const w=img.naturalWidth*ratio,h=img.naturalHeight*ratio;
    const knee=.745*n,split=(flip?.5:.55)*n;
    ctx.clearRect(0,0,n,n);
    for(let i=0;i<2;i++){
      const u=(gait.phase+i*.5)%1,plant=u<.5,t=plant?2*u:2*u-1;
      const dx=(plant?.5-t:smooth01(t)-.5)*.16*(gait.dir||1)*(flip?-1:1);
      const dy=plant?0:-.055*Math.sin(Math.PI*t);
      const reach=flip?.17:.19;
      ctx.save();
      if(flip){ctx.translate(n,0);ctx.scale(-1,1)}
      ctx.translate(0,knee);
      ctx.transform(1,0,dx/reach,1+dy/reach,0,0);
      ctx.beginPath();ctx.rect(i?split:0,-2,i?n-split:split,n);ctx.clip();
      ctx.drawImage(img,(n-w)/2,n-h-knee,w,h);
      ctx.restore();
      if(!flip)unit.style.setProperty(i?"--far282":"--near282","translate("+px(dx*200)+","+px(dy*200)+")");
    }
    if(!canvas.isConnected)img.after(canvas);
    canvas.hidden=false;
    img.style.clipPath="inset(0 0 25.5% 0)";
  }
  function disableLegs(unit,img){
    const feet=feet282.get(unit);
    if(feet)feet.hidden=true;
    const base=img?.classList.contains("heroSkin238")?img.querySelector("img"):img;
    if(base)base.style.clipPath="";
    if(unit.classList.contains("srWalkPseudo169"))unit.classList.remove("srWalkPseudo169");
    if(img){
      setPoseStyleGO184(img,"clipPath","");
      const equipped=heroEquipV410(unit);
      setPoseStyleGO184(img,"zIndex",equipped?"4":"");
      setPoseStyleGO184(img,"position",equipped?"absolute":"");
    }
  }
  function footCycle(phase,offset,step,lift){
    const u=(phase+offset)%1;
    const stanceEnd=0.58;
    if(u<stanceEnd){
      const p=u/stanceEnd;
      const planted=smooth01(p);
      return{x:(0.46-planted*0.92)*step,y:0,rot:0};
    }
    const p=smooth01((u-stanceEnd)/(1-stanceEnd));
    const arc=Math.sin(p*Math.PI);
    const rot=Math.sin(p*Math.PI*2)*2.2;
    return{x:(-0.46+p*0.92)*step,y:-arc*lift,rot:rot};
  }
  function articulate(unit,img,phase,size,dir,flip,profile){
    if(!unit||!img||!profile)return;
    // WebKit can drop the composited pseudo-image while its clipped base is
    // being repainted. Mobile retains the complete sprite; gait still runs.
    if(window.__srRuntimePerf217&&window.__srRuntimePerf217.mobile){disableLegs(unit,img);return;}
    const localDir=dir<0?-1:1;
    const step=size*profile.step,lift=size*profile.lift;
    const left=footCycle(phase,0,step,lift);
    const right=footCycle(phase,0.5,step,lift);
    const lx=left.x*localDir,rx=right.x*localDir;
    const lr=left.rot*localDir,rr=right.rot*localDir;
    unit.classList.add("srWalkPseudo169");
    unit.style.setProperty("--sr-sprite",'url("'+String(img.src).replace(/"/g,"%22")+'")');
    unit.style.setProperty("--sr-split-top",profile.splitTop+"%");
    unit.style.setProperty("--sr-left-end",profile.leftEnd+"%");
    unit.style.setProperty("--sr-right-start",profile.rightStart+"%");
    unit.style.setProperty("--sr-lx",px(lx));unit.style.setProperty("--sr-ly",px(left.y));unit.style.setProperty("--sr-lr",lr.toFixed(2)+"deg");
    unit.style.setProperty("--sr-rx",px(rx));unit.style.setProperty("--sr-ry",px(right.y));unit.style.setProperty("--sr-rr",rr.toFixed(2)+"deg");
    unit.style.setProperty("--sr-flip",flip?"scaleX(-1)":"scaleX(1)");
    img.style.clipPath="inset(0 0 "+profile.upperBottom+"% 0)";
    if(heroEquipV410(unit)){
      img.style.position="absolute";
      img.style.zIndex="4";
    }else{
      img.style.position="relative";
      img.style.zIndex="2";
    }
  }

  // Normalized coordinates measured on the painted handles, not the PNG edges.
  const paintedGrip312=Object.freeze({
    epee:[0.55,0.82],hache:[0.68,0.82],masse:[0.50,0.81],
    dague:[0.49,0.77],baton:[0.50,0.65]
  });

  weaponHTML=function(weapon,color,attacking,t,size){
    const {art,h,w,gx:defaultGX,gy:defaultGY}=combatWeaponVisualGO144(S,weapon,size);
    // The bow art faces left; mirror only the combat sprite and anchor its handle, not its tip.
    const bow=weapon==='arc',crossbow=weapon==='arbalete';
    // PNG at rest: crossbow nose points up, grip at 50% x / 75% y.
    // A loaded premium axe already supplies its own per-rarity grip.
    const handle=defaultGY===1?paintedGrip312[weapon]:null;
    const gx=bow?0.63:crossbow?0.50:handle?handle[0]:defaultGX;
    const gy=bow?0.50:crossbow?0.75:handle?handle[1]:defaultGY;
    const shadow=handle?"drop-shadow(0 1px 1px #130e0bcc) drop-shadow(0 0 2px "+color+"60)":"drop-shadow(0 0 5px "+color+"99)";
    const left=attacking&&typeof combat!=="undefined"&&combat?visualTime281(combat.heroAttacking):0;
    const p=attackP(left),ranged=RANGED_IDS.includes(weapon);
    const hand=attacking&&ranged?rangedHand(weapon,p):handForP(p);
    const walkSway=!attacking&&heroState.moving?Math.sin(heroState.phase*Math.PI*2)*1.6:Math.sin(t*0.0034)*1.0;
    if(!art)return staffHTML(color,attacking?45:walkSway,size);
    let rot=Number(hand.rot||0),tx=0,ty=0,sx=1,sy=1;
    if(attacking){
      if(weapon==="arc"){
        const raise=Math.min(1,p/0.30),draw=p<0.62?clamp01((p-0.24)/0.38):Math.max(0,1-(p-0.62)/0.22);
        rot=-20+raise*8;sx=1-draw*0.065;sy=1+draw*0.05;
      }else if(weapon==="arbalete"){
        const aim=Math.min(1,p/0.35),recoil=Math.max(0,1-Math.abs(p-0.62)/0.13);
        rot=69+aim*20+recoil*4;
      }else if(weapon==="baton"){
        const cast=Math.sin(Math.min(1,p/0.78)*Math.PI);rot=-38+p*28;ty=-cast*size*0.018;
      }else{
        const q=clamp01((p-0.16)/0.70),strike=Math.sin(q*Math.PI);
        const extra=weapon==="dague"?16:(weapon==="hache"?30:(weapon==="masse"?26:34));
        rot=hand.rot+(q<0.43?-extra*(1-q/0.43):extra*strike*0.16);if(!handle)tx=strike*size*0.022;
      }
    }else rot=crossbow?57+walkSway:hand.rot*(ranged?0.45:1)+walkSway;
    return '<div class="srWeapon" style="position:absolute;z-index:6;left:'+(hand.x*size-w*gx+tx).toFixed(1)+'px;top:'+(hand.y*size-h*gy+ty).toFixed(1)+'px;width:'+w.toFixed(1)+'px;height:'+h.toFixed(1)+'px;transform-origin:'+(gx*100).toFixed(2)+'% '+(gy*100).toFixed(2)+'%;transform:rotate('+rot.toFixed(1)+'deg) scale('+sx.toFixed(3)+','+sy.toFixed(3)+')"><img src="'+art+'" style="width:100%;height:100%;object-fit:contain;display:block;'+(bow?'transform:scaleX(-1);':'')+'filter:'+shadow+'"></div>';
  };

  const crossbowBody313="art/hero-crossbow-body-313.png";
  const crossbowArm313="art/hero-crossbow-arm-313.png";
  preloadImg(crossbowBody313);preloadImg(crossbowArm313);

  function drawCrossbowGrip313(hero,skin,weapon,size,left){
    const arm=skin?.querySelector(":scope > .srCrossbowArm313");
    const layer=skin?.querySelector(":scope > img");
    if(!layer)return;
    const cuff=skin.querySelector(".outfit238 > g[data-worn='gants']");
    if(!weapon||D.weapon!=="arbalete"||!imgReady(crossbowBody313)||!imgReady(crossbowArm313)){
      arm?.remove();
      skin.classList.remove("srCrossbowRig313");
      if(cuff?.dataset.crossbowBase313){
        cuff.setAttribute("transform",cuff.dataset.crossbowBase313);
        delete cuff.dataset.crossbowBase313;
      }
      return;
    }
    const p=attackP(left),raise=smooth01(p/0.43)*(1-smooth01((p-0.73)/0.27));
    const recoil=Math.max(0,1-Math.abs(p-0.62)/0.10);
    const bend=-54*raise+10*recoil;
    const angle=Math.PI*bend/180;
    // In the original 358 × 348 sprite, the elbow and palm are at these pixels.
    const elbowX=250,elbowY=168,palmX=264,palmY=207;
    const pixel=size/358,pad=size-348*pixel;
    const gx=elbowX+Math.cos(angle)*(palmX-elbowX)-Math.sin(angle)*(palmY-elbowY);
    const gy=elbowY+Math.sin(angle)*(palmX-elbowX)+Math.cos(angle)*(palmY-elbowY);
    let pivot=new DOMPoint(gx*pixel-size/2,pad+gy*pixel-size/2);
    const bodyMatrix=new DOMMatrix(skin.style.transform||"none");
    pivot=pivot.matrixTransform(bodyMatrix);
    const bodyAngle=Math.atan2(bodyMatrix.b,bodyMatrix.a)*180/Math.PI;
    let forearm=arm;
    if(!forearm){
      forearm=document.createElement("div");forearm.className="srCrossbowArm313";forearm.setAttribute("aria-hidden","true");
      layer.after(forearm);
    }
    skin.classList.add("srCrossbowRig313");
    forearm.style.transformOrigin=(elbowX*pixel)+"px "+(pad+elbowY*pixel)+"px";
    forearm.style.transform="rotate("+bend.toFixed(2)+"deg)";
    if(cuff){
      if(!cuff.dataset.crossbowBase313)cuff.dataset.crossbowBase313=cuff.getAttribute("transform");
      cuff.setAttribute("transform","rotate("+bend.toFixed(2)+" "+(elbowX*200/358)+" "+(elbowY*200/358)+") "+cuff.dataset.crossbowBase313);
    }
    const pxGrip=pivot.x+size/2,pyGrip=pivot.y+size/2;
    const w=parseFloat(weapon.style.width),h=parseFloat(weapon.style.height);
    const weaponAngle=57+32*raise-6*recoil+bodyAngle;
    weapon.style.left=(pxGrip-w*0.50).toFixed(2)+"px";
    weapon.style.top=(pyGrip-h*0.75).toFixed(2)+"px";
    weapon.style.transform="rotate("+weaponAngle.toFixed(2)+"deg)";
    const flash=hero.querySelector(":scope > .srCrossbowFlash313");
    if(flash){
      const theta=weaponAngle*Math.PI/180,nose=(0.75-0.16)*h;
      const half=parseFloat(flash.style.width)/2;
      flash.style.left=(pxGrip+Math.sin(theta)*nose-half).toFixed(2)+"px";
      flash.style.top=(pyGrip-Math.cos(theta)*nose-half).toFixed(2)+"px";
    }
  }

  if(typeof slashHTML==="function")slashHTML=function(attacking,size){
    const p=attackP(attacking),q=clamp01((p-0.18)/0.66),peak=Math.sin(q*Math.PI);if(peak<=0.01)return"";
    const d=size*(0.92+q*0.52),m="url("+ASSETS.vfx_slash+") center/contain no-repeat";
    return '<div class="slash" style="left:'+(size*0.88-d/2).toFixed(1)+'px;top:'+(size*0.44-d/2).toFixed(1)+'px;width:'+d.toFixed(1)+'px;height:'+d.toFixed(1)+'px;opacity:'+(peak*0.92).toFixed(3)+';transform:rotate('+(-58+q*122).toFixed(0)+'deg) scaleX(-1);-webkit-mask:'+m+';mask:'+m+'"></div>';
  };
  if(typeof releaseHTML==="function")releaseHTML=function(attacking,size,col){
    const p=attackP(attacking),release=Math.max(0,1-Math.abs(p-0.62)/0.13);if(release<=0.01)return"";
    const rangedId=(typeof D!=="undefined"&&D.weapon)||"arc";
    const hand=rangedHand(rangedId,p),d=size*(0.20+release*0.32),m="url("+ASSETS.vfx_spark+") center/contain no-repeat";
    return '<div class="slash'+(rangedId==="arbalete"?' srCrossbowFlash313':'')+'" style="left:'+(hand.x*size-d/2).toFixed(1)+'px;top:'+(hand.y*size-d/2-size*0.08).toFixed(1)+'px;width:'+d.toFixed(1)+'px;height:'+d.toFixed(1)+'px;opacity:'+(release*0.92).toFixed(3)+';background:'+col+';-webkit-mask:'+m+';mask:'+m+'"></div>';
  };

  drawArena=function(){
    const c=typeof combat!=="undefined"?combat:null;
    if(visualCombatGO164!==c){
      visualCombatGO164=c;resetVisualGaitGO184(heroState,enemyState);
    }
    const scale=arenaEl?(arenaEl.clientWidth||360)/AW:1;
    baseDraw169();
    try{
      if(!c||!arenaEl||!arenaNodes||!arenaNodes.layer)return;

      const units=Array.from(arenaNodes.layer.querySelectorAll(":scope > .unit"));
      if(!units.length){pruneEnemyGaitGO198(enemyState,[]);return;}
      const fighters=fighterNodesGO164(units);
      const hero=fighters.get("hero");
      if(isHeroUnit(hero)&&!hero.hasAttribute("data-encre-actor")){
        const skin=hero.querySelector(":scope > .heroSkin238");
        const img=skin||hero.querySelector(":scope > img"),size=parseFloat(hero.style.width)||64;
        const logical=walkX281(heroState,Number(c.heroX||0)),strideWorld=Math.max(5.8,size*0.32)/Math.max(0.01,scale);
        const active=!(c.heroAttacking>0)&&!(c.heroHit>0)&&!(c.heroStun>0);
        const gait=gaitPhase(heroState,logical,strideWorld,Math.max(18,strideWorld*2.5),active);
        hero.style.left=(gait.x*scale-size/2).toFixed(2)+"px";
        const equipV410=heroEquipV410(hero);
        hero.classList.toggle("srEquipV410Enabled",equipV410);
        const backWrap=equipV410?hero.querySelector(":scope > .srEquipBackWrap"):null;
        const frontWrap=equipV410?hero.querySelector(":scope > .srEquipFrontWrap"):null;
        const legWrap=equipV410?hero.querySelector(":scope > .srEquipLegWrap"):null;
        if(img&&active&&gait.moving){
          const p=bodyPose(gait.phase,"hero");hero.style.transform="translate(0px,0px)";
          const tf="translateY("+p.lift.toFixed(2)+"px) rotate("+p.lean.toFixed(2)+"deg) scaleY("+p.squash.toFixed(4)+")";
          img.style.transform=tf;
          if(backWrap)backWrap.style.transform=tf;
          if(frontWrap)frontWrap.style.transform=tf;
          if(equipV410||skin){
            if(legWrap)legWrap.style.transform=tf;
            disableLegs(hero,img);
            if(skin)walk282(hero,skin.querySelector("img"),gait,false);
          }else{
            if(legWrap)legWrap.style.transform="none";
            articulate(hero,img,gait.phase,size,gait.dir||1,false,PROFILES.hero);
          }
          const shadow=hero.querySelector(":scope > .ushadow");if(shadow){shadow.style.transform="scaleX("+(0.968+p.contact*0.032).toFixed(3)+")";shadow.style.opacity=(0.54+p.contact*0.08).toFixed(3);}
        }else{
          disableLegs(hero,img);
        }
        if(img&&visualTime281(c.heroAttacking)>0){
          if(equipV410){
            if(ASSETS.hero_bare_v412&&img.getAttribute('src')!==ASSETS.hero_bare_v412&&imgReady(ASSETS.hero_bare_v412))img.src=ASSETS.hero_bare_v412;
            const p=attackP(visualTime281(c.heroAttacking));let lean=0,y=0,sx=1,sy=1;
            if(RANGED_IDS.includes(D.weapon)){
              if(D.weapon==="arc"){
                const draw=p<0.62?clamp01((p-0.20)/0.42):Math.max(0,1-(p-0.62)/0.28);lean=-2.2+draw*3.2;y=-draw*1.2;sx=1-draw*0.012;sy=1+draw*0.008;
              }else if(D.weapon==="arbalete"){
                const aim=Math.min(1,p/0.35),recoil=Math.max(0,1-Math.abs(p-0.62)/0.14);lean=-1.4+aim*1.8-recoil*2.5;y=-aim*0.7;
              }else{
                const cast=Math.sin(Math.min(1,p/0.82)*Math.PI);lean=-2+cast*3.2;y=-cast*1.8;sy=1+cast*0.012;
              }
            }else{
              const strike=Math.sin(clamp01((p-0.08)/0.84)*Math.PI);
              lean=-1.5+strike*4.8;
              y=-strike*1.15;
              sx=1+strike*0.012;
              sy=1-strike*0.010;
            }
            const tf="translateY("+y.toFixed(2)+"px) rotate("+lean.toFixed(2)+"deg) scale("+sx.toFixed(3)+","+sy.toFixed(3)+")";
            img.style.transform=tf;
            if(backWrap)backWrap.style.transform=tf;
            if(frontWrap)frontWrap.style.transform=tf;
            if(legWrap)legWrap.style.transform=tf;
          }else if(RANGED_IDS.includes(D.weapon)){
            /* Preserve the exact V408 ranged pose when V411 is not enabled. */
            if(!skin&&ASSETS.hero&&img.getAttribute('src')!==ASSETS.hero&&imgReady(ASSETS.hero))img.src=ASSETS.hero;
            const p=attackP(visualTime281(c.heroAttacking));let lean=0,y=0,sx=1,sy=1;
            if(D.weapon==="arc"){
              const draw=p<0.62?clamp01((p-0.20)/0.42):Math.max(0,1-(p-0.62)/0.28);lean=-2.2+draw*3.2;y=-draw*1.2;sx=1-draw*0.012;sy=1+draw*0.008;
            }else if(D.weapon==="arbalete"){
              const aim=Math.min(1,p/0.35),recoil=Math.max(0,1-Math.abs(p-0.62)/0.14);lean=-1.4+aim*1.8-recoil*2.5;y=-aim*0.7;
            }else{
              const cast=Math.sin(Math.min(1,p/0.82)*Math.PI);lean=-2+cast*3.2;y=-cast*1.8;sy=1+cast*0.012;
            }
            img.style.transform="translateY("+y.toFixed(2)+"px) rotate("+lean.toFixed(2)+"deg) scale("+sx.toFixed(3)+","+sy.toFixed(3)+")";
          }
        }
        const weapon=hero.querySelector(":scope > .srWeapon");setPoseStyleGO184(weapon,"zIndex","6");
        if(!equipV410)drawCrossbowGrip313(hero,skin,weapon,size,visualTime281(c.heroAttacking));
        const hp=hero.querySelector(":scope > .hpMini");setPoseStyleGO184(hp,"zIndex","8");
      }

      const rendered=c.enemies.filter(e=>e.alive||e.hitFlash>0);
      rendered.forEach(e=>{
        const unit=fighters.get("enemy-"+String(e.id));if(!unit||unit.hasAttribute("data-encre-actor"))return;
        const img=unit.querySelector(":scope > img");if(!img)return;
        const size=parseFloat(unit.style.width)||64,profile=e.boss?"boss":(e.small?"small":"normal");
        let st=enemyState.get(e.id);if(!st){st={init:false,lastLogical:0,travel:0,visual:0,dir:0,phase:0,moving:false};enemyState.set(e.id,st);}
        const stridePx=size*.32;
        const strideWorld=stridePx/Math.max(0.01,scale),logical=walkX281(st,Number(e.x||0));
        const active=!unit.hasAttribute("data-brace334")&&!(e.attacking>0)&&!(e.hitFlash>0)&&!(e.flying>0)&&!(e.stagger>0)&&!(e.vanish>0);
        const gait=gaitPhase(st,logical,strideWorld,Math.max(20,strideWorld*(e.boss?2.2:2.8)),active);
        unit.style.left=(gait.x*scale-size/2).toFixed(2)+"px";
        if(active&&gait.moving){
          const p=bodyPose(gait.phase,profile);unit.style.transform="translate(0px,0px)";
          img.style.transform="scaleX(-1) translateY("+p.lift.toFixed(2)+"px) rotate("+p.lean.toFixed(2)+"deg) scaleY("+p.squash.toFixed(4)+")";
          disableLegs(unit,img);
          if(profileForEnemy(e,img)){
            img.style.transform="scaleX(-1)";
            walk282(unit,img,gait,true);
          }
          const shadow=unit.querySelector(":scope > .ushadow");if(shadow){const b=e.boss?0.985:0.972,r=e.boss?0.015:0.028;shadow.style.transform="scaleX("+(b+p.contact*r).toFixed(3)+")";shadow.style.opacity=(0.52+p.contact*0.09).toFixed(3);}
        }else disableLegs(unit,img);
      });
      pruneEnemyGaitGO198(enemyState,rendered);
    }catch(err){if(typeof window!=="undefined")window.__srWalkV169Error=String(err&&err.message||err);}
  };

  const style=document.createElement("style");
  style.id="combat-animation-v169-style";
  style.textContent=[
    ".unit,.unit>img,.ushadow{transition:none!important}",
    ".unit>img{transform-origin:50% 92%;will-change:transform}",
    ".srWeapon{z-index:6!important}",
    ".heroSkin238.srCrossbowRig313{background:url("+crossbowBody313+") center bottom/contain no-repeat}",
    ".heroSkin238.srCrossbowRig313>img{visibility:hidden!important}",
    ".srCrossbowArm313{position:absolute;inset:0;background:url("+crossbowArm313+") center bottom/contain no-repeat;pointer-events:none}",
    ".srWalkPseudo169::before,.srWalkPseudo169::after{content:'';position:absolute;inset:0;pointer-events:none;z-index:1;background-image:var(--sr-sprite);background-size:contain;background-position:center;background-repeat:no-repeat;transform-origin:50% 92%;will-change:transform}",
    ".srWalkPseudo169::before{clip-path:polygon(0 var(--sr-split-top),var(--sr-left-end) var(--sr-split-top),var(--sr-left-end) 100%,0 100%);transform:var(--sr-flip) translate(var(--sr-lx),var(--sr-ly)) rotate(var(--sr-lr))}",
    ".srWalkPseudo169::after{clip-path:polygon(var(--sr-right-start) var(--sr-split-top),100% var(--sr-split-top),100% 100%,var(--sr-right-start) 100%);transform:var(--sr-flip) translate(var(--sr-rx),var(--sr-ry)) rotate(var(--sr-rr))}",
    ".srEquipV410Enabled .srEquipLayer{display:block;max-width:none!important;object-fit:fill!important;will-change:transform}",
    ".srEquipV410Enabled>.srEquipPoseWrap,.srEquipV410Enabled>.srEquipLegWrap{transform-origin:50% 92%!important}",
    ".srEquipV410Enabled .srEquipLegIdle,.srEquipV410Enabled .srEquipLegHalf{position:absolute;inset:0;pointer-events:none}",
    ".srEquipV410Enabled .srEquipLegHalf{display:none;transform-origin:50% 92%;will-change:transform}",
    ".srEquipV410Enabled.srWalkPseudo169 .srEquipLegIdle{display:none}",
    ".srEquipV410Enabled.srWalkPseudo169 .srEquipLegHalf{display:block!important}",
    ".srEquipV410Enabled.srWalkPseudo169 .srEquipLegLeft{clip-path:polygon(0 var(--sr-split-top),var(--sr-left-end) var(--sr-split-top),var(--sr-left-end) 100%,0 100%);transform:var(--sr-flip) translate(var(--sr-lx),var(--sr-ly)) rotate(var(--sr-lr))}",
    ".srEquipV410Enabled.srWalkPseudo169 .srEquipLegRight{clip-path:polygon(var(--sr-right-start) var(--sr-split-top),100% var(--sr-split-top),100% 100%,var(--sr-right-start) 100%);transform:var(--sr-flip) translate(var(--sr-rx),var(--sr-ry)) rotate(var(--sr-rr))}",
    ".srEquipV410Enabled.srWalkPseudo169::before,.srEquipV410Enabled.srWalkPseudo169::after{content:none!important;display:none!important}",
    /* Coarse-pointer devices use the full sprites; avoid forcing a GPU layer for every equipment image. */
    "@media (pointer:coarse){.unit>img,.srEquipV410Enabled .srEquipLayer,.srEquipV410Enabled .srEquipLegHalf{will-change:auto!important}}",
    "@media (prefers-reduced-motion:reduce){.unit>img,.srWalkPseudo169::before,.srWalkPseudo169::after{will-change:auto}}"
  ].join("\n");
  document.head.appendChild(style);
})();