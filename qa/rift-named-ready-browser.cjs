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
  await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');
  const shortcut=p.locator('[data-act="riftJump:legend"]'),show=()=>shortcut.evaluate(el=>{
   const style=getComputedStyle(el,'::after');return [style.content,style.width,style.backgroundColor];
  });
  assert.equal((await show())[0],'none');
  await p.evaluate(()=>{s.rifts.legendActs=['forest','ice'];render()});
  assert.equal((await show())[0],'none');
  await p.evaluate(()=>{s.rifts.legendActs.push('fire');if(!save())throw Error('fixture save');render()});
  assert.deepEqual(await show(),['""','7px','rgb(140, 228, 194)']);
  assert.match(await shortcut.getAttribute('aria-label'),lang==='ru'?/Камень готов к получению/:/Stone ready to claim/);
  assert.equal(await shortcut.getAttribute('aria-expanded'),'false');
  await shortcut.tap();
  assert.equal(await shortcut.getAttribute('aria-expanded'),'true');
  await p.evaluate(()=>{
   window.testStones=s.rifts.stones.slice();
   const base=s.rifts.seq;
   for(let i=0;i<G.Rifts.capacity;i++)s.rifts.stones.push({id:base+i,seed:1,rarity:0,tier:0,theme:'forest',stored:false});
   s.rifts.seq+=G.Rifts.capacity;render()
  });
  const claim=p.locator('[data-act^="riftLegendClaim:"]');
  assert(await claim.isDisabled());assert.equal((await show())[0],'none');
  await p.evaluate(()=>{s.rifts.stones=window.testStones;render()});
  assert(await claim.isEnabled());assert.equal((await show())[1],'7px');
  await claim.tap();
  assert.equal((await show())[0],'none');
  assert.equal(await p.evaluate(()=>s.rifts.stones.filter(x=>x.legend).length),1);
  if(process.env.QA_NAMED_LOOT==='1'){
   const label=p.locator('.rift-named-detail .rift-quick-facts .rift-named-label');
   await tap(p,'riftTier:0');
   assert.match(await label.innerText(),lang==='ru'?/Редкий\+/:/Rare\+/);
   await tap(p,'riftTier:3');
   assert.match(await label.innerText(),lang==='ru'?/Эпический\+/:/Epic\+/);
   await p.evaluate(()=>{s.lv=150;s.hp=G.maxHp(s);s.mp=G.maxMp(s);if(!save())throw Error('fixture save');render()});
   await tap(p,'riftTier:6');
   assert.match(await label.innerText(),lang==='ru'?/Легендарный\+/:/Legendary\+/);
   await tap(p,'riftTier:0');
   assert.equal(await label.count(),0,'practice does not promise equipment');
  }
  await p.reload();await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');await shortcut.waitFor();assert.equal((await show())[0],'none');
  await p.evaluate(()=>{
   s.rifts.legendActs=['forest','ice','fire'];s.rifts.stones.find(x=>x.legend).stored=true;render()
  });
  assert.equal((await show())[0],'none','a stored named stone also prevents a claim');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({type,width,lang,states:['0/3','2/3','ready','bag full','claimed','reloaded','held in storage']}));
  await c.close();
 }
 }finally{await browser.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
