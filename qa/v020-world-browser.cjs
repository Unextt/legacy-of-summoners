'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {chromium,webkit,devices}=require('playwright');
const type={chromium,webkit}[process.argv[2]];assert(type);
const root=process.cwd(),GAME='summoners-v010c-demo.html',T=1796900000000;
const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8'),manifest=JSON.parse(sw.match(/const ENTRIES = (\[[^\n]+\]);/)[1]),version=sw.match(/const VERSION = "([^"]+)";/)[1],suffix=sw.match(/const CACHE = PREFIX\+VERSION\+'-([0-9a-f]{16})';/)[1];
assert(manifest.some(e=>e.path==='assets/arena-ranks.webp'),'arena art must be precached');
const expectedCacheTail='::'+version+'-'+suffix,expectedPaths=manifest.map(e=>e.path).sort();
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(req.method==='HEAD'?undefined:fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const profile=fs.mkdtempSync(path.join(os.tmpdir(),'summoners-world-'));let ctx=null;const errors=[],offlineDiagnostics=[];let coldOffline=false,offlinePort=null;
 const options={...process.argv[2]==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width:393,height:852},serviceWorkers:'allow'};
 const launch=async(override=null)=>{ctx=await type.launchPersistentContext(profile,options);await ctx.addInitScript(({t,override})=>{Date.now=()=>override??Number(sessionStorage.getItem('qa-world-clock')||t);window.setInterval=()=>0;},{t:T,override});};
 const observe=p=>{p.on('pageerror',e=>{const message=e.message;if(process.argv[2]==='webkit'&&coldOffline&&message===('/127.0.0.1:'+offlinePort+'/sw.js due to access control checks.'))offlineDiagnostics.push(message);else errors.push(message);});return p;};
 const ready=async p=>{let got;const end=Date.now()+180000;while(Date.now()<end){got=await p.evaluate(async()=>{const reg=await navigator.serviceWorker.getRegistration(),names=await caches.keys();return {controlled:navigator.serviceWorker.controller?.state,active:reg?.active?.state,waiting:reg?.waiting?.state,caches:await Promise.all(names.map(async n=>[n,(await (await caches.open(n)).keys()).map(r=>new URL(r.url).pathname.slice(1)).sort()]))};});if(got.controlled==='activated'&&!got.waiting&&got.active==='activated'&&got.caches.some(([n,paths])=>n.endsWith(expectedCacheTail)&&paths.length===expectedPaths.length&&paths.every((p,i)=>p===expectedPaths[i])))return;await new Promise(r=>setTimeout(r,200));}throw Error('offline cache not ready '+JSON.stringify({...got,caches:got?.caches?.map(([n,paths])=>({name:n,count:paths.length,missing:expectedPaths.filter(p=>!paths.includes(p)),extra:paths.filter(p=>!expectedPaths.includes(p))}))}));};
 try{
  await launch();let p=observe(await ctx.newPage());
  const origin='http://127.0.0.1:'+server.address().port;
  await p.goto(origin+'/');await ready(p);await p.goto(origin+'/'+GAME);
  await p.evaluate(()=>{const old=G.fresh('Миграция мира');delete old.livingWorld;localStorage.setItem(KEY,JSON.stringify(old));});
  await p.reload();
  const base=await p.evaluate(()=>{if(!s||s.livingWorld.cursor===null)throw Error('migration missing');return {world:s.livingWorld,hero:[s.gold,s.xp,s.jp,s.kills],ids:G.LivingWorld.players(s.livingWorld).map(x=>x.id)};});
  assert.equal(base.ids.length,500);
  const result=await p.evaluate(()=>{
   const old=s.livingWorld,oldEconomy=s.worldEconomy,raw=localStorage.getItem(KEY),write=Storage.prototype.setItem;
   sessionStorage.setItem('qa-world-clock',String(Date.now()+G.LivingWorld.SLOT*4));
   Storage.prototype.setItem=function(k,v){if(k===KEY)throw new DOMException('QA quota','QuotaExceededError');return write.call(this,k,v);};
   let failed;try{failed=!save()&&s.livingWorld===old&&s.worldEconomy===oldEconomy&&localStorage.getItem(KEY)===raw;}finally{Storage.prototype.setItem=write;}
   const ok=save(),next=s.livingWorld;return {failed,ok,next,expected:G.LivingWorld.advance(old,Date.now()),hero:[s.gold,s.xp,s.jp,s.kills],bytes:localStorage.getItem(KEY).length};
  });
  assert(result.failed&&result.ok);assert.deepEqual(result.next,result.expected);assert.deepEqual(result.hero,base.hero);
  await ready(p);
  const perf=await p.evaluate(()=>{const W=G.LivingWorld,now=Date.now(),out=[];for(const n of [150,300,500,1000,2000]){const w=W.advance(W.blank('Нагрузка','shadow',n),now),a=performance.now(),next=W.advance(w,now+W.SLOT*96),b=performance.now(),raw=JSON.stringify(next),c=performance.now(),restored=W.restore(JSON.parse(raw),'Нагрузка','shadow',n),d=performance.now();if(!restored)throw Error('restore');out.push({n,catchupMs:b-a,serializeMs:c-b,restoreMs:d-c,chars:raw.length});}return out;});
  assert(perf.every(x=>x.catchupMs<5000&&x.restoreMs<500&&x.serializeMs<500));console.log('WORLD_BROWSER_LOAD '+JSON.stringify(perf));
  const {now:resumeClock,expected,chat:expectedChat,economy:expectedEconomy}=await p.evaluate(()=>{const now=Date.now()+G.LivingWorld.SLOT*20;const expected=G.LivingWorld.advance(s.livingWorld,now);const linked=G.WorldEconomy.linkChat(G.WorldEconomy.advance(s.worldEconomy,expected,now),s.worldEconomy,G.WorldChat.advance(s.worldChat,expected,now),expected,now);return {now,expected,chat:linked.chat,economy:linked.economy};});
  assert.notDeepEqual(expected,result.next);
  if(process.argv[2]==='webkit')await new Promise(r=>setTimeout(r,1500));
  await ctx.close();ctx=null;offlinePort=server.address().port;await new Promise(r=>server.close(r));coldOffline=true;
  await launch(resumeClock);p=observe(await ctx.newPage());await p.goto(origin+'/',{waitUntil:'domcontentloaded'});await ready(p);await p.goto(origin+'/'+GAME,{waitUntil:'domcontentloaded'});
  const resumed=await p.evaluate(()=>({world:s?.livingWorld,ids:G.LivingWorld.players(s?.livingWorld).map(x=>x.id),stored:JSON.parse(localStorage.getItem(KEY)).livingWorld,chat:s?.worldChat,storedChat:JSON.parse(localStorage.getItem(KEY)).worldChat,economy:s.worldEconomy,storedEconomy:JSON.parse(localStorage.getItem(KEY)).worldEconomy}));
  assert.deepEqual(resumed.world,expected);assert.deepEqual(resumed.stored,expected);assert.deepEqual(resumed.ids,base.ids);assert.deepEqual(resumed.chat,expectedChat);assert.deepEqual(resumed.storedChat,expectedChat);assert.deepEqual(resumed.economy,expectedEconomy);assert.deepEqual(resumed.storedEconomy,expectedEconomy);
  await p.reload({waitUntil:'domcontentloaded'});
  assert.deepEqual(await p.evaluate(()=>s.livingWorld),expected);assert.deepEqual(await p.evaluate(()=>s.worldChat),expectedChat);assert.deepEqual(await p.evaluate(()=>s.worldEconomy),expectedEconomy);await ready(p);assert.deepEqual(errors,[]);if(offlineDiagnostics.length)console.log('Expected WebKit offline SW update diagnostic '+JSON.stringify(offlineDiagnostics));
  console.log(JSON.stringify({result:'PASS',browser:process.argv[2],migration:true,quotaRollback:true,offlineReload:true,noReplay:true,players:base.ids.length,saveBytes:result.bytes}));
 }finally{if(ctx)await ctx.close();if(server.listening)server.close();fs.rmSync(profile,{recursive:true,force:true});}
})().catch(e=>{console.error(e);process.exitCode=1;});
