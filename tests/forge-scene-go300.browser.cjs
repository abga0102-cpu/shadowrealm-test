// Serve mobile-releases/go300-clairiere on localhost. Arguments: port, wk or cr, 320 or 390. Disposable browser profile only.
const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const url='http://127.0.0.1:'+process.argv[2]+'/forge-reprise/forge-lab.html';
async function run(engine,name,width,height){
 const browser=await engine.launch({headless:true,executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined});
 try {
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(45000);
  const errors=[];page.on('pageerror',e=>errors.push(String(e.message)));
  if(process.argv[3]==='movie')await page.clock.install();
  await page.goto(url,{waitUntil:'domcontentloaded'});
  console.log(await page.locator('meta[name=shadowreach-build]').getAttribute('content'));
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

  await page.waitForFunction(()=>!!document.getElementById('srPremiumUiV209'));
  if(process.argv[3]==='movie')await page.clock.pauseAt(new Date(await page.evaluate(()=>Date.now()+1000)));
  await page.evaluate(()=>{
    let seed=381;Math.random=()=>((seed=seed*16807%2147483647)/2147483647);
    S.floor=S.recordFloor=605;S.checkpoint=600;S.step=1;
    S.stats.sante=1000000000000;
    S.pets=['oiseau','loup','felin'].map((species,i)=>({id:'test'+i,species,element:i===2?'electrique':'feu',level:1,rarity:'DIVIN'}));
    S.activePetId='test0';S.supportPetIdsGO123=['test1','test2'];
    for(const slot of Object.keys(S.equipped))S.equipped[slot]={id:'test-'+slot,slot,level:1,rarity:slot==='arme'?'ARTEFACT':'EPIQUE',weaponType:'hache',damage:52600,hp:238000};
    refreshDerived();startCampaign();combat.bg='env_forest';combat.startAt=Date.now()-2000;render();closeModal();
  });
  await page.waitForSelector('#arena.grove300 #quietTeam283 [data-gait=ground]');
  const check=await page.evaluate(()=>{
    const paint=arenaNodes.forest;
    const floor=paint.dataset.geometry;
    const slots=[...arenaNodes.pets.querySelectorAll('[data-gait=ground]')];
    return {floor,hero:!!document.querySelector('[data-fighter-go141=hero] > svg.amber301'),contact:slots.map(el=>el.querySelectorAll('svg [data-paw][transform]').length===4),
      rendered:paint.width>0&&paint.getContext('2d').getImageData(10,10,1,1).data[3]===255};
  });
  assert.ok(check.hero&&check.floor&&check.rendered&&check.contact.length===2&&check.contact.every(Boolean));
  await page.evaluate(()=>{
    S.forge.filter=false;S.forge.autoForge=false;
    combat.startAt=Date.now()+60000;
    window.hits300=[];
    new MutationObserver(list=>{
      for(const row of list)for(const el of row.addedNodes)if(el.className==='impact300')hits300.push([el.style.left,el.style.top]);
    }).observe(document.body,{childList:true});
  });
  const button=page.locator('.strike279');
  await button.waitFor({timeout:8000});
  const sample=()=>page.evaluate(()=>({n:S.forge.lifetimeCount,p:forgePendingGO209().length,anim:!!forgeAnim,modal:!!document.querySelector('.srForgeChoiceGO209'),hits:hits300.slice(),arena:document.getElementById('arena').clientHeight,fx:document.querySelectorAll('.impact300').length,ground:document.querySelectorAll('#quietTeam283 [data-gait="ground"]').length,forest:!!document.querySelector('#arena.grove300')}));
  const start=await sample();console.log({start});
  const pos=await button.boundingBox();
  const x=Math.round(pos.x+.36*pos.width),y=Math.round(pos.y+.36*pos.height);
  await page.touchscreen.tap(x,y);
  console.log('tap',await sample());
  await page.evaluate(()=>{
    const b=document.querySelector('.strike279'),r=b.getBoundingClientRect();
    for(let i=0;i<5;i++){
      b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,isPrimary:true,clientX:r.x+32+i,clientY:r.y+22,button:0}));b.click();
    }
  });
  await page.waitForTimeout(2300);
  const end=await sample();console.log({end});
  assert.equal(end.n-start.n,1);assert.equal(end.hits.length,6);assert.ok(end.p&&!end.modal&&!end.fx&&end.arena>0&&end.forest&&end.ground===2);
  assert.ok(Math.abs(parseFloat(end.hits[0][0])-x)<2);
  await page.locator('[data-act=forgeReviewGO209]').click({timeout:5000});
  await page.locator('.srForgeChoiceGO209').waitFor({timeout:6000});
  await page.locator('[data-act=forgeSellGO209]').click({timeout:5000});
  await page.waitForTimeout(600);
  await page.evaluate(()=>{
    S.forge.filter=true;S.forge.keep=Object.fromEntries(orderFor('forge').map(x=>[x,false]));
    S.forge.autoBatch=1;S.forge.autoForge=true;scheduleAutoForge(50);
  });
  await page.waitForFunction(n=>S.forge.lifetimeCount>=n+2,end.n,{timeout:12000});
  await page.evaluate(()=>{S.forge.autoForge=false;clearTimeout(autoForgeTimer);autoForgeTimer=null});
  const auto=await sample();console.log('auto',auto);
  assert.ok(auto.n>=end.n+2&&auto.hits.length>=8&&!auto.modal&&!auto.p);
  await page.evaluate(()=>{
    S.forge.filter=false;S.forge.autoForge=true;scheduleAutoForge(20);
  });
  await page.waitForFunction(()=>forgePendingGO209().length>0,null,{timeout:10000});
  await page.waitForTimeout(1650);
  const held=await sample();
  assert.ok(held.n===auto.n+1&&held.p&&!held.modal);
  await page.evaluate(()=>{S.forge.autoForge=false});
  for(const key of ['env_ice','env_dragon','env_demon','env_celestial','env_ruins']){
    await page.evaluate(key=>{combat.bg=key},key);
    await page.waitForFunction(key=>!arenaEl.classList.contains('grove300')&&arenaNodes.bg.style.backgroundImage.includes(bgFor(key)),key,{timeout:7000});
  }
  assert.deepEqual(errors,[]);
  console.log("PASS");
 }finally{await browser.close()}
}
run(process.argv[3]==='wk'?webkit:chromium,'test',Number(process.argv[4])||390,process.argv[4]==='320'?568:844);
