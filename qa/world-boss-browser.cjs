'use strict';
// Integrates the real UI, game rules and journal using a synthetic local hero; no production profile.
const assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const {chromium,webkit}=require('playwright'),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
const root=process.env.QA_SITE||process.cwd(),out=process.env.QA_OUT||'qa-output/world-boss';
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+u.pathname);if(!p.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();res.setHeader('content-type',({'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.png':'image/png','.webp':'image/webp'})[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>res.end()).pipe(res);});
(async()=>{assert(type);await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch(process.env.QA_BROWSER?{executablePath:process.env.QA_BROWSER}:{});fs.mkdirSync(out,{recursive:true});
try{for(const width of [320,393,430,1100]){
const c=await b.newContext({locale:'ru-RU',timezoneId:'Europe/Moscow',viewport:{width,height:width===320?690:852},deviceScaleFactor:1,isMobile:width<600,hasTouch:width<600,serviceWorkers:'block'});
try{
const p=await c.newPage(),errors=[];p.setDefaultTimeout(5000);p.on('pageerror',e=>errors.push(e.message));
const N=1800000*Math.floor(Date.UTC(2026,11,22,10)/1800000/5)*5+120000;
await p.addInitScript(T=>{window.qaNow=T;Date.now=()=>window.qaNow;window.setInterval=()=>0;},N);
await p.goto('http://127.0.0.1:'+server.address().port+'/summoners-v010c-demo.html');
await p.locator('#create input[name=name]').fill('Астер');await p.locator('#create button[type="submit"],#create button.primary').last().click();
const click=a=>p.locator('button[data-act="'+a+'"]').first().click();
assert.deepEqual(await p.locator('.world-shortcuts button').evaluateAll(bs=>bs.map(x=>x.dataset.act)),['infoOpen:worldchat','infoOpen:arena','infoOpen:worldboss']);
assert(await p.locator('.world-shortcuts button').evaluateAll(bs=>bs.every(x=>x.getBoundingClientRect().height>=44)));
await click('infoOpen:worldboss');
await p.waitForFunction(()=>document.querySelector('.wb-creature')?.naturalWidth>0);
assert((await p.locator('#info-title').innerText()).includes('Мировой босс'));
assert((await p.locator('.wb-banner h3').innerText()).includes('Арсенальник'));
const dim=()=>p.evaluate(()=>{const el=document.querySelector('.info-sheet');return [document.documentElement.scrollWidth,innerWidth,el.clientWidth,el.scrollWidth];});
let d=await dim();assert(d[0]<=d[1]+1&&d[3]<=d[2]+1,JSON.stringify(d));
if(width===393)await p.screenshot({path:out+'/'+engine+'-world-boss-393.png',animations:'disabled'});
await p.locator('.wb-next summary').click();assert.equal(await p.locator('.wb-next li').count(),4);await p.locator('.wb-next summary').click();
await p.locator('.wb-fold:not(.wb-next) summary').click();assert.equal(await p.locator('.wb-ladder li').count(),4);await p.locator('.wb-fold:not(.wb-next) summary').click();
await p.evaluate(()=>LosI18n.setLanguage('en'));
assert.equal(await p.locator('#info-title').innerText(),'World boss');
assert.equal((await p.locator('.wb-hub').innerText()).match(/[А-Яа-яЁё]/),null);
assert.equal(await p.evaluate(()=>LosI18n.message('Испытание мирового босса')),'World boss challenge');
await p.evaluate(()=>LosI18n.setLanguage('ru'));
for(let i=0;i<5;i++){
 await p.evaluate(([time,k])=>{window.qaNow=time+k*1800000;render()},[N,i]);
 assert(await p.locator('.wb-creature').evaluate(async img=>{await img.decode();return img.naturalWidth>0;}));
 assert((await p.locator('.wb-ladder').textContent()).length>25);
}
await p.evaluate(T=>{window.qaNow=T;render()},N);
const start=await p.locator('button[data-act^=worldBossStart]').getAttribute('data-act');await click(start);
assert(await p.locator('.wb-infinity').isVisible());assert(await p.locator('.wb-live').isVisible());assert.equal(await p.locator('.battle-enemy .battle-timing,.battle-enemy .battle-vital').count(),0);
await p.locator('.battle-skill[data-act^=cast]:not(:disabled)').first().click();
await p.evaluate(()=>{for(let i=0;i<43;i++){window.qaNow+=250;G.tick(s,()=>.5,.25);}render();});
assert(await p.evaluate(()=>G.WorldBoss.status(s).damage>0));
if(width===393)await p.screenshot({path:out+'/'+engine+'-world-boss-battle-393.png',animations:'disabled'});
await p.evaluate(()=>{for(let i=0;i<78;i++){window.qaNow+=250;G.tick(s,()=>.5,.25);}render();});
assert(await p.locator('.wb-result-ready').isVisible());
const ca=await p.locator('[data-act^="worldBossClaim:"]').getAttribute('data-act');await click(ca);
assert.equal(await p.locator('.wb-awards li').count(),3);assert.equal(await p.locator('[data-act^=worldBossClaim]').count(),0);assert(await p.locator('[data-act^=worldBossStart]').isDisabled());
await p.locator('.info-close').click();await p.evaluate(()=>render());assert.equal(await p.locator('.wb-hub').count(),0);
await p.reload();assert.equal(await p.locator('.wb-hub').count(),0);
await click('infoOpen:worldboss');assert(await p.locator('[data-act^=worldBossStart]').isDisabled());
assert.equal(await p.locator('.wb-awards li').count(),3);
const saveCount=await p.evaluate(()=>Object.keys(s.items).length);
await p.evaluate(actName=>act(actName),ca);assert.equal(await p.evaluate(()=>Object.keys(s.items).length),saveCount);
await p.evaluate(()=>{window.qaNow+=1800000;render()});
assert(await p.locator('[data-act^=worldBossStart]').isEnabled());assert.equal(await p.locator('.wb-awards').count(),0);
d=await dim();assert(d[0]<=d[1]+1&&d[3]<=d[2]+1);assert.deepEqual(errors,[]);console.log(JSON.stringify({engine,width,enteredViaButton:true,hits:true,claimed:3,locale:true,reload:true,rollover:true,errors}));
}finally{await c.close();}
}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exit(1)});
