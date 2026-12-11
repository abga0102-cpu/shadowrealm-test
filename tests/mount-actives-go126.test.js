const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const code=src.slice(src.indexOf('const MOUNT_ACTIVES_GO126='),src.indexOf('function raidPracticeGuardGO117('));
const api=new Function(code+'\nreturn {activate:activateMountGO126,hit:mountActiveHitGO126};')();
const fight=role=>({raidPracticeGO117:true,status:'fight',mountGO122:{role}});
test('charge and armor affect one positive eligible hit only during the five second window',()=>{
 for(const [role,mul] of [['charge',1.35],['armor',.6]]){
 const c=fight(role);assert.equal(api.activate(c,100),true);assert.equal(api.activate(c,101),false);
 assert.equal(api.hit(c,role,0,200),0);assert.equal(api.hit(c,role,100,200),100*mul);assert.equal(api.hit(c,role,100,201),100);
 const expired=fight(role);api.activate(expired,100);assert.equal(api.hit(expired,role,100,5100),100);
 }
});
test('second wind only resets an inactive recharging guard, once',()=>{
 const c=fight('guard');assert.equal(api.activate(c,100),false);c.practiceGuardReady=12000;c.practiceGuardUntil=2000;
 assert.equal(api.activate(c,1000),false);assert.equal(api.activate(c,3000),true);assert.equal(c.practiceGuardReady,3000);assert.equal(api.activate(c,3001),false);
});
test('paid raid and campaign states cannot activate or apply an experimental ability',()=>{
 const c={...fight('charge'),raidPracticeGO117:false,mountActiveUntilGO126:999,mountActiveUsedGO126:true};
 assert.equal(api.activate(c,100),false);assert.equal(api.hit(c,'charge',100,100),100);assert.equal(api.activate({...fight('armor'),status:'won'},100),false);
});
