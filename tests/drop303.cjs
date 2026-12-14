// Serve mobile-releases/go299-guide-familiers on localhost. Arguments: port, wk or cr, 320 or 390. Disposable browser profile only.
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
 const shot=async label=>{await page.waitForTimeout(420);await page.screenshot({path:'/tmp/'+label+width+'.png'})};
 const review=async()=>{await page.locator('[data-act=forgeReviewGO209]').tap();await page.locator('.srForgeChoiceGO209').waitFor()};
 await page.locator('.strike279').tap();await review();
 await page.evaluate(()=>{
   const it=forgePendingGO209()[0],cur=S.equipped[it.slot];
   cur.affixes=[{key:'skillcd',value:2.5},{key:'movespeed',value:3}];
   it.affixes=[{key:'skilldmg',value:7},{key:'crit',value:-1.5},{key:'hp',value:0}];
   it.name="Ceinture du crépuscule éternel";
   closeModal();showForgeResult([]);
 });
 await page.waitForTimeout(1400);await shot('bonus305');
 const lines=page.locator('.drop303 .bonus304');
 assert.deepEqual(await lines.allTextContents(),['-2.5% Recharge Compétences','+3% Vitesse de déplacement','+7% Dégâts des Compétences','-1.5% Chance critique']);
 assert.ok(await lines.evaluateAll(nodes=>nodes.every(n=>{
   const r=n.getBoundingClientRect(),b=n.closest('.compareBody242').getBoundingClientRect();
   return r.height>0&&r.top>=b.top-1&&r.bottom<=b.bottom+1&&n.scrollWidth<=n.clientWidth+1;
 })));
 console.log(await page.locator('.srForgeChoiceGO209').innerText());
 const details=page.locator('.drop303'),act=a=>page.locator('[data-act=forge'+a+'GO209]').tap({timeout:5000});
 const pending=()=>page.evaluate(()=>forgePendingGO209().map(it=>it.id));
 const initial=await pending();
 assert.equal(await page.locator('.header305 .line304 .minus').count(),1);
 assert.equal(await page.locator('.srForgeChoiceGO209 :is(details,summary,.more303)').count(),0);
 assert.equal(await details.locator('.row304 strong').count(),2);
 assert.match(await details.innerText(),/52.6K ATQ/);
 assert.match(await details.innerText(),/Déf[.]/);
 assert.match(await page.locator('.header305').innerText(),/→/);
 assert.ok(await page.locator('.header305').evaluate(n=>{const r=n.getBoundingClientRect();return r.top>=0&&r.bottom<=document.querySelector('.drop303').getBoundingClientRect().top+1&&n.scrollWidth<=n.clientWidth+1}));
 assert.match(await page.locator('.note305').innerText(),/ancienne pièce/);
 assert.deepEqual(await pending(),initial);
 await act('Sell');assert.deepEqual(await pending(),[]);
 await page.evaluate(()=>{
   S.tree.levels.sp_forge1=1;
   for(const k of Object.keys(S.equipped))S.equipped[k]=null;
   refreshDerived();S.forge.autoBatch=3;S.forge.filter=false;S.forge.autoForge=true;scheduleAutoForge(20);
 });
 await page.waitForFunction(()=>forgePendingGO209().length>0,null,{timeout:8000});
 const ids=await pending();console.log('Auto',ids.length);
 assert.equal(ids.length,3);assert.equal(await details.count(),0);
 await review();await shot('empty305');assert.equal(await lines.count(),0);
 assert.match(await details.innerText(),/Case vide/);
 await act('Equip');assert.equal(await page.evaluate(id=>Object.values(S.equipped).some(it=>it?.id===id),ids[0]),true);
 assert.deepEqual(await pending(),ids.slice(1));
 await page.evaluate(()=>{
   const it=forgePendingGO209()[0];
   S.equipped[it.slot]={...it,id:'old303',damage:0,hp:0,affixes:[],rarity:'COMMUN'};
   refreshDerived();closeModal();showForgeResult([]);
 });
 console.log(await details.innerText());
 assert.equal(await page.locator('.header305 .line304 .plus').count(),1);
 await act('Equip');const swapped=await pending();console.log('swapped',swapped);
 assert.ok(swapped.includes('old303')&&swapped.includes(ids[2])&&!swapped.includes(ids[1]));
 assert.deepEqual(errors,[]);console.log('PASS');
 }finally{await browser.close()}
}
run(webkit,'test',Number(process.argv[4])||390,process.argv[4]==='320'?568:844);
