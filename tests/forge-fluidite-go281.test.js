const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const src=fs.readFileSync('mobile-releases/go251/forge-reprise/runtime-performance-v217.js','utf8');
for(const hz of [30,60,120])test('Mobile scheduling at '+hz+' Hz',()=>{
  let now=0,frames=0,delay;
  const env={matchMedia:()=>({matches:true}),performance:{now:()=>now},document:{hidden:false},
    arenaEl:{isConnected:true},combat:{},drawArena:()=>frames++,setInterval:(_,ms)=>delay=ms};
  env.window=env;
  vm.runInNewContext(src,env);
  env.setInterval(function tick(){},33);
  assert.equal(delay,33);
  for(let i=0;i<hz;i++){
    now=i*1000/hz+(i%2)*.7;
    env.drawArena();
  }
  assert.equal(frames,Math.min(hz,60));
  const before=frames;
  env.document.hidden=true;
  env.drawArena();
  assert.equal(frames,before);
  env.document.hidden=false;
  env.drawArena();
  env.combat={};
  env.drawArena();
  assert.equal(frames,before+2);
});
