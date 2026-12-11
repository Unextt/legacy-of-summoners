'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const {hero}=require('./r14-core.cjs');
const {chromium,webkit,devices}=require('playwright');
const BASE='73b5b129ef7e21994cd7cae579c81051c7a18c7e',html=fs.readFileSync(GAME,'utf8'),before=execFileSync('git',['show',BASE+':'+GAME],{encoding:'utf8',maxBuffer:10*1024*1024});
const core=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
assert.equal(core(html),core(before));
for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
const G=loadEngine(html),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine],out=path.join('qa-output','battle-scene-1',engine);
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
async function setup(p,profession,target){
 const state=hero(G,target==='eternalking'?150:72,profession,'dawn','major');
 await p.evaluate(({profile,target})=>{s=G.load(profile);tab='hunt';const e=G.enemies.find(e=>e.id===target);let ok;if(e.dungeonOnly){const [id,d]=Object.entries(G.dungeons).find(([,x])=>x.rooms.includes(target));s.zone=d.zone;s.run={id,room:d.rooms.indexOf(target)};ok=G.nextRoom(s);}else ok=G.start(s,target);if(!ok)throw Error('fixture battle '+target);s.fight.heroNext=50;s.fight.enemyNext=50;render();},{profile:JSON.stringify(state),target});
}
const warrior=['warrior','guardian'],summoner=['summoner','beast'];
(async()=>{let browser,ctx;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 if(phase!=='pwa'){
 browser=await type.launch();
 for(const [width,height] of [[320,568],[393,852],[393,725],[430,932]]){
  ctx=await browser.newContext(opt(width,height));await ctx.addInitScript(()=>{window.setInterval=()=>0;});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/'+GAME);
  await setup(p,warrior,'cryptguard');
  const images=await imageReady(p,'.scene-pilot .scene-backdrop img,.scene-pilot .battle-portrait img');
  assert(images.some(x=>x.src==='assets/battle-scene/pilot-warrior.webp'));assert(images.some(x=>x.src==='assets/enemy/cryptguard.png'));assert(images.some(x=>x.src==='assets/dungeon/crypt.png'));
  const geometry=await p.evaluate(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height,bottom:r.bottom};};const nav=rect('nav');return {scene:rect('.scene-backdrop'),hero:rect('[data-vfx="hero"]'),enemy:rect('[data-vfx="enemy"]'),actions:rect('.battle-actions'),skills:rect('.battle-skill-bar'),nav,overflow:document.documentElement.scrollWidth-innerWidth,buttons:[...document.querySelectorAll('.battle-skill,.battle-actions button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height}))};});
  assert(geometry.overflow<=1,JSON.stringify(geometry));assert(geometry.scene.h>=100);assert(geometry.hero.h>=geometry.scene.h-10);assert(geometry.enemy.h>=geometry.scene.h-10);
  assert(geometry.skills.bottom<=geometry.actions.y+1,'skill/action order');assert(geometry.buttons.every(b=>b.w>=43&&b.h>=43),JSON.stringify(geometry.buttons));
  if(width===393&&height===852)assert(geometry.actions.bottom<=geometry.nav.y+1,JSON.stringify(geometry));
  await p.screenshot({path:path.join(out,'warrior-'+width+'x'+height+'.png'),animations:'disabled',fullPage:true});
  await p.locator('button[data-act="echoBattleOptions"]').click();assert(await p.locator('.echo-pause').isVisible());assert(await p.locator('button[data-act="potion"]').isDisabled());await p.locator('button[data-act="echoBattleOptions"]').click();assert.equal(await p.locator('.echo-pause').count(),0);
  await setup(p,summoner,'eternalking');const fallback=await imageReady(p,'.scene-pilot .battle-portrait img');assert(fallback.some(x=>x.src==='assets/r11art/portrait/beast.webp'));assert(fallback.some(x=>x.src==='assets/enemy/eternalking.png'));assert(await p.locator('.scene-fallback').count()===1);assert(await p.locator('.boss-frame').count()===1);assert(await p.locator('.echo-battle-pet').count()>=1);
  if(width===393&&height===852)await p.screenshot({path:path.join(out,'summoner-fallback-boss.png'),animations:'disabled',fullPage:true});
  assert.deepEqual(errors,[]);rows.push({width,height,geometry,images,pause:'PASS',fallback:'PASS'});await ctx.close();ctx=null;
 }
 console.log(JSON.stringify({status:'UI PASS',engine,rows}));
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
 const ready=async page=>{let got;const deadline=Date.now()+90000;while(Date.now()<deadline){got=await readCache(page);if(got.controlled==='activated'&&!got.waiting&&!got.installing&&got.caches.length===1&&got.caches[0][0].endsWith('a761fdd849da02f4')&&got.caches[0][1]===608)return got;await new Promise(r=>setTimeout(r,200));}throw Error('offline cache not ready '+JSON.stringify(got));};
 await ready(p);
 const cache=await p.evaluate(async()=>{const name=(await caches.keys())[0],c=await caches.open(name),keys=await c.keys();return {name,entries:keys.length,pilot:!!await c.match(new URL('assets/battle-scene/pilot-warrior.webp',location.href))};});
 assert.equal(cache.entries,608);assert(cache.pilot);
 const saved=JSON.stringify(G.fresh('Scene Offline','dawn'));
 await p.evaluate(bytes=>localStorage.setItem('legacy-summoners-v014',bytes),saved);
 await ctx.close();ctx=null;
 blocked=true;const net=await new Promise(r=>http.get(origin+'/network-probe',()=>r(false)).on('error',()=>r(true)));assert(net);
 await launch();const offline=await ctx.newPage();await offline.goto(origin+'/');await ready(offline);await offline.getByRole('link',{name:'Войти в игру'}).click();await offline.waitForFunction(()=>s?.name==='Scene Offline');assert.equal(await offline.evaluate(()=>JSON.parse(localStorage.getItem('legacy-summoners-v014')).name),'Scene Offline');
 await setup(offline,warrior,'cryptguard');await imageReady(offline,'.scene-pilot .scene-backdrop img,.scene-pilot .battle-portrait img');assert(requests>0);
 await ctx.close();ctx=null;fs.rmSync(profile,{recursive:true,force:true});
 console.log(JSON.stringify({status:'PASS',engine,cache,rows,blockedRequests:requests}));fs.writeFileSync(path.join(out,'report.json'),JSON.stringify({status:'PASS',base:BASE,engine,cache,rows,blockedRequests:requests},null,2));
}finally{blocked=false;if(ctx)await ctx.close();if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
