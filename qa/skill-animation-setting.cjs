'use strict';
// Run after npm run build from the repository root:
// QA_BROWSER_EXECUTABLE=/path/to/browser node qa/skill-animation-setting.cjs [chromium|webkit]
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {chromium,webkit,devices}=require('playwright');
const {host,GAME}=require('./rebirth/lab.cjs');
const {get}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2]||'chromium',browserKind={chromium,webkit}[engine];
const baseSha=process.env.QA_BASE_SHA||'be9b8e115c54a694bfff7ca4624dbd065ec33d1c';
const prefKey='summoners-skill-visuals-v0364';
const exe=process.env.QA_BROWSER_EXECUTABLE;
const ability='.hero-ability-fx,.shadow-pilot-bolt';
const firstScript=buf=>buf.toString().match(/<script>([\s\S]*?)<\/script>/)[1];
assert.equal(firstScript(fs.readFileSync(GAME)),firstScript(process.env.QA_BASE_GAME?fs.readFileSync(process.env.QA_BASE_GAME):get(baseSha)),'combat kernel changed');
const act=(p,id)=>p.locator('button[data-act="'+id+'"]:visible').first();
const settings=async p=>{
 await act(p,'tab:settings').tap();
 if(!await act(p,'skillFxToggle').isVisible())await act(p,'era:more:display').tap();
 return act(p,'skillFxToggle');
};
const saveBytes=p=>p.evaluate(()=>localStorage.getItem('legacy-summoners-v014'));
const preference=p=>p.evaluate(k=>localStorage.getItem(k),prefKey);
const start=async p=>p.evaluate(()=>{
 vfxClear();if(s.fight)s.fight=null;
 tab='hunt';worldPage='field';infoStack=[];battleOptions=null;
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 if(!G.start(s,'eternalking'))throw Error('fixture battle not available');
 Object.assign(s.fight,{heroNext:80,petNext:80,enemyNext:80,bossNext:80});
 render();G.vfxObserve(s,true);
});
const cast=async(p,id)=>{
 // Skill marks last only 230–480ms. Record the actual insertions before the
 // tap; the browser can run their removal timers before Playwright resumes.
 await p.evaluate(()=>{
  window.qaCastNodes=[];
  window.qaCastObserver?.disconnect();
  window.qaCastObserver=new MutationObserver(records=>window.qaCastNodes.push(...records.flatMap(r=>[...r.addedNodes])));
  window.qaCastObserver.observe(document.body,{childList:true});
 });
 await act(p,'cast:'+id).tap();
 return p.evaluate(id=>{
  for(let i=0;s.fight.casting&&i<12;i++){G.tick(s,()=>0,.25);render();}
  if(s.fight.cd[id]<=0)throw Error('tap did not cast '+id);
  const observer=window.qaCastObserver;
  const nodes=window.qaCastNodes.concat(observer.takeRecords().flatMap(r=>[...r.addedNodes]));
  observer.disconnect();window.qaCastNodes=[];
  const a=nodes.find(x=>x.matches?.('.hero-ability-fx[data-skill-id="'+id+'"], .shadow-pilot-bolt'));
  return {fx:!!a,number:nodes.some(x=>x.matches?.('.pulse-skill')),tag:nodes.some(x=>x.matches?.('.pulse-cast')),data:a?.dataset.skillId,
   interrupt:nodes.some(x=>x.matches?.('.pulse-interrupt'))};
 },id);
};
(async()=>{
 assert(browserKind,'unexpected browser name');
 const h=await host(),b=await browserKind.launch({...(exe?{executablePath:exe}:{}),...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 try{
  for(const [w,lang,motion] of [[320,'ru','no-preference'],[393,'en','reduce']]){
   const c=await b.newContext({...devices['iPhone 15'],viewport:{width:w,height:852},locale:'ru-RU',serviceWorkers:'block',reducedMotion:motion});
   try{
    await c.addInitScript(()=>{const t=window.setInterval.bind(window);window.setInterval=(cb,ms,...a)=>ms===250?0:t(cb,ms,...a);localStorage.setItem('summoners-world-fx-v023','off');Math.random=()=>.37;});
    const p=await c.newPage(),errs=[];p.setDefaultTimeout(12000);
    p.on('pageerror',e=>errs.push(e.message));
    await p.goto(h.url);
    await p.locator('[data-los-language]').selectOption(lang);
    await p.locator('a[data-los-text="launch.enter"]').tap();
    await p.locator('#create [name="name"]').fill('Skill Graphics QA');
    await p.locator('#create button.primary').tap();
    await p.waitForFunction(()=>typeof s!=='undefined'&&!!s);
    await p.evaluate(()=>{
     Object.assign(s,{lv:150,jlv:50,path:'warrior',spec:'guardian',jp:250000,gold:987654,petMode:'manual',auto:false});
     s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
     for(const id of ['cleave','stun'])if(!G.learn(s,id))throw Error('fixture skill missing '+id);
     if(!G.assignPet(s,G.grantPet(s,'wolf'),'active'))throw Error('fixture pet missing');
     if(!save())throw Error('fixture not saved');
     render();
    });
    let toggle=await settings(p);
    assert.equal(await toggle.getAttribute('aria-label'),lang==='ru'?'Анимации навыков':'Skill animations');
    assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    assert.equal(await preference(p),null);
    assert((await toggle.boundingBox()).height>=44);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),w);
    await act(p,'tab:hunt').tap();
    await start(p);
    assert.deepEqual(await cast(p,'cleave'),{fx:true,number:true,tag:true,data:'cleave',interrupt:false});
    await start(p);
    assert.deepEqual(await cast(p,'bolt'),{fx:true,number:true,tag:true,data:undefined,interrupt:false});
    // Isolate cleanup from render()/battle departure, which normally clears all feedback.
    const cleanup=await p.evaluate(()=>{
     shadowPilotBoltFX();
     vfxLabel('enemy','123','skill',3);
     const recent=document.querySelector('.shadow-pilot-bolt');
     const hero=document.createElement('span');document.body.append(hero);hero.className='hero-ability-fx';
     heroAbilityMarks.push({node:hero,timer:setTimeout(()=>{},60000)});
     const number=document.querySelector('.pulse-skill');
     if(!(hero.isConnected&&recent?.isConnected&&number?.isConnected))throw Error('missing active effects before cleanup');
     const before=localStorage.getItem(KEY),draw=render;
     try{render=()=>{};toggleHeroSkillFx();}
     finally{render=draw;}
     const ok=[!hero.isConnected,!recent.isConnected,number.isConnected,heroAbilityMarks.length===0,localStorage.getItem(KEY)===before];
     toggleHeroSkillFx(); // Return to the default before exercising the real menu tap.
     return ok;
    });
    assert.deepEqual(cleanup,[true,true,true,true,true]);
    await p.evaluate(()=>{s.fight=null;render()});
    toggle=await settings(p);
    const before=await saveBytes(p);
    await toggle.tap();
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    assert.equal(await preference(p),'0');
    assert.equal(await saveBytes(p),before);
    assert.equal(await p.evaluate(()=>vfxEnabled&&collectionFxEnabled),true);
    await p.reload();
    await p.waitForFunction(()=>typeof s!=='undefined'&&s?.gold===987654);
    toggle=await settings(p);
    assert.equal(await toggle.getAttribute('aria-pressed'),'false');
    await act(p,'tab:hunt').tap();
    for(const id of ['cleave','bolt']){
     await start(p);
     assert.deepEqual(await cast(p,id),{fx:false,number:true,tag:true,data:undefined,interrupt:false});
     assert.equal(await p.locator(ability).count(),0);
    }
    await start(p);
    const pet=await p.evaluate(()=>{
     if(!G.petCast(s,()=>.37))throw Error('pet skill rejected');
     render();
     return [!!shadowPilotHalo,!!document.querySelector('.pulse-pet'),heroAbilityMarks.length];
    });
    assert.deepEqual(pet,[true,true,0]);
    const boss=await p.evaluate(()=>{
     s.fight.bossNext=.25;s.fight.telegraph=0;
     G.tick(s,()=>.37,.25);render();
     return [s.fight.telegraph>0,!!document.querySelector('.heavy-attack-hint')];
    });
    assert.deepEqual(boss,[true,true]);
    assert.equal((await cast(p,'stun')).interrupt,true);
    assert.equal(await p.locator(ability).count(),0);
    await p.evaluate(()=>{s.fight=null;render()});
    toggle=await settings(p);
    await toggle.tap();
    assert.equal(await toggle.getAttribute('aria-pressed'),'true');
    assert.equal(await preference(p),'1');
    await act(p,'tab:hunt').tap();await start(p);
    assert.equal((await cast(p,'cleave')).fx,true);
    assert.deepEqual(errs,[]);
    console.log('PASS',engine,w,lang,motion,'launcher → menu, class/race casts, pet/boss/number, immediate cleanup, reload, save bytes');
   }finally{await c.close();}
  }
 }finally{await b.close();h.close();}
})().catch(err=>{console.error(err.stack||err);process.exitCode=1;});
