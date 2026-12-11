const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('const SKILL_BUILD_GO115'),src.indexOf('function skillBuildMetricGO115'));
const {plan,role}=new Function(code+'\nreturn {plan:skillBuildPlanGO115,role:skillBuildRoleGO115};')();
const defs=[{id:'hit',type:'PERFORATION'},{id:'wave',type:'AOE'},{id:'heal',type:'HEAL'},{id:'shield',eff:{stat:'dmgRed'}},{id:'boost',eff:{stat:'vuln'}},{id:'locked',type:'AOE'}];
const state={skills:Object.fromEntries(defs.slice(0,5).map(d=>[d.id,{level:1}]))};
test('profiles select different roles and never select locked or duplicate skills',()=>{
 const original=JSON.stringify(state);
 for(const [mode,first] of [['boss','hit'],['waves','wave'],['endurance','heal']]){
  const ids=plan(state,defs,3,mode,()=>1);assert.equal(ids[0],first);assert.equal(ids.length,3);assert.equal(new Set(ids).size,3);assert.ok(ids.every(id=>state.skills[id]));
 }
 assert.equal(JSON.stringify(state),original);
});
test('small collections and invalid profiles remain safe',()=>{
 assert.deepEqual(plan({skills:{}},defs,3,'boss',()=>1),[]);
 assert.deepEqual(plan(state,defs,0,'boss',()=>1),[]);
 assert.deepEqual(plan(state,defs,3,'invalid',()=>1),[]);
 assert.equal(plan(state,defs,10,'waves',()=>1).length,5);
 assert.equal(role({type:'MULTI'}),'area');
 assert.equal(role({eff:{stat:'regen'}}),'heal');
});
