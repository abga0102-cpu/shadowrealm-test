const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8'),css=fs.readFileSync(path.join(__dirname,'..','style.css'),'utf8');
const code=src.slice(src.indexOf('/* GO195:'),src.indexOf('function scrCompetences()'));
const status=new Function(code+';return skillCollectionStatusGO195')();
test('skill collection status uses the existing progress and ownership without mutating it',()=>{
 const p=Object.freeze({max:false,count:2,need:3,pct:66.7});
 assert.equal(status(null,false).state,'locked');assert.equal(status(p,false).state,'owned');assert.equal(status(p,true).state,'equipped');
 assert.equal(status(p,false).text,'2/3');
 assert.equal(status({...p,count:3},false).state,'ready');
 assert.equal(status({...p,count:4},true).state,'ready');
 assert.equal(status({...p,max:true},true).text,'MAX');
 assert.equal(status({...p,need:0,count:0},false).state,'owned');
 assert.ok(src.includes('role="progressbar" aria-label="'));
 assert.ok(src.includes('Équipée</small>'));
 assert.ok(src.includes('À améliorer</small>'));
 assert.ok(css.includes('[data-skill-status-go195="ready"]'));
});
