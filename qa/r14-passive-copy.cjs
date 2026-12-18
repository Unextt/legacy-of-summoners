'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const cwd=path.resolve('dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1').pathname;
 const p=path.resolve(cwd,'.'+(u==='/'?'/index.html':u));if(!p.startsWith(cwd+path.sep))throw Error();
 res.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');res.end(await fs.readFile(p));
}catch{res.writeHead(404).end();}});
let browser;
(async()=>{
 const {Game}=await import('../src/core/game.mjs');
 const old=Game.fresh('Passive Copy QA','wild');
 Object.assign(old,{lv:120,jlv:40,path:'mage',spec:'pyro',jp:5000});
 assert(Game.Talent.train(old,'tal_pyro_1'));
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const wk=process.argv.includes('--webkit');browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const ctx=await browser.newContext({...devices['iPhone 13'], locale:'ru-RU',serviceWorkers:'allow'});
 const errors=[];const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),JSON.stringify(old));
 await page.locator('[data-los-text="launch.enter"]').click();
 await page.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='Passive Copy QA');
 await page.locator('[data-act="tab:skills"]').first().click();
 await page.locator('[data-act="era:growth:job"]').first().click();
 const pane=page.locator('#legendTalents');
 const audit=[];
 for(const width of [320,393,430]){
  await page.setViewportSize({width,height:844});
  for(const lang of ['ru','en']){
   await page.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
   const desc=pane.locator('[data-act="talentTrain:tal_pyro_1"]').locator('..').locator('.pm-description');
   const copy=await desc.innerText();
   assert(copy.includes(lang==='ru'?'+1 тик (до 5)':' +1 tick (max 5)'),copy);
   assert(copy.includes('+2 MP')&&copy.includes('+4 MP')&&copy.includes('+50%'),copy);
   const next=pane.locator('[data-act="talentTrain:tal_pyro_2"]').locator('..').locator('.pm-description');
   assert((await next.innerText()).includes(lang==='ru'?'эффект на ранге 1':'effect at rank 1'));
   assert(await pane.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'talent horizontal overflow '+width+' '+lang);
   await page.locator('[data-act="era:growth:passive"]').first().click();
   const race=page.locator('.aw-growth');assert((await race.innerText()).includes('+10% → +13%'));
   assert(await race.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'race horizontal overflow '+width+' '+lang);
   await page.locator('[data-act="era:growth:job"]').first().click();
   audit.push([width,lang]);
  }
 }
 const coverage=await page.evaluate(()=>{
  let n=0,c=0;for(const lang of ['ru','en']){LosI18n.setLanguage(lang);
  for(const d of Object.values(G.Talent.catalog))for(const rank of [1,2,3]){
   const str=talentDescription(d,rank),v=LosI18n.formatNumber(G.Talent.value(d,rank),{maximumFractionDigits:3});
   if(!str.includes(v)||str.includes('{n}')||str.includes('talent.'))throw Error(d.id+' '+str);
   n++;
   if(d.capstone){const cap=talentDescription(d,rank,true),v=LosI18n.formatNumber(d.capstone[2][rank-1],{maximumFractionDigits:3});if(!cap.includes(v)||cap.includes('{n}'))throw Error(d.id+' '+cap);c++;}
  }}return {n,c};
 });
 assert.deepEqual(errors,[]);assert.deepEqual(coverage,{n:1080,c:270});
 console.log('PASS',wk?'WebKit':'Chromium',audit,coverage);
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
