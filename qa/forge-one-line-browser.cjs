'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const type=process.argv[2]||'chromium',binary=process.env.QA_BROWSER_EXECUTABLE;
const button=(p,a)=>p.locator((a.startsWith('safeConfirm:')?'.safe-confirm-actions ':'')+'button[data-act="'+a+'"]').first(),tap=(p,a)=>button(p,a).tap();
(async()=>{
 const l=await host(false),browser=await {chromium,webkit}[type].launch(binary?{executablePath:binary}:{});
 try{
 for(const [width,lang] of [[320,'ru'],[393,'ru'],[430,'en']]){
  const c=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(11000);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{window.setInterval=()=>0;window.confirm=()=>{throw Error('native confirm must not be used')};localStorage.setItem('summoners-world-fx-v023','off')});
  await p.goto(l.url);await p.locator('[data-los-language]').selectOption(lang);
  await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));
  const name=p.locator('#create input[name="name"]');
  await name.fill('Forge QA');await name.press('Enter');await p.locator('.world-hunt').waitFor();
  const id=await p.evaluate(()=>{
   Object.assign(s,{lv:150,gold:10000,cubes:30,armorCubes:30});s.rifts.legendMarks=4;
   const id=G.grantGear(s,'void_blade'),g=G.gearFor(id),a=s.items[id];
   Object.assign(a,{rarity:4,favorite:true,plus:12,grade:4,stones:['ruby']});
   G.Loot32.seedItem(a,g,'one line browser');if(!save())throw Error('fixture save');render();return id;
  });
  const open=async(pending=false)=>{await tap(p,'tab:inventory');await tap(p,'invOpen:'+id);await tap(p,'forge:'+id);if(!pending)await tap(p,'forgeMode:reforge')};
  const state=()=>p.evaluate(id=>({item:s.items[id],g:s.gold,c:s.cubes,marks:s.rifts.legendMarks}),id);
  await open();
  assert.equal(await button(p,'lootForge:mode:all').count(),0);
  assert.equal(await button(p,'lootForge:offer').count(),0);
  const old=await state();
  await tap(p,'lootForge:line:2');await tap(p,'lootForge:offer');
  const dialog=p.locator('[data-safe-confirm="lootLine"]');assert.doesNotMatch(await dialog.innerText(),lang==='ru'?/только в этой строке/:/only this line/);
  await tap(p,'safeConfirm:cancel');assert.deepEqual(await state(),old);
  await tap(p,'lootForge:offer');await tap(p,'safeConfirm:accept');
  const paid=await state();assert.equal(paid.item.replaceLine,undefined);assert.equal(paid.c,old.c-1);
  assert.deepEqual(paid.item.proposal.filter((_,i)=>i!==2),old.item.lines.filter((_,i)=>i!==2));
  await p.reload();await open(true);assert.deepEqual(await state(),paid);
  await tap(p,'lootForge:keep');
  assert(await button(p,'lootForge:line:0').isEnabled());
  assert.deepEqual((await state()).item.lines,old.item.lines);
  await tap(p,'lootForge:line:0');await tap(p,'lootForge:offer');await tap(p,'safeConfirm:accept');await tap(p,'lootForge:take');
  const rerolled=await state();assert.equal(rerolled.item.replaceLine,undefined);
  assert.notEqual(rerolled.item.lines[0].roll,old.item.lines[0].roll);
  assert.equal(rerolled.item.lines[0].key,old.item.lines[0].key);
  await tap(p,'lootForge:mode:exact');await tap(p,'lootForge:line:2');
  const select=p.locator('select[data-loot-exact]');
  const wanted=await select.locator('option[value]:not([value=""])').first().getAttribute('value');
  await select.selectOption(wanted);await tap(p,'lootForge:offer');
  assert.match(await p.locator('[data-safe-confirm="riftExact"]').innerText(),lang==='ru'?/только в этой строке/:/only this line/);
  await tap(p,'safeConfirm:accept');await tap(p,'lootForge:take');
  const final=await state();assert.equal(final.item.lines[2].key,wanted);assert.equal(final.marks,2);
  assert.equal(final.item.replaceLine,2);assert.equal(final.item.plus,12);
  await tap(p,'lootForge:mode:swap');
  assert(await button(p,'lootForge:line:1').isDisabled());
  await tap(p,'lootForge:mode:roll');
  assert(await button(p,'lootForge:line:1').isEnabled());
  await tap(p,'lootForge:line:1');await tap(p,'lootForge:offer');await tap(p,'safeConfirm:accept');await tap(p,'lootForge:take');
  assert.equal((await state()).item.replaceLine,2);
  assert(await p.locator('.inv-sheet-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({type,width,lang,typeLock:2,valueRerollsOtherLines:true,reload:true}));
  await c.close();
 }
 }finally{await browser.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
