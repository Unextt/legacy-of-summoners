'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const {loadEngine}=require('./merge-pwa-fixture.cjs');
const dist=path.resolve('dist'), obsolete=/п\s*\.\s*п\s*\.|percentage points?/iu;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
let serving=true,denied=0,browser;
const server=http.createServer(async(req,res)=>{
 try{
  if(!serving){denied++;req.socket.destroy();return;}
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});

(async()=>{
 const G=loadEngine(await fs.readFile(path.join(dist,'summoners-v010c-demo.html')));
 const seed=G.fresh('R1.4 Copy QA','shadow');
 Object.assign(seed,{lv:150,path:'mage',spec:'pyro',jlv:40,jp:30000,gold:100000,skillCubes:4});
 seed.skill.legend_pyro_2=3;seed.skillCards.legend_pyro_2=[2,2,2,2,2];
 const hunter=Object.keys(G.gear).find(id=>G.setFamily(id)==='hunter'&&G.gear[id].slot==='weapon');
 assert(hunter);const id=G.grantGear(seed,hunter);assert(G.equip(seed,id));
 assert(G.load(JSON.stringify(seed)),'valid synthetic save');
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const wk=process.argv.includes('--webkit'),testOffline=!process.argv.includes('--ui-only');
 browser=wk?await webkit.launch({executablePath:process.env.WEBKIT_PATH||undefined}):await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 const ctx=await browser.newContext({...devices['iPhone 13'], locale:'ru-RU',serviceWorkers:testOffline?'allow':'block'});
 const errors=[];const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(15000);
 const loc=(a,parent=page)=>parent.locator('[data-act="'+a+'"]').first();
 const click=(a,parent)=>loc(a,parent).click();
 const skill='legend_pyro_2';
 await page.goto(url);await page.locator('[data-los-language]').selectOption('ru');
 await page.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),JSON.stringify(seed));
 if(testOffline)await page.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('Офлайн-кэш готов'),undefined,{timeout:100000}).catch(async e=>{throw new Error((await page.locator('#pwa-status').innerText())+' '+e.message);});
 await page.locator('[data-los-text="launch.enter"]').click();
 await page.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='R1.4 Copy QA');
 const dialog=page.locator('.inv-sheet:visible').last(), info=page.locator('.info-sheet:visible').last();
 const ruEN=(lang,a,b)=>lang==='ru'?a:b;
 const verify=(text,expected)=>{assert(!obsolete.test(text),text);for(const n of expected)assert(text.includes(n),'Missing '+n+' in '+text.slice(0,1250));};
 const fit=async(node,width)=>{
  const sizes=await node.evaluate(el=>{
   const area=el.getBoundingClientRect();
   return [document.documentElement.scrollWidth,el.scrollWidth-el.clientWidth,area.left,area.right];
  });
  assert(sizes[0]<=width+1&&sizes[1]<=1&&sizes[2]>=-1&&sizes[3]<=width+1,JSON.stringify({width,sizes}));
 };
 let tested=0;
 for(const width of [320,393,430]){
  await page.setViewportSize({width,height:844});
  for(const lang of ['ru','en']){
   await page.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
   await click('tab:skills');await click('era:growth:active');await click('infoOpen:skill/'+skill);
   await info.waitFor();await click('previewCard:5',info);
   const p5=await page.evaluate(skill=>({mp0:G.skillPreview(s,skill,s.skill[skill],0).mp,mp5:G.skillPreview(s,skill,s.skill[skill],5).mp}),skill);
   const copy=await info.innerText();
   verify(copy,['90%', '22%', '6', '10',ruEN(lang,'Связка +5','Link +5')]);
   const costRow=info.locator('.skill-effect-row').filter({hasText:ruEN(lang,'Расход MP','MP cost')});
   assert.deepEqual(await costRow.locator('b').allTextContents(),[String(p5.mp0),String(p5.mp5)],'actual computed card MP cost');
   assert.equal(await info.locator('.skill-card-ranks button').count(),5);
   await fit(info,width);
   await info.locator('.info-close').click();
   await click('era:growth:cards');
   await click('infoOpen:skill/'+skill);
   verify(await info.innerText(),['90%',ruEN(lang,'Карты навыка','Skill cards')]);
   await info.locator('.info-close').click();
   await click('tab:inventory');await click('invOpen:'+id,page.locator('.inv-equipped'));
   const item=await dialog.innerText();
   verify(item,['165% → 176%',ruEN(lang,'Кровавый охотник','Blood Hunter'),ruEN(lang,'+1,25%','+1.25%')]);
   await fit(dialog,width);
   if(process.env.LOS_COPY_SCREENSHOT&&width===393&&lang==='ru')await page.screenshot({path:process.env.LOS_COPY_SCREENSHOT,animations:'disabled'});
   await dialog.locator('.sheet-close').click();
   await click('tab:settings');await click('era:more:save');await click('infoOpen:help/save');
   await click('infoOpen:guide',info);await click('infoOpen:help/hero',info);
   verify(await info.innerText(),['35%', '38%', '75%']);
   await info.locator('.info-close').click();
   tested++;
  }
 }
 assert.deepEqual(errors,[]);
 if(!testOffline){console.log('PASS '+(wk?'WebKit':'Chromium')+': '+tested+' RU/EN width pairs, skills/cards/equipment/stats guide');return;}
 await page.close();serving=false;
 assert(await ctx.request.get(url+'__network_probe__',{maxRetries:0,timeout:5000}).then(()=>false,()=>true));
 assert(denied>0);
 const offline=await ctx.newPage();offline.on('pageerror',e=>errors.push(e.message));
 await offline.goto(url+'?copy-offline=1');await offline.locator('[data-los-text="launch.enter"]').click();
 await offline.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='R1.4 Copy QA');
 await offline.locator('[data-act="tab:skills"]').first().click();
 await offline.locator('[data-act="era:growth:active"]').first().click();
 await offline.locator('[data-act="infoOpen:skill/'+skill+'"]').first().click();
 verify(await offline.locator('.info-sheet').innerText(),['90%']);
 assert.deepEqual(errors,[]);
 console.log('PASS '+(wk?'WebKit':'Chromium')+': '+tested+' RU/EN width pairs, skills/cards/equipment/stats guide; cold offline reopening same save without origin');
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
