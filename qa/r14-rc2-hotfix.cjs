'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),http=require('node:http'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const GAME='summoners-v010c-demo.html',BASE='14d787d98d3e860a3cdb385bf53a91b654c9021b';
const before=execFileSync('git',['show',BASE+':'+GAME],{encoding:'utf8',maxBuffer:10*1024*1024}),after=fs.readFileSync(GAME,'utf8');
const core=x=>x.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
assert.equal(core(after),core(before).replace("['aimstone','Меткость','crit',.25]","['aimstone','Критический шанс','crit',.25]"));
for(const m of after.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);
console.log('PASS inline syntax and core identity except stone name');
const {chromium,webkit,devices}=require('playwright'),engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];
const root=process.cwd(),server=http.createServer((req,res)=>{try{
 const u=new URL(req.url,'http://127.0.0.1'),f=path.resolve(root,'.'+u.pathname);
 if(!f.startsWith(root+path.sep))return res.writeHead(403).end();
 const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
 res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));
}catch{res.writeHead(404).end();}});
(async()=>{let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port;
 browser=await type.launch();const results=[];
 for(const width of [320,393,430]){
  const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852}});
  const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(origin+'/'+GAME);await p.waitForFunction(()=>typeof G!=='undefined');
  await p.evaluate(()=>{s=G.fresh('Hotfix QA','wild');tab='inventory';inventoryPage='echo';echoMode='relic';render();});
  const slots=p.locator('.echo-inventory .echo-slots .echo-empty-slot img');assert.equal(await slots.count(),2);
  assert(await slots.evaluateAll(async xs=>{await Promise.all(xs.map(x=>x.decode()));return xs.every(x=>x.naturalWidth>0&&x.getAttribute('src').startsWith('assets/echoes/'));}));
  assert.equal(await p.locator('.echo-inventory .echo-slots button').filter({hasText:'Пусто'}).count(),2);
  await p.locator('button[data-act="echoMode:chests"]').first().click();
  const lost=p.locator('[data-echo-details="chest-lost"]'),magic=p.locator('[data-echo-details="chest-magic"]');
  await lost.locator('summary').click();assert(await lost.evaluate(x=>x.open));
  await p.evaluate(()=>{render();render();});await p.waitForTimeout(1600);
  assert(await lost.evaluate(x=>x.open),'open disclosure lost across periodic refresh');
  await magic.locator('summary').click();assert(await magic.evaluate(x=>x.open));assert(await lost.evaluate(x=>x.open));
  await lost.locator('summary').click();await p.evaluate(()=>render());assert(!(await lost.evaluate(x=>x.open)));assert(await magic.evaluate(x=>x.open));
  const stone=await p.evaluate(()=>{const rows=[];for(let q=0;q<6;q++){const a=G.stoneId('aimstone',q),b=G.stoneId('luckstone',q),x=G.stoneValue(a,7),y=G.stoneValue(b,7);rows.push({x,y,a:stoneEffect(a,7),b:stoneEffect(b,7),name:G.stoneTypes[a].name,stat:G.stoneTypes[a].stat});}return rows;});
  for(let q=0;q<6;q++){const r=stone[q];assert.equal(r.name,'Критический шанс');assert.equal(r.stat,'crit');assert.match(r.a,/Шанс критического удара \+/);assert.match(r.b,/Урон критического удара \+/);assert(!r.a.includes('Напр.'));if(q){assert(r.x>stone[q-1].x);assert(r.y>stone[q-1].y);}}
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(errors,[]);
  results.push({width,details:'PASS',emptySlotArt:'PASS',stoneQualities:6});await ctx.close();
 }
 console.log(JSON.stringify({status:'PASS',engine,results}));
}finally{if(browser)await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
