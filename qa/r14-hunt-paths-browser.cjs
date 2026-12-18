'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const {GAME,loadEngine,T}=require('./merge-pwa-fixture.cjs');
const root=process.cwd(),engine=process.argv.includes('--webkit')?'webkit':'chromium',type={chromium,webkit}[engine];
const widths=process.env.QA_WIDTH?[Number(process.env.QA_WIDTH)]:[320,393,430];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.wav':'audio/wav'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+pathname);
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  return res.end(await fs.readFile(file));
 }catch{return res.writeHead(404).end();}
});
function fixture(G){
 const s=G.fresh('Mobile UI QA','dawn');
 Object.assign(s,{lv:150,path:'warrior',spec:'guardian',jlv:50,jp:300000,gold:10000,potions:10,bosses:G.enemies.filter(e=>e.boss).map(e=>e.id)});
 for(const k of ['cleave','bastion','stun','ward','drain','bolt'])assert(G.learn(s,k),k);
 const pet=G.grantPet(s,'wyrm');assert(pet&&G.assignPet(s,pet,'active'));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.zone=0;
 s.clears.eternalTrial=1;
 s.rifts.stones.push({id:s.rifts.seq++,seed:387,rarity:1,tier:0,theme:'forest',stored:false});
 assert(G.checkpoint(s,T));assert(G.load(JSON.stringify(s)));
 return s;
}
let browser;
(async()=>{
 const G=loadEngine(await fs.readFile(GAME)),seed=fixture(G);
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const url='http://127.0.0.1:'+server.address().port+'/'+GAME;
 for(const w of widths)for(const lang of process.env.QA_LANG?[process.env.QA_LANG]:['ru','en']){
  browser=await type.launch({executablePath:engine==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH||'/tmp/chromium',...(engine==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}: {})});
  const ctx=await browser.newContext({...devices['iPhone 13'], viewport:{width:w,height:852}, locale:lang==='ru'?'ru-RU':'en-US',serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await ctx.newPage(),errors=[],issues=[],rows=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());
  await ctx.addInitScript(({T,raw})=>{Date.now=()=>T;window.setInterval=()=>0;localStorage.setItem('legacy-summoners-v014',raw);localStorage.setItem('summoners-world-fx-v023','off');},{T,raw:JSON.stringify(seed)});
  await p.goto(url);await p.waitForFunction(()=>typeof s!=='undefined'&&s?.name==='Mobile UI QA');
  await p.evaluate(lang=>{LosI18n.setLanguage(lang);render();},lang);
  const el=k=>p.locator('[data-act="'+k+'"]').first();
  const tap=async k=>await el(k).tap({timeout:10000});
  const firstTap=async sel=>await p.locator(sel).first().tap({timeout:10000});
  const inspect=async(k,sel)=>{
   const loc=p.locator(sel).first();
   assert(await loc.isVisible(),k+' visibility');
   const d=await loc.evaluate(x=>{const r=x.getBoundingClientRect();return {vw:innerWidth,sw:document.documentElement.scrollWidth,x1:Math.round(r.left),x2:Math.round(r.right),max:x.scrollWidth-x.clientWidth};});
   rows.push(k);if(d.sw>d.vw+1||d.x1< -2||d.x2>d.vw+2||d.max>3)issues.push({k,...d});
   if(process.env.QA_SCREENSHOTS&&['map','boss warning','dungeon detail','Eternity detail','pending gear'].includes(k)){
    await fs.mkdir(process.env.QA_SCREENSHOTS,{recursive:true});
    await loc.scrollIntoViewIfNeeded();
    await p.screenshot({path:path.join(process.env.QA_SCREENSHOTS,[engine,w,lang,k.replaceAll(' ','-')].join('-')+'.png'),animations:'disabled'});
   }
  };
  const reset=async()=>await p.evaluate(raw=>{s=G.load(raw);storageBytes=localStorage.getItem(KEY);tab='hunt';worldPage='field';infoStack=[];enemySelected=null;arenaMode='match';render();window.scrollTo(0,0);},JSON.stringify(seed));
  try{
   await inspect('hunt','.world-hunt');
   assert.match(await el('world:city').innerText(),lang==='ru'?/Города/:/Cities/);
   assert.match(await el('world:boss').innerText(),lang==='ru'?/Карты боссов/i:/Boss cards/i);
   await tap('infoOpen:worldmap');await inspect('map','.info-sheet');assert.equal(await p.locator('.atlas-pin').count(),14);
   assert.equal(await el('mapList').innerText(),lang==='ru'?'Список':'List');
   assert(await p.locator('.atlas-painted').evaluate(async img=>{await img.decode();return img.naturalWidth===1060;}));
   await tap('mapPick:1');await p.locator('.atlas-region-detail h3').waitFor();
   await tap('mapZoom:in');await tap('mapFit');
   await tap('mapTravel:1');assert.equal(await p.evaluate(()=>s.zone),1);
   await reset();
   await p.evaluate(()=>{s.encounterMeta.pending={kind:'elite',enemy:'wolf'};render();});
   await inspect('elite encounter','.encounter-panel');
   const cardHP=await p.locator('.encounter-rare-profile small').first().textContent();
   await tap('encounterAccept');assert(await p.evaluate(()=>s.fight?.elite));
   assert(cardHP.includes(String(await p.evaluate(()=>s.fight.maxHp))),'elite HP matches preview');
   await inspect('elite battle','.echo-combat');
   await reset();
   await tap('enemyPick:guard');await tap('fight:guard');
   await p.evaluate(()=>{s.fight.telegraph=2;s.hp=G.maxHp(s)-200;render();});
   await inspect('boss warning','.danger-alert');
   assert.match(await p.locator('.danger-alert').innerText(),lang==='ru'?/тяжёлая атака/i:/prepar|heavy/i);
   await inspect('skills','.battle-skill-bar');
   await inspect('battle controls','.battle-actions');
   for(const k of ['potion','retreat','echoBattleOptions']){
    const b=await el(k).boundingBox();assert(b&&b.width>=44&&b.height>=36,k+' target');
   }
   assert.equal(await el('echoBattleOptions').innerText(),lang==='ru'?'Настройки':'Settings');
   await tap('echoBattleOptions');assert(await p.evaluate(()=>battlePaused()));await inspect('battle settings','.echo-battle-menu');
   assert.equal(await el('echoBattleOptions').innerText(),lang==='ru'?'Продолжить бой':'Resume battle');
   await tap('echoBattleOptions');assert(!await p.evaluate(()=>battlePaused()));
   await tap('cast:stun');await p.evaluate(()=>{while(s.fight?.casting)G.tick(s,()=>.5,.25);render();});
   assert(!await p.evaluate(()=>s.fight.telegraph),'actual interrupt');
   await reset();
   await tap('world:dungeon');await inspect('dungeons','.dungeon-panel');
   await tap('dungeonFilter:all');await firstTap('.dungeon-catalogue button');await inspect('dungeon detail','.info-sheet');
   await firstTap('.info-sheet button[data-act^="dungeon:"]:enabled');await inspect('dungeon run','.mastery-dungeon');
   await reset();
   await tap('world:rifts');await inspect('rift stock','.rift-panel');await tap('riftPick:1');await inspect('rift stone','.rift-panel');
   await tap('riftQueue:1');assert.equal(await p.evaluate(()=>s.rifts.queue.length),1);
   await tap('riftEnter:1');await inspect('rift route','.rift-panel');await tap('riftNext');await inspect('rift battle','.echo-combat');
   await reset();
   await tap('infoOpen:arena');await inspect('arena','.info-sheet');await tap('arenaMode:rank');await inspect('arena ranking','.info-sheet');
   await tap('arenaMode:match');await firstTap('.arena-opponent [data-act^="arenaPlay:"]:enabled');await inspect('arena duel','.info-sheet');
   assert(await p.evaluate(()=>s.worldArena.history.length>0),'actual duel recorded');
   await reset();
   await tap('world:dominion');await inspect('Eternity','.dominion-ui');
   assert(await p.locator('.dominion-ui [data-act^="domPage:"]').count());
   await firstTap('.dominion-ui [data-act^="domPage:"]');await inspect('Eternity detail','.dominion-ui');
   await reset();
   await p.evaluate(()=>{s.hp=G.maxHp(s);G.start(s,'guard');s.fight.hp=1;G.cast(s,'cleave',()=>.51);render();});
   await inspect('victory reward','#loot-panel');assert(await p.locator('#loot-panel .loot-items').count());
   await reset();
   await p.evaluate(()=>{while(s.owned.length<G.ITEM_LIMIT)G.grantGear(s,'hood',()=>.51);G.grantGear(s,'hood',()=>.9,true,{lv:150,boss:true});if(!s.pendingLoot){const item=structuredClone(s.items[s.owned.at(-1)]);item.rarity=2;s.pendingLoot={model:'hood',item};}render();});
   const reserve=p.locator('.loot-panel[role=status]').first();
   await inspect('pending gear','.loot-panel[role=status]');assert(await el('claimPending').isDisabled());
   assert.match(await reserve.locator('h3').innerText(),lang==='ru'?/резерве/i:/held in reserve/i);
   await p.evaluate(()=>{G.sellGear(s,s.owned.at(-1));render();});await tap('claimPending');
   assert(!await p.evaluate(()=>s.pendingLoot||JSON.parse(localStorage.getItem(KEY)).pendingLoot),'claim clears and persists reserve without losing item');
   await p.evaluate(()=>{s.echo.reserve=G.Echo.createItem(s,'wing',1,()=>.68);render();});
   await inspect('Echo reserve','.loot-panel[role=status]');
   assert.match(await reserve.locator('b').innerText(),lang==='ru'?/резерве/i:/held in reserve/i);
   assert.deepEqual(errors,[]);
  }catch(error){console.error('STATE',engine,w,lang,{rows,issues,errors,body:await p.locator('body').innerText({timeout:2000}).then(t=>t.slice(0,1600),()=>'<unavailable>')});throw error;}
  finally{await ctx.close();await browser.close();browser=null;}
  console.log('UI',JSON.stringify({engine,w,lang,rows,issues}));
  if(issues.length)process.exitCode=1;
 }
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(async()=>{if(browser)await browser.close();server.close();});
