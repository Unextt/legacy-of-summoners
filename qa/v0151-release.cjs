'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const os = require('node:os');
const path = require('node:path');
const { chromium, webkit, devices } = require('playwright');
const { loadEngine, fixture, protectedState, T, GAME } = require('./merge-pwa-fixture.cjs');
const candidate = process.cwd();
const base = path.resolve(process.env.R14_BASE_PATH || '../summoners-v015-baseline');
const { hero, enemyNear } = require('./r14-core.cjs');
const C=loadEngine(fs.readFileSync(path.join(candidate,GAME)));
const A = loadEngine(fs.readFileSync(path.join(base,GAME)));
const clean = (()=>{const s=fixture(A,'summoner','beast','wild',0);if(C.BossCollection&&!A.BossCollection){s.bossCards=['guard','dragon'];s.bossCard='guard';}return JSON.stringify(A.load(JSON.stringify(s)));})();
const versions = Object.fromEntries([['base',base],['candidate',candidate]].map(([k,root])=>[k,fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const VERSION = "([^"]+)"/)[1]]));
const counts=Object.fromEntries([['base',base],['candidate',candidate]].map(([k,root])=>[k,JSON.parse(fs.readFileSync(path.join(root,'sw.js'),'utf8').match(/const ENTRIES = (\[[^\n]+\]);/)[1]).length]));
const isBossCollection=versions.candidate==='V0.17';
const isClarity=versions.candidate==='V0.19.3 RC1';
const isRaf=versions.candidate==='V0.19.2 RC1'||isClarity;
const isSmooth=versions.candidate==='V0.19.1 RC1'||isRaf;
const isBattleArt=versions.candidate==='V0.19 RC1'||isSmooth;
const isRifts=versions.candidate==='V0.18 RC1'||isBattleArt;
const isRaceIcons=versions.candidate==='V0.16.2';
const isHotfix=versions.candidate==='V0.16.1'||isRaceIcons;
const isCity=versions.candidate==='V0.16'||isHotfix||isBossCollection;
const out = path.resolve(process.env.QA_OUT || 'qa-output', isCity?'v016':'v0151-release');
const engine = process.argv[2] || 'webkit';
const phase = process.argv[3] || 'pwa';
const browserType = {chromium,webkit}[engine];
const types = {'.js':'application/javascript','.html':'text/html; charset=utf-8','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const OLD = 'legacy-summoners-v0131', KEY = 'legacy-summoners-v014';
let release='candidate',blocked=false,blockedCount=0;
const blockedRequests=[];
const server = http.createServer((request,response)=>{
  if(blocked){blockedCount++;blockedRequests.push({path:new URL(request.url,'http://127.0.0.1').pathname,method:request.method});request.socket.destroy();return;}
  const url = new URL(request.url,'http://127.0.0.1');
  const parts=url.pathname.split('/').filter(Boolean), root=parts[0]==='before'?(parts.shift(),base):release==='candidate'?candidate:base;
  try {
    const file=path.resolve(root,...parts.length?parts:['index.html']);
    if(!file.startsWith(root+path.sep))return response.writeHead(404).end();
    const bytes=fs.readFileSync(file);
    response.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');
    response.setHeader('cache-control','no-store');
    response.end(request.method==='HEAD'?undefined:bytes);
  }catch{response.writeHead(404).end();}
});
const options=({width=393,height=852}={})=>({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height},serviceWorkers:'allow'});
const report={engine,phase,rows:[]};
function record(name,detail){report.rows.push({name,status:'pass',detail});persist();console.log(JSON.stringify(report.rows.at(-1)));}
function persist(){fs.writeFileSync(path.join(out,`${engine}-${phase}.json`),JSON.stringify(report,null,2));}
const button=(page,act)=>page.locator(`button[data-act="${act}"]`).first();
const click=(page,act)=>button(page,act).click();
const installTimers=ctx=>ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
function observe(page,errors){page.on('pageerror',err=>errors.push(err.message));page.on('dialog',dialog=>dialog.accept());return page;}
const screen=(page,name,fullPage=false)=>page.screenshot({path:path.join(out,`${engine}-${name}.png`),fullPage, animations:'disabled'});
async function setup(page,which){
  return page.evaluate(({clean,which})=>{
    s=G.load(clean);if(!s)throw Error('fixture');s.potions=12;tab='hunt';
    if(which==='none')s.activePet=null;
    if(which==='pair'||which==='maximum'){
      const p=Object.keys(s.pets).find(k=>k!==s.activePet&&G.petRole(s,k)==='reserve');
      G.Echo.setSecond(s,p);
      if(which==='maximum'){
        G.Echo.changeQuality(s,s.activePet,3);G.Echo.changeQuality(s,p,3);
      }
    }
    if(!G.start(s,'eternalking'))throw Error('fixture battle');
    if(which==='maximum'){
      for(const [k,n] of Object.entries({weak:5,stun:3,ward:6,bleed:4,bond:8,r13Frost:3,r13Accuracy:4,r13Cast:4}))s.fight.effects[k]=n;
      s.fight.shield=120;s.fight.telegraph=1.5;s.fight.cd.bolt=2.75;s.mp=1;
    }
    render();return Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k)).length;
  },{clean,which});
}
function geometry(page){return page.evaluate(async()=>{
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
await frame();await frame();
let pending=[];
for(let attempt=0;attempt<4;attempt++){
  const images=[...document.querySelectorAll('.combat-panel img')];
  const sources=images.map(img=>img.currentSrc||img.src);
  const results=await Promise.allSettled(images.map(img=>img.decode()));
  pending=images.flatMap((img,i)=>results[i].status==='fulfilled'&&img.isConnected&&img.complete&&img.naturalWidth>0&&(img.currentSrc||img.src)===sources[i]?[]:[{src:sources[i],reason:String(results[i].reason||'image changed or incomplete'),current:img.currentSrc||img.src}]);
  const current=[...document.querySelectorAll('.combat-panel img')];
  if(!pending.length&&current.length===images.length&&current.every((img,i)=>img===images[i]))break;
  if(!pending.length)pending=[{reason:'DOM images changed'}];
  await new Promise(resolve=>setTimeout(resolve,100));
  await frame();
}
if(pending.length)throw Error('Live combat art decode failed: '+JSON.stringify(pending));
  const rect=look=>{const r=document.querySelector(look)?.getBoundingClientRect();return r&&{width:r.width,height:r.height,bottom:r.bottom,top:r.top};};
  const skills=[...document.querySelectorAll('.battle-skill')];
  return {screen:innerHeight,width:innerWidth,scrollWidth:document.documentElement.scrollWidth,floor:rect('nav')?.top||innerHeight,portrait:[rect('[data-vfx="hero"]'),rect('[data-vfx="enemy"]')],battle:rect('.combat-panel'),skills:skills.length,minHeight:Math.min(...skills.map(x=>x.getBoundingClientRect().height)),minWidth:Math.min(...skills.map(x=>x.getBoundingClientRect().width)),pets:document.querySelectorAll('.echo-battle-pet').length,effects:document.querySelectorAll('.battle-status-button').length,available:skills.filter(x=>!x.disabled).length};
});}
async function battle(browser,origin){
  const safeArea=async(page,width,height)=>{if(width===393&&height===725)await page.addStyleTag({content:'body:not(.art-entry) main{padding-top:65px} nav{padding-bottom:38px}'});};
  for(const [width,height] of [[320,568],[393,852],[393,725],[430,932]]){
    const ctx=await browser.newContext(options({width,height}));await installTimers(ctx);
    const errors=[],p=observe(await ctx.newPage(),errors);
    try{
      await p.goto(origin+'before/'+GAME);await safeArea(p,width,height);await setup(p,'one');const old=await geometry(p);
      if(width===393&&height===852)await screen(p,'00-before-battle',true);
      await p.goto(origin+GAME);await safeArea(p,width,height);
      for(const [i,name] of ['none','one','pair','maximum'].entries()){
        const skills=await setup(p,name),m=await geometry(p);
        assert.equal(m.width,width);assert.equal(m.scrollWidth,width);
        assert(m.battle.bottom<=m.floor,JSON.stringify(m));
        assert(m.minHeight>=43.9&&m.minWidth>=43.9,JSON.stringify(m));
        assert.equal(m.pets,Math.min(i,2));
        assert.equal(m.skills,skills+[0,1,2,4][i]);
        const polish=await p.evaluate(()=>{const q=s=>document.querySelector(s),bar=q('.battle-skill-bar'),nav=q('nav'),btn=q('.battle-skill'),img=btn?.querySelector('img,.skill-sprite,.art-tile');return {skillBottom:bar.getBoundingClientRect().bottom,navTop:nav.getBoundingClientRect().top,skillHeight:btn?.getBoundingClientRect().height,artWidth:img?.getBoundingClientRect().width,actionsBottom:q('.battle-actions').getBoundingClientRect().bottom};});
        assert(polish.skillBottom<=polish.navTop+1,JSON.stringify(polish));
        assert(polish.actionsBottom<=polish.skillBottom,JSON.stringify(polish));
        if(width>=393&&height>=725){assert(polish.skillHeight>=55);assert(polish.artWidth>=44);assert(m.portrait[0].width>=90);assert(polish.navTop-polish.skillBottom<=70,JSON.stringify(polish));}
        m.polish=polish;
        for(let j=0;j<2;j++){assert(m.portrait[j].width+.1>=old.portrait[j].width);assert(m.portrait[j].height+.1>=old.portrait[j].height);}
        if(name==='maximum'){assert(m.effects>=5);assert(m.available<m.skills);}
        if(width===393&&height===852)await screen(p,`0${i+1}-battle-${name}`);
        record('battle layout '+name,{width,height,baselineBottom:old.battle.bottom,...m});
      }
      await click(p,'echoBattleOptions');assert(await button(p,'infoOpen:autoskills').isVisible());
      await click(p,'echoBattleOptions');await click(p,'echoBattleLog');assert(await p.locator('.echo-battle-journal .log').isVisible());
      await setup(p,'pair');
      await p.evaluate(()=>{G.vfxObserve(s,true);G.tick(s,()=>.5,4);render();});
      assert(await p.locator('.echo-pet-2[data-vfx]').getAttribute('aria-label').then(x=>!/урон 0$/.test(x)));
      const budget=await p.evaluate(()=>{const results=[];for(let i=0;i<60;i++){const t=performance.now();s.fight.elapsed+=.25;render();results.push(performance.now()-t);}results.sort((a,b)=>a-b);return {medianMs:results[30],p95Ms:results[56],nodes:document.querySelectorAll('#app *').length};});
      assert.deepEqual(errors,[]);record('combat controls, pet damage and render samples',{width,height,...budget});
    }finally{await ctx.close();}
  }
}
async function windows(browser,origin){
  const ctx=await browser.newContext(options());await installTimers(ctx);
  const errors=[],p=observe(await ctx.newPage(),errors);
  try{
    await p.goto(origin+GAME);
    const art=JSON.parse(fs.readFileSync('qa/r14-art7-manifest.json','utf8'));
    const decoded=await p.evaluate(async rows=>Promise.all(rows.map(async r=>{const img=new Image();img.src=r.path;await img.decode();return img.naturalWidth===r.width&&img.naturalHeight===r.height;})),art);
    assert.equal(decoded.length,150);assert(decoded.every(Boolean));record('approved art decodes',{assets:decoded.length});
    await p.evaluate(({clean,T})=>{localStorage.setItem('legacy-summoners-v0131',clean);render();},{clean,T});
    await click(p,'migrateLegacy');await p.waitForFunction(()=>s?.name==='RC1 synthetic');
    assert.equal(await p.evaluate(()=>localStorage.getItem('legacy-summoners-v0131')),clean);
    await p.evaluate(()=>{
      const e=G.Echo, a=e.createItem(s,'relic',4,()=>.31),b=e.createItem(s,'relic',2,()=>.55);
      e.put(s,a,'hunt');e.put(s,b,'hunt');e.equip(s,'x1');e.put(s,e.createItem(s,'wing',5,()=>.52),'chest');e.equip(s,'x3');s.echo.chests.ancient=3;s.echo.essence=22;
      e.changeQuality(s,s.activePet,3);save();tab='inventory';inventoryPage='gear';render();
    });
    assert(await p.locator('.inv-equipped .echo-entry').isVisible());assert.equal(await p.locator('.inv-tabgrid').evaluate(e=>new Set([...e.children].map(c=>Math.round(c.getBoundingClientRect().top))).size),1);
    await screen(p,'05-inventory-slots',true);
    await click(p,'echoEquipped:x1');await click(p,'echoPick:x2');assert(await p.locator('.echo-compare').isVisible());await screen(p,'06-relic-comparison',true);
    await click(p,'echoMode:collection');await click(p,'echoFilter:wing');await screen(p,'07-wing-collection',true);
    await click(p,'echoMode:chests');
    // Quota failure keeps the chest and current profile.
    await p.evaluate(()=>{window.originalStorageWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k==='legacy-summoners-v014')throw Error('quota');return window.originalStorageWrite.call(this,k,v);};});
    await click(p,'echoOpen:ancient:1');await p.waitForFunction(()=>!echoBusy);assert.match(await p.locator('.toast').innerText(),/Ресурсы возвращены/);assert.equal(await p.evaluate(()=>s.echo.chests.ancient),3);
    await p.evaluate(()=>{Storage.prototype.setItem=window.originalStorageWrite;});
    await click(p,'echoOpen:ancient:3');await p.locator('.echo-reveal').waitFor();assert.equal(await p.evaluate(()=>s.echo.chests.ancient),0);assert(await p.locator('.echo-reveal-grid>div').count()===3);assert(await p.locator('.echo-reveal').evaluate(e=>e.getBoundingClientRect().top<innerHeight));await screen(p,'08-opening-chest',true);
    await p.reload();assert.equal(await p.evaluate(()=>s.echo.chests.ancient),0);assert(await p.evaluate(()=>Object.keys(s.echo.items).length===6&&s.echo.found.length>=4));
    await click(p,'tab:pets');assert.match(await p.locator('.echo-pet').first().innerText(),/Совершенный/);assert(await p.locator('.growth-pet-detail .echo-pet').isVisible());assert(await p.locator('.growth-pet-card .echo-quality-label').count()>0);await screen(p,'09-pet-quality',true);
    await p.locator('.echo-pet').first().screenshot({path:path.join(out,`${engine}-10-pet-talents.png`),animations:'disabled'});
    await p.evaluate(()=>{s.encounterMeta.pending={kind:'keeper',enemy:G.enemies.filter(e=>!e.boss&&!e.dungeonOnly).at(-1).id};tab='hunt';render();});
    assert(await button(p,'encounterAccept').isVisible());await screen(p,'11-rare-encounter',true);
    const farm=hero(C,90,['warrior','guardian'],'dawn','major'),target=enemyNear(C,90,'normal').id;
    await p.evaluate(({profile,target})=>{s=G.load(profile);s.echo.rng=1;s.farm.stopHp=10;s.farm.skills=['cleave'];s.potions=100;
      if(!G.startOfflineHunt(s,target).ok)throw Error('farm');G.checkpoint(s,Date.now()-7200000);
      let x=5;offlineReport=G.settleOffline(s,Date.now(),()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;});
      if(!offlineReport?.kills)throw Error('missing offline wins');render();
    },{profile:JSON.stringify(farm),target});
    assert(await p.locator('.offline-report-compact').isVisible());await screen(p,'12-offline-report',true);
    assert.deepEqual(errors,[]);record('inventory, chest durability, pet, encounter and report views',{width:393,lootScreens:8,legacyCopyExact:true,quotaRollback:true,chestNoReplay:true});
  }finally{await ctx.close();}
}
async function readPwa(page){return page.evaluate(async()=>{
 const install=await navigator.serviceWorker.getRegistration(),names=await caches.keys();
 return {waiting:install?.waiting?.state,controlled:navigator.serviceWorker.controller?.state,caches:await Promise.all(names.map(async name=>[name,(await (await caches.open(name)).keys()).length]))};
});}
async function until(page,expected){const end=Date.now()+90000;let got;while(Date.now()<end){got=await readPwa(page);if(expected(got))return got;await new Promise(r=>setTimeout(r,200));}throw Error(JSON.stringify(got));}
async function pwa(origin){
  const profile=fs.mkdtempSync(path.join(os.tmpdir(),'echoes-pwa-')),errors=[];
  let ctx;
  const workerDiagnostics=[];
  const workerUrl=new URL('sw.js',origin);
  const knownWorkerMessages=new Set(['/'+workerUrl.host+workerUrl.pathname+' due to access control checks.',workerUrl.href+' due to access control checks.']);
  const observePwa=page=>{
    page.on('pageerror',err=>{
      if((isBossCollection||isRifts)&&engine==='webkit'&&blocked&&knownWorkerMessages.has(err.message)){workerDiagnostics.push(err.message);return;}
      errors.push(err.message);
    });
    page.on('dialog',dialog=>dialog.accept());return page;
  };
  const launch=async()=>{ctx=await browserType.launchPersistentContext(profile,options());await installTimers(ctx);};
  const start=async v=>{const p=observePwa(await ctx.newPage());await p.goto(origin);await until(p,x=>x.controlled==='activated'&&!x.waiting&&x.caches.length===1&&x.caches[0][0].includes(versions[v]+'-')&&x.caches[0][1]===counts[v]);return p;};
  try{
    release='base';await launch();let p=await start('base');
    assert.equal(versions.base,isRifts?'V0.17.1':isBossCollection?'V0.16.2':isRaceIcons?'V0.16.1':isHotfix?'V0.16':isCity?'V0.15.1':'V0.15');assert.equal(versions.candidate,isClarity?'V0.19.3 RC1':isRaf?'V0.19.2 RC1':isSmooth?'V0.19.1 RC1':isBattleArt?'V0.19 RC1':isRifts?'V0.18 RC1':isBossCollection?'V0.17':isRaceIcons?'V0.16.2':isHotfix?'V0.16.1':isCity?'V0.16':'V0.15.1');assert.equal(counts.base,isRifts?761:isHotfix||isBossCollection?693:678);assert.equal(counts.candidate,isRaf?762:isRifts?761:isBossCollection?725:isCity?693:678);
    const sameSave=true,name=JSON.parse(clean).name;
    await p.evaluate(({old,key,bytes,sameSave})=>{localStorage.setItem(old,bytes);if(sameSave)localStorage.setItem(key,bytes);},{old:OLD,key:KEY,bytes:clean,sameSave});
    await p.getByRole('link',{name:'Войти в игру'}).click();await p.waitForFunction(name=>s?.name===name,name);
    const beforeUpgrade=sameSave?await p.evaluate(key=>localStorage.getItem(key),KEY):null;
    release='candidate';await p.evaluate(async()=>(await navigator.serviceWorker.getRegistration()).update());
    await until(p,x=>x.waiting==='installed'&&x.caches.length===2&&x.caches.some(([k,n])=>k.includes(versions.base+'-')&&n===counts.base)&&x.caches.some(([k,n])=>k.includes(versions.candidate+'-')&&n===counts.candidate));
    for(const client of ctx.pages())await client.close();
    if(engine==='webkit'&&(isCity||isRifts))await new Promise(resolve=>setTimeout(resolve,1500));
    await ctx.close();ctx=null;await launch();p=await start('candidate');
    await p.getByRole('link',{name:'Войти в игру'}).click();if(!sameSave)await click(p,'migrateLegacy');await p.waitForFunction(name=>s?.name===name,name);if(isCity){
      const afterUpgrade=await p.evaluate(()=>JSON.stringify(s));
      if(isHotfix)assert.equal(await p.evaluate(key=>localStorage.getItem(key),KEY),beforeUpgrade,'UI-only hotfix altered save');
      const a=protectedState(A.load(beforeUpgrade)),b=protectedState(C.load(afterUpgrade));
      for(const [key,value] of Object.entries(a))if(key!=='questState')assert.deepEqual(b[key],value,key);
      for(const [key,value] of Object.entries(a.questState))assert.deepEqual(b.questState[key],value,key);
      if(isBossCollection){assert.deepEqual(await p.evaluate(()=>({owned:s.bossCards,active:s.bossCard,rank:G.BossCollection.rank(s,'guard'),state:s.bossCollection})),{owned:['guard','dragon'],active:'guard',rank:1,state:{copies:{},misses:{}}});await p.evaluate(()=>{s.bossCollection.copies.guard=5;s.bossCollection.misses.guard=1;if(!save())throw Error('boss save');});}
      await p.evaluate(()=>{s.questState.q1={status:'active',progress:3};tab='hunt';worldPage='city';infoStack=['quest/q1'];render();});
      await click(p,'cityClaim:q1');await p.waitForFunction(()=>!cityPending&&s.questState.q1.status==='claimed');
      record('V9 preservation and durable city claim',{oldQuestStates:Object.keys(a.questState).length});
    }else if(isRifts){
      const before=A.load(beforeUpgrade),after=C.load(await p.evaluate(key=>localStorage.getItem(key),KEY));
      assert.deepEqual(protectedState(after),protectedState(before));
      assert.deepEqual(JSON.parse(JSON.stringify(after.rifts)),JSON.parse(JSON.stringify(C.Rifts.blank())));
      for(const k of ['echo','cityStory','bossCollection'])assert.equal(JSON.stringify(after[k]),JSON.stringify(before[k]),k);
      record('V0.17.1 save migrated with only Rift state added',{oldQuestStates:Object.keys(before.questState).length});
    }else if(sameSave)assert.equal(await p.evaluate(key=>localStorage.getItem(key),KEY),beforeUpgrade,'hotfix upgrade altered existing save');
    await p.evaluate(()=>{s.echo.chests.lost=1;G.Echo.open(s,'lost',1);if(!save())throw Error('save');});
    if(isRifts){
      await p.evaluate(()=>{
        s.rifts.highest=6;if(!G.Rifts.offer(s,'boss',150,true))throw Error('rift stone');
        if(!G.Rifts.enter(s,s.rifts.stones[0].id)||!G.Rifts.begin(s))throw Error('rift start');
        G.tick(s,Math.random,2);
        if(!save())throw Error('rift save');
      });
    }
    const bytes=await p.evaluate(key=>localStorage.getItem(key),KEY);
    for(const client of ctx.pages())await client.close();
    if(engine==='webkit'&&isRifts)await new Promise(resolve=>setTimeout(resolve,1500));
    await ctx.close();ctx=null;blocked=true;
    const offline=await new Promise(resolve=>{const req=http.get(origin+'network-probe',()=>resolve(false));req.on('error',()=>resolve(true));});assert(offline);
    await launch();p=await start('candidate');
    if(isBossCollection||isRifts){
      await p.waitForFunction(count=>document.getElementById('pwa-status')?.textContent?.includes('Офлайн-кэш готов: '+count+'/'+count+' файлов.'),counts.candidate);
      assert.equal(await p.evaluate(()=>navigator.serviceWorker.controller?.scriptURL),workerUrl.href);
      record('offline launcher confirms complete cache',{count:counts.candidate,worker:workerUrl.pathname});
    }
    await p.getByRole('link',{name:'Войти в игру'}).click();await p.waitForFunction(name=>s?.name===name,name);
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),OLD),clean);assert.equal(await p.evaluate(key=>localStorage.getItem(key),KEY),bytes);
    if(isBossCollection){assert.deepEqual(await p.evaluate(()=>({rank:G.BossCollection.rank(s,'guard'),miss:G.BossCollection.misses(s,'guard'),active:s.bossCard})),{rank:3,miss:1,active:'guard'});await click(p,'world:boss');await click(p,'infoOpen:bosscard/guard');assert(await p.locator('.boss-detail').isVisible());await p.locator('#info-overlay button.info-close[data-act="infoClose"]').click();await p.locator('#info-overlay').waitFor({state:'hidden'});record('offline boss card rank and modal navigation',{rank:3,miss:1,active:'guard'});}
    if(isRifts){
      assert(await p.locator('.rift-strip').isVisible());
      assert.equal(await p.evaluate(()=>s.fight.elapsed),2);
      record('active rift combat restored offline',{elapsed:2,stage:1});
    }
    const assets=isRifts?[
      ...Array.from({length:6},(_,i)=>'assets/collection-frames/item-'+(i+1)+'.webp'),
      ...new Set(Object.values(C.Rifts.themes).map(t=>'assets/battle-scene/backgrounds/world/region_'+t.zones[0]+'.webp')),
      ...Object.keys(C.bossCards).map(id=>'assets/boss-cards/'+id+'.webp')
    ]:isCity?fs.readdirSync('assets/city').map(name=>'assets/city/'+name):(()=>{
      const manifest=JSON.parse(fs.readFileSync('design/battle-backgrounds/background_manifest.json','utf8')),heroes=JSON.parse(fs.readFileSync('design/hero-art/hero_manifest.json','utf8'));
      return [...manifest.assets.map(x=>x.path),...heroes.heroes.flatMap(x=>[x.sprite.path,x.portrait.path])];
    })();
    if(isBossCollection)assets.push(...Object.keys(C.bossCards).map(id=>'assets/boss-cards/'+id+'.webp'));
    if(isRaf)assets.push('assets/r11art/menu-logo.webp','apple-touch-icon.png','icon-192.png','icon-512.png');
    assert.equal(assets.length,isRaf?53:isRifts?49:isBossCollection?47:isCity?15:70);
    const decoded=await p.evaluate(async paths=>await Promise.all(paths.map(async src=>{const im=new Image();im.src=src;await im.decode();return [src,im.naturalWidth,im.naturalHeight]})),assets);
    assert(decoded.every(x=>x[1]>0&&x[2]>0));
    if(isBossCollection){const cards=decoded.filter(x=>x[0].startsWith('assets/boss-cards/'));assert.equal(cards.length,32);assert(cards.every(x=>x[1]===256&&x[2]===384));}
    if(isCity){
      await click(p,'world:city');await p.locator('.city-hub').waitFor();
      assert.equal(await p.evaluate(()=>s.questState.q1.status),'claimed');
      assert(await p.locator('#city-viewed').isVisible());
    }
    record('all newly cached graphics decode offline',{count:decoded.length});
    if(workerDiagnostics.length){
      assert(blockedRequests.some(r=>r.path===workerUrl.pathname),'WebKit diagnostic without an actually blocked service worker request');
      record('expected WebKit offline worker network diagnostic',{messages:workerDiagnostics,blockedWorkerRequests:blockedRequests.filter(r=>r.path===workerUrl.pathname)});
    }
    assert.deepEqual(errors,[]);record('same-scope upgrade, process restart, and cold offline save',{versions,cache:counts.candidate,blockedCount,legacyByteExact:true,newByteExact:true});
  }finally{blocked=false;if(ctx)await ctx.close();fs.rmSync(profile,{recursive:true,force:true});}
}
(async()=>{
  fs.mkdirSync(out,{recursive:true});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const origin=`http://127.0.0.1:${server.address().port}/`;
  if(phase==='all'||phase==='ui'){
    const browser=await browserType.launch();try{await battle(browser,origin);await windows(browser,origin);}finally{await browser.close();}
  }
  if(phase==='windows'){const browser=await browserType.launch();try{await windows(browser,origin);}finally{await browser.close();}}
  if(phase==='all'||phase==='pwa')await pwa(origin);
})().catch(err=>{report.error=String(err.stack||err);persist();console.error(err);process.exitCode=1;}).finally(()=>server.close());
