'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'webkit',executablePath=process.env.QA_BROWSER_EXECUTABLE;
const tap=(p,a)=>p.locator((a.startsWith('safeConfirm:')?'.safe-confirm-actions ':'')+'button[data-act="'+a+'"]').first().tap();
(async()=>{
 const l=await host(false),b=await {chromium,webkit}[engine].launch(executablePath?{executablePath}:{});
 try{
 for(const [w,lang,standalone] of [[393,'ru',true],[320,'ru',true],[430,'en',true],[393,'ru',false]]){
  const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:820},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9500);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(flag=>{
   const t=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:t(cb,ms,...a);
   Object.defineProperty(navigator,'standalone',{value:flag});
   localStorage.setItem('summoners-world-fx-v023','off');
  },standalone);
  await p.goto(l.url+GAME);
  const name=p.locator('#create input[name="name"]');
  await name.fill('Inventory QA');await name.press('Enter');
  const ids=await p.evaluate(()=>{
   s.lv=38;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
   const stock=Array.from({length:5},()=>G.grantGear(s,'robe'));
   G.setFavorite(s,stock[0],true);G.setFavorite(s,stock[1],true);
   if(!save())throw Error('fixture save');render();return stock;
  });
  await tap(p,'tab:inventory');await tap(p,'gearFilter:spare');await tap(p,'invBulk');await tap(p,'invMarkAll');
  const metrics=await p.evaluate(()=>{
   const root=homeScreenDock?app:document.scrollingElement;
   const box=app.querySelector('.inv-bulk-submit'),grid=app.querySelector('.inv-bag-grid'),pager=app.querySelector('.inv-pager');
   const max=root.scrollHeight-root.clientHeight,dock=nav.getBoundingClientRect();
   let peak=0, moved=true, gap=Infinity, previous=null;
   for(let pos=0;pos<=max+15;pos+=15){
    root.scrollTop=pos;
    const a=box.getBoundingClientRect(),g=grid.getBoundingClientRect(),pg=pager.getBoundingClientRect();
    peak=Math.max(peak,Math.min(a.bottom,g.bottom,dock.top)-Math.max(a.top,g.top,0));
    gap=Math.min(gap,a.top-pg.bottom);
    if(previous&&Math.abs((previous.top-a.top)-(root.scrollTop-previous.y))>1)moved=false;
    previous={top:a.top,y:root.scrollTop};
   }
   const end=box.getBoundingClientRect();
   return {peak,gap,moved,mode:getComputedStyle(box).position,reachable:end.bottom<=dock.top+1,visibleNav:Math.abs(dock.bottom-innerHeight)<=1,marked:invMarked.size,max};
  });
  console.log(JSON.stringify({engine,w,lang,standalone,metrics}));
  assert.equal(metrics.marked,3);assert(metrics.max>100);assert(metrics.visibleNav);
  if(standalone){
   assert(metrics.peak<=0,'bulk actions overlap inventory grid: '+JSON.stringify(metrics));
   assert(metrics.moved&&metrics.gap>=0&&metrics.reachable&&metrics.mode==='static',JSON.stringify(metrics));
  }else assert.equal(metrics.mode,'sticky','ordinary browser behavior unchanged');
  const snap=()=>p.evaluate(()=>[s.owned.slice(),s.gold,s.cubes,s.armorCubes,s.amber]);
  const before=await snap();
  await tap(p,'invSellMarked');
  await p.locator('[data-safe-confirm="inventory"] [role=alertdialog]').waitFor();
  await tap(p,'safeConfirm:cancel');
  assert.deepEqual(await snap(),before);
  await tap(p,'invSalvageMarked');
  await p.locator('[data-safe-confirm="inventory"] [role=alertdialog]').waitFor();
  await tap(p,'safeConfirm:accept');
  const after=await snap();
  assert(ids.slice(0,2).every(id=>after[0].includes(id))&&ids.slice(2).every(id=>!after[0].includes(id)));
  assert.equal(after[1],before[1]);assert(after.slice(2).some((n,i)=>n>before[i+2]));
  await p.reload();assert.deepEqual(await snap(),after);assert.deepEqual(errors,[]);
  await c.close();
 }
 }finally{await b.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
