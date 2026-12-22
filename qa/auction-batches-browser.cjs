'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('playwright'),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine],root=process.cwd();
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER}:{});try{for(const width of [320,393,430]){
const c=await b.newContext({locale:'ru-RU',viewport:{width,height:852},isMobile:true,hasTouch:true,serviceWorkers:'block'});try{
const p=await c.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
await p.addInitScript(()=>{Date.now=()=>1796900000000;window.setInterval=()=>0;});
await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');
await p.evaluate(()=>{s=G.fresh('Тест лотов');s.gold=100000;s.cubes=171;s.armorCubes=183;save();render();});
const click=a=>p.locator('button[data-act="'+a+'"]').first().click();
await click('tab:shop');await click('shopPage:market');await click('era:market:sell');
assert((await p.locator('button[data-act="era:market:lots"]').innerText()).includes('0/30'));const heights=await p.locator('.market-quantity').evaluateAll(rows=>rows.every(r=>{const a=[...r.children].map(c=>c.getBoundingClientRect());return a.length===4&&a.every(v=>v.height>=43.5&&v.width>=43.5&&Math.abs(v.y-a[0].y)<1)&&a[3].right<=r.getBoundingClientRect().right+1;}));assert(heights,'quantity single row and touch targets');const qty=p.locator('input[data-market-qty="cubes"]');await qty.fill('24');await qty.blur();assert.equal(await qty.inputValue(),'24');
assert(await p.locator('button[data-act="marketPost:cubes:100:24"]').isVisible());
await click('marketQty:cubes:25');assert.equal(await qty.inputValue(),'25');
await click('marketQty:cubes:171');assert.equal(await qty.inputValue(),'171');
if(width===393){fs.mkdirSync('/tmp/auction-qa',{recursive:true});await p.screenshot({path:'/tmp/auction-qa/'+engine+'.png'});}
await click('marketPost:cubes:100:171');assert.equal(await p.evaluate(()=>s.cubes),0);assert.equal(await p.evaluate(()=>s.listings[0].qty),171);assert.equal(await p.evaluate(()=>s.listings[0].due-s.marketTime),180);
await click('era:market:lots');assert((await p.locator('#ui21MarketLots').innerText()).includes('×171'));
await click('marketCancel:1');assert.equal(await p.evaluate(()=>s.cubes),171);assert.equal(await p.evaluate(()=>s.listings.length),0);
await click('era:market:sell');await p.locator('input[data-market-qty="cubes"]').fill('999');await p.locator('input[data-market-qty="cubes"]').blur();assert.equal(await p.locator('input[data-market-qty="cubes"]').inputValue(),'171');
await p.evaluate(()=>{for(let i=0;i<30;i++)assertQA(G.marketPost(s,'armorCubes',100,1));save();render();function assertQA(v){if(!v)throw Error('post');}});
assert((await p.locator('.ui21-market-summary').innerText()).includes('30/30'));assert((await p.locator('button[data-act="era:market:lots"]').innerText()).includes('30/30'));assert(await p.locator('button[data-act="marketPost:cubes:100:171"]').isDisabled());
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.evaluate(()=>LosI18n.setLanguage('en'));assert((await p.locator('#ui21MarketSell').innerText()).includes('All 30 lots are occupied'));assert((await p.locator('button[data-act="era:market:lots"]').innerText()).includes('Listings 30/30'));
await p.reload();assert.equal(await p.evaluate(()=>s.listings.length),30);assert.deepEqual(errors,[]);console.log('PASS',engine,width);
}finally{await c.close();}}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
