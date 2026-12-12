const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-5.js'),'utf8');
const code=src.slice(src.indexOf('function reconcileDirectArenaGO161'),src.indexOf('function render() {',src.indexOf('function reconcileDirectArenaGO161')));
function runChecks(assert,code){
 let fresh=[];
 const doc={createElement:()=>({content:{get children(){return fresh}},set innerHTML(v){}})};
 const reconcile=new Function("document",code+";return reconcileDirectArenaGO161")(doc);
 function fixture(ids){const sc={children:[],removed:[],adopt(n){n.remove=()=>{this.removed.push(n.id);this.children.splice(this.children.indexOf(n),1)};return n},insertBefore(n,b){this.children.splice(this.children.indexOf(b),0,this.adopt(n))},appendChild(n){this.children.push(this.adopt(n))}};sc.children=ids.map(id=>sc.adopt({id}));return sc;}
 const sc=fixture(["old-header","arenaSlot","old-footer"]),slot=sc.children[1],arena={parentNode:slot};
 fresh=[{id:"new-header"},{id:"arenaSlot"},{id:"new-footer"}];
 assert.equal(reconcile(sc,"",arena),true);assert.equal(sc.children[1],slot);assert.equal(arena.parentNode,slot);assert.deepEqual(sc.children.map(n=>n.id),["new-header","arenaSlot","new-footer"]);assert.deepEqual(sc.removed,["old-header","old-footer"]);
 fresh=[{id:"new-header"}];assert.equal(reconcile(sc,"",arena),false);assert.equal(sc.children[1],slot);
 fresh=[{id:"arenaSlot"},{id:"arenaSlot"}];assert.equal(reconcile(sc,"",arena),false);
 assert.equal(reconcile(sc,"",null),false);assert.equal(reconcile(sc,"",{parentNode:{}}),false);
 fresh=[{id:"arenaSlot"},{id:"new-footer"}];assert.equal(reconcile(sc,"",arena),true);assert.equal(sc.children[0],slot);
}
test('direct combat slot remains attached across passive refreshes',()=>runChecks(assert,code));
test('route and combat changes bypass direct reconciliation',()=>assert.match(src,/render\.__srRouteGO161===route&&render\.__srCombatGO161===combat&&!!combat/));
