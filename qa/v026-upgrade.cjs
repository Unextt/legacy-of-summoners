const {T,GAME,key,profile,host,launch,context,ready,seed}=require('./rebirth/lab.cjs');
const {get,loadEngine}=require('./merge-pwa-fixture.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const core34=process.argv.includes('--core34'),aura33=core34||process.argv.includes('--aura33'),loot32=aura33||process.argv.includes('--loot32'),legend=loot32||process.argv.includes('--legend'),obsidian=legend||process.argv.includes('--obsidian'),era=obsidian||process.argv.includes('--era'),hotfix=era||process.argv.includes('--hotfix'),pulse=hotfix||process.argv.includes('--pulse'),previous=core34?'V0.33 RC1':aura33?'V0.32 RC1':loot32?'V0.30 RC1':obsidian?'V0.28 RC1':era?'V0.27.2':hotfix?'V0.27 RC1':pulse?'V0.26.1':'V0.25.1',candidate=core34?'V0.37':aura33?'V0.33 RC1':loot32?'V0.32 RC1':legend?'V0.29 RC1':era?'V0.28 RC1':pulse?'V0.27.2':'V0.26.1',count=core34?1339:aura33?1338:loot32?1293:legend?898:pulse?895:879;
const BASE=core34?'b75b21eb2501d7f6207c5243ed2ea47e7506571d':aura33?'1b716555276976b24e91b592dddc6c65a771e4df':loot32?'473723223081f0f52ad80058ca565d8a8d0b1c6d':legend?'904c1110d9e531301195b8d48338506151e81a2a':obsidian?(process.env.QA_UPGRADE_BASE||'d1908d02cba91c02f318b8c4a399852cc8444166'):era?'872a7e23c5dfb5ff17d52434a9c53e6470a16a52':hotfix?'54c570f473e7f0ab23413f6414cb951b9c545d85':pulse?'7d913423a7f6c9bad84555fe4d8db418070ebf2b':'e49a2eb79ffaa22d336f56ce4dceb62a34211500',stable=loadEngine(get(BASE)),KEY=key;
const engine=process.argv[2]||'chromium',out='qa-output/'+(aura33?'aura-v033-upgrade':pulse?'v027':'v026')+'/'+engine;fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[];
function pass(text){console.log('PASS',text);checks.push(text)}
const watch=p=>p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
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
   let worker=null,done=false;
   const finish=v=>{if(done)return;done=true;clearTimeout(timer);clearInterval(poll);reg.removeEventListener('updatefound',observe);worker?.removeEventListener('statechange',inspect);resolve(v)};
   const inspect=()=>{if(worker&&['redundant','installed','activating','activated'].includes(worker.state))finish(worker.state==='redundant'?'redundant':'installed')};
   const observe=()=>{if(!worker){worker=reg.installing||reg.waiting;if(worker)worker.addEventListener('statechange',inspect)}inspect()};
   const poll=setInterval(observe,50);
   const timer=setTimeout(()=>{if(done)return;done=true;clearInterval(poll);reg.removeEventListener('updatefound',observe);worker?.removeEventListener('statechange',inspect);reject(Error('SW update timeout: '+(worker?.state||'no worker observed')))},150000);
   reg.addEventListener('updatefound',observe);
   reg.update().then(observe).catch(e=>finish('rejected:'+e.message));
  });
 });
}
async function upgrade(b,l,faults=['cut','quota','bad'],complete=true){
 l.old=true;
 if(pulse&&!hotfix)l.transform=(name,data)=>name==='ASSET-CREDITS.md'?get(BASE,name):data;const c=await context(b,393,2);
 await c.addInitScript(()=>{Date.now=()=>1796900000000;localStorage.setItem('summoners-world-fx-v023','off')});
 let p=await c.newPage();watch(p);await p.goto(l.url);await ready(p);
 const installed=await status(p);assert.equal(installed.version,previous);const oldCache=installed.cache;
 await p.goto(l.url+GAME);
 const hero=stable.load(JSON.stringify(profile()));assert(hero);if(core34){hero.aura.owned=['fire'];hero.aura.worn='fire'}assert(stable.start(hero,'eternalking'));stable.tick(hero,seed(22),.5);
 await p.evaluate(({key,hero})=>{localStorage.setItem(key,JSON.stringify(hero))},{key,hero});
 pass(previous+' installation + active battle');
 l.old=false;
 for(const fault of faults){
  console.log('FAULT',fault,'starting');
  const initialHits=l.hits;
  let badServed=0,attempt=0;
  const initialProof=l.quotaProof||0;
  l.fail=fault==='cut'?GAME:null;
  l.transform=(name,data)=>{
   if(name==='sw.js'){
    let source=data.toString('utf8')+'\n// '+fault+' attempt '+attempt;
    if(fault==='quota'){
     const write='await cache.put(key,await valid(reused,entry)?reused:await verifiedResponse(entry));';
     assert(source.includes(write),'Quota fault injection point missing');
     source=source.replace(write,'await fetch(new URL("__qa_quota_proof",self.registration.scope),{cache:"no-store"});throw new DOMException("QA","QuotaExceededError");');
    }
    return source;
   }
   if(fault==='bad'&&name===GAME){badServed++;return 'corrupted';}
   return data;
  };
  const proof=()=>fault==='cut'?l.hits>initialHits:fault==='quota'?(l.quotaProof||0)>initialProof:badServed>0;
  let state;
  // A browser may reject registration.update() rather than expose a redundant worker.
  // Never count that as a fault-test pass without evidence that the actual fault ran.
  for(attempt=1;attempt<=3;attempt++){
   state=await update(p);
   console.log('FAULT result',fault,state,'injected',proof());
   if(state==='installed')throw Error('Faulty worker installed: '+fault+' (injected='+proof()+')');
   if(proof())break;
   if(!state.startsWith('rejected:')&&state!=='redundant')throw Error(state);
   await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.ready;return !r.installing&&!r.waiting},null,{timeout:15000});
  }
  assert(proof(),'Fault not exercised: '+fault+' ('+state+')');
  assert(state==='redundant'||state.startsWith('rejected:'),state);
  const retained=await status(p);assert.equal(retained.version,previous);assert.equal(retained.cache,oldCache);assert(retained.complete);
  // WebKit can deliver the redundant state before CacheStorage changes become visible.
  // Wait for the same strict postcondition, never delete a cache from the test.
  try{await p.waitForFunction(async name=>{const keys=await caches.keys();return keys.length===1&&keys[0]===name},oldCache,{timeout:15000});}
  catch(e){console.error('FAULT',fault,'cache keys',await p.evaluate(()=>caches.keys()));throw e;}
  assert.deepEqual(await p.evaluate(()=>caches.keys()),[oldCache]);
  await p.waitForFunction(async()=>{const r=await navigator.serviceWorker.ready;return !r.installing&&!r.waiting},null,{timeout:15000});
  const verified=await status(p,'PWA_CACHE_VERIFY');assert.equal(verified.cache,oldCache);assert(verified.complete);
  pass('rejected '+fault+', old cache retained');
 }
 l.fail=null;l.transform=null;
 if(!complete){await c.close();return;}
 await l.cut();await p.reload();assert((await p.title()).includes(previous));
 // Older normal-load behavior discards a manual fight. Prepare the upgrade from an active session.
 assert(await p.evaluate(hero=>{s=hero;return save()},hero));
 l.blocked=false;assert.equal(await update(p),'installed');
 assert.equal((await status(p)).version,previous);assert.equal((await p.evaluate(()=>caches.keys())).length,2);
 pass('waiting worker, old session intact');
 await p.close();await pWait(7000);await l.cut();p=await c.newPage();watch(p);
 await p.goto(l.url);await ready(p);
 const r=await status(p);assert.equal(r.version,candidate);assert.notEqual(r.cache,oldCache,'must activate a different cache even for same version label');assert.equal(r.count,count);assert(r.complete);
 assert(await p.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
 await p.goto(l.url+GAME);await p.waitForFunction(()=>typeof s!=='undefined'&&s?.fight);
 assert(await p.evaluate(()=>s.fight.id==='eternalking'&&s.lv===150&&storeOk&&journal.backupOk));
 if(pulse){
  await p.evaluate(()=>{if(!soundOn)toggleSound()});
  assert(await p.evaluate(async()=>{const clips=await Promise.all([...soundBank.values()]);return clips.length===16&&clips.every(x=>x?.duration>0)}));
  pass('16 clips decoded offline');
 }
 pass('cold offline update, probe rejected, live battle restored');
 if(aura33){
  const decoded=await p.evaluate(async core=>{
   if(core){if(s.aura?.worn!=='fire'||!s.aura.owned.includes('fire'))throw Error('Missing equipped aura')}
   else if(!s.aura||s.aura.owned.length||s.aura.worn!==null||s.aura.arenaWorn!==null)throw Error('Legacy aura migration');
   const paths=Object.keys(G.Aura.catalog).flatMap(id=>['assets/auras/'+id+'.png','assets/auras/'+id+'-icon.png']);
   for(let i=0;i<paths.length;i+=8)await Promise.all(paths.slice(i,i+8).map(async url=>{
    const im=new Image();im.src=url;await im.decode();
    const sheet=!url.endsWith('-icon.png');
    if(im.naturalWidth!==(sheet?2304:72)||im.naturalHeight!==(sheet?208:78))throw Error(url);
   }));
   const manifest=await fetch('assets/auras/manifest.json').then(r=>r.json());
   if(manifest.files.length!==44)throw Error('Aura asset manifest');
   s.fight=null;s.run=null;s.auto=false;s.aura.chests=1;
   const result=G.Aura.open(s.aura,.99999,.99);
   if(result.id!=='fracture'||!G.Aura.equip(s.aura,result.id)||!save())throw Error('Offline collection transaction');
   return paths.length;
  },core34);
  assert.equal(decoded,44);
  await p.reload();
  assert(await p.evaluate(()=>s.aura.worn==='fracture'&&s.aura.owned.includes('fracture')&&s.aura.chests===0&&storeOk));
  pass('44 aura images decoded offline, legacy migration and collection persisted');
 }
 if(loot32){
  const decoded=await p.evaluate(async()=>{
   const ids=Object.values(G.gear).filter(g=>g.art32||g.fate);
   const names=Object.keys(G.gear).filter(k=>G.gear[k].art32||G.gear[k].fate);
   const paths=names.map(k=>R10eAssets.gear(G,k)).concat(Object.keys(G.Companions.models).map(k=>'assets/fate/companions/'+k+'.webp'));
   for(let i=0;i<paths.length;i+=16)await Promise.all(paths.slice(i,i+16).map(async path=>{
    const im=new Image();im.src=path;await im.decode();if(!im.naturalWidth||!im.naturalHeight)throw Error(path);
   }));
   return [ids.length,new Set(paths).size];
  });
  assert.deepEqual(decoded,[359,395]);pass('395 LOOT32, FATE and COMP icons decoded with origin disconnected');
 }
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
 await p.evaluate(()=>{s.run=null;s.fight=null;s.auto=false;tab='hunt';worldPage='field';render();act('infoOpen:worldmap')});
 assert.equal(await p.locator('.atlas-pin').count(),14);await p.locator('.atlas-painted').evaluate(x=>x.decode());
 assert(await p.locator('.atlas-painted').evaluate(x=>x.naturalWidth===1060&&x.naturalHeight===1484));
 await p.screenshot({path:out+'/upgraded-offline-map.png'});pass('approved painted map available after actual '+previous+' upgrade');
 l.blocked=false;
 assert.equal(await p.evaluate(async name=>{const cache=await caches.open(name),url=new URL('assets/world-map/world-continent.webp',location.href).href;await cache.put(url,new Response('bad'));return (await cache.match(url)).text()},r.cache),'bad');
 const invalid=await status(p,'PWA_CACHE_VERIFY');assert.equal(invalid.count,count-1);
 const repaired=await status(p,'PWA_CACHE_REPAIR');assert.equal(repaired.count,count);assert(repaired.complete);
 pass('SHA-256 corruption detection and repair');
 await p.evaluate(()=>{localStorage.setItem(KEY,'{');s=null});await p.reload();
 assert(await p.evaluate(()=>!s&&localStorage.getItem(KEY)==='{'&&!!journal.candidate()));
 await p.locator('[data-act="recoverVerified"]').tap();
 await p.locator('.save-import-profile').waitFor({state:'visible'});
 assert(await p.evaluate(()=>!s&&localStorage.getItem(KEY)==='{'),'recovery before confirmation');
 await p.locator('[data-act="safeConfirm:accept"]').tap();
 assert(await p.evaluate(()=>s?.lv===150&&storeOk));pass('invalid save untouched, explicit recovery');
 if(core34){
  const before=await p.evaluate(()=>{if(!save())throw Error('save');return [s.name,s.lv,s.gold,s.jp,s.owned,s.aura]});
  l.old=true;assert.equal(await update(p),'installed');
  await p.close();await pWait(7000);await l.cut();p=await c.newPage();watch(p);
  await p.goto(l.url);await ready(p);
  const back=await status(p,'PWA_CACHE_VERIFY');
  assert.equal(back.version,previous);assert.equal(back.cache,oldCache);assert(back.complete);
  await p.goto(l.url+GAME);
  assert.deepEqual(await p.evaluate(()=>{if(!storeOk||!journal.backupOk)throw Error('rollback');return [s.name,s.lv,s.gold,s.jp,s.owned,s.aura]}),before);
  pass('offline downgrade to V0.33 with candidate profile and verified cache');
 }
 await c.close();
}

const pWait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await launch(engine);try{
 if(process.argv.includes('--isolated-faults')){
  // Independent origins and contexts prevent Chromium from reusing a previous
  // installing worker or a queued update across fault scenarios.
  for(const fault of ['cut','quota','bad']){
   const l=await host(true,BASE);try{await upgrade(b,l,[fault],false)}finally{l.close()}
  }
  const l=await host(true,BASE);try{await upgrade(b,l,[],true)}finally{l.close()}
 }else{
  const l=await host(true,BASE);try{await upgrade(b,l)}finally{l.close()}
 }
 assert.deepEqual(errors,[]);
}finally{fs.writeFileSync(out+'/upgrade.json',JSON.stringify({BASE,engine,checks,errors},null,2)+'\n');await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
