const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'..','game-4.js'),'utf8');
const code=src.slice(src.indexOf('function skillModeLabelGO155('),src.indexOf('function scrCompetences()'));
const mode=new Function(code+'return skillModeLabelGO155')();
test('skill collection reflects manual and auto mode and tolerates a stale equipped ID',()=>{
 assert.match(mode(true),/^Mode automatique/);
 assert.match(mode(false),/^Mode manuel/);
 const screen=src.slice(src.indexOf('function scrCompetences()'),src.indexOf('/* ---------------- FAMILIERS'));
 assert.ok(screen.includes('sid && S.skills[sid]'));
 assert.ok(screen.includes('skillModeLabelGO155(S.autoSkills)'));
});
