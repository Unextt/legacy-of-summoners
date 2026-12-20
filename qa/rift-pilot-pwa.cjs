'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const { chromium,webkit,devices }=require('playwright');
const {GAME,host,ready}=require('./rebirth/lab.cjs');
const {get}=require('./merge-pwa-fixture.cjs');
const oldHead=process.env.RIFT_PWA_OLD_HEAD||'be9b8e115c54a694bfff7ca4624dbd065ec33d1c';
const oldVersion=process.env.RIFT_PWA_OLD_VERSION||'V0.36.4';
const eng=process.argv[2]||'chromium';
const exe=process.env.QA_BROWSER_EXECUTABLE;
const N=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).length;
const version=fs.readFileSync('sw.js','utf8').match(/const VERSION = "([^"]+)";/)[1];
async function status(page,type='PWA_CACHE_STATUS'){
 return page.evaluate(async type=>{
  const reg=await navigator.serviceWorker.ready;
  return new Promise((ok,fail)=>{
   const ch=new MessageChannel(),timer=setTimeout(()=>fail(new Error(type)),180000);
   ch.port1.onmessage=e=>{clearTimeout(timer);ch.port1.close();ok(e.data)};
   reg.active.postMessage({type},[ch.port2]);
  });
 },type);
}
const saved=p=>p.evaluate(()=>[s.name,s.lv,s.gold,s.jp,s.cubes,s.weapon,s.hp,s.mp,JSON.stringify(s.rifts.stones)]);
(async()=>{
 const b=await {chromium,webkit}[eng].launch(exe?{executablePath:exe}:{});
 const l=await host(true,oldHead);
 const oldI18n=get(oldHead,'i18n.js');
 l.transform=(file,data)=>l.old&&file==='i18n.js'?oldI18n:data;
 try{
  const c=await b.newContext({...devices['iPhone 15'],viewport:{width:393,height:852},locale:'ru-RU'});
  await c.addInitScript(home=>{if(home)Object.defineProperty(navigator,'standalone',{value:true});const t=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:t(cb,ms,...a)},process.env.RIFT_PWA_IOS_HOME==='1');
  let p=await c.newPage();
  await p.goto(l.url);await ready(p);
  console.log('cached baseline');
  const old=await status(p);assert(old.complete);assert.equal(old.version,oldVersion);
  await p.goto(l.url+GAME);
  await p.locator('#create [name=name]').fill('Проба разломов');
  await p.locator('#create button.primary').tap();
  await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  await p.evaluate(()=>{s.gold=12345;s.jp=68;s.cubes=7;G.Rifts.claimStarter?.(s);if(!save())throw Error('save baseline')});
  const snapshot=await saved(p);
  console.log('old hero saved');
  l.old=false;
  await p.evaluate(async()=>{
    const r=await navigator.serviceWorker.ready;
    await r.update();
    if(r.waiting)return;
    await new Promise((ok,fail)=>{
      const timer=setTimeout(()=>{clearInterval(check);fail(Error('worker stage'))},160000);
      const check=setInterval(()=>{if(r.waiting){clearInterval(check);clearTimeout(timer);ok()}},100);
    });
  });
  console.log('candidate cached in waiting worker');
  assert.equal((await status(p)).cache,old.cache);
  await p.close();await new Promise(r=>setTimeout(r,1400));await l.cut();
  p=await c.newPage();await p.goto(l.url);await ready(p);
  console.log('cold offline start reached');
  const next=await status(p,'PWA_CACHE_VERIFY');
  assert(next.complete);assert.equal(next.version,version);assert.equal(next.count,N);assert.notEqual(next.cache,old.cache);
  await p.goto(l.url+GAME);await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  assert.deepEqual(await saved(p),snapshot);
  assert(await p.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
  await p.close();p=await c.newPage();await p.goto(l.url+GAME);
  await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  assert.deepEqual(await saved(p),snapshot);
  if(process.env.RIFT_PWA_IOS_HOME==='1')assert(await p.evaluate(()=>{
   const rect=nav.getBoundingClientRect();
   return getComputedStyle(nav).position==='relative'&&Math.abs(rect.bottom-innerHeight)<=1&&nav.children.length===6;
  }));
  console.log(JSON.stringify({engine:eng,originCut:true,old:old.version,version:next.version,count:next.count,oldProfileRetained:true}));
  await c.close();
 }finally{await b.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
