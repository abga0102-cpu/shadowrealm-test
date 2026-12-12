const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','equipment-stats-collapse-v176.js'),'utf8');
const helper=src.slice(src.indexOf('/* GO187:'),src.indexOf('function apply()'));
const activate=new Function(helper+';return statsActivationGO187')();
test('equipment disclosure accepts clicks and keyboard activation without repeat toggles',()=>{
 for(const [event,expected] of [[{type:'click'},true],[{type:'keydown',key:'Enter'},true],[{type:'keydown',key:' '},true],[{type:'keydown',key:'Enter',repeat:true},false],[{type:'keydown',key:'ArrowDown'},false],[{type:'keyup',key:' '},false]])assert.equal(activate(event),expected);
 assert.ok(src.includes("title.setAttribute('role','button');title.tabIndex=0"));
 assert.ok(src.includes("action.setAttribute('aria-hidden','true')"));
 assert.ok(src.includes("title.addEventListener('keydown',toggle)"));
 assert.ok(src.includes("title.setAttribute('aria-expanded',open?'true':'false')"));
 assert.ok(src.includes("setPref(open);sync(open)"));
});
