'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const base='e0ca28b8b841ef8884a08c55ece7fb869a819df1',engine=process.argv[2]||'webkit';
const type=require('playwright')[engine],out='qa-output/v024/'+engine;
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
let blocked=false,prior=false;
const server=http.createServer((req,res)=>{
 if(blocked)return req.socket.destroy();
 const url=new URL(req.url,'http://localhost'),file=url.pathname.slice(1)||'index.html';
 if(!path.resolve(file).startsWith(process.cwd()+path.sep)||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
 res.end(prior&&[GAME,'index.html','pwa.js'].includes(file)?get(base,file):fs.readFileSync(file));
});
const options={viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'};
async function ready(p,selector='.world-layer canvas'){
 await p.waitForFunction(sel=>Array.from(document.querySelectorAll(sel)).some(c=>c.hasAttribute('data-painted')&&c.width>1&&c.clientWidth>0),selector,{timeout:4500});
}
async function page(ctx,url){
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,400))});
 await p.goto(url);return p;
}
const errors=[];
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const b=await type.launch(engine==='webkit'&&process.env.WK?{executablePath:process.env.WK,env:{...process.env,LD_LIBRARY_PATH:process.env.WKLIB}}:{args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]});
 try{
  if(process.argv[3]==='screens')await screens(b,url);
  else if(process.argv[3]==="before")await capture(b,url,true);
  else if(process.argv[3]==='offline')await offline(b,url);
  else await test(b,url);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
async function offline(b,url){
 const ctx=await b.newContext({...options,serviceWorkers:'allow'});
 const p=await page(ctx,url+'/');
 await p.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('878/878'),null,{timeout:160000});
 assert(await p.evaluate(()=>!!navigator.serviceWorker.controller));
 await p.screenshot({path:out+'/launcher-ready.png'});
 await p.click('a[href="'+GAME+'"]');await p.waitForSelector('#create');
 await p.fill('#create [name=name]','Александр');await p.click('#create button.primary');
 await p.waitForSelector('.hunt-banner');
 assert(await p.evaluate(()=>{G.grantPet(s,'barkheart');return G.assignPet(s,'barkheart','active')&&save()}));
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).name);
 assert.equal(saved,'Александр');
 await p.close();blocked=true;server.closeAllConnections();
 try{
  const fresh=await page(ctx,url+'/');
  await fresh.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('878/878'));
  assert(await fresh.evaluate(async()=>{try{await fetch('/unlisted-probe');return false}catch{return true}}));
  await fresh.click('a[href="'+GAME+'"]');await fresh.waitForSelector('.hunt-banner');await ready(fresh);
  assert.equal(await fresh.evaluate(()=>s.name),saved);
  assert.equal(await fresh.evaluate(()=>s.activePet),'barkheart');
  await fresh.click('[data-act="tab:pets"]');
  await fresh.locator('.p24-portrait img').evaluate(async img=>{await img.decode();if(!img.src.endsWith('/barkheart_s1.webp'))throw Error(img.src)});
  const decoded=await fresh.evaluate(async()=>{
   const all=Object.keys(G.pets).filter(k=>G.petMeta[k].source),files=all.flatMap(k=>[R10eAssets.enemy(G.petMeta[k].source),...[1,2,3].flatMap(n=>[R10eAssets.pet(k,n),R10eAssets.petIcon(k,n)])]);
   for(let j=0;j<files.length;j+=8)await Promise.all(files.slice(j,j+8).map(async path=>{const x=new Image();x.src=path;await x.decode();if(!x.naturalWidth)throw Error(path)}));
   return files.length;
  });assert.equal(decoded,112);console.log('PET.24.2 all 112 new/replaced assets decoded cold offline PASS');
  await fresh.screenshot({path:out+'/offline-pet.png'});
  assert(await fresh.evaluate(()=>{s.lv=5;s.bosses=['guard'];s.gold=280;const count=s.cards.barkheart;return G.buy(s,'card:barkheart')&&s.gold===0&&s.cards.barkheart===count+1&&save()}));
  console.log('V0.24.2 merchant purchase with network blocked PASS');
  console.log('cold offline 878/878, launcher, blocked probe, saved hero and FX PASS');
 }finally{blocked=false;await ctx.close()}
}
async function seed(p,expanded=false){
 await p.evaluate(expanded=>{
  s=G.fresh('Александр','wild');s.lv=120;s.gold=87000;s.jp=450;s.echo.essence=50;s.mirror=3;
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  tab='pets';infoStack=[];message='';petSelected='griffin';
  const species=['griffin','seraph','ironboar','wolf','iceowl','wyrm','mistlynx','titan','fairy','cerberus','starbat','skel'];
  if(expanded)species.push(...Object.keys(G.pets).slice(12));
  species.forEach((k,i)=>{
   const id=G.grantPet(s,k),a=s.pets[id];
   a.lv=k==='dusk'?79:81-i*2;a.xp=660;a.stage=a.lv>=50?2:1;a.jp=9;a.training={power:2,skill:3,unity:1};a.plus=i%3;
   if(!i){a.plus=2;G.assignPet(s,id,'active');G.Echo.changeQuality(s,id,2)}
   else if(i<4)G.assignPet(s,id,'belt');
   else if(i===4)G.assignPet(s,id,'farm');
  });
  G.grantPet(s,'griffin');s.hp=G.maxHp(s);s.mp=G.maxMp(s);render();scrollTo(0,0);
 },expanded);
}
async function shot(p,n){
 await p.evaluate(async()=>{await Promise.all([...document.images].filter(x=>x.loading!=='lazy').map(x=>x.decode().catch(()=>{})))});
 await p.screenshot({path:out+'/'+n+'.png'});
}
async function capture(b,url,old){
 prior=old;
 const ctx=await b.newContext(options);await ctx.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
 const p=await page(ctx,url+'/'+GAME);await seed(p);
 console.log('height',await p.evaluate(()=>document.body.scrollHeight));
 await shot(p,old?'before':'after');
 if(old){await p.locator('#petDetail').evaluate(n=>n.scrollIntoView());await shot(p,'before-profile')}
 await ctx.close();prior=false;
}
async function screens(b,url){await capture(b,url,false)}
async function test(b,url){
 const ctx=await b.newContext(options);
 await ctx.addInitScript(()=>{window.setInterval=()=>0});
 const p=await page(ctx,url+'/'+GAME);p.setDefaultTimeout(8000);
 const click=a=>p.locator('[data-act="'+a+'"]:visible').first().click();
 await seed(p,true);
 const check=async mark=>{
  const issues=await p.evaluate(async()=>{
   await Promise.all([...document.querySelectorAll('.p24 img,.info-body img')].map(img=>img.decode()));
   const bad=[...document.querySelectorAll('.p24 button,.p24 select,.p24-profile,.p24 .panel,.info-body')].filter(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1));
   if(document.documentElement.scrollWidth>innerWidth)bad.push(document.body);
   if(failedArt.size)throw Error('Missing artwork '+[...failedArt]);
   return bad.map(e=>[e.className,e.textContent.slice(0,30),e.scrollWidth,e.clientWidth]);
  });
  assert(!issues.length,mark+JSON.stringify(issues));
 };
 const art=await p.evaluate(async()=>{
  const keys=Object.keys(G.pets);
  const files=new Set(keys.flatMap(k=>[R10eAssets.petBookCard(k),R10eAssets.petCard(k),...[1,2,3].flatMap(n=>[R10eAssets.pet(k,n),R10eAssets.petIcon(k,n)])]));
  for(let j=0;j<files.size;j+=12)await Promise.all([...files].slice(j,j+12).map(async path=>{const i=new Image();i.src=path;await i.decode();if(!i.naturalWidth)throw Error(path)}));
  return files.size;
 });console.log('decoded files',art);
 const visual=await p.evaluate(async()=>{
  const keys=Object.keys(G.pets).filter(k=>G.petMeta[k].source),imgs=[];
  const imageFrom=(html,selector='img')=>{const t=document.createElement('template');t.innerHTML=html;return t.content.querySelector(selector)?.getAttribute('src')};
  const expect=(got,want,label)=>{if(got!==want)throw Error(label+': '+got+' != '+want)};
  for(const k of keys){
   const e=G.enemies.find(e=>e.id===G.petMeta[k].source),ep=R10eAssets.enemy(e);
   expect(imageFrom(enemyArt(e,'portrait')),ep,k+' enemy');
   expect(imageFrom(worldMonsterView(e.id),'.world-catalog-profile img'),ep,k+' bestiary detail');
   expect(imageFrom(petBookArt(k)),R10eAssets.pet(k,1),k+' book');
   expect(imageFrom(petCardArt(k)),R10eAssets.pet(k,1),k+' card');
   const img=new Image();img.src=ep;await img.decode();
   if(img.naturalWidth!==320||img.naturalHeight!==320)throw Error(ep+' dimensions');
   for(const stage of [1,2,3]){
    for(const [path,size] of [[R10eAssets.pet(k,stage),320],[R10eAssets.petIcon(k,stage),128]]){
     const x=new Image();x.src=path;await x.decode();if(x.naturalWidth!==size||x.naturalHeight!==size)throw Error(path+' dimensions');
    }
   }
   imgs.push(ep);
  }
  const saved=s;
  try{
   for(const k of keys){
    const e=G.enemies.find(e=>e.id===G.petMeta[k].source);
    s=G.fresh('Art QA','wild');s.lv=150;s.gold=1000000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s.hp=G.maxHp(s);s.mp=G.maxMp(s);
    const id=G.grantPet(s,k);s.pets[id].lv=100;s.pets[id].stage=3;
    if(!G.assignPet(s,id,'active')||!G.start(s,e.id))throw Error('battle setup '+k);
    const html=compactCombat();
    expect(imageFrom(html,'[data-vfx="enemy"] img'),R10eAssets.enemy(e),k+' combat enemy');
    expect(imageFrom(html,'[data-vfx="pet"] img'),R10eAssets.petIcon(k,3),k+' combat pet E3');
   }
  }finally{s=saved;}
  return imgs.length;
 });assert.equal(visual,16);console.log('PET.24.2 decoded 96 new forms/icons and 16 E1 enemies; bestiary, cards and combat paths PASS');
 for(const width of [320,393,430]){
  await p.setViewportSize({width,height:width===320?690:width===393?852:932});
  await seed(p,true);await check(width+' profile');
  if(width===393)await shot(p,'collection');
  await p.selectOption('[data-p24=order]','rarity');
  assert.equal(await p.locator('.p24-mini').first().getAttribute('data-act'),'p24:pick:wyrm');
  await click('p24:pick:dusk');await check(width+' new');
  assert.equal(await p.evaluate(()=>petSelected),'dusk');
  const metrics=await p.evaluate(()=>[document.body.scrollHeight,Math.round(document.querySelector('.p24-sub').getBoundingClientRect().bottom),Math.round(document.querySelector('#nav').getBoundingClientRect().top)]);
  console.log(width,'doc / panel / nav',metrics);
  if(width>=393)assert(metrics[1]<=metrics[2]+1);
  await shot(p,'dusk-'+width);
  await click('p24:skill:instinct');assert((await p.locator('.p24-skill').textContent()).includes('Сумерки'));
  await click('p24:skill:power');await click('petTrain:dusk:power');
  assert.equal(await p.evaluate(()=>s.pets.dusk.training.power),3);
  await click('petmode');assert.equal(await p.evaluate(()=>s.petMode),'manual');
  await click('p24:pane:gear');await click('petGear:dusk:weapon');assert.equal(await p.evaluate(()=>s.pets.dusk.gear.weapon),1);
  await check(width+' gear');
  await click('p24:pane:growth');await check(width+' growth');
  await click('p24:pane:enchant');await check(width+' enchant');
  await click('p24:compare');await click('p24:pick:wyrm');await check(width+' compare');
  assert.equal(await p.evaluate(()=>petBookNormalize().picks.join()),'dusk,wyrm');
  if(width===393)await shot(p,'compare');
  await p.locator('.info-close').click();
  await click('petRole:dusk:belt');
  assert(await p.evaluate(()=>s.petBelt.includes('dusk')));
  await click('infoOpen:belt');await check(width+' belt');
  if(width===393)await shot(p,'belt');
  await p.locator('.info-close').click();
  await p.selectOption('[data-p24=filter]','belt');assert.equal(await p.locator('.p24-mini').count(),4);
  await click('p24:tame');await check(width+' tame');await click('p24:tame');
  await click('infoOpen:petbook');await check(width+' book');
  await p.locator('.info-close').click();
  await cardCompatibility(p,width);
  if(width===393)await captureUnifiedCards(p);
  await p.evaluate(()=>{tab='pets';infoStack=[];render()});
  await p.selectOption('[data-p24=filter]','all');await click('p24:page:1');
  assert.equal(await p.evaluate(()=>petPanel().page),1);
  await p.evaluate(()=>{petSelected='geode';petPanel().pane='skills';petPanel().skill='skill';render();scrollTo(0,0)});
  await check(width+' long name');if(width===393)await shot(p,'geode');
  await p.evaluate(()=>{s=G.fresh('Старт');render()});await check(width+' empty');
 }
 await ctx.close();
 console.log('collection, comparison, skills, gear, belt, book, empty state PASS');
 if(process.argv[3]!=='ui'){await liveRedraw(b,url);await capture(b,url,true);await capture(b,url,false);await offline(b,url)}
}

/* PET.24.1: actual game timer stays enabled. */
async function liveRedraw(b,url){
 const ctx=await b.newContext(options);
 await ctx.addInitScript(()=>localStorage.setItem('summoners-world-fx-v023','off'));
 const p=await page(ctx,url+'/'+GAME);
 try{
  await seed(p,true);
  const waitPaint=async()=>{const before=await p.evaluate(()=>lastPaint);await p.waitForFunction(t=>lastPaint>t,before,{timeout:10000});};
  const paths=await p.evaluate(()=>{
   const ids=Object.keys(G.pets),rows=[];
   for(const k of ids){const pet=s.pets[k];petSelected=k;
    const values=[];for(let stage=1;stage<=3;stage++){pet.stage=stage;render();const img=document.querySelector('.p24-portrait img');const expected=R10eAssets.pet(k,stage);if(!img||img.getAttribute('src')!==expected)throw Error(k+' stage '+stage);values.push(expected);}
    if(new Set(values).size!==3)throw Error(k+' nonunique stages');rows.push(...values);
   }return rows;
  });
  assert.equal(new Set(paths).size,84);
  await p.evaluate(()=>{petSelected='griffin';petBookNormalize().mode='owned';petBookNormalize().picks=['griffin','wyrm'];infoAction('infoOpen','petcompare');});
  const summary=p.locator('details[data-ui-detail="pet-compare-owned"] summary');
  const detail=p.locator('details[data-ui-detail="pet-compare-owned"]');
  await summary.click();assert(await detail.evaluate(n=>n.open));
  await p.evaluate(()=>{window.__p241Modal=document.querySelector('#info-overlay');message='Проверка уведомления';});
  await waitPaint();await waitPaint();
  assert(await detail.evaluate(n=>n.open));
  assert(await p.evaluate(()=>window.__p241Modal===document.querySelector('#info-overlay')));
  await p.evaluate(()=>{message='';});await waitPaint();
  assert(await detail.evaluate(n=>n.open));
  await summary.click();await waitPaint();assert(!(await detail.evaluate(n=>n.open)));
  await p.evaluate(()=>{s.auto=false;if(!G.start(s,'rat'))throw Error('start rat');s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=99;});
  await p.waitForFunction(()=>!s.fight,null,{timeout:10000});await waitPaint();
  assert(await p.evaluate(()=>infoStack.at(-1)==='petcompare'&&window.__p241Modal===document.querySelector('#info-overlay')));
  assert(!(await detail.evaluate(n=>n.open)));
  await p.locator('.info-close').click();await waitPaint();assert.equal(await p.locator('#info-overlay').count(),0);
  await p.evaluate(()=>{tab='settings';render();});
  const farm=p.locator('details[data-mastery-item="farm-sale-help"]');
  if(await farm.count()){await farm.locator('summary').click();await waitPaint();assert(await farm.evaluate(n=>n.open));await farm.locator('summary').click();await waitPaint();assert(!(await farm.evaluate(n=>n.open)));}
  await p.evaluate(()=>{tab='hunt';worldPage='rifts';s.lv=150;render();});
  for(const key of ['rift-progress','rift-help']){
   const d=p.locator('details[data-ui-detail="'+key+'"]');
   await d.locator('summary').click();await waitPaint();assert(await d.evaluate(n=>n.open));
   await d.locator('summary').click();await waitPaint();assert(!(await d.evaluate(n=>n.open)));
  }
  await p.evaluate(()=>{tab='pets';petSelected='dusk';render();});
  await p.locator('[data-act="p24:pane:growth"]').click();await waitPaint();assert(await p.locator('.ui3-evolution-track').count());
  await p.locator('[data-act="p24:pane:skills"]').click();await p.locator('[data-act="p24:skill:instinct"]').click();await waitPaint();assert((await p.locator('.p24-skill').textContent()).includes('Сумерки'));
  await p.locator('[data-act="p24:skill:instinct"]').click();await waitPaint();assert.equal(await p.locator('.p24-skill').count(),0);
  const checked=await p.evaluate(()=>{
   const keys=[['data-city-detail','arena-replay-log'],['data-echo-details','limits-x'],['data-echo-details','compare-x'],['data-echo-details','chest-x'],['data-echo-details','history'],['data-mastery-item','item-x'],['data-ui-detail','awakening-x'],['data-city-detail','quests-done'],['data-city-detail','reward-history'],['data-ui-detail','rift-mods-x'],['data-ui-detail','rift-forge-x'],['data-ui-detail','rift-progress'],['data-ui-detail','rift-help'],['data-ui-detail','rift-run-mods-x'],['data-ui-detail','pet-compare-owned'],['data-mastery-item','profession-passives'],['data-mastery-item','ui3-job-note'],['data-mastery-item','farm-sale-help']];
   const host=document.createElement('div'),html=(prefix,n)=>prefix+keys.map(([a,k],i)=>'<details '+a+'="'+k+'" '+(i%2?'open':'')+'><summary>Счётчик '+n+'</summary><p>Данные '+n+'</p></details>').join('');
   updateMarkup(host,html('',0));[...host.querySelectorAll('details')].forEach((d,i)=>d.open=i%2===0);
   updateMarkup(host,html('<p>Новая награда</p>',1));
   [...host.querySelectorAll('details')].forEach((d,i)=>{if(d.open!==(i%2===0))throw Error('lost '+keys[i]);});
   updateMarkup(host,html('',2));[...host.querySelectorAll('details')].forEach((d,i)=>{if(d.open!==(i%2===0))throw Error('lost again '+keys[i]);});
   return keys.length;
  });
  console.log('PET.24.1 LIVE timer, comparison, victory, toast, rifts, skill panes; '+checked+' accordion keys; 84 evolution portraits PASS');
 }finally{await ctx.close();}
}

/* PET.24.3: all 28 kinds share E1 art, rarity frames, neutral backdrop and dimensions. */
async function cardCompatibility(p,width){
 const result=await p.evaluate(async()=>{
  const keys=Object.keys(G.pets),rank=k=>petTierRank(k),expect=(ok,why)=>{if(!ok)throw Error(why)};
  const ordered=keys.slice().sort((a,b)=>rank(a)-rank(b)||G.pets[a].name.localeCompare(G.pets[b].name,'ru')||a.localeCompare(b));
  const readAll=(filter)=>{
   const q=petBookNormalize();q.filter=filter;q.page=0;const out=[];
   for(let i=0;i<petBookList().pages;i++){q.page=i;out.push(...petBookList().ids);}q.page=0;return out;
  };
  const saved=s;
  try{
   s=G.fresh('PET.24.3 QA','wild');s.lv=150;s.gold=1000000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
   for(const k of ordered.filter((_,i)=>i%2===0))G.grantPet(s,k);
   const owned=ordered.filter(k=>petBookCount(s,k)>0);
   expect(owned.length>0&&owned.length<28,'mixed owned fixture');
   for(const [filter,want] of [['all',ordered],['owned',owned],['missing',ordered.filter(k=>!owned.includes(k))]])expect(JSON.stringify(readAll(filter))===JSON.stringify(want),'sort/filter '+filter);
   const q=petBookNormalize();q.filter='all';q.page=0;tab='pets';infoStack=['petbook'];render();
   const dimensions=(root,selector)=>[...root.querySelectorAll(selector)].map(i=>[i.getBoundingClientRect().width,i.getBoundingClientRect().height].join('x'));
   const verify=async(root,selector,expectedCount)=>{
    const imgs=[...root.querySelectorAll(selector)];expect(imgs.length===expectedCount,'count '+selector+' '+imgs.length);
    await Promise.all(imgs.map(async img=>{
     const k=img.dataset.petSpecies;await img.decode();
     expect(img.getAttribute('src')===R10eAssets.pet(k,1),'E1 '+k);
     expect(+img.dataset.cardTier===rank(k)&&rank(k)>0,'rarity '+k);
     const style=getComputedStyle(img);expect(!style.backgroundImage.includes('assets/region')&&!style.backgroundImage.includes('assets/bg')&&style.backgroundImage.includes('pet-'+rank(k)+'.webp')&&style.backgroundImage.includes('radial-gradient'),'background '+k);
    }));
    expect(new Set(dimensions(root,selector)).size===1,'mixed sizes '+selector+' '+dimensions(root,selector));
   };
   const book=[];for(let i=0;i<petBookList().pages;i++){q.page=i;render();const n=petBookList().ids.length;await verify(document,'.petbook-open .pet-frame-art',n);book.push(...[...document.querySelectorAll('.petbook-open .pet-frame-art')].map(img=>img.dataset.petSpecies));}
   expect(JSON.stringify(book)===JSON.stringify(ordered),'rendered book order');
   infoStack=[];tab='shop';shopPage='shop';render();
   await verify(document,'.trade-row[data-act^="infoOpen:trade/buy:card:"] .pet-frame-art',15);
   const displayed=[...document.querySelectorAll('#pet-merchant-goods .pet-frame-art')].map(img=>img.dataset.petSpecies);
   expect(JSON.stringify(displayed)===JSON.stringify(ordered.filter(k=>G.petShopQuote(s,k).unlocked)),'merchant sorted availability');
   for(const k of keys){
    const quote=G.petShopQuote(s,k),offer=tradeOffer('buy:card:'+k),source=petBookSource(s,k);
    expect(source.shop===quote.price,'book price '+k);
    expect(offer.unavailable===!quote.unlocked,'merchant detail gate '+k);
   }
   const progress=s;
   s=G.fresh('New merchant','wild');render();
   expect(document.querySelectorAll('#pet-merchant-goods .pet-frame-art').length===7,'starting merchant count');
   expect(tradeOffer('buy:card:barkheart').unavailable,'locked merchant detail');
   s.lv=5;s.bosses=['guard'];render();
   expect(document.querySelectorAll('#pet-merchant-goods [data-pet-species="barkheart"]').length===1,'boss unlock visible');
   expect(tradeOffer('buy:card:barkheart').price===280,'price');
   expect(tradeOffer('buy:card:barkheart').unavailable,'insufficient gold not hidden');
   s=progress;render();
   for(const k of keys)s.cards[k]=k===keys[0]?1:3;
   shopPage='market';render();
   const market=[...document.querySelectorAll('#ui21MarketBuy .pet-frame-art')];expect(market.length>=12,'market coverage');await verify(document,'#ui21MarketBuy .pet-frame-art',market.length);
   // All species in each reusable card context, including warehouse, inventory and trade dialog.
   const host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;width:100%;visibility:hidden';document.body.append(host);
   try{
    for(const [cls,kind] of [['warehouse-head','tile'],['economy-listing','tile'],['petcard-bag-cell','portrait'],['petbook-compare-head','tile'],['world-tame','mini']]){
     host.innerHTML=keys.map(k=>'<div class="'+cls+'">'+(cls==='economy-listing'?'<h3>':'')+petCardArt(k,kind)+(cls==='economy-listing'?'</h3>':'')+'</div>').join('');
     await verify(host,'.pet-frame-art',28);
    }
    host.innerHTML=keys.map(k=>'<div class="trade-profile"><div class="info-art">'+itemArt('buy:card:'+k)+'</div></div>').join('');await verify(host,'.pet-frame-art',28);
   }finally{host.remove();}
   expect(document.documentElement.scrollWidth<=innerWidth,'shop overflow');
   return {book:book.length,market:market.length,owned:owned.length};
  }finally{s=saved;tab='pets';infoStack=[];render();}
 });
 console.log('PET.24.3',width,'px | 28 sorted book / 15 unlocked merchant, filters, '+result.market+' market cards, shared storage/bag/compare/tame/detail renderer PASS');
}

async function captureUnifiedCards(p){
 await p.evaluate(()=>{window.__p243Previous=s;s=G.fresh('PET.24.3 Visual','wild');tab='pets';infoStack=['petbook'];petBookNormalize().filter='all';render();});
 try{
  const pages=await p.evaluate(()=>petBookList().pages);
  for(let i=0;i<pages;i++){
   await p.evaluate(i=>{petBookNormalize().page=i;render();document.querySelector('.info-body').scrollTop=0;},i);
   await p.locator('.petbook-grid img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
   await p.locator('.petbook-grid').screenshot({path:out+'/pet243-book-'+(i+1)+'.png'});
  }
  await p.evaluate(()=>{infoStack=[];tab='shop';shopPage='shop';s.lv=150;s.gold=1000000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);render();});
  const cards=p.locator('.trade-row[data-act^="infoOpen:trade/buy:card:"]');
  await cards.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  for(const i of [0,3,6,9,12]){
   await cards.nth(i).evaluate(el=>el.scrollIntoView({block:'start'}));
   await shot(p,'pet243-shop-'+i);
  }
  await p.evaluate(()=>{const q=petBookNormalize();q.mode='species';q.picks=['wolf','barkheart'];tab='pets';infoStack=['petcompare'];render();});
  await p.locator('.petbook-compare-head img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())));
  await p.locator('.petbook-compare-head').screenshot({path:out+'/pet243-species-compare.png'});
  console.log('PET.24.3 visual evidence: all five book pages, five merchant scroll positions, old/new species comparison');
 }finally{await p.evaluate(()=>{s=window.__p243Previous;delete window.__p243Previous;tab='pets';infoStack=[];render();scrollTo(0,0);});}
}
