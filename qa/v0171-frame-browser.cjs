'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {loadEngine,fixture,GAME,T}=require('./merge-pwa-fixture.cjs');
const type={chromium,webkit}[process.argv[2]];assert(type);
const raw=JSON.stringify(fixture(loadEngine(fs.readFileSync(GAME)),'summoner','beast','wild',0));
const root=process.cwd(),out='qa-output/v0171';fs.mkdirSync(out,{recursive:true});
let blocked=false,probes=0;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 if(blocked){probes++;req.socket.destroy();return;}
 const file=path.resolve(root,'.'+new URL(req.url,'http://localhost').pathname);
 try{assert(file.startsWith(root+path.sep));res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('cache-control','no-store');const b=fs.readFileSync(file);res.end(req.method==='HEAD'?undefined:b);}catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await type.launch();const results=[];
 try{
 for(const width of [320,393,430]){
  const context=await browser.newContext({...process.argv[2]==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'allow'});
  await context.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
  const errors=[];const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/'+GAME);
  await page.evaluate(raw=>{s=G.load(raw);for(let i=0;i<6;i++){const id=G.grantGear(s,'robe');s.items[id].rarity=i;}tab='inventory';inventoryPage='gear';render();},raw);
  const layout=()=>page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
  let g=await layout();assert(g.scroll<=g.w+1,JSON.stringify(g));
  assert(await page.locator('.inv-cell[class*="inv-q"]').count()>0);
  for(let i=0;i<6;i++)assert(await page.locator('.inv-cell.inv-q'+i).count()>0,'rarity '+i);
  assert(await page.locator('.inv-cell.inv-q5').first().evaluate(e=>getComputedStyle(e,'::after').backgroundImage.includes('item-6.webp')));
  await page.screenshot({path:out+'/'+process.argv[2]+'-'+width+'-inventory.png',animations:'disabled'});
  await page.evaluate(()=>{inventoryPage='cards';render();});
  const all=await page.locator('.petcard-bag-cell img.pet-frame-art').count();assert.equal(all,12);
  await page.evaluate(async()=>{for(const i of document.querySelectorAll('.petcard-bag-cell img.pet-frame-art')){i.loading='eager';await i.decode();if(i.naturalWidth!==256||i.naturalHeight!==384)throw Error(i.src);}});
  g=await layout();assert(g.scroll<=g.w+1,JSON.stringify(g));
  await page.screenshot({path:out+'/'+process.argv[2]+'-'+width+'-cards.png',animations:'disabled'});
  await page.evaluate(()=>{infoStack=['petkind/wyrm'];render();});
  const detail=page.locator('.petbook-detail .pet-frame-art').first();await detail.waitFor();
  assert.equal(await detail.evaluate(e=>getComputedStyle(e).animationName),'collectionGlow');
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await detail.evaluate(e=>getComputedStyle(e).animationName),'none');
  await page.screenshot({path:out+'/'+process.argv[2]+'-'+width+'-detail.png',animations:'disabled'});
  assert.deepEqual(errors,[]);
  if(width===393){
    await page.evaluate(()=>{infoStack=[];tab='inventory';inventoryPage='cards';render();if(!save())throw Error('save');});
    await page.waitForFunction(async()=>{const r=await navigator.serviceWorker.getRegistration();if(!r?.active)return false;const ks=await caches.keys();for(const k of ks)if(k.includes('V0.17.1-')&&(await (await caches.open(k)).keys()).length===761)return true;return false;},{},{timeout:180000});
    await page.close();
    blocked=true;
    const cold=await context.newPage();
    await cold.goto(origin+'/'+GAME,{timeout:45000});
    assert(await cold.evaluate(()=>!!s&&s.name==='RC1 synthetic'));
    await cold.evaluate(async()=>{tab='inventory';inventoryPage='cards';render();for(const i of document.querySelectorAll('.petcard-bag-cell img.pet-frame-art')){i.loading='eager';await i.decode();if(i.naturalWidth!==256)throw Error(i.src);}});
    assert.equal(await cold.locator('.petcard-bag-cell img.pet-frame-art').count(),12);
    const probe=await cold.evaluate(async()=>{try{await fetch('/unlisted-offline-probe?x=1',{cache:'no-store'});return false;}catch{return true;}});
    assert(probe&&probes>0,'origin not proven unavailable');blocked=false;
    await cold.close();
  }
  results.push({width,inventory:'PASS',cards:all,glow:'PASS',reducedMotion:'PASS',offline:width===393?'PASS':'not repeated'});
  await context.close();
 }
 fs.writeFileSync(out+'/'+process.argv[2]+'.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 }finally{blocked=false;await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
