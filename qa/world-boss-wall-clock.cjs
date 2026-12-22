'use strict';
// Black-box time acceptance: do not override timers/Date or call the combat rules directly.
const assert=require('node:assert/strict');
const {host,GAME}=require('./rebirth/lab.cjs');
const {chromium,webkit,devices}=require('playwright');
const engine=process.argv[2]||'webkit',base='5ca7f3e10a3e021776917e43b5218c98453613c2';
(async()=>{
const l=await host(false,base),b=await {chromium,webkit}[engine].launch({executablePath:process.env.QA_BROWSER_EXECUTABLE||undefined});
try{
 const c=await b.newContext({...devices['iPhone 13'],locale:'ru-RU',viewport:{width:393,height:852},serviceWorkers:'block'}),p=await c.newPage(),error=[];p.setDefaultTimeout(16000);p.on('pageerror',e=>error.push(String(e)));
 await p.goto(l.url);await p.locator('[data-los-text="launch.enter"]').tap();await p.waitForURL(new RegExp(GAME));
 await p.locator('#create input[name=name]').fill('Проба таймера');await p.locator('#create button.primary').tap();
 await p.locator('[data-act="infoOpen:worldboss"]').tap();await p.locator('[data-act^="worldBossStart:"]').tap();
 const time=Date.now();const initial=await p.evaluate(()=>({hp:s.hp,ts:s.fight.worldBoss.startedAt,end:s.fight.worldBoss.endsAt,slot:s.fight.worldBoss.slot}));assert.equal(initial.end-initial.ts,30000);
 await p.locator('.battle-skill[data-act^=cast]:not(:disabled)').first().tap();
 await p.waitForFunction(()=>s.fight&&G.WorldBoss.status(s).damage>0,null,{timeout:10000});
 const mid=await p.evaluate(()=>[s.hp,G.WorldBoss.status(s).damage]);assert.equal(mid[0],initial.hp);
 await p.locator('[data-act^="worldBossClaim:"]').waitFor({timeout:40000});const observed=Date.now()-time;
 assert(observed>27500&&observed<36500,'unexpected wall duration '+observed);
 const summary=await p.evaluate(()=>({damage:s.worldBoss.pending.damage,slot:s.worldBoss.pending.slot,hp:s.hp}));assert(summary.damage>=mid[1]&&summary.slot===initial.slot&&summary.hp===initial.hp);
 await p.locator('[data-act^="worldBossClaim:"]').tap();await p.waitForFunction(()=>s.worldBoss.last.status==='claimed');await p.reload();
 await p.locator('[data-act="infoOpen:worldboss"]').tap();const last=await p.evaluate(()=>s.worldBoss.last);assert.equal(last.slot,initial.slot);assert.equal(last.damage,summary.damage);assert.deepEqual(error,[]);await c.close();console.log(JSON.stringify({engine,elapsedMs:observed,realTouchSkill:true,damage:summary.damage,enteredFromLauncher:true,hpUnchanged:true,reloadedClaim:last.status,errors:error}));
} finally {await b.close();l.close();}
})().catch(e=>{console.error(e);process.exit(1)});
