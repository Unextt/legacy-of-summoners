'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,profile,host,launch,context}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'chromium',out='qa-output/dominion-rc2/'+engine;
fs.mkdirSync(out,{recursive:true});
const pause=()=>{localStorage.setItem('summoners-world-fx-v023','off');const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'))};
const click=(p,action)=>p.locator('[data-act="'+action+'"]').tap();
const ui=p=>p.locator('.dominion-ui');
async function check(p,w,label,shot){
 await p.evaluate(async()=>{
  const images=[...document.querySelectorAll('.dominion-ui img')];
  for(const im of images)im.loading='eager';
  await Promise.all(images.map(im=>im.decode().catch(()=>{})));
  window.scrollTo(0,0);
 });
 await p.waitForTimeout(100);
 const result=await p.evaluate(()=>{
  const root=document.querySelector('.dominion-ui'),rect=root.getBoundingClientRect();
  const overlap=[...root.querySelectorAll('.dom-lord')].filter(e=>e.querySelector('.dom-boss-art').getBoundingClientRect().bottom>e.querySelector('b').getBoundingClientRect().top+1).map(e=>e.textContent);
  const frameIssues=[...root.querySelectorAll('.dom-equip-art')].flatMap(frame=>{const im=frame.querySelector('img');if(!im)return ['missing img'];const f=frame.getBoundingClientRect(),r=im.getBoundingClientRect(),style=getComputedStyle(frame),inside=r.left>=f.left+2&&r.top>=f.top+2&&r.right<=f.right-2&&r.bottom<=f.bottom-2;return inside&&(!frame.classList.contains('dom-framed')||(style.backgroundImage.includes('collection-frames/item-')&&style.backgroundSize==='contain'&&getComputedStyle(im).backgroundImage==='none'))?[]:[{frame:frame.className,inside,background:style.backgroundImage,geometry:[f.width,f.height,r.width,r.height]}]});
  const bad=[...root.querySelectorAll('button,.dom-name,.dom-info,.dom-nav-label,.dom-status,.dom-milestone,.dom-stock')].filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>innerWidth+1).map(e=>[e.className,e.scrollWidth,e.clientWidth]);
  return {width:innerWidth,scroll:document.documentElement.scrollWidth,right:rect.right,bad,overlap,frameIssues,broken:[...root.querySelectorAll('img')].filter(im=>!im.naturalWidth).map(im=>im.src),missing:[...root.querySelectorAll('img')].filter(im=>im.src.startsWith('data:')&&im.closest('.dom-boss-art,.dom-land-art,.dom-depth')).map(im=>im.className)};
 });
 assert(result.scroll<=w+1&&result.right<=w+1,JSON.stringify({label,w,result}));
 assert.deepEqual(result.bad,[],JSON.stringify({label,w,result}));assert.deepEqual(result.overlap,[],JSON.stringify({label,w,result}));assert.deepEqual(result.frameIssues,[],JSON.stringify({label,w,result}));
 assert.deepEqual(result.broken,[],JSON.stringify({label,w,result}));assert.deepEqual(result.missing,[],JSON.stringify({label,w,result}));
 // Scroll to the bottom and ensure the last control/content is above the persistent navigation.
 const bottom=await p.evaluate(()=>{window.scrollTo(0,document.documentElement.scrollHeight);const r=document.querySelector('.dominion-ui').getBoundingClientRect(),nav=document.querySelector('#nav').getBoundingClientRect();return {bottom:r.bottom,nav:nav.top}});
 assert(bottom.bottom<=bottom.nav+2,JSON.stringify({label,w,bottom}));
 await p.evaluate(()=>window.scrollTo(0,0));
 if(shot)await p.screenshot({path:out+'/'+label+'.png',animations:'disabled'});
}
(async()=>{
 const l=await host(),b=await launch(engine);
 try{
  for(const w of [320,393,430]){
   const c=await context(b,w,1);await c.addInitScript(pause);
   const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.goto(l.url+GAME);await p.fill('#create [name=name]','Разлом QA');await p.locator('#create button.primary').tap();
   await p.evaluate(hero=>{
    s=G.load(JSON.stringify(hero));s.clears.eternalTrial=1;s.dominion=G.Dominion.get(s);
    s.dominion.lands.fill(1);s.dominion.lands.fill(2,0,4);s.dominion.lords.fill(1);s.dominion.lords[0]=2;s.dominion.floor=32;
    if(!s.aura.owned.includes('abyss'))s.aura.owned.push('abyss');
    s.ancient=20;s.auto=false;s.hp=G.maxHp(s);
    if(s.activePet){s.companions??=G.Companions.blank();for(const slot of Object.keys(G.Companions.slots)){const k=Object.values(G.Companions.models).find(x=>x.slot===slot&&x.level<=s.lv)?.id;if(k){s.companions.bag[k]=1;G.Companions.change(s,s.activePet,slot,k)}}}
    const first=G.Dominion.slots(s)[0];if(first)s.dominion.marks[first]='strike';
    if(!save())throw Error('fixture save');render();act('tab:hunt');
   },profile());
   const shot=w===393;
   const entry=p.locator('[data-act="world:dominion"]');assert.equal(await entry.count(),1);assert(await entry.isVisible());
   await p.locator('.dom-entry-art').evaluate(im=>im.decode());
   const entryGeometry=await p.evaluate(()=>{window.scrollTo(0,0);const e=document.querySelector('.dom-entry').getBoundingClientRect(),tabs=document.querySelector('.world-section-tabs').getBoundingClientRect(),nav=document.querySelector('#nav').getBoundingClientRect();return e.top>=tabs.bottom-1&&e.bottom<nav.top&&e.right<=innerWidth});
   assert(entryGeometry,'Entry below World tabs and visible above nav at '+w);
   if(shot)await p.screenshot({path:out+'/00-entry.png',animations:'disabled'});
   await click(p,'world:dominion');await p.evaluate(()=>{domTier=2;render()});
   await check(p,w,'01-hub',shot);
   await click(p,'domPage:0');assert.equal(await ui(p).locator('.dom-land').count(),14);assert.equal(await ui(p).locator('.dom-land.is-locked').count(),9);
   await check(p,w,'02-lands',shot);
   await click(p,'domDetail:land:0');assert.match(await ui(p).innerText(),/Модификатор боя/);await click(p,'domBack');
   await click(p,'domPage:1');assert.equal(await ui(p).locator('.dom-lord').count(),6);assert.equal(await ui(p).locator('.dom-lord.is-done').count(),1);assert.equal(await ui(p).locator('.dom-lord.is-ready').count(),1);assert.equal(await ui(p).locator('.dom-lord.is-locked').count(),4);
   await check(p,w,'03-pantheon',shot);
   await click(p,'domDetail:lord:1');await check(p,w,'04-lord-detail',shot);
   assert(await ui(p).locator('[data-act="domFight:lord:1:2"]').isEnabled());
   await click(p,'domBack');await click(p,'domDetail:lord:5');assert(await ui(p).locator('[data-act="domFight:lord:5:2"]').isDisabled());await click(p,'domBack');
   await click(p,'domPage:2');await check(p,w,'05-abyss',shot);assert.equal(await ui(p).locator('.dom-depth strong').textContent(),'33');assert.equal(await ui(p).locator('.dom-milestone.is-done').count(),1);assert.equal(await ui(p).locator('.dom-progress').getAttribute('aria-valuenow'),'64');
   await click(p,'domPage:3');await check(p,w,'06-awakening',shot);
   const initial=await p.evaluate(()=>({cubes:s.ancient,slots:G.Dominion.slots(s),marks:{...G.Dominion.get(s).marks}}));assert(initial.slots.length>=2);
   await click(p,'domDetail:item:0');assert(await ui(p).locator('[data-act="domConfirm"]').isDisabled());await click(p,'domPick:guard');assert(await ui(p).locator('[data-act="domConfirm"]').isEnabled());
   await check(p,w,'07-awakening-detail',shot);
   assert.equal(await p.evaluate(()=>s.ancient),initial.cubes);
   await click(p,'domBack');assert.equal(await p.evaluate(()=>s.ancient),initial.cubes);await click(p,'domDetail:item:0');
   assert(await ui(p).locator('[data-act="domConfirm"]').isDisabled());await click(p,'domPick:guard');await click(p,'domConfirm');
   assert.equal(await p.evaluate(()=>s.ancient),initial.cubes-5);
   assert.equal(await p.evaluate(k=>G.Dominion.get(s).marks[k],initial.slots[0]),'guard');
   assert(await ui(p).locator('[data-act="domConfirm"]').isDisabled());await click(p,'domBack');
   // All existing themes, including the default, must keep identical layout geometry.
   if(w===393)for(const theme of ['abyss','crimson','emerald','frost','obsidian','phoenix','legacy']){
    await p.evaluate(id=>{gameThemeApply(id);render()},theme);await check(p,w,'theme-'+theme,false);
   }
   await click(p,'domPage:2');await click(p,'domFight:deep:33:1');
   assert.equal(await p.evaluate(()=>s.fight?.dom?.m),'deep');
   // Existing journal loads the RC2 save without a new schema.
   await p.evaluate(()=>{if(!save())throw Error('save after input')});
   await p.reload();await p.waitForFunction(()=>typeof s!=='undefined'&&!!s?.fight?.dom);
   assert.equal(await p.evaluate(()=>s.fight.dom.i),33);
   assert.equal(await p.evaluate(()=>s.ancient),initial.cubes-5);
   assert.deepEqual(errors,[]);await c.close();
  }
  console.log('PASS',engine,'8 real screens x 3 widths; 7 themes; complete item art/frames; locked/available/completed state; explicit spend + journal reload');
 }finally{await b.close();l.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
