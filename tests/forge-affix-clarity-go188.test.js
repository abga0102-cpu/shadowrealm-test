const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','forge-comparison-authority-v146.js'),'utf8');
const helper=src.slice(src.indexOf('/* GO188:'),src.indexOf('function tradeoffHtml('));
const trade=src.split('\n').find(l=>l.startsWith('function tradeoffHtml('));
const diff=new Function(helper+';return affixTradeoffsGO188')();
test('all positive and negative tradeoffs remain visible and correctly classified',()=>{
 const defs={a:{label:'ATQ & PV'},b:{label:'Recharge',negative:true},c:{label:'Critique'},d:{label:'Vitesse'},e:{label:'Défense',negative:true},f:{label:'Précision'}};
 const next={a:5,b:1,c:4,d:2,e:8,f:0},prev={a:1,b:4,c:0,d:0,e:3,f:2};
 const result=diff(next,prev,defs);assert.deepEqual(result.gains,['ATQ & PV +4%','Recharge -3%','Critique +4%','Vitesse +2%']);assert.deepEqual(result.losses,['Défense +5%','Précision -2%']);
 assert.deepEqual(diff({a:2},{a:2},defs),{gains:[],losses:[]});
 assert.deepEqual(diff({a:NaN,b:Infinity},{},defs),{gains:[],losses:[]});
 const render=new Function('affixMap','AFFIX_BY_KEY','esc2',helper+'\n'+trade+';return tradeoffHtml')(x=>x,defs,v=>v.replace(/&/g,'&amp;').replace(/</g,'&lt;'));
 const html=render(next,prev);for(const label of ['ATQ &amp; PV','Recharge','Critique','Vitesse','Défense','Précision'])assert.ok(html.includes(label));
 assert.ok(!html.includes('&amp;amp;'));assert.equal(render(next,null),'');
});
