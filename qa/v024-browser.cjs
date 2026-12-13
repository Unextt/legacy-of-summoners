'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const base='e0ca28b8b841ef8884a08c55ece7fb869a819df1',engine=process.argv[2]||'webkit';
const type=require('playwright')[engine],out='qa-output/v024/'+engine;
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
async function ready(p,selector='.world-layer canvas'){
 await p.waitForFunction(sel=>Array.from(document.querySelectorAll(sel)).some(c=>c.hasAttribute('data-painted')&&c.width>1&&c.clientWidth>0),selector,{timeout:4500});
}
async function page(ctx,url){
 const p=await ctx.newPage();p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 p.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,400))});
 await p.goto(url);return p;
}
const errors=[];
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const b=await type.launch(engine==='webkit'&&process.env.WK?{executablePath:process.env.WK,env:{...process.env,LD_LIBRARY_PATH:process.env.WKLIB}}:{args:engine==='chromium'?['--enable-unsafe-swiftshader']:[]});
 try{
  if(process.argv[3]==='screens')await screens(b,url);
  else if(process.argv[3]==="before")await capture(b,url,true);
  else if(process.argv[3]==='offline')await offline(b,url);
  else await test(b,url);
  assert.deepEqual(errors,[]);
 }finally{await b.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
async function offline(b,url){
 const ctx=await b.newContext({...options,serviceWorkers:'allow'});
 const p=await page(ctx,url+'/');
 await p.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('793/793'),null,{timeout:160000});
 assert(await p.evaluate(()=>!!navigator.serviceWorker.controller));
 await p.screenshot({path:out+'/launcher-ready.png'});
 await p.click('a[href="'+GAME+'"]');await p.waitForSelector('#create');
 await p.fill('#create [name=name]','Александр');await p.click('#create button.primary');
 await p.waitForSelector('.hunt-banner');
 assert(await p.evaluate(()=>{G.grantPet(s,'barkheart');return G.assignPet(s,'barkheart','active')&&save()}));
 const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).name);
 assert.equal(saved,'Александр');
 await p.close();blocked=true;server.closeAllConnections();
 try{
  const fresh=await page(ctx,url+'/');
  await fresh.waitForFunction(()=>document.querySelector('#pwa-status').textContent.includes('793/793'));
  assert(await fresh.evaluate(async()=>{try{await fetch('/unlisted-probe');return false}catch{return true}}));
  await fresh.click('a[href="'+GAME+'"]');await fresh.waitForSelector('.hunt-banner');await ready(fresh);
  assert.equal(await fresh.evaluate(()=>s.name),saved);
  assert.equal(await fresh.evaluate(()=>s.activePet),'barkheart');
  await fresh.click('[data-act="tab:pets"]');
  await fresh.locator('.p24-portrait img').evaluate(async img=>{await img.decode();if(!img.src.endsWith('/barkheart_v24.webp'))throw Error(img.src)});
  await fresh.screenshot({path:out+'/offline-pet.png'});
  console.log('cold offline 793/793, launcher, blocked probe, saved hero and FX PASS');
 }finally{blocked=false;await ctx.close()}
}
async function seed(p,expanded=false){
 await p.evaluate(expanded=>{
  s=G.fresh('Александр','wild');s.lv=120;s.gold=87000;s.jp=450;s.echo.essence=50;s.mirror=3;
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  tab='pets';infoStack=[];message='';petSelected='griffin';
  const species=['griffin','seraph','ironboar','wolf','iceowl','wyrm','mistlynx','titan','fairy','cerberus','starbat','skel'];
  if(expanded)species.push(...Object.keys(G.pets).slice(12));
  species.forEach((k,i)=>{
   const id=G.grantPet(s,k),a=s.pets[id];
   a.lv=k==='dusk'?79:81-i*2;a.xp=660;a.stage=a.lv>=50?2:1;a.jp=9;a.training={power:2,skill:3,unity:1};a.plus=i%3;
   if(!i){a.plus=2;G.assignPet(s,id,'active');G.Echo.changeQuality(s,id,2)}
   else if(i<4)G.assignPet(s,id,'belt');
   else if(i===4)G.assignPet(s,id,'farm');
  });
  G.grantPet(s,'griffin');s.hp=G.maxHp(s);s.mp=G.maxMp(s);render();scrollTo(0,0);
 },expanded);
}
async function shot(p,n){
 await p.evaluate(async()=>{await Promise.all([...document.images].filter(x=>x.loading!=='lazy').map(x=>x.decode().catch(()=>{})))});
 await p.screenshot({path:out+'/'+n+'.png'});
}
async function capture(b,url,old){
 prior=old;
 const ctx=await b.newContext(options);await ctx.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
 const p=await page(ctx,url+'/'+GAME);await seed(p);
 console.log('height',await p.evaluate(()=>document.body.scrollHeight));
 await shot(p,old?'before':'after');
 if(old){await p.locator('#petDetail').evaluate(n=>n.scrollIntoView());await shot(p,'before-profile')}
 await ctx.close();prior=false;
}
async function screens(b,url){await capture(b,url,false)}
async function test(b,url){
 const ctx=await b.newContext(options);
 await ctx.addInitScript(()=>{window.setInterval=()=>0});
 const p=await page(ctx,url+'/'+GAME);p.setDefaultTimeout(8000);
 const click=a=>p.locator('[data-act="'+a+'"]:visible').first().click();
 await seed(p,true);
 const check=async mark=>{
  const issues=await p.evaluate(async()=>{
   await Promise.all([...document.querySelectorAll('.p24 img,.info-body img')].map(img=>img.decode()));
   const bad=[...document.querySelectorAll('.p24 button,.p24 select,.p24-profile,.p24 .panel,.info-body')].filter(el=>el.clientWidth>0&&(el.scrollWidth>el.clientWidth+2||el.getBoundingClientRect().right>innerWidth+1));
   if(document.documentElement.scrollWidth>innerWidth)bad.push(document.body);
   if(failedArt.size)throw Error('Missing artwork '+[...failedArt]);
   return bad.map(e=>[e.className,e.textContent.slice(0,30),e.scrollWidth,e.clientWidth]);
  });
  assert(!issues.length,mark+JSON.stringify(issues));
 };
 const art=await p.evaluate(async()=>{
  const keys=Object.keys(G.pets);
  const files=new Set(keys.flatMap(k=>[R10eAssets.petBookCard(k),R10eAssets.petCard(k),...[1,2,3].flatMap(n=>[R10eAssets.pet(k,n),R10eAssets.petIcon(k,n)])]));
  for(let j=0;j<files.size;j+=12)await Promise.all([...files].slice(j,j+12).map(async path=>{const i=new Image();i.src=path;await i.decode();if(!i.naturalWidth)throw Error(path)}));
  return files.size;
 });console.log('decoded files',art);
 for(const width of [320,393,430]){
  await p.setViewportSize({width,height:width===320?690:width===393?852:932});
  await seed(p,true);await check(width+' profile');
  if(width===393)await shot(p,'collection');
  await p.selectOption('[data-p24=order]','rarity');
  assert.equal(await p.locator('.p24-mini').first().getAttribute('data-act'),'p24:pick:wyrm');
  await click('p24:pick:dusk');await check(width+' new');
  assert.equal(await p.evaluate(()=>petSelected),'dusk');
  const metrics=await p.evaluate(()=>[document.body.scrollHeight,Math.round(document.querySelector('.p24-sub').getBoundingClientRect().bottom),Math.round(document.querySelector('#nav').getBoundingClientRect().top)]);
  console.log(width,'doc / panel / nav',metrics);
  if(width>=393)assert(metrics[1]<=metrics[2]+1);
  await shot(p,'dusk-'+width);
  await click('p24:skill:instinct');assert((await p.locator('.p24-skill').textContent()).includes('Сумерки'));
  await click('p24:skill:power');await click('petTrain:dusk:power');
  assert.equal(await p.evaluate(()=>s.pets.dusk.training.power),3);
  await click('petmode');assert.equal(await p.evaluate(()=>s.petMode),'manual');
  await click('p24:pane:gear');await click('petGear:dusk:weapon');assert.equal(await p.evaluate(()=>s.pets.dusk.gear.weapon),1);
  await check(width+' gear');
  await click('p24:pane:growth');await check(width+' growth');
  await click('p24:pane:enchant');await check(width+' enchant');
  await click('p24:compare');await click('p24:pick:wyrm');await check(width+' compare');
  assert.equal(await p.evaluate(()=>petBookNormalize().picks.join()),'dusk,wyrm');
  if(width===393)await shot(p,'compare');
  await p.locator('.info-close').click();
  await click('petRole:dusk:belt');
  assert(await p.evaluate(()=>s.petBelt.includes('dusk')));
  await click('infoOpen:belt');await check(width+' belt');
  if(width===393)await shot(p,'belt');
  await p.locator('.info-close').click();
  await p.selectOption('[data-p24=filter]','belt');assert.equal(await p.locator('.p24-mini').count(),4);
  await click('p24:tame');await check(width+' tame');await click('p24:tame');
  await click('infoOpen:petbook');await check(width+' book');
  await p.locator('.info-close').click();
  await p.selectOption('[data-p24=filter]','all');await click('p24:page:1');
  assert.equal(await p.evaluate(()=>petPanel().page),1);
  await p.evaluate(()=>{petSelected='geode';petPanel().pane='skills';petPanel().skill='skill';render();scrollTo(0,0)});
  await check(width+' long name');if(width===393)await shot(p,'geode');
  await p.evaluate(()=>{s=G.fresh('Старт');render()});await check(width+' empty');
 }
 await ctx.close();
 console.log('collection, comparison, skills, gear, belt, book, empty state PASS');
 if(process.argv[3]!=='ui'){await capture(b,url,true);await capture(b,url,false);await offline(b,url)}
}
