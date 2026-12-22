'use strict';
// Run against a packaged build (QA_SITE), using the manifest start URL and the real offline launcher.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const engine=process.argv[2]||'webkit',repro=process.argv.includes('--reproduce'),site=path.resolve(process.env.QA_SITE||'.');
const type=require('playwright')[engine];let off=false;
const server=http.createServer((req,res)=>{if(off)return req.socket.destroy();const url=new URL(req.url,'http://127.0.0.1'),p=path.resolve(site,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!p.startsWith(site+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp'})[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>res.end()).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER}:{});let c;
try{
 const startURL=new URL(JSON.parse(fs.readFileSync(path.join(site,'manifest.webmanifest'))).start_url,'http://127.0.0.1:'+server.address().port+'/').href;
 c=await b.newContext({locale:'ru-RU',timezoneId:'Europe/Moscow',viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'allow'});const errors=[];
 c.on('page',pg=>{pg.on('pageerror',e=>errors.push(e.message));pg.setDefaultTimeout(7500);});
 await c.addInitScript(()=>{Object.defineProperty(navigator,'standalone',{value:true});const orig=setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:orig(cb,ms,...a);});
 let p=await c.newPage();await p.goto(startURL);
 await p.waitForFunction(()=>navigator.serviceWorker?.controller&&/кэш готов/i.test(document.querySelector('#pwa-status')?.textContent||''),null,{timeout:160000});
 const enter=async()=>{await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForFunction(()=>typeof G!=='undefined'&&typeof render==='function');};
 const cold=async()=>{await p.close();p=await c.newPage();await p.goto(startURL);await enter();};
 const route=()=>p.evaluate(()=>[tab,worldPage,document.body.dataset.ui21Section]);
 const field=async()=>{assert.deepEqual(await route(),['hunt','field','field']);assert.equal(await p.locator('[data-act="world:field"].selected').count(),1);assert.equal(await p.locator('.rift-result,.rift-hall-intro').count(),0)};
 const click=async a=>p.locator('button[data-act="'+a+'"]').first().tap();
 await enter();await p.locator('#create input[name=name]').fill('Маршрут');await p.locator('#create button.primary').tap();
 await field();await cold();await field();
 const unused=await p.evaluate(()=>JSON.stringify(s));
 const win=async()=>p.evaluate(()=>{const r=G.Rifts;s.lv=38;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  s.bosses=['guard'];s.zone=1;const x=s.rifts.stones[0]||r.offer(s,'hunt',30,true);if(!x||!r.enter(s,x.id,2))throw Error('fixture enter');
  for(let i=0;s.run&&i<14;i++){if(r.decision(s)){r.resolveDecision(s,false);continue;}if(['trial','altar','cache'].includes(r.current(s).kind)){r.choose(s,false);continue;}if(!s.fight&&!r.begin(s))throw Error('fixture begin');s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;G.tick(s,()=>.37,.25);}
  if(s.run||s.rifts.last?.status!=='Победа'||!save())throw Error('fixture win');render();});
 const snap=()=>p.evaluate(()=>JSON.stringify([s.name,s.zone,s.gold,s.jp,s.owned,s.rifts.last,s.rifts.wins,s.rifts.queue]));
 await click('world:rifts');await win();assert.equal(await p.locator('.rift-result').count(),1);const paid=await snap();await cold();
 if(repro){assert.deepEqual(await route(),['hunt','rifts','rifts']);await click('riftDismiss');await p.reload();assert.deepEqual(await route(),['hunt','rifts','rifts']);console.log(JSON.stringify({engine,baseline:'both unread and previously dismissed results redirected a cold start to Rifts'}));return;}
 await field();assert.equal(await snap(),paid);assert.equal(await p.locator('[data-act="world:rifts"].era-ready').count(),1);
 await click('world:rifts');assert.equal(await p.locator('.rift-result').count(),1);await click('riftDismiss');const dismissed=await snap();
 // Real cached cold route: reject every origin request, not just page navigation.
 off=true;server.closeAllConnections();await assert.rejects(fetch(new URL('__offline_probe__',startURL)));await cold();await field();assert.equal(await snap(),dismissed);assert.equal(await p.locator('[data-act="world:rifts"].era-ready').count(),0);
 await click('tab:inventory');await p.evaluate(()=>{const orig=Date.now;Date.now=()=>orig()+9000;try{document.dispatchEvent(new Event('visibilitychange'));}finally{Date.now=orig;}});
 assert.equal((await route())[0],'inventory','foreground resuming an idle session must not steal its current menu');await p.reload();await field();assert.equal(await snap(),dismissed);
 await click('world:rifts');assert.equal(await p.locator('.rift-result').count(),0);
 // Pausing a queue is orthogonal to the destination: do not reopen Rifts, debit a stone, or resume the queue.
 const queued=await p.evaluate(()=>{const r=G.Rifts,x=s.rifts.stones.find(z=>!z.stored&&!z.legend)||r.offer(s,'hunt',30,true);if(!x||!r.toggleQueue(s,x.id,1))throw Error('queue');
  r.pauseQueue(s);s.rifts.auto=true;s.rifts.offline=true;if(!save())throw Error('save queue');return [s.rifts.queue,s.rifts.queueTiers,s.rifts.stones,s.rifts.wins]});
 await cold();await field();assert.deepEqual(await p.evaluate(()=>[s.rifts.queue,s.rifts.queueTiers,s.rifts.stones,s.rifts.wins]),queued);assert(await p.evaluate(()=>s.rifts.queuePaused&&s.rifts.auto&&s.rifts.offline&&!s.run&&!s.fight));
 await p.evaluate(()=>{const r=G.Rifts;r.toggleQueue(s,s.rifts.queue[0]);s.rifts.auto=false;s.rifts.offline=false;if(!save())throw Error('queue cleanup')});
 // Active ordinary run with a real stone; cold open through the launcher between rooms, then inside a live battle.
 await p.evaluate(()=>{const r=G.Rifts,x=s.rifts.stones.find(x=>!x.stored&&!x.legend)||r.offer(s,'hunt',30,true);if(!r.enter(s,x.id,1)||!save())throw Error('active fixture');render();});
 await cold();assert.deepEqual(await route(),['hunt','rifts','combat']);assert(await p.evaluate(()=>G.Rifts.active(s)));
 await p.evaluate(()=>{if(!s.fight&&!G.Rifts.begin(s))throw Error('rift fight');if(!save())throw Error('save');render();});
 const live=await p.evaluate(()=>[s.run.stone.id,s.run.room,s.fight.id,s.fight.hp,s.rifts.wins]);await p.reload();assert.deepEqual(await route(),['hunt','rifts','combat']);assert.deepEqual(await p.evaluate(()=>[s.run.stone.id,s.run.room,s.fight.id,s.fight.hp,s.rifts.wins]),live);
 // No rift or pending result in these saves. A living ordinary opponent and dungeon still get their proper screen.
 await p.evaluate(raw=>{s=G.load(raw);s.hp=G.maxHp(s);if(!G.start(s,'rat')||!save())throw Error('ordinary fixture');render();},unused);await cold();assert.deepEqual(await route(),['hunt','field','combat']);assert.equal(await p.evaluate(()=>s.fight.id),'rat');
 await p.evaluate(raw=>{s=G.load(raw);s.lv=40;s.bosses=['guard'];s.hp=G.maxHp(s);if(!G.enterDungeon(s,'roots')||!save())throw Error('dungeon fixture');render();},unused);await cold();assert.deepEqual(await route(),['hunt','dungeon','combat']);assert.equal(await p.evaluate(()=>s.run.id),'roots');
 assert.deepEqual(errors,[]);console.log(JSON.stringify({engine,start:'manifest→launcher→game',fieldWithoutRift:true,unreadOnDemand:true,dismissedStaysClosed:true,zoneAndRewardsPreserved:true,offlineColdStart:true,warmViewPreserved:true,pausedQueuePreserved:true,activeRiftRoomAndFight:true,regularFightAndDungeon:true}));
}finally{if(c)await c.close();await b.close();server.close();server.closeAllConnections();}})().catch(e=>{console.error(e);process.exit(1)});
