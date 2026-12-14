const { chromium, webkit, devices } = require('playwright');
const assert = require('node:assert/strict');
const url='http://127.0.0.1:8080/forge-reprise/forge-lab.html';
async function run(engine,name,width,height){
 const browser=await engine.launch({headless:true,executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined});
 try {
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},deviceScaleFactor:1});
  const page=await context.newPage();page.setDefaultTimeout(45000);
  const errors=[];page.on('pageerror',e=>errors.push(String(e.message)));
  await page.goto(url,{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('meta[name=shadowreach-build]').getAttribute('content'),'2026.12.14.go282-marche');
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

  console.log('READY '+name+' '+width+'x'+height+' restored advanced fixture');
  const material=await page.evaluate(()=>{
    const dock=document.querySelector('#homeForge.dock239'), arena=document.querySelector('#arena'), bg=document.querySelector('#arenaBg'), shade=document.querySelector('#arenaShade');
    return {theme:document.body.classList.contains('srFantasyArt273'),appClass:document.querySelector('#app').className,dock:getComputedStyle(dock).backgroundColor,shade:getComputedStyle(shade).backgroundImage,filter:getComputedStyle(bg).filter,arena:arena.getBoundingClientRect().height,overflow:document.documentElement.scrollWidth>innerWidth};
  });
  console.log('MATERIAL '+name+' '+width+'x'+height+' '+JSON.stringify(material));
  assert.equal(material.theme,true);assert.match(material.dock,/255, 243, 216/);assert.match(material.shade,/radial-gradient/);assert.match(material.filter,/saturate\(1.3\)/);assert.ok(material.arena>0);assert.equal(material.overflow,false);
  console.log('PASS '+name+' '+width+'x'+height+' fantasy materials');
  const scenes=await page.evaluate(async()=>{
    const result=[];
    for(const key of ENV_KEYS){
      const image=new Image();image.src=bgFor(key);await image.decode();
      const concept=new Image();concept.src='art/biomes/'+key+'.svg';await concept.decode();
      result.push({key,src:bgFor(key),w:image.naturalWidth,h:image.naturalHeight,cw:concept.naturalWidth,ch:concept.naturalHeight});
    }
    return result;
  });
  assert.equal(scenes.length,6);assert.equal(new Set(scenes.map(x=>x.src)).size,6);
  for(const scene of scenes){assert.equal(scene.src,'art/'+scene.key+'.jpg');assert.ok(scene.w>0&&scene.h>0);assert.equal(scene.cw,960);assert.equal(scene.ch,960);}
  console.log('PASS '+name+' '+width+'x'+height+' six painted biomes and six concept assets decoded');
  await page.waitForFunction(()=>!!document.getElementById('srPremiumUiV209'));
  await page.evaluate(()=>{
    const original=S;
   original.floor=original.recordFloor=628;
   original.checkpoint=620;
   original.stats.sante=1000000000000;
   original.pets=[{id:'oiseau-test',species:'oiseau',element:'feu',rarity:'DIVIN',level:1}];
   original.activePetId='oiseau-test';
   for(const slot of Object.keys(original.equipped))original.equipped[slot]={id:'test-'+slot,slot,level:1,rarity:slot==='arme'?'ARTEFACT':'EPIQUE',weaponType:'hache',damage:52600,hp:238000};
    refreshDerived();startCampaign();render();
  });
  const result=await page.evaluate(async()=>{
    combat.startAt=Date.now()+60000;
    const c=combat,e=c.enemies[0];
    e.type={...e.type,img:'enemy_orc'};
    e.x=280;c.heroX=90;
    await new Promise(r=>setTimeout(r,500));
    const samples=[];
    for(let i=0;i<32;i++){
      c.heroX+=1;e.x-=1;
      await new Promise(requestAnimationFrame);
      const hero=document.querySelector('[data-fighter-go141="hero"]');
      const feet=hero.querySelector('.feet282:not([hidden])');
      const enemy=document.querySelector('[data-fighter-go141^="enemy-"] .feet282:not([hidden])');
      if(feet&&enemy)samples.push([hero.style.getPropertyValue('--near282'),hero.style.getPropertyValue('--far282'),feet.getContext('2d').getImageData(0,142,192,50).data.some(x=>x)]);
    }
    await new Promise(r=>setTimeout(r,600));
    const pet=document.querySelector('[data-companion-species]');
    const before=pet.outerHTML;
    c.heroAttacking=.2;
    await new Promise(r=>setTimeout(r,120));
    return {poses:new Set(samples.map(x=>x.join())).size,drawn:samples.every(x=>x[2]),still:before===pet.outerHTML,stop:!document.querySelector('.feet282:not([hidden])'),err:window.__srWalkV169Error};
  });
  console.log(name,result);
  assert.ok(result.poses>=4&&result.drawn&&result.still&&result.stop&&!result.err);
 } finally {await browser.close()}
}
run(process.argv[2]==="wk"?webkit:chromium,process.argv[2],390,844);
