'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,host,launch,context,profile}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'chromium',out='qa-output/rank-v034/'+engine;
fs.mkdirSync(out,{recursive:true});
(async()=>{const l=await host(),b=await launch(engine);try{
 for(const width of [320,393,430]){
  const c=await context(b,width,2),p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{navigator.serviceWorker.register=()=>Promise.reject(Error('isolated UI'));const timer=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:timer(cb,ms,...a);});
  await p.goto(l.url+GAME);await p.waitForSelector('#create');
  const ids=await p.evaluate(raw=>{
   s=G.load(JSON.stringify(raw));s.lv=150;s.fight=null;s.run=null;s.auto=false;
   const models=['silver_staff','rune_staff','frost_staff','ember_staff','obsidian_staff','storm_staff','moon_staff','ancient_staff','sun_staff','abyss_staff','void_staff','celestial_staff'];
   const ids=models.map(k=>G.grantGear(s,k,()=>.5,true));if(ids.some(id=>!id))throw Error('grant gear');
   if(!G.equip(s,ids[2]))throw Error('equip');
   const expected=[3,4,5,6,7,8,9,10,11,12,13,14];
   if(ids.some((id,i)=>gearDisplayRank(G.gearFor(id))!==expected[i]))throw Error('tier mapping');
   for(const g of Object.values(G.gear)){
    const rank=gearDisplayRank(g),levels=[1,10,20,30,40,50,65,80,90,100,110,120,135,150];
    const expected=levels.reduce((r,n,i)=>g.lv>=n?i+1:r,1);
    if(rank!==expected||g.rank<1||g.rank>7)throw Error(g.name);
   }
   tab='inventory';inventoryPage='gear';invReset();invSort='rank';invSlot='weapon';render();
   const ranks=invFiltered().map(id=>gearDisplayRank(G.gearFor(id)));
   if(ranks.some((r,i)=>i&&r>ranks[i-1]))throw Error('sort');
   return ids;
  },profile(150,0));
  const cell=id=>p.locator('.inv-bag-grid [data-act="invOpen:'+id+'"]');
  assert.match(await cell(ids[0]).locator('.inv-rank').innerText(),/R3/);
  assert.match(await cell(ids[0]).locator('.inv-rank-delta').innerText(),/▼/);
  assert.match(await cell(ids[3]).locator('.inv-rank-delta').innerText(),/▲/);
  assert.match(await cell(ids[11]).locator('.inv-rank').innerText(),/R14/);
  assert.equal(await cell(ids[2]).locator('.inv-rank-delta').count(),0);
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&[...app.querySelectorAll('.inv-rank')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().right<=e.closest('.inv-cell').getBoundingClientRect().right+1)));
  await p.screenshot({path:out+'/inventory-'+width+'.png'});
  await cell(ids[3]).tap();assert.match(await p.locator('.inv-detail-main').innerText(),/Ранг R6/);
  assert.match(await p.locator('.inv-rank-note').innerText(),/надето R5.*▲ \+1/);
  await p.screenshot({path:out+'/detail-'+width+'.png'});
  await p.locator('[data-act="forge:'+ids[3]+'"]').first().tap();
  assert.match(await p.locator('.forge-profile').innerText(),/R6.*Группа кузницы 3/s);
  await p.locator('[data-act="forgeMode:transfer"]').tap();
  assert.match(await p.locator('.inv-forge').innerText(),/группа кузницы/);
  assert.deepEqual(errors,[]);await c.close();console.log('PASS ranks R1–R14, arrows, sorting, details, forge',engine,width);
 }
}finally{await b.close();l.close()}})().catch(e=>{console.error(e);process.exitCode=1});
