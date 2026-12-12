const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const src=read('game-5.js'),g2=read('game-2.js'),runes=require('../rune-economy-go129.js');
const code=src.slice(src.indexOf('const GEM_DEALS ='),src.indexOf('function scrBoutique()'));
const grant=g2.slice(g2.indexOf('function grantRunesGO130('),g2.indexOf('function runeRewardLabelGO130('));
const api=new Function('C','RULES','window',grant+'\n'+code+'\nreturn {status:rubyDealStatusGO149,apply:applyRubyDealGO149,deals:GEM_DEALS};')({},{UNIVERSAL_KEY_CAP:6},{ShadowreachRuneEconomyGO129:runes});
const make=()=>({gems:700,universalKeys:5,minerai:10,accels:{}});
test('existing prices and rewards remain unchanged',()=>{
 assert.deepEqual(api.deals.map(d=>d.cost),[100,200,500,300]);
 for(const d of api.deals){const s=make();assert.equal(api.apply(s,d.id).ok,true);assert.equal(s.gems,700-d.cost);if(d.id==='key')assert.equal(s.universalKeys,6);if(d.id==='minerai')assert.equal(s.minerai,5010);if(d.id==='acc15')assert.equal(runes.value(s.runesGO129),75);if(d.id==='acc60')assert.equal(runes.value(s.runesGO129),120);}
});
test('capped keys, invalid IDs and insufficient rubies never debit the balance',()=>{
 for(const [s,id] of [[{...make(),universalKeys:6},'key'],[make(),'invalid'],[{...make(),gems:99},'key'],[{...make(),gems:199},'acc15']]){const before=JSON.stringify(s);assert.equal(api.status(s,id).ok,false);assert.equal(api.apply(s,id).ok,false);assert.equal(JSON.stringify(s),before);}
});
test('buying the final key is allowed but a second purchase is rejected',()=>{const s=make();assert.equal(api.apply(s,'key').ok,true);assert.equal(api.apply(s,'key').ok,false);assert.equal(s.gems,600);assert.equal(s.universalKeys,6);});