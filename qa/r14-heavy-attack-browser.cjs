const assert=require('node:assert/strict');
const {chromium,webkit}=require('playwright');
const url=process.env.QA_URL||'http://127.0.0.1:8137/';
const scenario=async(browser,width,lang,race)=>{
 const c=await browser.newContext({viewport:{width,height:820},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
 const p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.addInitScript(natural=>{
   Math.random=()=>.5;localStorage.setItem('summoners-world-fx-v023','off');
   const native=window.setInterval.bind(window);
   window.qaCombatTicks=natural;
   window.setInterval=(cb,ms,...a)=>native(ms===250?()=>{if(window.qaCombatTicks)cb(...a)}:cb,ms,...a);
 },width===320);
 await p.goto(url);
 await p.locator('a[href="summoners-v010c-demo.html"]').tap();
 await p.waitForURL(/summoners-v010c-demo/);
 await p.locator('#create [name="name"]').fill('Tutorial QA');
 await p.locator('#create .primary').tap();
 await p.waitForSelector('.world-hunt');
 await p.evaluate(({race,lang})=>{
   s=G.fresh('Tutorial QA',race);s.lv=5;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.potions=2;
   assertRace();s.skill.curse=1;s.skill.drain=1;
   LosI18n.setLanguage(lang);render();
   function assertRace(){if(s.race!==race||!G.canLearn(s,'curse')||G.canLearn(s,'stun'))throw Error('Lv5 fixture')}
 },{race,lang});
 const act=k=>p.locator('[data-act="'+k+'"]').first().tap();
 const cue=p.locator('.heavy-attack-hint');
 const box=p.locator('.echo-casting');
 const highlighted=p.locator('.battle-heavy-counter');
 await act('enemyPick:guard');await act('fight:guard');
 // Isolate the heavy attack race, without touching its scheduler or timing.
 await p.evaluate(()=>{s.fight.heroNext=30;s.fight.enemyNext=30;});
 assert.equal(await cue.count(),0);assert.equal(await highlighted.count(),0);
 if(width===320){
   // Let the actual UI battle clock run from the real world fight action to its real windup.
   await p.waitForSelector('.echo-casting.danger-alert',{timeout:14000});
   await p.evaluate(()=>{window.qaCombatTicks=false});
 }else await p.evaluate(()=>{G.tick(s,()=>.5,7);render()});
 assert.equal(await p.evaluate(()=>s.fight.id),'guard');
 assert((await cue.textContent()).includes(await p.evaluate(()=>displaySkillName(s,'curse'))));
 assert.equal(await highlighted.count(),0);assert.equal(await p.locator('[data-act="cast:stun"]').count(),0);
 const layout=()=>p.evaluate(()=>{const q=document.querySelector('.heavy-attack-hint'),b=q?.getBoundingClientRect(),r=q?.parentElement.getBoundingClientRect();return document.documentElement.scrollWidth<=innerWidth&&(!q||q.scrollWidth<=q.clientWidth&&b.top>=r.top&&b.bottom<=r.bottom)});
 assert(await layout(),width+' guard hint clipped');
 await act('cast:curse');
 const weak=await p.evaluate(()=>{G.tick(s,()=>.5,.5);render();return s.fight.effects.weak>0||s.fight.racial?.poison>0});
 assert(weak,'promised racial skill actually weakens damage before hit');
 assert.match(await cue.textContent(),lang==='ru'?/зелье/:/potion/);
 assert.equal(await highlighted.count(),0);
 // Compare the actual heavy impact using two cloned test states, changing only the racial debuff.
 const [mitigated,full]=await p.evaluate(()=>{
   const withWeak=structuredClone(s),without=structuredClone(s);
   without.fight.effects.weak=0;if(without.fight.racial)without.fight.racial.poison=0;
   for(const z of [withWeak,without]){z.fight.enemyNext=100;z.fight.heroNext=100;G.tick(z,()=>.5,2)}
   return [withWeak.log.find(x=>x.startsWith('Тяжёлая атака:')),without.log.find(x=>x.startsWith('Тяжёлая атака:'))];
 });
 assert(Number(mitigated.match(/\d+/)[0])<Number(full.match(/\d+/)[0]));
 await p.evaluate(()=>{
   s=G.fresh('Tutorial QA',s.race);s.lv=10;s.bosses=['guard'];s.zone=1;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.skill.stun=1;enemySelected='warden';render();
 });
 await act('fight:warden');
 await p.evaluate(()=>{s.fight.enemyNext=100;G.tick(s,()=>.5,7);render()});
 assert.equal(await box.evaluate(e=>e.classList.contains('danger-alert')),true);
 assert.equal(await highlighted.getAttribute('data-act'),'cast:stun');assert(await layout(),width+' interrupt hint clipped');
 assert((await cue.textContent()).includes(await p.evaluate(()=>displaySkillName(s,'stun'))));
 // Run compact negative controls atomically so the live clock cannot race the fixture.
 const data=await p.evaluate(()=>{
   const rec=()=>[document.querySelector('.heavy-attack-hint')?.textContent||'',!!document.querySelector('.battle-heavy-counter')];
   const f=s.fight,mp=s.mp,time=f.telegraph;
   f.cd.stun=4;render();const cd=rec();
   f.cd.stun=0;s.mp=0;render();const mana=rec();
   s.mp=mp;f.telegraph=.25;render();const late=rec();
   f.telegraph=0;render();const noCast=rec();
   f.telegraph=time;s.skill.stun=0;render();const noSkill=rec();
   s.skill.stun=1;f.casting={key:'bolt',left:.75};render();const occupied=rec();
   f.casting=null;f.telegraph=2;render();
   return {cd,mana,late,noCast,noSkill,occupied};
 });
 for(const k of ['cd','mana','late'])assert(data[k][0]&&!data[k][1],k);
 for(const k of ['noCast','noSkill','occupied'])assert.deepEqual(data[k],['',false],k);
 await act('echoBattleOptions');
 assert.equal(await cue.count(),0);assert.equal(await highlighted.count(),0);
 await act('echoBattleOptions');
 await act('cast:stun');
 await p.evaluate(()=>{G.tick(s,()=>.5,.5);render()});
 await p.waitForFunction(()=>s.fight.telegraph===0&&G.getBattleCues(s).some(([k])=>k==='interrupt'));
 assert.equal(await cue.count(),0);assert.equal(await highlighted.count(),0);
 assert.deepEqual(errors,[]);
 console.log('PASS',width,lang,race,'Guard windup'+(width===320?' (live clock)':' (deterministic clock)')+', real mitigation, real Warden interrupt & seven negative cases');
 await c.close();
};
(async()=>{
 const engine=process.argv[2]||'chromium';
 const browser=await ({chromium,webkit}[engine]).launch((engine==='chromium'?process.env.CHROME:process.env.WEBKIT)?{executablePath:engine==='chromium'?process.env.CHROME:process.env.WEBKIT}:undefined);
 try{
  for(const [w,lang,race] of [[320,'ru','shadow'],[393,'en','dawn'],[430,'ru','wild']])await scenario(browser,w,lang,race);
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
