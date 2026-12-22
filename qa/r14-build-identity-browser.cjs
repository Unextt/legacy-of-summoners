'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {webkit,chromium,devices}=require('playwright');
const useWebKit=process.argv.includes('--webkit');
const {get,loadEngine}=require('./merge-pwa-fixture.cjs');
const dist=path.resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  if(offline){denied++;req.socket.destroy();return;}
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  const data=await fs.readFile(file);res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(req.method==='HEAD'?undefined:data);
 }catch{return res.writeHead(404).end();}
});

let browser,offline=false,denied=0;
(async()=>{
 const baseline=loadEngine(get(useWebKit?'2a07a6cc86b9f3c8d79df29e67afece465e21f83':'71346bb39c6140b9abbe9306a372b004616edb9a'));
 const old=baseline.fresh('R1.4 Browser QA','shadow');
 Object.assign(old,{lv:130,jlv:15,path:'mage',spec:'pyro',jp:5000});
 assert(baseline.Talent.train(old,'tal_pyro_1'));
 const staff=baseline.grantGear(old,'fate_hero_weapon_02',()=>.75,true,{lv:25,boss:true});assert(baseline.equip(old,staff));
 const wings='x'+old.echo.seq++;old.echo.items[wings]={model:'w5-2',effects:[],locked:false,stored:false};
 assert(baseline.Echo.equip(old,wings));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 browser=useWebKit?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const ctx=await browser.newContext({...devices['iPhone 13'], locale:'ru-RU',serviceWorkers:'allow'});
 const errors=[];let page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port+'/';
 await page.goto(url);
 await page.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('Офлайн-кэш готов'),undefined,{timeout:100000});
 await page.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),JSON.stringify(old));
 await page.locator('#pwa-status').waitFor();
 await page.locator('[data-los-text="launch.enter"]').click();
 await page.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='R1.4 Browser QA');
 const read=()=>page.evaluate(({staff,wings})=>({
  rank:G.Talent.spent(s),staffEquipped:s.weapon===staff,wingEquipped:s.echo.worn.wing===wings,
  talentHasCopy:talentTreeView().includes('+1 тик (до 5)')&&talentTreeView().includes('Каждый третий тик'),
  staffHasCopy:fateEffectLabel(G.gearFor(staff)).includes('Крит героя. Поджигает на 3 тика: суммарно 24%'),
  wingsHaveCopy:typeof echoWingStats(G.Echo.catalog['w5-2'])==='string',
 }),{staff,wings});
 const expected={rank:1,staffEquipped:true,wingEquipped:true,talentHasCopy:true,staffHasCopy:true,wingsHaveCopy:true};
 assert.deepEqual(await read(),expected);
 await page.close();offline=true;
 const probe=await ctx.request.get(url+'__network_probe__',{timeout:5000,maxRetries:0}).then(()=>false,()=>true);assert(probe&&denied>0);
 page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url+'?offline-proof=1');
 await page.locator('[data-los-text="launch.enter"]').click();
 await page.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='R1.4 Browser QA');
 assert.deepEqual(await read(),expected);assert.deepEqual(errors,[]);
 // Use actual navigation and skill sheet (not just HTML helpers) after cold offline launch.
 await page.locator('[data-act="tab:skills"]').first().click();
 await page.locator('[data-act="era:growth:active"]').first().click();
 const skillButton=page.locator('[data-act="infoOpen:skill/legend_pyro_1"]').first();
 await skillButton.click();
 for(const width of [320,393,430]){
  await page.setViewportSize({width,height:844});
  for(const lang of ['ru','en']){
   await page.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
   const sheet=page.locator('.info-sheet .technique-info');await sheet.waitFor();
   const txt=await sheet.innerText();assert(txt.includes(lang==='en'?'If before impact target already burning':'Если до попадания цель уже горит'),txt);
   assert(txt.includes(lang==='en'?'Rank 10':'Ранг 10'),txt);
   assert(await sheet.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'technique horizontal overflow at '+width+' '+lang);
  }
 }
 await page.locator('.info-sheet .info-close').click();
 await page.locator('[data-act="era:growth:job"]').first().click();
 assert(await page.locator('[data-act="jobStep"]').isVisible());
 assert(await page.locator('#legendTalents').isVisible());
 assert.deepEqual(errors,[]);
 console.log('PASS skill details from real navigation after cold offline launch, rank milestones RU/EN at 320/393/430px and job-step control');
 console.log('PASS mobile '+(useWebKit?'WebKit':'Chromium')+': real launcher, precache, synthetic old save, separate offline page and denied origin probe');
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
