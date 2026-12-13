const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-3.js'),'utf8');
const code=src.slice(src.indexOf('/* GO202:'),src.indexOf('/* width-to-height of each sprite'));
const makeReader=new Function(code+';return makeEquipmentPlaneReaderGO202')();
test('GO202 equipment planes decode once per unchanged loadout, retaining exact markup through poses',()=>{
 let parses=0,raw=JSON.stringify({back:'<img src="back.png">',legs:'<img src="legs.png">',front:'<img src="front.png">'});
 const reader=makeReader(s=>{parses++;return JSON.parse(s)}),first=reader(raw);
 for(let i=0;i<180;i++)assert.equal(reader(raw),first);
 assert.equal(parses,1);
 const changed=JSON.stringify({back:'',legs:'',front:'<img src="new.png">'});
 assert.equal(reader(changed).front,'<img src="new.png">');assert.equal(parses,2);
 assert.equal(reader(''),null);assert.equal(reader(raw).back,first.back);assert.equal(parses,3);
 const render=new Function('HERO_EQUIP_V410_ENABLED','getEquipBodyHTML',code+';return heroEquipmentLayersHTML')(true,()=>raw);
 for(const tilt of [-10,0,10]){const html=render({},tilt,1);assert.ok(html.includes('rotate('+tilt+'deg) scale(1)'));assert.ok(html.indexOf('back.png')<html.indexOf('legs.png'));assert.ok(html.indexOf('legs.png')<html.indexOf('front.png'));}
 raw=changed;assert.ok(!render({},0,1).includes('back.png'));assert.ok(render({},0,1).includes('new.png'));
 assert.ok(src.includes('old.innerHTML!==fresh.innerHTML'));
});
