'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const engine=process.argv[2]||'chromium',browserType={chromium,webkit}[engine];
assert(browserType);
const dist=path.resolve('dist');
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  return res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});
const selector=act=>'button[data-act="'+act+'"]';
const find=(p,act)=>p.locator(selector(act)).first();
async function tap(p,act){
 const b=find(p,act);
 const chain=await b.evaluate(el=>{
  const arr=[];for(let d=el.parentElement;d;d=d.parentElement)if(d.tagName==='DETAILS'&&!d.open&&d.dataset.uiDetail)arr.unshift(d.dataset.uiDetail);
  return arr;
 });
 for(const k of chain)await p.locator(`[data-ui-detail="${k}"] > summary`).tap();
 await b.tap();
}
async function open(p){
 if(!p.url().includes('summoners-v010c-demo.html'))await p.locator('[data-los-text="launch.enter"]').tap();
 await p.locator('#app').waitFor();
}
async function fit(p){
 const span=await p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
 assert.ok(span[1]<=span[0]+1,JSON.stringify(span));
}
async function goMap(p){
 await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');
}
async function rewardFixture(p){
 return p.evaluate(()=>{
  const r=G.Rifts;
  for(const [i,theme] of ['forest','ice','fire'].entries()){
   const id=s.rifts.seq++;s.rifts.stones.push({id,seed:319+i,theme,tier:0,rarity:0,stored:false});
   if(!r.enter(s,id,0))throw Error('fixture admission');
   for(let j=0;j<20&&s.run&&!r.decision(s);j++){
    const q=r.current(s);
    if(['trial','altar','cache'].includes(q.kind))r.choose(s,false);
    else { if(!r.begin(s))throw Error('fixture begin');r.victory(s); }
   }
   if(!r.resolveDecision(s,false))throw Error('fixture bank');
  }
  // Keep the mobile admission test explicitly at L1 despite the fixture's earned experience.
  s.lv=1;s.xp=0;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  if(!r.legendProgress(s).ready||!save())throw Error('no earned unlock');
  render();
  return r.legendProgress(s).count;
 });
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const binary=engine==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH;
 const browser=await browserType.launch({...(binary?{executablePath:binary}:{}),...(engine==='chromium'?{args:['--no-sandbox','--mute-audio']}:{})});
 try{
 for(const [width,id,option] of [[320,'echo','armor'],[393,'duet','alternating'],[430,'borrowed','borrow']]){
  const locale=width===393?'en':'ru',ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:locale==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  const p=await ctx.newPage(),errors=[];p.setDefaultTimeout(9000);p.on('pageerror',e=>{errors.push(String(e));console.error(e.stack)});
  await p.addInitScript(()=>{window.setInterval=()=>0;window.confirm=()=>{throw Error('native confirm blocked in embedded view');};});
  await p.goto(url);await p.locator('[data-los-language]').selectOption(locale);await open(p);
  await p.locator('#create input[name="name"]').fill('Legend Rift QA');await p.locator('#create input[name="name"]').press('Enter');
  await p.locator('.world-hunt').waitFor();await goMap(p);
  assert.equal(await rewardFixture(p),3);
  await tap(p,'riftLegendClaim:'+id);
  const x=await p.evaluate(()=>s.rifts.stones.find(x=>x.legend));
  assert.equal(x.legend,id);
  await tap(p,'riftPick:'+x.id);
  await tap(p,'riftTier:7');
  assert.equal(await p.evaluate(()=>s.lv),1);
  assert.equal(await find(p,'riftEnter:'+x.id+':7').isEnabled(),true,'no admission level gate');
  await p.waitForFunction(id=>{
   const button=document.querySelector('[data-act="riftEnter:'+id+':7"]');
   const dock=document.querySelector('nav'),r=button?.getBoundingClientRect();
   return r&&r.top>=0&&r.bottom<=(dock?.getBoundingClientRect().top??innerHeight)+1;
  },x.id,{timeout:3500});

  assert.equal(await p.locator('[data-act^="riftQueue:'+x.id+':"]').count(),0,'no named stone in standard auto queue');
  await fit(p);
  await tap(p,'riftTier:0');await tap(p,'riftEnter:'+x.id+':0');
  await p.evaluate(()=>{
   const r=G.Rifts;
   for(let n=0;n<16&&!r.legendChoice(s);n++){
    const q=r.current(s);
    if(!q||q.kind==='boss')break;
    if(['altar','cache','trial'].includes(q.kind))r.choose(s,false);
    else {if(!r.begin(s))throw Error('before boss');r.victory(s);}
   }
   if(!r.legendChoice(s)||!save())throw Error('missing named choice');render();
  });
  assert.equal(await p.evaluate(()=>G.Rifts.legendChoice(s).key),id);
  await fit(p);
  await p.reload();await open(p);
  await tap(p,'riftLegendChoose:'+option);
  assert.equal(await p.evaluate(()=>G.Rifts.legendChoice(s)),null);
  await p.reload();await open(p);
  assert.equal(await p.evaluate(()=>G.Rifts.legendChoice(s)),null,'choice persists');
  await fit(p);
  if(width===393){
   await tap(p,'riftQuit');
   await p.locator('.safe-confirm-actions [data-act="safeConfirm:accept"]').tap();
   await p.evaluate(()=>{s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.rifts.legendActs=['forest','ice','fire'];save();render();});
   await tap(p,'riftLegendClaim:echo');
   const m=await p.evaluate(()=>s.rifts.stones.find(x=>x.legend).id);
   await tap(p,'riftPick:'+m);await tap(p,'riftTier:7');await tap(p,'riftEnter:'+m+':7');
   await p.evaluate(()=>{
    const r=G.Rifts;
    for(let n=0;n<16&&!r.legendChoice(s);n++){
     const q=r.current(s);if(!q||q.kind==='boss')break;
     if(['altar','cache','trial'].includes(q.kind))r.choose(s,false);
     else {if(!r.begin(s))throw Error('before final guardian');r.victory(s);}
    }
    if(!r.legendChoice(s))throw Error('missing capstone choice');
    s.combatAuto.enabled=true;s.combatAuto.skills=['bolt'];s.rifts.auto=true;s.rifts.offline=true;
    save();render();
   });
   await tap(p,'riftLegendManual');
   assert.deepEqual(await p.evaluate(()=>[s.rifts.auto,s.rifts.offline,s.combatAuto.enabled,s.combatAuto.skills]),[false,false,false,['bolt']]);
   assert.equal(await find(p,'riftLegendManual').count(),0);
   await p.reload();await open(p);
   assert.deepEqual(await p.evaluate(()=>[s.rifts.auto,s.rifts.offline,s.combatAuto.enabled,s.combatAuto.skills]),[false,false,false,['bolt']]);
   await fit(p);
   console.log(`PASS ${engine} capstone: explicit manual controls persisted, auto-cast selection intact`);
  }
  assert.deepEqual(errors,[]);
  console.log(`PASS ${engine} ${width}px ${locale}: Map, earned ${id}, VIII at level 1, no auto queue, ${option} touch and reload`);
  await ctx.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
