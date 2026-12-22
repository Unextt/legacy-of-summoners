'use strict';
// Synthetic near-victory profile to cover actual rendered repeat controls without waiting for RNG.
const assert=require('node:assert/strict'),{chromium,webkit,devices}=require('playwright');const {host,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'webkit',base='2ba99cd4003d0a0950f94b601f86bfd4bc29023f';
(async()=>{const l=await host(false,base),b=await {chromium,webkit}[engine].launch({executablePath:process.env.QA_BROWSER||undefined});try{const c=await b.newContext({...devices['iPhone 13'],locale:'ru-RU',viewport:{width:393,height:852},serviceWorkers:'block'}),p=await c.newPage(),errs=[];p.setDefaultTimeout(7500);p.on('pageerror',err=>errs.push(String(err)));await p.addInitScript(()=>{const timer=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);});
await p.goto(l.url);await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));await p.locator('#create input[name=name]').fill('Проба автоохоты');await p.locator('#create button.primary').tap();
const btn=k=>p.locator('[data-act="'+k+'"]:visible').first(),tap=async k=>btn(k).tap();
await p.evaluate(()=>{s=G.fresh('Проба автоохоты');s.lv=15;s.bosses=['guard','warden'];s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.encounterMeta.progress=9;s.echo.rng=6000018;if(!G.start(s,'golem'))throw Error('fixture');s.fight.hp=1;save();render();});
await tap('echoBattleOptions');await tap('auto');assert.equal(await p.evaluate(()=>s.auto),true);await tap('echoBattleOptions');
const tick=async(r=.99)=>p.evaluate(r=>{G.tick(s,()=>r,1);render();},r);await tick();
const snapshot=()=>p.evaluate(()=>[s.fight?.id,!!s.auto,s.fight?.echoMeeting||null,s.fight?.autoEncounter||false,!!s.encounterMeta.pending]);
assert.deepEqual(await snapshot(),['golem',true,'mimic',true,false]);assert((await p.locator('.combat-panel').innerText()).includes('Мимик'));
await p.evaluate(()=>{if(!save())throw Error('save');});await p.reload();await p.locator('.combat-panel').waitFor();assert.deepEqual(await snapshot(),['golem',true,'mimic',true,false]);
const specialKills=await p.evaluate(()=>s.echo.received.meeting);await p.evaluate(()=>{s.fight.hp=1;s.fight.heroNext=.1;s.fight.enemyNext=9;});await tick(.73);assert.deepEqual(await snapshot(),['golem',true,null,false,false]);assert.equal(await p.evaluate(()=>s.echo.received.meeting),specialKills+1);
await tap('echoBattleOptions');await tap('auto');assert.equal(await p.evaluate(()=>s.auto),false);await tap('echoBattleOptions');await p.evaluate(()=>{s.fight.hp=1;s.fight.heroNext=.1;G.tick(s,()=>.73,1);render();});assert.equal(await p.evaluate(()=>s.fight),null);assert.deepEqual(errs,[]);await c.close();console.log(JSON.stringify({engine,realToggle:true,naturalSeededMimic:true,midFightReload:true,rewardOnce:true,sameTargetRestart:true,turnOffStops:true}));
}finally{await b.close();l.close();}})().catch(e=>{console.error(e);process.exit(1)});
