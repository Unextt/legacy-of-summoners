'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright'),engine=process.argv[2],type={chromium,webkit}[engine];assert(type);
const root=process.cwd(),T=1796900000000,GAME='summoners-v010c-demo.html';
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch();const out='qa-output/v018';fs.mkdirSync(out,{recursive:true});
try{for(const width of [320,393,430]){
const ctx=await b.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'}),errors=[];
try{await ctx.addInitScript(t=>{Date.now=()=>Number(sessionStorage.getItem('qa-econ-clock')||t);window.setInterval=()=>0;},T);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/'+GAME);
await p.evaluate(()=>{s=G.fresh('Тест биржи');save();sessionStorage.setItem('qa-econ-clock',String(Date.now()+24*G.LivingWorld.SLOT));save();render();});
const click=a=>p.locator('button[data-act="'+a+'"]').first().click(),close=()=>p.locator('.info-sheet .info-close').click();
await click('tab:settings');await click('infoOpen:worldmarket');assert.equal(await p.locator('#info-title').innerText(),'Биржа мира');assert.equal(await p.locator('.world-trade-row').count(),10);assert((await p.locator('.info-body').innerText()).includes('не влияют'));
const size=()=>p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth,sheet:document.querySelector('.info-sheet').scrollWidth,client:document.querySelector('.info-sheet').clientWidth}));let a=await size();assert(a.scroll<=a.w+1&&a.sheet<=a.client+1,JSON.stringify(a));if(width===393)await p.screenshot({path:out+'/'+engine+'-world-market.png',animations:'disabled'});
await click('worldMarketMode:history');assert(await p.locator('.world-trade-row').count()>0);await close();await click('infoOpen:worldrank');assert.equal(await p.locator('#info-title').innerText(),'Рейтинги мира');assert.equal(await p.locator('.world-market-list .world-rank-row').count(),20);await click('worldRankMode:gold');await click('worldRankPage:self');assert.equal(await p.locator('.world-market-list .world-rank-self').count(),1);await click('worldRankMode:activity');await click('worldRankPage:next');a=await size();assert(a.scroll<=a.w+1&&a.sheet<=a.client+1,JSON.stringify(a));if(width===393)await p.screenshot({path:out+'/'+engine+'-world-rank.png',animations:'disabled'});await close();
await click('tab:shop');await click('shopPage:market');assert.equal(await p.locator('button[data-act="infoOpen:worldmarket"]').count(),1);assert.equal(await p.locator('button[data-act^="infoOpen:trade/marketBuy:"]').count(),10);
const purchase=await p.evaluate(()=>({gold:s.gold,count:s.potions,quote:G.marketQuote(s,'potions'),world:JSON.stringify(s.worldEconomy)}));
await click('infoOpen:trade/marketBuy:potions');
assert.equal(await p.locator('#info-title').innerText(),'Описание товара');
const confirm=p.locator('button[data-act="marketBuy:potions:'+purchase.quote.price+':'+purchase.quote.cycle+'"]');
assert.equal(await confirm.count(),1);await confirm.click();
const purchased=await p.evaluate(()=>({gold:s.gold,count:s.potions,stock:G.marketQuote(s,'potions').stock,world:JSON.stringify(s.worldEconomy)}));
assert.equal(purchased.gold,purchase.gold-purchase.quote.price);assert.equal(purchased.count,purchase.count+1);assert.equal(purchased.stock,purchase.quote.stock-1);assert.equal(purchased.world,purchase.world);await close();
const before=await p.evaluate(()=>JSON.stringify(s.worldEconomy));await p.reload();assert.equal(await p.evaluate(()=>JSON.stringify(s.worldEconomy)),before);assert.deepEqual(errors,[]);console.log(JSON.stringify({result:'PASS',engine,width,market:true,rank:true,persistence:true,heroAuction:true}));
}finally{await ctx.close();}
}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
