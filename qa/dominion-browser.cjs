'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,profile,host,launch,context,ready}=require('./rebirth/lab.cjs');
const base='29848cf1e75bd03646440421f81c1712420a9e09';
const engine=process.argv[2]||'chromium',out='qa-output/dominion/'+engine;
fs.mkdirSync(out,{recursive:true});
const pause=()=>{localStorage.setItem('summoners-world-fx-v023','off');const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a)};
const status=(p,type='PWA_CACHE_STATUS')=>p.evaluate(async type=>{const r=await navigator.serviceWorker.ready;return new Promise((resolve,reject)=>{const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error(type)),120000);channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};r.active.postMessage({type},[channel.port2]);})},type);
(async()=>{
 const l=await host(true,base),b=await launch(engine);
 try{
  const c=await context(b,393,1);await c.addInitScript(pause);
  let p=await c.newPage();await p.goto(l.url);await ready(p);
  const old=await status(p);assert.equal(old.version,'V0.35 RC1');assert(old.complete);
  await p.goto(l.url+GAME);await p.fill('#create [name=name]','Тест Вечности');await p.locator('#create button.primary').tap();
  const before=await p.evaluate(hero=>{s=G.load(JSON.stringify(hero));s.clears.eternalTrial=1;s.auto=false;s.hp=G.maxHp(s);if(!save())throw Error('fixture save');render();return [s.name,s.lv,s.gold,s.weapon]},profile());
  l.old=false;await p.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
  await p.waitForFunction(async()=>!!(await navigator.serviceWorker.getRegistration())?.waiting,null,{timeout:150000});
  await p.close();await new Promise(r=>setTimeout(r,1400));await l.cut();
  p=await c.newPage();await p.goto(l.url);await ready(p);
  const next=await status(p,'PWA_CACHE_VERIFY');assert(next.complete);assert.equal(next.version,'V0.36 DEV');assert.notEqual(next.cache,old.cache);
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
  for(const w of [320,393,430]){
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
  console.log('PASS',engine,'upgrade, cold offline, mid-battle resume, victory persistence, 12 mobile layouts');
 }finally{await b.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
