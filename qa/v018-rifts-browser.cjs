'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium,webkit,devices}=require('playwright');
const {G,builds,make,stone}=require('./v018-rifts-balance.cjs');
const {GAME,T}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2],type={chromium,webkit}[engine];assert(type);
const root=process.cwd(),out='qa-output/v018';
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const target=new URL(req.url,'http://localhost').pathname;
 const file=path.join(root,target==='/'?'index.html':target);
 if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
 try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}
 catch{res.writeHead(404).end();}
});
const button=(p,act)=>p.locator(`button[data-act="${act}"]`).first();
const click=(p,act)=>button(p,act).click();
const layout=async p=>{
 const x=await p.evaluate(()=>({width:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert(x.scroll<=x.width+1,JSON.stringify(x));
};
const decode=async(p,selector)=>{
 const info=await p.locator(selector).evaluateAll(async nodes=>await Promise.all(nodes.map(async img=>{
  img.loading='eager';await img.decode();return [img.getAttribute('src'),img.naturalWidth];
 })));
 assert(info.length&&info.every(([p,w])=>p.startsWith('assets/')&&w>0),JSON.stringify(info));
 return info.length;
};
async function run(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;
 const browser=await type.launch();
 const report=[];
 try{
  for(const width of [320,393,430]){
   const mobile={...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'};
   const context=await browser.newContext(mobile),errors=[];
   await context.addInitScript(now=>{Date.now=()=>now;window.qaNativeInterval=window.setInterval.bind(window);window.setInterval=()=>0;},T);
   try{
    const page=await context.newPage();
    page.on('pageerror',e=>errors.push(e.message));
    page.on('dialog',dialog=>dialog.accept());
    await page.goto(origin+'/'+GAME);
    const logo=page.locator('.race-entry .menu-emblem');await logo.waitFor();assert(await logo.evaluate(async im=>{await im.decode();return im.naturalWidth===384&&im.naturalHeight===384;}));
    assert.equal(await page.locator('.race-card .race-art img').count(),3);
    // Race emblems are inline SVG resources; retain strict asset-path checks for all other images.
    const raceSymbols=await page.locator('.race-card .race-art img').evaluateAll(async imgs=>Promise.all(imgs.map(async im=>{await im.decode();return {src:im.getAttribute('src'),width:im.naturalWidth,height:im.naturalHeight};})));
    assert(raceSymbols.length===3&&raceSymbols.every(im=>im.src.startsWith('data:image/svg+xml,')&&im.width>0&&im.height>0)&&new Set(raceSymbols.map(im=>im.src)).size===3,'three distinct decoded race symbols must not revert to portraits');
    for(const k of ['shadow','dawn','wild']){
      await page.locator('.race-card[data-race="'+k+'"] .race-card-body').click();
      assert(await page.locator('input[name="race"][value="'+k+'"]').isChecked());
      assert(await page.locator('.race-detail[data-race="'+k+'"]').isVisible());
    }
    await page.locator('.race-card[data-race="shadow"] .race-card-body').click();
    await layout(page);
    if(width===393)await page.screenshot({path:out+'/'+engine+'-393-entry.png',animations:'disabled'});
    await page.locator('[name="name"]').fill('Первый призыватель');
    await page.getByRole('button',{name:'Начать путешествие'}).click();
    // Item frame regression: actual gear slots, all six rarities and item details.
    await click(page,'tab:inventory');
    await click(page,'invpage:gear');
    const slots=page.locator('.inv-cell[class*="inv-q"]');
    assert(await slots.count()>0);
    const frameChecks=await page.evaluate(()=>{
     const verify=(el,i)=>{const a=getComputedStyle(el),b=getComputedStyle(el,'::after'),img=el.querySelector('img.item-frame-art');return !a.backgroundImage.includes('data:image')&&!a.backgroundImage.includes('collection-frames')&&b.backgroundImage.includes('collection-frames/item-'+(i+1)+'.webp')&&a.borderTopColor==='rgba(0, 0, 0, 0)'&&!!img&&getComputedStyle(img).backgroundImage==='none';};
     const real=[...document.querySelectorAll('.inv-cell[class*="inv-q"]')].every(el=>verify(el,Number(el.className.match(/inv-q([0-5])/)[1])));
     const test=document.createElement('div');document.body.append(test);
     for(const cls of ['inv-cell','inv-detail-art'])for(let i=0;i<6;i++){const el=document.createElement('div');el.className=cls+' inv-q'+i;const im=document.createElement('img');im.className='art art-tile item-frame-art item-frame-q'+i;el.append(im);test.append(el);if(!verify(el,i)){test.remove();return false;}}
     test.remove();return real;
    });
    assert(frameChecks,'single approved artwork layer for all equipment rarities');
    // Verify that rarity glow uses the existing artwork layer, is static, and obeys the effect setting.
    const glowChecks=await page.evaluate(()=>{
      const fixture=document.createElement('div');fixture.id='qa-rarity-glow';fixture.style.cssText='display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:5px;padding:8px;max-width:100%;background:#151b23';
      const source=document.querySelector('.inv-cell img.item-frame-art');
      for(let i=0;i<6;i++){const cell=document.createElement('div');cell.className='inv-cell inv-q'+i;const im=source.cloneNode(true);im.className='art art-tile item-frame-art item-frame-q'+i;cell.append(im);fixture.append(cell);}
      document.querySelector('main').append(fixture);
      const nodes=[...fixture.children],wasOff=document.body.classList.contains('collection-fx-off');
      const read=()=>nodes.map(el=>{const a=getComputedStyle(el),b=getComputedStyle(el,'::after');return {filter:b.filter,shadow:a.boxShadow,border:a.borderTopColor,frame:b.backgroundImage,image:getComputedStyle(el.firstElementChild).backgroundImage,animation:b.animationName};});
      document.body.classList.remove('collection-fx-off');const on=read();
      document.body.classList.add('collection-fx-off');const off=read();
      document.body.classList.toggle('collection-fx-off',wasOff);
      const empty=document.querySelector('.inv-cell.inv-empty');
      return {layers:on.every((x,i)=>x.frame.includes('collection-frames/item-'+(i+1)+'.webp')&&x.image==='none'&&x.border==='rgba(0, 0, 0, 0)'),distinct:new Set(on.map(x=>x.filter)).size===6&&on.every(x=>x.filter.includes('drop-shadow')&&x.animation==='none'),disabled:off.every(x=>x.filter==='none'&&x.shadow==='none'),empty:!empty||getComputedStyle(empty,'::after').backgroundImage==='none'};
    });
    for(const k of ['layers','distinct','disabled','empty'])assert(glowChecks[k],k+': '+JSON.stringify(glowChecks));
    if(width===393)await page.locator('#qa-rarity-glow').screenshot({path:out+'/'+engine+'-393-rarity-glow.png',animations:'disabled'});
    await page.evaluate(()=>document.querySelector('#qa-rarity-glow').remove());

    await slots.first().click();
    assert(await page.locator('.inv-detail-art').count()>0);
    assert(await page.locator('.inv-detail-art').first().evaluate(el=>!getComputedStyle(el).backgroundImage.includes('data:image')&&getComputedStyle(el,'::after').backgroundImage.includes('collection-frames/')&&getComputedStyle(el.querySelector('img.item-frame-art')).backgroundImage==='none'));
    if(width===393)await page.screenshot({path:out+'/'+engine+'-393-item-frame.png',animations:'disabled'});
    await page.locator('.inv-sheet-head button[data-act="invClose"]').click();
    assert.equal(await page.locator('.inv-sheet').count(),0);
    if(width===393)await page.screenshot({path:out+'/'+engine+'-393-inventory.png',animations:'disabled'});
    await click(page,'tab:hunt');
    await click(page,'world:rifts');
    assert.equal(await page.locator('.ui21-rift-summary>span').count(),0);assert(await page.locator('.ui21-rift-cover').isVisible());
    assert(await page.getByText('Активность откроется на 18 уровне.').isVisible());
    const profile=make(G,150,builds[4],2,4);
    profile.rifts.highest=6;profile.cubes=200;profile.armorCubes=200;
    for(let i=0;i<6;i++)stone(G,profile,5,i,108662+983*i,i%2?'sky':'ice');
    await page.evaluate(raw=>{s=G.load(raw);if(!s||!save())throw Error('fixture');render();},JSON.stringify(profile));
    assert.equal(await page.locator('.ui21-rift-summary>span').count(),3);
    assert(await page.locator('.ui21-rift-cover').isVisible());
    assert.deepEqual(await page.locator('.ui21-rift-summary>span>b').allTextContents(),await page.evaluate(()=>[(rift.unlockedTier(s)+1)+'/'+rift.levels.length,s.rifts.queue.length+'/3',String(s.rifts.wins)]));
    await layout(page);
    assert.equal(await page.locator('.rift-stone').count(),6);
    const images=await decode(page,'.rift-grid img');
    assert.deepEqual(await page.locator('.rift-grid .rift-frame').evaluateAll(img=>img.map(x=>x.getAttribute('src')).sort()),
     Array.from({length:6},(_,i)=>'assets/collection-frames/item-'+(i+1)+'.webp'));
    await page.locator('select[data-rift=filter]').selectOption('2');
    assert.equal(await page.locator('.rift-stone').count(),1);
    await page.locator('select[data-rift=filter]').selectOption('all');
    await page.locator('select[data-rift=sort]').selectOption('rarity');
    await click(page,'riftPick:6');
    await page.getByText('Модификаторы', {exact:false}).first().click();
    await layout(page);
    if(width===393)await page.screenshot({path:out+'/'+engine+'-393-catalog.png',animations:'disabled'});
    await page.getByText('Перековка',{exact:true}).click();
    await click(page,'riftQuote:6:reroll');
    const before=await page.evaluate(()=>({seed:s.rifts.stones.find(x=>x.id===6).seed,gold:s.gold}));
    await click(page,'riftForge:6:reroll');
    assert(await page.evaluate(before=>s.rifts.stones.find(x=>x.id===6).seed!==before.seed&&s.gold<before.gold,before));
    await click(page,'riftMove:6:store');
    await click(page,'tab:shop');
    await click(page,'shopPage:warehouse');
    assert(await button(page,'riftMove:6:bag').isVisible());
    await click(page,'riftMove:6:bag');
    await click(page,'tab:inventory');
    await click(page,'invpage:rifts');
    assert.equal(await page.locator('.rift-stone').count(),6);
    await click(page,'riftOpen');
    await click(page,'riftPick:6');
    await click(page,'riftEnter:6');
    assert(await page.locator('[data-rift-run]').isVisible());
    await layout(page);
    assert(await page.evaluate(()=>s.run.stone.id===6&&!s.rifts.stones.some(x=>x.id===6)));
    await click(page,'riftNext');
    assert(await page.locator('.combat-panel').isVisible());
    await decode(page,'.scene-backdrop img, .battle-enemy [data-vfx] img');
    await layout(page);
    if(width===393)await page.screenshot({path:out+'/'+engine+'-393-battle.png',animations:'disabled'});
    // Check geometry through the warning, casting and status transitions without altering saves.
    const shifts=await page.evaluate(()=>{
     const f=s.fight,original={telegraph:f.telegraph,casting:f.casting,effects:f.effects,shield:f.shield};
     const geometry=()=>[...document.querySelectorAll('.battle-skill')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.act,r.x,r.y,r.width,r.height];});
     const states=[];
     try{
      f.telegraph=0;f.casting=null;f.effects={};f.shield=0;render();
      const base=geometry();if(!base.length)throw Error('missing skill buttons');
      for(const variant of [{telegraph:9},{telegraph:1,casting:{key:'bolt',left:2}},{effects:{weak:7,stun:4,bleed:5,ward:6,bond:5,r13Accuracy:4,r13Iron:3,r13Frost:2,r13Cast:6,r13Bless:7},shield:12345},{effects:{},shield:0,telegraph:0,casting:null}]){
       Object.assign(f,{telegraph:0,casting:null,effects:{},shield:0},variant);render();
       const now=geometry();states.push(now.length===base.length&&now.every((v,i)=>v[0]===base[i][0]&&v.slice(1).every((n,j)=>Math.abs(n-base[i][j+1])<=1)));
      }
     }finally{Object.assign(f,original);render();}
     return states;
    });
    assert(shifts.length===4&&shifts.every(Boolean),'battle skill geometry shifted: '+JSON.stringify(shifts));


    if(await page.evaluate(()=>typeof vfxDamageKind==='function')){
     const effects=await page.evaluate(()=>{
       const before=JSON.stringify(s),f=s.fight;
       const g=()=>JSON.stringify([...document.querySelectorAll('.battle-skill')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.act,r.x,r.y,r.width,r.height]}));
       const geom=g();vfxClear();render();
       const hit=(source,extra={})=>({fight:f,type:'hit',source,target:'enemy',amount:123,...extra});
       const rows=[hit('hero',{magic:true}),hit('hero',{skillId:'cleave'}),hit('pet',{crit:true})];
       paintBattleVfx(rows);
       const nums=[...document.querySelectorAll('.vfx-float')].map(e=>({classes:e.className,color:getComputedStyle(e).color,size:parseFloat(getComputedStyle(e).fontSize)}));
       const three=nums.length===3&&nums[0].classes.includes('auto')&&nums[1].classes.includes('skill')&&nums[2].classes.includes('pet')&&nums[2].classes.includes('critical')&&new Set(nums.map(n=>n.color)).size===3&&nums[2].size>nums[0].size;
       const noOverlay=!document.querySelector('.v019-fx');
       const noLargeFlash=[...vfxFlashes.keys()].every(el=>!el.matches('.battle-portrait'));
       vfxClear();render();paintBattleVfx([hit('pet')]);const petOnly=vfxFlashes.size===0&&document.querySelector('.vfx-float.pet')!==null;
       vfxClear();render();
       paintBattleVfx([{fight:f,type:'heal',source:'hero',target:'hero',amount:30},{fight:f,type:'shield',source:'hero',target:'hero',amount:20},{fight:f,type:'hit',source:'enemy',target:'hero',amount:10}]);
       const support=['heal','shield','enemy'].every(k=>document.querySelector('.vfx-float.'+k));
       paintBattleVfx(Array.from({length:20},()=>rows[0]));
       const limit=document.querySelectorAll('.vfx-float').length<=6,unchanged=before===JSON.stringify(s),stable=geom===g();
       vfxClear();const cleaned=!document.querySelector('.vfx-float,.v019-fx')&&vfxFlashes.size===0;
       render();const atmos=document.querySelector('.scene-backdrop')?.dataset.atmos;
       return {three,noOverlay,noLargeFlash,petOnly,support,limit,unchanged,stable,cleaned,atmos,nums};
     });
     for(const k of ['three','noOverlay','noLargeFlash','petOnly','support','limit','unchanged','stable','cleaned','atmos'])assert(effects[k],k+': '+JSON.stringify(effects));
    }
    if(await page.evaluate(()=>typeof smoothSync==='function')){
     const report=await page.evaluate(()=>{
       const f=s.fight,original={hp:s.hp,mp:s.mp,heroNext:f.heroNext,cd:f.cd.bolt};
       const hp='.battle-hero .battle-vital .hp',mp='.battle-hero .battle-vital .mp',attack='.battle-hero .battle-timing .fill',cd='[data-act="cast:bolt"]';
       const el=q=>document.querySelector(q),val=(q,k='--smooth-scale')=>parseFloat(el(q).style.getPropertyValue(k));
       const geom=()=>JSON.stringify([...document.querySelectorAll('.battle-skill')].map(e=>{const r=e.getBoundingClientRect();return [e.dataset.act,r.x,r.y,r.width,r.height];}));
       const sample=()=>[val(hp),val(mp),val(attack),val(cd,'--smooth-cd')];
       const result={};
       try{
         s.hp=G.maxHp(s);s.mp=G.maxMp(s);f.heroNext=G.stats(s).interval;f.cd.bolt=G.racialSkill(s,'bolt').cd;
         render();smoothStop();smoothSync();
         const before=sample(),geometry=geom();
         s.hp=Math.floor(G.maxHp(s)*.5);s.mp=Math.floor(G.maxMp(s)*.5);f.heroNext=Math.max(0,f.heroNext-.25);f.cd.bolt=Math.max(.25,f.cd.bolt-.25);
         render();const t=performance.now();for(const row of smoothRows.values())row.at=t;
         const state=JSON.stringify(s),storage=localStorage.getItem(KEY),samples=[];
         for(let i=1;i<=12;i++){smoothFrame(t+i*(200/12)+.001);samples.push(sample());}
         const last=samples.at(-1),first=samples[0];result.samples=samples;
         result.interpolate=before[0]>first[0]&&first[0]>last[0]&&before[1]>first[1]&&first[1]>last[1]&&before[2]<first[2]&&first[2]<last[2]&&before[3]>first[3]&&first[3]>last[3];
         result.target=Math.abs(last[0]-s.hp/G.maxHp(s))<.001&&Math.abs(last[1]-Math.floor(s.mp)/G.maxMp(s))<.001;
         result.unchanged=state===JSON.stringify(s)&&storage===localStorage.getItem(KEY);
         result.disabled=el(cd).disabled;result.geometry=geometry===geom();
         result.cadence=SMOOTH_TARGET_FPS===60&&SMOOTH_DURATION_MS===200;
         f.heroNext=G.stats(s).interval;f.cd.bolt=G.racialSkill(s,'bolt').cd;render();
         result.reset=val(attack)<.001&&Math.abs(val(cd,'--smooth-cd')-1)<.001;
         battleOptions=f;render();result.pause=smoothTimer===null&&smoothRows.size===0&&!el(hp).hasAttribute('data-smooth-gauge');
       }finally{s.hp=original.hp;s.mp=original.mp;f.heroNext=original.heroNext;f.cd.bolt=original.cd;battleOptions=null;smoothStop();render();}
       return result;
     });
     for(const k of ['interpolate','target','unchanged','disabled','geometry','cadence','reset','pause'])assert(report[k],k+': '+JSON.stringify(report));
     await page.emulateMedia({reducedMotion:'reduce'});
     await page.waitForFunction(()=>matchMedia('(prefers-reduced-motion: reduce)').matches&&vfxMotion.matches);
     await page.waitForFunction(()=>{smoothSync();return smoothTimer===null&&smoothRows.size===0;});
     await page.emulateMedia({reducedMotion:'no-preference'});
     await page.waitForFunction(()=>!matchMedia('(prefers-reduced-motion: reduce)').matches&&!vfxMotion.matches);
     await page.evaluate(()=>smoothSync());
     // Same confirmed gauge workload, previous 50ms timer versus production rAF.
     if(width===393){
      const perf=await page.evaluate(async()=>{
       const f=s.fight,original={hp:s.hp,mp:s.mp,heroNext:f.heroNext,cd:f.cd.bolt};
       const nativeFrame=smoothFrame,wait=ms=>new Promise(r=>setTimeout(r,ms));
       const records={timer:[],raf:[]};
       const pct=(sel,prop)=>parseFloat(document.querySelector(sel).style.getPropertyValue(prop));
       const hp=()=>pct('.battle-hero .battle-vital .hp','--smooth-scale');
       try{
        for(let trial=0;trial<3;trial++)for(const mode of (trial%2?['raf','timer']:['timer','raf'])){
         s.hp=G.maxHp(s);s.mp=G.maxMp(s);f.heroNext=G.stats(s).interval;f.cd.bolt=G.racialSkill(s,'bolt').cd;render();smoothStop();smoothSync();
         const values=[],durations=[],stamps=[];
         smoothFrame=function(now=performance.now()){const start=performance.now(),active=nativeFrame(now);durations.push(performance.now()-start);values.push(hp());stamps.push(now);return active;};
         s.hp=Math.floor(G.maxHp(s)*.5);s.mp=Math.floor(G.maxMp(s)*.5);f.heroNext=Math.max(0,f.heroNext-.25);f.cd.bolt=Math.max(.25,f.cd.bolt-.25);
         render();const state=JSON.stringify(s),storage=localStorage.getItem(KEY);
         let handle=null;
         if(mode==='timer'){if(smoothTimer!==null){cancelAnimationFrame(smoothTimer);smoothTimer=null;}handle=qaNativeInterval(()=>smoothFrame(),50);}
         try{
          // CI WebKit can throttle timers/rAF; allow actual completion, not a fixed wall-clock assertion.
          const deadline=performance.now()+2500;
          while(performance.now()<deadline){
           await wait(40);
           if(Math.abs(hp()-s.hp/G.maxHp(s))<.001&&(mode!=='raf'||smoothTimer===null))break;
          }
         }finally{if(handle!==null)clearInterval(handle);}
         const end=hp(),expected=s.hp/G.maxHp(s);
         const settled=mode==='raf'?smoothTimer===null:true;
         const beforeIdle=stamps.length;await wait(80);
         const idle=mode!=='raf'||stamps.length===beforeIdle;
         records[mode].push({calls:stamps.length,distinct:new Set(values.filter(Number.isFinite)).size,meanMs:durations.reduce((a,b)=>a+b,0)/Math.max(1,durations.length),maxMs:Math.max(0,...durations),intervals:stamps.slice(1).map((v,i)=>v-stamps[i]),settled,idle,correct:Math.abs(end-expected)<.001,unchanged:state===JSON.stringify(s)&&storage===localStorage.getItem(KEY)});
         smoothFrame=nativeFrame;smoothStop();
        }
       }finally{smoothFrame=nativeFrame;s.hp=original.hp;s.mp=original.mp;f.heroNext=original.heroNext;f.cd.bolt=original.cd;smoothStop();render();}
       return records;
      });
      for(const row of [...perf.timer,...perf.raf])assert(row.correct&&row.unchanged&&row.calls>0,JSON.stringify(perf));
      for(const row of perf.raf)assert(row.settled&&row.idle&&row.distinct>=1,JSON.stringify(perf));
      fs.writeFileSync(out+'/'+engine+'-smooth-perf.json',JSON.stringify(perf,null,2)+'\n');
      console.log('V0.19.2 comparative visual benchmark '+JSON.stringify(perf));
     }
    }
    const skillGeometry=()=>page.locator('.battle-skill').evaluateAll(nodes=>nodes.map(el=>{const r=el.getBoundingClientRect();return [r.x,r.y,r.width,r.height]}));
    const skillBefore=await skillGeometry();
    await click(page,'cast:bolt');
    const skillAfter=await skillGeometry();
    assert(skillBefore.length===skillAfter.length&&skillAfter.every((v,i)=>v.every((n,j)=>Math.abs(n-skillBefore[i][j])<=1)),'skill geometry shifted on actual cast');
    const battle=await page.evaluate(()=>JSON.parse(JSON.stringify(s.fight)));
    assert(battle.cd.bolt>0);
    await page.reload();
    assert(await page.locator('.combat-panel').isVisible());
    assert.deepEqual(await page.evaluate(()=>s.fight),battle);
    const saved=await page.evaluate(()=>({gold:s.gold,lost:s.rifts.losses,room:s.run.room,bytes:localStorage.getItem(KEY)}));
    await page.evaluate(()=>{const old=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===KEY)throw Error('quota');return old.call(this,k,v)};});
    await click(page,'riftQuit');
    assert(await page.evaluate(saved=>s.run.room===saved.room&&s.gold===saved.gold&&s.rifts.losses===saved.lost&&localStorage.getItem(KEY)===saved.bytes,saved));
    await page.reload();await click(page,'riftQuit');
    assert(await page.getByText('Отступление',{exact:true}).isVisible());
    assert.equal(await page.evaluate(()=>s.rifts.losses),saved.lost+1);
    await layout(page);assert.deepEqual(errors,[]);
    report.push({width,images,layout:'PASS',forge:'PASS',warehouse:'PASS',save:'PASS',quotaRollback:'PASS'});
   }finally{await context.close();}
  }
 }finally{await browser.close();}
 fs.writeFileSync(out+'/'+engine+'-rift-ui.json',JSON.stringify(report,null,2)+'\n');
 console.log(JSON.stringify({engine,report}));
}
run().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
