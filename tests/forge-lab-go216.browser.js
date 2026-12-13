const {test,expect}=require('@playwright/test');
const playerKey='shadowreach.save.local',labKey='shadowreach.forge-laboratory.go215.save.v1';
const sentinel='{"sentinel":"untouched-real-profile"}';
async function ready(page){
 await page.waitForFunction(()=>typeof S!=='undefined'&&typeof forgeJournalGO214!=='undefined'&&forgeJournalGO214&&S.forgeFlowGO208&&document.getElementById('screen')?.children.length>0&&window.__srSaveLoadGuardV430?.blocked===false);
}
test('persistent forge resumes a pending decision after reload and credits a sale once',async({page,context})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await context.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:playerKey,value:sentinel});
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 const staged=await page.evaluate(()=>{
  S.forge.autoForge=false;S.forge.filter=false;
  const before=S.minerai;
  const result=forgeSummon(1);
  if(!result.length||!forgePendingGO209().length)throw Error('No paid forge result');
  const item=forgePendingGO209()[0],sequence=S.forgeFlowGO208.sequence;
  const saved=JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1'));
  return {id:item.id,sequence,price:ShadowreachForgeFlow.salePrice(item),gold:saved.gold,minerai:saved.minerai,before,cost:forgeCost(S.forge.level),pending:saved.forgeFlowGO208.pending.map(x=>x.id)};
 });
 expect(staged.minerai).toBe(staged.before-staged.cost);
 expect(staged.pending[0]).toBe(staged.id);
 const second=await context.newPage();await second.goto('/forge-lab.html?labPersist=1');
 await expect(second.getByRole('alert').filter({hasText:'save-in-use'})).toBeVisible();await second.close();
 await page.reload();await ready(page);
 expect(await page.evaluate(()=>forgePendingGO209()[0]?.id)).toBe(staged.id);
 const sell=page.locator('[data-act="forgeSellGO209"]').first();
 await expect(sell).toBeVisible();
 const settled=await page.evaluate(()=>{
  const head=forgePendingGO209()[0];const seq=S.forgeFlowGO208.sequence;const before=S.gold;
  return {id:head.id,seq,before,price:ShadowreachForgeFlow.salePrice(head)};
 });
 await sell.click();
 const result=await page.evaluate(({id,seq})=>({duplicate:forgeResolveGO209(id,'sell',seq).ok,save:JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')),real:localStorage.getItem('shadowreach.save.local')}),settled);
 expect(result.duplicate).toBe(false);expect(result.save.gold).toBe(settled.before+settled.price);expect(result.save.forgeFlowGO208.pending.map(i=>i.id)).not.toContain(staged.id);
 expect(result.save.poussiere).toBe(0);expect(result.save.inventory).toEqual([]);expect(result.real).toBe(sentinel);
 await page.reload();await ready(page);expect(await page.evaluate(id=>forgePendingGO209().some(i=>i.id===id),staged.id)).toBe(false);
 expect(errors).toEqual([]);
});
test('corrupt laboratory save refuses startup and preserves exact bytes',async({page,context})=>{
 await context.addInitScript(({key,lab,value})=>{localStorage.setItem(key,value);localStorage.setItem(lab,'invalid-lab-json');},{key:playerKey,lab:labKey,value:sentinel});
 await page.goto('/forge-lab.html?labPersist=1');await expect(page.getByRole('alert').filter({hasText:'save-read-failed'})).toBeVisible();
 expect(await page.evaluate(key=>localStorage.getItem(key),labKey)).toBe('invalid-lab-json');
 expect(await page.evaluate(key=>localStorage.getItem(key),playerKey)).toBe(sentinel);
});

test('retired infusion never loads and reversible swaps persist until explicit sale',async({page})=>{
 const requested=[];page.on('request',r=>requested.push(r.url()));
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 await page.waitForFunction(()=>Array.from(document.scripts).some(s=>s.src.includes('familiars-scroll-natural-v246.js')));
 expect(requested.some(s=>s.includes('equipment-recycle-infusion-v239.js'))).toBe(false);
 const setup=await page.evaluate(()=>{
  S.forge.autoForge=false;S.forge.filter=false;
  for(const slot of ShadowreachForgeFlow.SLOT_LIST)if(!S.equipped[slot])S.equipped[slot]=makeItem(slot,'RARE',S.forge.level);
  const out=forgeSummon(1);if(!out.length)throw Error('no forge result');
  const first=forgePendingGO209()[0];const seq=S.forgeFlowGO208.sequence;
  const before=S.gold;const worn=S.equipped[first.slot]||null;
  const price=ShadowreachForgeFlow.salePrice(first);
  showForgeResult([]);
  return {id:first.id,slot:first.slot,seq,before,price,wornId:worn.id};
 });
 await expect(page.locator('[data-act="forgeEquipGO209"]').first()).toBeVisible();
 await page.locator('[data-act="forgeEquipGO209"]').first().click();
 const saved=await page.evaluate(({id,seq})=>({state:JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')),duplicate:forgeResolveGO209(id,'equip',seq).ok}),setup);
 expect(saved.duplicate).toBe(false);expect(saved.state.equipped[setup.slot].id).toBe(setup.id);expect(saved.state.gold).toBe(setup.before);expect(saved.state.forgeFlowGO208.pending[0].id).toBe(setup.wornId);expect(saved.state.inventory).toEqual([]);expect(saved.state.poussiere).toBe(0);
 await page.reload();await ready(page);
 await page.locator('[data-act="forgeEquipGO209"]').first().click();
 await expect(page.locator('[data-act="forgeSellGO209"]').first()).toBeVisible();
 const restored=await page.evaluate(()=>({id:forgePendingGO209()[0].id,gold:S.gold}));
 expect(restored.id).toBe(setup.id);expect(restored.gold).toBe(setup.before);
 await page.locator('[data-act="forgeSellGO209"]').first().click();
 const final=await page.evaluate(()=>JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')));
 expect(final.equipped[setup.slot].id).toBe(setup.wornId);expect(final.gold).toBe(setup.before+setup.price);expect(final.forgeFlowGO208.pending).toEqual([]);
});

test('legacy file import preserves source bytes, equipment and progression before any restart',async({page,context})=>{
 await context.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:playerKey,value:sentinel});
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 await page.waitForFunction(()=>Array.from(document.scripts).some(s=>s.src.includes('familiars-scroll-natural-v246.js')));
 const raw=await page.evaluate(()=>{
  const legacy=defaultState('Migration fixture');legacy.migrations={campaign800V322:true};legacy.level=37;legacy.floor=21;legacy.recordFloor=25;legacy.checkpoint=20;legacy.gems=456;legacy.gold=12345;legacy.minerai=987;legacy.poussiere=321;
  legacy.forge.level=27;legacy.forge.lifetimeCount=140;legacy.equipped.arme=makeItem('arme','RARE',27);legacy.inventory=[makeItem('casque','RARE',27)];legacy.power=computePower(legacy);
  return JSON.stringify(legacy,null,2);
 });
 const chooserPromise=page.waitForEvent('filechooser');await page.evaluate(()=>ACT.importSave());const chooser=await chooserPromise;
 await chooser.setFiles({name:'legacy-fixture.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')).playerName==='Migration fixture');
 const result=await page.evaluate(()=>({state:JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')),backup:localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1.legacy-source.v1'),real:localStorage.getItem('shadowreach.save.local')}));
 const old=JSON.parse(raw);
 expect(result.backup).toBe(raw);expect(result.real).toBe(sentinel);expect(result.state.inventory).toEqual([]);expect(result.state.poussiere).toBe(0);
 for(const key of ['level','floor','recordFloor','checkpoint','gems','gold','minerai','forge','equipped','stats','raids','tree','skills','pets'])expect(result.state[key],key).toEqual(old[key]);
});

test('unmarked campaign profile is rejected rather than silently doubled',async({page})=>{
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Unmarked fixture');s.floor=21;s.recordFloor=25;s.checkpoint=20;delete s.migrations;return JSON.stringify(s);});
 const chooserPromise=page.waitForEvent('filechooser');await page.evaluate(()=>ACT.importSave());const chooser=await chooserPromise;
 await chooser.setFiles({name:'unmarked-fixture.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 await expect(page.getByText('Import de test refusé : campaign-800-version-unconfirmed',{exact:true})).toBeVisible();
 const state=await page.evaluate(()=>({name:JSON.parse(localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1')).playerName,source:localStorage.getItem('shadowreach.forge-laboratory.go215.save.v1.legacy-source.v1')}));
 expect(state.name).not.toBe('Unmarked fixture');expect(state.source).toBeNull();
});

test('GO222 exact-source cutover boots the engine, checkpoints and preserves unrelated saves',async({page,context})=>{
 await context.addInitScript(({key,value})=>{if(localStorage.getItem(key)===null)localStorage.setItem(key,value);},{key:playerKey,value:sentinel});
 await page.goto('/forge-lab.html');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Cutover fixture');s.migrations={campaign800V322:true};s.level=37;s.floor=21;s.recordFloor=25;s.checkpoint=20;s.gold=12345;s.minerai=987;s.poussiere=321;s.forge.level=27;s.equipped.arme=makeItem('arme','RARE',27);s.inventory=[makeItem('casque','RARE',27)];s.power=computePower(s);return JSON.stringify(s,null,2);});
 await page.goto('/forge-lab.html?labCutover=1');
 const source=page.getByLabel('Fichier de sauvegarde de test');
 await source.setInputFiles({name:'cutover-fixture.json',mimeType:'application/json',buffer:Buffer.from(raw)});
 const convert=page.getByRole('button',{name:'Convertir la copie de test'});
 await expect(convert).toBeEnabled();
 expect(await page.evaluate(()=>ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.KEY))).toBeNull();
 await convert.click();await ready(page);
 const data=await page.evaluate(()=>({profile:JSON.parse(ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.KEY)),backup:ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.BACKUP),real:ShadowreachForgeScopeGO223.readOriginal()}));
 expect(data.backup).toBe(raw);expect(data.real).toBe(sentinel);expect(data.profile.playerName).toBe('Cutover fixture');expect(data.profile.recordFloor).toBe(25);expect(data.profile.equipped).toEqual(JSON.parse(raw).equipped);expect(data.profile.inventory).toEqual([]);expect(data.profile.poussiere).toBe(0);
 await page.reload();await ready(page);expect(await page.evaluate(()=>S.playerName)).toBe('Cutover fixture');
 expect(await page.evaluate(()=>resetGame())).toBe(false);
 expect(await page.evaluate(()=>ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.BACKUP))).toBe(raw);
});

test('GO223 same-origin source is copied explicitly and ordinary legacy storage writes are isolated',async({page,context})=>{
 await page.goto('/forge-lab.html');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Local fixture');s.migrations={campaign800V322:true};s.level=37;s.floor=21;s.recordFloor=25;s.checkpoint=20;s.gold=12345;s.minerai=987;s.poussiere=321;s.power=computePower(s);return JSON.stringify(s,null,2);});
 await page.evaluate(({raw,key})=>{localStorage.setItem(key,raw);localStorage.setItem('legacy-setting','keep');},{raw,key:playerKey});
 await page.goto('/forge-lab.html?labCutover=1');
 const convert=page.getByRole('button',{name:'Convertir la copie de test'});
 await expect(convert).toBeDisabled();
 await page.getByRole('button',{name:'Lire une copie du profil de cette adresse'}).click();await expect(convert).toBeEnabled();
 await convert.click();await ready(page);
 await page.evaluate(()=>{localStorage.setItem('shadowreach.save.local','legacy-overwrite');localStorage.setItem('legacy-setting','changed');localStorage.clear();});
 const saved=(await context.storageState()).origins.flatMap(o=>o.localStorage);
 const get=k=>saved.find(x=>x.name===k)?.value;
 expect(get(playerKey)).toBe(raw);expect(get('legacy-setting')).toBe('keep');
 expect(get('shadowreach.forge-laboratory.go222.cutover.v1.original')).toBe(raw);
 expect(JSON.parse(get('shadowreach.forge-laboratory.go222.cutover.v1')).playerName).toBe('Local fixture');
});

test('GO224 classic settings bridge flushes the original and opens isolated migration without conversion',async({page})=>{
 await page.goto('/forge-lab.html');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Bridge fixture');s.migrations={campaign800V322:true};s.level=37;s.floor=21;s.recordFloor=25;s.checkpoint=20;s.gold=12345;s.poussiere=321;s.power=computePower(s);return JSON.stringify(s);});
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:playerKey,raw});
 await page.goto('/index.html');
 await page.waitForFunction(()=>typeof S!=='undefined'&&typeof ACT!=='undefined'&&typeof ACT.openForgeCopyGO224==='function'&&S.playerName==='Bridge fixture'&&document.getElementById('screen')?.children.length>0);
 await page.evaluate(()=>nav('parametres'));
 await expect(page.getByText('Ouvrir la copie de test',{exact:true})).toBeVisible();
 await page.getByText('Ouvrir la copie de test',{exact:true}).click();
 await expect(page).toHaveURL(/forge-lab\.html\?labCutover=1/);
 await expect(page.getByRole('button',{name:'Convertir la copie de test'})).toBeDisabled();
 const actual=await page.evaluate(()=>({original:JSON.parse(ShadowreachForgeScopeGO223.readOriginal()),copy:ShadowreachForgeScopeGO223.checkpointStorage.getItem(ShadowreachForgeCutoverLab.KEY)}));
 expect(actual.original.playerName).toBe('Bridge fixture');expect(actual.copy).toBeNull();
 await page.getByRole('button',{name:'Lire une copie du profil de cette adresse'}).click();await page.getByRole('button',{name:'Convertir la copie de test'}).click();await ready(page);
 await page.evaluate(()=>nav('parametres'));
 await expect(page.getByText('Exporter le fichier original intact',{exact:true})).toBeVisible();
 await expect(page.getByText('Retour à la partie originale',{exact:true})).toBeVisible();
});

test('GO225 explicit resume preference survives classic entry and can be turned off safely',async({page,context})=>{
 await page.goto('/forge-lab.html');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Resume fixture');s.migrations={campaign800V322:true};s.level=37;s.floor=21;s.recordFloor=25;s.checkpoint=20;s.gold=12345;s.poussiere=321;s.power=computePower(s);return JSON.stringify(s);});
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:playerKey,raw});
 await page.goto('/forge-lab.html?labCutover=1');
 await page.getByRole('button',{name:'Lire une copie du profil de cette adresse'}).click();await page.getByRole('button',{name:'Convertir la copie de test'}).click();await ready(page);
 await page.evaluate(()=>nav('parametres'));
 page.once('dialog',d=>d.accept());await page.getByText('Reprendre cette forge au démarrage',{exact:true}).click();
 await expect(page.getByText('Nouvelle forge au démarrage : activée',{exact:true})).toBeVisible();
 await page.goto('/index.html');await expect(page).toHaveURL(/forge-lab\.html\?labCutover=1/);await ready(page);
 expect(await page.evaluate(()=>S.playerName)).toBe('Resume fixture');
 expect(await page.evaluate(()=>ShadowreachForgeScopeGO223.readOriginal())).toBe(raw);
 await page.evaluate(()=>nav('parametres'));page.once('dialog',d=>d.accept());await page.getByText('Retour à la partie originale',{exact:true}).click();
 await expect(page).toHaveURL(/index\.html/);await page.waitForFunction(()=>typeof S!=='undefined'&&S.playerName==='Resume fixture'&&typeof SMOKE!=='undefined'&&!SMOKE&&document.getElementById('screen')?.children.length>0);
 expect(await page.evaluate(()=>localStorage.getItem('shadowreach.forge-laboratory.go225.resume.v1'))).toBeNull();
 const saved=(await context.storageState()).origins.flatMap(o=>o.localStorage);expect(saved.find(x=>x.name==='shadowreach.forge-laboratory.go222.cutover.v1.original')?.value).toBe(raw);
});

test('GO226 verified force refresh preserves pending gear and original profile',async({page})=>{
 await page.goto('/forge-lab.html');await ready(page);
 const raw=await page.evaluate(()=>{const s=defaultState('Refresh fixture');s.migrations={campaign800V322:true};s.level=37;s.floor=21;s.recordFloor=25;s.checkpoint=20;s.gold=12345;s.minerai=987;s.forge.level=27;s.poussiere=321;s.power=computePower(s);return JSON.stringify(s);});
 await page.evaluate(({key,raw})=>localStorage.setItem(key,raw),{key:playerKey,raw});
 await page.goto('/forge-lab.html?labCutover=1');await page.getByRole('button',{name:'Lire une copie du profil de cette adresse'}).click();await page.getByRole('button',{name:'Convertir la copie de test'}).click();await ready(page);
 const pending=await page.evaluate(()=>{S.forge.autoForge=false;S.forge.filter=false;forgeSummon(1);return forgePendingGO209()[0]?.id;});
 expect(pending).toBeTruthy();
 const refresh=page.waitForNavigation();await page.evaluate(()=>forceFreshReload());await refresh;await ready(page);
 expect(await page.evaluate(()=>forgePendingGO209()[0]?.id)).toBe(pending);expect(await page.evaluate(()=>ShadowreachForgeScopeGO223.readOriginal())).toBe(raw);
 expect(await page.evaluate(()=>new URL(location.href).searchParams.get('labCutover'))).toBe('1');
 const currentBuild=await page.locator('meta[name="shadowreach-build"]').getAttribute('content');
 expect(currentBuild).toMatch(/^2026\.\d{2}\.\d{2}\.go\d+-forge-lab$/);
 const observed=[];await page.route('**/*__sr_probe=*',async r=>{observed.push(r.request().url());await r.fulfill({status:200,contentType:'text/html',body:'<meta name="shadowreach-build" content="'+currentBuild+'">'})});
 expect(await page.evaluate(()=>checkForFreshBuild(true))).toBe(false);expect(observed.length).toBeGreaterThan(0);
 expect(await page.evaluate(()=>S.playerName)).toBe('Refresh fixture');
 expect(await page.evaluate(()=>forgePendingGO209()[0]?.id)).toBe(pending);
 expect(await page.evaluate(()=>ShadowreachForgeScopeGO223.readOriginal())).toBe(raw);
});

test('GO230 actual forge gives higher primary stats than legacy worn equipment, with intact hero art',async({page})=>{
 await page.goto('/forge-lab.html?labPersist=1&equipV410=1');await ready(page);
 const result=await page.evaluate(()=>{
  S.forge.autoForge=false;S.forge.filter=false;S.forge.level=36;S.minerai=100000;
  const old=makeItem('ceinture','EPIQUE',36);old.hp=old.baseHp=140000;old.damage=old.baseDamage=0;old.power=140000;
  S.equipped.ceinture=old;const snapshot=JSON.stringify(old);
  const oldMake=makeItem;
  try{makeItem=(slot,rar,forge)=>oldMake('ceinture','HEROIQUE',forge);const out=forgeSummon(1);if(!out.length)throw Error('forge failed');}
  finally{makeItem=oldMake;}
  const item=forgePendingGO209()[0];
  return {rarity:item.rarity,hp:item.hp,def:equipmentDefenseRating(item),oldDef:equipmentDefenseRating(old),unchanged:JSON.stringify(S.equipped.ceinture)===snapshot,flag:item.forgePrimaryGO230,affixes:item.affixes.length};
 });
 expect(result.rarity).toBe('HEROIQUE');expect(result.hp).toBeGreaterThan(140000);expect(result.def).toBeGreaterThan(result.oldDef);expect(result.unchanged).toBe(true);expect(result.flag).toBe(true);expect(result.affixes).toBeGreaterThan(0);
 await page.evaluate(()=>nav('equipement'));const hero=page.locator('.srHeroPortraitGO230 img');await expect(hero).toBeVisible();await expect(hero).toHaveAttribute('src','art/hero.png');expect(await page.locator('.srHeroPortraitPlaneGO207').count()).toBe(0);
});

test('GO236 pending comparison survives reload without equipping or charging twice', async ({page}) => {
 await page.goto('/forge-lab.html?labPersist=1');
 await ready(page);
 const expected = await page.evaluate(() => {
  S.forge.autoForge = false;
  S.forge.filter = false;
  const result = forgeSummon(1);
  showForgeResult(result);
  const item = forgePendingGO209()[0];
  const worn = S.equipped[item.slot];
  const field = ShadowreachForgePrimaryGO230.field(item.slot);
  const diff = item[field] - (worn?.[field] || 0);
  const power = computePower(S);
  const trial = computePower({...S, equipped: {...S.equipped, [item.slot]: item}});
  return {
   primary: (field === 'damage' ? 'ATQ' : 'PV') + ' : ' +
    (diff < 0 ? '−' : diff > 0 ? '+' : '') + fmtEquipStat(Math.abs(diff)),
   change: fmt(power) + ' → ' + fmt(trial),
   state: [item.id, worn?.id || null, S.minerai, S.gold]
  };
 });
 const modal = page.locator('.srForgeChoiceGO209');
 for (const reload of [false, true]) {
  if (reload) { await page.reload(); await ready(page); }
  const stat = modal.locator('.srForgePrimaryGO232');
  await expect(stat).toBeVisible();
  await expect(stat).toHaveText(expected.primary);
  await expect(modal.getByText(expected.change, {exact:true})).toBeVisible();
  expect(await stat.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  expect(await page.evaluate(() => {
   const item = forgePendingGO209()[0];
   return [item.id, S.equipped[item.slot]?.id || null, S.minerai, S.gold];
  })).toEqual(expected.state);
 }
});

test('GO237 portrait comparison keeps long labels and both choices reachable', async ({page}) => {
 await page.setViewportSize({width:320,height:568});
 await page.goto('/forge-lab.html?labPersist=1');
 await ready(page);
 const staged = await page.evaluate(() => {
  // Isolate the sale from unrelated idle combat income on slower devices.
  combat=null;
  flushRewards();
  S.forge.autoForge=false;
  S.forge.filter=false;
  for(const slot of ShadowreachForgeFlow.SLOT_LIST) S.equipped[slot]=makeItem(slot,'RARE',S.forge.level);
  forgeSummon(1);
  const item=forgePendingGO209()[0];
  const worn=S.equipped[item.slot];
  const original=equipmentDisplayName;
  try {
   equipmentDisplayName=piece=>'Équipement légendaire des montagnes '+original(piece);
   showForgeResult([]);
  } finally { equipmentDisplayName=original; }
  return {id:item.id,slot:item.slot,worn:worn.id,gold:S.gold,price:ShadowreachForgeFlow.salePrice(worn)};
 });
 const modal=page.locator('.srForgeChoiceGO209');
 const equip=modal.locator('[data-act="forgeEquipGO209"]');
 const sell=modal.locator('[data-act="forgeSellGO209"]');
 await expect(modal.getByText(/Équipement légendaire des montagnes/)).toHaveCount(2);
 for(const width of [320,375,390]){
  await page.setViewportSize({width,height:width===320?568:812});
  for(const button of [equip,sell]){
   await button.scrollIntoViewIfNeeded();
   await expect(button).toBeInViewport({ratio:0.99});
   const box=await button.boundingBox();
   expect(box.height).toBeGreaterThanOrEqual(44);
   expect(box.x).toBeGreaterThanOrEqual(0);
   expect(box.x+box.width).toBeLessThanOrEqual(width);
  }
  expect(await modal.evaluate(el=>el.scrollWidth<=el.clientWidth)).toBe(true);
 }
 await page.setViewportSize({width:320,height:568});
 await equip.click();
 await expect(sell).toHaveAttribute('data-arg',String(staged.worn));
 await sell.click();
 const checkpoint=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),labKey);
 expect(checkpoint.gold).toBe(staged.gold+staged.price);
 await page.reload();
 await ready(page);
 expect(await page.evaluate(slot=>[S.equipped[slot].id,S.gold,forgePendingGO209().length],staged.slot))
  .toEqual([staged.id,staged.gold+staged.price,0]);
});

test('GO238 worn layers, skill seals and one manual batch follow the live hero',async({page})=>{
 const errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.goto('/forge-lab.html?labPersist=1');
 await ready(page);
 const poses=await page.evaluate(()=>{
  for(const slot of ShadowreachForgeFlow.SLOT_LIST){
   if(slot!=='arme')S.equipped[slot]=makeItem(slot,'EPIQUE',S.forge.level);
  }
  S.forge.autoForge=false; S.forge.filter=false;
  scheduleRender();
  return new Set([0,1,2,3,4].map(frame=>outfit238(S.equipped,frame))).size;
 });
 expect(poses).toBe(5);
 const hero=page.locator('[data-fighter-go141="hero"] .heroSkin238');
 await expect(hero.locator('[data-worn="bottes"]')).toHaveCount(2);
 await expect(hero.locator('[data-worn="armure"]')).toHaveCount(2);
 await page.evaluate(()=>nav('equipement'));
 const portrait=page.locator('.srHeroPortraitGO230');
 await expect(portrait.locator('[data-worn="casque"]')).toBeVisible();
 expect(await portrait.evaluate(el=>{
  const a=el.querySelector('img').getBoundingClientRect(),b=el.querySelector('svg').getBoundingClientRect();
  return ['x','y','width','height'].every(k=>Math.abs(a[k]-b[k])<1);
 })).toBe(true);
 await page.evaluate(()=>{S.equipped.casque=null;nav('competences')});
 await expect(page.locator('.skTile .sigil238').first()).toBeVisible();
 expect(await page.locator('.skTile').evaluateAll(cards=>cards.every(card=>card.scrollWidth<=card.clientWidth+1))).toBe(true);
 await page.evaluate(()=>nav('equipement'));
 await expect(portrait).toBeVisible();
 await expect(portrait.locator('[data-worn="casque"]')).toHaveCount(0);
 await page.evaluate(()=>nav('accueil'));
 await page.waitForFunction(()=>document.querySelector('[data-fighter-go141="hero"]'));
 const before=await page.evaluate(()=>({ore:S.minerai,price:forgeCost(S.forge.level)}));
 const button=page.locator('#homeForge [data-act="forge"][data-arg="1"]').first();
 await button.click();
 await expect(page.locator('#homeForge.srForgePanel266 .strike238 .mallet238')).toBeVisible();
 expect(await page.evaluate(()=>startForgeBatch(1))).toBe(false);
 await expect(page.locator('.srForgeChoiceGO209')).toBeVisible();
 expect(await page.evaluate(()=>[S.minerai,forgePendingGO209().length])).toEqual([before.ore-before.price,1]);
 expect(errors).toEqual([]);
});

test('GO239 eight live slots and forge controls fit above navigation without scrolling',async({page})=>{
 await page.goto('/forge-lab.html?labPersist=1');
 await ready(page);
 await page.evaluate(()=>{
  for(const slot of ShadowreachForgeFlow.SLOT_LIST)S.equipped[slot]=makeItem(slot,'EPIQUE',S.forge.level);
  scheduleRender();
 });
 const dock=page.locator('#homeForge.dock239');
 const pieces=dock.locator('.gear239');
 await expect(pieces).toHaveCount(8);
 await expect(pieces.first()).toContainText('ATQ');
 for(const [width,height] of [[320,568],[375,812],[390,844]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>dock.evaluate(el=>{
   const host=el.parentElement.getBoundingClientRect();
   return [...el.querySelectorAll('.gear239,[data-act="forge"],.srForgeAuto266,.filter239,summary')].every(node=>{
    const r=node.getBoundingClientRect();
    return r.left>=0&&r.right<=innerWidth+1&&r.top>=host.top-1&&r.bottom<=host.bottom+1&&r.height>=43;
   });
  })).toBe(true);
 }
 const drawer=dock.locator('.settings239');
 await drawer.locator('summary').click();
 await expect(drawer.locator('.srForgeUpgrade266')).toBeVisible();
 await expect(drawer.locator('.srRomanMasteryV525')).toBeVisible();
 await drawer.locator('summary').click();
 await expect(pieces.first()).toBeVisible();
 const worn=await page.evaluate(()=>S.equipped.arme.id);
 await pieces.first().click();
 await expect(page.locator('.srForgeChoiceCardGO209').first()).toBeVisible();
 expect(await page.evaluate(()=>S.equipped.arme.id)).toBe(worn);
});

test('GO241 three permanent tabs and lower forge comparison keep stage readable',async({page})=>{
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 await page.evaluate(()=>{
  S.forge.autoForge=false;S.forge.filter=false;
  for(const slot of ShadowreachForgeFlow.SLOT_LIST)S.equipped[slot]=makeItem(slot,'EPIQUE',S.forge.level);
  scheduleRender();
 });
 const tabs=page.locator('#tabs>.tab'),dock=page.locator('#homeForge.dock239');
 await expect(tabs).toHaveCount(3);
 await expect(page.locator('#tabs [data-arg="equipement"]')).toHaveCount(0);
 await expect(dock.locator('.gear239')).toHaveCount(8);
 const saved=await page.evaluate(()=>JSON.stringify(S.equipped));
 for(const [width,height] of [[320,568],[375,812],[390,844]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>page.evaluate(()=>{
   const el=document.querySelector('#homeForge.dock239');
   const skill=document.getElementById('skillbar'),nav=document.getElementById('tabs');
   if(!el?.parentElement||!skill||!nav)return {ready:false};
   const host=el.parentElement.getBoundingClientRect(),sk=skill.getBoundingClientRect(),tr=nav.getBoundingClientRect();
   const expected=innerHeight>=760?270:innerHeight>650?222:198;
   const safe=Math.abs(host.height-expected)<=2&&host.top>=sk.bottom-1&&host.bottom<=tr.top+1;
   return safe?{safe:true}:{safe:false,expected,host:host.toJSON(),skill:sk.toJSON(),nav:tr.toJSON()};
  })).toEqual({safe:true});
  await expect.poll(()=>tabs.evaluateAll(items=>items.every((item,i)=>i===0||Math.abs(item.getBoundingClientRect().width-items[0].getBoundingClientRect().width)<1))).toBe(true);
  if(height>=760){
   // The reported iPhone defect occurs during normal combat, with no comparison open.
   await expect(page.locator('#overlay .srForgeChoiceGO209')).toHaveCount(0);
   await expect.poll(()=>page.evaluate(()=>{
    const rect=s=>document.querySelector(s)?.getBoundingClientRect();
    const arena=rect('#arena'),stage=rect('#arena .floorTag'),hero=rect('#arena [data-fighter-go141="hero"]'),skill=rect('#skillbar');
    const foes=[...document.querySelectorAll('#arena [data-fighter-go141^="enemy-"]')].map(e=>e.getBoundingClientRect());
    if(!arena||!stage||!hero||!skill||!foes.length)return {ready:false};
    const gap=Math.max(26,arena.height*.15);
    const safe=[hero,...foes].every(x=>x.height>0&&x.bottom<=arena.bottom-gap&&x.top>=stage.bottom-1)&&skill.top>=arena.bottom-1;
    return safe?{safe:true}:{safe:false,gap,arena:arena.toJSON(),stage:stage.toJSON(),hero:hero.toJSON(),foes:foes.map(x=>x.toJSON()),skill:skill.toJSON(),screenClass:document.getElementById('screen')?.className};
   })).toEqual({safe:true});
  }
 }
 await dock.locator('summary').click();
 await expect(dock.locator('[data-arg="equipement"]')).toBeVisible();
 await dock.locator('[data-arg="equipement"]').click();
 await expect(page.locator('.srHeroPortraitGO230')).toBeVisible();
 expect(await page.evaluate(()=>JSON.stringify(S.equipped))).toBe(saved);
 await page.evaluate(()=>{nav('accueil');forgeSummon(1);showForgeResult([])});
 const sheet=page.locator('#overlay>.card'),stage=page.locator('#arena .floorTag');
 await expect(sheet).toBeVisible();
 for(const [width,height] of [[320,568],[375,812],[390,844]]){
  await page.setViewportSize({width,height});
  await expect.poll(async()=>{
   const a=await sheet.boundingBox(),b=await stage.boundingBox(),arena=await page.locator('#arena').boundingBox(),nav=await page.locator('#tabs').boundingBox();
   const safe=!!a&&!!b&&!!arena&&!!nav&&a.y>=b.y+b.height-1&&a.y>=arena.y+arena.height*.5-1&&a.y+a.height<=height&&a.y+a.height<=nav.y+1;
   return safe?{safe:true}:{safe:false,width,height,sheet:a,stage:b,arena,nav};
  }).toEqual({safe:true});
  await expect.poll(()=>page.evaluate(()=>{
   const card=document.querySelector('#overlay>.card')?.getBoundingClientRect();
   const hero=document.querySelector('#arena [data-fighter-go141="hero"]')?.getBoundingClientRect();
   const enemies=[...document.querySelectorAll('#arena [data-fighter-go141^="enemy-"]')].map(e=>e.getBoundingClientRect());
   if(!card||!hero||!enemies.length)return {ready:false};
   return [hero,...enemies].every(x=>x.height>0&&x.bottom<=card.top+1)?{safe:true}:{safe:false,card:card.toJSON(),hero:hero.toJSON(),enemies:enemies.map(x=>x.toJSON()),arena:document.querySelector('#arena')?.getBoundingClientRect().toJSON(),stage:document.querySelector('#arena .floorTag')?.getBoundingClientRect().toJSON(),layer:document.querySelector('#aLayer')?.getBoundingClientRect().toJSON(),heroInline:document.querySelector('#arena [data-fighter-go141="hero"]')?.getAttribute('style')};
  })).toEqual({safe:true});
  for(const act of ['forgeEquipGO209','forgeSellGO209']){
   const button=sheet.locator('[data-act="'+act+'"]');
   await expect(button).toBeVisible();await expect(button).toBeInViewport({ratio:.99});
   expect((await button.boundingBox()).height).toBeGreaterThanOrEqual(44);
  }
  const bonuses=sheet.locator('.compare239 details');
  for(const detail of await bonuses.all()){await detail.evaluate(el=>{el.open=true});}
  for(const act of ['forgeEquipGO209','forgeSellGO209']){
   await expect(sheet.locator('[data-act="'+act+'"]')).toBeInViewport({ratio:.99});
  }
  for(const detail of await bonuses.all()){await detail.evaluate(el=>{el.open=false});}
 }
});

test('GO243 resource row and discreet arena shortcuts preserve early stage band',async({page})=>{
 await page.goto('/forge-lab.html?labPersist=1');await ready(page);
 await page.waitForFunction(()=>window.__srHomeLayoutAuthorityV219&&document.getElementById('srSystemInfoBtn'));
 for(const [width,height] of [[320,568],[375,812],[390,844]]){
  await page.setViewportSize({width,height});
  await expect.poll(()=>page.evaluate(()=>{
   const rect=s=>document.querySelector(s)?.getBoundingClientRect();
   const hud=rect('#hud'),hero=rect('#hud>.pbox'),gold=rect('#hud [data-arg="gold"]'),gems=rect('#hud [data-arg="gems"]'),arena=rect('#arena'),stage=rect('#arena .floorTag');
   const shortcuts=[rect('#hud [data-act="harvest"]'),rect('#hud [data-arg="chat"]'),rect('#srSystemInfoBtn')];
   if(!hud||!hero||!gold||!gems||!arena||!stage||shortcuts.some(x=>!x))return {ready:false};
   const overlap=(a,b)=>a.left<b.right-1&&a.right>b.left+1&&a.top<b.bottom-1&&a.bottom>b.top+1;
   const safe=hud.height<=73&&hero.top>=hud.top+18&&hero.bottom<=hud.bottom&&gold.bottom<=hud.bottom&&gems.right<=innerWidth+1&&stage.top-arena.top<=90&&stage.top>=hud.bottom-1&&shortcuts.every(x=>x.height>=43&&x.top>=hud.bottom-1&&x.bottom<=arena.bottom+1&&!overlap(x,stage))&&!overlap(shortcuts[0],shortcuts[1]);
   return safe?{safe:true}:{safe:false,hud:hud.toJSON(),hero:hero.toJSON(),gold:gold.toJSON(),gems:gems.toJSON(),arena:arena.toJSON(),stage:stage.toJSON(),shortcuts:shortcuts.map(x=>x.toJSON())};
  })).toEqual({safe:true});
 }
 await expect(page.locator('#hud .homeShortcuts243 .menuBtn')).toBeHidden();
 await page.locator('#srSystemInfoBtn').click();
 await expect(page.locator('#srSystemInfoCard')).toBeVisible();
 await page.locator('#srSystemInfoClose').click();
 await expect(page.locator('#srSystemInfoCard')).toHaveCount(0);
 await page.locator('#hud [data-act="harvest"]').click();
 await expect(page.locator('#overlay')).toBeVisible();
});
