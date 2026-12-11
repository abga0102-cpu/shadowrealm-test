const {test,expect}=require('@playwright/test');
test('GO141 combat keeps the hero image and Home arena attached during refreshes',async({page})=>{
 await page.route('**/npm/**',r=>r.abort());
 await page.goto('/index.html?smoke=1');
 await page.waitForFunction(()=>typeof reconcileArenaGO141==='function'&&document.querySelector('[data-fighter-go141="hero"] > img'));
 const result=await page.evaluate(async()=>{
  nav('accueil'); await new Promise(r=>requestAnimationFrame(r));
  const arena=document.getElementById('arena'),hero=arena.querySelector('[data-fighter-go141="hero"]'),image=hero.querySelector(':scope > img');
  const removed=[];const observer=new MutationObserver(records=>{for(const r of records)for(const n of r.removedNodes)if(n===arena||n===hero||n===image||(n.contains&&(n.contains(arena)||n.contains(image))))removed.push(n.nodeName);});
  observer.observe(document.getElementById('screen'),{childList:true,subtree:true});
  for(let i=0;i<15;i++){render();await new Promise(r=>requestAnimationFrame(r));}
  observer.disconnect();
  return {arena:arena===document.getElementById('arena'),hero:hero===arena.querySelector('[data-fighter-go141="hero"]'),image:image===hero.querySelector(':scope > img'),removed:removed.length};
 });
 expect(result).toEqual({arena:true,hero:true,image:true,removed:0});
});