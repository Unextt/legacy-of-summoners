'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,host,launch,context,ready}=require('./rebirth/lab.cjs');
const BASE='14daa276fcc4e2289edae9f199d6aed1e82822ae',engine=process.argv[2]||'chromium',out='qa-output/theme-v035/'+engine;
fs.mkdirSync(out,{recursive:true});
const expected=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).length;
async function status(p,type='PWA_CACHE_STATUS'){
 return p.evaluate(async type=>{
  const r=await navigator.serviceWorker.ready;
  return new Promise((resolve,reject)=>{
   const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error(type)),120000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
   r.active.postMessage({type},[channel.port2]);
  });
 },type);
}
async function stage(p){
 return p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready;
  await reg.update();
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>{clearInterval(poll);reject(Error('worker stage timeout'))},150000);
   const poll=setInterval(()=>{
    if(reg.waiting){clearInterval(poll);clearTimeout(timer);resolve(true)}
   },100);
  });
 });
}
(async()=>{
 const l=await host(true,BASE),b=await launch(engine);
 try{
  const c=await context(b,393,1);
  await c.addInitScript(()=>{localStorage.setItem('summoners-world-fx-v023','off');const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);});
  let p=await c.newPage();await p.goto(l.url);await ready(p);
  const old=await status(p);assert(old.complete);assert.equal(old.version,'V0.34 RC1');
  await p.goto(l.url+GAME);
  await p.fill('#create [name=name]','Тест темы');
  await p.locator('#create button.primary').tap();
  await p.waitForSelector('.hunt-banner');
  const before=await p.evaluate(()=>{s.gold=12345;if(!save())throw Error('save baseline');return [s.name,s.lv,s.gold,s.weapon]});
  l.old=false;await stage(p);
  assert.equal((await status(p)).cache,old.cache);
  await p.close();await new Promise(r=>setTimeout(r,1400));await l.cut();
  p=await c.newPage();await p.goto(l.url);await ready(p);
  const next=await status(p,'PWA_CACHE_VERIFY');
  assert(next.complete);assert.equal(next.version,'V0.35 RC1');assert.equal(next.count,expected);assert.notEqual(next.cache,old.cache);
  await p.goto(l.url+GAME);
  await p.waitForFunction(()=>typeof gameThemeId!=='undefined'&&typeof s!=='undefined'&&!!s);
  assert.deepEqual(await p.evaluate(()=>[s.name,s.lv,s.gold,s.weapon]),before);
  assert.equal(await p.evaluate(()=>gameThemeId),'legacy');
  await p.evaluate(()=>{act('tab:settings');act('era:more:display')});
  await p.locator('#game-theme-select').selectOption('abyss');
  assert.equal(await p.evaluate(()=>localStorage.getItem('summoners-ui-theme-v035')),'abyss');
  await p.close();p=await c.newPage();await p.goto(l.url+GAME);
  await p.waitForFunction(()=>typeof gameThemeId!=='undefined'&&gameThemeId==='abyss'&&typeof s!=='undefined'&&!!s);
  assert.deepEqual(await p.evaluate(()=>[s.name,s.lv,s.gold,s.weapon]),before);
  assert(await p.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
  await p.evaluate(()=>{act('tab:settings');act('era:more:display')});
  assert.equal(await p.locator('#game-theme-select').inputValue(),'abyss');
  await p.screenshot({path:out+'/offline-abyss.png',animations:'disabled'});
  await p.locator('#game-theme-select').selectOption('legacy');
  await p.reload();assert.equal(await p.evaluate(()=>gameThemeId),'legacy');
  assert.deepEqual(await p.evaluate(()=>[s.name,s.lv,s.gold,s.weapon]),before);
  console.log('PASS',engine,'V0.34 to V0.35 RC1, verified cache',next.count,'cold offline boot, offline switch and reload, intact hero');
  fs.writeFileSync(out+'/offline.json',JSON.stringify({old,next,hero:before,success:true},null,2));
  await c.close();
 }finally{await b.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
