const {webkit}=require('playwright'),assert=require('node:assert/strict');
const URL='http://127.0.0.1:8137/forge-lab.html';
const ROOT='shadowreach.forge-laboratory.go222.cutover.v1';
const CLASSIC='shadowreach.save.local';
const TRY='shadowreach.practice.go317.local.shadowreach.practice.go317.profile.v1';
(async()=>{let b=await webkit.launch();try{
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 await ctx.addInitScript(()=>{window.__testNative317=window.localStorage;window.__testSession317=window.sessionStorage;});
 const pg=await ctx.newPage(),errors=[];pg.on('pageerror',e=>errors.push(e.message));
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
 await pg.locator('#srPracticeSwitch317').click();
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
 assert.equal(await pg.evaluate(({ROOT})=>__testNative317.getItem(ROOT),{ROOT}),atLeave);
 await pg.locator('#srPracticeSwitch317').click();
 await pg.waitForURL(u=>!u.searchParams.has('partie'));
 await pg.locator('#srPracticeSwitch317').waitFor({timeout:12000});
 assert.equal(await pg.evaluate(()=>S.gold),721);assert.equal(await pg.evaluate(()=>S.shadowreachPractice317),undefined);
 assert.deepEqual(errors,[]);
 console.log('WebKit 390 : niveau 1 séparé, écritures/onglets exclusifs, profils et exports isolés, réseau test bloqué, reprise sans réimporter');
 await ctx.close();
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1)});
