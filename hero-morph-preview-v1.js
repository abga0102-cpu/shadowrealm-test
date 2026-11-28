/* Experimental visual-only intermediate frames. No simulation or save writes. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
if(q.get('swordPreview')!=='1'||q.get('heroMorph')!=='1')return;
const rig=window.SRWeaponRig;if(!rig||!rig.profile)return;
const keys=['hero','hero_attack1','hero_attack2','hero_attack3','hero_attack4'];
const order=[0,1,2,3,4,0], times=[0,.125,.375,.625,.875,1];
const N=192, STEPS=4;
// Hand is taken from the calibrated rig; other landmarks are approximate
// head, waist, left boot, right boot, scarf tip. Artwork fits bottom of square.
const marks=[
[[.62,.25],[.60,.55],[.40,.94],[.75,.92],[.22,.39]],
[[.65,.27],[.53,.61],[.19,.94],[.83,.92],[.09,.38]],
[[.67,.24],[.57,.58],[.25,.94],[.84,.93],[.11,.40]],
[[.72,.26],[.54,.59],[.21,.94],[.80,.91],[.07,.32]],
[[.58,.26],[.47,.60],[.12,.94],[.79,.93],[.05,.36]]
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const mix=(a,b,t)=>a+(b-a)*t;
function segment(p){
 p=clamp(p,0,1);let j=0;
 while(j<times.length-2&&p>times[j+1])j++;
 return {j,a:order[j],b:order[j+1],u:(p-times[j])/(times[j+1]-times[j])};
}
function anchor(p,j,u){
 const a=p.poses[order[j]],b=p.poses[order[j+1]];
 return {x:mix(a.x,b.x,u),y:mix(a.y,b.y,u),angle:mix(a.angle,b.angle,u)};
}
function controls(p,i){const h=p.poses[i];return [[h.x,h.y],...marks[i], [0,0],[1,0],[0,1],[1,1],[0,.5],[1,.5]];}
function point(x,y,a,b){
 let sx=0,sy=0,sum=0;
 for(let k=0;k<a.length;k++){
  const dx=x-a[k][0],dy=y-a[k][1],d=dx*dx+dy*dy;
  if(d<1e-10)return [b[k][0],b[k][1]];
  const w=(k===0?2.5:1)/(d*d+.0000001);
  sx+=(b[k][0]-a[k][0])*w;sy+=(b[k][1]-a[k][1])*w;sum+=w;
 }
 return [x+sx/sum,y+sy/sum];
}
function grid(h){return [...new Set([0,.125,.25,.375,.5,.625,.75,.875,1,h])].sort((a,b)=>a-b);}
function affine(ctx,img,s,d){
 const [a,b,c]=s,[e,f,g]=d;
 const det=(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
 const out=(f[0]-e[0])*(g[1]-e[1])-(g[0]-e[0])*(f[1]-e[1]);
 if(Math.abs(det)<1e-7||out/det<=.025)return false;
 const m00=((f[0]-e[0])*(c[1]-a[1])-(g[0]-e[0])*(b[1]-a[1]))/det;
 const m01=((g[0]-e[0])*(b[0]-a[0])-(f[0]-e[0])*(c[0]-a[0]))/det;
 const m10=((f[1]-e[1])*(c[1]-a[1])-(g[1]-e[1])*(b[1]-a[1]))/det;
 const m11=((g[1]-e[1])*(b[0]-a[0])-(f[1]-e[1])*(c[0]-a[0]))/det;
 ctx.save();ctx.beginPath();
 // Half-pixel overlap reduces transparent seams between neighboring triangles.
 const cx=(e[0]+f[0]+g[0])/3,cy=(e[1]+f[1]+g[1])/3;
 for(let i=0;i<3;i++){const v=d[i],dx=v[0]-cx,dy=v[1]-cy,l=Math.hypot(dx,dy)||1;ctx[i?'lineTo':'moveTo'](v[0]+.35*dx/l,v[1]+.35*dy/l);}
 ctx.closePath();ctx.clip();ctx.setTransform(m00,m10,m01,m11,e[0]-m00*a[0]-m01*a[1],e[1]-m10*a[0]-m11*a[1]);ctx.drawImage(img,0,0);ctx.restore();return true;
}
function canvas(){const c=document.createElement('canvas');c.width=c.height=N;return c;}
function warp(img,a,b){
 const c=canvas(),ctx=c.getContext('2d'),xs=grid(a[0][0]),ys=grid(a[0][1]);
 const src=ys.map(y=>xs.map(x=>[x*N,y*N])),dst=ys.map(y=>xs.map(x=>point(x,y,a,b).map(v=>v*N)));
 let folded=0;
 for(let y=0;y<ys.length-1;y++)for(let x=0;x<xs.length-1;x++){
  const tri=[[[y,x],[y,x+1],[y+1,x+1]],[[y,x],[y+1,x+1],[y+1,x]]];
  for(const t of tri)if(!affine(ctx,img,t.map(v=>src[v[0]][v[1]]),t.map(v=>dst[v[0]][v[1]])))folded++;
 }
 return {c,folded};
}
function frame(p,imgs,j,u){
 const a=order[j],b=order[j+1];
 if(u===0)return imgs[a];if(u===1)return imgs[b];
 const ca=controls(p,a),cb=controls(p,b),mid=ca.map((v,k)=>v.map((n,l)=>mix(n,cb[k][l],u)));
 const wa=warp(imgs[a],ca,mid),wb=warp(imgs[b],cb,mid);
 // Never display heavily folded geometry; a nearest warped pose is safer.
 if(wa.folded>12&&wb.folded>12)return null;
 const c=canvas(),ctx=c.getContext('2d');
 if(wa.folded>12||wb.folded>12){ctx.drawImage(wa.folded>12?wb.c:wa.c,0,0);return c;}
 ctx.globalAlpha=1-u;ctx.drawImage(wa.c,0,0);
 ctx.globalCompositeOperation='lighter';ctx.globalAlpha=u;ctx.drawImage(wb.c,0,0);return c;
}
let ready=false,failed=false,profile,frames=[],lastTimer=-1,lastChange=0,active=false,lastFrame=-1,rendered=0;
const display=canvas();display.className='srHeroMorphCanvas';display.style.cssText='position:absolute;inset:0;width:100%;height:100%;z-index:4;pointer-events:none;transform-origin:50% 92%';
const style=document.createElement('style');style.textContent='.srHeroMorphActive>img{visibility:hidden!important}';document.head.appendChild(style);
function load(url){return new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url;});}
async function prepare(){
 try{
  profile=rig.profile();
  const raw=await Promise.all(keys.map(k=>load(ASSETS[k])));
  const imgs=raw.map(im=>{const c=canvas(),w=N,h=N*im.naturalHeight/im.naturalWidth;c.getContext('2d').drawImage(im,0,N-h,w,h);return c;});
  for(let j=0;j<5;j++)for(let k=0;k<STEPS;k++){
   const u=k/STEPS;frames.push({body:frame(profile,imgs,j,u),a:anchor(profile,j,u)});
   await new Promise(r=>setTimeout(r,0));
  }
  frames.push({body:imgs[0],a:profile.poses[0]});ready=true;
 }catch(e){failed=true;console.warn('Hero morph preview unavailable',e);}
}
function restoreOriginal(hero){
 if(!hero)return false;
 hero.classList.remove('srHeroMorphActive');
 const body=hero.querySelector(':scope > img'),weapon=hero.querySelector(':scope > [data-sr-rig]'),inner=weapon?.firstElementChild;
 if(!body||!inner)return false;
 const pose=keys.findIndex(k=>ASSETS[k]&&new URL(ASSETS[k],document.baseURI).href===body.src);
 const size=parseFloat(hero.style.width)||hero.clientWidth;
 if(pose<0||!(size>0))return false;
 const variant=rig.profileFor?.(weapon.getAttribute('data-sr-rig'));if(!variant)return false;
 const g=rig.geometry(size,pose,variant);
 inner.style.left=g.left+'px';inner.style.top=g.top+'px';inner.style.width=g.width+'px';inner.style.height=g.height+'px';
 inner.style.transformOrigin=g.originX+'% '+g.originY+'%';inner.style.transform='rotate('+g.angle+'deg)';
 weapon.style.transform=body.style.transform||'none';return true;
}
function clean(hero){
 const previous=display.parentNode;
 if(previous&&previous!==hero)restoreOriginal(previous);
 if(hero)restoreOriginal(hero);
 if(display.parentNode)display.remove();active=false;lastFrame=-1;
}
function tick(now){
 try{
  const hero=typeof arenaNodes!=='undefined'&&arenaNodes?.layer?.querySelector('[data-sr-unit-key="hero"]');
  const weapon=hero?.querySelector(':scope > [data-sr-rig]'),body=hero?.querySelector(':scope > img');
  const variant=weapon&&rig.profileFor?.(weapon.getAttribute('data-sr-rig'));
  const timer=typeof combat!=='undefined'?Number(combat?.heroAttacking)||0:0;
  if(timer!==lastTimer){lastTimer=timer;lastChange=now;}
  if(!ready||failed||document.hidden||!hero||!weapon||!variant||!body||timer<=0||hero.classList.contains('srEquipV410Enabled')||JSON.stringify(rig.profile())!==JSON.stringify(profile)){
   if(active)clean(hero);return;
  }
  if(!keys.some(k=>new URL(ASSETS[k],document.baseURI).href===body.src)){if(active)clean(hero);return;}
  const duration=typeof ATTACK_WINDOW==='number'?ATTACK_WINDOW:.2;
  const p=clamp(1-(timer-Math.min(.033,(now-lastChange)/1000))/duration,0,1);
  const s=segment(p),i=clamp(s.j*STEPS+Math.round(s.u*STEPS),0,frames.length-1),f=frames[i];
  if(!f?.body){if(active)clean(hero);return;}
  if(display.parentNode!==hero)hero.appendChild(display);
  if(lastFrame!==i){const ctx=display.getContext('2d');ctx.clearRect(0,0,N,N);ctx.drawImage(f.body,0,0);lastFrame=i;}
  display.style.transform=body.style.transform||'none';hero.classList.add('srHeroMorphActive');active=true;
  const a=f.a,size=parseFloat(hero.style.width)||hero.clientWidth,h=size*variant.length,w=h*variant.aspect;
  const inner=weapon.firstElementChild;
  if(inner){inner.style.left=(a.x*size-variant.grip.x*w)+'px';inner.style.top=(a.y*size-variant.grip.y*h)+'px';inner.style.transform='rotate('+a.angle+'deg)';}
  weapon.style.transform=body.style.transform||'none';rendered++;
 }catch(e){failed=true;clean(display.parentNode);console.warn('Hero morph preview disabled',e);}
 finally{requestAnimationFrame(tick);}
}
window.SRHeroMorph={snapshot:()=>({ready,failed,frames:frames.length,usable:frames.filter(f=>f.body).length,rendered}),segment,anchor,point};
prepare();requestAnimationFrame(tick);
})();