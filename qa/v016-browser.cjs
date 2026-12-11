'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const pw=require('playwright');
const {loadEngine,fixture,GAME,T}=require('./merge-pwa-fixture.cjs');
const engine=process.argv[2]||'chromium',type=pw[engine];
const out=path.join('qa-output','v016',engine);
const G=loadEngine(fs.readFileSync(GAME));
const profile=fixture(G,'summoner','beast','dawn');
profile.questState.q1={status:'active',progress:3};
profile.cityStory.reputation[0]=550;
profile.cityStory.titles.push('region-0');
profile.cityStory.parcels['supplies:0']=1;
profile.cityStory.history=[{key:'gear:0',lines:['Проверочная находка']}];
const raw=JSON.stringify(G.load(JSON.stringify(profile)));
const types={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve('.','.'+pathname);
  if(!file.startsWith(process.cwd()+path.sep)){res.writeHead(403).end();return;}
  res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));
 }catch{res.writeHead(404).end();}
});
const button=(p,a)=>p.locator(`[data-act="${a}"]`).first();
const click=async(p,a)=>{
 const element=button(p,a);
 await element.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));
 await element.click({timeout:8000});
};
const idle=p=>p.waitForFunction(()=>!cityPending);
const assertFit=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth)<=1);
const rows=[];
async function setup(p,url){
 await p.goto(url);
 await p.evaluate(({raw,T})=>{s=G.load(raw);storageBytes=localStorage.getItem(KEY);if(!save())throw Error('fixture save');render();},{raw,T});
}
(async()=>{
 let browser;
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  const url='http://127.0.0.1:'+server.address().port+'/'+GAME;
  fs.mkdirSync(out,{recursive:true});
  browser=await type.launch();
  for(const [width,height] of [[320,568],[393,852],[393,725],[430,932]]){
   const ctx=await browser.newContext({...engine==='webkit'?pw.devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height},serviceWorkers:'block'});
   await ctx.addInitScript(now=>{Date.now=()=>now;window.setInterval=()=>0;},T);
   try{
    const p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));

    // RACE.UI.1: actual native form, each race and saved hero, before the City fixture.
    await p.goto(url);
    await p.locator('.race-grid').waitFor();
    assert.equal(await p.locator('.race-card').count(),3);
    await assertFit(p);
    for(const race of ['shadow','dawn','wild']){
     const card=p.locator('.race-card[data-race="'+race+'"]');
     await card.click();
     assert.equal(await p.locator('input[name=race]:checked').inputValue(),race);
     assert.equal(await p.locator('.race-detail:visible').count(),1);
     assert.equal(await p.locator('.race-detail:visible').getAttribute('data-race'),race);
     const loaded=await card.locator('img').evaluate(async (image,race)=>{await image.decode();const expected={shadow:['moon','#b7a1db'],dawn:['sun','#e2c17c'],wild:['leaf','#87b18c']}[race];const svg=decodeURIComponent(image.getAttribute('src').split(',').slice(1).join(','));return image.naturalWidth>0&&image.getAttribute('src').startsWith('data:image/svg+xml,')&&svg.includes(ART_PATHS[expected[0]])&&svg.includes(expected[1]);},race);
     assert(loaded,'Race asset '+race);
     assert(await card.evaluate(e=>e.getBoundingClientRect().height)>=44);
     await assertFit(p);
     await p.locator('#create input[name=name]').fill('RC2 '+race);
     if(width===393&&height===852)await p.screenshot({path:path.join(out,'00-race-'+race+'.png'),animations:'disabled'});
     await p.locator('#create button').click();
     await p.waitForFunction(()=>!!s);
     assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).race),race);
     assert.equal(await p.evaluate(()=>s.name),'RC2 '+race);
     await p.evaluate(()=>{s=null;localStorage.removeItem(KEY);storageBytes=null;render();});
     await p.locator('.race-grid').waitFor();
    }

    await setup(p,url);
    const screen=async name=>{if(width===393&&height===852)await p.screenshot({path:path.join(out,name+'.png'),animations:'disabled'});};
    const before=await p.evaluate(()=>({zone:s.zone,target:s.offlineTarget,enemySelected}));
    await click(p,'world:city');
    await p.locator('.city-hub').waitFor();
    assert.equal(await p.locator('#city-viewed option').count(),14);
    await p.selectOption('#city-viewed','13');
    assert.match(await p.locator('.city-header').innerText(),/Вечная цитадель/);
    const after=await p.evaluate(()=>({zone:s.zone,target:s.offlineTarget,enemySelected}));
    assert.deepEqual(after,before);
    const assets=await p.evaluate(async()=>Promise.all([...Array.from({length:14},(_,i)=>R10eAssets.cityPanorama(i)),R10eAssets.cityEmblem(0).path].map(async src=>{
     const image=new Image();image.src=src;await image.decode();return [image.naturalWidth,image.naturalHeight];
    })));
    assert.deepEqual(assets.slice(0,14),Array.from({length:14},()=>[380,136]));assert.deepEqual(assets[14],[576,576]);
    await assertFit(p);
    await p.selectOption('#city-viewed','0');
    await p.selectOption('#city-scope','all');
    await p.selectOption('#city-filter','ready');
    await screen('01-city-quests');
    await click(p,'infoOpen:quest/q1');
    assert.match(await p.locator('.city-quest-detail').innerText(),/Первые шаги/);
    assert(await button(p,'cityClaim:q1').evaluate(e=>e.getBoundingClientRect().height)>=44);
    await screen('02-quest-reward');
    const second=await ctx.newPage();await second.goto(url);await second.waitForFunction(()=>!!s);
    const gold=await p.evaluate(()=>s.gold);
    await click(p,'cityClaim:q1');await idle(p);
    assert.equal(await p.evaluate(()=>s.gold),gold+G.quests.q1.gold);
    assert.equal(await p.evaluate(()=>s.questState.q1.status),'claimed');
    await second.evaluate(()=>{tab='hunt';worldPage='city';infoStack=['quest/q1'];render();});
    await click(second,'cityClaim:q1');await idle(second);
    assert.equal(await second.evaluate(()=>JSON.parse(localStorage.getItem(KEY)).gold),gold+G.quests.q1.gold);
    assert.equal(await second.evaluate(()=>s.questState.q1.status),'active');
    await second.close();
    await p.locator('.info-sheet [data-act="infoClose"]').click();
    // HOTFIX: actual summary clicks; repeat the runtime render and move sibling content.
    await p.selectOption('#city-filter','open');
    const completed=p.locator('details[data-city-detail="quests-done"]');
    await completed.locator('summary').click();
    assert(await completed.evaluate(d=>d.open));
    await p.evaluate(()=>{for(let i=0;i<6;i++)render();});
    assert(await completed.evaluate(d=>d.open));
    assert(await completed.locator('[data-act="infoOpen:quest/q1"]').isVisible());
    await p.selectOption('#city-scope','local');
    assert(await completed.evaluate(d=>d.open));
    await screen('07-completed-quests-open');
    await completed.locator('summary').click();
    await p.evaluate(()=>{for(let i=0;i<6;i++)render();});
    assert.equal(await completed.evaluate(d=>d.open),false);
    await click(p,'cityPage:reputation');
    await assertFit(p);await screen('03-reputation');
    await click(p,'cityRank:0:1');await idle(p);
    assert(await p.evaluate(()=>s.cityStory.ranks['0:1']));
    await click(p,'cityPage:guild');await assertFit(p);
    assert(await p.locator('.guild-card').count()>5);
    await screen('04-guild');
    const contract='city-contract-elite-0';
    await click(p,'guildAccept:'+contract);await idle(p);
    assert(await p.evaluate(id=>G.guildStatus(s,id).accepted,contract));
    await click(p,'cityPage:titles');
    await p.selectOption('#city-owned','owned');await assertFit(p);
    await click(p,'cityTitle:region-0');await idle(p);
    await screen('05-titles');
    assert.equal(await p.evaluate(()=>s.cityStory.active),'region-0');
    await click(p,'tab:inventory');await click(p,'echoMode:chests');
    await p.locator('.city-parcels').waitFor();
    const history=p.locator('details[data-city-detail="reward-history"]');
    await history.locator('summary').click();
    await p.evaluate(()=>{for(let i=0;i<6;i++)render();});
    assert(await history.evaluate(d=>d.open));
    const count=await p.evaluate(()=>s.cityStory.parcels['supplies:0']);
    await p.evaluate(()=>{window.realWrite=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('test quota');};});
    await click(p,'cityParcel:supplies:0');await idle(p);
    assert.equal(await p.evaluate(()=>s.cityStory.parcels['supplies:0']),count);
    await p.evaluate(()=>{Storage.prototype.setItem=window.realWrite;});
    await click(p,'cityParcel:supplies:0');await idle(p);
    assert.equal(await p.evaluate(()=>s.cityStory.parcels['supplies:0']),count-1);
    await p.locator('.city-reveal').waitFor();await screen('06-echo-reward');
    assert(await history.evaluate(d=>d.open),'History must survive inserted reward reveal');
    await history.locator('summary').click();
    await p.evaluate(()=>{for(let i=0;i<6;i++)render();});
    assert.equal(await history.evaluate(d=>d.open),false);
    await assertFit(p);assert.deepEqual(errors,[]);
    rows.push({width,height,assets:assets.length,cities:14,multiTab:true,quotaRollback:true,completedDisclosure:true,historyDisclosure:true});
   }finally{await ctx.close();}
  }
  fs.writeFileSync(path.join(out,'ui.json'),JSON.stringify({engine,status:'PASS',rows},null,2)+'\n');
  console.log('PASS '+engine+' City '+rows.length+' viewports');
 }finally{if(browser)await browser.close();server.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
