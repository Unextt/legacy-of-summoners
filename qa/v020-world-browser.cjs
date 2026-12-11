'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const type={chromium,webkit}[process.argv[2]];assert(type);
const root=process.cwd(),GAME='summoners-v010c-demo.html',T=1796900000000;
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch();const ctx=await b.newContext({...process.argv[2]==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width:393,height:852}});const errors=[];
 try{
  await ctx.addInitScript(t=>{Date.now=()=>Number(sessionStorage.getItem('qa-world-clock')||t);window.setInterval=()=>0;},T);
  const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
  const origin='http://127.0.0.1:'+server.address().port;
  await p.goto(origin+'/'+GAME);
  await p.evaluate(()=>{const old=G.fresh('Миграция мира');delete old.livingWorld;localStorage.setItem(KEY,JSON.stringify(old));});
  await p.reload();
  const base=await p.evaluate(()=>{if(!s||s.livingWorld.cursor===null)throw Error('migration missing');return {world:s.livingWorld,hero:[s.gold,s.xp,s.jp,s.kills],ids:G.LivingWorld.players(s.livingWorld).map(x=>x.id)};});
  assert.equal(base.ids.length,500);
  const result=await p.evaluate(()=>{
   const old=s.livingWorld,raw=localStorage.getItem(KEY),write=Storage.prototype.setItem;
   sessionStorage.setItem('qa-world-clock',String(Date.now()+G.LivingWorld.SLOT*4));
   Storage.prototype.setItem=function(k,v){if(k===KEY)throw new DOMException('QA quota','QuotaExceededError');return write.call(this,k,v);};
   let failed;try{failed=!save()&&s.livingWorld===old&&localStorage.getItem(KEY)===raw;}finally{Storage.prototype.setItem=write;}
   const ok=save(),next=s.livingWorld;return {failed,ok,next,expected:G.LivingWorld.advance(old,Date.now()),hero:[s.gold,s.xp,s.jp,s.kills],bytes:localStorage.getItem(KEY).length};
  });
  assert(result.failed&&result.ok);assert.deepEqual(result.next,result.expected);assert.deepEqual(result.hero,base.hero);
  await p.waitForFunction(()=>navigator.serviceWorker.controller!==null,{},{timeout:180000});
  const perf=await p.evaluate(()=>{const W=G.LivingWorld,now=Date.now(),out=[];for(const n of [150,300,500,1000,2000]){const w=W.advance(W.blank('Нагрузка','shadow',n),now),a=performance.now(),next=W.advance(w,now+W.SLOT*96),b=performance.now(),raw=JSON.stringify(next),c=performance.now(),restored=W.restore(JSON.parse(raw),'Нагрузка','shadow',n),d=performance.now();if(!restored)throw Error('restore');out.push({n,catchupMs:b-a,serializeMs:c-b,restoreMs:d-c,chars:raw.length});}return out;});
  assert(perf.every(x=>x.catchupMs<5000&&x.restoreMs<500&&x.serializeMs<500));console.log('WORLD_BROWSER_LOAD '+JSON.stringify(perf));
  const expected=await p.evaluate(()=>{const now=Date.now()+G.LivingWorld.SLOT*20;sessionStorage.setItem('qa-world-clock',String(now));return G.LivingWorld.advance(s.livingWorld,now);});
  await ctx.setOffline(true);await p.reload({waitUntil:'domcontentloaded'});
  const resumed=await p.evaluate(()=>({world:s?.livingWorld,ids:G.LivingWorld.players(s?.livingWorld).map(x=>x.id),stored:JSON.parse(localStorage.getItem(KEY)).livingWorld}));
  assert.deepEqual(resumed.world,expected);assert.deepEqual(resumed.stored,expected);assert.deepEqual(resumed.ids,base.ids);
  await p.reload({waitUntil:'domcontentloaded'});
  assert.deepEqual(await p.evaluate(()=>s.livingWorld),expected);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({result:'PASS',browser:process.argv[2],migration:true,quotaRollback:true,offlineReload:true,noReplay:true,players:base.ids.length,saveBytes:result.bytes}));
 }finally{await ctx.close();await b.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
