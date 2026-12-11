'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),pw=require('playwright');
const {loadEngine,fixture,GAME,T}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2]||'chromium',out=path.join('qa-output','v017',engine),G=loadEngine(fs.readFileSync(GAME));
const profile=fixture(G,'summoner','beast','dawn');
profile.bossCards=['guard','rootking','mistking','mistDungeonBoss','dragon'];profile.bossCard='guard';profile.bossCollection.copies.guard=5;profile.bossCollection.misses.guard=2;
const raw=JSON.stringify(G.load(JSON.stringify(profile)));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{const file=path.resolve('.','.'+new URL(req.url,'http://127.0.0.1').pathname);if(!file.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
const click=async(p,a)=>{const modal=p.locator('#info-overlay');const scope=await modal.isVisible()?modal:p;const selector=a==='infoClose'?'button.info-close[data-act="infoClose"]':'button[data-act="'+a+'"]';await scope.locator(selector).first().click({timeout:8000});};
const fit=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1,'overflow');
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/'+GAME;fs.mkdirSync(out,{recursive:true});browser=await pw[engine].launch();
for(const width of [320,393,430]){const ctx=await browser.newContext({...engine==='webkit'?pw.devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'});await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);try{const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(url);await p.evaluate(raw=>{s=G.load(raw);storageBytes=localStorage.getItem(KEY);if(!save())throw Error('save');tab='hunt';worldPage='boss';render();},raw);
assert.equal(await p.locator('.boss-tile').count(),8);assert.equal(await p.locator('.boss-tile.boss-active').getAttribute('data-boss-id'),'guard');await fit(p);
assert(await p.locator('.boss-tile').evaluateAll(async tiles=>{await Promise.all(tiles.map(t=>t.querySelector('img').decode()));return tiles.every(t=>t.querySelector('img').naturalWidth>0&&t.getBoundingClientRect().height>=44);}));
if(width===393)await p.screenshot({path:path.join(out,'catalog.png')});
const allIds=[];
for(let pageIndex=0;pageIndex<4;pageIndex++){
 const tiles=p.locator('.boss-tile');assert.equal(await tiles.count(),8);await fit(p);
 const ids=await tiles.evaluateAll(async rows=>{await Promise.all(rows.map(t=>t.querySelector('img').decode()));return rows.map(t=>{const im=t.querySelector('img');return [t.dataset.bossId,im.getAttribute('src'),im.naturalWidth,im.naturalHeight]})});
 for(const [id,src,w,h] of ids){assert.equal(src,'assets/boss-cards/'+id+'.webp');assert.equal(w,256);assert.equal(h,384);allIds.push(id);
 if(width===393){await click(p,'infoOpen:bosscard/'+id);const im=p.locator('.boss-detail-hero img');assert.equal(await im.getAttribute('src'),src);assert(await im.evaluate(async x=>{await x.decode();return x.naturalWidth===256&&x.naturalHeight===384}));await fit(p);await click(p,'infoClose');}}
 if(pageIndex<3)await click(p,'bossPage:next');
}
assert.equal(new Set(allIds).size,32);assert.deepEqual(allIds.sort(),Object.keys(G.bossCards).sort());
await click(p,'bossFilter:all');

await click(p,'bossFilter:owned');assert.equal(await p.locator('.boss-tile').count(),5);await click(p,'bossFilter:missing');assert.equal(await p.locator('.boss-tile').count(),8);await click(p,'bossPage:next');await click(p,'bossPage:next');await click(p,'bossPage:next');assert.equal(await p.locator('.boss-tile').count(),3);assert(await p.locator('[data-act="bossPage:next"]').isDisabled());await fit(p);
await click(p,'bossFilter:all');await click(p,'infoOpen:bosscard/guard');assert(await p.locator('.boss-detail').isVisible());assert.match(await p.locator('.boss-detail').innerText(),/Ранг III/);await p.evaluate(()=>{for(let i=0;i<6;i++)render();});assert(await p.locator('.boss-detail').isVisible());await fit(p);
if(width===393)await p.screenshot({path:path.join(out,'detail.png')});await click(p,'bossUnequip');assert.equal(await p.evaluate(()=>s.bossCard),null);await click(p,'bossEquip:guard');assert.equal(await p.evaluate(()=>s.bossCard),'guard');
await click(p,'infoOpen:bosssets');assert.equal(await p.locator('.boss-set').count(),7);const setArt=await p.locator('.boss-set-cards button').evaluateAll(async rows=>{await Promise.all(rows.map(t=>t.querySelector('img').decode()));return rows.map(t=>[t.dataset.act.split('/')[1],t.querySelector('img').getAttribute('src'),t.querySelector('img').naturalWidth,t.querySelector('img').naturalHeight])});assert.equal(setArt.length,32);assert.equal(new Set(setArt.map(x=>x[0])).size,32);for(const [id,src,w,h] of setArt){assert.equal(src,'assets/boss-cards/'+id+'.webp');assert.equal(w,256);assert.equal(h,384);}assert.match(await p.locator('.boss-set').first().innerText(),/Действует/);await fit(p);if(width===393)await p.screenshot({path:path.join(out,'sets.png')});await click(p,'infoBack');assert(await p.locator('.boss-detail').isVisible());await click(p,'infoClose');assert(await p.locator('.boss-catalog').isVisible());assert.deepEqual(errors,[]);console.log(JSON.stringify({width,status:'pass',catalog:32,sets:7}));
}finally{await ctx.close();}}}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
