/* Isolated preview: retain fighter DOM and image nodes, never change simulation. */
(function(){
'use strict';
const q=new URLSearchParams(location.search);
if(q.get('swordPreview')!=='1'||q.get('arenaRetained')==='0')return;
const tpl=document.createElement('template');
let disabled=false,frames=0,reused=0,created=0,failures=0,last=0,intervals=[],costs=[];
const key=n=>n.nodeType===1?n.getAttribute('data-sr-unit-key'):null;
function signature(n){
 if(n.nodeType!==1)return String(n.nodeType);
 return n.namespaceURI+'|'+n.localName+'|'+(n.getAttribute('class')||'').trim().split(/\s+/)[0];
}
function attrs(a,b){
 for(const name of a.getAttributeNames())if(!b.hasAttribute(name))a.removeAttribute(name);
 for(const name of b.getAttributeNames()){
  const value=b.getAttribute(name);
  if(a.getAttribute(name)!==value)a.setAttribute(name,value);
 }
}
function patch(a,b){
 if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return;}
 attrs(a,b);
 const pool=new Map();
 for(const child of a.childNodes){const k=signature(child);if(!pool.has(k))pool.set(k,[]);pool.get(k).push(child);}
 const keep=new Set(),ordered=[];
 for(const child of Array.from(b.childNodes)){
  const old=pool.get(signature(child))?.shift();
  if(old){patch(old,child);keep.add(old);ordered.push(old);}else ordered.push(child);
 }
 for(const child of Array.from(a.childNodes))if(!keep.has(child))child.remove();
 let cursor=a.firstChild;
 for(const child of ordered){if(child===cursor)cursor=cursor.nextSibling;else a.insertBefore(child,cursor);}
}
function record(ms){
 const now=performance.now();
 if(last&&now-last<1000)intervals.push(now-last);last=now;
 costs.push(ms);if(intervals.length>180)intervals.shift();if(costs.length>180)costs.shift();
}
function update(layer,html){
 if(disabled||!layer)return false;
 const start=performance.now();
 try{
  tpl.innerHTML=html;
  const incoming=Array.from(tpl.content.childNodes),old=new Map(),seen=new Set();
  for(const n of layer.childNodes){const k=key(n);if(k!==null){if(old.has(k))throw Error('duplicate old fighter key');old.set(k,n);}}
  for(const n of incoming){const k=key(n);if(k!==null){if(seen.has(k))throw Error('duplicate new fighter key');seen.add(k);}}
  const keep=new Set(),ordered=[];
  for(const n of incoming){
   const k=key(n),prev=k!==null?old.get(k):null;
   if(prev&&prev.localName===n.localName){patch(prev,n);keep.add(prev);ordered.push(prev);reused++;}
   else{ordered.push(n);if(k!==null)created++;}
  }
  for(const n of Array.from(layer.childNodes))if(!keep.has(n))n.remove();
  let cursor=layer.firstChild;
  for(const n of ordered){if(n===cursor)cursor=cursor.nextSibling;else layer.insertBefore(n,cursor);}
  tpl.content.replaceChildren();frames++;record(performance.now()-start);return true;
 }catch(e){disabled=true;failures++;tpl.content.replaceChildren();console.warn('Retained arena disabled; original renderer restored',e);return false;}
}
function avg(xs){return xs.length?xs.reduce((a,b)=>a+b,0)/xs.length:0;}
function snapshot(){const interval=avg(intervals);return {active:!disabled,frames,reused,created,failures,renderFPS:interval?Math.round(1000/interval):null,patchMs:Math.round(avg(costs)*100)/100};}
window.SRRetainedArena={update,snapshot};
})();
