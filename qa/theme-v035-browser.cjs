'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,profile,host,launch,context}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'chromium',out='qa-output/theme-v035/'+engine;
const ids=['legacy','abyss','crimson','emerald','frost','obsidian','phoenix'];
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const l=await host(),browser=await launch(engine);
 try{
  for(const w of [320,393,430]){
   const c=await context(browser,w,1),p=await c.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));localStorage.setItem('summoners-world-fx-v023','off');const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a)});
   await p.goto(l.url+GAME);
   await p.fill('#create [name=name]','Призыватель');
   await p.locator('#create button.primary').tap();
   await p.waitForSelector('.hunt-banner');
   await p.evaluate(hero=>{s=G.load(JSON.stringify(hero));if(!s||!s.aura)throw Error('fixture migration');s.fight=null;s.run=null;s.auto=false;if(!save())throw Error('save fixture');render()},profile());
   const colors=new Set();
   for(const id of ids){
    await p.evaluate(()=>{act('tab:settings');act('era:more:display')});
    const control=p.locator('#game-theme-select');
    await control.waitFor();
    assert.equal(await control.locator('option').count(),7);
    await control.selectOption(id);
    const setting=await p.evaluate(()=>({id:document.documentElement.getAttribute('data-game-theme'),stored:localStorage.getItem('summoners-ui-theme-v035'),value:document.querySelector('#game-theme-select').value,nav:getComputedStyle(document.querySelector('#nav')).backgroundColor}));
    assert.equal(setting.id,id==='legacy'?null:id);assert.equal(setting.stored,id);assert.equal(setting.value,id);colors.add(setting.nav);
    const unchanged=await p.evaluate(id=>{const before=JSON.stringify(s),saved=localStorage.getItem('legacy-summoners-v014');gameThemeApply(id,true);return before===JSON.stringify(s)&&saved===localStorage.getItem('legacy-summoners-v014')},id);
    assert(unchanged,'theme mutated character');
    if(w===393)await p.screenshot({path:out+'/'+id+'-settings.png',animations:'disabled'});
    for(const tabName of ['hunt','inventory','pets','skills','shop','settings']){
     await p.evaluate(name=>act('tab:'+name),tabName);
     await p.waitForFunction(name=>tab===name,tabName);
     const state=await p.evaluate(()=>({width:document.documentElement.scrollWidth,inner:innerWidth,ok:storeOk,theme:gameThemeId,body:app.textContent.trim().length}));
     assert(state.width<=state.inner,JSON.stringify({id,w,tabName,state}));
     assert(state.ok&&state.body&&state.theme===id);
     if(w===393&&['hunt','inventory','pets','skills'].includes(tabName))await p.screenshot({path:out+'/'+id+'-'+tabName+'.png',animations:'disabled'});
    }
   }
   assert.equal(colors.size,7,'navigation colors must differ');
   await p.reload();
   await p.waitForFunction(()=>typeof s!=='undefined'&&s?.lv===150);
   assert.equal(await p.evaluate(()=>gameThemeId),'phoenix');
   await p.evaluate(()=>{act('tab:settings');act('era:more:display')});
   assert.equal(await p.locator('#game-theme-select').inputValue(),'phoenix');
   await p.locator('#game-theme-select').selectOption('legacy');
   assert.equal(await p.evaluate(()=>document.documentElement.hasAttribute('data-game-theme')),false);
   if(w===393){
    await p.evaluate(()=>{tab='hunt';worldPage='field';if(!G.start(s,'eternalking'))throw Error('boss');render()});
    const base=await p.evaluate(()=>{const get=()=>Array.from(app.querySelectorAll('.battle-vital .fill')).map(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).backgroundImage]);return get()});
    assert(base.length>0);
    for(const id of ids){
     const result=await p.evaluate(id=>{gameThemeApply(id);return {vitals:Array.from(app.querySelectorAll('.battle-vital .fill')).map(el=>[getComputedStyle(el).backgroundColor,getComputedStyle(el).backgroundImage]),width:document.documentElement.scrollWidth,inner:innerWidth}},id);
     assert.deepEqual(result.vitals,base);assert(result.width<=result.inner);
     await p.screenshot({path:out+'/'+id+'-battle.png',animations:'disabled'});
    }
   }
   assert.deepEqual(errors,[]);
   console.log('PASS',engine,w,'seven themes, six tabs, persistence, legacy fallback, intact profile');
   await c.close();
  }
 }finally{await browser.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
