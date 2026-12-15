const assert=require('node:assert/strict'),fs=require('node:fs');
const http=require('node:http'),path=require('node:path');
const {chromium,webkit}=require('playwright');
const GAME='summoners-v010c-demo.html';
const launch=engine=>({chromium,webkit})[engine].launch();
const context=(browser,width)=>browser.newContext({viewport:{width,height:852},deviceScaleFactor:2,isMobile:true,hasTouch:true});
async function host(){
 const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.wav':'audio/wav'};
 const srv=http.createServer((req,res)=>{const name=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';if(!/^[a-zA-Z0-9._/-]+$/.test(name)||name.includes('..'))return res.writeHead(404).end();const f=path.join('dist',name);if(!fs.statSync(f,{throwIfNoEntry:false})?.isFile())return res.writeHead(404).end();res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));return {url:'http://127.0.0.1:'+srv.address().port+'/',close:()=>{srv.closeAllConnections();srv.close()}};
}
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
   await p.evaluate(()=>{s.lv=150;s.bosses=G.enemies.filter(e=>e.boss).map(e=>e.id);s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.aura.owned=['fire','astral','arena10'];s.aura.worn='fire';s.aura.arenaWorn='arena10';s.items[s.weapon].plus=20;s=G.load(JSON.stringify(s));if(!s)throw Error('fixture');if(!save())throw Error('save fixture');tab='inventory';render()});
   const info=await p.evaluate(async()=>{
    const catalog=Object.keys(G.Aura.catalog),decoded=[];
    for(const id of catalog){const img=new Image();img.src='assets/auras/'+id+'.png';await img.decode();if(img.naturalWidth!==2304||img.naturalHeight!==208)throw Error('Sheet '+id);decoded.push(id);}
    if(decoded.length!==22)throw Error('Aura catalog');

    const hero=app.querySelector('.ui21-hero-aura'),fx=hero.querySelector('.elemental-aura'),style=getComputedStyle(fx),sheet=new Image();sheet.src='assets/auras/fire.png';await sheet.decode();
    if(sheet.naturalWidth!==2304||sheet.naturalHeight!==208||style.animationName!=='elemental-aura-frames')throw Error('bitmap animation');
    if(!hero.hasAttribute('data-weapon-aura')||getComputedStyle(hero.querySelector('img')).zIndex!=='1')throw Error('layering');
    const h=hero.getBoundingClientRect(),a=fx.getBoundingClientRect();if(h.bottom-a.bottom<h.height*.21||a.height>h.height*.80||a.width<h.width*.95)throw Error('Aura must be raised and widened in inventory');
    if(app.querySelectorAll('.echo-entry .echo-gear-icon').length!==4||document.documentElement.scrollWidth>innerWidth)throw Error('inventory layout');
    render();if(fx!==app.querySelector('.ui21-hero-aura .elemental-aura'))throw Error('repaint reset');
    return {image:[sheet.naturalWidth,sheet.naturalHeight],animation:style.animationName};
   });
   if(width===393)await p.locator('.ui21-hero-figure').screenshot({path:out+'/inventory-fire.png'});
   await p.locator('[data-act="infoOpen:aura/field"]').tap();
   await p.locator('[data-act="auraPreview:astral"]').tap();
   assert(await p.evaluate(()=>!!app.querySelector('.aura-preview [data-elemental-aura="astral"]')&&s.aura.worn==='fire'));
   const geometry=await p.evaluate(async()=>{
    const parent=app.querySelector('.aura-preview-portrait'),img=parent.querySelector('img');await img.decode();
    const p=parent.getBoundingClientRect(),r=img.getBoundingClientRect(),fx=parent.querySelector('.elemental-aura').getBoundingClientRect();
    return {image:r.height,box:p.height,delta:Math.abs(r.top-p.top)+Math.abs(r.bottom-p.bottom),fit:getComputedStyle(img).objectFit,fx:fx.width,clearance:(p.bottom-fx.bottom)/p.height,relativeHeight:fx.height/p.height,overflow:document.documentElement.scrollWidth>innerWidth};
   });
   assert(geometry.delta<=2&&geometry.fit==='contain'&&geometry.fx>=140&&geometry.clearance>=.21&&geometry.relativeHeight<=.80&&!geometry.overflow,JSON.stringify(geometry));
   if(width===393)await p.locator('.aura-preview').screenshot({path:out+'/preview-astral.png'});
   if(width===393)for(const id of ['fire','frost','dragon','death','souls','nature','fracture','light']){
    await p.locator('[data-act="auraPreview:'+id+'"]').tap();
    assert(await p.evaluate(id=>!!app.querySelector('.aura-preview [data-elemental-aura="'+id+'"]')&&s.aura.worn==='fire',id));
    await p.locator('.aura-preview').screenshot({path:out+'/preview-'+id+'.png'});
   }
   await p.locator('[data-act="auraMode:arena"]').tap();
   await p.locator('[data-act="auraPreview:arena10"]').tap();
   assert(await p.evaluate(()=>!!app.querySelector('.aura-preview [data-elemental-aura="arena10"]')&&s.aura.worn==='fire'));
   await p.emulateMedia({reducedMotion:'reduce'});
   assert(await p.evaluate(()=>getComputedStyle(app.querySelector('.aura-preview .elemental-aura')).animationName==='none'));
   await p.emulateMedia({reducedMotion:'no-preference'});
   if(width===393)await p.locator('.aura-preview').screenshot({path:out+'/preview-arena10.png'});
   await p.locator('.info-close').tap();
   await p.evaluate(()=>{tab='hunt';render();act('infoOpen:arena')});
   const duel=p.locator('[data-act^="arenaPlay:"]:not([disabled])').first();
   await duel.tap();
   await p.waitForSelector('.arena-replay .battle-hero [data-elemental-aura="arena10"]');
   assert(await p.evaluate(()=>!app.querySelector('.arena-replay .battle-enemy [data-elemental-aura]')&&s.aura.worn==='fire'));
   if(width===393)await p.locator('.arena-replay .battle-hero .battle-portrait').screenshot({path:out+'/arena-legend.png'});
   await p.locator('[data-act="arenaReplay:back"]').tap();
   await p.locator('.info-close').tap();
   await p.evaluate(()=>{tab='hunt';if(!G.start(s,'eternalking'))throw Error('fixture boss');render()});
   assert(await p.evaluate(()=>!!app.querySelector('.battle-hero [data-elemental-aura="fire"]')&&!app.querySelector('.battle-enemy [data-elemental-aura]')&&document.documentElement.scrollWidth<=innerWidth));
   assert(await p.evaluate(()=>{const h=app.querySelector('.battle-hero .battle-portrait'),a=h.querySelector('.elemental-aura'),r=h.getBoundingClientRect(),f=a.getBoundingClientRect();return (r.bottom-f.bottom)/r.height>=.22&&f.height/r.height<=.80}));
   if(width===393)await p.locator('.battle-hero .battle-portrait').screenshot({path:out+'/battle-fire.png'});
   assert.deepEqual(errors,[]);console.log('PASS',engine,width,info);await c.close();
  }
 }finally{await b.close();await l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
