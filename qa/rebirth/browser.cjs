const {BASE,T,GAME,key,profile,host,launch,context,ready,stable,seed}=require('./lab.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.argv[2]||'chromium',out='qa-output/rebirth/'+engine;
fs.mkdirSync(out,{recursive:true});
const errors=[],evidence={BASE,engine,widths:{},checks:[]};
function pass(text){console.log('PASS',text);evidence.checks.push(text)}
const watch=p=>p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
async function matrix(b,l){
 for(const w of [320,393,430]){
  const c=await context(b,w,w===393?3:2);
  const p=await c.newPage();watch(p);
  await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));localStorage.setItem('summoners-world-fx-v023','off')});
  await p.goto(l.url+GAME);
  await p.fill('#create [name=name]','Призыватель');
  await p.locator('#create button.primary').tap();
  await p.waitForSelector('.hunt-banner');assert(await p.evaluate(()=>save()&&s.lv===1));
  await p.evaluate(f=>{s=f;s.name='ДлинноеИмяПризывателя';render()},profile());
  const screens=[];console.log(w,'created');
  for(const name of ['inventory','pets','skills','shop','settings','hunt']){
   await p.locator('[data-act="tab:'+name+'"]').last().tap();
   await p.waitForFunction(k=>tab===k,name);
   console.log(w,name);screens.push(await p.evaluate(async()=>{
    await Promise.all([...app.querySelectorAll('img')].map(img=>{img.loading='eager';return img.decode()}));
    if(document.documentElement.scrollWidth>innerWidth||!storeOk)throw Error(tab+' layout/save');
    return [tab,app.querySelectorAll('img').length];
   }));
  }
  await p.evaluate(()=>act('infoOpen:worldmap'));await p.locator('.info-close').first().tap();
  const data=await p.evaluate(async()=>{
   const before=performance.memory?.usedJSHeapSize??null,counts=[];
   for(let i=0;i<60;i++){
    tab=['inventory','pets','hunt'][i%3];render();
    if(i%15===14)counts.push(document.querySelectorAll('*').length);
    if(i%10===0)await new Promise(r=>setTimeout(r,16));
   }
   if(!G.start(s,'eternalking'))throw Error('boss');
   render();const button=app.querySelector('[data-act="cast:bolt"]');
   const top=button.getBoundingClientRect().top;render();
   if(Math.abs(button.getBoundingClientRect().top-top)>1||!button.isConnected)throw Error('skill shift');
   if(document.documentElement.scrollWidth>innerWidth)throw Error('battle overflow');
   return {counts,before,after:performance.memory?.usedJSHeapSize??null,noGraphics:!document.querySelector('.world-gl')};
  });
  assert(data.noGraphics);evidence.widths[w]={screens,data};await p.screenshot({path:out+'/battle-'+w+'.png'});
  // AURA.1: same DOM actor, seven tiers, every +level, no changes to combat layout.
  const aura=await p.evaluate(()=>{
   const item=s.items[s.weapon],before={plus:item.plus,broken:item.broken};
   const actual=[],hero=app.querySelector('.battle-hero .battle-portrait');
   const skill=app.querySelector('[data-act="cast:bolt"]'),top=skill.getBoundingClientRect().top;
   try{
    item.broken=false;
    for(let n=0;n<=20;n++){
     item.plus=n;render();
     const el=app.querySelector('.battle-hero .battle-portrait');
     if(el!==hero||+el.dataset.auraPlus!==n||Math.abs(skill.getBoundingClientRect().top-top)>1)throw Error('Aura layout +'+n);
     if(app.querySelector('.battle-enemy [data-weapon-aura]'))throw Error('Enemy aura');
     actual.push(+el.dataset.weaponAura);
    }
    const original=JSON.stringify(s);
    weaponAuraAttributes(weaponAuraLevel(s));
    if(JSON.stringify(s)!==original)throw Error('Aura mutated profile');
    item.broken=true;render();
    if(hero.hasAttribute('data-weapon-aura'))throw Error('Broken weapon aura');
   }finally{Object.assign(item,before);render()}
   return actual;
  });
  assert.deepEqual(aura,[0,0,0,0,1,1,1,2,2,2,3,3,3,4,4,4,5,5,5,5,6]);
  if(w===393){
   const high=await p.evaluate(async()=>{
    const result=[];
    for(const n of [13,16,20]){
     s.items[s.weapon].plus=n;render();
     const el=app.querySelector('[data-weapon-aura]'),style=getComputedStyle(el,'::after');
     const mask=style.getPropertyValue('--aura-mask').trim();
     const src=mask.match(/data:image\/png;base64,[A-Za-z0-9+/=]+/)?.[0];
     if(!src)throw Error('Missing high-tier raster mask '+n);
     const img=new Image();img.src=src;await img.decode();
     if(img.naturalWidth!==128||img.naturalHeight!==88||style.animationName!=='weapon-aura-ascend')throw Error('High-tier raster dimensions/motion '+n);
     result.push(src);
    }
    return new Set(result).size;
   });
   assert.equal(high,3);
   for(const n of [0,5,8,11,15,18,20]){
    await p.evaluate(n=>{s.items[s.weapon].broken=false;s.items[s.weapon].plus=n;render()},n);
    await p.locator('.battle-hero .battle-portrait').screenshot({path:out+'/aura-plus-'+n+'.png',animations:'disabled'});
   }
   await p.emulateMedia({reducedMotion:'reduce'});
   assert(await p.evaluate(()=>getComputedStyle(app.querySelector('[data-weapon-aura]'),'::after').animationName==='none'));
  }
  pass(w+'px weapon aura levels, broken item, stable combat layout');
  await c.close();pass(w+'px touch, six tabs, modal, 60 switches, graphics off');
 }
}
async function status(p,type='PWA_CACHE_STATUS'){
 return p.evaluate(async type=>{
  const reg=await navigator.serviceWorker.ready;
  return new Promise((ok,fail)=>{
   const channel=new MessageChannel(),timer=setTimeout(()=>fail(Error(type)),120000);
   channel.port1.onmessage=e=>{clearTimeout(timer);ok(e.data)};
   reg.active.postMessage({type},[channel.port2]);
  });
 },type);
}
async function update(p){
 return p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready;
  return new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('SW update timeout')),150000);
   const finish=v=>{clearTimeout(timer);resolve(v)};
   reg.addEventListener('updatefound',()=>{const w=reg.installing;
    w.addEventListener('statechange',()=>{if(['redundant','installed'].includes(w.state))finish(w.state)});
   },{once:true});
   reg.update().catch(e=>finish('rejected:'+e.message));
  });
 });
}
async function upgrade(b,l){
 l.old=true;const c=await context(b,393,2);
 await c.addInitScript(()=>{Date.now=()=>1796900000000;localStorage.setItem('summoners-world-fx-v023','off')});
 let p=await c.newPage();watch(p);await p.goto(l.url);await ready(p);
 assert.equal((await status(p)).version,'V0.24.3');
 await p.goto(l.url+GAME);
 const hero=profile();assert(stable.start(hero,'eternalking'));stable.tick(hero,seed(22),.5);
 await p.evaluate(({key,hero})=>{localStorage.setItem(key,JSON.stringify(hero))},{key,hero});
 pass('V0.24.3 installation + active battle');
 l.old=false;
 for(const fault of ['cut','quota','bad']){
  const initialHits=l.hits;
  l.fail=fault==='cut'?GAME:null;
  l.transform=(name,data)=>{
   if(name==='sw.js')return data+'\n// '+fault+(fault==='quota'?'\nCache.prototype.put=async()=>{throw new DOMException("QA","QuotaExceededError")};':'');
   if(fault==='bad'&&name===GAME)return 'corrupted';
   return data;
  };
  const state=await update(p);assert.equal(state,'redundant',state);
  if(fault==='cut')assert(l.hits>initialHits);
  assert.equal((await status(p)).version,'V0.24.3');
  assert.equal((await p.evaluate(()=>caches.keys())).length,1);
  pass('rejected '+fault+', old cache retained');
 }
 l.fail=null;l.transform=null;
 await l.cut();await p.reload();assert((await p.title()).includes('V0.24.3'));
 // Older normal-load behavior discards a manual fight. Prepare the upgrade from an active session.
 assert(await p.evaluate(hero=>{s=hero;return save()},hero));
 l.blocked=false;assert.equal(await update(p),'installed');
 assert.equal((await status(p)).version,'V0.24.3');assert.equal((await p.evaluate(()=>caches.keys())).length,2);
 pass('waiting worker, old session intact');
 await p.close();await pWait(1400);await l.cut();p=await c.newPage();watch(p);
 await p.goto(l.url);await ready(p);
 const r=await status(p);assert.equal(r.version,'V0.25 RC1');assert.equal(r.count,878);assert(r.complete);
 assert(await p.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
 await p.goto(l.url+GAME);await p.waitForFunction(()=>typeof s!=='undefined'&&s?.fight);
 assert(await p.evaluate(()=>s.fight.id==='eternalking'&&s.lv===150&&storeOk&&journal.backupOk));
 pass('cold offline update, probe rejected, live battle restored');
 await p.evaluate(()=>{
  s.fight=null;s.run=null;s.auto=false;tab='hunt';
  for(const k of ['field','city','dungeon','rifts','boss']){worldPage=k;render();if(!app.textContent.trim())throw Error(k)}
  for(const k of ['worldmap','worldchat','worldmarket','worldrank','arena','petbook']){
   infoStack=[k];render();if(!document.querySelector('.info-close'))throw Error(k);
  }
  infoStack=[];for(const k of ['inventory','pets','shop']){tab=k;render()}
  if(!G.enterDungeon(s,'eternalDungeon')||!G.nextRoom(s)||!save())throw Error('run');
 });
 await p.reload();assert(await p.evaluate(()=>s.run?.id==='eternalDungeon'&&!!s.fight));
 await p.waitForFunction(async()=> (await caches.keys()).length===1,null,{timeout:120000});
 pass('offline features, dungeon recovery and verified retirement');
 l.blocked=false;
 assert.equal(await p.evaluate(async name=>{const cache=await caches.open(name),url=new URL('assets/arena-ranks.webp',location.href).href;await cache.put(url,new Response('bad'));return (await cache.match(url)).text()},r.cache),'bad');
 const invalid=await status(p,'PWA_CACHE_VERIFY');assert.equal(invalid.count,877);
 const repaired=await status(p,'PWA_CACHE_REPAIR');assert.equal(repaired.count,878);assert(repaired.complete);
 pass('SHA-256 corruption detection and repair');
 await p.evaluate(()=>{localStorage.setItem(KEY,'{');s=null});await p.reload();
 assert(await p.evaluate(()=>!s&&localStorage.getItem(KEY)==='{'&&!!journal.candidate()));
 p.once('dialog',d=>d.accept());await p.locator('[data-act="recoverVerified"]').tap();
 assert(await p.evaluate(()=>s?.lv===150&&storeOk));pass('invalid save untouched, explicit recovery');
 await c.close();
}
const pWait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const b=await launch(engine),l=await host();evidence.version=b.version();
 try{
  if(process.argv[3]!=='upgrade')await matrix(b,l);
  if(process.argv[3]!=='matrix')await upgrade(b,l);
  assert.deepEqual(errors,[]);evidence.pass=true;
 }finally{fs.writeFileSync(out+'/browser.json',JSON.stringify({...evidence,errors},null,2)+'\n');l.close();await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
