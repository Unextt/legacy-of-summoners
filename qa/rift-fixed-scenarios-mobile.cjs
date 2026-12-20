'use strict';
// Local UI acceptance. Run against the assembled V0.36.8 candidate with QA_SCENARIO_DIST.
const path=require('node:path');
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const {get,loadEngine}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2]||'chromium',browserType={chromium,webkit}[engine];
const dist=path.resolve(process.env.QA_SCENARIO_DIST||'../game/dist'),out=process.env.QA_SCENARIO_SCREENSHOTS;
const binary=engine==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH;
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
const button=(p,a)=>p.locator('button[data-act="'+a+'"]').first();
const tap=(p,a)=>button(p,a).tap();
const text=(p,q)=>p.locator(q).innerText();
const pageGeom=p=>p.evaluate(()=>[innerWidth,document.documentElement.scrollWidth]);
const noOverflow=async p=>{const [w,sw]=await pageGeom(p);assert(sw<=w+1,[w,sw].join(' / '));};
const oldActions='[data-rift-legend-choice],[data-act^="riftLegendChoose:"],[data-act="riftLegendManual"],[data-rift-legend-status]';
const assertNoOld=async p=>assert.equal(await p.locator(oldActions).count(),0);
const enter=async(p,url,locale)=>{
 await p.goto(url);
 await p.locator('[data-los-language]').selectOption(locale);
 await p.locator('[data-los-text="launch.enter"]').tap();
 await p.waitForURL(/\/summoners-v010c-demo\.html/);
 await p.locator('#app').waitFor();
};
const byId=id=>'[data-rift-stone-id="'+id+'"]';
const rows=[
 [320,'ru','echo','Расколотое эхо',['keeper','echo']],
 [393,'en','duet','Two Strikes',['keeperFirst','keeperSecond']],
 [430,'ru','borrowed','Заёмное время',['wave','wave','waveFinal']],
 [393,'ru','reverse','Охота наоборот',['pursuit','wave','return']]
];
function oldFixture(){
 const G=loadEngine(get((process.env.RIFT_SCENARIO_LEGACY_HEAD||require('node:child_process').execFileSync('git',['log','-1','--format=%H','--grep=^Add named Rifts, endgame marks and mobile hall$'],{encoding:'utf8'}).trim()))),r=G.Rifts,s=G.fresh('Legacy choice','shadow');
 s.rifts.legendActs=['forest','ice','fire'];
 const x=r.claimLegend(s,'echo');assert(x);
 assert(r.enter(s,x.id,0));
 for(let step=0;step<12&&!r.legendChoice(s);step++){
  const q=r.current(s);
  if(['trial','altar','cache'].includes(q.kind))assert(r.choose(s,false));
  else {assert(r.begin(s));r.victory(s);}
 }
 assert.equal(r.legendChoice(s)?.key,'echo');assert.equal(s.run.scenario,undefined);
 assert(G.load(JSON.stringify(s)));
 return JSON.stringify(s);
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const browser=await browserType.launch({...(binary?{executablePath:binary}:{}),...(engine==='chromium'?{args:['--no-sandbox','--mute-audio']}:{})});
 try{
 for(const [width,locale,id,name,forms] of rows){
  const c=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:locale==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  try{
   const p=await c.newPage(),errors=[];
   p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));
   await p.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
   await enter(p,url,locale);
   await p.locator('#create input[name="name"]').fill('Fixed Rift QA');
   await p.locator('#create input[name="name"]').press('Enter');
   await p.locator('.world-hunt').waitFor();
   await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');await tap(p,'riftJump:legend');
   await p.evaluate(()=>{
    // Fixture progression only: claim, entry, all stage CTAs and save/reload are real.
    s.rifts.legendActs=['forest','ice','fire'];if(!save())throw Error('fixture save');render();
   });
   const list=p.locator('[data-ui-detail="rift-legend-choices"]');
   if(!await list.evaluate(el=>el.open))await list.locator('summary').tap();
   assert.equal(await list.locator('[data-rift-scenario-card]').count(),4);
   const card=list.locator('[data-rift-scenario-card="'+id+'"]');
   assert.equal(await card.locator('strong').innerText(),name);
   assert((await card.locator('small').innerText()).length>15);
   await tap(p,'riftLegendClaim:'+id);
   const x=await p.evaluate(()=>s.rifts.stones.find(x=>x.legend));
   const stone=p.locator(byId(x.id));
   assert.equal(await stone.locator('h3').innerText(),name);
   assert.equal(await stone.locator('[data-rift-scenario-summary]').count(),1);
   await tap(p,'riftTier:7');
   assert.match(await stone.locator('[data-rift-scenario-mark]').innerText(),/150.*VII/);
   assert(await button(p,'riftEnter:'+x.id+':7').isEnabled(),'no level gate');
   assert.equal(await p.locator('[data-act^="riftQueue:'+x.id+':"]').count(),0);
   await p.evaluate(()=>{s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('mark fixture');render()});
   assert.match(await stone.locator('[data-rift-scenario-mark]').innerText(),/\+1/);
   await p.evaluate(()=>{s.rifts.legendMarks=4;render()});
   assert.match(await stone.locator('[data-rift-scenario-mark]').innerText(),/4\/4/);
   await p.evaluate(()=>{s.rifts.legendMarks=0;if(!save())throw Error('fixture cap');render()});
   await noOverflow(p);
   if(out&&id==='reverse')await p.screenshot({path:path.join(out,engine+'-reverse-card.png'),scale:'css'});
   await tap(p,'riftEnter:'+x.id+':7');
   for(const [i,form] of forms.entries()){
    if(i===1){await p.reload();await p.locator('.rift-strip[data-rift-scenario-form]').waitFor();}
    await assertNoOld(p);
    assert.equal(await p.evaluate(()=>[s.run.scenario,G.Rifts.scenarioStatus(s).stage,G.Rifts.legendChoice(s)].join('|')),['1',i+1,''].join('|'));
    assert.equal(await p.locator('.rift-strip').getAttribute('data-rift-scenario-form'),form);
    const alreadyFighting=await p.locator('.echo-combat').isVisible();
    if(alreadyFighting)assert.equal(form,'echo','only the echo transforms without a new room tap');
    else assert.equal(await button(p,'riftNext').innerText(),locale==='ru'?'Следующий бой':'Next battle');
    await noOverflow(p);
    if(out&&id==='reverse')await p.screenshot({path:path.join(out,engine+'-reverse-'+form+'.png'),scale:'css'});
    if(!alreadyFighting)await tap(p,'riftNext');
    assert(await p.locator('.echo-combat').isVisible());
    await p.evaluate(()=>{
      if(!s.fight)throw Error('stage tap did not start native fight');
      G.Rifts.victory(s);if(!save())throw Error('stage save');render();
    });
   }
   assert.equal(await p.evaluate(()=>s.run),null);
   assert.equal(await p.evaluate(()=>s.rifts.last.loot.legendMarks),1);
   assert.equal(await p.locator('[data-rift-decision]').count(),0);
   assert.match(await text(p,'.rift-result'),locale==='ru'?/Метка разлома ×1/:/Rift mark ×1/);
   assert.deepEqual(errors,[]);
   console.log('PASS',engine,width,locale,id,'Map → Named → card → stage taps; fixed route, reload and mark');
  }finally{await c.close();}
 }
 const c=await browser.newContext({...devices['iPhone 13'],viewport:{width:393,height:844},locale:'ru-RU',serviceWorkers:'block'});
 try{
  const p=await c.newPage(),errs=[];p.setDefaultTimeout(20000);p.on('pageerror',e=>errs.push(String(e)));
  await p.addInitScript(raw=>{
   if(!localStorage.getItem('legacy-summoners-v014'))localStorage.setItem('legacy-summoners-v014',raw);
   window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off');
  },oldFixture());
  await enter(p,url,'ru');
  await p.locator('[data-rift-legend-choice]').waitFor();
  assert.equal(await p.locator('[data-act^="riftLegendChoose:"]').count(),2);
  assert.equal(await p.evaluate(()=>G.Rifts.legendChoice(s).key),'echo');
  await tap(p,'riftLegendChoose:armor');
  await p.reload();await p.locator('[data-rift-legend-status]').waitFor();
  assert.equal(await p.evaluate(()=>G.Rifts.legendStatus(s).choice),'armor');
  assert.deepEqual(errs,[]);
  console.log('PASS',engine,'exact V0.36.7 save retains legacy choice through V0.36.8 entrance and reload');
 }finally{await c.close();}
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
