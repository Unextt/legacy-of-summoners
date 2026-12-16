'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,profile,host,launch,context,ready}=require('./rebirth/lab.cjs');
const base='29848cf1e75bd03646440421f81c1712420a9e09';
const engine=process.argv[2]||'chromium',out='qa-output/dominion/'+engine;
fs.mkdirSync(out,{recursive:true});
const pause=()=>{localStorage.setItem('summoners-world-fx-v023','off');const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a)};
const status=(p,type='PWA_CACHE_STATUS',waiting=false)=>p.evaluate(async ({type,waiting})=>{const r=await navigator.serviceWorker.getRegistration(),w=waiting?r?.waiting:r?.active;if(!w)throw Error('Missing '+(waiting?'waiting':'active')+' worker');return new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error(type)),120000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};w.postMessage({type},[channel.port2]);})},{type,waiting});
(async()=>{
 const l=await host(true,base),b=await launch(engine);
 try{
  const c=await context(b,393,1);await c.addInitScript(pause);
  let p=await c.newPage();await p.goto(l.url);await ready(p);
  const old=await status(p);assert.equal(old.version,'V0.35 RC1');assert(old.complete);
  await p.goto(l.url+GAME);await p.fill('#create [name=name]','Тест Вечности');await p.locator('#create button.primary').tap();
  const before=await p.evaluate(hero=>{s=G.load(JSON.stringify(hero));s.clears.eternalTrial=1;s.auto=false;s.hp=G.maxHp(s);if(!save())throw Error('fixture save');render();return [s.name,s.lv,s.gold,s.weapon]},profile());
  l.old=false;
  // Do not pass an asynchronous predicate to waitForFunction here: the
  // returned Promise can be treated as truthy before its value is resolved.
  // Wait within one evaluation for the actual installed waiting worker.
  const stage=await p.evaluate(async()=>{
   const r=await navigator.serviceWorker.getRegistration();
   await r.update();
   const deadline=Date.now()+150000;
   while(Date.now()<deadline){
    const reg=await navigator.serviceWorker.getRegistration();
    if(reg?.waiting?.state==='installed')return {waiting:reg.waiting.state,active:reg.active?.state};
    await new Promise(resolve=>setTimeout(resolve,100));
   }
   const reg=await navigator.serviceWorker.getRegistration();
   throw Error('worker stage timeout '+JSON.stringify({waiting:reg?.waiting?.state,installing:reg?.installing?.state,active:reg?.active?.state,keys:await caches.keys()}));
  });
  assert.equal(stage.waiting,'installed');console.log('Installed waiting worker',stage);
  const staged=await status(p,'PWA_CACHE_VERIFY',true);
  assert(staged.complete);assert.equal(staged.version,'V0.36 RC1');
  assert.equal((await status(p)).cache,old.cache,'old controller must remain while old game is open');
  assert.equal(await p.evaluate(()=>caches.keys().then(keys=>keys.length)),2,'both verified caches must exist before activation');
  console.log('Verified waiting worker',staged.version,staged.count,staged.cache);
  // Let the browser finish the installed -> activated transition while the
  // origin remains available and without any old controlled clients.
  if(engine==='chromium')await p.goto('about:blank');
  await p.close();
  assert.equal(c.pages().length,0);
  await new Promise(r=>setTimeout(r,engine==='webkit'?1400:7000));
  await l.cut();
  // Chromium can serve the previous controller on the first offline navigation
  // if the old client is still retiring. Never keep that client open during
  // activation: close it, leave zero pages, and retry a genuine offline launch.
  let reopened=false,lastError;
  for(let attempt=1;attempt<=6;attempt++){
   await new Promise(r=>setTimeout(r,attempt===1?3000:5000));
   assert.equal(c.pages().length,0,'all old clients must be closed');
   p=await c.newPage();
   try{
    await p.goto(l.url,{timeout:15000});
    await p.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('кэш готов'),null,{timeout:12000});
    const v=await status(p);
    if(v.version!=='V0.36 RC1'||!v.complete)throw Error('previous or incomplete controller: '+JSON.stringify(v));
    reopened=true;break;
   }catch(e){
    lastError=e;
    let details;try{details=await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return {text:document.querySelector('#pwa-status')?.textContent,active:r?.active?.state,waiting:r?.waiting?.state,installing:r?.installing?.state,controlled:!!navigator.serviceWorker.controller}})}catch{}
    console.warn('offline reopen attempt',attempt,details,String(e));await p.close();
   }
  }
  if(!reopened)throw lastError;
  const next=await status(p,'PWA_CACHE_VERIFY');assert(next.complete);assert.equal(next.version,'V0.36 RC1');assert.notEqual(next.cache,old.cache);assert.equal(next.count,JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).length);
  await p.goto(l.url+GAME);await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  assert.deepEqual(await p.evaluate(()=>[s.name,s.lv,s.gold,s.weapon]),before);
  await p.evaluate(()=>{act('tab:hunt');act('world:dominion')});
  await p.locator('[data-act="domFight:land:0:1"]').tap();
  await p.waitForFunction(()=>!!s.fight?.dom);
  const f=await p.evaluate(()=>{if(!save())throw Error('mid battle save');return [s.fight.hp,s.fight.dom.name]});
  await p.reload();await p.waitForFunction(()=>typeof s!=='undefined'&&!!s?.fight?.dom);
  assert.deepEqual(await p.evaluate(()=>[s.fight.hp,s.fight.dom.name]),f);
  await p.evaluate(()=>{s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=50;G.tick(s,()=>.5,4);if(s.fight||G.Dominion.get(s).lands[0]!==1||!save())throw Error('victory');render()});
  await p.reload();await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  assert.equal(await p.evaluate(()=>G.Dominion.get(s).lands[0]),1);
  assert(await p.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
  await c.close();
  l.blocked=false;
  const widths=process.argv.includes('--offline-only')?[]:[320,393,430];
  for(const w of widths){
   const cc=await context(b,w,1);await cc.addInitScript(pause);await cc.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'))});
   const page=await cc.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto(l.url+GAME);await page.fill('#create [name=name]','Тест');await page.locator('#create button.primary').tap();
   await page.evaluate(hero=>{s=G.load(JSON.stringify(hero));s.clears.eternalTrial=1;s.dominion=G.Dominion.get(s);s.dominion.lands.fill(1);s.dominion.lords.fill(1);s.ancient=20;s.auto=false;if(!save())throw Error('save');render();act('tab:hunt');act('world:dominion')},profile());
   for(let i=0;i<4;i++){await page.locator('[data-act="domPage:'+i+'"]').tap();
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+w+'/'+i);
    if(w===393)await page.screenshot({path:out+'/page-'+i+'.png',animations:'disabled'});
   }
   assert.deepEqual(errors,[]);await cc.close();
  }
  console.log('PASS',engine,'upgrade, cold offline, mid-battle resume, victory persistence, mobile layouts '+widths.length*4);
 }finally{await b.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
