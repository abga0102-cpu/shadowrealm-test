const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','familiars-stock-authority-v275.js'),'utf8');
const code=src.slice(src.indexOf('  function rank('),src.indexOf('  function stockPanel('));
const api=new Function('PET_RARITY_ORDER',code+';return {storedStockSummary,storedCardPairs}')(['COMMUN','RARE','DIVIN']);
const card=id=>({querySelector:()=>({getAttribute:()=>id})});
const eggs=[{id:'a',rarity:'COMMUN'},{id:'b',rarity:'DIVIN'},{id:'c',rarity:'RARE'},{id:'d',rarity:'DIVIN'}];
test('stock counts and sorting are read-only and use actual button IDs, not card position',()=>{
 const cards=['c','d','a','b'].map(card),before=JSON.stringify(eggs);
 assert.deepEqual(api.storedStockSummary(eggs),[{rarity:'DIVIN',count:2},{rarity:'RARE',count:1},{rarity:'COMMUN',count:1}]);
 assert.deepEqual(api.storedStockSummary([]),[]);
 assert.deepEqual(api.storedCardPairs(cards,eggs).map(p=>p.egg?.id),['d','b','c','a']);
 assert.equal(JSON.stringify(eggs),before);
 assert.deepEqual(cards.map(c=>c.querySelector().getAttribute()),['c','d','a','b']);
});
test('unknown or duplicate IDs cannot inherit another egg rarity',()=>{
 assert.deepEqual(api.storedCardPairs([card('unknown'),card('b')],eggs).map(p=>p.egg?.id),['b',undefined]);
 assert.deepEqual(api.storedCardPairs([card('a'),card('b')],[...eggs,{id:'a',rarity:'DIVIN'}]).map(p=>p.egg?.id),['b',undefined]);
});
