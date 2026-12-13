'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const base='ae919f96c3780a82d70a62cca35df69a431bb9b9',engine=process.argv[2]||'webkit';
const type=require('playwright')[engine],out='qa-output/v023/'+engine;
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
let blocked=false,prior=false;
const server=http.createServer((req,res)=>{
 if(blocked)return req.socket.destroy();
 const url=new URL(req.url,'http://localhost'),file=url.pathname.slice(1)||'index.html';
 if(!path.resolve(file).startsWith(process.cwd()+path.sep)||!fs.existsSync(file))return res.writeHead(404).end();
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
 res.end(prior&&[GAME,'index.html','pwa.js'].includes(file)?get(base,file):fs.readFileSync(file));
});
const options={viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'};
async function view(p,id){
 await p.evaluate(id=>{
  const [kind,key]=id.split('/'),zone=Number(key)||0;
  s=G.fresh('Александр','dawn');s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  tab='hunt';worldPage='field';cityViewed=null;infoStack=[];message='';s.zone=zone;
  if(kind==='world'){
   const e=G.enemies.find(e=>e.zone===zone&&!e.dungeonOnly&&!e.boss);
   if(!G.start(s,e.id))throw Error(id);
  }
  if(kind==='room'||kind==='run'){
   const d=G.dungeons[key];s.zone=d.zone;s.run={id:key,room:0};
   if(kind==='room'&&!G.nextRoom(s))throw Error(id);
  }
  if(kind==='city'||kind==='dungeon'||kind==='rifts')worldPage=kind;
  if(kind==='seal')infoStack=['dungeon/'+key];
  if(kind==='map'){infoStack=['worldmap'];mapSelected=zone;}
  if(kind==='settings')tab='settings';
  if(s.fight)s.fight.heroNext=s.fight.enemyNext=50;
  render();scrollTo(0,0);
 },id);
}
async function ready(p,selector='.world-layer canvas'){
 await p.waitForFunction(sel=>Array.from(document.querySelectorAll(sel)).some(c=>c.hasAttribute('data-painted')&&c.width>1&&c.clientWidth>0),selector,{timeout:4500});
}
async function page(ctx,url){
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,400))});
 await p.goto(url);return p;
}
const errors=[];
async function screens(b,url){
 for(const before of [true,false]){
  prior=before;
  const ctx=await b.newContext(options);
  await ctx.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','high')});
  const p=await page(ctx,url+'/');
  for(const id of ['launcher','entry','world/0','world/11','room/mistDungeon','room/crypt','room/voidlandDungeon','field/0','city/2','dungeon','seal/hiddenVoid','rifts','settings']){
   if(id==='entry')await p.goto(url+'/'+GAME);
   else if(id!=='launcher')await view(p,id);
   if(id==='settings')await p.locator('#ui21Display').scrollIntoViewIfNeeded();
   else if(!before)await ready(p);
   await p.waitForTimeout(before?150:890);
   console.log(id,await p.evaluate(()=>Array.from(document.querySelectorAll('.world-layer canvas'),c=>[c.className,c.width,c.height])));
   await p.screenshot({path:out+'/'+id.replace('/','-')+(before?'-before':'-after')+'.png'});
  }
  await ctx.close();
 }
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const b=await type.launch(engine==='webkit'&&process.env.WK?{executablePath:process.env.WK,env:{...process.env,LD_LIBRARY_PATH:process.env.WKLIB}}:{args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]});
 try{
  if(process.argv[3]==='screens')await screens(b,url);
  else if(process.argv[3]==='perf')await performanceTest(b,url);
  else if(process.argv[3]==='offline')await offline(b,url);
  else await test(b,url);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
async function test(b,url){
 const ctx=await b.newContext(options);
 await ctx.addInitScript(()=>{
  window.setInterval=()=>0;
  window.draws=0;
  const draw=WebGLRenderingContext.prototype.drawArrays;
  WebGLRenderingContext.prototype.drawArrays=function(...args){window.draws++;return draw.apply(this,args)};
 });
 const p=await page(ctx,url+'/'+GAME);
 await ready(p);
 const backend=await p.locator('.world-layer canvas').getAttribute('class');
 console.log('backend',backend);
 if(engine==='chromium')assert.equal(backend,'world-gl');
 const G=loadEngine(fs.readFileSync(GAME));
 const cases=['entry',...G.zones.flatMap((z,i)=>['world/'+i,'field/'+i,'city/'+i]),
   ...Object.keys(G.dungeons).flatMap(id=>['room/'+id,'seal/'+id])];
 const seen=new Set();
 for(const id of cases){
  if(id!=='entry')await view(p,id);
  await ready(p,'.'+backend);
  const a=await p.evaluate(()=>{const c=document.querySelector('.world-layer canvas');return [c.parentNode.dataset.src,c.width,c.height,document.querySelectorAll('.world-layer canvas').length,document.documentElement.scrollWidth]});
  assert(a[1]>0&&a[2]>0&&a[3]===1&&a[4]<=393,id+' '+a);seen.add(a[0]);
 }
 assert.equal(seen.size,79);console.log('distinct paths',seen.size);
 for(const width of [320,393,430]){
  await p.setViewportSize({width,height:width===320?568:852});
  for(const id of ['map/7','run/crypt','dungeon','rifts','world/5','settings']){
   await view(p,id);
   if(id!=='settings')await ready(p);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),width+' '+id);
   if(id==='world/5'){
    const n=await p.evaluate(()=>{const c=document.querySelector('.world-layer canvas');for(let i=0;i<15;i++)render();return c===document.querySelector('.world-layer canvas')});
    assert(n);
   }
  }
  assert(await p.locator('#world-quality').evaluate(el=>el.clientHeight>=40&&el.getBoundingClientRect().right<=innerWidth));
 }
 await p.setViewportSize(options.viewport);
 for(const mode of ['off','low','medium','high','auto']){
  await view(p,'settings');await p.selectOption('#world-quality',mode);
  await view(p,'world/0');
  if(mode==='off'){await p.waitForTimeout(100);assert.equal(await p.locator('.world-layer canvas').count(),0)}
  else await ready(p);
  assert.equal(await p.evaluate(()=>localStorage.getItem('summoners-world-fx-v023')),mode);
 }
 await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>!document.querySelector('.world-layer canvas'));
 await p.emulateMedia({reducedMotion:'no-preference'});await ready(p);
 if(backend==='world-gl'){
  const hidden=await p.evaluate(()=>{
   Object.defineProperty(document,'hidden',{value:true,configurable:true});
   document.dispatchEvent(new Event('visibilitychange'));return draws;
  });
  await p.waitForTimeout(250);assert.equal(await p.evaluate(()=>draws),hidden);
  await p.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'))});
  await p.waitForFunction(count=>draws>count,hidden);
  console.log('hidden/resume PASS');
  await p.evaluate(()=>{const gl=document.querySelector('.world-gl').getContext('webgl'),ext=gl.getExtension('WEBGL_lose_context');if(ext)ext.loseContext();else gl.canvas.dispatchEvent(new Event('webglcontextlost'))});
  await ready(p,'.world-film');
 }
 await ctx.close();
 console.log('UI, reduced motion and context fallback PASS');
 const fallback=await b.newContext(options);
 await fallback.addInitScript(()=>{const old=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'?null:old.call(this,t,...a)}});
 const f=await page(fallback,url+'/'+GAME);await ready(f,'.world-film');await fallback.close();
 await offline(b,url);
}
async function offline(b,url){
 const ctx=await b.newContext({...options,serviceWorkers:'allow'});
 const p=await page(ctx,url+'/');
 await p.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('777/777'),null,{timeout:160000});
 assert(await p.evaluate(()=>!!navigator.serviceWorker.controller));
 await p.screenshot({path:out+'/launcher-ready.png'});
 await p.click('a[href="'+GAME+'"]');await p.waitForSelector('#create');
 await p.fill('#create [name=name]','Александр');await p.click('#create button.primary');
 await p.waitForSelector('.hunt-banner');
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).name);
 assert.equal(saved,'Александр');
 await p.close();blocked=true;server.closeAllConnections();
 try{
  const fresh=await page(ctx,url+'/');
  await fresh.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('777/777'));
  assert(await fresh.evaluate(async()=>{try{await fetch('/unlisted-probe');return false}catch{return true}}));
  await fresh.click('a[href="'+GAME+'"]');await fresh.waitForSelector('.hunt-banner');await ready(fresh);
  assert.equal(await fresh.evaluate(()=>s.name),saved);
  console.log('cold offline 777/777, launcher, blocked probe, saved hero and FX PASS');
 }finally{blocked=false;await ctx.close()}
}
async function performanceTest(b,url){
 const ctx=await b.newContext(options);
 await ctx.addInitScript(()=>{
  window.draws=0;
  const draw=WebGLRenderingContext.prototype.drawArrays;
  WebGLRenderingContext.prototype.drawArrays=function(...args){window.draws++;return draw.apply(this,args)};
 });
 const p=await page(ctx,url+'/'+GAME);
 const rows=[];
 for(const mode of ['off','auto','high','low']){
  await view(p,'settings');await p.selectOption('#world-quality',mode);
  await view(p,'world/0');
  if(mode!=='off')await ready(p);
  await p.waitForTimeout(1000);
  const a=await p.evaluate(()=>new Promise(resolve=>{
    let start,last,count=0,n,dt=[];
    function frame(t){
      if(!start){start=last=t;n=draws}
      else{dt.push(t-last);last=t;count++}
      if(t-start<5500)return requestAnimationFrame(frame);
      dt.sort((a,b)=>a-b);
      resolve({seconds:(t-start)/1000,frames:count,draws:draws-n,fps:+(count*1000/(t-start)).toFixed(1),drawHz:+((draws-n)*1000/(t-start)).toFixed(1),p95:dt[Math.floor(.95*count)],width:document.querySelector('.world-gl')?.width,scene:!!s.fight,elapsed:s.fight?.elapsed});
    }
    requestAnimationFrame(frame);
  }));
  assert(a.scene&&a.elapsed>0);rows.push({mode,...a});console.log('BENCH',JSON.stringify({mode,...a}));
 }
 fs.writeFileSync(out+'/perf.json',JSON.stringify(rows,null,2));await ctx.close();
}
