'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process');
const {chromium,webkit,devices}=require('playwright'),engine=process.argv[2],type={chromium,webkit}[engine];assert(type);
const root=process.cwd(),T=1796900000000,GAME='summoners-v010c-demo.html',baseline=cp.execFileSync('git',['show','6defca326614fc85dbe667d73c85d0f3d71699bd:'+GAME],{maxBuffer:8*1024*1024});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost');if(u.pathname==='/baseline.html'){res.setHeader('content-type',mime['.html']);return res.end(baseline);}const file=path.join(root,u.pathname==='/'?'index.html':u.pathname);if(!file.startsWith(root+path.sep))return res.writeHead(404).end();try{res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.writeHead(404).end();}});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const b=await type.launch();const out='qa-output/v021';fs.mkdirSync(out,{recursive:true});const metrics=[];
try{for(const width of [320,393,430]){
const ctx=await b.newContext({...engine==='webkit'?devices['iPhone 15']:{isMobile:true,hasTouch:true},viewport:{width,height:852},serviceWorkers:'block'}),errors=[];
try{await ctx.addInitScript(t=>{Date.now=()=>t;window.setInterval=()=>0;},T);const p=await ctx.newPage();p.on('pageerror',e=>errors.push(e.message));
const origin='http://127.0.0.1:'+server.address().port;
await p.goto(origin+'/');assert((await p.locator('main>p').first().innerText()).includes('V0.21 RC1 · Новый облик'));assert(await p.locator('main>img.menu-emblem').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));assert(await p.locator('a[href="'+GAME+'"]').isVisible());assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await p.screenshot({path:out+'/'+engine+'-'+width+'-launcher.png',animations:'disabled'});
const load=async file=>{await p.goto(origin+'/'+file);await p.evaluate(()=>{s=G.fresh('Тест интерфейса');save();tab='hunt';worldPage='dungeon';render();});};
const measure=()=>p.locator('.world-section-tabs').evaluate(el=>({top:el.getBoundingClientRect().top,height:el.getBoundingClientRect().height}));
await load('baseline.html');const before=await measure();if(width===393)await p.screenshot({path:out+'/'+engine+'-before.png',animations:'disabled'});
await load(GAME);assert((await p.title()).includes('V0.21 RC1'));for(const [id,file] of Object.entries({"hunt":"warrior","pets":"summoner","skills":"mage"})){const im=p.locator('nav button[data-act="tab:'+id+'"] img');assert.equal(await im.getAttribute('src'),'assets/r11art/emblem/'+file+'.webp');assert(await im.evaluate(async a=>{await a.decode();return a.naturalWidth>0}));}assert.equal(await p.locator('nav button[data-act="tab:shop"] img').getAttribute('src'),'assets/resource/gold.png');assert.equal(await p.locator('body').getAttribute('data-ui21-section'),'dungeon');assert(await p.locator('button[data-act="world:dungeon"]').evaluate(el=>getComputedStyle(el).backgroundImage.includes('assets/ui-a01/buttons.webp')));const after=await measure();const art=await p.evaluate(async()=>{const expected={'buttons.webp':[192,240],'panel.webp':[96,64],'title.webp':[192,44],'divider.webp':[128,15],'trough.webp':[128,12]};return Promise.all(Object.entries(expected).map(async([name,size])=>{const img=new Image();img.src='assets/ui-a01/'+name;await img.decode();return img.naturalWidth===size[0]&&img.naturalHeight===size[1]}))});assert(art.every(Boolean),'UI-A01 dimensions/decode');assert(after.top+35<before.top,JSON.stringify({width,before,after}));
assert.equal(await p.locator('.world-shortcuts button').count(),2);
for(const el of await p.locator('.world-shortcuts button').all()){const box=await el.boundingBox();assert(box&&box.height>=44&&box.width>=44);}
const click=a=>p.locator('button[data-act="'+a+'"]').first().click();
const check=async label=>{const size=await p.evaluate(()=>({w:innerWidth,scroll:document.documentElement.scrollWidth}));assert(size.scroll<=size.w+1,JSON.stringify({width,label,size}));if(width===393||['world-field','inventory-paper-doll','skills-codex','settings','combat'].includes(label)){await p.evaluate(async()=>{await document.fonts.ready;const imgs=[...document.images].filter(im=>{const r=im.getBoundingClientRect();return r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight});await Promise.all(imgs.map(im=>im.decode()));const urls=new Set();for(const el of document.querySelectorAll('body *')){const r=el.getBoundingClientRect();if(!(r.width>0&&r.height>0&&r.bottom>0&&r.top<innerHeight))continue;for(const pseudo of [null,'::before','::after']){const bg=getComputedStyle(el,pseudo).backgroundImage;for(const m of bg.matchAll(/url\(["']?(.*?)["']?\)/g)){const u=new URL(m[1],location.href);if(u.origin===location.origin&&u.pathname.includes('/assets/'))urls.add(u.href);}}}await Promise.all([...urls].map(async url=>{const im=new Image();im.src=url;await im.decode();}));});await p.screenshot({path:out+'/'+engine+(width===393?'':'-'+width)+'-'+label+'.png',animations:'disabled'});}};
await check('dungeon');
assert.equal(await p.locator('.dungeon-card[data-act="infoOpen:dungeon/roots"]').count(),1);
assert.equal(await p.locator('.dungeon-panel .world-pager').count(),0);
assert.equal(await p.locator('#app > .panel > h3').filter({hasText:'Журнал событий'}).count(),0);
await click('infoOpen:eventlog');assert.equal(await p.locator('#info-title').innerText(),'Журнал событий');await p.locator('.info-sheet .info-close').click();
await click('infoOpen:dungeon/roots');assert.equal(await p.locator('#info-title').innerText(),'Подземелье');assert(await p.locator('button[data-act="dungeon:roots"]').isDisabled());await p.locator('.info-sheet .info-close').click();
await p.evaluate(()=>{s.lv=4;render();});assert.equal(await p.locator('.dungeon-card[data-act="infoOpen:dungeon/roots"]').getAttribute('data-open'),'true');
await click('infoOpen:dungeon/roots');assert(await p.locator('button[data-act="dungeon:roots"]').isEnabled());await p.locator('.info-sheet .info-close').click();
await click('dungeonFilter:all');assert.equal(await p.locator('.dungeon-card').count(),6);await click('dungeonPage:next');assert(await p.locator('.dungeon-card').count()>0);await click('dungeonFilter:local');
if(width===393)await p.screenshot({path:out+'/'+engine+'-dungeon-open.png',animations:'disabled'});
for(const kind of ['worldchat','arena']){await click('infoOpen:'+kind);assert(await p.locator('#info-title').isVisible());await p.locator('.info-sheet .info-close').click();}
for(const id of ['field','city','dungeon','boss','rifts']){await click('world:'+id);assert.equal(await p.locator('body').getAttribute('data-ui21-section'),id);await check('world-'+id);
if(id==='field'){assert.equal(await p.locator('.world-chest-loot').count(),1);const odds=await p.evaluate(()=>[worldChestOdds(7,{lv:7}),worldChestOdds(8,{lv:8}),worldChestOdds(25,{lv:25}),worldChestOdds(85,{lv:85,boss:true}),worldChestOdds(100,{lv:85,boss:true})].map(o=>Object.values(o).map(n=>Math.round(n*1000000))));assert.deepEqual(odds,[[0,0,0],[8000,0,0],[6080,1920,0],[30000,60000,30000],[0,0,0]]);assert.equal(await p.locator('.ui21-world-rewards>span').count(),3);assert(await p.locator('.world-target-actions button[data-act^="fight:"]').isVisible());await click('infoOpen:worldmap');assert.equal(await p.locator('.world-map-node').count(),14);await p.locator('.info-sheet .info-close').click();}
if(id==='city'){assert.equal(await p.locator('.ui21-city-summary>span').count(),3);assert.equal(await p.locator('.city-tabs button').count(),4);for(const section of ['reputation','guild','titles','quests']){await p.locator('.city-tabs button[data-act="cityPage:'+section+'"]').click();assert(await p.locator('.city-tabs button[data-act="cityPage:'+section+'"]').evaluate(e=>e.classList.contains('selected')));}}
if(id==='boss'){assert(await p.locator('.ui21-boss-feature').isVisible());assert(await p.locator('.boss-tile').count()>0);await p.locator('.boss-tile').first().click();assert(await p.locator('.boss-detail').isVisible());await p.locator('.info-sheet .info-close').click();await click('bossFilter:owned');assert.equal(await p.locator('.boss-tile').count(),0);await click('bossFilter:all');}
if(id==='rifts'){assert(await p.locator('.ui21-rift-cover').isVisible());assert.equal(await p.locator('.ui21-rift-summary').count(),0);assert(await p.locator('.rift-panel').innerText().then(x=>x.includes('Активность откроется')));}
}
await click('tab:inventory');await click('invpage:echo');await click('echoMode:chests');assert(await p.locator('button[data-act="echoRecycle"]').isDisabled());assert((await p.locator('button[data-act="echoRecycle"]').innerText()).includes('зачарованный сундук'));await p.evaluate(()=>{s.echo.dust=24;render();});assert(await p.locator('button[data-act="echoRecycle"]').isEnabled());await p.evaluate(()=>{s.echo.dust=0;render();});await click('invpage:gear');
assert.equal(await p.locator('.ui21-paper-doll [data-slot]').count(),6);
assert.equal(await p.locator('.ui21-hero-figure img').count(),1);
assert(await p.locator('.ui21-hero-figure img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
for(const el of await p.locator('.ui21-paper-doll button.inv-cell').all()){const rect=await el.boundingBox();assert(rect&&rect.width>=44&&rect.height>=44);}
await click('infoOpen:hero');assert.equal(await p.locator('.ui21-hero-dossier .ui21-stat-grid>div').count(),15);assert(await p.locator('.ui21-hero-profile img').evaluate(async img=>{await img.decode();return img.naturalWidth>0}));
await check('hero-dossier');await p.locator('.info-sheet .info-close').click();
await p.locator('.inv-equipped button[data-act="invOpen:twig"]').click();
assert(await p.locator('.ui21-item-quick-actions button[data-act="equip:twig"]').isDisabled());
assert(await p.locator('.ui21-item-quick-actions button[data-act="forge:twig"]').isVisible());
assert(await p.locator('.ui21-item-quick-actions').evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('.inv-compare')) & Node.DOCUMENT_POSITION_FOLLOWING)));
await check('inventory-item');await click('forge:twig');assert(await p.locator('#forge').isVisible());assert.equal(await p.locator('.ui21-forge-stock>span').count(),6);assert.deepEqual(await p.locator('.ui21-forge-stock b').allTextContents(),await p.evaluate(()=>['gold','cubes','armorCubes','ancient','powder','restore'].map(k=>String(s[k]))));await check('forge');await click('invForgeBack');await p.locator('#inv-overlay .inv-sheet-head button[data-act="invClose"]').click();assert.equal(await p.locator('#inv-overlay').count(),0);
await click('gearFilter:favorite');assert.equal(await p.locator('.inv-bag-grid button.inv-cell').count(),0);await click('gearFilter:all');assert(await p.locator('.inv-bag-grid button.inv-cell').count()>0);await check('inventory-paper-doll');
await click('tab:pets');
assert.equal(await p.locator('.growth-pet-card').count(),0);
assert(await p.locator('#ui21Taming').isVisible());
await p.evaluate(()=>{s.pets.wolf=G.newPet('wolf',3,0);s.pets.skel=G.newPet('skel',2,0);s.activePet='wolf';petSelected='wolf';render();});
assert.equal(await p.locator('.growth-pet-card').count(),2);
assert(await p.locator('.ui21-pet-overview').innerText().then(x=>x.includes('Призванный питомец')));
await p.locator('.growth-pet-card[data-act="petSelect:skel"]').click();
assert(await p.locator('.growth-pet-card[data-act="petSelect:skel"]').isDisabled());
assert(await p.locator('#ui21PetTrain').isVisible());assert(await p.locator('#ui21PetGear').isVisible());assert(await p.locator('#ui21PetEnchant').isVisible());
await click('infoOpen:pet/skel');assert(await p.locator('#info-title').isVisible());await p.locator('.info-sheet .info-close').click();
await click('infoOpen:petbook');assert(await p.locator('.petbook-grid').isVisible());await p.locator('.info-sheet .info-close').click();
await check('pets-owned');
await click('tab:skills');assert(await p.locator('#ui21Active').isVisible());assert(await p.locator('#ui21Profession').isVisible());
const skillCount=await p.evaluate(()=>Object.entries(G.skills).filter(([k,a])=>(!a.path||a.path===s.path)&&(!a.spec||a.spec===s.spec)).length);
assert.equal(await p.locator('#ui21Active .skill-name-open').count(),skillCount);
assert.equal(await p.locator('#ui21Active .skill-quick-plus').count(),skillCount);
await p.locator('#ui21Active .skill-name-open').first().click();assert(await p.locator('#info-title').isVisible());await p.locator('.info-sheet .info-close').click();
await p.locator('#ui21Active button[data-act="infoOpen:autoskills"]').click();assert(await p.locator('#info-title').isVisible());await p.locator('.info-sheet .info-close').click();await check('skills-codex');
await p.evaluate(()=>{s.pets={};s.activePet=null;petSelected=null;render();});
for(const id of ['inventory','pets','skills','shop','settings']){await click('tab:'+id);if(id!=='shop')assert.equal(await p.locator('body').getAttribute('data-ui21-section'),id);await check(id);
if(id==='shop'){for(const [key,path] of Object.entries({"boost":"assets/echoes/talent/relic-tempo.webp","stabilizer":"assets/resource/stamina.png","village":"assets/resource/hiddenKey.png","lootBoost":"assets/echoes/talent/relic-find.webp"})){const im=p.locator('#premiumShop button[data-act="infoOpen:trade/buy:'+key+'"]>img');assert.equal(await im.getAttribute('src'),path);assert(await im.evaluate(async a=>{await a.decode();return a.naturalWidth>0}));}assert.equal(await p.locator('.ui21-wallet>span').count(),3);assert.deepEqual(await p.locator('.ui21-wallet b').allTextContents(),await p.evaluate(()=>['gold','crystals','souls'].map(k=>String(s[k]))));await click('infoOpen:trade/buy:potion');assert(await p.locator('.ui21-trade-quote').isVisible());await p.locator('.info-sheet .info-close').click();await click('shopPage:market');assert.equal(await p.locator('.ui21-market-summary>span').count(),3);await check('market');await click('shopPage:warehouse');assert.deepEqual(await p.locator('.ui21-warehouse-summary b').allTextContents(),await p.evaluate(()=>[G.warehouseUsed(s),G.WAREHOUSE_LIMIT-G.warehouseUsed(s),G.WAREHOUSE_LIMIT].map(String)));await check('warehouse');await click('shopPage:shop');}
}
assert.equal(await p.locator('.world-shortcuts').count(),0);assert.equal(await p.locator('.ui21-settings-world-grid button').count(),4);assert.equal(await p.locator('.ui3-settings-nav button').count(),6);for(const el of await p.locator('.ui21-settings-world-grid button,.ui3-settings-nav button').all()){const r=await el.boundingBox();assert(r&&r.width>=44&&r.height>=44);}await click('jump:ui21Display');assert(await p.locator('#ui21Display').isVisible());assert(await p.locator('button[data-act="infoOpen:worldchat"]').isVisible());assert(await p.locator('button[data-act="infoOpen:arena"]').isVisible());
await click('tab:hunt');await p.evaluate(()=>{if(!G.start(s,'rat'))throw Error('battle');render();});assert.equal(await p.locator('.world-shortcuts').count(),0);assert.equal(await p.locator('body').getAttribute('data-ui21-section'),'combat');await check('combat');
const combatSkin=await p.evaluate(()=>{
 const sheet=document.getElementById('ui21-battle-skin').sheet,root=document.querySelector('.echo-combat.scene-pilot'),selector='.battle-title,.battle-progress,.combat,.battle-name,.battle-vital,.battle-timing,.combat-traits,.echo-casting,.battle-status-list,.battle-skill-bar,.battle-skill,.battle-actions,.battle-actions button';
 const snapshot=()=>[root,...root.querySelectorAll(selector)].map(e=>{const r=e.getBoundingClientRect(),c=getComputedStyle(e),pseudo=getComputedStyle(e,'::after');return [r.x,r.y,r.width,r.height,c.animationName,c.animationDuration,c.transitionProperty,c.transitionDuration,pseudo.animationName,pseudo.animationDuration,pseudo.transitionDuration]});
 const before=(()=>{sheet.disabled=true;return snapshot()})();sheet.disabled=false;const after=snapshot();
 const art=getComputedStyle(root.querySelector('.battle-actions button')).backgroundImage.includes('assets/ui-a01/buttons.webp');
 const barArt=getComputedStyle(root.querySelector('.battle-vital .bar')).backgroundImage.includes('assets/ui-a01/trough.webp');
 const color=getComputedStyle(root).getPropertyValue('--ui21-combat-title').trim();
 return {before,after,art,barArt,color};
});assert.deepEqual(combatSkin.after,combatSkin.before,'battle geometry and animation/transition unchanged by skin');assert(combatSkin.art&&combatSkin.barArt&&combatSkin.color);
const cooldown=await p.evaluate(()=>{const btn=document.querySelector('.echo-combat button[data-act="cast:bolt"]');if(!btn)return {present:false};const r=btn.getBoundingClientRect();const before=[r.x,r.y,r.width,r.height];s.fight.cd.bolt=2;render();const live=document.querySelector('.echo-combat button[data-act="cast:bolt"]'),n=live.getBoundingClientRect();return {present:true,same:live===btn,before,after:[n.x,n.y,n.width,n.height],cd:live.hasAttribute('data-cd'),disabled:live.disabled,overlay:getComputedStyle(live,'::after').backgroundImage};});
assert(cooldown.present&&cooldown.same&&cooldown.cd&&cooldown.disabled);assert.deepEqual(cooldown.after,cooldown.before);assert(cooldown.overlay.includes('conic-gradient'));
await check('combat-cooldown');
assert.deepEqual(errors,[]);
metrics.push({width,before,after,topSaved:before.top-after.top,bottomSaved:before.top+before.height-after.top-after.height});
}finally{await ctx.close();}
}fs.writeFileSync(out+'/'+engine+'-metrics.json',JSON.stringify(metrics,null,2));console.log(JSON.stringify(metrics));}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
