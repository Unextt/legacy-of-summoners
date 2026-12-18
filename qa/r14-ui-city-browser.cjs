'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const root=path.resolve(process.env.QA_WEB_ROOT||'dist');
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(root,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(root+path.sep))return res.writeHead(404).end();
  try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(await fs.readFile(file));}
  catch{return res.writeHead(404).end();}
});
const engine=process.argv[2]||'chromium',browserType={chromium,webkit}[engine];
const range=process.argv[3]?[[Number(process.argv[3]),568]]:[[320,568],[393,852],[430,932]];
const locales=process.argv[4]?[process.argv[4]]:['ru','en'];
const T=1796900000000;
const longName='ШирокоеИмяСуммонераX';
assert.equal(longName.length,20);
function watch(page){
  const crashes=[];
  page.on('pageerror',err=>crashes.push(err.message));
  return crashes;
}
async function size(page,width,where,errors,notes){
  const state=await page.evaluate(()=>{
    const dialog=document.querySelector('[aria-modal=true]');
    const root=dialog||document.querySelector('#app')||document.body;
    const nav=document.querySelector('nav');
    const bar=nav?.getBoundingClientRect();
    const reachable=[...root.querySelectorAll('button:not(.inv-backdrop), input:not([type=hidden]):not([type=radio]), select, .world-chat-line, .city-title-current, .world-rank-row, .world-trade-row')].filter(e=>{
      const b=e.getBoundingClientRect();
      return b.width>0&&b.height>0&&getComputedStyle(e).visibility==='visible'&&!e.closest('[inert]');
    });
    const outside=reachable.flatMap(e=>{
      const b=e.getBoundingClientRect(),label=e.textContent.trim().replace(/\s+/g,' ').slice(0,42);
      const issues=[];
      if((b.left<-.75||b.right>innerWidth+.75)&&!e.closest('.atlas-viewport'))issues.push('out of viewport');
      if(e.clientWidth>0&&e.scrollWidth>e.clientWidth+2&&['visible','clip','hidden'].includes(getComputedStyle(e).overflowX))issues.push('content '+e.scrollWidth+'/'+e.clientWidth);
      return issues.length?[[e.dataset.act||e.tagName,label,...issues]]:[];
    });
    const undersized=reachable.filter(e=>e.matches('button')&&e.getBoundingClientRect().height<43.5&&!e.matches('.world-chat-nick')).slice(0,30).map(e=>[e.dataset.act,e.getBoundingClientRect().height]);
    return {width:innerWidth,scroll:document.documentElement.scrollWidth,sheet:dialog?[dialog.clientWidth,dialog.scrollWidth]:null,nav:bar?.height>0?[bar.top,bar.bottom,innerHeight]:null,outside,undersized};
  });
  const overflowing=state.outside.filter(x=>x[2]==='out of viewport'||x[0]==='INPUT'||x[0]==='SELECT'||x[0]?.startsWith('world:')||x[0]?.startsWith('cityPage:'));
  if(state.width!==width||state.scroll>width+1||state.sheet&&state.sheet[1]>state.sheet[0]+2||overflowing.length||state.nav&&state.nav[1]>state.nav[2]+2)errors.push({where,state});
  if(state.undersized.length||state.outside.length)notes.push({where,short:state.undersized,overflow:state.outside});
}
function fixture(G){
  const s=G.fresh(longName,'wild');
  s.lv=120;s.jlv=50;s.path='summoner';s.spec='beast';s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  s.gold=2500000;s.potions=491;s.cubes=74;s.crystals=70;s.souls=120;
  s.cityStory.reputation[0]=500;s.cityStory.titles.push('region-0');s.hp=G.maxHp(s);s.mp=G.maxMp(s);

  return JSON.stringify(s);
}
(async()=>{
  assert(browserType,engine);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/';
  const G=loadEngine(await fs.readFile(path.join(root,GAME))),advanced=fixture(G);
  const browser=await browserType.launch({executablePath:engine==='chromium'?process.env.CHROMIUM_PATH||undefined:process.env.WEBKIT_PATH||undefined,args:engine==='chromium'?['--no-sandbox']:[]});
  try{for(const [width,height] of range)for(const locale of locales){
    const ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height},deviceScaleFactor:1,reducedMotion:'reduce',locale:locale==='ru'?'ru-RU':'en-US',serviceWorkers:'block',acceptDownloads:true});
    await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
    const p=await ctx.newPage(),errors=[],notes=[],passed=[],crashes=watch(p);
    p.setDefaultTimeout(4500);
    const check=async name=>{await size(p,width,name,errors,notes);passed.push(name);};
    const by=a=>p.locator('[data-act="'+a+'"]:not([inert] *)').first();
    const click=async(a,name=a)=>{await by(a).click();await check(name);};
    const visible=async(sel,name)=>{await p.locator(sel).first().click();await check(name);};
    const close=()=>p.locator('.info-close').click();
    try{
      await p.goto(url);await p.locator('[data-los-language]').selectOption(locale);await check('launcher');
      await p.locator('[data-los-text="launch.enter"]').click();
      await p.locator('#create [name="name"]').fill(longName);
      await p.locator('#create [name="name"]').press('Enter');await check('created-long-name');
      assert.equal(await p.evaluate(()=>s.name),longName);
      // A separate seeded journal exercises visible unlocks; no writes to real saves.
      await p.evaluate(raw=>localStorage.setItem('legacy-summoners-v014',raw),advanced);
      await p.reload();assert.equal(await p.evaluate(()=>s.lv),120);
      await click('tab:settings');await click('era:more:save');
      const help=by('infoOpen:help/save');await help.focus();await p.keyboard.press('Enter');await check('save-help-keyboard');
      const closeAction=p.locator('.info-close');
      assert.match(await closeAction.getAttribute('aria-label'),locale==='ru'?/^Закрыть/:/^Close/);
      assert(await closeAction.evaluate(e=>e.classList.contains('sheet-close')&&e.offsetWidth===44&&e.offsetHeight===44&&getComputedStyle(e).fontSize==='20px'));
      await click('infoOpen:guide');await click('infoBack');await p.keyboard.press('Escape');
      assert(await help.evaluate(e=>document.activeElement===e));
      await click('era:more:home');await click('era:more:display');
      const themes=p.locator('#game-theme-select');
      for(const variant of ['abyss','crimson','emerald','frost','obsidian','phoenix','legacy']){
        await themes.selectOption(variant);
        assert.equal(await p.locator('html').getAttribute('data-game-theme'),variant==='legacy'?null:variant);
        await check('theme:'+variant);
      }
      await click('era:more:home');await click('era:more:farm');await click('era:more:home');
      await click('era:more:history');await click('era:more:home');await click('era:more:about');await click('era:more:home');
      await click('infoOpen:worldmarket');await click('worldMarketMode:history');await close();
      await click('infoOpen:worldrank');await click('worldRankMode:gold');await click('worldRankPage:self');await close();
      await click('infoOpen:worldchat');
      const chat=p.locator('[name=chatMessage]');
      const longWord='СверхОбычнаяДлиннаяСтрока'.repeat(3);
      await chat.fill(longWord);await p.locator('#worldChatForm button').click();
      await p.locator('.world-chat-self').first().waitFor();await check('chat-long-message');
      const full=await p.locator('.world-chat-self').first().innerText();
      assert(full.includes(longWord));
      await click('infoOpen:worldstories');await click('infoBack');await click('infoOpen:worldrelations');await close();
      await click('tab:hunt');
      const header=p.locator('.era-hero');
      assert.match(await header.locator('.era-metrics').innerText(),locale==='ru'?/Выносл\./:/Stamina/);
      assert.match(await header.locator('.hero-level-badge').getAttribute('aria-label'),locale==='ru'?/^Уровень 120$/:/^Level 120$/);
      if(locale==='en')assert.doesNotMatch(await header.locator('.era-id small').innerText(),/[А-Яа-яЁё]/);
      await click('world:city');
      const map=p.locator('.city-atlas-open');const hit=await map.boundingBox();
      assert(hit&&hit.width>=43.9&&hit.height>=43.9);
      await map.click();await check('city-map');await close();await p.locator('#city-scope').selectOption('all');await p.locator('#city-filter').selectOption('all');
      await visible('[data-act^="infoOpen:quest/"]','quest-detail');await close();
      await click('cityPage:reputation');
      await click('cityPage:guild');
      await click('cityPage:titles');
      await p.locator('#city-owned').selectOption('owned');await check('owned-titles');
      await click('tab:shop');
      for(const group of ['supply','cards','premium','gear'])await click('era:goods:'+group);
      await click('shopPage:market');await click('infoOpen:trade/marketBuy:potions');await close();
      for(const mode of ['lots','sell','orders'])await click('era:market:'+mode);
      await click('shopPage:warehouse');await click('shopPage:village');
      await click('tab:settings');await click('infoOpen:arena');await close();
    }catch(error){errors.push({interaction:passed.at(-1),message:error.message});}
    finally{await ctx.close();}
    assert.deepEqual(crashes,[]);
    const stats={engine,width,height,locale,states:passed.length,status:errors.length?'FAIL':'PASS',last:passed.at(-1),errors};
    console.log(JSON.stringify(stats));
    if(process.env.QA_UI_GEOMETRY_NOTES==='1')console.log(JSON.stringify({engine,width,locale,notes}));
    if(errors.length)process.exitCode=1;
  }}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
