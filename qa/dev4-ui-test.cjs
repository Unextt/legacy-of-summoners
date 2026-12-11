'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const {webkit}=require('playwright'),{buildDev4,DEV_KEY}=require('./dev4-ui.cjs'),map=require('./art-skill1-map.json');
const original=fs.readFileSync('summoners-v010c-demo.html','utf8'),html=buildDev4(original);
assert(!html.includes('<script src="pwa.js" defer>'));
assert.equal(Object.keys(map).length,54);assert.equal(new Set(Object.values(map)).size,54);
const core=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1],ctx=vm.createContext({});vm.runInContext(core+'\nglobalThis.G=Game;',ctx);const G=ctx.G;
for(const k of Object.keys(G.growthCatalog))assert(map[k],k);for(const r of Object.keys(G.races))for(const k of G.raceSlots)assert(map[r+':'+k],r+':'+k);
function baseline(){const x=vm.createContext({});vm.runInContext(original.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1]+'\nglobalThis.G=Game;',x);return x.G;}
const B=baseline(),old=B.fresh('Original','wild');old.lv=150;old.gold=12345678;old.jp=54321;old.offlineStamp=null;old.offlineTarget=null;const raw=JSON.stringify(old);
const s=G.load(raw);assert(s);assert.equal(s.gold,old.gold);const key=Object.keys(G.gear).find(id=>G.gear[id].slot==='weapon'&&G.gear[id].rank===7&&!G.gear[id].dropOnly),id=G.grantGear(s,key);s.items[id].plus=20;assert(G.equip(s,id));s.gold=5000000;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.offlineStamp=null;s.offlineTarget=null;
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/dev4.html'){res.setHeader('content-type','text/html; charset=utf-8');res.end(html);return;}const f=path.resolve('.'+u.pathname);if(!f.startsWith(process.cwd()+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.statusCode=404;res.end();return;}const mime={'.js':'text/javascript','.webp':'image/webp','.png':'image/png','.css':'text/css'};res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+server.address().port+'/dev4.html',browser=await webkit.launch(),results=[];
try{for(const width of [320,393,430]){const context=await browser.newContext({viewport:{width,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await page.addInitScript(({key,raw,dev})=>{if(!localStorage.getItem('qa-seeded')){localStorage.setItem('legacy-summoners-v1',raw);localStorage.setItem(key,dev);localStorage.setItem('qa-seeded','1');}},{key:DEV_KEY,raw,dev:JSON.stringify(s)});
 await page.goto(url);await page.locator('button[data-act="tab:inventory"]').click();
 const open=()=>page.evaluate(id=>{act('invOpen:'+id);act('forge:'+id);act('awOpen:'+id)},id);
 await open();const panel=page.locator('[data-aw-panel]');await panel.waitFor();const before=await page.evaluate(()=>s.gold);
 await panel.locator('[data-act^="awPay:"]').click();assert.equal(await page.evaluate(()=>s.gold),before-150000);assert.equal(await page.evaluate(id=>s.items[id].awaken.lines.length,id),3);
 await panel.locator('[data-act="awLock:0"]').click();await panel.locator('[data-act^="awPay:"]').click();const paid=await page.evaluate(id=>({gold:s.gold,record:s.items[id].awaken}),id);assert(paid.record.pending);assert.equal(paid.gold,before-250000);
 await page.reload();await page.locator('button[data-act="tab:inventory"]').click();await open();await panel.locator('[data-act="awDecide:no"]').click();assert.equal(await page.evaluate(()=>s.gold),paid.gold);assert.equal(await page.evaluate(id=>s.items[id].awaken.pending,id),null);
 // Persistence failure must roll back in-memory debit and preview.
 await page.evaluate(key=>{const real=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new Error('injected quota failure');return real.call(this,k,v)}},DEV_KEY);
 const beforeFail=await page.evaluate(id=>JSON.stringify({gold:s.gold,aw:s.items[id].awaken}),id);await panel.locator('[data-act^="awPay:"]').click();assert.equal(await page.evaluate(id=>JSON.stringify({gold:s.gold,aw:s.items[id].awaken}),id),beforeFail);
 const metrics=await panel.evaluate(el=>({width:el.getBoundingClientRect().width,scroll:el.scrollWidth,client:el.clientWidth,buttonMin:Math.min(...[...el.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height)),doc:document.documentElement.scrollWidth,viewport:innerWidth}));assert(metrics.scroll<=metrics.client+2&&metrics.doc<=metrics.viewport+2,JSON.stringify(metrics));assert(metrics.buttonMin>=43,JSON.stringify(metrics));
 assert.equal(await page.evaluate(()=>localStorage.getItem('legacy-summoners-v1')),raw);assert.deepEqual(errors,[]);
 await page.screenshot({path:'dev4-awaken-'+width+'.png'});results.push({width,...metrics,originalSaveUntouched:true,pendingReload:true,quotaRollback:true});await context.close();}
 console.log(JSON.stringify({scenarios:results.length,results}));fs.writeFileSync('dev4-ui-results.json',JSON.stringify(results));}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
