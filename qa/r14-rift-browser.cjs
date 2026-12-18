'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const {gap}=require('./r14-rift-queue.cjs');

const useWebKit=process.argv.includes('--webkit');
const dist=path.resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
let denied=0,offline=false,browser;
const server=http.createServer(async(req,res)=>{
 if(offline){denied++;req.socket.destroy();return;}
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  return res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});
(async()=>{
 const G=loadEngine(await fs.readFile(GAME)),{s}=gap(G);
 assert(G.checkpoint(s,Date.now()-120000));assert.equal(s.offlineTarget,':rift');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=useWebKit?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const ctx=await browser.newContext({...devices['iPhone 13'], locale:'ru-RU',serviceWorkers:'allow'});
 const url='http://127.0.0.1:'+server.address().port+'/';
 const page=await ctx.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 await page.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('Офлайн-кэш готов'),undefined,{timeout:100000});
 await page.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),JSON.stringify(s));
 await page.close();offline=true;
 assert(await ctx.request.get(url+'__network_probe__',{timeout:5000,maxRetries:0}).then(()=>false,()=>true));assert(denied>0);
 const enter=async q=>{
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url+'?rift-restore-proof='+q);
  await p.locator('[data-los-text="launch.enter"]').click();
  try{await p.waitForFunction(name=>typeof s!=='undefined'&&s?.name===name,s.name,{timeout:12000});}
  catch(err){
   console.error('Restore diagnostics',p.url(),errors,await p.evaluate(()=>{const raw=localStorage.getItem('legacy-summoners-v014');return {s:typeof s!=='undefined'?s?.name:null,storeOk:typeof storeOk!=='undefined'?storeOk:null,message:typeof message!=='undefined'?message:null,loaded:typeof G!=='undefined'&&!!G.load(raw),raw:JSON.parse(raw||'{}').offlineTarget,body:document.body.innerText.slice(0,800)};}));
   throw err;
  }
  return p;
 };
 const next=await enter(1),summary=next.locator('.offline-report-compact');await summary.waitFor();
 assert.equal(await next.evaluate(()=>worldPage),'rifts');
 const label=summary.locator('.offline-reward-grid span').first();
 assert.match(await label.innerText(),/Разломов закрыто\s*2/);
 await summary.locator('[data-act="offlineLootToggle"]').click();
 assert.match(await summary.innerText(),/Куб атаки/);
 await next.evaluate(()=>{LosI18n.setLanguage('en');render();});
 assert.match(await label.innerText(),/Rifts cleared\s*2/);
 const read=p=>p.evaluate(()=>({wins:s.rifts.wins,offline:s.rewardMeta.offlineWins,gold:s.gold,cubes:s.cubes,persisted:JSON.parse(localStorage.getItem('legacy-summoners-v014')).rewardMeta.offlineWins,queue:s.rifts.queue.length}));
 const snapshot=await read(next);assert.equal(snapshot.wins,3);assert.equal(snapshot.offline,2);assert.equal(snapshot.persisted,2);assert.equal(snapshot.queue,0);
 await next.close();
 const again=await enter(2);assert.deepEqual(await read(again),snapshot);assert.deepEqual(errors,[]);
 console.log('PASS '+(useWebKit?'WebKit':'Chromium')+' cold offline entry restores Rift gap, shows both completed clears in RU/EN and preserves exact count and payout after reopening');
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
