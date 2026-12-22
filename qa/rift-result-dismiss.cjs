'use strict';
const assert=require('node:assert/strict');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'webkit',executablePath=process.env.QA_BROWSER_EXECUTABLE;
const tap=(p,a)=>p.locator('button[data-act="'+a+'"]').first().tap();
const snapshot=p=>p.evaluate(()=>[s.gold,s.xp,s.jp,s.cubes,s.armorCubes,[...s.owned],s.rifts.wins,s.rifts.last?.loot]);
async function win(p,legend){await p.evaluate(legend=>{
 const r=G.Rifts;
 s.lv=38;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 if(legend)s.rifts.legendActs=['forest','ice','fire'];
 const x=legend?r.claimLegend(s,'duet'):s.rifts.stones.find(x=>!x.legend&&!x.stored)||r.offer(s,'hunt',30,true);
 if(!x||!r.enter(s,x.id,2))throw Error('fixture enter');
 for(let i=0;s.run&&i<14;i++){
  if(r.decision(s)){if(!r.resolveDecision(s,false))throw Error('bank');continue;}
  if(['trial','altar','cache'].includes(r.current(s).kind)){if(!r.choose(s,false))throw Error('room choice');continue;}
  if(!s.fight&&!r.begin(s))throw Error('fixture begin');
  s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;G.tick(s,()=>.37,.25);
 }
 if(s.run||s.rifts.last?.status!=='Победа'||!save())throw Error('fixture win');
 render();
 },legend)}
(async()=>{
 const l=await host(false),b=await {chromium,webkit}[engine].launch(executablePath?{executablePath}:{});
 try{
 for(const [w,lang,standalone] of [[393,'ru',true],[320,'ru',true],[430,'en',false]]){
  const c=await b.newContext({...devices['iPhone 13'],viewport:{width:w,height:820},locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block'}),p=await c.newPage(),errors=[];
  p.setDefaultTimeout(9500);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(flag=>{
   const t=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:t(cb,ms,...a);
   Object.defineProperty(navigator,'standalone',{value:flag});
   localStorage.setItem('summoners-world-fx-v023','off');
  },standalone);
  await p.goto(l.url+GAME);
  const name=p.locator('#create input[name="name"]');
  await name.fill('Result QA');await name.press('Enter');
  await tap(p,'world:rifts');
  await win(p,true);
  const result=p.locator('.rift-result');
  await result.waitFor();
  await p.reload();assert.equal(await result.count(),0);assert.equal(await p.evaluate(()=>worldPage),'field');await tap(p,'world:rifts');await result.waitFor(); // An unread receipt survives, but must not take over a cold start.
  const before=await snapshot(p);
  assert(before.at(-1)?.gear&&before.at(-2)===1);
  await tap(p,'riftDismiss');assert.equal(await result.count(),0,'did not close immediately');
  await tap(p,'tab:inventory');await tap(p,'tab:hunt');assert.equal(await result.count(),0);
  await p.evaluate(()=>{
   const now=Date.now,prev=s;
   try{Date.now=()=>now()+6500;document.dispatchEvent(new Event('visibilitychange'));}
   finally{Date.now=now;}
   if(s===prev)throw Error('resume did not reconstruct the profile');
  });
  assert.equal(await result.count(),0,'closed report returned after the app resumed');
  assert.deepEqual(await snapshot(p),before,'reward changed after closing or resuming');
  await p.reload();assert.equal(await result.count(),0,'closed report returned after reload');
  assert.deepEqual(await snapshot(p),before);
  await tap(p,'world:rifts');await win(p,false);await result.waitFor();
  assert.equal(await p.evaluate(()=>s.rifts.wins),2);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({engine,w,lang,standalone,closed:true,resume:true,reload:true,rewardsPreserved:true,nextResultVisible:true}));
  await c.close();
 }
 }finally{await b.close();l.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
