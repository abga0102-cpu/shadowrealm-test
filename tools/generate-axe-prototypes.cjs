/* Shadowreach: 10 distinct experimental axe geometry prototypes.
   Node >=18, no dependencies. Inspection only, not combat integration. */
function buildAxe(tier){
 const designs={
 COMMUN:{head:[[-.08,.67],[.29,.70],[.37,.64],[.35,.43],[.26,.39],[-.08,.49]],back:null,depth:.065,metal:[.42,.45,.48,1],wood:[.24,.13,.065,1],accent:[.32,.28,.19,1],length:1.04,collar:false},
 PEU_COMMUN:{head:[[-.08,.68],[.20,.73],[.41,.63],[.42,.51],[.32,.37],[.17,.43],[-.08,.50]],back:null,depth:.072,metal:[.47,.53,.45,1],wood:[.20,.12,.07,1],accent:[.34,.32,.19,1],length:1.10,collar:true},
 EPIQUE:{head:[[-.04,.74],[.21,.84],[.48,.81],[.56,.68],[.43,.57],[.52,.38],[.37,.22],[.20,.35],[.23,.49],[-.04,.53]],back:[[-.05,.68],[-.27,.81],[-.38,.67],[-.20,.52],[-.05,.53]],depth:.09,metal:[.45,.40,.65,1],wood:[.13,.08,.19,1],accent:[.65,.39,.82,1],length:1.25,collar:true},
 HEROIQUE:{head:[[-.06,.72],[.18,.88],[.40,.89],[.49,.78],[.42,.66],[.57,.59],[.49,.40],[.30,.26],[.16,.30],[.25,.48],[-.06,.52]],back:[[-.06,.70],[-.24,.83],[-.36,.74],[-.30,.60],[-.12,.47],[-.06,.52]],depth:.094,metal:[.55,.65,.82,1],wood:[.10,.14,.22,1],accent:[.82,.64,.27,1],length:1.29,collar:true},
 RARE:{head:[[-.05,.72],[.29,.82],[.50,.72],[.56,.52],[.47,.31],[.30,.26],[.32,.48],[.08,.55],[-.05,.52]],back:[[-.08,.64],[-.28,.72],[-.26,.54],[-.08,.51]],depth:.085,metal:[.58,.65,.73,1],wood:[.11,.07,.045,1],accent:[.19,.33,.50,1],length:1.20,collar:true},
 MYTHIQUE:{head:[[-.06,.72],[.18,.88],[.42,.94],[.56,.84],[.45,.71],[.63,.65],[.60,.43],[.38,.22],[.20,.28],[.29,.50],[-.06,.52]],back:[[-.06,.70],[-.21,.86],[-.42,.81],[-.34,.66],[-.46,.50],[-.19,.43],[-.06,.52]],depth:.10,metal:[.60,.22,.24,1],wood:[.18,.055,.06,1],accent:[.94,.55,.16,1],length:1.32,collar:true},
 ARTEFACT:{head:[[-.05,.73],[.15,.85],[.36,.98],[.55,.91],[.65,.72],[.60,.45],[.42,.25],[.18,.18],[.27,.41],[.38,.54],[.18,.61],[-.05,.54]],back:[[-.06,.70],[-.20,.88],[-.44,.91],[-.54,.70],[-.42,.46],[-.22,.31],[-.28,.53],[-.06,.52]],depth:.106,metal:[.24,.54,.52,1],wood:[.07,.15,.15,1],accent:[.85,.72,.35,1],length:1.36,collar:true},
 LEGENDAIRE:{head:[[-.05,.70],[.16,.90],[.39,.95],[.58,.84],[.68,.64],[.63,.41],[.44,.18],[.20,.25],[.32,.48],[.13,.58],[-.05,.51]],back:[[-.05,.72],[-.19,.92],[-.37,.95],[-.47,.81],[-.40,.63],[-.53,.48],[-.36,.25],[-.16,.34],[-.22,.51],[-.05,.53]],depth:.11,metal:[.72,.46,.17,1],wood:[.16,.08,.04,1],accent:[.96,.79,.38,1],length:1.42,collar:true},
 IMMORTEL:{head:[[-.04,.73],[.14,.91],[.27,1.04],[.43,.97],[.40,.82],[.64,.86],[.72,.65],[.65,.40],[.47,.17],[.24,.15],[.30,.38],[.43,.54],[.17,.60],[-.04,.51]],back:[[-.04,.71],[-.20,.96],[-.36,1.04],[-.52,.88],[-.45,.72],[-.68,.67],[-.63,.43],[-.44,.22],[-.21,.17],[-.29,.43],[-.13,.58],[-.04,.51]],depth:.116,metal:[.30,.38,.48,1],wood:[.055,.065,.09,1],accent:[.48,.78,1,1],length:1.45,collar:true},
 DIVIN:{head:[[.03,.73],[.22,.91],[.51,.96],[.44,.78],[.59,.66],[.63,.43],[.48,.24],[.24,.22],[.30,.43],[.13,.53],[.03,.49]],back:[[-.03,.73],[-.22,.91],[-.51,.96],[-.44,.78],[-.59,.66],[-.63,.43],[-.48,.24],[-.24,.22],[-.30,.43],[-.13,.53],[-.03,.49]],depth:.105,metal:[.75,.59,.22,1],wood:[.08,.10,.15,1],accent:[.32,.85,.96,1],length:1.40,collar:true}};
 const d=designs[tier];if(!d)throw Error('Unknown tier');
 const tierOrder=['COMMUN','PEU_COMMUN','RARE','EPIQUE','HEROIQUE','MYTHIQUE','ARTEFACT','LEGENDAIRE','IMMORTEL','DIVIN'];const rank=tierOrder.indexOf(tier);
 const edge=d.metal.map((x,i)=>i===3?1:Math.min(1,x*.6+.32));
 const grip=d.wood.map((x,i)=>i===3?1:Math.min(1,x*1.25+.045));
 const materials=[d.metal,d.wood,d.accent,edge,grip].map((c,i)=>({name:['Blade','Haft','Ornament','Polished edge','Grip wrap'][i],pbrMetallicRoughness:{baseColorFactor:c,metallicFactor:i===1||i===4?0:i===3?.95:.8,roughnessFactor:i===1||i===4?.85:i===3?.22:.38}}));
 const groups=[[],[],[],[],[]];
 function tri(g,a,b,c){g.push(a,b,c)}
 function cross(a,b,c){return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])}
 function triangulate(input){
  const p=input.slice();if(p.reduce((a,v,i)=>a+v[0]*p[(i+1)%p.length][1]-p[(i+1)%p.length][0]*v[1],0)<0)p.reverse();
  const ids=p.map((_,i)=>i),out=[];
  while(ids.length>3){let found=false;for(let i=0;i<ids.length;i++){const a=ids[(i+ids.length-1)%ids.length],b=ids[i],c=ids[(i+1)%ids.length];if(cross(p[a],p[b],p[c])<=1e-8)continue;
   if(ids.some(j=>j!==a&&j!==b&&j!==c&&cross(p[a],p[b],p[j])>=-1e-8&&cross(p[b],p[c],p[j])>=-1e-8&&cross(p[c],p[a],p[j])>=-1e-8))continue;
   out.push([a,b,c]);ids.splice(i,1);found=true;break;}if(!found)throw Error('Invalid polygon');}
  out.push(ids);return {p,out};
 }
 function extrusion(poly,depth,mat){const {p,out}=triangulate(poly),g=groups[mat],z=depth/2;const v=(i,t)=>[...p[i],t];for(const [a,b,c] of out){tri(g,v(a,z),v(b,z),v(c,z));tri(g,v(c,-z),v(b,-z),v(a,-z));}
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length;tri(g,v(i,-z),v(j,-z),v(j,z));tri(g,v(i,-z),v(j,z),v(i,z));}}
 // Recessed front and back faces with a polished chamfer along the blade perimeter.
 function blade(poly,depth){
  const {p}=triangulate(poly),center=p.reduce((a,v)=>[a[0]+v[0]/p.length,a[1]+v[1]/p.length],[0,0]);
  const inset=p.map(v=>v.map((x,k)=>center[k]+(x-center[k])*.84));
  const inside=triangulate(inset),z=depth/2,ring=z*.34;
  const outer=(i,t)=>[...p[i],t],inner=(i,t)=>[...inset[i],t];
  for(const [a,b,c] of inside.out){tri(groups[0],[...inside.p[a],z],[...inside.p[b],z],[...inside.p[c],z]);tri(groups[0],[...inside.p[c],-z],[...inside.p[b],-z],[...inside.p[a],-z]);}
  for(let i=0;i<p.length;i++){const j=(i+1)%p.length;
   tri(groups[3],outer(i,-ring),outer(j,-ring),outer(j,ring));tri(groups[3],outer(i,-ring),outer(j,ring),outer(i,ring));
   tri(groups[3],outer(i,ring),outer(j,ring),inner(j,z));tri(groups[3],outer(i,ring),inner(j,z),inner(i,z));
   tri(groups[3],outer(j,-ring),outer(i,-ring),inner(i,-z));tri(groups[3],outer(j,-ring),inner(i,-z),inner(j,-z));
  }
 }
 function cylinder(y0,y1,r0,r1,mat,n=20){const g=groups[mat];for(let i=0;i<n;i++){const v=(k,y,r)=>[r*Math.cos(k*2*Math.PI/n),y,r*Math.sin(k*2*Math.PI/n)];const a=v(i,y0,r0),b=v(i+1,y0,r0),c=v(i+1,y1,r1),e=v(i,y1,r1);tri(g,a,e,c);tri(g,a,c,b);tri(g,[0,y0,0],a,b);tri(g,[0,y1,0],c,e);}}
 cylinder(.72-d.length,.75,.035,.045,1);blade(d.head,d.depth);if(d.back)blade(d.back,d.depth);
 cylinder(.49,.73,.057,.058,0);cylinder(.72-d.length,.80-d.length,.048,.045,0);
 if(d.collar){cylinder(.39,.46,.05,.05,2);cylinder(.73-d.length,.76-d.length,.048,.048,2);}
 const gripStart=.80-d.length,gripEnd=gripStart+.27+rank*.012;
 for(let i=0;i<5+rank;i++){const y=gripStart+(gripEnd-gripStart)*i/(5+rank);cylinder(y,y+.013,.041,.044,4);}
 if(rank>=4){cylinder(.44,.49,.061,.054,3);cylinder(.71,.76,.055,.062,3);}
 if(rank>=6){extrusion([[-.055,.61],[0,.69],[.055,.61],[0,.53]],d.depth+.032,2);}
 if(tier==='DIVIN'){extrusion([[-.10,.62],[0,.84],[.10,.62],[0,.40]],.145,2);cylinder(.86-d.length,.91-d.length,.045,.045,2);}
 if(rank>=7){cylinder(.69-d.length,.74-d.length,.03,.048,3);cylinder(.74-d.length,.78-d.length,.048,.04,2);}
 const chunks=[],views=[],accessors=[],primitives=[];let offset=0;
 function attr(values,min,max){const f=new Float32Array(values),bytes=new Uint8Array(f.buffer);const id=views.length;views.push({buffer:0,byteOffset:offset,byteLength:bytes.length,target:34962});chunks.push(bytes);offset+=bytes.length;const ac={bufferView:id,componentType:5126,count:values.length/3,type:'VEC3'};if(min){ac.min=min;ac.max=max;}accessors.push(ac);return accessors.length-1;}
 for(let m=0;m<groups.length;m++){const g=groups[m];if(!g.length)continue;const pos=[],norm=[],min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];for(let i=0;i<g.length;i+=3){const [a,b,c]=g.slice(i,i+3),u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n);if(l<1e-10)throw Error('Degenerate face');for(const p of [a,b,c]){pos.push(...p);norm.push(...n.map(x=>x/l));p.forEach((v,k)=>{min[k]=Math.min(min[k],v);max[k]=Math.max(max[k],v)})}}
 primitives.push({attributes:{POSITION:attr(pos,min,max),NORMAL:attr(norm)},material:m,mode:4});}
 const j={asset:{version:'2.0',generator:'Shadowreach experimental axe silhouettes'},scene:0,scenes:[{nodes:[0]}],nodes:[{name:'Hache '+tier,mesh:0}],meshes:[{primitives}],materials,buffers:[{byteLength:offset}],bufferViews:views,accessors};
 const enc=Uint8Array.from(JSON.stringify(j),c=>c.charCodeAt(0)),pad=(4-enc.length%4)%4,jn=enc.length+pad,total=12+8+jn+8+offset,glb=new Uint8Array(total),dv=new DataView(glb.buffer);
 dv.setUint32(0,0x46546c67,true);dv.setUint32(4,2,true);dv.setUint32(8,total,true);dv.setUint32(12,jn,true);dv.setUint32(16,0x4e4f534a,true);glb.fill(32,20,20+jn);glb.set(enc,20);dv.setUint32(20+jn,offset,true);dv.setUint32(24+jn,0x004e4942,true);let k=28+jn;for(const b of chunks){glb.set(b,k);k+=b.length;}
 return {glb,triangles:groups.reduce((a,g)=>a+g.length/3,0)};
}
if(typeof module!=='undefined')module.exports={buildAxe};
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module){
 const fs=require('node:fs'),path=require('node:path'),out=process.argv[2]||'assets/armurerie-premium';fs.mkdirSync(out,{recursive:true});
 for(const tier of ['COMMUN','PEU_COMMUN','RARE','EPIQUE','HEROIQUE','MYTHIQUE','ARTEFACT','LEGENDAIRE','IMMORTEL','DIVIN']){const r=buildAxe(tier);fs.writeFileSync(path.join(out,'Hache_Forme_'+tier+'.glb'),r.glb);console.log(tier,r.triangles,r.glb.length);}
}
