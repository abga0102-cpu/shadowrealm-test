/* A raster surface deformed by art-space weights. Combat simulation is read-only. */
const painted349=[new Image(),new Image()];
if(window.__srPracticeRequested317&&new URLSearchParams(location.search).get("duel")==="atelier"){painted349[0].src="paint349/hero.webp";painted349[1].src="paint349/orc.webp";}
const paintedRecords349=new WeakMap();
const s349=24, mesh349=10, stride349=100/mesh349;
const hull349=(u)=>u<=0?0:u>=1?1:u*u*(3-2*u);
const soft349=(x,y)=>Math.exp(-((x*x)+(y*y)));
const profile349=[
 {hx:79,hy:26.5,sx:57,sy:32,r:13},
 {hx:82.5,hy:31,sx:64,sy:34,r:14}
];
function renderPaint349(unit,layerSvg,i,arm,strike,kick,bob){
 const img=painted349[i];if(!img.complete||!img.naturalWidth)return null;
 let obj=paintedRecords349.get(unit);
 if(!obj){
  let canvas=document.createElement("canvas");canvas.width=192;canvas.height=192;
  canvas.className="duel347 duel349paint";canvas.setAttribute("aria-hidden","true");
  let tx=canvas.getContext("2d",{alpha:true});if(!tx)return null;
  obj={canvas,tx};paintedRecords349.set(unit,obj);
 }
 if(obj.canvas.parentNode!==unit)unit.insertBefore(obj.canvas,layerSvg);
 unit.dataset.painted349="true";
 const stamp=[arm,strike,kick,bob].map(n=>Math.round(n*175)).join(":");
 const m=profile349[i];
 // The planted lower legs have zero weight; the hand has its own travel curve.
 const position=(x,y)=>{
  const body=hull349((89-y)/42),head=hull349((49-y)/28);
  const reach=soft349((x-m.hx)/m.r,(y-m.hy)/(m.r*1.12));
  const support=soft349((x-m.sx)/(m.r*1.6),(y-m.sy)/(m.r*1.8))*(1-reach);
  const tx=(5*strike-3*arm-7*kick)*body-4*kick*head+(14*strike-10*arm)*reach+2*strike*support;
  const ty=(1.8*strike-2.8*arm+1.6*kick+bob)*body+(-7*strike-13*arm)*reach-2*arm*support;
  return {x:x+tx,y:y+ty};
 };
 const hand=position(m.hx,m.hy);
 if(stamp===obj.stamp)return hand;
 obj.stamp=stamp;
 const tx=obj.tx;tx.setTransform(1,0,0,1,0,0);tx.clearRect(0,0,192,192);
 const q=192/100;
 const triangle=(u,v,w,a,b,c)=>{
  // Fixed source triangles carry their UVs; destination triangles share vertices.
  const du=v.x-u.x,dv=v.y-u.y,eu=w.x-u.x,ev=w.y-u.y,d=du*ev-eu*dv;
  const A=((b.x-a.x)*ev-(c.x-a.x)*dv)/d,B=((b.y-a.y)*ev-(c.y-a.y)*dv)/d;
  const C=((c.x-a.x)*du-(b.x-a.x)*eu)/d,D=((c.y-a.y)*du-(b.y-a.y)*eu)/d;
  const X=a.x-A*u.x-C*u.y,Y=a.y-B*u.x-D*u.y;
  // Expand triangle clipping a fraction to hide anti-aliasing along shared edges.
  const cx=(a.x+b.x+c.x)/3,cy=(a.y+b.y+c.y)/3;
  const point=(p)=>[(p.x+(p.x-cx)*.016)*q,(p.y+(p.y-cy)*.016)*q];
  tx.save();tx.beginPath();tx.moveTo(...point(a));tx.lineTo(...point(b));tx.lineTo(...point(c));tx.closePath();tx.clip();
  tx.setTransform(A*q,B*q,C*q,D*q,X*q,Y*q);tx.drawImage(img,0,0,100,100);tx.restore();
 };
 const grid=Array.from({length:mesh349+1},(_,y)=>Array.from({length:mesh349+1},(_,x)=>position(x*stride349,y*stride349)));
 for(let j=0;j<mesh349;j++)for(let k=0;k<mesh349;k++){
  const x=k*stride349,y=j*stride349,z=stride349;
  triangle({x,y},{x:x+z,y},{x:x+z,y:y+z},grid[j][k],grid[j][k+1],grid[j+1][k+1]);
  triangle({x,y},{x:x+z,y:y+z},{x,y:y+z},grid[j][k],grid[j+1][k+1],grid[j+1][k]);
 }
 return hand;
}
