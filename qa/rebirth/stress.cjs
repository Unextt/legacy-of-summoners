const lab=require('./lab.cjs'),{GAME,T,launch,context,host,profile,stats,stable,seed}=lab;
const core=process.argv.includes('--core34'),suite=require('../core-profile.cjs'),BASE=core?suite.BASE:lab.BASE;
const old=process.argv.includes('--before');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.argv[2]||'chromium',out='qa-output/rebirth/'+engine;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const b=await launch(engine),l=await host(old,BASE),c=await context(b,393,core?1:3);
 const p=await c.newPage(),errors=[];
 p.on('pageerror',err=>errors.push(err.message));
 await p.addInitScript(()=>{
  navigator.serviceWorker.register=()=>Promise.reject(Error('stress'));
  localStorage.setItem('summoners-world-fx-v023','low');
  const raw=EventTarget.prototype.addEventListener,remove=EventTarget.prototype.removeEventListener;
  const registry=new Map(),intervals=new Set(),create=setInterval,clear=clearInterval;
  EventTarget.prototype.addEventListener=function(k,fn,...args){
   if(this===document||this===window){if(!registry.has(k))registry.set(k,new Set());registry.get(k).add(fn)}
   return raw.call(this,k,fn,...args);
  };
  EventTarget.prototype.removeEventListener=function(k,fn,...args){if(this===document||this===window)registry.get(k)?.delete(fn);return remove.call(this,k,fn,...args)};
  window.setInterval=(...args)=>{const id=create(...args);intervals.add(id);return id};
  window.clearInterval=id=>{intervals.delete(id);clear(id)};
  window.snapshot=()=>({nodes:document.getElementsByTagName('*').length,gl:document.querySelectorAll('canvas.world-gl').length,
   heap:performance.memory?.usedJSHeapSize??null,listeners:[...registry.values()].reduce((a,v)=>a+v.size,0),
   intervals:intervals.size,fx:WorldFX.inspect()});
 });
 try{
  if(core){
   const {loadEngine,get}=require('../merge-pwa-fixture.cjs');
   const ref=loadEngine(get(BASE)),hero=suite.fixture(ref),samples=[];
   const variant=old?'before':'after',dir=out+'/'+variant;
   fs.mkdirSync(dir,{recursive:true});
   await p.addInitScript(()=>{
    let x=42;
    Math.random=()=>((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296);
    window.qaPaused=true;const original=window.setInterval;
    window.setInterval=(cb,ms,...a)=>original(ms===250?()=>{if(!window.qaPaused)cb(...a)}:cb,ms,...a);
    const t=performance.now();Date.now=()=>1796900000000+(window.qaPaused?0:Math.floor(performance.now()-t));
   });
   await p.goto(l.url+GAME);
   await p.evaluate(hero=>{
    s=G.load(JSON.stringify(hero));if(!s)throw Error('fixture');
    const q=document.createElement('select');q.id='world-quality';q.add(new Option('off','off'));document.body.append(q);q.dispatchEvent(new Event('change',{bubbles:true}));q.remove();
   },hero);
   const css=await p.addStyleTag({content:'*,*::before,*::after{animation-play-state:paused!important;transition:none!important}'});
   for(const view of ['hunt','inventory','pets','skills','battle']){
    await p.evaluate(async view=>{
     tab=view==='battle'?'hunt':view;
     if(view==='battle'&&!G.start(s,'eternalking'))throw Error(view);
     render();smoothStop();scrollTo(0,0);
     await document.fonts.ready;
     await Promise.all([...app.querySelectorAll('img')].map(img=>{img.loading='eager';return img.decode()}));
     if(tab==='inventory')centerGearIcons();
     if(document.documentElement.scrollWidth>innerWidth)throw Error(view+' overflow');
    },view);
    await p.screenshot({path:dir+'/'+view+'.png'});
   }
   await css.evaluate(x=>x.remove());
   if(engine==='chromium'&&!process.argv.includes('--shots-only')){
    await p.evaluate(hero=>{
     const q=document.createElement('select');q.id='world-quality';q.add(new Option('low','low'));document.body.append(q);q.dispatchEvent(new Event('change',{bubbles:true}));q.remove();
     s=G.load(JSON.stringify(hero));tab='hunt';
     if(!G.startOfflineHunt(s,'eternalknight').ok||!save())throw Error('farm');
     window.qaPaused=false;last=performance.now();render();
    },hero);
    const start=performance.now();
    for(let i=0;i<=6;i++){
     if(i)await p.waitForTimeout(30000);
     const row=await p.evaluate(i=>{
      for(let n=0;n<6;n++){tab='inventory';render();tab='pets';render();tab='hunt';render()}
      if(i===3){
       window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
       window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
      }
      const {nodes,gl,heap,listeners,intervals}=snapshot();
      if(!storeOk||!journal.read(storageBytes))throw Error('persistence');
      return {nodes,gl,heap,listeners,intervals,kills:s.kills,fighting:!!s.fight,fx:document.querySelectorAll('.pulse-float').length};
     },i);
     row.seconds=Math.round((performance.now()-start)/1000);
     samples.push(row);console.log('SESSION',variant,JSON.stringify(row));
    }
    assert(samples.every(v=>v.gl<=1&&v.listeners===samples[0].listeners&&v.intervals===samples[0].intervals));
    assert(samples.at(-1).kills>samples[0].kills);
    fs.writeFileSync(dir+'/session.json',JSON.stringify(samples,null,2));
   }
   assert.deepEqual(errors,[]);return;
  }
  const result={BASE,engine,browser:b.version(),dpr:3};
  await p.goto(l.url+GAME+'#dev-v025-telemetry');
  const big=profile();for(let i=big.owned.length;i<stable.ITEM_LIMIT;i++)assert(stable.grantGear(big,'staff',seed(i)));
  result.items=big.owned.length;
  await p.evaluate(hero=>{s=hero;G.start(s,'eternalking');render()},big);
  await p.waitForSelector('.world-gl[data-painted]');
  await p.setViewportSize({width:852,height:393});await p.waitForTimeout(300);
  await p.setViewportSize({width:393,height:852});
  result.loss=await p.evaluate(()=>{
   const canvas=document.querySelector('.world-gl'),gl=canvas.getContext('webgl'),ext=gl.getExtension('WEBGL_lose_context');
   if(!ext)return false;ext.loseContext();return true;
  });
  if(result.loss){
   await p.waitForSelector('.world-film[data-painted]');
   await p.evaluate(()=>{tab='inventory';render()});await p.waitForTimeout(200);
   await p.evaluate(()=>{tab='hunt';render()});await p.waitForSelector('.world-gl[data-painted]');
   result.recreated=true;
  }
  result.resume=await p.evaluate(async()=>{
   window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));
   const paused=!WorldFX.inspect().active;window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));
   return paused&&storeOk&&!!s.fight;
  });
  assert(result.resume);
  result.samples=await p.evaluate(async hero=>{
   const samples=[];
   for(let i=0;i<36;i++){
    s=structuredClone(hero);G.start(s,i%2?'eternalking':'eternalshade');tab='hunt';render();
    for(let n=0;n<20&&s.fight;n++){
     G.cast(s,s.farm.skills[n%s.farm.skills.length],()=>.42);G.petCast(s,()=>.42);G.tick(s,()=>.42,.25);
    }
    if(!save()||!journal.read(storageBytes))throw Error('save round trip');
    if(i%6===5)await new Promise(r=>setTimeout(r,150));
    G.retreat(s);tab='inventory';render();tab='pets';render();
    if(i%6===5)samples.push(snapshot());
    await new Promise(r=>setTimeout(r,10));
   }
   return samples;
  },big);
  assert(result.samples.every(v=>v.gl<=1&&v.listeners===result.samples[0].listeners&&v.intervals===result.samples[0].intervals));
  console.log('lifecycle PASS',result.loss,result.samples.at(-1));
  const farm=profile();assert(stable.startOfflineHunt(farm,'rat').ok);stable.checkpoint(farm,T);
  result.worker=await p.evaluate(async({bytes,T})=>{
   const worker=new Worker('./qa/rebirth/worker.mjs',{type:'module'}),runs=[];
   const remote=seconds=>new Promise((resolve,reject)=>{
    worker.onmessage=e=>resolve(e.data);worker.onerror=e=>reject(Error(e.message||'worker blocked'));
    worker.postMessage({bytes,T,seconds});
   });
   for(const seconds of [60,60,60,60,G.OFFLINE_LIMIT]){
    const a=performance.now(),answer=await remote(seconds),b=performance.now();
    const q=G.load(bytes);let n=42;
    const report=G.settleOffline(q,T+seconds*1000,()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296));
    const local=JSON.stringify([q,report]),end=performance.now();
    if(local!==answer)throw Error('worker mismatch');
    runs.push({seconds,roundTrip:b-a,local:end-b,simulated:report.simulated,kills:report.kills,bytes:local.length});
   }
   worker.terminate();return runs;
  },{bytes:JSON.stringify(farm),T});
  const warm=result.worker.slice(1,4);
  result.medians={worker:stats(warm.map(v=>v.roundTrip)),main:stats(warm.map(v=>v.local))};
  assert.deepEqual(errors,[]);console.log(result.worker);
  fs.writeFileSync(out+'/stress.json',JSON.stringify(result,null,2)+'\n');
 }finally{await b.close();l.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
