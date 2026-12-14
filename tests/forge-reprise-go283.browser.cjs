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
  assert.equal(await page.locator('meta[name=shadowreach-build]').getAttribute('content'),'2026.12.14.go283-cristal');
  await page.locator('#forgeRestore258').waitFor();
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#forgeRestore258').waitFor();
  const checkPets=()=>page.evaluate(async()=>{
    const urls=new Set(),poses=new Set();
    for(const species of ['oiseau','dragonnet','felin','loup']){
      for(const element of ['feu','glace','normal','electrique','toxique']){
        const pet={species,element};
        const box=document.createElement('div');
        const pose=t=>{paintTeam283(box,[pet],100,180,80);return box.innerHTML};
        pose(0);
        const img=box.querySelector('img');
        await img.decode();
        urls.add(img.src);
        poses.add(img.style.transform);
        if(!img.src.includes('pet_'+species+'_'+element)||pose(0)!==pose(.5))throw Error(img.src);
      }
    }
    return [urls.size,poses.size];
  });
  assert.ok(await page.evaluate(()=>{
    const layer=document.createElement('div');
    paintTeam283(layer,[],100,180,80);
    return !layer.children.length;
  }));
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.reload({waitUntil:'domcontentloaded'});
  await page.locator('#forgeRestore258').waitFor();
  assert.deepEqual(await checkPets(),[20,1]);
  const fixture=await page.evaluate(()=>{
   const original=defaultState('GO269 fixture');original.migrations={campaign800V322:true};original.level=40;original.floor=25;original.step=1;original.recordFloor=25;original.checkpoint=25;original.forge.summonCount=100;original.forge.lifetimeCount=100;original.tutorial.seen=Object.fromEntries(['combat','equipement','competence','familier','forge','raid','megaBoss','tree','rebirth'].map(k=>[k,true]));original.tutorial.forgeIntroCompletedV321=true;original.minerai=10000;original.gold=10000;original.forge.level=36;original.forge.autoForge=false;original.forge.filter=false;
   const raw=JSON.stringify(original),plan=ShadowreachForgeProfileCheck.prepare(raw,Object.keys(defaultState('Héros')));
   if(!plan.ok||!plan.changed)throw Error('fixture '+JSON.stringify(plan));
   return {original:raw,copy:JSON.stringify(plan.state),birth:original.firstSeen};
  });
  const inputs=page.locator('#forgeRestore258 input[type=file]');
  await inputs.nth(0).setInputFiles({name:'copy.json',mimeType:'application/json',buffer:Buffer.from(fixture.copy)});
  await inputs.nth(1).setInputFiles({name:'original.json',mimeType:'application/json',buffer:Buffer.from(fixture.original)});
  await page.getByRole('button',{name:'Reprendre ma sauvegarde'}).click();
  await page.waitForFunction(()=>typeof S!=='undefined'&&S?.playerName==='GO269 fixture'&&document.querySelector('#homeForge')&&forgeLabOwnerGO215);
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

  const trio=await page.evaluate(async()=>{
    const old=[S.pets,S.activePetId,S.supportPetIdsGO123],c=combat;
    try{
      S.pets=['loup','oiseau','felin'].map((species,i)=>({species,id:'zen'+i,element:'feu',rarity:'DIVIN',level:1}));
      S.activePetId='zen0';S.supportPetIdsGO123=['zen2','zen1'];
      const wait=ms=>new Promise(r=>setTimeout(r,ms));
      for(let n=0;n<40&&arenaNodes.pets.children.length!==3;n++)await wait(100);
      const layer=arenaNodes.pets;
      const before=layer.innerHTML;
      c.shake={until:Date.now()+500,mag:6};c.heroHit=.12;
      await wait(250);
      return [layer.parentElement===arenaNodes.layer.parentElement,layer.innerHTML===before,
        [...layer.children].map(el=>el.dataset.companionSpecies).join(',')];
    }finally{[S.pets,S.activePetId,S.supportPetIdsGO123]=old}
  });
  assert.deepEqual(trio,[true,true,'loup,felin,oiseau']);
  const timing=await page.evaluate(async()=>{
    const original=reconcileArenaGO141, samples=[];
    try{
      reconcileArenaGO141=function(...args){samples.push(performance.now());return original(...args)};
      await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
      await new Promise(resolve=>setTimeout(resolve,1500));
      return {...JSON.parse(JSON.stringify(window.__srRuntimePerf217)),frames:samples.length,hooked:window.__srRuntimePerf217.combatTickHooked()};
    }finally{reconcileArenaGO141=original}
  });
  console.log('TIMING',name,width,JSON.stringify(timing));
  assert.equal(timing.expectedSimulationMs,33);
  assert.equal(timing.visualFrameMs,1000/60);
  assert.ok(timing.frames>0);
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
  const detail=await page.evaluate(()=>{
    const hero=document.querySelector('[data-fighter-go141="hero"]');
    const outfit=document.createElement('template');
    for(let frame=0;frame<5;frame++){
      outfit.innerHTML=outfit238({casque:{rarity:'EPIQUE'},armure:{rarity:'RARE'}},frame);
      if(outfit.content.querySelectorAll('[fill="#67ffe2"]').length!==3)throw Error('Missing inlay '+frame);
    }
    const summary=getComputedStyle(document.querySelector('.settings239 summary'));
    return {cape:getComputedStyle(hero.querySelector('.heroSkin238'),'::before').clipPath,
      seal:getComputedStyle(hero.querySelector('.ushadow'),'::before').borderRadius,
      color:summary.color,background:summary.backgroundColor};
  });
  assert.match(detail.cape,/polygon/);
  assert.equal(detail.seal,'50%');
  assert.match(detail.color,/255, 255, 255/);
  assert.match(detail.background,/48, 104, 156/);
  if(process.env.CAPTURE_DIR) await page.screenshot({path:process.env.CAPTURE_DIR+'/GO283-'+name+width+'.png'});
  const visual=await page.evaluate(()=>{
    const dock=document.querySelector('#homeForge.dock239'),tabs=document.querySelector('#tabs'),hud=document.querySelector('#hud'),btn=dock.querySelector('[data-act=forgeFilter]');
    const before=combat, beforeFloor=S.floor, beforeStep=S.step;
    const backgrounds=[];
    try{
      for(const [index,key] of ENV_KEYS.entries()){
        S.floor=index*10+1;S.step=1;
        combat=spawnCampaign(S);
        attachArena();drawArena();
        const bg=document.querySelector('#arenaBg');
        backgrounds.push({key,combatBg:combat.bg,actualFloor:combat.floor,inline:bg.style.backgroundImage,style:getComputedStyle(bg).backgroundImage,mounted:arenaNodes.bg===bg,connected:arenaEl.isConnected});
      }
    }finally{S.floor=beforeFloor;S.step=beforeStep;combat=before;attachArena();drawArena();}
    return {tabs:getComputedStyle(tabs).backgroundImage,hud:getComputedStyle(hud).backgroundImage,button:getComputedStyle(btn).backgroundColor,backgrounds,buttonHeight:btn.getBoundingClientRect().height};
  });
  assert.match(visual.tabs,/66, 100, 84/);assert.match(visual.hud,/36, 75, 67/);
  assert.match(visual.button,/48, 104, 156/);assert.ok(visual.buttonHeight>=44);
  for(const scene of visual.backgrounds){assert.equal(scene.combatBg,scene.key,JSON.stringify(scene));assert.equal(scene.mounted,true,JSON.stringify(scene));assert.ok(scene.style.includes('/art/'+scene.key+'.jpg'),JSON.stringify(scene));}
  console.log('PASS '+name+' '+width+'x'+height+' Emberwood UI and six actual arena backgrounds');
  const sprites=await page.evaluate(async()=>{
    const expected={hero:[358,348],enemy_goblin:[379,384],enemy_orc:[382,384],enemy_skeleton:[381,384]},result=[];
    for(const [key,dims] of Object.entries(expected)){
      preloadFrames(key);
      for(const path of [ASSETS[key],...attackFrames(key)]){
        const image=preloadImg(path);await image.decode();await Promise.resolve();
        result.push({key,path,w:image.naturalWidth,h:image.naturalHeight,expected:dims,ready:imgReady(path)});
      }
    }
    const host=document.createElement('div');host.className='unit';host.setAttribute('data-fighter-go141','enemy-go275-fixture');
    host.style.filter='brightness(0.4)';host.style.position='absolute';host.style.left='-10000px';
    const img=document.createElement('img');img.src=ASSETS.enemy_goblin;host.append(img);document.querySelector('#aLayer').append(host);
    const containerFilter=getComputedStyle(host).filter,spriteFilter=getComputedStyle(img).filter;host.remove();
    return {result,containerFilter,spriteFilter};
  });
  assert.equal(sprites.result.length,14);
  for(const [key,count] of Object.entries({hero:5,enemy_goblin:3,enemy_orc:3,enemy_skeleton:3}))assert.equal(sprites.result.filter(s=>s.key===key).length,count);
  for(const s of sprites.result){assert.deepEqual([s.w,s.h],s.expected);assert.equal(s.ready,true);}
  assert.match(sprites.containerFilter,/brightness\(0.4\)/);assert.match(sprites.spriteFilter,/saturate\(1.15\)/);
  console.log('PASS '+name+' '+width+'x'+height+' original sprite dimensions, decode and enemy effects');
  const settings=page.locator('#homeForge .settings239');
  await settings.locator('summary').click();
  await page.waitForFunction(()=>document.querySelector('#homeForge .settings239')?.open===true);
  // Change a presentation-relevant value to force the actual Forge renderer to refresh.
  await page.evaluate(()=>{S.minerai+=100;render();});
  await page.waitForFunction(()=>document.querySelector('#homeForge .settings239')?.open===true);
  await settings.locator('summary').click();
  await page.waitForFunction(()=>document.querySelector('#homeForge .settings239')?.open===false);
  await page.evaluate(()=>{S.minerai+=100;render();});
  await page.waitForFunction(()=>document.querySelector('#homeForge .settings239')?.open===false);
  console.log('PASS '+name+' '+width+'x'+height+' disclosure');
  await page.locator('#homeForge [data-act="forgeFilter"]').click();
  const modal=page.locator('.srForgeFilterModal458');
  await modal.waitFor();assert.match(await modal.innerText(),/Minerai disponible/);
  const filter=modal.locator('details.filter');if(!await filter.evaluate(e=>e.open))await filter.locator('summary').click();
  const common=modal.locator('[data-act=forgeKeep][data-arg=COMMUN]');
  await common.click();await page.waitForFunction(()=>document.querySelector('[data-act=forgeKeep][data-arg=COMMUN]')?.textContent.includes('VENTE SI FILTRE ACTIF'));
  assert.match(await common.innerText(),/\+5 Or/);assert.equal(await common.getAttribute('aria-pressed'),'false');
  await modal.locator('[data-act=forgeFilterToggle]').click();
  await page.waitForFunction(()=>document.querySelector('[data-act=forgeKeep][data-arg=COMMUN]')?.textContent.includes('VENTE AUTO'));
  await modal.locator('[data-act=forgeFilterToggle]').click();
  await modal.locator('[data-act=forgeKeepAll]').click();
  console.log('PASS '+name+' '+width+'x'+height+' filter');
  // Forge one paid item using the real action/animation/transaction pipeline.
  await page.evaluate(()=>closeModal());
  const strike=page.getByRole('button',{name:'Forger une pièce',exact:true});
  const bounds=await strike.boundingBox();
  assert.ok(bounds.height>=44 && bounds.y+ bounds.height<=height);
  await strike.click();
  await page.locator('.srForgeChoiceGO209').waitFor({timeout:25000});
  const equip=page.locator('.srForgeChoiceGO209 [data-act=forgeEquipGO209]');
  assert.match(await equip.innerText(),/ÉQUIPER/);const id=await equip.getAttribute('data-arg');
  assert.match(await page.locator('.srForgeChoiceGO209 [data-act=forgeSellGO209]').innerText(),/VENDRE.*Or/);
  console.log('PASS '+name+' '+width+'x'+height+' forge comparison');
  await equip.click();
  await page.waitForFunction(id=>Object.values(S.equipped).some(it=>it?.id===id),id);
  assert.equal(await page.evaluate(()=>saveNow()),true);
  await page.reload({waitUntil:'domcontentloaded'});
  await page.waitForFunction(id=>typeof S!=='undefined'&&S?.playerName==='GO269 fixture'&&Object.values(S.equipped).some(it=>it?.id===id)&&forgeLabOwnerGO215,id);
  const after=await page.evaluate(()=>({birth:S.firstSeen,forge:S.forge.level,backup:ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.BACKUP),verified:forgeLabOwnerGO215.session.readVerified().ok}));
  assert.equal(after.birth,fixture.birth);assert.equal(after.forge,36);assert.equal(after.backup,fixture.original);assert.equal(after.verified,true);
  assert.deepEqual(errors,[]);
  console.log('PASS '+name+' '+width+'x'+height+' restore, disclosure, filter, forge, equip, reload');
  await context.close();
 }finally{await browser.close()}
}
(async()=>{for(const [engine,name] of [[webkit,'WebKit'],[chromium,'Chromium']])for(const [w,h] of [[320,568],[390,844]])await run(engine,name,w,h)})().catch(e=>{console.error(e);process.exitCode=1});
