'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const type=process.argv[2]||'chromium',binary=process.env.QA_BROWSER_EXECUTABLE;
const tap=(p,a)=>p.locator('button[data-act="'+a+'"]').first().tap();
(async()=>{
 const l=await host(false),browser=await {chromium,webkit}[type].launch(binary?{executablePath:binary}:{});
 try{
 for(const [width,lang] of [[320,'ru'],[393,'ru'],[430,'en']]){
  const c=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(11000);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{window.setInterval=()=>0;localStorage.setItem('summoners-world-fx-v023','off')});
  await p.goto(l.url);await p.locator('[data-los-language]').selectOption(lang);
  await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));
  const name=p.locator('#create input[name="name"]');
  await name.fill('Guardian QA');await name.press('Enter');await p.locator('.world-hunt').waitFor();
  await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');await tap(p,'riftStarter');
  const facts=p.locator('.rift-quick-warning');
  assert.match(await facts.innerText(),/5/);
  const id=await p.evaluate(()=>s.rifts.stones[0].id);
  await tap(p,'riftTier:0');await tap(p,'riftEnter:'+id+':0');
  // Reach decision deterministically; the separate engine test plays all these fights.
  await p.evaluate(()=>{
   for(let i=0;i<10&&s.run&&!G.Rifts.decision(s);i++){
    const row=G.Rifts.current(s);
    if(['altar','cache','trial'].includes(row.kind)){G.Rifts.choose(s,false);continue;}
    if(!G.Rifts.begin(s))throw Error('test phase could not start');
    if(row.kind==='boss'&&s.fight.maxHp!==G.enemies.find(e=>e.id==='guard').hp)throw Error('unstable guardian stats');
    G.Rifts.victory(s);
   }
   if(!save())throw Error('fixture save');render();
  });
  const button=p.locator('[data-act="riftDecision:risk"]');
  await button.tap();
  assert.equal(await p.evaluate(()=>s.run.phase),'surge');
  await p.evaluate(()=>{G.tick(s,()=>.37,.75);if(!save())throw Error('wager save');render()});
  await p.locator('.echo-casting.danger-alert').waitFor();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await p.reload();await p.locator('.echo-casting.danger-alert').waitFor();
  assert.equal(await p.evaluate(()=>[s.run.phase,s.fight.maxHp].join()),'surge,632');
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({type,width,lang,tierOneAccessible:true,realWagerTap:true,earlyWarning:true,reload:true}));
  await c.close();
 }
 }finally{await browser.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
