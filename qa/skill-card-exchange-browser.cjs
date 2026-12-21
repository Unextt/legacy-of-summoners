'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const type=process.argv[2]||'chromium',binary=process.env.QA_BROWSER_EXECUTABLE;
const btn=(p,a)=>p.locator((a.startsWith('safeConfirm:')?'.safe-confirm-actions ':'')+'button[data-act="'+a+'"]').first(),tap=(p,a)=>btn(p,a).tap();
(async()=>{
 const browser=await {chromium,webkit}[type].launch(binary?{executablePath:binary}:{}),lab=await host(false);
 try{
 for(const [width,lang] of [[320,'ru'],[393,'ru'],[430,'en']]){
  const context=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await context.newPage(),errors=[];
  p.setDefaultTimeout(12000);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{window.setInterval=()=>0;window.confirm=()=>{throw Error('native confirm must not be used')};localStorage.setItem('summoners-world-fx-v023','off')});
  await p.goto(lab.url);await p.locator('[data-los-language]').selectOption(lang);
  await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));
  await p.locator('#create input[name="name"]').fill('Skill card QA');
  await p.locator('#create button.primary').tap();
  await p.evaluate(()=>{
   Object.assign(s,{lv:50,path:'warrior',spec:'ravager',jlv:15,souls:135});
   s.skillCards.arcane[0]=1;s.skillCards.arcane[2]=1;s.skillCards.bolt[2]=2;
   if(!G.equipCard(s,'bolt',3)||!save())throw Error('fixture save');render();
  });
  const open=async()=>{
   await tap(p,'tab:skills');await tap(p,'era:growth:cards');
   await tap(p,'era:skillCardFilter:foreign');
   await p.locator('details[data-ui-detail="era-skillcards-mage"] summary').tap();
   await tap(p,'infoOpen:skill/arcane');await tap(p,'previewCard:3');
  };
  const state=()=>p.evaluate(()=>[s.souls,s.skillCards.arcane.slice(),s.skillCards.bolt.slice(),s.skillEquipped.bolt,s.skillCubes]);
  await open();
  const buy=btn(p,'cardExchange:arcane:3'),dialog=p.locator('[data-safe-confirm="cardExchange"]');
  assert.match(await buy.innerText(),lang==='ru'?/60 энергии душ/:/60 Soul Energy/);
  const old=await state();
  await buy.tap();
  assert.match(await dialog.innerText(),lang==='ru'?/случайную карту изученного навыка \+3/:/random learned skill card at \+3/);
  assert(await dialog.locator('.inv-sheet-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await tap(p,'safeConfirm:cancel');assert.deepEqual(await state(),old);
  await buy.tap();await tap(p,'safeConfirm:accept');
  const next=await state();
  assert.deepEqual(next,[75,[1,0,0,0,0],[0,0,2,0,0],3,old[4]]);
  assert.equal(await buy.count(),0);
  await p.reload();await open();assert.deepEqual(await state(),next);
  await tap(p,'previewCard:1');
  const lower=btn(p,'cardExchange:arcane:1');
  await lower.tap();
  await p.evaluate(()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)throw new DOMException('QA quota','QuotaExceededError');return window.qaSet.call(this,k,v)}});
  await tap(p,'safeConfirm:accept');
  assert.deepEqual(await state(),next);
  await p.evaluate(()=>{Storage.prototype.setItem=window.qaSet});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({type,width,lang,cancel:true,exactPrice:true,rankPreserved:true,saveReload:true,quotaRollback:true}));
  await context.close();
 }
 }finally{await browser.close();lab.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
