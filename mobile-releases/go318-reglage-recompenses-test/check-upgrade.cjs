const {webkit}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs');
const ENTRY='http://127.0.0.1:8161/forge-reprise/forge-lab.html', OLD='2026.12.15.go308-accomplissements', NEW='2026.12.15.go319-forge-lab';
const KEY='shadowreach.forge-laboratory.go222.cutover.v1',OLDPATH=process.env.SHADOW_OLD_DIR || 'arms312/site/after/';
(async()=>{const b=await webkit.launch();try{
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await ctx.addInitScript(()=>{window.__fixtureNative=window.localStorage;});
 const p=await ctx.newPage();p.setDefaultTimeout(15000);
 let release=false;const seen=new Set(), errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 p.on('response',r=>{if(r.status()===200)seen.add(r.url())});
 await p.route('**/forge-lab.html*',r=>release?r.continue():r.fulfill({path:OLDPATH+'forge-lab.html',contentType:'text/html'}));
 await p.route(/forge-lab-game-[25]\.js\?v=(cristal302|armes-311)$/,r=>{
  const file=new globalThis.URL(r.request().url()).pathname.split('/').pop();return r.fulfill({path:OLDPATH+file,contentType:'application/javascript'});
 });
 await p.goto(ENTRY,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof defaultState==='function'&&!!window.ShadowreachForgeFlow);
 await p.evaluate(({KEY})=>{
  const s=defaultState('Profil mise à jour fictif');s.migrations={campaign800V322:true};s.gold=721;s.gems=88;s.forge.level=7;const v=ShadowreachForgeFlow.migrateLegacy(s);
  if(!v.ok)throw Error(v.reason);__fixtureNative.setItem(KEY+'.original',JSON.stringify(s));__fixtureNative.setItem(KEY,JSON.stringify(v.state));
 },{KEY});
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof S!=='undefined'&&S.gold===721);
 assert.equal(await p.locator('meta[name=shadowreach-build]').getAttribute('content'),OLD);
 assert.equal(await p.locator('#srPracticeSwitch317').count(),0);
 const baseline=await p.evaluate(()=>[S.playerName,S.gold,S.gems,S.forge.level]);
 const original=await p.evaluate(k=>__fixtureNative.getItem(k+'.original'),KEY);
 release=true;
 await p.evaluate(()=>{lastFreshnessCheck=0;document.dispatchEvent(new Event('visibilitychange'));});
 await p.waitForURL(u=>u.searchParams.get('v')===NEW);
 await p.locator('#srPracticeSwitch317').waitFor();
 assert.equal(await p.locator('meta[name=shadowreach-build]').getAttribute('content'),NEW);
 assert.equal(new globalThis.URL(p.url()).pathname,'/forge-reprise/forge-lab.html');
 assert.deepEqual(await p.evaluate(()=>[S.playerName,S.gold,S.gems,S.forge.level]),baseline);
 assert.equal(await p.evaluate(k=>__fixtureNative.getItem(k+'.original'),KEY),original);
 for (const f of ['forge-lab-game-2.js','forge-lab-game-5.js','forge-practice-scope-go317.js']) assert([...seen].some(u=>u.endsWith(f+'?v=practice319')),f);
 assert.deepEqual(errors,[]);
 console.log('GO313 → GO319 : actualisation au retour dans l’appli, même adresse, progression fictive et original conservés, nouveaux scripts chargés.');
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
