'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const fsAsync=require('node:fs/promises');
const http=require('node:http');
const path=require('node:path');
const {chromium,webkit,devices}=require('playwright');
const engine=process.argv[2]||'chromium',type={chromium,webkit}[engine];assert(type);
const dist=path.resolve(process.env.RIFT_QA_DIST||'dist');
const out=path.resolve(process.env.RIFT_QA_OUTPUT||'qa-output/rift-families');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer(async(req,res)=>{
 try{
  const pathname=new URL(req.url,'http://127.0.0.1').pathname;
  const file=path.resolve(dist,'.'+(pathname==='/'?'/index.html':pathname));
  if(!file.startsWith(dist+path.sep))return res.writeHead(404).end();
  res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
  return res.end(await fsAsync.readFile(file));
 }catch{return res.writeHead(404).end();}
});
const button=(p,act)=>p.locator(`${act.startsWith('safeConfirm:')?'.safe-confirm-actions ':''}button[data-act="${act}"]`).first();
const tap=(p,act)=>button(p,act).tap();
const layout=async p=>{
 const size=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));
 assert.ok(size.scroll<=size.w+1,JSON.stringify(size));
};
const waitApp=async p=>{if(!p.url().includes('summoners-v010c-demo.html'))await p.locator('[data-los-text="launch.enter"]').tap();await p.locator('#app').waitFor();};
async function clearToDecision(p,id,tier){
 // Bounded level/health fixtures to reach all UI branches without grinding.
 // Route transitions, victory, payouts and load validation are the real engine paths.
 await p.evaluate(({id,tier})=>{
  const x={id,seed:451,rarity:1,tier,theme:'forest',stored:false};
  s.rifts.stones.push(x);s.rifts.seq=id+1;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  if(!save())throw Error('test stone checkpoint failed');render();
 },{id,tier});
 await tap(p,'riftPick:'+id);await tap(p,'riftTier:'+tier);await tap(p,`riftEnter:${id}:${tier}`);
 await p.evaluate(()=>{
  for(let i=0;i<20&&s.run&&!G.Rifts.decision(s);i++){
   const room=G.Rifts.current(s);
   if(['altar','cache','trial'].includes(room.kind)){G.Rifts.choose(s,false);continue;}
   if(!G.Rifts.begin(s))throw Error('test room did not start');
   G.Rifts.victory(s);
  }
  if(!G.Rifts.decision(s)||s.fight||!save())throw Error('no persisted decision');render();
 });
 await p.locator('[data-rift-decision]').waitFor();
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const binary=engine==='webkit'?process.env.WEBKIT_PATH:process.env.CHROMIUM_PATH;
 const browser=await type.launch({...(binary?{executablePath:binary}:{}),...(engine==='chromium'?{args:['--no-sandbox','--mute-audio']}:{})});
 const url='http://127.0.0.1:'+server.address().port+'/';
 try{
 for(const width of [320,393,430]){
  const errors=[],locale=width===393?'en':'ru',ctx=await browser.newContext({...devices['iPhone 13'],viewport:{width,height:844},locale:locale==='ru'?'ru-RU':'en-US',serviceWorkers:'block'});
  const p=await ctx.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(()=>{window.setInterval=()=>0;window.confirm=()=>{throw Error('native confirm blocked in embedded view');};});
  await p.goto(url);await p.locator('[data-los-language]').selectOption(locale);await waitApp(p);
  await p.locator('#create input[name="name"]').fill('Rift UI QA');await p.locator('#create input[name="name"]').press('Enter');
  await p.locator('.world-hunt').waitFor();
  await tap(p,'infoOpen:worldmap');await tap(p,'mapRifts');
  assert.match(await p.locator('.ui21-rift-cover').innerText(),locale==='en'?/Any level/:/Любой уровень/);
  await tap(p,'riftStarter');
  assert.equal(await p.evaluate(()=>s.lv),1);
  const id=await p.evaluate(()=>s.rifts.stones[0].id),stone=await p.evaluate(()=>JSON.stringify(s.rifts.stones[0]));
  assert.equal(await p.locator('[data-act^="riftTier:"]:not(:disabled)').count(),8);
  assert.equal(await p.locator('[data-act="riftTier:0"]').getAttribute('aria-pressed'),'true');
  assert.ok(await button(p,`riftEnter:${id}:0`).isEnabled());
  await layout(p);
  await tap(p,'riftTier:7');
  const msg=await p.locator('.rift-fitness').innerText();assert.match(msg,locale==='en'?/can enter/:/Войти можно/);
  assert.ok(await button(p,`riftEnter:${id}:7`).isEnabled());
  assert.equal(await p.evaluate(()=>JSON.stringify(s.rifts.stones[0])),stone);
  await p.screenshot({scale:'css',path:path.join(out,`${engine}-${width}-select.png`)});
  await tap(p,`riftQueue:${id}:7`);
  assert.deepEqual(await p.evaluate(()=>s.rifts.queueTiers),{[id]:7});
  await tap(p,'riftQueueControl:pause');
  assert.ok(await p.evaluate(()=>s.rifts.queuePaused));
  await tap(p,'riftQueueControl:resume');
  assert.deepEqual(await p.evaluate(()=>[s.lv,s.run.stone.tier,s.rifts.queue.length,s.rifts.auto]),[1,7,0,true]);
  assert.ok(await p.evaluate(()=>!!journal.read(localStorage.getItem(KEY))));
  await p.reload();await waitApp(p);await p.locator('[data-rift-run]').waitFor();
  assert.equal(await p.evaluate(()=>s.run.stone.tier),7);
  await tap(p,'riftQuit');await tap(p,'safeConfirm:accept');
  assert.ok(await p.evaluate(()=>!s.run));
  // Set a fresh synthetic mid-level hero state in the same disposable browser.
  const material=await p.evaluate(()=>{s.lv=12;s.gold=40000;s.cubes=7;s.armorCubes=20;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.rifts.auto=false;
   const id=s.rifts.seq++;s.rifts.stones.push({id,seed:1337,tier:3,rarity:1,theme:'ice',stored:false});save();render();return id;});
  await tap(p,'tab:inventory');await tap(p,'invpage:rifts');await tap(p,'riftPick:'+material);await tap(p,'riftOpen:'+material);
  const selected=p.locator(`[data-rift-stone-id="${material}"]`);await selected.waitFor();
  await selected.locator('.rift-route-details > summary').tap();
  assert.match(await selected.locator('.rift-profile').innerText(),locale==='en'?/Rift act[\s\S]*Guardian/:/Акт разлома[\s\S]*Хранитель/);
  assert.doesNotMatch(await selected.locator('.ui21-rift-detail-title').innerText(),/ранг камня|stone rank/i);
  assert.doesNotMatch(await button(p,'riftPick:'+material).innerText(),/ · IV$/m);
  const rare=await p.evaluate(()=>{
   const x={id:s.rifts.seq++,seed:451,rarity:5,tier:7,theme:'forest',stored:false};
   s.rifts.stones.push(x);save();render();return x.id;
  });
  await tap(p,'riftPick:'+rare);
  const rareCard=p.locator(`[data-rift-stone-id="${rare}"]`), header=await rareCard.locator('.ui21-rift-detail-title').innerText();
  const model=await p.evaluate(id=>JSON.stringify(G.Rifts.stone(s,id)),rare);
  for(const tier of [0,7,0]){
   await tap(p,'riftTier:'+tier);
   const q=await p.evaluate(({id,tier})=>{const x=G.Rifts.stone(s,id),profile=G.Rifts.profile(x,tier),preview={...x,tier,rarity:profile.rarity};return {bonus:G.Rifts.bonus(preview),count:G.Rifts.stake(s,x,tier).safeCubes,mods:G.Rifts.modifiers(preview).length};},{id:rare,tier});
   assert.equal(q.count,tier===0?2:3);
   assert.ok((await rareCard.locator('.rift-fitness').innerText()).includes('+'+q.bonus+'%'));
   assert.ok((await rareCard.locator('[data-rift-cubes]').innerText()).includes('×'+q.count));
   assert.ok((await rareCard.locator('details[data-ui-detail^="rift-mods"] summary').innerText()).includes('('+q.mods+')'));
   assert.equal(await rareCard.locator('.ui21-rift-detail-title').innerText(),header);
  }
  assert.equal(await p.evaluate(id=>JSON.stringify(G.Rifts.stone(s,id)),rare),model);
  const found=await p.evaluate(()=>{const el=document.createElement('div');el.innerHTML=lootItem({type:'riftStone',id:'forest~7~5',count:1,status:'kept'});return el.textContent;});
  assert.doesNotMatch(found,/ступень|tier|ранг|rank/i);
  assert.ok(found.includes(await p.evaluate(()=>riftText('mechanic.'+rift.profile({theme:'forest',tier:7,seed:1,rarity:5}).mechanic+'.title'))));
  await layout(p);
  await tap(p,'riftPick:'+material);
  await tap(p,'riftTier:0');
  const forge=selected.locator('details[data-ui-detail^="rift-forge"] summary');await forge.tap();
  await tap(p,`riftQuote:${material}:rarity`);await tap(p,`riftForge:${material}:rarity`);
  assert.equal(await p.evaluate(id=>G.Rifts.stone(s,id).rarity,material),2);
  await tap(p,`riftMove:${material}:store`);
  assert.equal(await p.evaluate(id=>G.Rifts.stone(s,id).stored,material),true);
  await tap(p,'tab:shop');await tap(p,'shopPage:warehouse');await tap(p,'riftPick:'+material);await tap(p,`riftMove:${material}:bag`);
  assert.equal(await p.evaluate(id=>G.Rifts.stone(s,id).stored,material),false);
  await tap(p,'tab:inventory');await tap(p,'invpage:rifts');await tap(p,'riftPick:'+material);
  await tap(p,`riftSell:${material}`);await tap(p,'safeConfirm:cancel');
  assert.ok(await p.evaluate(id=>!!G.Rifts.stone(s,id),material));
  await tap(p,'riftOpen:'+material);
  // See the practice warning for an overleveled hero: the entry button remains enabled.
  await p.evaluate(()=>{s.lv=80;s.hp=G.maxHp(s);s.mp=G.maxMp(s);save();render();});
  await tap(p,'riftTier:0');const practice=p.locator('[data-rift-practice]');await practice.waitFor();
  assert.match(await practice.innerText(),locale==='en'?/No wager/:/Без ставки/);
  assert.equal(await p.locator('[data-rift-cubes]').count(),0);
  assert.ok(await button(p,`riftEnter:${material}:0`).isEnabled());
  await p.evaluate(()=>{s.lv=12;s.hp=G.maxHp(s);s.mp=G.maxMp(s);save();render();});
  const first=await p.evaluate(()=>s.rifts.seq);await clearToDecision(p,first,1);
  const baseline=await p.evaluate(()=>({gold:s.gold,cubes:s.cubes,wins:s.rifts.wins,q:G.Rifts.decision(s)}));
  const decision=p.locator('[data-rift-decision]'),choice=await decision.innerText();
  for(const n of [baseline.q.safeCubes,baseline.q.wagerCubes])assert.ok(choice.includes('×'+n),choice);
  assert.match(choice,new RegExp(''+baseline.q.duration));
  assert.equal(await p.locator('.echo-combat').count(),0);
  await layout(p);await p.screenshot({scale:'css',path:path.join(out,`${engine}-${width}-decision.png`)});
  await p.reload();await waitApp(p);await p.locator('[data-rift-decision]').waitFor();
  await tap(p,'riftDecision:bank');
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.cubes,s.rifts.wins,s.rifts.last.wager]),[baseline.gold,baseline.cubes+baseline.q.safeCubes,baseline.wins,'banked']);
  const second=await p.evaluate(()=>s.rifts.seq);await clearToDecision(p,second,1);
  const risk=await p.evaluate(()=>({cubes:s.cubes,gold:s.gold,q:G.Rifts.decision(s)}));
  await tap(p,'riftDecision:risk');await p.locator('.echo-combat [data-rift-surge]').waitFor();
  assert.equal(await p.locator('[data-rift-decision]').count(),0);
  assert.match(await p.locator('[data-rift-surge]>small').innerText(),new RegExp(''+risk.q.duration));
  assert.ok(await p.locator('[data-rift-surge] progress').evaluate(q=>q.value===q.max));
  await layout(p);await p.screenshot({scale:'css',path:path.join(out,`${engine}-${width}-surge.png`)});
  await p.reload();await waitApp(p);await p.locator('.echo-combat [data-rift-surge]').waitFor();
  await tap(p,'riftQuit');
  assert.match(await p.locator('#safe-confirm-copy').innerText(),locale==='en'?/main loot/:/Основная добыча/);
  await tap(p,'safeConfirm:accept');
  assert.deepEqual(await p.evaluate(()=>[s.gold,s.cubes,s.rifts.last.wager]),[risk.gold,risk.cubes,'lost']);
  assert.deepEqual(errors,[]);
  console.log(`PASS ${engine} ${width}px ${locale}: real taps Map/Bag/Forge/Queue/Practice/Wager, saved choices and surge, no UI overflow`);
  await ctx.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>server.close());
