'use strict';
// Touch the real in-game controls; advance scheduled engine time deterministically.
const assert=require('node:assert/strict');
const path=require('node:path');
const http=require('node:http');
const fs=require('node:fs/promises');
const {chromium,webkit,devices}=require('playwright');
const type=process.argv[2]||'chromium',dist=path.resolve(process.env.QA_RIFT_DIST||'dist');
const old=process.env.QA_RIFT_UNPATCHED==='1';
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  return res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});
const button=(p,a)=>p.locator('button[data-act="'+a+'"]').first();
const tap=(p,a)=>button(p,a).tap();
const control=p=>p.locator('[data-act^="riftQueueAfter:"]');
const snapshot=p=>p.evaluate(()=>({run:s.run,fight:s.fight,auto:s.rifts.auto,offline:s.rifts.offline,queue:s.rifts.queue,stages:s.rifts.queueTiers,stones:s.rifts.stones,cubes:s.cubes,wins:s.rifts.wins}));
const advance=p=>p.evaluate(()=>{G.tick(s,G.Rifts.random(s,()=>.83),.25);if(!save())throw Error('tick save failed');render();});
async function run(browser,url,lang,width){
 const c=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
 try{
  const p=await c.newPage(),errors=[];p.setDefaultTimeout(12000);
  p.on('pageerror',err=>errors.push(String(err)));
  await p.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
  await p.goto(url);
  await p.locator('[data-los-language]').selectOption(lang);
  await p.locator('[data-los-text="launch.enter"]').tap();
  await p.waitForURL(/\/summoners-v010c-demo\.html/);
  const name=p.locator('#create input[name="name"]');
  await name.fill('Queue QA');
  await name.press('Enter');
  await p.locator('.world-hunt').waitFor();
  await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');await tap(p,'riftStarter');
  const first=await p.evaluate(()=>s.rifts.stones[0].id);
  await tap(p,'riftPick:'+first);
  await tap(p,'riftTier:0');
  if(!old){
   const glance=p.locator('.rift-loot-glance');
   const echo=lang==='ru'?/добычи Эха/i:/Echo loot/i;
   assert.doesNotMatch(await glance.innerText(),echo,'tier I must not advertise echo');
   await tap(p,'riftTier:1');
   assert.match(await glance.innerText(),echo,'tier II advertises actual Echo eligibility');
   await tap(p,'riftTier:0');
  }
  await tap(p,'riftQueue:'+first+':0');
  // Guaranteed deterministic second inventory stone, then real stage picker/queue interaction.
  const second=await p.evaluate(()=>{
   const id=s.rifts.seq++;
   s.rifts.stones.push({id,seed:123456,tier:7,rarity:5,theme:'ice',stored:false});
   if(!save())throw Error('inventory fixture');render();return id;
  });
  await tap(p,'riftPick:'+second);
  await tap(p,'riftTier:0');
  await p.locator('.rift-route-details > summary').tap();
  assert.match(await p.locator('.rift-route-details').innerText(),lang==='ru'?/Камень действует как: Редкий/i:/stone counts as: Rare/i);
  await tap(p,'riftTier:7');
  assert(await button(p,'riftEnter:'+second+':7').isEnabled(),'level 1 may select VIII');
  await tap(p,'riftQueue:'+second+':7');
  assert.deepEqual(await p.evaluate(()=>s.rifts.queue),[first,second]);
  assert.equal(await control(p).count(),0);
  await tap(p,'riftQueueControl:resume');
  const start=await snapshot(p);
  assert.equal(start.run.stone.id,first);assert.equal(start.run.stone.tier,0);
  assert.equal(start.stages[second],7);assert.equal(start.auto,true);
  const label=lang==='ru'?'Пауза после разлома':'Pause queue after this rift';
  const cancel=lang==='ru'?'Отменить паузу очереди':'Cancel queue pause';
  if(old){assert.equal(await control(p).count(),0);}
  else{
   assert.equal(await control(p).innerText(),label);
   await tap(p,'riftQueueAfter:pause');assert.equal(await control(p).innerText(),cancel);
   assert.deepEqual(await snapshot(p),start);
   await tap(p,'riftQueueAfter:cancel');assert.deepEqual(await snapshot(p),start);
   assert.equal(await p.evaluate(()=>s.rifts.queuePaused),false);
  }
  await advance(p);
  await p.locator('.echo-combat').waitFor();
  assert.equal(await control(p).count(),0,'no new always-on battle control');
  await tap(p,'echoBattleOptions');
  assert(await p.locator('.echo-battle-menu').isVisible());
  if(old){
   assert.equal(await control(p).count(),0);
   assert(await button(p,'riftMode:auto').isVisible());
   console.log('REPRO .8',type,lang,'queued run and battle provide only autoplay controls');
   assert.deepEqual(errors,[]);
   return;
  }
  assert.equal(await control(p).innerText(),label);
  const battle=await snapshot(p);
  await tap(p,'riftQueueAfter:pause');
  assert.equal(await control(p).innerText(),cancel);
  assert.deepEqual(await snapshot(p),battle,'current fight/RNG, toggles, selected tier, bag and reward unchanged');
  assert(await p.locator('.echo-battle-menu').isVisible());
  const geom=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
  assert(geom[1]<=geom[0]+1,JSON.stringify(geom));
  await tap(p,'echoBattleOptions');
  assert.equal(await p.locator('.echo-battle-menu').count(),0,'normal battle resume remains available');
  await p.reload();
  await p.locator('.echo-combat').waitFor();
  assert.equal(await p.evaluate(()=>s.rifts.queuePaused),true,'pause persisted across cold page load');
  assert.deepEqual(await snapshot(p),battle);
  await tap(p,'echoBattleOptions');
  assert.equal(await control(p).innerText(),cancel);
  await tap(p,'echoBattleOptions');
  const fin=await p.evaluate(()=>{
   // Natural combat: no direct HP/stat/loot or victory mutations; only scheduled ticks.
   let t=0;
   while(s.run&&t<300){G.tick(s,G.Rifts.random(s,()=>.83),.25);t+=.25}
   for(let i=0;i<30;i++)G.tick(s,G.Rifts.random(s,()=>.83),.25);
   if(!save())throw Error('proof save');render();
   return {t,run:s.run,wins:s.rifts.wins,cubes:s.cubes,queue:s.rifts.queue,next:s.rifts.queueTiers,bank:s.rifts.last?.wager,hist:s.rewardMeta.history.filter(x=>x.rift).length};
  });
  assert.equal(fin.run,null);assert.equal(fin.wins,1);
  assert.equal(fin.cubes,battle.cubes+1);assert.equal(fin.bank,'banked');assert.equal(fin.hist,1);
  assert.deepEqual(fin.queue,[second]);assert.equal(fin.next[second],7);
  await p.locator('.rift-queue').waitFor();
  await p.reload();await p.locator('.rift-queue').waitFor();
  assert.equal(await p.evaluate(()=>s.rifts.queuePaused),true);
  assert.equal(await p.evaluate(()=>s.rifts.wins),1);
  await tap(p,'riftQueueControl:resume');
  const resumed=await snapshot(p);
  assert.equal(resumed.run.stone.id,second);assert.equal(resumed.run.stone.tier,7);
  assert.equal(resumed.queue.length,0);assert.equal(await control(p).count(),0);
  assert.equal(await p.evaluate(()=>s.rifts.queuePaused),false);
  // A named run can coexist with a previously queued ordinary stone. Must not show this CTA.
  await p.evaluate(()=>{
   if(!G.Rifts.lose(s,'Отступление'))throw Error('release fixture run');
   s.rifts.legendActs=['forest','ice','fire'];s.rifts.queuePaused=false;
   const pending={id:s.rifts.seq++,seed:540123,tier:0,rarity:0,theme:'forest',stored:false};
   s.rifts.stones.push(pending);
   if(!G.Rifts.toggleQueue(s,pending.id,0)||!save())throw Error('reset fixture queue');
   render();
  });
  await tap(p,'riftLegendPreview:echo');await tap(p,'riftLegendClaim:echo');
  const named=await p.evaluate(()=>s.rifts.stones.find(x=>x.legend==='echo').id);
  await tap(p,'riftPick:'+named);await tap(p,'riftTier:0');await tap(p,'riftEnter:'+named+':0');
  await tap(p,'riftNext');
  // Named run has the old auto settings in battle; with auto=true the new queue action remains absent.
  await tap(p,'echoBattleOptions');
  if(!await p.evaluate(()=>s.rifts.auto))await tap(p,'riftMode:auto');
  assert.equal(await p.evaluate(()=>s.run.stone.legend),'echo');
  assert.equal(await p.evaluate(()=>s.rifts.queue.length),1);
  assert.equal(await p.evaluate(()=>s.rifts.auto),true);
  assert.equal(await control(p).count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS',type,width,lang,'Map → stage and queue → settings pause/cancel → reload → natural clear ('+fin.t+'s), one bank → resume VIII; hidden in named');
 }finally{await c.close();}
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const binary=type==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH;
 const browser=await ({chromium,webkit}[type]).launch({...(binary?{executablePath:binary}:{}),...(type==='chromium'?{args:['--no-sandbox','--mute-audio']}:{})});
 try{
  await run(browser,url,'ru',393);
  if(!old)await run(browser,url,'en',320);
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
