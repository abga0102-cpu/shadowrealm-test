const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const url='http://127.0.0.1:8080/forge-reprise/forge-lab.html';
const members=new Map();let imported=0,credentialFetches=0;
const transport=`export function joinRoom(config,roomId,callbacks){window.observedRelay=config.rtcConfig?.iceServers;window.observedPolicy=config.rtcConfig?.iceTransportPolicy;window.observedRoom=config.appId;window.fireConnectError=()=>callbacks.onJoinError({error:'test-only error'});const r={leave(){return window.bridge284('leave')},makeAction(){const action={send:(payload)=>window.bridge284('send',payload)};window.receive284=(name,payload)=>{if(name==='message')action.onMessage?.(payload.message,{peerId:payload.peer}); else if(name==='join')r.onPeerJoin?.(payload.peer); else if(name==='leave')r.onPeerLeave?.(payload.peer)};return action;}};window.bridge284('join');return r}`;
async function open(browser,name,width=390,height=844){
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},deviceScaleFactor:1});
  await context.route('**/world-transport284.js?*',route=>{imported++;return route.fulfill({contentType:'application/javascript',body:transport})});
  await context.route('**/test-turn-credentials',route=>{credentialFetches++;return route.fulfill({json:{iceServers:[{urls:'stun:ignored.invalid'},{urls:['turns:relay-fixture.invalid:443','https://ignored.invalid'],username:'ephemeral-fixture',credential:'ephemeral-fixture-secret'}]}})});
  const page=await context.newPage();page.setDefaultTimeout(45000);
  await page.addInitScript(()=>document.addEventListener('DOMContentLoaded',()=>{const meta=document.querySelector('meta[name=shadowreach-world-relay]')||document.createElement('meta');meta.name='shadowreach-world-relay';meta.content='/test-turn-credentials';meta.dataset.required='true';if(!meta.isConnected)document.head.append(meta)}));
  async function tell(other,kind,payload){await other.evaluate(([k,p])=>window.receive284?.(k,p),[kind,payload]);}
  await page.exposeBinding('bridge284',async (_source,kind,message)=>{
    if(kind==='join'){for(const [id,other] of members){await tell(page,'join',{peer:id});await tell(other,'join',{peer:name})}members.set(name,page);}
    if(kind==='leave'){members.delete(name);for(const other of members.values())await tell(other,'leave',{peer:name});}
    if(kind==='send')for(const [id,other] of members)if(id!==name)await tell(other,'message',{peer:name,message});
  });
  page.on('pageerror',e=>console.error(e.message));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('meta[name=shadowreach-build]').getAttribute('content'),'2026.12.14.go284-monde');
  await page.locator('#forgeRestore258').waitFor();
  const fixture=await page.evaluate(()=>{
   const original=defaultState('Emberwood');original.migrations={campaign800V322:true};original.level=40;original.floor=25;original.step=1;original.recordFloor=25;original.checkpoint=25;original.forge.summonCount=100;original.forge.lifetimeCount=100;original.tutorial.seen=Object.fromEntries(['combat','equipement','competence','familier','forge','raid','megaBoss','tree','rebirth'].map(k=>[k,true]));original.tutorial.forgeIntroCompletedV321=true;original.minerai=10000;original.gold=10000;original.forge.level=36;original.forge.autoForge=false;original.forge.filter=false;
   const raw=JSON.stringify(original),plan=ShadowreachForgeProfileCheck.prepare(raw,Object.keys(defaultState('Héros')));
   if(!plan.ok||!plan.changed)throw Error('fixture '+JSON.stringify(plan));
   return {original:raw,copy:JSON.stringify(plan.state),birth:original.firstSeen};
  });
  const inputs=page.locator('#forgeRestore258 input[type=file]');
  await inputs.nth(0).setInputFiles({name:'copy.json',mimeType:'application/json',buffer:Buffer.from(fixture.copy)});
  await inputs.nth(1).setInputFiles({name:'original.json',mimeType:'application/json',buffer:Buffer.from(fixture.original)});
  await page.getByRole('button',{name:'Reprendre ma sauvegarde'}).click();
  await page.waitForFunction(()=>typeof S!=='undefined'&&S?.playerName==='Emberwood'&&document.querySelector('#homeForge')&&forgeLabOwnerGO215);
  await page.evaluate(()=>closeModal());
  try{
   await page.waitForFunction(()=>!document.querySelector('#homeForge.srFeatureLocked')&&!document.querySelector('#tutorialCard'));
  }catch(err){
   console.error('UNLOCK DIAGNOSTIC',JSON.stringify(await page.evaluate(()=>({
    floor:S.floor,recordFloor:S.recordFloor,checkpoint:S.checkpoint,level:S.level,forge:S.forge.level,
    unlocked:window.__srProgressionUnlocksV316?.forgeUnlocked?.(),
    forgeClass:document.querySelector('#homeForge')?.className,
    lockText:document.querySelector('#homeForge .srFeatureLock')?.textContent,
    tutorial:document.querySelector('#tutorialCard')?.dataset.tutorialKey,
    seen:S.tutorial?.seen,route,saveBlocked:saveLoadGuardV430.blocked,bootErrors:window.__srBootErrors
   }))));
   throw err;
  }
  assert.equal(await page.evaluate(()=>S.tutorial.seen.combat),true);

  await page.evaluate(n=>{S.playerName=n},name);
  await page.locator('.worldPeek284').click();
  assert.match(await page.locator('#world284').innerText(),/adresse IP potentiellement visible/);
  assert.equal(await page.locator('#world284 form').isVisible(),false);
  return page;
}
(async()=>{
 const browser=process.env.QENGINE==='chromium'?await chromium.launch({executablePath:process.env.CHROMIUM_PATH}):await webkit.launch({});
 try{
  const [a,b]=await Promise.all([open(browser,'Lune'),open(browser,'Silex')]);
  assert.equal(imported,0,'Opening the chat does not start network transport');
  assert.equal(credentialFetches,0,'Opening the chat does not fetch relay credentials');
  await a.locator('#world284 .join284').click();
  await a.waitForFunction(()=>typeof window.receive284==='function');
  assert.equal(await a.evaluate(()=>window.observedPolicy),'relay');
  assert.equal(await a.evaluate(()=>window.observedRoom),'shadowreach-world-284-private-pilot');
  assert.deepEqual(await a.evaluate(()=>window.observedRelay),[{urls:['turns:relay-fixture.invalid:443'],username:'ephemeral-fixture',credential:'ephemeral-fixture-secret'}]);
  await a.evaluate(()=>window.fireConnectError());
  await a.getByRole('button',{name:'Réessayer la connexion'}).click();
  await a.waitForFunction(()=>document.querySelector('#world284 .join284')?.textContent==='Quitter le salon');
  assert.equal(credentialFetches,2,'Retry obtains fresh relay credentials');
  await b.locator('#world284 .join284').click();
  await a.waitForFunction(()=>document.querySelector('#world284 small').textContent.startsWith('1 '),null,{timeout:25000});
  for(const text of ['<img onerror=x>','Salut !','Tu as trouvé du minerai ?']){
    await a.locator('#world284 input').fill(text);
    await a.locator('#world284 form button').click();
    await b.locator('#world284 section').getByText(text,{exact:false}).first().waitFor();
    await a.waitForTimeout(1100);
  }
  assert.equal(await b.locator('#world284 section img').count(),0);
  await b.locator('#world284 header button').click();
  assert.equal(await b.locator('.worldPeek284>span>span').count(),2);
  if(process.env.CAPTURE_DIR)await b.screenshot({path:process.env.CAPTURE_DIR+'/GO284-chat.png'});
  await b.locator('.worldPeek284').click();
  await b.locator('#world284 section button').first().click();
  assert.equal(await b.locator('#world284 section div').count(),0);
  await a.locator('.join284').click();
  await b.waitForFunction(()=>document.querySelector('#world284 small').textContent.startsWith('0 '));
  console.log('PASS isolated chat transport: opt-in, relay, retry, preview, text safety, mute, leave');
 }finally{await browser.close()}
})();
