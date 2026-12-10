'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict'),{chromium,webkit,devices}=require('playwright');
const root=process.cwd(),battle=process.argv[2]==='--battle',guild=battle||process.argv[2]==='--guild',dev2=guild||process.argv[2]==='--dev2',engine=process.argv[3]||'chromium';
const game='summoners-v010c-demo.html',dir=path.resolve(process.env.QA_ARTIFACTS||'qa-artifacts',engine);
fs.mkdirSync(dir,{recursive:true});
const rows=[],hash=b=>crypto.createHash('sha256').update(b).digest('hex'),persist=()=>fs.writeFileSync(path.join(dir,'report.json'),JSON.stringify(rows,null,2));
async function check(name,fn){try{rows.push({name,pass:true,detail:await fn()});}catch(e){rows.push({name,pass:false,error:String(e.stack||e)});}persist();console.log(JSON.stringify(rows.at(-1)));return rows.at(-1).pass;}
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml','.json':'application/json','.webmanifest':'application/manifest+json'};
let serverOffline=false,blockedRequests=0;
const server=http.createServer((req,res)=>{if(serverOffline){blockedRequests++;req.socket.destroy();return;}try{const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':decodeURIComponent(u.pathname)));if(!p.startsWith(root+path.sep))return res.writeHead(403).end();res.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(fs.readFileSync(p));}catch{res.writeHead(404).end();}});
const btn=(p,a)=>a==='infoClose'?p.locator('.info-sheet .info-close'):p.locator('button[data-act="'+a+'"]').first(),click=(p,a)=>btn(p,a).click();
const fields=p=>p.evaluate(()=>JSON.stringify(Object.fromEntries(['lv','gold','jp','crystals','cards','pets','activePet','petBelt','petFarm','tamingRank','owned','items','professionMastery'].map(k=>[k,s[k]]))));
const layout=p=>p.evaluate(()=>{const body=document.querySelector('.info-body'),sheet=document.querySelector('.info-sheet');return {viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,sheet:sheet?.getBoundingClientRect().width,bodyWidth:body?.clientWidth,bodyScroll:body?.scrollWidth,smallButtons:[...document.querySelectorAll('.petbook-filters button,.petbook-pick,.petbook-pages button,.petbook-options button,.petbook-source button')].filter(b=>b.getBoundingClientRect().height<43.5).map(b=>b.dataset.act),broken:[...document.querySelectorAll('#info-overlay img')].filter(i=>i.complete&&!i.naturalWidth).map(i=>i.src)}});
async function dimensions(p){const a=await layout(p);assert.equal(a.viewport,a.documentWidth);assert(a.bodyScroll<=a.bodyWidth+1,JSON.stringify(a));assert.deepEqual(a.smallButtons,[]);assert.deepEqual(a.broken,[]);const bounds=await p.evaluate(()=>{const t=document.querySelector('.petbook-compare');if(!t)return null;const rows=[...t.querySelectorAll('.petbook-compare-row')],first=rows[0].getBoundingClientRect(),last=rows.at(-1).getBoundingClientRect(),rect=t.getBoundingClientRect();return {rows:rows.length,tableHeight:rect.height,contentHeight:t.scrollHeight,first:first.top,last:last.bottom,top:rect.top,bottom:rect.bottom,bodyScroll:document.querySelector('.info-body').scrollHeight,bodyClient:document.querySelector('.info-body').clientHeight};});if(bounds){assert.equal(bounds.rows,14);assert(bounds.contentHeight<=bounds.tableHeight+2,JSON.stringify(bounds));assert(bounds.last<=bounds.bottom+1,JSON.stringify(bounds));assert(bounds.first>=bounds.top-1,JSON.stringify(bounds));}return {...a,bounds};}
async function scenario(browser,width,base){const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));try{
await p.goto(base+'/'+game);await p.locator('input[name=name]').fill('QA R13');await p.locator('#create button').click();await p.waitForFunction(()=>!!s);
await click(p,'tab:pets');await click(p,'infoOpen:petbook');await p.locator('.petbook-card').first().waitFor();
const before=await fields(p);
if(!await check(width+' empty collection, all species, page navigation and source',async()=>{assert.equal(await p.locator('.petbook-card').count(),6);assert.equal(await btn(p,'petBookPick:species:wolf').innerText(),'+ Сравнить');await p.screenshot({path:path.join(dir,width+'-all-book.png')});await click(p,'petBookFilter:owned');assert.equal(await p.locator('.petbook-card').count(),0);await click(p,'petBookFilter:missing');assert.equal(await p.locator('.petbook-card').count(),6);await click(p,'petBookFilter:all');await click(p,'petBookPage:next');assert(await btn(p,'infoOpen:petkind/wyrm').count());await click(p,'infoOpen:petkind/wyrm');assert((await p.locator('.info-body').innerText()).includes('3,5%'));assert((await p.locator('.info-body').innerText()).includes('4%'));assert((await p.locator('.info-body').innerText()).includes('Древний вирм'));await p.screenshot({path:path.join(dir,width+'-wyrm.png')});const d=await dimensions(p);await click(p,'infoOpen:monster/voidwyrm');assert((await p.locator('.info-body').innerText()).includes('Древний вирм'));await click(p,'infoBack');await click(p,'infoBack');assert.equal(await p.locator('.petbook-card').count(),6);await click(p,'petBookPage:prev');return d;}))return;
if(!await check(width+' species comparison, selection and read-only state',async()=>{await click(p,'petBookPick:species:wolf');await click(p,'petBookPage:next');await click(p,'petBookPick:species:wyrm');await click(p,'infoOpen:petcompare');const t=await p.locator('.petbook-compare').innerText();assert(t.includes('Серый волк')&&t.includes('Древний вирм'));const d=await dimensions(p);await p.locator('.petbook-compare').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-compare.png')});await p.locator('.petbook-compare-row').last().scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-compare-bottom.png')});await click(p,'petBookPick:species:titan');assert((await p.locator('.petbook-compare').innerText()).includes('Рунный титан'));assert.equal(await fields(p),before);await click(p,'infoClose');assert.equal(await p.locator('#info-overlay').count(),0);return d;}))return;
await p.evaluate(()=>{s.lv=150;s.path='summoner';s.spec='beast';s.jlv=50;const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'wyrm');s.pets[a].lv=100;s.pets[a].stage=3;s.pets[a].training.power=3;s.pets[b].lv=150;s.pets[b].stage=3;s.pets[b].plus=4;G.assignPet(s,a,'active');G.assignPet(s,b,'belt');s.hp=G.maxHp(s);s.mp=G.maxMp(s);save();render();});const owned=await fields(p);
await check(width+' owned comparison and collection controls preserved',async()=>{await click(p,'infoOpen:petbook');await click(p,'petBookFilter:owned');assert.equal(await p.locator('.petbook-card').count(),2);await p.screenshot({path:path.join(dir,width+'-book.png')});await click(p,'infoOpen:petcompare');await click(p,'petBookMode:owned');await click(p,'petBookPick:owned:wolf');await click(p,'petBookPick:owned:wyrm');assert((await p.locator('.petbook-compare').innerText()).includes('150 / 3 / 4'));const d=await dimensions(p);await p.locator('.petbook-compare').scrollIntoViewIfNeeded();await p.screenshot({path:path.join(dir,width+'-owned-compare.png')});assert.equal(await fields(p),owned);await click(p,'infoClose');assert(await btn(p,'petSelect:wyrm').count());await click(p,'petSelect:wyrm');await click(p,'infoOpen:pet/wyrm');assert(await btn(p,'petBookPick:owned:wyrm').count());await click(p,'infoClose');assert.equal(await fields(p),owned);await p.reload();await p.waitForFunction(()=>!!s);assert.equal(await fields(p),owned);assert.deepEqual(errors,[]);return d;});
}finally{await ctx.close();}}


async function cardWindows(browser,width,base){
const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width,height:852},serviceWorkers:'block'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
const seen={};
const verify=async(selector,n,kind='item')=>{const paths=await p.locator(selector).evaluateAll(async xs=>{for(const i of xs){i.loading='eager';await i.decode();if(!i.naturalWidth)throw Error('broken '+i.src);}return xs.map(i=>i.getAttribute('src'));});assert.equal(paths.length,n,selector+JSON.stringify(paths));assert(paths.every(x=>x.startsWith('assets/petcard/')&&x.endsWith('_'+kind+'.webp')),JSON.stringify(paths));return paths;};
const shot=async n=>{assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);await p.screenshot({path:path.join(dir,width+'-'+n+'.png')});};
try{await p.goto(base+'/'+game);await p.locator('input[name=name]').fill('QA cards');await p.locator('#create button').click();await p.waitForFunction(()=>!!s);
await p.evaluate(()=>{s.lv=150;s.path='summoner';s.spec='spirit';s.jlv=50;s.gold=100000;s.jp=30000;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);for(const [i,k] of Object.keys(G.pets).entries())s.cards[k]=i+1;const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'wyrm');s.pets[a].stage=3;s.pets[a].lv=100;s.pets[b].stage=2;s.pets[b].lv=50;G.assignPet(s,a,'active');G.assignPet(s,b,'belt');s.hp=G.maxHp(s);s.mp=G.maxMp(s);save();render();});
const snapshot=await fields(p);
await click(p,'tab:pets');assert.equal(await p.locator('.growth-pet-card img[src="assets/pet/wolf_s3.png"]').count(),1);assert.equal(await p.locator('.growth-pet-card img[src="assets/pet/wyrm_s2.png"]').count(),1);await shot('collection');
await click(p,'infoOpen:petbook');seen.book=await verify('.petbook-open img',6,'book');await dimensions(p);await shot('book1');await click(p,'petBookPage:next');seen.book.push(...await verify('.petbook-open img',6,'book'));assert.equal(new Set(seen.book).size,12);await dimensions(p);await shot('book2');await click(p,'infoOpen:petkind/wyrm');await verify('.petbook-detail img',1,'book');await click(p,'infoBack');await click(p,'infoClose');
await click(p,'tab:inventory');await click(p,'invpage:cards');seen.inventory=await verify('.petcard-bag-cell img',12);const counts=await p.locator('.petcard-bag-cell small').allTextContents();assert(counts.every((t,i)=>t.includes('· '+(i+1)+' шт.')));await shot('inventory');
await click(p,'tab:shop');seen.shop=await verify('.trade-row[data-act^="infoOpen:trade/buy:card:"] img[src*="assets/petcard/"]',12);await click(p,'infoOpen:trade/buy:card:wolf');await verify('.trade-profile img',1);await shot('trade');await click(p,'infoClose');await click(p,'shopPage:market');seen.market=await verify('.trade-row[data-act^="infoOpen:trade/marketBuy:card"] img[src*="assets/petcard/"]',3);await click(p,'infoOpen:trade/marketBuy:cardWolf');await verify('.trade-profile img',1);await click(p,'infoClose');await shot('market');await click(p,'shopPage:warehouse');const warehouse=[];for(let i=0;i<5;i++){warehouse.push(...await p.locator('.warehouse-head img[src*="assets/petcard/"]').evaluateAll(async xs=>{for(const i of xs){i.loading='eager';await i.decode();}return xs.map(i=>i.getAttribute('src'))}));const next=btn(p,'catalogPage:warehouse:next');if(!await next.count()||!await next.isEnabled())break;await next.click();}assert.equal(new Set(warehouse).size,3);seen.warehouse=warehouse;await shot('warehouse');
await click(p,'tab:hunt');await click(p,'enemyPick:wolf');await verify('.world-tame img[src*="petcard/"]',1);await shot('hunt');await click(p,'infoOpen:bestiary');await p.evaluate(()=>{infoStack=['monster/wolf'];render()});await verify('.info-body img[src*="petcard/"]',1);await click(p,'infoClose');
await click(p,'tab:settings');await p.evaluate(()=>{s.rewardMeta.history=[{enemy:'wolf',mode:'manual',items:Object.keys(G.pets).map(id=>({type:'card',id,count:1,status:'kept'}))}];save();render();});await click(p,'lootHistory');seen.reward=await verify('#historyPanel .loot-item img[src*="petcard/"]',12);await shot('reward');
assert.equal(await fields(p),snapshot);await p.reload();await p.waitForFunction(()=>!!s);assert.equal(await fields(p),snapshot);
const migration=await p.evaluate(()=>[1,2,3,4,5,6,7,8,9].map(version=>{const x=G.fresh('migration');x.version=version;x.gold=12345;x.cards.wolf=7;const v=G.load(JSON.stringify(x));return !!v&&v.version===9&&v.gold===12345&&v.cards.wolf===7;}));assert(migration.every(Boolean));assert.deepEqual(errors,[]);
return{windowCounts:Object.fromEntries(Object.entries(seen).map(([k,v])=>[k,v.length])),realEvolution:true,saveUnchanged:true,migrations:9};
}finally{await ctx.close();}
}

async function bookGrid(page, expected) {
 const result=await page.locator('.petbook-grid').evaluate(async grid=>{
  const cards=[...grid.querySelectorAll('.petbook-card')];
  const rect=element=>element.getBoundingClientRect();
  const ids=[],images=[];
  for(const card of cards){
   const open=card.querySelector('.petbook-open'),image=open.querySelector('img');
   if(!image)throw Error('Missing book image');
   await image.decode();
   ids.push(open.dataset.act.split('/').at(-1));
   images.push({path:image.getAttribute('src'),width:image.naturalWidth,height:image.naturalHeight});
   for(const node of card.querySelectorAll('b,small,button')){
    const box=rect(node),parent=rect(card);
    if(box.left<parent.left-1||box.right>parent.right+1||node.scrollWidth>node.clientWidth+1||node.scrollHeight>node.clientHeight+1)
     throw Error('Clipped or overflowing card text: '+node.textContent);
    if(node.matches('button')&&(box.height<44||box.width<44))throw Error('Small touch target: '+node.textContent);
   }
  }
  return {
   ids,images,tracks:getComputedStyle(grid).gridTemplateColumns.split(' ').map(parseFloat),
   tops:cards.map(card=>rect(card).top),height:Math.round(rect(grid).height)
  };
 });
 assert.deepEqual(result.ids,expected);
 assert.equal(result.tracks.length,3);
 assert(Math.max(...result.tracks)-Math.min(...result.tracks)<1);
 assert.equal(new Set(result.tops).size,Math.ceil(expected.length/3));
 for(let row=0;row<expected.length;row+=3)assert.equal(new Set(result.tops.slice(row,row+3)).size,1);
 for(const image of result.images){
  assert.match(image.path,/^assets\/petcard\/.+_book\.webp$/);
  assert.equal(image.width,192);
  assert.equal(image.height,240);
 }
 await dimensions(page);
 return result;
}

async function dev2Book(browser,width,base){
 const ctx=await browser.newContext({
  ...(engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1}),
  viewport:{width,height:852},serviceWorkers:'block',reducedMotion:'reduce'
 });
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(String(error)));
 try{
  await page.goto(base+'/'+game);
  await page.getByPlaceholder('Имя героя').fill('QA Книга');
  await page.locator('#create button').click();
  await click(page,'tab:pets');
  await click(page,'infoOpen:petbook');
  const ids=await page.evaluate(()=>Object.keys(G.pets));
  const body=page.locator('.info-body');
  const scrollTop=()=>body.evaluate(element=>element.scrollTop);
  const shot=async label=>page.screenshot({path:path.join(dir,width+'-'+label+'.png'),scale:'css'});
  const selected=async action=>assert.equal(await btn(page,action).getAttribute('aria-pressed'),'true');
  const first=await bookGrid(page,ids.slice(0,6));
  assert.equal(await btn(page,'petBookPage:prev').isDisabled(),true);
  assert.equal(await btn(page,'petBookPage:next').getAttribute('aria-label'),'Следующая страница');
  if(engine==='chromium'||width===393)await shot('book-1');
  await click(page,'petBookFilter:owned');
  await bookGrid(page,[]);
  assert.equal(await page.locator('.petbook-empty').count(),1);
  await click(page,'petBookFilter:all');

  await page.evaluate(()=>{
   s.lv=150;
   const wolf=G.grantPet(s,'wolf'),wyrm=G.grantPet(s,'wyrm');
   s.pets[wolf].lv=100;s.pets[wolf].stage=3;s.pets[wolf].training.power=3;
   s.pets[wyrm].lv=50;s.pets[wyrm].stage=2;s.pets[wyrm].plus=4;
   G.assignPet(s,wolf,'active');G.assignPet(s,wyrm,'belt');
   s.gold=24368;s.jp=3917;s.cards.wolf=5;save();render();
  });
  const before=await fields(page);
  await click(page,'petBookPick:species:wolf');
  await selected('petBookPick:species:wolf');

  // Use a shorter viewport to exercise scroll even when two rows fit at 852 px.
  await page.setViewportSize({width,height:560});
  await btn(page,'petBookPage:next').focus();
  await body.evaluate(element=>{element.scrollTop=element.scrollHeight;});
  assert((await scrollTop())>0);
  await page.keyboard.press('Enter');
  assert.equal(await scrollTop(),0);
  assert.equal(await page.evaluate(()=>document.activeElement.dataset.act),'infoOpen:petkind/'+ids[6]);
  const second=await bookGrid(page,ids.slice(6));
  assert.equal(await btn(page,'petBookPage:next').isDisabled(),true);
  await page.setViewportSize({width,height:852});
  if(width===393)await shot('book-2');

  await page.setViewportSize({width,height:560});
  const pick=btn(page,'petBookPick:species:wyrm');
  await pick.scrollIntoViewIfNeeded();
  const offset=await scrollTop();
  assert(offset>0);
  await pick.click();
  await selected('petBookPick:species:wyrm');
  assert.equal(await scrollTop(),offset);
  await click(page,'petBookPage:prev');
  assert.equal(await scrollTop(),0);
  await selected('petBookPick:species:wolf');
  await bookGrid(page,ids.slice(0,6));

  await click(page,'petBookPage:next');
  await body.evaluate(element=>{element.scrollTop=element.scrollHeight;});
  assert((await scrollTop())>0);
  // A filter click scrolls the control into view. Trigger it from the keyboard
  // without moving the viewport first so this asserts the application's reset.
  await btn(page,'petBookFilter:owned').evaluate(button=>button.focus({preventScroll:true}));
  await page.keyboard.press('Enter');
  assert.equal(await scrollTop(),0);
  await selected('petBookFilter:owned');
  await bookGrid(page,['wolf','wyrm']);
  assert.equal(await page.locator('.petbook-pages').count(),0);
  await click(page,'petBookFilter:missing');
  const missing=ids.filter(id=>!['wolf','wyrm'].includes(id));
  await bookGrid(page,missing.slice(0,6));
  await click(page,'petBookPage:next');
  await bookGrid(page,missing.slice(6));
  await click(page,'petBookFilter:all');
  await bookGrid(page,ids.slice(0,6));

  await page.setViewportSize({width,height:852});
  await click(page,'infoOpen:petkind/wolf');
  assert.match(await body.innerText(),/Приручение · базовое/);
  await click(page,'infoBack');
  await click(page,'infoOpen:petcompare');
  const compare=page.locator('.petbook-compare');
  assert.match(await compare.innerText(),/Серый волк[\s\S]*Древний вирм/);
  const species=(await dimensions(page)).bounds;
  if(width===393&&engine==='chromium'){
   await compare.scrollIntoViewIfNeeded();
   await shot('species-compare');
  }
  await click(page,'petBookMode:owned');
  await click(page,'petBookPick:owned:wolf');
  await click(page,'petBookPick:owned:wyrm');
  assert.match(await compare.innerText(),/100 \/ 3 \/ 0[\s\S]*50 \/ 2 \/ 4/);
  const portraits=await compare.locator('img').evaluateAll(async images=>{
   await Promise.all(images.map(image=>image.decode()));
   return images.map(image=>image.getAttribute('src'));
  });
  assert.deepEqual(portraits,['assets/pet/wolf_s3.png','assets/pet/wyrm_s2.png']);
  const owned=(await dimensions(page)).bounds;
  if(width===393&&engine==='webkit'){
   await compare.scrollIntoViewIfNeeded();
   await shot('owned-compare');
  }
  assert.equal(await fields(page),before);
  await click(page,'infoClose');
  await page.reload();
  await page.waitForFunction(()=>!!s);
  assert.equal(await fields(page),before);
  assert.deepEqual(errors,[]);
  return {first,second,filtered:[2,6,4],scrollReset:true,pickRetainsScroll:true,
   pagerFocus:true,speciesComparisonRows:species.rows,ownedComparisonRows:owned.rows,portraits,saveUnchanged:true};
 }finally{await ctx.close();}
}

async function guildScenario(browser,width,base){
 const ctx=await browser.newContext({
  ...(engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1}),
  viewport:{width,height:852},serviceWorkers:'block',reducedMotion:'reduce'
 });
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(String(error)));
 const clickAction=action=>click(page,action);
 const shot=async label=>{if(width===393)await page.screenshot({path:path.join(dir,'393-'+label+'.png'),scale:'css'});};
 const noOverflow=async()=>assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth),width);
 try{
  await page.addInitScript(()=>{window.setInterval=()=>0;});
  await page.goto(base+'/'+game);
  await page.getByPlaceholder('Имя героя').fill('QA Гильдия');
  await page.locator('#create button').click();
  const banner=page.locator('.hunt-banner');
  assert.match(await banner.innerText(),/Лес пробуждения/);
  await banner.evaluate(async node=>{
   const path=R10eAssets.region(s.zone);
   const background=getComputedStyle(node).backgroundImage;
   if(!background.includes(path))throw Error('Missing region background: '+background);
   const image=new Image();
   image.src=path;
   await image.decode();
   if(!image.naturalWidth)throw Error('Missing zone art: '+path);
  });
  await noOverflow();
  await shot('hunt');
  await clickAction('infoOpen:guild');
  assert.equal(await page.locator('.guild-board .guild-card').count(),3);
  const regions=page.getByRole('combobox',{name:'Регион контрактов'});
  assert.equal(await regions.locator('option').count(),14);
  await regions.selectOption('13');
  assert.equal(await regions.inputValue(),'13');
  assert.match(await page.locator('.guild-board').innerText(),/Испытание вечности/);
  assert(await btn(page,'guildAccept:hunt-13').isDisabled());
  await regions.selectOption('1');
  assert.match(await page.locator('.guild-board').innerText(),/Глубокий склеп/);
  await regions.selectOption('0');
  assert(await btn(page,'guildAccept:wolfTrail').evaluate(node=>node.getBoundingClientRect().height>=44));
  await clickAction('guildAccept:guardWatch');
  await clickAction('guildAccept:wolfTrail');
  assert.match(await page.locator('.guild-board').innerText(),/В работе/);
  await page.evaluate(()=>{s.cards.wolf=4;save();render();});
  assert.equal(await page.locator('[data-contract="wolfTrail"] progress').getAttribute('value'),'4');
  await noOverflow();
  await shot('guild');
  await clickAction('infoClose');
  await clickAction('enemyPick:wolf');
  await clickAction('fight:wolf');
  await page.evaluate(()=>{s.fight.hp=1;s.fight.heroNext=0;G.tick(s,()=>0,.25);save();render();});
  const before=await page.evaluate(()=>s.gold);
  await clickAction('infoOpen:guild');
  assert.equal(await page.locator('[data-contract="guardWatch"] progress').getAttribute('value'),'1');
  await clickAction('guildClaim:wolfTrail');
  assert.deepEqual(await page.evaluate(()=>[s.gold,s.cards.wolf]),[before+280,0]);
  assert.equal(await btn(page,'guildClaim:wolfTrail').count(),0);
  await clickAction('infoClose');
  await clickAction('tab:shop');
  await clickAction('shopPage:market');
  assert.equal(await page.locator('.buyer-orders .buyer-row').count(),3);
  assert((await page.locator('.buyer-orders').boundingBox()).height<=225);
  const sale=await page.evaluate(()=>({quote:G.buyerOrder(s,'cubes'),gold:s.gold,cubes:s.cubes}));
  await noOverflow();
  await shot('market');
  await clickAction('buyerSell:cubes:'+sale.quote.cycle);
  assert.deepEqual(await page.evaluate(()=>[s.gold,s.cubes,G.buyerOrder(s,'cubes').sold]),[sale.gold+sale.quote.gold,sale.cubes-1,true]);
  await page.reload();
  await page.waitForFunction(()=>typeof s!=='undefined'&&!!s);
  assert.deepEqual(await page.evaluate(()=>[s.guildBoard.wolfTrail,s.guildBoard.guardWatch,G.buyerOrder(s,'cubes').sold]),['claimed',1,true]);

  await page.evaluate(()=>{
   s.lv=9;s.skill.stun=1;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
   G.assignPet(s,G.grantPet(s,'wolf'),'active');s.petMode='manual';render();
  });
  await clickAction('tab:hunt');
  await clickAction('enemyPick:guard');
  await clickAction('fight:guard');
  await page.evaluate(()=>{s.fight.bossNext=.25;G.tick(s,()=>.99,.25);render();});
  await page.locator('.battle-telegraph').waitFor();
  if(battle){
   const interrupt=btn(page,'cast:stun');
   assert.match(await interrupt.innerText(),/Разрыв воли/);
   assert.match(await interrupt.getAttribute('class'),/battle-interrupt-ready/);
   const warning=await page.locator('.battle-telegraph').boundingBox();
   const skill=await interrupt.boundingBox();
   assert(warning.y<skill.y&&skill.y+skill.height<652,JSON.stringify({warning,skill}));
   assert.equal(await page.locator('.status-panel').count(),0);
   assert(await btn(page,'infoOpen:hero').isVisible());
   await shot('telegraph');
  }

  await clickAction('cast:stun');
  await page.evaluate(()=>{G.tick(s,()=>.99,.5);render();});
  await page.getByRole('button',{name:'Тяжёлая атака прервана',exact:true}).waitFor();
  await clickAction('petcast');
  await page.locator('.battle-cue-pet').waitFor();
  assert.equal(await page.locator('.battle-cue-pet').evaluate(node=>getComputedStyle(node).animationName),'none');
  const stun=page.getByRole('button',{name:/Оглушение · /});
  assert.equal(await stun.locator('img').count(),1);
  assert(!((await stun.innerText()).includes('Оглушение')));
  assert((await stun.locator('.battle-status-icon').boundingBox()).height<=30);
  await stun.click();
  assert.match(await page.locator('.battle-status-detail').innerText(),/Оглушение · /);
  await stun.click();
  assert.equal(await page.locator('.battle-status-detail').count(),0);
  await noOverflow();
  await shot('battle');
  await clickAction('retreat');
  assert.equal(await page.locator('.battle-cue').count(),0);
  assert.deepEqual(errors,[]);
  return {regions:14,lateContractLocked:true,cardDelivery:true,huntProgress:true,orders:3,compactOrders:true,salePersists:true,statusIconDetails:true,zoneArt:true,reducedMotion:true};
 }finally{await ctx.close();}
}

async function pwaScenario(browser,base){
 const ctx=await browser.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true,deviceScaleFactor:1},viewport:{width:393,height:852},serviceWorkers:'allow'}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
 try{
 await p.goto(base+'/index.html');await p.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('367/367'),null,{timeout:120000});
 await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:30000});
 const state=await p.evaluate(async()=>{const reg=await navigator.serviceWorker.ready;return {scope:reg.scope,active:reg.active?.state,manifest:await (await fetch('manifest.webmanifest')).json(),keys:await caches.keys()};});
 assert.equal(state.active,'activated');assert.equal(state.manifest.display,'standalone');assert(state.keys.some(k=>k.includes('R13-V0.13-dev-3c1')));
 if(dev2){
  const suffix=fs.readFileSync('sw.js','utf8').match(/const CACHE = PREFIX\+VERSION\+'-([0-9a-f]{16})';/)[1];
  assert.deepEqual(state.keys,['legacy-summoners-pwa::'+state.scope+'::R13-V0.13-dev-3c1-'+suffix]);
 }
 await p.screenshot({path:path.join(dir,'pwa-online.png')});await p.getByRole('link',{name:'Войти в игру'}).click();await p.locator('input[name=name]').fill('QA PWA');await p.locator('#create button').click();await p.waitForFunction(()=>!!s);
 await p.evaluate(()=>{s.gold=123456;s.jp=654321;const id=G.grantPet(s,'wolf');G.assignPet(s,id,'active');s.petMode='manual';if(G.guildAccept)G.guildAccept(s,'wolfTrail');save();render();});
 const before=await fields(p);await p.close();serverOffline=true;
 // A new uncached URL must fail at the HTTP server, independently of the SW.
 const probe=await ctx.request.get(base+'/__network_probe__',{timeout:5000,maxRetries:0}).then(()=>false,()=>true);assert(probe);assert(blockedRequests>0);
 const q=await ctx.newPage();q.on('pageerror',e=>errors.push(String(e)));await q.goto(base+'/index.html?offline-check=1');await q.waitForFunction(()=>document.querySelector('#pwa-status')?.textContent.includes('367/367'),null,{timeout:30000});await q.screenshot({path:path.join(dir,'pwa-offline.png')});await q.getByRole('link',{name:'Войти в игру'}).click();await q.waitForFunction(()=>typeof s!=='undefined'&&!!s);
 assert.equal(await fields(q),before);await click(q,'tab:pets');await click(q,'infoOpen:petbook');assert.equal(await q.locator('.petbook-card').count(),6);await q.locator('.petbook-open img').evaluateAll(async xs=>{for(const i of xs){await i.decode();if(!i.src.includes('_book.webp'))throw Error('fallback');}});await q.screenshot({path:path.join(dir,'pwa-offline-book.png')});if(dev2)await bookGrid(q,(await q.evaluate(()=>Object.keys(G.pets))).slice(0,6));assert.deepEqual(errors,[]);
 if(guild){
  assert.equal(await q.evaluate(()=>s.guildBoard.wolfTrail),0);
  await click(q,'infoClose');
  await click(q,'tab:hunt');
  await click(q,'infoOpen:guild');
  assert.match(await q.locator('.guild-board').innerText(),/В работе/);
 }
 return {cached:367,offlineReload:true,sameSave:true,active:state.active,standaloneManifest:true,physicalIosInstall:false,method:'origin connection terminated; no Playwright offline emulation',blockedRequests};
 }finally{serverOffline=false;await ctx.close();}
}

function integrity(){
 const base=battle?'97ba702c4c4066e2783efc4d9763fed98846b0d6':guild?'ad47aaff3d14412da2c1bfebd211195b988b5703':dev2?'30cc3b97b2cae41a98d7b8a4172bfbeff87cf8b8':null;
 const read=(file,baseline=false)=>baseline
  ? base?require('node:child_process').execFileSync('git',['show',base+':'+file],{encoding:'utf8'}):fs.readFileSync(path.join(process.argv[2],file),'utf8')
  : fs.readFileSync(file,'utf8');
 const scripts=html=>[...html.matchAll(/<script(?: [^>]*)?>([\s\S]*?)<\/script>/g)].map(match=>match[1]);
 const coreHash=hash(scripts(read(game))[0]);
 if(!guild||battle)assert.equal(coreHash,hash(scripts(read(game,true))[0]));
 const entries=source=>JSON.parse(source.match(/const ENTRIES = (\[.*?\]);/s)[1]);
 const sw=read('sw.js'),current=entries(sw),old=entries(read('sw.js',true));
 assert.equal(current.length,367);
 assert.equal(new Set(current.map(entry=>entry.path)).size,367);
 for(const entry of current){
  const bytes=fs.readFileSync(entry.path);
  assert.equal(bytes.length,entry.bytes,entry.path);
  assert.equal(hash(bytes),entry.sha256,entry.path);
 }
 const changed=dev2?[game]:[game,'r10e-assets.js','pwa.js'];
 const unchanged=old.filter(entry=>!changed.includes(entry.path));
 const indexed=new Map(current.map(entry=>[entry.path,entry]));
 for(const entry of unchanged)assert.deepEqual(indexed.get(entry.path),entry);
 if(!dev2)return {files:current.length,originalsUnchanged:unchanged.length,coreHash};
 assert.deepEqual(current.map(entry=>entry.path),old.map(entry=>entry.path));
 assert.notDeepEqual(indexed.get(game),old.find(entry=>entry.path===game));
 const suffix=hash(JSON.stringify(current)).slice(0,16);
 assert(sw.includes("const CACHE = PREFIX+VERSION+'-"+suffix+"';"));
 return {files:current.length,unchanged:unchanged.length,coreHash,html:indexed.get(game),suffix};
}

(async()=>{
 if(!await check(guild?'integrity and unchanged art':'integrity and unchanged core/art',integrity))return;
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const executablePath=process.env.QA_CHROMIUM_PATH;
 const browser=await (engine==='webkit'?webkit.launch({headless:true}):
  chromium.launch({...(executablePath?{executablePath}:{channel:'chrome'}),headless:true,args:['--no-sandbox']}));
 try{
  for(const width of [320,393,430]){
   if(guild)await check(width+' guild, market, hunt and battle cues',()=>guildScenario(browser,width,base));
   else if(dev2)await check(width+' book layout, pagination, filters and comparisons',()=>dev2Book(browser,width,base));
   else{
    await scenario(browser,width,base);
    await check(width+' all card windows, real stages and saves',()=>cardWindows(browser,width,base));
   }
  }
  await check('actual service worker activation, 367 resources, offline restart and saved state',()=>pwaScenario(browser,base));
 }finally{await browser.close();}
})().catch(error=>{rows.push({name:'setup',pass:false,error:String(error.stack||error)});})
.finally(()=>{persist();server.close();if(rows.some(row=>!row.pass))process.exitCode=1;});
