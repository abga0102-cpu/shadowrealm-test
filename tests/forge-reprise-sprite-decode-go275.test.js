const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.join(__dirname,'../mobile-releases/go251/forge-reprise/forge-lab-game-3.js'),'utf8');
const css=fs.readFileSync(path.join(__dirname,'../mobile-releases/go251/forge-reprise/forge-visuals-go238.css'),'utf8');
const segment=src.slice(src.indexOf('const ATTACK_WINDOW = 0.2;'),src.indexOf('/* Read of a fight'));
function setup(legacy=false){
 const images=[];
 class Image {
  constructor(){this.complete=false;this.naturalWidth=0;images.push(this)}
  decode(){return new Promise((res,rej)=>{this.resolve=res;this.reject=rej})}
 }
 if(legacy)delete Image.prototype.decode;
 const api=new Function('Image','ASSETS','HERO_EQUIP_V410_ENABLED',segment+'\nreturn {preloadImg,imgReady,preloadFrames,spriteFrame};')(Image,{hero:'idle',hero_attack1:'attack1',hero_attack2:'attack2'},false);
 return {...api,images};
}
const tick=async()=>{await Promise.resolve();await Promise.resolve()};
test('GO275 completed downloads cannot replace a visible sprite until decoding finishes',async()=>{
 const x=setup();x.preloadFrames('hero');assert.equal(x.images.length,3);x.preloadFrames('hero');assert.equal(x.images.length,3);
 const idle=x.preloadImg('idle'),frame=x.preloadImg('attack1');idle.complete=true;idle.naturalWidth=358;idle.resolve();await tick();
 frame.complete=true;frame.naturalWidth=358;
 assert.equal(x.imgReady('idle'),true);assert.equal(x.imgReady('attack1'),false);
 assert.equal(x.spriteFrame('hero',.18),'idle');
 frame.resolve();await tick();assert.equal(x.imgReady('attack1'),true);assert.equal(x.spriteFrame('hero',.18),'attack1');
 assert.equal(x.spriteFrame('hero',0),'idle');
 const broken=x.preloadImg('attack2');broken.complete=true;broken.reject(Error('decode failed'));await tick();
 assert.equal(x.imgReady('attack2'),false);assert.equal(x.spriteFrame('hero',.01),'idle');
 assert.equal(x.preloadImg(null),null);
});
test('GO275 older engines without decode keep the existing successful-load fallback',()=>{
 const x=setup(true),im=x.preloadImg('idle');assert.equal(x.imgReady('idle'),false);im.complete=true;im.naturalWidth=358;assert.equal(x.imgReady('idle'),true);
 im.naturalWidth=0;assert.equal(x.imgReady('idle'),false);
});
test('GO275 color grade does not override container-specific enemy effects or equipment geometry',()=>{
 assert.ok(css.includes('.unit[data-fighter-go141^="enemy-"]>img{'));
 assert.ok(css.includes('.unit[data-fighter-go141="hero"] .heroSkin238>img,'));
 assert.ok(!css.includes('.unit:not([data-fighter-go141="companion"]){'));
 assert.match(src,/keepCurrentPose=image\.getAttribute\("src"\)!==requestedSrc&&!imgReady\(requestedSrc\)/);
 assert.match(src,/if\(!keepCurrentPose\)\{\s*const outfit=/);
});