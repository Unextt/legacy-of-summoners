'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const pw=require('playwright');
const {loadEngine,fixture,GAME,T}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2]||'chromium',base=path.resolve(process.env.R14_BASE_PATH||'../summoners-v0151-base');
const A=loadEngine(fs.readFileSync(path.join(base,GAME)));
const before=fixture(A,'summoner','beast','dawn');
before.bosses=A.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
const raw=JSON.stringify(before);
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 try{
  const parts=new URL(req.url,'http://127.0.0.1').pathname.split('/').filter(Boolean);
  const root=parts[0]==='base'?(parts.shift(),base):process.cwd();
  const file=path.resolve(root,...parts);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}
});
async function combat(page,url,petCount){
 await page.goto(url);
 await page.evaluate(({raw,petCount})=>{
  s=G.load(raw);tab='hunt';
  if(!petCount)s.activePet=null;
  if(petCount===2){
   const p=Object.keys(s.pets).find(k=>k!==s.activePet&&G.petRole(s,k)==='reserve');
   G.Echo.setSecond(s,p);G.Echo.changeQuality(s,s.activePet,3);G.Echo.changeQuality(s,p,3);
  }
  if(!G.start(s,'eternalking'))throw Error('Battle did not start');
  G.vfxObserve(s,true);
  if(petCount===2){s.fight.effects.weak=3;s.fight.effects.ward=5;s.fight.effects.bleed=2;s.fight.effects.bond=6;}
  render();
 },{raw,petCount});
 const value=await page.evaluate(async()=>{
  const q=look=>document.querySelector(look),geometry=el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(n=>Math.round(n*10)/10);};
  let images,loaded=false;
  for(let attempt=0;attempt<15;attempt++){
   images=Array.from(q('.combat-panel').querySelectorAll('img'));
   const sources=images.map(im=>im.currentSrc||im.src);
   const result=await Promise.allSettled(images.map(im=>im.decode()));
   if(images.length&&result.every((r,i)=>r.status==='fulfilled'&&images[i].isConnected&&images[i].naturalWidth>0&&(images[i].currentSrc||images[i].src)===sources[i])){loaded=true;break;}
   await new Promise(resolve=>setTimeout(resolve,80));
  }
  if(!loaded)throw Error('Stable battle images did not decode');
  return {images:images.map(im=>[im.getAttribute('src'),im.naturalWidth]),nav:geometry(q('#nav')),
   combat:geometry(q('.combat-panel')),heroes:[geometry(q('[data-vfx="hero"]')),geometry(q('[data-vfx="enemy"]'))],
   skills:[...document.querySelectorAll('.battle-skill')].map(geometry),pets:document.querySelectorAll('.echo-battle-pet').length,scroll:document.documentElement.scrollWidth};
 });
 await page.locator('[data-act="echoBattleOptions"]').click();
 assert(await page.locator('[data-act="infoOpen:autoskills"]').isVisible());
 await page.locator('[data-act="echoBattleOptions"]').click();
 await page.locator('[data-act="echoBattleLog"]').click();
 assert(await page.locator('.echo-battle-journal .log').isVisible());
 return value;
}
(async()=>{
 let browser;const rows=[];
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin='http://127.0.0.1:'+server.address().port+'/';
  browser=await pw[engine].launch();
  for(const [width,height] of [[320,568],[393,852],[393,725],[430,932]]){
   const ctx=await browser.newContext({...engine==='webkit'?pw.devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height},serviceWorkers:'block'});
   await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
   try{
    const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
    for(const pets of [0,1,2]){
     const a=await combat(page,origin+'base/'+GAME,pets);
     const b=await combat(page,origin+GAME,pets);
     assert.deepEqual(b,a);
     assert.equal(b.pets,pets);assert.equal(b.scroll,width);
     rows.push({width,height,pets,matched:true,skills:b.skills.length,images:b.images.length});
    }
    assert.deepEqual(errors,[]);
   }finally{await ctx.close();}
  }
  const out='qa-output/v016';
  fs.mkdirSync(out,{recursive:true});
  fs.writeFileSync(out+'/'+engine+'-combat-parity.json',JSON.stringify({engine,status:'PASS',rows},null,2)+'\n');
  console.log('PASS '+engine+' combat parity '+rows.length+' states');
 }finally{if(browser)await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
