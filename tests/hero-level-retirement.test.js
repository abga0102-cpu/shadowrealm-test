const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-2.js'),'utf8');
const body=src.slice(src.indexOf('function grantLevels(s)'),src.indexOf('/* -------- enemy / wave construction'));
const grant=new Function(body+'\nreturn grantLevels;')();
test('retirement freezes former level and XP, preserving existing allocated and unallocated points',()=>{
 for(const level of [1,10,99,100]){
  const state={level,exp:999999999,statPoints:17,stats:{sante:45,degats:20,critred:12},ascensionAvailable:level===100};
  const before=JSON.stringify(state);for(let n=0;n<100;n++)grant(state);assert.equal(JSON.stringify(state),before);
 }
});
test('both campaign payout paths stop adding hero XP and preserve gold payouts',()=>{
 assert.ok(src.includes('s.gold += earnedGold;'));assert.ok(src.includes('st.gold += paidGold;'));
 assert.ok(!src.includes('s.exp += earnedExp'));assert.ok(!src.includes('st.exp += paidExp'));assert.ok(!src.includes('rewardAcc.exp += expReward'));
});
