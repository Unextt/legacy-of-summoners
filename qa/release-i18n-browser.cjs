'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {host,launch,GAME}=require('./rebirth/lab.cjs');
const engine=process.argv[2]||'chromium',out='qa-output/release-i18n/'+engine;
fs.mkdirSync(out,{recursive:true});
async function coldOffline(lab,browser,errors){
 const count=JSON.parse(fs.readFileSync('sw.js','utf8').match(/const ENTRIES = (.*);/)[1]).length;
 const ctx=await browser.newContext({locale:'en-US',viewport:{width:393,height:852}});
 try{
  await ctx.addInitScript(()=>{localStorage.setItem('summoners-world-fx-v023','off');const original=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:original(cb,ms,...a);});
  let page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(lab.url);
  await page.waitForFunction(()=>navigator.serviceWorker.controller!==null,null,{timeout:180000});
  await page.goto(lab.url+GAME);
  await page.locator('#create input[name=name]').fill('QA Offline Locale');
  await page.locator('#create button.primary').click();
  await page.waitForSelector('.hunt-banner');
  const before=await page.evaluate(()=>[s.name,s.race,s.lv,s.gold,s.weapon]);
  await page.close();
  await lab.cut();
  page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
  await page.goto(lab.url+GAME);
  await page.waitForSelector('.hunt-banner');
  assert.equal(await page.locator('html').getAttribute('lang'),'en');
  assert.deepEqual(await page.evaluate(()=>[s.name,s.race,s.lv,s.gold,s.weapon]),before);
  const cache=await page.evaluate(()=>new Promise((resolve,reject)=>{
   const channel=new MessageChannel(),timer=setTimeout(()=>reject(Error('Offline cache verification timed out')),120000);
   channel.port1.onmessage=e=>{clearTimeout(timer);channel.port1.close();resolve(e.data)};
   navigator.serviceWorker.controller.postMessage({type:'PWA_CACHE_VERIFY'},[channel.port2]);
  }));
  assert(cache.complete);assert.equal(cache.count,count);
  assert(await page.evaluate(async()=>{try{await fetch('/origin-unavailable');return false}catch{return true}}));
  await page.evaluate(()=>LosI18n.setLanguage('ru'));
  await page.reload();await page.waitForSelector('.hunt-banner');
  assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  assert.deepEqual(await page.evaluate(()=>[s.name,s.race,s.lv,s.gold,s.weapon]),before);
  await page.screenshot({path:out+'/cold-offline.png'});
  return {cache:cache.cache,count,profilePreserved:true,localePersisted:true};
 }finally{await ctx.close();}
}
(async()=>{
 const lab=await host(),browser=await launch(engine);
 const errors=[],checks=[];
 try{
  for(const locale of ['ru-RU','en-US']){
   const expected=locale.slice(0,2);
   const ctx=await browser.newContext({locale,viewport:{width:393,height:852},deviceScaleFactor:1,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   await ctx.addInitScript(()=>{localStorage.setItem('summoners-world-fx-v023','off');const original=window.setInterval;window.setInterval=(cb,ms,...a)=>ms===250?0:original(cb,ms,...a);});
   const page=await ctx.newPage();page.on('pageerror',e=>errors.push(e.message));
   await page.goto(lab.url);
   await page.waitForFunction(()=>!!window.LosI18n);
   assert.equal(await page.locator('html').getAttribute('lang'),expected);
   assert.equal(await page.locator('main h1').innerText(),expected==='ru'?'Наследие призывателей':'Legacy of Summoners');
   await page.locator('select[data-los-language]').selectOption(expected==='ru'?'en':'ru');
   assert.equal(await page.locator('html').getAttribute('lang'),expected==='ru'?'en':'ru');
   await page.locator('select[data-los-language]').selectOption(expected);
   await page.goto(lab.url+GAME);
   await page.locator('#create input[name=name]').fill('QA Origin');
   await page.locator('#create .race-card[data-race=wild]').click();
   await page.locator('select[data-los-language]').selectOption(expected==='ru'?'en':'ru');
   assert.equal(await page.locator('#create input[name=name]').inputValue(),'QA Origin');
   assert(await page.locator('#create input[value=wild]').isChecked());
   await page.locator('#create button.primary').click();
   try{
    await page.locator('[data-act="tab:settings"]').click({timeout:8000});
   }catch(error){
    assert.deepEqual(errors,[],'Game failed before rendering navigation');
    throw error;
   }
   for(const width of [320,393,430]){
    await page.setViewportSize({width,height:852});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow '+width);
    if(width===393)await page.screenshot({path:out+'/'+locale+'-settings.png'});
   }
   const state=await page.evaluate(()=>{
    const key='legacy-summoners-v014',before=localStorage.getItem(key),live=JSON.stringify(s);
    const select=document.querySelector('select[data-los-language]');select.value=LosI18n.language==='ru'?'en':'ru';
    select.dispatchEvent(new Event('change',{bubbles:true}));
    return {save:localStorage.getItem(key)===before,live:JSON.stringify(s)===live,language:LosI18n.language,nav:document.querySelector('[data-act="tab:hunt"]').textContent};
   });
   assert(state.save&&state.live,'locale change modified profile');assert.equal(state.language,expected);
   assert(state.nav.includes(expected==='ru'?'Мир':'World'));
   await page.reload();await page.waitForFunction(()=>!!window.LosI18n);
   assert.equal(await page.locator('html').getAttribute('lang'),expected);
   assert.equal(await page.evaluate(()=>s.name),'QA Origin');
   // Synthetic profile, isolated browser only: verify translated names on actual screens.
   await page.evaluate(()=>{Object.assign(s,{lv:65,path:'summoner',spec:'beast',jlv:30});s.skill.legend_beast_1=1;tab='skills';era().growth='active';render();});
   assert((await page.locator('#ui21Active').innerText()).includes(expected==='ru'?'Охотничий клич':"Hunter's Cry"));
   await page.evaluate(()=>{const id=G.grantPet(s,'wolf');G.assignPet(s,id,'active');petSelected=id;tab='pets';render();});
   assert((await page.locator('#app').innerText()).includes(expected==='ru'?'Серый волк':'Gray Wolf'));
   await page.evaluate(()=>{tab='hunt';worldPage='field';render();});
   assert((await page.locator('#app').innerText()).includes(expected==='ru'?'Лес пробуждения':'Awakening Forest'));
   assert((await page.locator('#app').innerText()).includes(expected==='ru'?'Пещерная крыса':'Cave Rat'));
   await page.evaluate(()=>{tab='inventory';inventoryPage='gear';render();});
   assert.equal(await page.evaluate(()=>displayGearName('twig')),expected==='ru'?'Посох ученика':"Apprentice's Staff");
   assert.deepEqual(await page.evaluate(()=>[displayName('echo','r0-0'),displayName('aura','light'),displayMaterial('ruby_q5'),displayGoods('potions')]),expected==='ru'?["Печать дозора","Божественный свет","Камень: Сила · Мифический","Зелье лечения"]:["Seal of the Watch","Divine Light","Stone: Strength · Mythic","Healing Potion"]);
   assert.deepEqual(await page.evaluate(()=>[displayName('city',0),displayName('dungeon','roots'),displayName('rift','forest'),displayName('quest','q1')]),expected==='ru'?["Приют Искателей","Подземелье старых корней","Проклятый лес","Первые шаги"]:["Seekers' Refuge","Dungeon of Old Roots","Cursed Forest","First Steps"]);
   const skillDetail=await page.evaluate(()=>skillInfoView('legend_beast_1'));
   assert(skillDetail.includes(expected==='ru'?'Длительность связи':'Bond duration'));
   assert(skillDetail.includes(expected==='ru'?'Урон питомца':'Pet damage'));
   assert.equal(await page.evaluate(()=>uiLabel('Купить · 100')),expected==='ru'?'Купить · 100':'Buy · 100');
   assert.equal(await page.evaluate(()=>petIndividualText('wolf')),expected==='ru'?'Наносит удар и вызывает кровотечение на 4 с.':'Strike and inflict bleeding for 4s.');
   assert.equal(await page.evaluate(()=>LosI18n.t('quest.q1.desc')),expected==='ru'?'Победи 3 пещерных крыс.':'Defeat 3 cave rats.');
   await page.evaluate(()=>act('infoOpen:arena'));
   assert((await page.locator('.arena-tier').innerText()).includes(expected==='ru'?'Серебро':'Silver'));
   assert((await page.locator('[data-act="arenaTactic:balanced"]').innerText()).includes(expected==='ru'?'Баланс':'Balanced'));
   await page.evaluate(()=>act('infoClose'));
   await page.evaluate(()=>act('infoOpen:hero'));
   assert.equal(await page.locator('#info-title').innerText(),expected==='ru'?'Характеристики героя':'Hero stats');
   assert((await page.locator('.ui21-hero-dossier').innerText()).includes(expected==='ru'?'Основные характеристики':'Core stats'));
   await page.evaluate(()=>act('infoClose'));
   const inventoryLocale=await page.evaluate(()=>({
    empty:invCell(null,'weapon'),
    stones:G.stoneFamilies.flatMap(([family])=>G.stoneRanks.map((rank,q)=>stoneEffect(G.stoneId(family,q),rank)))
   }));
   assert(inventoryLocale.empty.includes(expected==='ru'?'Оружие · пусто':'Weapon · empty'));
   assert.equal(inventoryLocale.stones.length,60);
   if(expected==='en')assert(inventoryLocale.stones.every(text=>!/[А-Яа-яЁё]/u.test(text)));
   const forge=await page.evaluate(()=>invForgeBase(s.weapon));
   assert(forge.includes(expected==='ru'?'Материалы кузницы':'Forge materials'));
   assert(forge.includes(expected==='ru'?'Улучшить до':'Upgrade to'));
   const gearBreakdown=await page.evaluate(()=>{
    const key=Object.keys(G.gear).find(id=>G.gear[id].atk>0&&!G.gear[id].fate&&!s.items[id]);
    s.items[key]={...s.items[s.weapon],broken:false,affix:'plain',mastery:{}};
    try{return masteryItemView(key);}finally{delete s.items[key];}
   });
   assert.equal(await page.evaluate(()=>uiLabel(masteryTraitNames.attackSpeed)),expected==='ru'?'Скор. атаки':'Attack speed');
   assert(gearBreakdown.includes(expected==='ru'?'База':'Base'));
   const combatLocale=await page.evaluate(()=>{
    const previous=s,options=battleOptions;
    try{
     s=G.fresh('QA Combat','wild');
     if(!G.start(s,'rat'))throw Error('Could not start QA battle');
     s.fight.effects.stun=1.5;
     battleOptions=s.fight;
     s.skillCards.cleave[0]=1;
     return {battle:compactCombat(),cards:skillCards()};
    }finally{s=previous;battleOptions=options;}
   });
   assert(combatLocale.battle.includes(expected==='ru'?'Повтор: выкл.':'Repeat: off'));
   assert(combatLocale.battle.includes(expected==='ru'?'Оглушение':'Stun'));
   assert(combatLocale.cards.includes(expected==='ru'?'Кубы навыков:':'Skill cubes:'));
   const riftLocale=await page.evaluate(()=>{
    const previous=s;
    try{
     s=G.fresh('QA Rift','wild');s.lv=90;
     const stone=G.Rifts.offer(s,'boss',90,true);stone.rarity=5;
     return {stock:riftStock(),mods:riftModifiers(stone),card:lootItem({type:'echoCard',id:'wolf~1',count:1,status:'pending'})};
    }finally{s=previous;}
   });
   assert(riftLocale.stock.includes(expected==='ru'?'Камни разломов':'Rift stones'));
   assert(riftLocale.card.includes(expected==='ru'?'Одарённая':'Gifted'));
   if(expected==='en')assert(!/[А-Яа-яЁё]/u.test(riftLocale.mods));
   const offlineLocale=await page.evaluate(()=>{
    const previous=s,storedReport=offlineReport,storedExpanded=offlineLootExpanded,storedTab=tab,storedWorld=worldPage,storedPulse=pulsePage;
    try{
     s=G.fresh('QA Offline','wild');tab='hunt';worldPage='field';
     const now=4600000;
     if(!G.startOfflineHunt(s,'rat').ok||!G.checkpoint(s,now))throw Error('Could not start QA offline hunt');
     const revived=G.load(JSON.stringify(s));
     offlineReport=G.settleOffline(revived,now+60000,()=>0.5);
     if(!offlineReport?.simulated)throw Error('No simulated offline activity');
     offlineLootExpanded=true;pulsePage='current';
     return {report:reportView(),farm:farmView(),meter:pulseReport()};
    }finally{
     s=previous;offlineReport=storedReport;offlineLootExpanded=storedExpanded;tab=storedTab;worldPage=storedWorld;pulsePage=storedPulse;
    }
   });
   assert(offlineLocale.report.includes(expected==='ru'?'0ч 1м 0с':'0h 1m 0s'));
   assert(offlineLocale.farm.includes(expected==='ru'?'Автоматические навыки и зелья':'Automatic skills and potions'));
   assert(offlineLocale.meter.includes(expected==='ru'?'Средний DPS':'Average DPS'));
   const shopLocale=await page.evaluate(()=>[tradeOffer('buy:boost'),tradeOffer('buy:potion'),tradeOffer('buy:card:wolf')]);
   assert.equal(shopLocale[0].name,expected==='ru'?'Усилитель опыта':'EXP Booster');
   assert(shopLocale[1].desc.includes(expected==='ru'?'Восстанавливает':'Restores'));
   assert(shopLocale[2].desc.includes(expected==='ru'?'Серый волк':'Gray Wolf'));
   const petAndCollections=await page.evaluate(()=>{
    const plain=html=>{const template=document.createElement('template');template.innerHTML=html;return template.content.textContent;};
    const species=Object.keys(G.pets);
    const book=petBookState();
    book.mode='species';book.picks=['wolf','fairy'];
    return {
     pets:[petBookView(),petBookCompare(),...species.map(petBookDetail)].map(plain),
     detail:plain(infoPetView(s.activePet)),cap:G.petTrainCap(s.pets[s.activePet]),
     auras:['field','arena','chests'].map(mode=>plain(auraView(mode))),
     relics:Object.keys(G.Echo.effects).map(id=>plain(echoEffectLine(id)))
    };
   });
   assert(petAndCollections.detail.includes((expected==='ru'?'до ':'max ')+petAndCollections.cap));
   assert(petAndCollections.pets[0].includes(expected==='ru'?'Сравнение':'Compare'));
   assert(petAndCollections.auras[0].includes(expected==='ru'?'Стихии':'Elements'));
   assert.equal(petAndCollections.relics.length,83);
   if(expected==='en'){
    for(const text of [...petAndCollections.pets,...petAndCollections.auras,...petAndCollections.relics]){
     assert(!/[А-Яа-яЁё]/u.test(text),text);
    }
   }
   const extraLocale=await page.evaluate(()=>{
    const previous=s,previousPage=domPage;
    try{
     s=G.fresh('QA Endgame','wild');s.lv=150;s.clears.eternalTrial=1;
     const sections=[-1,0,1,2,3].map(i=>{domPage=i;return dominionView();});
     const state=G.Dominion.get(s),lords=[];
     for(let i=0;i<6;i++)for(let tier=1;tier<=5;tier++){
      const q=G.Dominion.lootQuote(s,'lord',i,tier);
      const html=domLordDetail(state,i,tier);
      lords.push({html,items:q.pool.map(id=>displayName('gear',id)),gold:q.gold,jp:q.jp});
     }
     return {sections,lords,land:domLandDetail(state,0,1),orders:buyerOrdersView(),
      dungeon:dungeonCatalogueCard('roots',G.dungeons.roots),monster:worldMonsterView('rat')};
    }finally{s=previous;domPage=previousPage;}
   });
   assert(extraLocale.sections[0].includes(expected==='ru'?'Владыки Вечности':'Lords of Eternity'));
   assert(extraLocale.land.includes(expected==='ru'?'Лечение ослаблено на 45%':'Healing is reduced by 45%'));
   assert.equal(extraLocale.lords.length,30);
   for(const lord of extraLocale.lords){
    assert(lord.html.includes(expected==='ru'?'Шанс предмета: 100%':'Gear chance: 100%'));
    assert(lord.html.includes(expected==='ru'?'Повторно: 50%':'Repeat: 50%'));
    assert(lord.html.includes((expected==='ru'?'Золото +':'Gold +')+lord.gold));
    assert(lord.html.includes('JP +'+lord.jp));
    for(const item of lord.items)assert(lord.html.includes(item.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;'))||lord.html.includes(item));
   }
   assert(extraLocale.orders.includes(expected==='ru'?'в сумке':'in bag'));
   assert(extraLocale.dungeon.includes(expected==='ru'?'комн.':'rooms'));
   assert(extraLocale.monster.includes(expected==='ru'?'Пещерная крыса':'Cave Rat'));
   const cityLocale=await page.evaluate(()=>({
    city:cityView(),quest:worldQuestDetail('q1'),title:cityTitles(),
    contracts:Object.values(G.guildContracts).map(guildContractText)
   }));
   assert(cityLocale.city.includes(expected==='ru'?'Элира, наставница':'Elira, mentor'));
   assert(cityLocale.quest.includes(expected==='ru'?'Выполняется':'In progress'));
   assert(cityLocale.title.includes(expected==='ru'?'Первопроходец':'Pathfinder'));
   assert.equal(cityLocale.contracts.length,158);
   if(expected==='en')assert(cityLocale.contracts.every(q=>!/[А-Яа-яЁё]/u.test(q.name+q.description)));
   await page.evaluate(()=>act('infoOpen:worldmap'));
   for(const width of [320,393,430]){
    await page.setViewportSize({width,height:852});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'map horizontal overflow '+width);
   }
   assert.equal(await page.locator('#info-title').innerText(),expected==='ru'?'Карта мира':'World map');
   await page.screenshot({path:out+'/'+locale+'-map.png'});
   await page.evaluate(()=>act('infoClose'));
   const bossLocale=await page.evaluate(()=>bossCardDetail('guard'));
   assert(bossLocale.includes(expected==='ru'?'Кора стража':'Guardian Bark'));
   assert(bossLocale.includes(expected==='ru'?'Щит 6%':'shield for 6%'));
   const chat=await page.evaluate(()=>{
    const original='Александр, новый уровень — 30 уровень! Хороший рубеж.';
    s.worldChat.rows=[[45000,0,original,'achievement'],[45001,-1,original,'help']];
    act('infoOpen:worldchat');
    const read=()=>[...document.querySelectorAll('.world-chat-line p')].map(node=>node.textContent);
    const before=read();
    LosI18n.setLanguage(LosI18n.language==='ru'?'en':'ru');
    const after=read();
    return {before,after,original};
   });
   assert.equal(chat.before.length,2);
   assert.equal(chat.after.length,2);
   const translated="Александр, you've reached level 30! Well done.";
   assert.deepEqual(chat.before,[chat.original,expected==='ru'?chat.original:translated]);
   assert.deepEqual(chat.after,[chat.original,expected==='ru'?translated:chat.original]);
   checks.push({tradingAndEndgame:true,petAndCollections:true,cityLocale:true,map:true,inventoryLocale:true,heroDossier:true,arena:true,chat:true,entities:true,locale,entry:true,formPreserved:true,settings:true,saveUnchanged:true,reload:true,widths:[320,393,430]});
   await ctx.close();
  }
  const offline=engine==='chromium'?await coldOffline(lab,browser,errors):null;
  assert.deepEqual(errors,[]);
  fs.writeFileSync(out+'/report.json',JSON.stringify({engine,checks,errors,offline},null,2));
  console.log('PASS i18n entry, preferences, save isolation and responsive settings',JSON.stringify(checks));
 }finally{await browser.close();lab.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
