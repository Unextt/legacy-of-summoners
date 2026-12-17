const {profile,host,launch,context,GAME,stats}=require('./rebirth/lab.cjs');
const assert=require('node:assert/strict'),fs=require('node:fs');
const engine=process.argv[2]||'chromium',out='qa-output/v027/'+engine;
fs.mkdirSync(out,{recursive:true});
const errors=[],checks=[];
const base='7d913423a7f6c9bad84555fe4d8db418070ebf2b';
async function sample(b,l,width,old){
 l.old=old;
 const c=await context(b,width,1),p=await c.newPage();
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.addInitScript(()=>{
  navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));
  const timer=window.setInterval;
  window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);
  localStorage.setItem('summoners-art-sound-v0131','1');
  Date.now=()=>1796900000000;
 });
 await p.goto(l.url+GAME);
 const shot=async n=>p.screenshot({path:out+'/'+width+'-'+n+'.png'});
 await p.evaluate(x=>{
  s=G.load(JSON.stringify(x));s.name='Александр';s.petMode='manual';tab='hunt';
  s.items[s.weapon].plus=16;
  const id=G.grantPet(s,'wolf');
  if(!G.Echo.setSecond(s,id))throw Error('second pet');
  s.pets[id].lv=100;s.pets[id].stage=3;
  s.combatAuto={enabled:false,skills:['drain','bolt']};
  if(!G.start(s,'eternalking'))throw Error('start');
  render();
 },profile(150,11));
 await p.evaluate(async()=>Promise.all([...app.querySelectorAll('.combat img')].map(x=>x.decode())));
 const shape=()=>p.evaluate(()=>{
  const rect=sel=>document.querySelector(sel).getBoundingClientRect();
  const three=Array.from(document.querySelectorAll('.echo-battle-pet img'),x=>x.getAttribute('src'));
  return {overflow:document.documentElement.scrollWidth-innerWidth,bar:rect('.battle-skill-bar').y,actions:rect('.battle-actions').bottom,nav:rect('#nav').top,
   pets:three,aura:document.querySelector('[data-vfx="hero"]').dataset.auraPlus};
 });
 const geom=await shape();
 assert.equal(geom.overflow,0);assert.equal(geom.aura,'16');assert.equal(geom.pets.length,2);
 assert(geom.pets.every(x=>x.endsWith('.webp')),JSON.stringify(geom));
 assert(geom.actions<=geom.nav+1,JSON.stringify(geom));
 await shot(old?'before':'ready');
 const bench=await p.evaluate(()=>{
  const ms=[];
  const fight=JSON.stringify(s);
  for(let i=0;i<70;i++){
   if(!s.fight){s=JSON.parse(fight);render()}
   const start=performance.now();G.tick(s,()=>.46,.25);render();void app.offsetHeight;
   if(i>=10)ms.push(performance.now()-start);
  }
  s=JSON.parse(fight);render();
  return ms;
 });
 const data={width,old,geom,tickRenderMs:stats(bench)};
 checks.push(data);console.log(JSON.stringify(data));
 if(old){await c.close();return}
 const tap=act=>p.locator(act==='infoClose'?'.info-close':'[data-act="'+act+'"]').first().tap({timeout:4000});
 await tap('cast:bolt');
 // Read transient DOM in the same turn. Screenshot encoding can outlast the animation.
 const floats=await p.evaluate(()=>{
  G.tick(s,()=>.001,1);render();
  return [...document.querySelectorAll('.pulse-float')].map(x=>[x.textContent,x.className]);
 });
 await p.waitForTimeout(140);
 await shot('hit');
 console.log(floats);
 assert(floats.some(x=>x[1].includes('critical')));assert(floats.every(x=>!/^[-−]/.test(x[0])));
 assert.equal(geom.bar,(await shape()).bar);
 await p.waitForFunction(()=>audioCtx?.state==='running'&&soundBank.size===16,null,{timeout:5000});
 const soundCheck=await p.evaluate(async()=>{
  const list=await Promise.all([...soundBank.values()]);
  if(!list.every(b=>b&&b.duration>.07&&b.getChannelData(0).some(x=>Math.abs(x)>.05)))throw Error('decode');
  soundStop();
  for(const name of pulseClips)await sound(name,5);
  const max=voices.size;
  toggleSound();await sound('win');const muted=voices.size;
  toggleSound();await sound('heavy',5);
  Object.defineProperty(document,'hidden',{value:true,configurable:true});
  document.dispatchEvent(new Event('visibilitychange'));const hidden=voices.size;
  delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));
  return {max,muted,hidden,clips:list.length};
 });
 assert.deepEqual(soundCheck,{max:3,muted:0,hidden:0,clips:16});
 data.soundCheck=soundCheck;
 await tap('petcast');await tap('echoSupport');
 assert(await p.evaluate(()=>{
  G.tick(s,()=>.35,6.25);render();
  return !!document.querySelector('.pulse-cast.pulse-enemy');
 }));
 await p.waitForTimeout(210);
 await shot('boss');
 await tap('cast:stun');assert(await p.evaluate(()=>{G.tick(s,()=>.35,.5);render();return !!document.querySelector('.pulse-float.pulse-interrupt')}));
 await p.waitForTimeout(130);
 await shot('interrupt');
 await p.evaluate(()=>{G.tick(s,()=>.45,3);render()});
 await tap('infoOpen:meter');await shot('meter');
 assert(await p.locator('.pulse-ledger').count()===2);
 await tap('infoClose');await tap('echoBattleOptions');await tap('infoOpen:autoskills');
 await tap('combatAuto:profile:boss');await tap('combatAuto:bolt');await tap('combatAuto:drain');
 await tap('combatAuto:up:drain');await tap('combatAuto:toggle');
 await shot('auto');
 assert(await p.evaluate(()=>G.load(localStorage.getItem(KEY))?.combatAuto.skills.join()==='drain,bolt'&&s.combatAuto.active==='boss'&&s.combatAuto.enabled));
 assert(await p.evaluate(()=>document.querySelector('.info-body').scrollWidth<=document.querySelector('.info-body').clientWidth+1));
 await tap('infoClose');await tap('echoBattleOptions');
 await p.emulateMedia({reducedMotion:'reduce'});
 await p.waitForFunction(()=>vfxMotion.matches&&!vfxReactions.size,null,{timeout:3500});
 // R1.3 bosses can end the earlier combat before this independent VFX check.
 // Fresh legal encounters verify actual damage, even when the fight finishes.
 const freshVfxBattle=()=>p.evaluate(x=>{
  s=G.load(JSON.stringify(x));s.auto=false;s.combatAuto.enabled=false;tab='hunt';infoStack=[];
  if(!G.start(s,'eternalking'))throw Error('VFX battle fixture');
  render();
 },profile(150,11));
 await freshVfxBattle();
 assert(await p.evaluate(()=>{
  const t=G.battleReport(s).current.total;
  G.tick(s,()=>.35,1.5);render();
  const report=G.battleReport(s),meter=report.current||report.last;
  return meter?.id==='eternalking'&&meter.total>t&&!vfxReactions.size&&[...document.querySelectorAll('.pulse-float')].every(x=>!x.getAnimations().length)
 }));
 await freshVfxBattle();
 assert(await p.evaluate(()=>{
  const t=G.battleReport(s).current.total;
  toggleVfx();G.tick(s,()=>.4,4);render();
  const report=G.battleReport(s),meter=report.current||report.last;
  return !document.querySelector('.pulse-float')&&meter?.id==='eternalking'&&meter.total>t;
 }));
 if(width===393){
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{G.retreat(s);toggleVfx();tab='settings';render()});
  await p.locator('#battle-volume').fill('26');
  assert(await p.evaluate(()=>Math.abs(soundMaster.gain.value-.26)<.001&&localStorage.getItem('summoners-pulse-volume')==='26'));
  await p.evaluate(()=>{act('infoOpen:arena')});
  await p.locator('[data-act^="arenaPlay:"]').first().tap({timeout:5000});
  await p.waitForTimeout(720);await shot('arena');
  await tap('arenaReplay:skip');
  assert(await p.evaluate(()=>G.battleReport(s).last.id==='arena'&&G.battleReport(s).last.total>0));
  const result=await p.evaluate(()=>G.battleReport(s).last);
  await tap('arenaReplay:repeat');await tap('arenaReplay:skip');
  assert.deepEqual(await p.evaluate(()=>G.battleReport(s).last),result);
 }
 // Regression: a lethal hit must immediately remove the defeated portrait.
 await p.emulateMedia({reducedMotion:'no-preference'});
 await p.waitForFunction(()=>!vfxMotion.matches,null,{timeout:3500});
 const death=await p.evaluate(x=>{
  s=G.load(JSON.stringify(x));s.auto=false;s.combatAuto.enabled=false;tab='hunt';infoStack=[];vfxEnabled=true;
  if(!G.start(s,'rat'))throw Error('death fixture');
  s.fight.hp=1;render();
  // Finishing labels are intentionally not painted for off-screen enemies.
  // Ensure the test starts with the enemy on screen after previous modal tests.
  const anchor=vfxAnchor('enemy');
  if(!anchor)throw Error('missing enemy anchor');
  anchor.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'});
  const rect=anchor.getBoundingClientRect();
  if(rect.bottom<0||rect.top>innerHeight)throw Error('enemy outside viewport');
  G.tick(s,()=>0,1);render();
  const end=vfxNodes.get('end')?.el;
  return {ended:!s.fight,clone:!!document.querySelector('.pulse-farewell'),final:!!end?.matches('.pulse-float')&&!end.querySelector('img')};
 },profile(150,11));
 assert.deepEqual(death,{ended:true,clone:false,final:true});
 // Verify the visible item bounds, equipment and bag alignment, plus the same aura at +16.
 await p.evaluate(x=>{s=G.load(JSON.stringify(x));s.fight=null;s.run=null;s.items[s.weapon].plus=16;tab='inventory';inventoryPage='gear';gearFilter='all';render()},profile(150,11));
 await p.evaluate(async()=>{for(const im of document.querySelectorAll(gearIconSelector)){im.loading='eager';await im.decode().catch(()=>{});}await centerGearIcons();});
 const centered=await p.evaluate(()=>{
  const aura=document.querySelector('.ui21-hero-aura'),imgs=[...document.querySelectorAll('.inv-cell > img.item-frame-art')];
  let maxDelta=0,worst=null;
  for(const im of imgs){
   if(!im.naturalWidth||!im.classList.contains('art-png'))continue;
   const scale=96/Math.max(im.naturalWidth,im.naturalHeight),w=Math.max(1,Math.round(im.naturalWidth*scale)),h=Math.max(1,Math.round(im.naturalHeight*scale));
   const can=document.createElement('canvas');can.width=w;can.height=h;const c=can.getContext('2d',{willReadFrequently:true});c.drawImage(im,0,0,w,h);
   const d=c.getImageData(0,0,w,h).data;let x0=w,x1=-1,y0=h,y1=-1,number=0;
   for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(d[(y*w+x)*4+3]>=48){x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y);number++;}
   if(number<=8)continue;
   const r=im.getBoundingClientRect(),parent=im.parentElement.getBoundingClientRect(),fit=Math.min(r.width/w,r.height/h);
   const cx=r.x+r.width/2+((x0+x1+1)/2-w/2)*fit,cy=r.y+r.height/2+((y0+y1+1)/2-h/2)*fit;
   const delta=Math.max(Math.abs(cx-parent.x-parent.width/2),Math.abs(cy-parent.y-parent.height/2));if(delta>maxDelta){maxDelta=delta;worst={src:im.getAttribute('src'),delta,style:im.getAttribute('style'),box:[r.width,r.height],parent:[parent.width,parent.height]};}
  }
  return {aura:aura?.dataset.auraPlus,layer:getComputedStyle(aura,'::before').animationName,overflow:document.documentElement.scrollWidth-innerWidth,icons:imgs.length,maxDelta,worst,centered:imgs.every(im=>getComputedStyle(im).position==='absolute'&&(!im.classList.contains('art-png')||im.style.getPropertyValue('--item-center-x')!==''))};
 });
 assert.equal(centered.aura,'16');assert.equal(centered.layer,'weapon-aura-breathe');assert.equal(centered.overflow,0);assert(centered.icons>0&&centered.centered&&centered.maxDelta<3,JSON.stringify(centered));
 await shot('inventory-centered');
 await p.evaluate(()=>{s.items[s.weapon].plus=0;render()});
 assert.equal(await p.locator('.ui21-hero-aura[data-weapon-aura]').count(),0);
 // Four card qualities are separate stacks. Choosing one is explicit and never consumes a different grade.
 const target=await p.evaluate(x=>{
  s=G.load(JSON.stringify(x));s.fight=null;s.run=null;s.auto=false;infoStack=[];s.cards.wolf=5;s.echo.cards.wolf=[1,1,1];s.mirror=1;
  tab='inventory';inventoryPage='cards';render();
  return G.enemies.find(e=>e.pet==='wolf'&&!e.dungeonOnly).id;
 },profile(150,11));
 const cardState=await p.evaluate(()=>({expected:displayName('pet','wolf'),counts:G.Echo.cardCounts(s,'wolf'),visible:[...document.querySelectorAll('.petcard-bag-cell')].map(e=>({name:e.querySelector('b')?.textContent,quality:Number(e.dataset.cardQuality)}))}));
 assert.deepEqual(cardState.counts,[2,1,1,1]);
 const grades=cardState.visible.filter(e=>e.name===cardState.expected).map(e=>e.quality).sort();
 assert.deepEqual(grades,[0,1,2,3],JSON.stringify(cardState));
 await shot('card-quality-bag');
 await p.evaluate(id=>{const e=G.enemies.find(e=>e.id===id);s.zone=e.zone;enemySelected=id;worldPage='field';tab='hunt';render()},target);
 assert.equal(await p.locator('[data-act="tame:'+target+':0"]').count(),1);
 await tap('tameQuality:'+target+':3');
 assert.equal(await p.locator('[data-act="tameQuality:'+target+':3"]').getAttribute('aria-pressed'),'true');
 assert.equal(await p.locator('[data-act="tame:'+target+':3"]').count(),1);
 assert.equal(await p.locator('[data-act="tameMirror:'+target+':3"]').count(),1);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await shot('card-quality-picker');
 await tap('tame:'+target+':3');
 assert(await p.evaluate(()=>s.fight?.echoTameRank===3&&G.Echo.cardCounts(s,'wolf').join()==='2,1,1,0'));
 await c.close();
}
(async()=>{
 const l=await host(false,base),b=await launch(engine);
 try{
  await sample(b,l,393,true);
  for(const w of [393,320,430])await sample(b,l,w,false);
  assert.deepEqual(errors,[]);
  console.log('PASS',engine);
 }finally{await b.close();l.close();fs.writeFileSync(out+'/pulse.json',JSON.stringify({engine,checks,errors},null,2))}
})().catch(e=>{console.error(e);process.exitCode=1});
