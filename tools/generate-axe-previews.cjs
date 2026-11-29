/* Static inspection thumbnails rendered from the actual GLB triangle data.
 * Orthographic front projection; not calibrated combat sprites.
 * No external dependencies. Node >=18.
 */
function previewSvg(glb){
 const dv=new DataView(glb.buffer,glb.byteOffset,glb.byteLength),n=dv.getUint32(12,true);
 if(dv.getUint32(0,true)!==0x46546c67||dv.getUint32(8,true)!==glb.length)throw Error('Invalid GLB');
 const j=JSON.parse(String.fromCharCode(...glb.slice(20,20+n))),base=28+n,faces=[];
 function point(id,i){const a=j.accessors[id],v=j.bufferViews[a.bufferView],o=base+(v.byteOffset||0)+(a.byteOffset||0)+i*12;return [dv.getFloat32(o,true),dv.getFloat32(o+4,true),dv.getFloat32(o+8,true)];}
 // Mild oblique angle shows the metal thickness and grip wraps.
 const yaw=.24,pitch=.08,cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
 function rotate(p){const x=p[0]*cy+p[2]*sy,z=-p[0]*sy+p[2]*cy;return [x,p[1]*cp-z*sp,p[1]*sp+z*cp];}
 let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity;
 for(const prim of j.meshes[0].primitives){
  const pos=prim.attributes.POSITION,norm=prim.attributes.NORMAL,c=j.materials[prim.material].pbrMetallicRoughness.baseColorFactor;
  for(let i=0;i<j.accessors[pos].count;i+=3){const p=[0,1,2].map(k=>rotate(point(pos,i+k))),v=rotate(point(norm,i));if(v[2]<=.001)continue;
   const light=Math.max(0, v[0]*-.36+v[1]*.45+v[2]*.81),shade=.52+light*.48;
   const rgb=c.slice(0,3).map(x=>Math.round(Math.min(1,Math.max(0,(x*shade)**(1/2.2)))*255));
   for(const [x,y] of p){minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
   faces.push({p,z:p.reduce((a,b)=>a+b[2]/3,0),color:'#'+rgb.map(x=>x.toString(16).padStart(2,'0')).join('')});
  }
 }
 if(!faces.length||!Number.isFinite(minX)||maxX<=minX||maxY<=minY)throw Error('Empty preview');
 const scale=Math.min(228/(maxX-minX),340/(maxY-minY)),cx=(maxX+minX)/2,cy0=(maxY+minY)/2;
 const xy=p=>[(128+(p[0]-cx)*scale).toFixed(2),(192-(p[1]-cy0)*scale).toFixed(2)].join(',');
 faces.sort((a,b)=>a.z-b.z);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="384" viewBox="0 0 256 384">'+faces.map(f=>'<polygon points="'+f.p.map(xy).join(' ')+'" fill="'+f.color+'" stroke="'+f.color+'" stroke-width=".25" stroke-linejoin="round"/>').join('')+'</svg>\n';
}
if(typeof module!=='undefined')module.exports={previewSvg};
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),dir=process.argv[2]||'assets/armurerie-premium';
 for(const name of fs.readdirSync(dir).filter(n=>/^Hache_Forme_[A-Z_]+\.glb$/.test(n))){const data=fs.readFileSync(path.join(dir,name));fs.writeFileSync(path.join(dir,name.replace(/\.glb$/,'.svg')),previewSvg(data));}
}
