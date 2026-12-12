const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','forge-ux-v273.js'),'utf8');
const helpers=src.slice(src.indexOf('/* GO185:'),src.indexOf('function syncTool()'));
const {write,attr,cls,setCss}=new Function(helpers+';return {write:forgeWriteGO185,attr:forgeAttrGO185,cls:forgeClassGO185,setCss:forgeCssGO185}')();
test('forge visual setters do not mutate unchanged DOM properties or attributes',()=>{
 let writes=0,hidden=false,state='auto',active=true,css='0px';
 const n={get hidden(){return hidden},set hidden(v){writes++;hidden=v},getAttribute(){return state},setAttribute(k,v){writes++;state=v},classList:{contains(){return active},toggle(k,v){writes++;active=v}},style:{getPropertyValue(){return css},setProperty(k,v){writes++;css=v}}};
 for(let i=0;i<140;i++){write(n,'hidden',false);attr(n,'data-state','auto');cls(n,'auto',true);setCss(n.style,'--tx','0px');}
 assert.equal(writes,0);write(n,'hidden',true);attr(n,'data-state','pause');cls(n,'auto',false);setCss(n.style,'--tx','13px');assert.equal(writes,4);
 assert.equal(hidden,true);assert.equal(state,'pause');assert.equal(active,false);assert.equal(css,'13px');
 for(let i=0;i<140;i++){write(n,'hidden',true);attr(n,'data-state','pause');cls(n,'auto',false);setCss(n.style,'--tx','13px');}assert.equal(writes,4);
});
test('forge stack and transient layouts use guarded writes and retain existing queue policy',()=>{
 assert.ok(src.includes("forgeWriteGO185(entry.node,'hidden',!show)"));
 assert.ok(src.includes("forgeWriteGO185(overflowNode,'textContent'"));
 assert.ok(src.includes("forgeCssGO185(entry.node.style,'--tx'"));
 assert.ok(src.includes("forgeAttrGO185(toolNode,'data-state'"));
 assert.ok(src.includes("MAX_VISIBLE=5,KEEP_LIMIT=30,MAX_TRANSIENT=4,MAX_PENDING=12"));
 assert.ok(src.includes("nativeForgeSummon.apply(this,arguments)"));
});
