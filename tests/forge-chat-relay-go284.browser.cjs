const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
// Uses actual WebRTC data channels plus a local TURN fixture; Nostr signaling is isolated.
// Start a local TURN test server on 127.0.0.1:34782 with the fixture-only credentials below.
const url='http://127.0.0.1:'+String(process.env.SHADOW_CHAT_TEST_HTTP_PORT||8084)+'/forge-reprise/forge-lab.html';
const seen=new Set();const subscriptions=new Map();
async function open(browser,name,width=390,height=844){
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},deviceScaleFactor:1});
  await context.routeWebSocket(/.*/,ws=>{
    const subs=new Map();subscriptions.set(ws,subs);
    ws.onClose(()=>subscriptions.delete(ws));
    ws.onMessage(raw=>{
      const [type,id,filter]=JSON.parse(raw);
      if(type==='EVENT')ws.send(JSON.stringify(['OK',id.id,true,'']));
      if(type==='EVENT'&&seen.has(id.id))return;if(type==='EVENT')seen.add(id.id);
      if(type==='REQ')subs.set(id,filter['#x']);
      if(type==='CLOSE')subs.delete(id);
      if(type==='EVENT')for(const [other,list] of subscriptions){
        if(ws===other)continue;
        for(const [key,topics] of list)if(id.tags.some(t=>t[0]==='x'&&topics.includes(t[1]))){other.send(JSON.stringify(['EVENT',key,id]));break;}
      }
    });
  });
  await context.route('**/test-turn-loopback',route=>route.fulfill({json:{iceServers:[{urls:'turn:127.0.0.1:34782',username:'local-fixture',credential:'local-fixture-only'}]}}));
  const page=await context.newPage();page.setDefaultTimeout(45000);
  await page.addInitScript(()=>{document.addEventListener('DOMContentLoaded',()=>{const meta=document.querySelector('meta[name=shadowreach-world-relay]')||document.createElement('meta');meta.name='shadowreach-world-relay';meta.content='/test-turn-loopback';meta.dataset.required='true';if(!meta.isConnected)document.head.append(meta)});window.RTCPeerConnection=class extends RTCPeerConnection{constructor(c){super({...c,iceTransportPolicy:'relay',iceServers:(c.iceServers||[]).filter(s=>[s.urls].flat().some(u=>u.includes('127.0.0.1:34782')))});this.addEventListener('icecandidate',e=>console.log('candidate',e.candidate?.type));this.addEventListener('connectionstatechange',()=>console.log('RTC',this.connectionState));}}});
  page.on('console',m=>{if(/candidate|^RTC|Trystero|trystero/.test(m.text()))console.log(name,m.text());});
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
  await page.locator('#world284 .join284').click();
  return page;
}
(async()=>{
 const browser=await webkit.launch({});
 try{
  const [a,b]=await Promise.all([open(browser,'Lune'),open(browser,'Silex')]);
  await a.waitForTimeout(3000);
  console.log('relay sockets',subscriptions.size,await a.locator('#world284').innerText());
  await a.waitForFunction(()=>document.querySelector('#world284 small').textContent.startsWith('1 '),null,{timeout:45000});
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
  console.log('PASS WebRTC, preview, text safety, mute, leave');
 }finally{await browser.close()}
})();
