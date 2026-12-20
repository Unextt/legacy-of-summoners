'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'webkit',executablePath=process.env.QA_BROWSER_EXECUTABLE;
const tap=(p,a)=>p.locator('button[data-act="'+a+'"]').first().tap();
const geometry=p=>p.evaluate(()=>{
 const n=document.querySelector('#nav'),a=document.querySelector('#app'),b=n.getBoundingClientRect();
 const btn=n.querySelector('button').getBoundingClientRect();
 return {pos:getComputedStyle(n).position,bottom:b.bottom,top:b.top,appBottom:a.getBoundingClientRect().bottom,
  h:innerHeight,w:innerWidth,winY:window.scrollY,appY:a.scrollTop,width:document.documentElement.scrollWidth,
  hit:n.contains(document.elementFromPoint(btn.x+btn.width/2,btn.y+btn.height/2))};
});
async function check(p,standalone){
 const g=await geometry(p);
 assert.equal(g.pos,standalone?'relative':'fixed');
 assert(Math.abs(g.bottom-g.h)<=1,JSON.stringify(g));
 assert(g.hit,JSON.stringify(g));assert(g.width<=g.w+1);
 if(standalone){assert(Math.abs(g.appBottom-g.top)<=1,JSON.stringify(g));assert.equal(g.winY,0)}
 return g;
}
(async()=>{
 const l=await host(false),b=await {chromium,webkit}[engine].launch(executablePath?{executablePath}:{});
 try{
 for(const [w,lang,standalone] of [[320,'ru',true],[393,'ru',true],[430,'en',true],[393,'ru',false]]){
  const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:680},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(flag=>{
   const t=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:t(cb,ms,...a);
   Object.defineProperty(navigator,'standalone',{value:flag});
   localStorage.setItem('summoners-world-fx-v023','off');
  },standalone);
  await p.goto(l.url+GAME);
  assert(await p.locator('#nav').isHidden());
  const name=p.locator('#create input[name="name"]');
  await name.fill('Dock QA');await name.press('Enter');await p.locator('#nav button').first().waitFor();
  await check(p,standalone);
  await p.evaluate(()=>{G.Rifts.claimStarter(s);render()});
  await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');
  await p.locator('.rift-stone-select').waitFor();
  await p.evaluate(()=>{riftSelection=s.rifts.stones[0]?.id;render();gameScroller.scrollTo(0,25)});
  const g=await check(p,standalone),y=standalone?g.appY:g.winY;assert(y>0,JSON.stringify(g));
  await tap(p,'tab:inventory');await check(p,standalone);
  await tap(p,'tab:hunt');const back=await check(p,standalone);
  assert(Math.abs((standalone?back.appY:back.winY)-y)<=2,JSON.stringify({y,back}));
  // A shorter viewport must leave the dock clickable, including on return to the tab.
  await p.setViewportSize({width:w,height:580});await check(p,standalone);
  await p.evaluate(()=>{document.dispatchEvent(new Event('visibilitychange'));window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}))});
  await check(p,standalone);
  await p.setViewportSize({width:w,height:680});await check(p,standalone);
  await tap(p,'tab:settings');await check(p,standalone);
  await p.reload();assert.equal(await p.evaluate(()=>s?.name),'Dock QA');await check(p,standalone);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({engine,w,lang,standalone,rifts:true,scrollRestore:true,resize:true,resumeEvents:true,reload:true}));
  await c.close();
 }
 }finally{await b.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
