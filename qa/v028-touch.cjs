const assert=require('node:assert/strict'),fs=require('node:fs');
const {profile,host,launch,context,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2],errors=[];
async function exercise(b,l,width){
 const c=await context(b,width,1),p=await c.newPage(),out='qa-output/v028/'+engine+'/checks/'+width;
 fs.mkdirSync(out,{recursive:true});
 p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
 await p.addInitScript(()=>{
  navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));
  const timer=window.setInterval;
  window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);
  Date.now=()=>1796900000000;
 });
 await p.goto(l.url);
 const launch=p.locator('a[href="'+GAME+'"]');
 assert(await launch.isVisible());
 assert(await launch.evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight&&document.documentElement.scrollWidth<=innerWidth));
 if(width===393)await p.screenshot({path:out+'/launcher.png'});
 await Promise.all([p.waitForURL(l.url+GAME),launch.tap()]);
 await p.waitForSelector('#create');
 const tap=async a=>{
  const loc=p.locator(a.startsWith('.')?a:'[data-act="'+a+'"]').first();
  await loc.tap({timeout:4500});
 };
 const shot=async n=>{if(width===393)await p.screenshot({path:out+'/'+n+'.png'})};
 await p.evaluate(x=>{s=G.load(JSON.stringify(x));s.fight=null;s.run=null;s.auto=false;tab='hunt';save();render()},profile(150,11));
 // Stress the inset geometry even on headless devices with env() = 0.
 const insets=await p.addStyleTag({content:'body:not(.battle-stable) #app{padding-top:59px!important;padding-bottom:120px!important}body:not(.battle-stable) #nav{padding-bottom:34px!important}'});
 assert(await p.evaluate(()=>app.firstElementChild.getBoundingClientRect().top>=59&&nav.querySelector('button').getBoundingClientRect().bottom<=innerHeight-34));
 await insets.evaluate(el=>el.remove());
 const checks=await p.evaluate(()=>{
  const counts={dialogs:0,views:0},problems=[],styleAudit=[];
  function inspect(id){
   const box=el=>el.getBoundingClientRect();
   const sheet=app.querySelector('[role=dialog]');
   if(document.documentElement.scrollWidth>innerWidth||sheet&&box(sheet).right>innerWidth+1)problems.push(id);
   let buttons=0,painted=0,technical=0,unexpected=[];
   for(const node of (sheet||app).querySelectorAll('button:not(.inv-backdrop),select')){
    const r=box(node);
    if(!r.width||node.closest('.atlas-viewport'))continue;
    if(r.left<-1||r.right>innerWidth+1)problems.push([id,node.dataset.act,r.x,r.right]);
    if(node.tagName==='BUTTON'){
     buttons++;const art=getComputedStyle(node).backgroundImage.includes('buttons.webp');if(art)painted++;
     if(node.matches('.echo-items>button,.echo-slots>button,.echo-tabs>button,.p24-talents>button,.p24-roles>button,.p24-tools>button,.inv-filters>button,.era-tabs>button,.era-tools>button,.pulse-last')){technical++;if(art)unexpected.push(node.dataset.act||node.className);}
    }
   }
   styleAudit.push({id,buttons,painted,technical,unexpected});
   if(unexpected.length)problems.push([id,'unexpected painted utility/item',unexpected]);
  }
  for(const k of ['hero','sources','belt','guide','sets','setCatalog','autoskills','worldmap','bestiary','favzones','guild','petbook','petcompare','worldchat','worldstories','worldrelations','worldmarket','worldrank','arena','aura/field','aura/arena','aura/chests','eventlog','meter','bosssets','petkind/wolf','skill/bolt','trade/buy:potion','monster/rat','quest/'+Object.keys(G.quests)[0],'dungeon/'+Object.keys(G.dungeons)[0],'bosscard/'+Object.keys(G.bossCards)[0],'pet/'+s.activePet,...Object.keys(INFO_HELP).map(i=>'help/'+i)]){
   act('infoOpen:'+k);
   if(!app.querySelector('#info-title')||!nav.inert)throw Error('Missing '+k);
   inspect(k);counts.dialogs++;act('infoClose');
  }
  for(const [t,list] of Object.entries({
   hunt:['world:city','world:dungeon','world:boss','world:rifts','world:field'],
   pets:['p24:pane:gear','p24:pane:enchant','p24:pane:growth','p24:pane:skills','p24:tame','p24:tame'],
   skills:['era:growth:job','era:growth:passive','era:growth:cards','era:growth:active'],
   shop:['era:goods:cards','era:goods:premium','era:goods:supply','era:goods:gear','shopPage:market','era:market:lots','era:market:sell','era:market:orders','era:market:buy','shopPage:warehouse','shopPage:village','shopPage:shop'],
   settings:['era:more:save','era:more:home','era:more:display','era:more:home','era:more:about','era:more:home','era:more:farm','era:more:home','era:more:history','era:more:home'],
   inventory:['invpage:cards','invpage:materials','invpage:rifts','invpage:echo','invpage:gear','forge:'+s.weapon,'forgeMode:stones','forgeMode:transfer','forgeMode:reforge','forgeMode:salvage','invForgeBack','invClose']
  })){
   act('tab:'+t);
   for(const a of list){
    if(!app.querySelector('[data-act="'+a+'"]'))throw Error('Missing '+a);
    act(a);inspect(a);counts.views++;
   }
  }
  return {counts,problems,styleAudit};
 });
 fs.writeFileSync(out+'/style-audit.json',JSON.stringify(checks,null,2));
 console.log('VIEW',width,JSON.stringify({counts:checks.counts,problems:checks.problems,styleAudited:checks.styleAudit.length}));assert.deepEqual(checks.problems,[]);
 await tap('tab:hunt');
 assert(await p.evaluate(()=>{
  const d=app.querySelector('.world-target .era-fold');
  d.open=true;render();const saved=d.isConnected&&d.open;
  const previous=s.hp;s.hp=previous-1;render();
  const changed=app.querySelector('.era-metrics').textContent.includes(String(Math.ceil(s.hp))+'/');
  s.hp=previous;render();return saved&&changed;
 }));
 await tap('infoOpen:worldmap');assert.equal(await p.locator('.atlas-pin').count(),14);await shot('atlas');await tap('.info-close');
 await tap('tab:skills');await tap('infoOpen:autoskills');
 for(const id of ['boss','survival','pvp','farm']){
  await tap('combatAuto:profile:'+id);assert.equal(await p.evaluate(()=>s.combatAuto.active||'farm'),id);
 }
 await tap('.info-close');await tap('era:growth:job');await shot('job');await tap('era:growth:passive');await shot('passives');
 await tap('tab:pets');await tap('p24:pane:growth');await shot('growth');await tap('p24:tame');await shot('tame');
 await tap('era:bag');await tap('invpage:gear');
 const chrome=await p.evaluate(()=>{
  const navSkin=()=>[...nav.querySelectorAll('button')].map(b=>{const c=getComputedStyle(b);return [c.backgroundImage,c.backgroundPosition,c.backgroundSize,c.minHeight]});
  const normal=navSkin();document.body.classList.add('battle-stable');const combat=navSkin();document.body.classList.remove('battle-stable');
  const slots=[...app.querySelectorAll('.inv-equipped .echo-gear-icon')];
  return {same:JSON.stringify(normal)===JSON.stringify(combat),painted:normal.every(x=>x[0].includes('buttons.webp')),slots:slots.map(b=>({label:b.getAttribute('aria-label'),act:b.dataset.act,w:b.getBoundingClientRect().width,h:b.getBoundingClientRect().height,art:!!b.querySelector('.art,.echo-art,.aura-icon')}))};
 });
 assert(chrome.same&&chrome.painted,'navigation skin differs in combat');
 assert.equal(chrome.slots.length,4);assert.equal(chrome.slots.filter(x=>x.act==='infoOpen:aura/field').length,1);assert.equal(new Set(chrome.slots.map(x=>x.act)).size,4);assert(chrome.slots.every(x=>x.label&&x.act&&x.w>=44&&x.h>=44&&x.art),'compact accessible echo slots');
 await shot('obsidian-equipment');
 const skin=async selector=>p.evaluate(sel=>[...app.querySelectorAll(sel)].map(b=>({painted:getComputedStyle(b).backgroundImage.includes('buttons.webp'),act:b.dataset.act})),selector);
 const noPaint=async selector=>{const list=await skin(selector);assert(list.length>0,selector+' missing');assert(list.every(x=>!x.painted),JSON.stringify({selector,list}));};
 const hasPaint=async selector=>{const list=await skin(selector);assert(list.length>0,selector+' missing');assert(list.every(x=>x.painted),JSON.stringify({selector,list}));};
 await hasPaint('.inv-tabgrid button');
 await tap('invpage:echo');
 await noPaint('.echo-slots button');
 await noPaint('.echo-tabs button');
 const echoItems=await skin('.echo-items button');assert(echoItems.every(x=>!x.painted),'echo item has command artwork');
 await shot('obsidian-echo');
 await tap('tab:pets');
 // The earlier taming visit intentionally leaves its UI preference selected.
 // Return via the real control, rather than reset the game or bypass navigation.
 if(await p.locator('#ui21Taming').count())await tap('p24:tame');
 await tap('p24:pane:skills');
 await noPaint('.p24-roles button');
 await noPaint('.p24-talents button');
 await shot('obsidian-pet-controls');
 await tap('tab:hunt');
 await hasPaint('.world-section-tabs button');
 await tap('tab:inventory');await tap('invpage:gear');

 await tap('echoMode:chests');assert(await p.locator('.echo-inventory').count()>0);await tap('invpage:gear');

 await tap('.inv-equipped [data-act^="forge:"]');await shot('forge');
 await tap('invForgeBack');await shot('compare');await tap('.inv-sheet-head [data-act="invClose"]');
 await tap('tab:shop');await p.locator('[data-stock="gearType"]').selectOption('weapon');
 assert(await p.evaluate(()=>[...app.querySelectorAll('#merchant .trade-row')].every(b=>G.gear[b.dataset.act.split(':').at(-1)].slot==='weapon')));
 await tap('era:goods:supply');await tap('infoOpen:trade/buy:potion');
 const g=await p.evaluate(()=>s.gold);
 await p.evaluate(()=>{LosI18n.setLanguage('en');render();});
 await tap('buy:potion');assert.equal(await p.evaluate(()=>s.gold),g-15);
 assert.equal(await p.locator('.toast').textContent(),"Purchase completed",'purchase toast must be English');
 await p.evaluate(()=>{LosI18n.setLanguage('ru');render();});
 assert.equal(await p.locator('.toast').textContent(),'Покупка совершена','purchase toast must be Russian');
 await tap('.info-close');
 await tap('tab:settings');await tap('era:more:save');await shot('save');
 assert(await p.locator('[data-act="reset"]').isHidden());
 const [download]=await Promise.all([p.waitForEvent('download',{timeout:6000}),tap('export')]);
 const raw=fs.readFileSync(await download.path()),state=JSON.parse(raw).payload;
 assert.equal(state.gold,g-15);
 await p.evaluate(()=>{s.gold=2;save()});
 p.once('dialog',d=>d.accept());
 await p.locator('#file').setInputFiles({name:'hero.json',mimeType:'application/json',buffer:raw});
 await p.waitForFunction(n=>s.gold===n,g-15,{timeout:5000});
 assert.deepEqual(await p.evaluate(()=>[s.lv,s.weapon,s.owned.length,s.jp]),[state.lv,state.weapon,state.owned.length,state.jp]);
 console.log('PASS',width,'touch, trade and exported save restored');
 await p.evaluate(()=>{
  infoStack=[];tab='inventory';inventoryPage='gear';invReset();
  const keys=Object.keys(G.gear).filter(k=>!G.gear[k].dropOnly);
  for(let i=0;s.owned.length<G.ITEM_LIMIT&&i<200;i++)G.grantGear(s,keys[i%keys.length],()=>.123,true);
  if(s.owned.length!==G.ITEM_LIMIT)throw Error('full bag');
  render();
 });
 await tap('gearPage:next');await tap('.inv-bag-grid button');await shot('full-bag');
 assert(await p.locator('.inv-compare').count()>0);await tap('.inv-sheet-head [data-act="invClose"]');
 const selected=await p.evaluate(()=>invFiltered()[INV_PAGE]);
 await tap('.inv-bag-grid button');await tap('invFavorite:'+selected);assert(await p.evaluate(id=>s.items[id].favorite,selected));
 await tap('equip:'+selected);assert(await p.evaluate(id=>G.equipped(s).includes(id),selected));
 if(await p.locator('.inv-sheet-head [data-act="invClose"]').count())await tap('.inv-sheet-head [data-act="invClose"]');
 await tap('invBulk');assert(await p.locator('.inv-bulk-submit').count()>0);

 // R1.3.1: select across the entire inventory, not merely the current page.
 const beforeBulk=await p.evaluate(()=>{
  const eligible=s.owned.filter(id=>G.manualBulkEligible(s,id)).sort();
  const protectedIds=s.owned.filter(id=>!G.manualBulkEligible(s,id)).sort();
  return {eligible,protectedIds,owned:s.owned.length};
 });
 assert(beforeBulk.eligible.length>0&&beforeBulk.protectedIds.length>0);
 assert(beforeBulk.protectedIds.includes(selected),'equipped favorite must remain protected');
 await tap('invMarkAll');
 assert.deepEqual(await p.evaluate(()=>[...invMarked].sort()),beforeBulk.eligible);
 await tap('invUnmark');
 assert.equal(await p.evaluate(()=>invMarked.size),0);
 await p.evaluate(()=>{LosI18n.setLanguage('en');render();});
 await tap('invMarkAll');
 const canceled=await p.evaluate(()=>JSON.stringify({owned:s.owned,items:s.items,gold:s.gold,cubes:s.cubes,armorCubes:s.armorCubes,amber:s.amber}));
 let canceledPrompt='';
 p.once('dialog',async d=>{canceledPrompt=d.message();await d.dismiss();});
 await tap('invSalvageMarked');
 assert(canceledPrompt.startsWith('Salvage '+beforeBulk.eligible.length+' items for '),'bulk confirmation must be English');
 assert(!/[А-Яа-яЁё]/u.test(canceledPrompt),'bulk confirmation contains untranslated material');
 assert.equal(await p.evaluate(()=>JSON.stringify({owned:s.owned,items:s.items,gold:s.gold,cubes:s.cubes,armorCubes:s.armorCubes,amber:s.amber})),canceled,'canceling bulk salvage must not change inventory or rewards');
 const expectedLoot=await p.evaluate(()=>{
  const quote=G.bulkSalvageQuote(s,[...invMarked]);
  return quote&&Object.fromEntries(Object.entries(quote).map(([k,n])=>[k,s[k]+n]));
 });
 assert(expectedLoot,'bulk salvage quote');
 p.once('dialog',d=>d.accept());
 await tap('invSalvageMarked');
 assert.deepEqual(await p.evaluate(()=>s.owned.slice().sort()),beforeBulk.protectedIds);
 assert.deepEqual(await p.evaluate(keys=>Object.fromEntries(keys.map(k=>[k,s[k]])),Object.keys(expectedLoot)),expectedLoot);
 assert(await p.evaluate(()=>!!G.load(JSON.stringify(s))),'save after bulk salvage');
 assert.equal(await p.locator('.toast').textContent(),'Items salvaged: '+beforeBulk.eligible.length);
 await p.evaluate(()=>{LosI18n.setLanguage('ru');render();});
 assert.equal(await p.locator('.toast').textContent(),'Разобрано предметов: '+beforeBulk.eligible.length);
 console.log('PASS',width,'R1.3.1 select all, protected gear, cancel and salvage');

 // R1.3.2: summary text must be visible in the skill detail in both locales.
 for(const language of ['ru','en']){
  const summary=await p.evaluate(lang=>{
   LosI18n.setLanguage(lang);infoStack=[];tab='skills';render();
   act('infoOpen:skill/bolt');
   return {text:app.querySelector('.skill-summary')?.textContent.trim(),expected:displaySkillDesc(s,'bolt').trim(),astral:LosI18n.t('skill.astral.desc'),growth:awGrowthView()};
  },language);
  assert(summary.text&&summary.text===summary.expected,'missing skill description '+language);
  assert.equal(summary.astral,language==='ru'?'Наносит мощный магический урон.':'Deals powerful magic damage.');
  assert(language==='ru'?/[А-Яа-яЁё]/u.test(summary.growth):!/[А-Яа-яЁё]/u.test(summary.growth),'racial growth UI language '+language);
 }
 // Device-local favorites and dungeon controls must follow the selected language.
 const worldLabels=await p.evaluate(()=>{
  LosI18n.setLanguage('en');
  const previous=worldFavoriteCache;
  worldFavoriteCache=[s.zone];
  try{
   const box=document.createElement('div');box.innerHTML=worldFavoriteView();
   const favorite=box.querySelector('.world-list-row b')?.textContent;
   const status=box.querySelector('.world-list-row small')?.textContent;
   box.innerHTML=dungeonView();
   return {favorite,expected:displayName('zone',s.zone),status,progress:box.querySelector('.dungeon-region-progress')?.getAttribute('aria-label'),filter:box.querySelector('.world-filter')?.getAttribute('aria-label'),available:box.querySelector('[data-act="dungeonFilter:available"]')?.textContent};
  }finally{worldFavoriteCache=previous;}
 });
 assert.equal(worldLabels.favorite,worldLabels.expected);
 assert.equal(worldLabels.status,'You are here');
 assert.equal(worldLabels.progress,'Region progress');
 assert.equal(worldLabels.filter,'Dungeon filter');
 assert.equal(worldLabels.available,'Available');
 await p.evaluate(()=>{LosI18n.setLanguage('ru');infoStack=[];tab='hunt';s.fight=null;s.run=null;s.auto=false;if(!G.start(s,'rat'))throw Error('R1.3.2 combat fixture');render();});
 for(const theme of await p.evaluate(()=>gameThemePalettes.map(row=>row[0]))){
  await p.evaluate(id=>gameThemeApply(id),theme);
  const checkArt=()=>p.evaluate(()=>{
   const options=app.querySelector('.battle-actions [data-act="echoBattleOptions"]');
   const retreat=app.querySelector('.battle-actions [data-act="retreat"]');
   return !!options&&!!retreat&&getComputedStyle(options).backgroundImage.includes('buttons.webp')&&getComputedStyle(retreat).backgroundImage.includes('buttons.webp');
  });
  assert(await checkArt(),theme+' battle settings artwork');
  await tap('echoBattleOptions');
  assert(await checkArt(),theme+' resume battle artwork');
  await tap('echoBattleOptions');
 }
 console.log('PASS',width,'R1.3.2 bilingual skill summary and battle button artwork in every theme');

 console.log('PASS',width,'full bag, paging, comparison, bulk mode');
 await c.close();
}
(async()=>{const l=await host(),b=await launch(engine);try{
 for(const w of [393,320,430])await exercise(b,l,w);assert.deepEqual(errors,[]);
}finally{await b.close();l.close()}})().catch(e=>{console.error(e);process.exitCode=1});
