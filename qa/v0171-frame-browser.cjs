'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os'),assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {loadEngine,fixture,GAME,T}=require('./merge-pwa-fixture.cjs');
const type={chromium,webkit}[process.argv[2]];assert(type);
const raw=JSON.stringify(fixture(loadEngine(fs.readFileSync(GAME)),'summoner','beast','wild',0));
const root=process.cwd(),out='qa-output/v0171';fs.mkdirSync(out,{recursive:true});
let blocked=false,probes=0;const blockedPaths=[];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 if(blocked){probes++;blockedPaths.push(new URL(req.url,'http://localhost').pathname);req.socket.destroy();return;}
 const pathname=new URL(req.url,'http://localhost').pathname;
 const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
 try{assert(file.startsWith(root+path.sep));res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('cache-control','no-store');const b=fs.readFileSync(file);res.end(req.method==='HEAD'?undefined:b);}catch{res.writeHead(404).end();}
});

async function coldOffline(origin){
 const profile=fs.mkdtempSync(path.join(os.tmpdir(),'collection-pwa-'));
 const engine=process.argv[2],errors=[],diagnostics=[];
 const workerUrl=new URL('/sw.js',origin);
 const knownWorkerMessages=new Set(['/'+workerUrl.host+workerUrl.pathname+' due to access control checks.',workerUrl.href+' due to access control checks.']);
 let ctx;
 const launch=async()=>{ctx=await type.launchPersistentContext(profile,{...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width:393,height:852},serviceWorkers:'allow'});await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);};
 const observe=page=>{page.on('pageerror',e=>{if(engine==='webkit'&&blocked&&knownWorkerMessages.has(e.message))diagnostics.push(e.message);else errors.push(e.message);});return page;};
 const state=page=>page.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration(),ks=await caches.keys();return {controlled:navigator.serviceWorker.controller?.state,script:navigator.serviceWorker.controller?.scriptURL,active:r?.active?.state,waiting:r?.waiting?.state,caches:await Promise.all(ks.map(async k=>[k,(await(await caches.open(k)).keys()).length]))};});
 const ready=async page=>{let got;const end=Date.now()+180000;while(Date.now()<end){got=await state(page);if(got.controlled==='activated'&&got.active==='activated'&&got.script===workerUrl.href&&!got.waiting&&got.caches.length===1&&got.caches[0][0].includes('V0.17.1-')&&got.caches[0][1]===761)return got;await new Promise(r=>setTimeout(r,200));}throw Error('PWA not controlled: '+JSON.stringify(got));};
 try{
  await launch();
  let page=observe(await ctx.newPage());await page.goto(origin+'/');const online=await ready(page);console.log('PWA online controlled '+JSON.stringify(online));
  await page.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),raw);
  await page.getByRole('link',{name:'Войти в игру'}).click();await page.waitForFunction(()=>s?.name==='RC1 synthetic');
  const bytes=await page.evaluate(()=>{tab='inventory';inventoryPage='cards';render();if(!save())throw Error('save');return localStorage.getItem(KEY);});
  await ready(page);
  for(const p of ctx.pages())await p.close();
  if(engine==='webkit')await new Promise(r=>setTimeout(r,1500));
  await ctx.close();ctx=null;
  blocked=true;
  const probe=await new Promise(resolve=>{const req=http.get(origin+'/network-probe',res=>{res.resume();resolve(false)});req.on('error',()=>resolve(true));});assert(probe&&probes>0,'origin not proven unavailable');
  await launch();
  page=observe(await ctx.newPage());await page.goto(origin+'/',{timeout:45000});const cold=await ready(page);
  await page.waitForFunction(()=>document.getElementById('pwa-status')?.textContent?.includes('Офлайн-кэш готов: 761/761 файлов.'));
  await page.getByRole('link',{name:'Войти в игру'}).click();await page.waitForFunction(()=>s?.name==='RC1 synthetic');
  assert.equal(await page.evaluate(()=>localStorage.getItem(KEY)),bytes,'saved profile changed');
  const paths=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (\[[^\n]+\]);/)[1]).filter(x=>x.path.startsWith('assets/collection-frames/')).map(x=>x.path);
  assert.equal(paths.length,36);
  const decoded=await page.evaluate(async paths=>await Promise.all(paths.map(async src=>{const i=new Image();i.src=src;await i.decode();return [src,i.naturalWidth,i.naturalHeight]})),paths);
  assert(decoded.every(([src,w,h])=>w===256&&h===(/\/item-\d\.webp$/.test(src)?256:384)));
  await page.evaluate(async()=>{tab='inventory';inventoryPage='cards';render();for(const i of document.querySelectorAll('.petcard-bag-cell img.pet-frame-art')){i.loading='eager';await i.decode();if(i.naturalWidth!==256)throw Error(i.src);}});
  assert.equal(await page.locator('.petcard-bag-cell img.pet-frame-art').count(),12);
  await page.screenshot({path:out+'/'+engine+'-offline-cards.png',animations:'disabled'});
  if(diagnostics.length)assert(blockedPaths.includes('/sw.js'),'worker diagnostic without blocked worker request');
  assert.deepEqual(errors,[]);
  const result={coldOffline:'PASS',cache:cold.caches[0][1],decoded:decoded.length,saveByteExact:true,blockedRequests:probes,workerDiagnostics:diagnostics};console.log(JSON.stringify(result));return result;
 }finally{blocked=false;if(ctx)await ctx.close();fs.rmSync(profile,{recursive:true,force:true});}
}

(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 const browser=await type.launch();const results=[];
 try{
 for(const width of [320,393,430]){
  const context=await browser.newContext({...process.argv[2]==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'});
  await context.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
  const errors=[];const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/'+GAME);
  await page.evaluate(raw=>{s=G.load(raw);for(let i=0;i<6;i++){const id=G.grantGear(s,'robe');s.items[id].rarity=i;}tab='inventory';inventoryPage='gear';render();},raw);
  const layout=()=>page.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
  let g=await layout();assert(g.scroll<=g.w+1,JSON.stringify(g));
  assert(await page.locator('.inv-cell[class*="inv-q"]').count()>0);
  for(let i=0;i<6;i++){const cells=page.locator('.inv-cell.inv-q'+i);assert(await cells.count()>0,'rarity '+i);assert(await cells.first().evaluate((e,rank)=>getComputedStyle(e,'::after').backgroundImage.includes('item-'+rank+'.webp'),i+1));}
  await page.evaluate(async()=>{for(const i of document.querySelectorAll('.inv-cell img.item-frame-art')){i.loading='eager';await i.decode();if(!i.naturalWidth||i.src.startsWith('data:'))throw Error(i.src);}});
  const before=await page.evaluate(()=>JSON.stringify(s));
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
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{infoStack=[];tab='settings';render()});
  await page.locator('button[data-act="collectionFxToggle"]').click();
  assert(await page.evaluate(()=>document.body.classList.contains('collection-fx-off')&&localStorage.getItem('summoners-collection-fx-v0171')==='0'));
  await page.evaluate(()=>{tab='pets';infoStack=['petkind/wyrm'];render()});
  assert.equal(await detail.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.equal(await page.evaluate(()=>JSON.stringify(s)),before,'collection UI mutated gameplay state');
  assert(await page.evaluate(()=>Object.keys(G.pets).every(k=>[1,2,3].every(stage=>R10eAssets.pet(k,stage)==='assets/pet-r134/'+k+'/'+k+'_s'+stage+'.webp'))));
  await page.evaluate(()=>{infoStack=[];tab='settings';render()});
  await page.locator('button[data-act="collectionFxToggle"]').click();
  await page.evaluate(()=>{tab='pets';infoStack=['petkind/wyrm'];render()});
  await page.screenshot({path:out+'/'+process.argv[2]+'-'+width+'-detail.png',animations:'disabled'});
  assert.deepEqual(errors,[]);

  results.push({width,inventory:'PASS',cards:all,glow:'PASS',reducedMotion:'PASS',independentToggle:'PASS',unchangedState:'PASS',unframedLiveStages:'PASS',offline:'separate persistent profile'});
  console.log('UI PASS '+JSON.stringify(results.at(-1)));
  fs.writeFileSync(out+'/'+process.argv[2]+'.json',JSON.stringify(results,null,2));
  await context.close();
 }
 results.push(await coldOffline(origin));
 fs.writeFileSync(out+'/'+process.argv[2]+'.json',JSON.stringify(results,null,2));console.log(JSON.stringify(results));
 }finally{blocked=false;await browser.close();server.close();}
})().catch(e=>{console.error(e);process.exit(1);});
