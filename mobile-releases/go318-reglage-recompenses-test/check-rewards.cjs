const {webkit}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8137/forge-lab.html';
const ROOT='shadowreach.forge-laboratory.go222.cutover.v1';
const CLASSIC='shadowreach.save.local';
const TRY='shadowreach.practice.go317.local.shadowreach.practice.go317.profile.v1';
(async()=>{let b=await webkit.launch();try{
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await ctx.addInitScript(()=>{window.__testNative317=window.localStorage;window.__testSession317=window.sessionStorage;});
 const pg=await ctx.newPage(),errors=[];pg.setDefaultTimeout(12000);pg.on('pageerror',e=>{errors.push(e.message);console.error('PAGE',e.message)});
 await pg.goto(URL,{waitUntil:'domcontentloaded'});
 await pg.waitForFunction(()=>typeof defaultState==='function'&&!!window.ShadowreachForgeFlow);
 const expected=await pg.evaluate(({ROOT,CLASSIC})=>{
  const s=defaultState("Profil fictif normal");s.migrations={campaign800V322:true};s.gold=721;const v=ShadowreachForgeFlow.migrateLegacy(s);
  if(!v.ok)throw Error(v.reason);
  const raw=JSON.stringify(v.state);
  __testNative317.setItem(ROOT+'.original',JSON.stringify(s));__testNative317.setItem(ROOT,raw);__testNative317.setItem(CLASSIC,'profil-original-fixture-intact');
  __testSession317.setItem('test-fixture','normal');
  return raw;
 },{ROOT,CLASSIC});
 await pg.reload({waitUntil:'domcontentloaded'});
 await pg.locator('#srPracticeSwitch317').waitFor({timeout:15000});
 assert.equal(await pg.evaluate(()=>S.playerName),"Profil fictif normal");
 assert.equal(await pg.evaluate(()=>S.gold),721);
 await pg.locator('#srPracticeSwitch317').dispatchEvent('click');
 await pg.waitForURL(/partie=test/);
 await pg.waitForFunction(()=>window.ShadowreachPractice317&&document.querySelector('#srPracticeSwitch317'));
 const st=await pg.evaluate(({ROOT,CLASSIC,TRY})=>({
  normal:__testNative317.getItem(ROOT),classic:__testNative317.getItem(CLASSIC), current:[S.level,S.floor,S.forge.level,S.playerName],
  otherRead:localStorage.getItem(ROOT),session:sessionStorage.getItem("test-fixture"),created:JSON.parse(__testNative317.getItem(TRY)).shadowreachPractice317,
  twoExports:[ShadowreachPractice317.writeExport(S),JSON.stringify(S)]}),{ROOT,CLASSIC,TRY});
 assert.deepEqual(st.current,[1,1,1,'Partie test']);
 assert.equal(st.classic,'profil-original-fixture-intact');assert.equal(st.otherRead,null);assert.equal(st.session,null);assert.equal(st.created,true);
 assert.equal(JSON.parse(st.normal).gold,JSON.parse(expected).gold);
 const atLeave=st.normal;
 await pg.evaluate(()=>{S.forge.level=10;ACT.accomplishments();});
 const first=pg.locator('[data-practice-objective="forge10"]');
 assert.match(await first.innerText(),/Aucune récompense définie/);
 assert.equal(await pg.locator('[data-practice-claim]').count(),0);
 await pg.locator('[data-practice-config="forge10"]').click();
 const balance=await pg.evaluate(()=>S.gold);
 await pg.locator('#srPracticeAmount318').fill('25');
 await pg.locator('[data-practice-save]').click();
 assert.equal(await pg.evaluate(()=>S.gold),balance);
 assert.equal(await pg.evaluate(()=>S.practiceRewards318.forge10.amount),25);
 assert.equal(await pg.locator('[data-practice-claim="forge10"]').count(),1);
 await pg.locator('[data-practice-config=""]').click();
 await pg.locator('#srPracticeGoal318').selectOption('forge15');
 await pg.locator('#srPracticeAmount318').fill('40');
 await pg.locator('[data-practice-save]').click();
 assert.equal(await pg.evaluate(()=>S.practiceRewards318.forge15.amount),40);
 assert.equal(await pg.locator('[data-practice-claim="forge15"]').count(),0);
 // Challenge the same handler with a stale target in this local test fixture.
 await pg.evaluate(()=>{
  const pane=document.getElementById('srPracticeRewards318');
  const model=pane.querySelector('[data-practice-claim="forge10"]');
  const b=document.createElement('button');b.dataset.practiceClaim='forge15';b.onclick=model.onclick;pane.append(b);b.click();b.remove();
 });
 assert.equal(await pg.evaluate(()=>S.gold),balance);
 await pg.evaluate(()=>{window.__testOldClaim318=document.querySelector('[data-practice-claim="forge10"]').onclick;});
 await pg.locator('[data-practice-claim="forge10"]').click();
 assert.equal(await pg.evaluate(()=>S.gold),balance+25);
 assert.equal(await pg.evaluate(()=>S.gems),0);
 await pg.evaluate(()=>{
  const pane=document.getElementById('srPracticeRewards318');
  const b=document.createElement('button');b.dataset.practiceClaim='forge10';b.onclick=window.__testOldClaim318||pane.querySelector('[data-practice-config]')?.onclick;pane.append(b);b.click();b.remove();
 });
 assert.equal(await pg.evaluate(()=>S.gold),balance+25);
 assert.equal(await pg.evaluate(()=>S.accomplishments.claimed.forge10),true);
 await pg.evaluate(()=>document.querySelector('[data-act="closeModal"]').click());

 const backing=await pg.evaluate(async ({ROOT,CLASSIC})=>{
  localStorage.setItem(ROOT,'only-new-scope');localStorage.setItem(CLASSIC,'only-new-scope');
  sessionStorage.setItem('test-fixture','test');
  const raw=ShadowreachPractice317.writeExport(S);
  let acceptsNormal=false;try{ShadowreachPractice317.readExport(JSON.stringify(S));acceptsNormal=true;}catch(_){}
  const normalGameAcceptsPractice=ShadowreachForgeProfileCheck.prepare(raw,Object.keys(defaultState('Héros'))).ok;
  S.gold=350;const saved=saveNow();
  let contacted=false;try{await fetch('/forge-lab.html?noise-fixture');contacted=true;}catch(_){}
  return {normal:__testNative317.getItem(ROOT),classic:__testNative317.getItem(CLASSIC),session:__testSession317.getItem("test-fixture"),
   saved,contacted,acceptsNormal,normalGameAcceptsPractice,exportGold:JSON.parse(ShadowreachPractice317.readExport(raw)).gold};
 },{ROOT,CLASSIC});
 assert.equal(backing.normal,atLeave);assert.equal(backing.classic,'profil-original-fixture-intact');assert.equal(backing.session,'normal');
 assert.equal(backing.saved,true);assert.equal(backing.contacted,false);assert.equal(backing.acceptsNormal,false);assert.equal(backing.normalGameAcceptsPractice,false);
 const second=await ctx.newPage();await second.goto(URL+'?partie=test',{waitUntil:'domcontentloaded'});await second.getByRole('alert').filter({hasText:'save-in-use'}).waitFor({timeout:10000});await second.close();
 await pg.reload({waitUntil:'domcontentloaded'});await pg.locator('#srPracticeSwitch317').waitFor({timeout:12000});
 assert.equal(await pg.evaluate(()=>S.gold),350);
 assert.equal(await pg.evaluate(()=>S.accomplishments.claimed.forge10),true);
 assert.equal(await pg.evaluate(()=>S.practiceRewards318.forge10.amount),25);
 await pg.evaluate(()=>{ACT.accomplishments();const pane=document.getElementById('srPracticeRewards318');const b=document.createElement('button');b.dataset.practiceClaim='forge10';b.onclick=window.__testOldClaim318||pane.querySelector('[data-practice-config]')?.onclick;pane.append(b);b.click();b.remove();});
 assert.equal(await pg.evaluate(()=>S.gold),350);
 await pg.evaluate(()=>document.querySelector('[data-act="closeModal"]').click());
 assert.equal(await pg.evaluate(({ROOT})=>__testNative317.getItem(ROOT),{ROOT}),atLeave);
 await pg.locator('#srPracticeSwitch317').dispatchEvent('click');
 await pg.waitForURL(u=>!u.searchParams.has('partie'));
 await pg.locator('#srPracticeSwitch317').waitFor({timeout:12000});
 assert.equal(await pg.evaluate(()=>S.gold),721);assert.equal(await pg.evaluate(()=>S.shadowreachPractice317),undefined);
 await pg.evaluate(()=>{S.forge.level=10;ACT.accomplishments();document.querySelector('[data-ach-tab="forge"]')?.click();});
 assert.equal(await pg.locator('#srPracticeRewards318').count(),0);
 assert.equal(await pg.locator('[data-ach="forge10"]').count(),1);
 assert.match(await pg.locator('[data-ach-id="forge10"]').innerText(),/7 500 Or/);

 assert.deepEqual(errors,[]);
 console.log('WebKit 390 : partie isolée, réglage sans crédit, attribution unique y compris après rechargement, récompense normale inchangée');
 await ctx.close();
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
