const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','combat-animation-v169.js'),'utf8');
const code=src.slice(src.indexOf('function fighterNodesGO164'),src.indexOf('  const PROFILES='));
const nodes=new Function(code+';return fighterNodesGO164')();
test('combat animation identifies fighters by their stable IDs instead of DOM position',()=>{const make=id=>({getAttribute:()=>id}),hero=make('hero'),a=make('enemy-1'),b=make('enemy-2'),extra=make(null);assert.equal(nodes([a,b,hero]).get('hero'),hero);assert.equal(nodes([b,a]).get('enemy-1'),a);assert.equal(nodes([b,extra,hero]).get('enemy-2'),b);assert.equal(nodes([hero,b]).get('enemy-1'),undefined);assert.equal(nodes([extra]).get('hero'),undefined);assert.equal(nodes([b,hero,a]).get('enemy-1'),a);assert.match(src,/visualCombatGO164=c;heroState\.init=false;enemyState\.clear\(\)/);});
