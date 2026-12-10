'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium,webkit,devices}=require('playwright');
const root=process.cwd(),old=path.resolve(process.argv[2]),engine=process.argv[3]||'chromium',game='summoners-v010c-demo.html',dir=path.resolve('qa-artifacts',engine);fs.mkdirSync(dir,{recursive:true});
const rows=[],hash=b=>crypto.createHash('sha256').update(b).digest('hex'),persist=()=>fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(rows,null,2));
async function check(name,fn){try{rows.push({name,pass:true,detail:await fn()});}catch(e){rows.push({name,pass:false,error:String(e.stack||e)});}persist();console.log(JSON.stringify(rows.at(-1)));return rows.at(-1).pass;}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
let serverOffline=false,blockedRequests=0;
const server=http.createServer((req,res)=>{if(serverOffline){blockedRequests++;req.socket.destroy();return;}try{const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(fs.readFileSync(p));}catch{res.writeHead(404).end();}});
const btn=(p,a)=>a==='infoClose'?p.locator('.info-sheet .info-close'):p.locator('button[data-act="'+a+'"]').first(),click=(p,a)=>btn(p,a).click();
const fields=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(['lv','gold','jp','crystals','cards','pets','activePet','petBelt','petFarm','tamingRank','owned','items','professionMastery'].map(k=>[k,s[k]]))));
const layout=p=>p.evaluate(()=>{const body=document.querySelector('.info-body'),sheet=document.querySelector('.info-sheet');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,sheet:sheet?.getBoundingClientRect().width,bodyWidth:body?.clientWidth,bodyScroll:body?.scrollWidth,smallButtons:[...document.querySelectorAll('.petbook-filters button,.petbook-pick,.petbook-pages button,.petbook-options button,.petbook-source button')].filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.dataset.act),broken:[...document.querySelectorAll('#info-overlay img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}});
async function dimensions(p){const a=await layout(p);assert.equal(a.viewport,a.documentWidth);assert(a.bodyScroll<=a.bodyWidth+1,JSON.stringify(a));assert.deepEqual(a.smallButtons,[]);assert.deepEqual(a.broken,[]);const bounds=await p.evaluate(()=>{const t=document.querySelector('.petbook-compare');if(!t)return null;const rows=[...t.querySelectorAll('.petbook-compare-row')],first=rows[0].getBoundingClientRect(),last=rows.at(-1).getBoundingClientRect(),rect=t.getBoundingClientRect();return {rows:rows.length,tableHeight:rect.height,contentHeight:t.scrollHeight,first:first.top,last:last.bottom,top:rect.top,bottom:rect.bottom,bodyScroll:document.querySelector('.info-body').scrollHeight,bodyClient:document.querySelector('.info-body').clientHeight};});if(bounds){assert.equal(bounds.rows,14);assert(bounds.contentHeight<=bounds.tableHeight+2,JSON.stringify(bounds));assert(bounds.last<=bounds.bottom+1,JSON.stringify(bounds));assert(bounds.first>=bounds.top-1,JSON.stringify(bounds));}return {...a,bounds};}
async function scenario(browser,width,base){const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));try{
await p.goto(base+'/'+game);await p.locator('input[name=name]').fill('QA R13');await p.locator('#create button').click();await p.waitForFunction(()=>!!s);
await click(p,'tab:pets');await click(p,'infoOpen:petbook');await p.locator('.petbook-card').first().waitFor();
const before=await fields(p);
if(!await check(width+' empty collection, all species, page navigation and source',async()=>{assert.equal(await p.locator('.petbook-card').count(),6);assert.equal(await btn(p,'petBookPick:species:wolf').innerText(),'+ Сравнить');await p.screenshot({path:path.join(dir,width+'-all-book.png')});await click(p,'petBookFilter:owned');assert.equal(await p.locator('.petbook-card').count(),0);await click(p,'petBookFilter:missing');assert.equal(await p.locator('.petbook-card').count(),6);await click(p,'petBookFilter:all');await click(p,'petBookPage:next');assert(await btn(p,'infoOpen:petkind/wyrm').count());await click(p,'infoOpen:petkind/wyrm');assert((await p.locator('.info-body').innerText()).includes('3,5%'));assert((await p.locator('.info-body').innerText()).includes('4%'));assert((await p.locator('.info-body').innerText()).includes('Древний вирм'));await p.screenshot({path:path.join(dir,width+'-wyrm.png')});const d=await dimensions(p);await click(p,'infoOpen:monster/voidwyrm');assert((await p.locator('.info-body').innerText()).includes('Древний вирм'));await click(p,'infoBack');await click(p,'infoBack');assert.equal(await p.locator('.petbook-card').count(),6);await click(p,'petBookPage:prev');return d;}))return;
if(!await check(width+' species comparison, selection and read-only state',async()=>{await click(p,'petBookPick:species:wolf');await click(p,'petBookPage:next');await click(p,'petBookPick:species:wyrm');await click(p,'infoOpen:petcompare');const t=await p.locator('.petbook-compare').innerText();assert(t.includes('Серый волк')&&t.includes('Древний вирм'));const d=await dimensions(p);await p.locator('.petbook-compare').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-compare.png')});await p.locator('.petbook-compare-row').last().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-compare-bottom.png')});await click(p,'petBookPick:species:titan');assert((await p.locator('.petbook-compare').innerText()).includes('Рунный титан'));assert.equal(await fields(p),before);await click(p,'infoClose');assert.equal(await p.locator('#info-overlay').count(),0);return d;}))return;
await p.evaluate(()=>{s.lv=150;s.path='summoner';s.spec='beast';s.jlv=50;const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'wyrm');s.pets[a].lv=100;s.pets[a].stage=3;s.pets[a].training.power=3;s.pets[b].lv=150;s.pets[b].stage=3;s.pets[b].plus=4;G.assignPet(s,a,'active');G.assignPet(s,b,'belt');s.hp=G.maxHp(s);s.mp=G.maxMp(s);save();render();});const owned=await fields(p);
await check(width+' owned comparison and collection controls preserved',async()=>{await click(p,'infoOpen:petbook');await click(p,'petBookFilter:owned');assert.equal(await p.locator('.petbook-card').count(),2);await p.screenshot({path:path.join(dir,width+'-book.png')});await click(p,'infoOpen:petcompare');await click(p,'petBookMode:owned');await click(p,'petBookPick:owned:wolf');await click(p,'petBookPick:owned:wyrm');assert((await p.locator('.petbook-compare').innerText()).includes('150 / 3 / 4'));const d=await dimensions(p);await p.locator('.petbook-compare').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-owned-compare.png')});assert.equal(await fields(p),owned);await click(p,'infoClose');assert(await btn(p,'petSelect:wyrm').count());await click(p,'petSelect:wyrm');await click(p,'infoOpen:pet/wyrm');assert(await btn(p,'petBookPick:owned:wyrm').count());await click(p,'infoClose');assert.equal(await fields(p),owned);await p.reload();await p.waitForFunction(()=>!!s);assert.equal(await fields(p),owned);assert.deepEqual(errors,[]);return d;});
}finally{await ctx.close();}}

async function petBattle(browser,width,base){
 const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(String(e)));
 try{
 await p.goto(base+'/'+game);await p.locator('input[name=name]').fill('QA R13 battle');await p.locator('#create button').click();
 await p.waitForFunction(()=>!!s);
 const ids=await p.evaluate(()=>Object.keys(G.individualPetSkills));assert.equal(ids.length,12);
 await click(p,'tab:pets');await click(p,'infoOpen:petbook');
 for(const [i,id] of ids.entries()){
   if(i===6)await click(p,'petBookPage:next');
   await click(p,'infoOpen:petkind/'+id);
   const desc=await p.evaluate(id=>({name:G.individualPetSkills[id].name,auto:G.individualPetSkills[id].auto,manual:G.individualPetSkills[id].manual}),id);
   const t=await p.locator('.info-body').innerText();assert(t.includes(desc.name),id);assert(t.includes(desc.auto),id+' auto');assert(t.includes(desc.manual),id+' manual');await dimensions(p);
   await click(p,'infoBack');
 }
 await click(p,'infoClose');
 const results=[];
 for(const id of ids){
   const setup=await p.evaluate(id=>{
     s=G.fresh('QA R13 battle','wild');s.lv=150;s.path='summoner';s.spec='spirit';s.jlv=50;s.bosses=G.enemies.filter(e=>e.boss).map(e=>e.id);s.gold=123456;s.jp=54321;
     const key=G.grantPet(s,id);s.pets[key].lv=100;s.pets[key].stage=3;G.assignPet(s,key,'active');s.petMode='manual';s.hp=Math.floor(G.maxHp(s)*.5);s.mp=G.maxMp(s);
     const e=G.enemies.find(e=>e.id==='eternalking');if(!e||!G.start(s,e.id))throw Error('fixture start '+id);
     Object.assign(s.fight,{heroNext:1e6,petNext:1e6,enemyNext:1e6,bossNext:1e6});tab='hunt';save();render();return {hp:s.fight.hp,heroHp:s.hp,manual:G.individualPetSkills[id].manual,auto:G.individualPetSkills[id].auto,manualCd:G.individualPetSkills[id].manualCd,autoCd:G.individualPetSkills[id].autoCd};
   },id);
   const cast=btn(p,'petcast'),mode=btn(p,'petmode');
   assert((await p.locator('.pet-skill-hint').innerText()).includes(setup.manual),id);
   assert((await cast.innerText()).includes(setup.manualCd+'с'),id);
   assert(await cast.isEnabled());
   const layout=await p.evaluate(()=>{const tools=document.querySelector('.pet-tools'),hint=document.querySelector('.pet-skill-hint');return {vw:innerWidth,doc:document.documentElement.scrollWidth,width:tools.clientWidth,scroll:tools.scrollWidth,hintWidth:hint.clientWidth,hintScroll:hint.scrollWidth,buttons:[...tools.querySelectorAll('button')].map(b=>({w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height,client:b.clientWidth,scroll:b.scrollWidth}))};});
   assert(layout.doc<=width+1&&layout.scroll<=layout.width+1&&layout.hintScroll<=layout.hintWidth+1,JSON.stringify(layout));
   assert(layout.buttons.every(b=>b.h>=40&&b.w>=44&&b.scroll<=b.client+1),JSON.stringify(layout));
   await cast.click();const after=await p.evaluate(()=>({cd:s.fight?.petCd,hp:s.fight?.hp,heroHp:s.hp,log:s.log.slice(0,4)}));
   assert(after.cd>0&&after.cd<=setup.manualCd,id+' manual cast');assert(await cast.isDisabled());
   await mode.click();const toggled=await p.evaluate(()=>({mode:s.petMode,cd:s.fight?.petCd}));assert.equal(toggled.mode,'auto');assert(toggled.cd>0&&toggled.cd<=after.cd,id+' cooldown reset');
   assert((await p.locator('.pet-skill-hint').innerText()).includes(setup.auto),id);
   const automatic=await p.evaluate(()=>{s.fight.petCd=0;s.hp=Math.floor(G.maxHp(s)*.5);G.tick(s,()=>.5,.25);render();return {cd:s.fight?.petCd,mode:s.petMode,log:s.log.slice(0,4)};});
   assert(automatic.cd>0&&automatic.cd<=setup.autoCd,id+' auto cast');
   if(['ironboar','cerberus','wyrm'].includes(id))await p.screenshot({path:path.join(dir,width+'-battle-'+id+'.png')});
   await click(p,'retreat');assert(await p.evaluate(()=>!s.fight));
   const snapshot=await fields(p);await p.reload();await p.waitForFunction(()=>!!s);assert.equal(await fields(p),snapshot,id+' saved fields');
   results.push({id,manualCd:after.cd,autoCd:automatic.cd,layout});
 }
 assert.deepEqual(errors,[]);
 return {species:ids.length,results};
 }finally{await ctx.close();}
}
async function pwaScenario(browser,base){
 const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width:393,height:852},serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
 await p.goto(base+'/index.html');await p.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('343/343'),null,{timeout:120000});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000});
 const state=await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;return {scope:reg.scope,active:reg.active?.state,manifest:await (await fetch('manifest.webmanifest')).json(),keys:await caches.keys()};});
 assert.equal(state.active,'activated');assert.equal(state.manifest.display,'standalone');assert(state.keys.some(k=>k.includes('R13-V0.13-dev-2e1')));
 await p.screenshot({path:path.join(dir,'pwa-online.png')});await p.getByRole('link',{name:'Войти в игру'}).click();await p.locator('input[name=name]').fill('QA PWA');await p.locator('#create button').click();await p.waitForFunction(()=>!!s);
 await p.evaluate(()=>{s.gold=123456;s.jp=654321;const id=G.grantPet(s,'wolf');G.assignPet(s,id,'active');s.petMode='manual';save();render();});
 const before=await fields(p);await p.close();serverOffline=true;
 // A new uncached URL must fail at the HTTP server, independently of the SW.
 const probe=await ctx.request.get(base+'/__network_probe__',{timeout:5000,maxRetries:0}).then(()=>false,()=>true);assert(probe);assert(blockedRequests>0);
 const q=await ctx.newPage();q.on('pageerror',e=>errors.push(String(e)));await q.goto(base+'/index.html?offline-check=1');await q.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('343/343'),null,{timeout:30000});await q.screenshot({path:path.join(dir,'pwa-offline.png')});await q.getByRole('link',{name:'Войти в игру'}).click();await q.waitForFunction(()=>!!s);
 assert.equal(await fields(q),before);await click(q,'tab:pets');await click(q,'infoOpen:petbook');assert.equal(await q.locator('.petbook-card').count(),6);await q.screenshot({path:path.join(dir,'pwa-offline-book.png')});assert.deepEqual(errors,[]);
 return {cached:343,offlineReload:true,sameSave:true,active:state.active,standaloneManifest:true,physicalIosInstall:false,method:'origin connection terminated; no Playwright offline emulation',blockedRequests};
 }finally{serverOffline=false;await ctx.close();}
}

(async()=>{if(!await check('integrity and unchanged core/art',async()=>{const html=fs.readFileSync(game,'utf8'),base=fs.readFileSync(path.join(old,game),'utf8'),scripts=x=>[...x.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(x=>x[1]);assert.equal(scripts(html)[0],scripts(base)[0]);assert.equal(scripts(html)[2],scripts(base)[2]);const es=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (\[.*?\]);/s)[1]);assert.equal(es.length,343);for(const e of es){const b=fs.readFileSync(e.path);assert.equal(b.length,e.bytes,e.path);assert.equal(hash(b),e.sha256,e.path);}return {files:es.length};}))return;await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port,b=await (engine==='webkit'?webkit.launch({headless:true}):chromium.launch({channel:'chrome',headless:true,args:['--no-sandbox']}));try{await check('actual service worker activation, 343 resources, offline restart and saved state',()=>pwaScenario(b,base));}finally{await b.close();}})().catch(e=>{rows.push({name:'setup',pass:false,error:String(e.stack||e)});}).finally(()=>{persist();server.close();if(rows.some(r=>!r.pass))process.exitCode=1;});
