const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,profile,host,launch,context}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'chromium',out='qa-output/aura-v033/'+engine;
fs.mkdirSync(out,{recursive:true});
(async()=>{
 const l=await host(),b=await launch(engine);
 try{
  for(const width of [320,393,430]){
   const c=await context(b,width,2),p=await c.newPage(),errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));localStorage.setItem('summoners-world-fx-v023','off')});
   await p.goto(l.url+GAME);
   await p.fill('#create [name=name]','Ауры');await p.locator('#create button.primary').tap();
   await p.waitForSelector('.hunt-banner');
   await p.evaluate(f=>{s=G.load(JSON.stringify(f));if(!s)throw Error('fixture');s.aura.owned=['fire','astral','arena10'];s.aura.worn='fire';s.aura.arenaWorn='arena10';s.items[s.weapon].plus=20;tab='inventory';render()},profile());
   const info=await p.evaluate(async()=>{
    const hero=app.querySelector('.ui21-hero-aura'),fx=hero.querySelector('.elemental-aura'),style=getComputedStyle(fx),sheet=new Image();sheet.src='assets/auras/fire.png';await sheet.decode();
    if(sheet.naturalWidth!==2304||sheet.naturalHeight!==208||style.animationName!=='elemental-aura-frames')throw Error('bitmap animation');
    if(!hero.hasAttribute('data-weapon-aura')||getComputedStyle(hero.querySelector('img')).zIndex!=='1')throw Error('layering');
    if(app.querySelectorAll('.echo-entry .echo-gear-icon').length!==4||document.documentElement.scrollWidth>innerWidth)throw Error('inventory layout');
    render();if(fx!==app.querySelector('.ui21-hero-aura .elemental-aura'))throw Error('repaint reset');
    return {image:[sheet.naturalWidth,sheet.naturalHeight],animation:style.animationName};
   });
   await p.locator('[data-act="infoOpen:aura/field"]').tap();
   await p.locator('[data-act="auraPreview:astral"]').tap();
   assert(await p.evaluate(()=>!!app.querySelector('.aura-preview [data-elemental-aura="astral"]')&&s.aura.worn==='fire'));
   if(width===393)await p.locator('.aura-preview').screenshot({path:out+'/preview-astral.png'});
   await p.locator('[data-act="auraMode:arena"]').tap();
   await p.locator('[data-act="auraPreview:arena10"]').tap();
   assert(await p.evaluate(()=>!!app.querySelector('.aura-preview [data-elemental-aura="arena10"]')&&s.aura.worn==='fire'));
   await p.emulateMedia({reducedMotion:'reduce'});
   assert(await p.evaluate(()=>getComputedStyle(app.querySelector('.aura-preview .elemental-aura')).animationName==='none'));
   await p.emulateMedia({reducedMotion:'no-preference'});
   await p.locator('.info-close').tap();
   await p.evaluate(()=>{tab='hunt';if(!G.start(s,'eternalking'))throw Error('fixture boss');render()});
   assert(await p.evaluate(()=>!!app.querySelector('.battle-hero [data-elemental-aura="fire"]')&&!app.querySelector('.battle-enemy [data-elemental-aura]')&&document.documentElement.scrollWidth<=innerWidth));
   if(width===393)await p.locator('.battle-hero .battle-portrait').screenshot({path:out+'/battle-fire.png'});
   assert.deepEqual(errors,[]);console.log('PASS',engine,width,info);await c.close();
  }
 }finally{await b.close();await l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
