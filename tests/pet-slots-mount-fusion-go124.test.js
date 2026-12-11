const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-1.js'),'utf8');
const code=src.slice(src.indexOf('const MOUNTS_GO122='),src.indexOf('const HERO_STAT_POWER_PER_POINT_PCT'));
const api=new Function(code+'\nreturn {cap:petSlotCapacityGO124,set:petTeamSetGO123,ids:petTeamIdsGO123,info:mountInfoGO122,forge:mountForgeStateGO124,seal:mountSealWinGO124,summon:mountSummonGO124,fuse:mountFuseGO124,pool:mountSummonPoolGO124};')();
test('pet slots require passed campaign milestones and grandfather established teams',()=>{
 const s={recordFloor:30,pets:[{id:'a'},{id:'b'},{id:'c'}],activePetId:'a'};
 assert.equal(api.cap(s),1);assert.equal(api.set(s,'b',1),false);
 s.bossClears={30:true};assert.equal(api.cap(s),2);assert.equal(api.set(s,'b',1),true);
 assert.equal(api.set(s,'c',2),false);s.recordFloor=101;assert.equal(api.cap(s),3);
 assert.equal(api.set(s,'c',2),true);s.recordFloor=1;s.bossClears={};assert.equal(api.cap(s),3);
 assert.equal(api.set(s,null,2),true);assert.equal(api.cap(s),3);
 const old={recordFloor:1,pets:s.pets,activePetId:'a',supportPetIdsGO123:['b','c']};
 assert.equal(api.cap(old),3);assert.equal(api.set(old,null,1),true);assert.equal(api.cap(old),3);
 assert.deepEqual(api.ids(old),['a','c']);
});
test('rehearsal wins earn capped seals only once, summon and fusion preserve all ordinary resources',()=>{
 const s={recordFloor:151,gems:50,minerai:1000,inventory:[]};
 const fight={raidPracticeGO117:true};
 assert.equal(api.seal(s,fight,false),false);assert.equal(api.seal(s,{raidPracticeGO117:false},true),false);
 assert.equal(api.seal(s,fight,true),true);assert.equal(api.seal(s,fight,true),false);
 assert.equal(api.summon(s,0),null);
 for(let i=0;i<8;i++)assert.equal(api.seal(s,{raidPracticeGO117:true},true),true);
 assert.equal(api.forge(s).seals,9);assert.equal(api.pool(s).length,6);
 for(let i=0;i<3;i++)assert.equal(api.summon(s,0),'coursier');
 assert.equal(api.forge(s).seals,0);assert.equal(api.info(s,'coursier').copies,3);
 assert.equal(api.fuse(s,'coursier'),true);assert.equal(api.info(s,'coursier').stars,1);assert.equal(api.info(s,'coursier').bonus,6);
 assert.equal(api.fuse(s,'coursier'),false);assert.equal(api.info(s,'coursier').owned,true);
 assert.equal(s.gems,50);assert.equal(s.minerai,1000);assert.deepEqual(s.inventory,[]);
});
test('caps and invalid inputs cannot pay, fuse or summon outside eligible collection',()=>{
 const s={recordFloor:3,mountForgeGO124:{seals:999,copies:{coursier:9,cerf:5},stars:{coursier:3}}};
 assert.equal(api.forge(s).seals,100);assert.equal(api.pool(s).length,0);
 assert.equal(api.seal(s,{raidPracticeGO117:true},true),false);assert.equal(api.summon(s,0),null);assert.equal(api.fuse(s,'coursier'),false);assert.equal(api.fuse(s,'cerf'),false);
 assert.equal(api.summon({recordFloor:151,mountForgeGO124:{seals:3}},1),null);
});
