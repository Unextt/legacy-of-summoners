'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const manifest=JSON.parse(fs.readFileSync('design/hero-art/hero_manifest.json','utf8'));const ids=manifest.heroes.map(x=>x.id);assert.equal(ids.length,19);assert.equal(new Set(ids).size,19);
const backgrounds=JSON.parse(fs.readFileSync('design/battle-backgrounds/background_manifest.json','utf8')).assets;
assert.equal(backgrounds.length,32);assert.equal(new Set(backgrounds.map(x=>x.path)).size,32);
const cacheSource=fs.readFileSync('sw.js','utf8'),entries=JSON.parse(cacheSource.match(/const ENTRIES = (\[[^\n]+\]);/)[1]);
const cacheSuffix=cacheSource.match(/const CACHE = PREFIX\+VERSION\+'-([0-9a-f]{16})';/)[1];
assert.equal(entries.length,678);for(const asset of backgrounds)assert(entries.some(x=>x.path===asset.path&&x.sha256===asset.sha256&&x.bytes===asset.bytes));
const {chromium,webkit,devices}=require('playwright');
const BASE='ee289c54dbf5ab1a749141e6621c6106ea8529cc',html=fs.readFileSync(GAME,'utf8'),before=execFileSync('git',['show',BASE+':'+GAME],{encoding:'utf8',maxBuffer:10*1024*1024});
const core=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
assert.equal(core(html),core(before));
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const G=loadEngine(html),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine],out=path.join('qa-output','battle-scene-4',engine);
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
let blocked=false,requests=0;
const server=http.createServer((req,res)=>{if(blocked){requests++;req.socket.destroy();return;}try{
 const u=new URL(req.url,'http://127.0.0.1'),f=path.resolve('.',u.pathname==='/'?'index.html':'.'+u.pathname);
 if(!f.startsWith(process.cwd()+path.sep))return res.writeHead(403).end();
 res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(fs.readFileSync(f));
}catch{res.writeHead(404).end();}});
const opt=(width,height)=>({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height},serviceWorkers:'allow'});
const rows=[],phase=process.argv[3]||'all';
async function imageReady(p,selector){await p.waitForFunction(sel=>{const a=[...document.querySelectorAll(sel)];return a.length>0&&a.every(im=>im.complete&&im.naturalWidth>0&&im.getAttribute('src').startsWith('assets/'));},selector);return p.locator(selector).evaluateAll(xs=>xs.map(x=>({src:x.getAttribute('src'),width:x.naturalWidth,height:x.naturalHeight})));}
async function setupBackground(p,asset,boss=false){
 const world=asset.path.includes('/world/'),key=path.basename(asset.path,'.webp');
 await p.evaluate(({world,key,boss})=>{
  s=G.fresh('QA Фон','dawn');s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);tab='hunt';
  if(world){const zone=Number(key.slice(7));const e=G.enemies.find(e=>e.zone===zone&&!e.dungeonOnly&&!!e.boss===boss);if(!e||!G.start(s,e.id))throw Error('world '+key);}
  else{const d=G.dungeons[key];if(!d)throw Error('missing dungeon '+key);s.zone=G.enemies.find(e=>e.id===d.rooms[0]).zone;s.run={id:key,room:0};if(!G.nextRoom(s))throw Error('dungeon '+key);}
  s.fight.heroNext=50;s.fight.enemyNext=50;render();
 },{world,key,boss});
}
async function setup(p,id,race='dawn',target='cryptguard'){
 return p.evaluate(({id,race,target})=>{s=G.fresh('QA Герой',race);s.lv=150;s.jlv=10;if(id!=='seeker'){const path=Object.keys(G.paths).find(k=>k===id||G.paths[k].specs.includes(id));if(!G.changePath(s,path))throw Error('changePath '+id);if(id!==path){s.jlv=40;if(!G.specialize(s,id))throw Error('specialize '+id);}}s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);tab='hunt';if(target==='cryptguard'){s.zone=1;s.run={id:'crypt',room:0};if(!G.nextRoom(s))throw Error('dungeon');}else if(!G.start(s,target))throw Error('battle');s.fight.heroNext=50;s.fight.enemyNext=50;render();return heroVisualKey();},{id,race,target});
}
(async()=>{let browser,ctx;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 if(phase!=='pwa'){
 browser=await type.launch();
 for(const [width,height] of [[320,568],[393,852],[393,725],[430,932]]){
  ctx=await browser.newContext(opt(width,height));await ctx.addInitScript(()=>{window.setInterval=()=>0;});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/'+GAME);
  for(const id of ['guardian']){
   for(const race of ['dawn']){
    assert.equal(await setup(p,id,race),id);
    const images=await imageReady(p,'.scene-pilot .scene-backdrop img,.scene-pilot .battle-portrait img');
    assert(images.some(x=>x.src==='assets/battle-scene/backgrounds/dungeon/crypt.webp'));assert(images.some(x=>x.src==='assets/battle-scene/heroes/'+id+'.webp'));assert(images.some(x=>x.src==='assets/enemy/cryptguard.png'));
    const geometry=await p.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom};};return {scene:rect('.scene-backdrop'),hero:rect('[data-vfx="hero"]'),enemy:rect('[data-vfx="enemy"]'),actions:rect('.battle-actions'),skills:rect('.battle-skill-bar'),nav:rect('nav'),overflow:document.documentElement.scrollWidth-innerWidth,buttons:[...document.querySelectorAll('.battle-skill,.battle-actions button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height}))};});
    assert(geometry.overflow<=1,JSON.stringify(geometry));assert(geometry.scene.h>=100);assert(geometry.hero.h>=geometry.scene.h-10);assert(geometry.enemy.h>=geometry.scene.h-10);
    assert(geometry.skills.bottom<=geometry.actions.y+1,'skill/action order');assert(geometry.buttons.every(b=>b.w>=43&&b.h>=43),JSON.stringify(geometry.buttons));
    if(width===393&&height===852)assert(geometry.actions.bottom<=geometry.nav.y+1,JSON.stringify(geometry));
    if(width===393&&height===852&&race==='dawn'&&['seeker','guardian','chaos','dragonmaster','ranger'].includes(id))await p.screenshot({path:path.join(out,'battle-'+id+'.png'),animations:'disabled',fullPage:true});
    await p.evaluate(()=>{tab='inventory';render()});const portrait=await imageReady(p,'.hero-mark img');assert(portrait.some(x=>x.src==='assets/battle-scene/portraits/'+id+'.webp'));
    rows.push({width,height,id,race,geometry,portrait:'PASS'});
   }
  }
  // A fresh fight for every actual location on the target iPhone viewport.
  const selected=width===393&&height===852?backgrounds:backgrounds.filter(a=>['BG-W00','BG-W05','BG-W13','BG-D02','BG-D18'].includes(a.id));
  for(const a of selected){
   await setupBackground(p,a);
   const img=await imageReady(p,'.scene-pilot .scene-backdrop img');
   assert.equal(img[0].src,a.path);assert.equal(img[0].width,a.width);assert.equal(img[0].height,a.height);
   const geo=await p.evaluate(()=>({overflow:document.documentElement.scrollWidth-innerWidth,scene:document.querySelector('.scene-backdrop').getBoundingClientRect().height}));
   assert(geo.overflow<=1&&geo.scene>=100,JSON.stringify(geo));
   if(width===393&&height===852&&['BG-W00','BG-W05','BG-W13','BG-D02','BG-D18'].includes(a.id))await p.screenshot({path:path.join(out,a.id+'.png'),animations:'disabled',fullPage:true});
   rows.push({width,height,location:a.id,src:img[0].src,geometry:geo});
  }
  if(width===393&&height===852){
   const forest=backgrounds.find(a=>a.id==='BG-W00');await setupBackground(p,forest,true);
   assert.equal((await imageReady(p,'.scene-pilot .scene-backdrop img'))[0].src,forest.path);
  }
  await setup(p,'guardian');
  await p.locator('button[data-act="echoBattleOptions"]').click();assert(await p.locator('.echo-pause').isVisible());assert(await p.locator('button[data-act="potion"]').isDisabled());await p.locator('button[data-act="echoBattleOptions"]').click();assert.equal(await p.locator('.echo-pause').count(),0);
  assert.deepEqual(errors,[]);await ctx.close();ctx=null;
 }
 console.log(JSON.stringify({status:'UI PASS',engine,cases:rows.length}));
 fs.writeFileSync(path.join(out,'ui-report.json'),JSON.stringify({status:'UI PASS',base:BASE,engine,rows},null,2));
 await browser.close();browser=null;
 }
 if(phase==='ui')return;
 // Install actual worker and check cached pilot with a blocked origin; no changes to save schema.
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'battle-scene-'));
 const launch=async()=>{ctx=await type.launchPersistentContext(profile,opt(393,852));await ctx.addInitScript(()=>{window.setInterval=()=>0;});};
 await launch();const p=await ctx.newPage();
 await p.goto(origin+'/');
 const readCache=page=>page.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();return {controlled:navigator.serviceWorker.controller?.state,waiting:reg?.waiting?.state,installing:reg?.installing?.state,caches:await Promise.all(names.map(async name=>[name,(await (await caches.open(name)).keys()).length]))};});
 const ready=async page=>{let got;const deadline=Date.now()+90000;while(Date.now()<deadline){got=await readCache(page);if(got.controlled==='activated'&&!got.waiting&&!got.installing&&got.caches.length===1&&got.caches[0][0].endsWith(cacheSuffix)&&got.caches[0][1]===678)return got;await new Promise(r=>setTimeout(r,200));}throw Error('offline cache not ready '+JSON.stringify(got));};
 await ready(p);
 const cache=await p.evaluate(async()=>{const name=(await caches.keys())[0],c=await caches.open(name),keys=await c.keys();return {name,entries:keys.length,pilot:!!await c.match(new URL('assets/battle-scene/heroes/warrior.webp',location.href))};});
 assert.equal(cache.entries,678);assert(cache.pilot);
 const saved=JSON.stringify(G.fresh('Scene Offline','dawn'));
 await p.evaluate(bytes=>localStorage.setItem('legacy-summoners-v014',bytes),saved);
 await ctx.close();ctx=null;
 blocked=true;const net=await new Promise(r=>http.get(origin+'/network-probe',()=>r(false)).on('error',()=>r(true)));assert(net);
 await launch();const offline=await ctx.newPage();await offline.goto(origin+'/');await ready(offline);await offline.getByRole('link',{name:'Войти в игру'}).click();await offline.waitForFunction(()=>s?.name==='Scene Offline');assert.equal(await offline.evaluate(()=>JSON.parse(localStorage.getItem('legacy-summoners-v014')).name),'Scene Offline');
 const assets=backgrounds.map(x=>x.path);const decoded=await offline.evaluate(async paths=>await Promise.all(paths.map(async src=>{const im=new Image();im.src=src;await im.decode();return [src,im.naturalWidth,im.naturalHeight];})),assets);assert.equal(decoded.length,32);assert(decoded.every(x=>x[1]>0&&x[2]>0));await setup(offline,'dragonmaster');await imageReady(offline,'.scene-pilot .scene-backdrop img,.scene-pilot .battle-portrait img');assert(requests>0);console.log('PASS cold offline decode all 32 new backgrounds');
 await ctx.close();ctx=null;fs.rmSync(profile,{recursive:true,force:true});
 console.log(JSON.stringify({status:'PASS',engine,cache,rows,blockedRequests:requests}));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'PASS',base:BASE,engine,cache,rows,blockedRequests:requests},null,2));
}finally{blocked=false;if(ctx)await ctx.close();if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
