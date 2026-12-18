function offlineReasonText(reason){
 const key=({'Прохождение разлома сохранено':'riftSaved','Охота завершилась':'ended','Лимит времени':'limit','Цель недоступна':'target'})[reason];
 return key?LosI18n.t('offline.ui.'+key):LosI18n.message(reason);
}

function offlineHuntControl(id){const armed=!!(s.farm.offline&&G.farmActive(s)&&s.offlineTarget===id&&storeOk),reason=G.offlineHuntReason(s,id);return '<div class="offline-launch">'+(armed?'<div class="offline-state" role="status">'+uiLabel("✓ Офлайн-охота сохранена · до 2 ч")+'</div>'+btn('Остановить офлайн-охоту','offlineStop',false,'full'):btn('Начать офлайн-охоту','offlineStart:'+id,!!reason,'primary full')+(reason?'<small>'+esc(offlineReasonText(reason))+'</small>':'<small>'+uiLabel("После подтверждения игру можно закрыть.")+'</small>'))+'</div>';}
// A single close control for bottom sheets; destructive and primary actions keep their own styles.
function sheetClose(action,label){return '<button type="button" class="sheet-close'+(action==='infoClose'?' info-close':'')+'" data-act="'+action+'" aria-label="'+esc(label)+'">×</button>';}
function bar(v,max,c){return `<div class="bar"><div class="fill ${c}" style="width:${Math.max(0,Math.min(100,v/max*100))}%"></div></div>`}function btn(label,action,off=false,cls=''){label=uiLabel(label);const current=cls.includes('selected');const aria=action.startsWith('tab:')?` aria-current="${current?'page':'false'}"`:action==='regionToggle'?` aria-expanded="${regionOpen}"`:action==='petCatalog'?` aria-expanded="${petCatalogOpen}"`:(/^(era|world|shopPage|invpage|gearFilter|farmSet|petBookFilter|petBookMode|petBookPick|bossFilter|dungeonFilter):/.test(action)||['auto','petmode'].includes(action))?` aria-pressed="${current}"`:'';const labelAttr=['gearPage:prev','petBookPage:prev','bossPage:prev'].includes(action)?' aria-label="'+esc(uiLabel('Предыдущая страница'))+'"':['gearPage:next','petBookPage:next','bossPage:next'].includes(action)?' aria-label="'+esc(uiLabel('Следующая страница'))+'"':'';return `<button type="button" class="${cls}" data-act="${action}"${aria}${labelAttr} ${off?'disabled':''}>${label}</button>`}
/* R121.1b: compact purchase preview; all existing offers and core rules retained. */
function petOfferRequirement(id,offer){
 const reason=offer.unlocked?offer.requirement:offer.reason;
 if(LosI18n.language==='ru'||!reason)return reason;
 if(reason==='Охота или аукцион')return LosI18n.t('trade.ui.petHunt');
 const enemy=G.enemies.find(e=>e.id===G.petMeta[id].source);
 if(!enemy)return LosI18n.t('trade.ui.petUnavailable');
 return LosI18n.t('trade.ui.petGate',{level:enemy.lv,zone:displayName('zone',enemy.zone)})+(enemy.boss?LosI18n.t('trade.ui.petBoss',{name:displayName('enemy',enemy.id)}):'');
}
function tradeOffer(action){const [kind,...parts]=String(action||'').split(':'),k=parts.join(':'),busy=!!(s.fight||s.run);let name='',desc='',price=0,currency='gold',count=null,stock=null,pet=null,g=null,blocked=false,detail='',help=null;
if(kind==='marketBuy'){if(!Object.hasOwn(G.tradeGoods,k))return null;const a=G.tradeGoods[k],q=G.marketQuote(s,k);name=displayGoods(k);price=q.price;stock=q.stock;count=G.goodsCount(s,k);pet=a.pet||null;detail=q.seller;blocked=!stock;}
else if(kind==='buy'){
 if(k==='potion'){name=displayGoods('potions');price=15;count=s.potions;}
 else if(k.startsWith('card:')&&Object.hasOwn(G.pets,k.slice(5))){pet=k.slice(5);const a=G.petMeta[pet];name=LosI18n.t('trade.ui.card',{name:displayName('pet',pet)});price=a.price;count=s.cards[pet];const offer=G.petShopQuote(s,pet);blocked=!offer.unlocked;detail=petOfferRequirement(pet,offer);}
 else if(Object.hasOwn(G.gear,k)&&k!=='twig'&&!G.gear[k].dropOnly){g=G.gear[k];name=displayGearName(k);price=g.price;count=s.owned.filter(id=>G.gearModel(id)===k).length;blocked=s.lv<g.lv||s.owned.length>=G.ITEM_LIMIT;if(s.lv<g.lv)detail=LosI18n.t('trade.ui.level',{level:g.lv});else if(s.owned.length>=G.ITEM_LIMIT)detail=LosI18n.message('Инвентарь заполнен');}
 else if(Object.hasOwn(G.premium,k)){const a=G.premium[k];name=LosI18n.t('trade.ui.premium.'+k);price=a.price;currency='crystals';blocked=!!s[k];if(blocked)detail=LosI18n.t('trade.ui.active',{seconds:Math.ceil(s[k])});}
 else if(k==='boost'){name=LosI18n.t('trade.ui.xp');price=5;currency='crystals';blocked=!!s.boost;if(blocked)detail=LosI18n.t('trade.ui.active',{seconds:Math.ceil(s.boost)});}
 else if(k==='mirror'){name=displayGoods('mirror');price=4;currency='crystals';count=s.mirror;}
 else if(k==='petPowder'){name=displayGoods('petPowder');price=5;currency='crystals';count=s.petPowder;}
 else {const prices={cubes:45,armorCubes:45,skillCubes:65,ruby:80,sapphire:80,amber:80,ancient:4,powder:3,restore:5};if(!Object.hasOwn(prices,k))return null;name=displayMaterial(k);price=prices[k];currency=['ancient','powder','restore'].includes(k)?'crystals':'gold';count=s[k];}
}else return null;
if(pet){const p=G.pets[pet],m=G.petMeta[pet];desc=LosI18n.t('trade.ui.description.tame',{name:displayName('pet',pet),chance:worldPercent(G.tamingChance(s,pet))});help='taming';}
else if(g){desc=LosI18n.t('trade.ui.description.gear',{rank:gearDisplayRank(g),level:g.lv,slot:displayName('slot',g.slot),stats:['atk','def','hp'].filter(t=>g[t]!==undefined).map(t=>uiLabel(infoStatNames[t])+' '+infoSigned(g[t])).join(' · ')});help='forge';}
else if(Object.hasOwn(G.stoneTypes,k)){const t=G.stoneTypes[k];desc=LosI18n.t('trade.ui.description.stone',{quality:displayName('stoneQuality',t.quality),low:stoneEffect(k,1),high:stoneEffect(k,7)});help='stones';}
else {
 const d={potions:'farm',potion:'farm',cubes:'forge',armorCubes:'forge',skillCubes:'cards',ancient:'forge',powder:'forge',restore:'forge',mirror:'taming',petPowder:'pets',boost:'economy',stabilizer:'economy',village:'economy',lootBoost:'economy'};
 if(!Object.hasOwn(d,k))return null;
 const id=k==='potion'?'potions':k;
 desc=LosI18n.t('trade.ui.description.'+id,{hp:infoNum(45+G.stoneBonus(s,'potion')),seconds:G.premium[id]?.duration});
 help=d[k];
}
const unavailable=blocked||busy||s[currency]<price;return {name,desc,price,currency,count,stock,pet,g,k,kind,detail,help,blocked,unavailable,busy};}
function tradeView(action){const q=tradeOffer(action);if(!q)return '';const a=q.currency==='gold'?LosI18n.t('trade.ui.gold'):LosI18n.t('trade.ui.crystals'),drop=q.pet&&q.kind==='buy'&&G.petMeta[q.pet].dropOnly,confirmAction=q.kind==='marketBuy'?action+':'+q.price+':'+G.marketQuote(s,q.k).cycle+':'+(G.marketQuote(s,q.k).sellerId||'legacy'):action;return '<div class="info-profile trade-profile"><div class="info-art">'+itemArt(action)+'</div><div><h3>'+esc(q.name)+'</h3><small>'+esc(q.kind==='marketBuy'?LosI18n.t('trade.ui.market'):LosI18n.t('trade.ui.merchant'))+'</small></div></div><p class="trade-description">'+esc(q.desc)+'</p><div class="info-block">'+(q.count!==null?infoRow('В сумке',q.count):'')+(q.stock!==null?infoRow('Осталось у торговца',q.stock):'')+(q.detail?infoRow('Сведения',q.detail):'')+'</div>'+(!drop?'<div class="ui21-trade-quote" data-affordable="'+(s[q.currency]>=q.price)+'"><div><small>'+uiLabel("Цена")+'</small><b>'+q.price+' '+a+'</b></div><div><small>'+uiLabel("Твой баланс")+'</small><b>'+s[q.currency]+' '+a+'</b></div></div>':'')+(!drop?btn(LosI18n.t('trade.ui.buy',{price:q.price,icon:q.currency==='gold'?'🪙':'◆'}),confirmAction,q.unavailable,'primary full'):'<small>'+uiLabel("Этот товар нельзя купить.")+'</small>')+(q.busy?'<small>'+uiLabel("Покупка недоступна во время боя или подземелья.")+'</small>':!drop&&s[q.currency]<q.price?'<small>'+uiLabel("Недостаточно валюты.")+'</small>':'')+(['Покупка совершена','Товар куплен','Предложение изменилось. Проверь цену.','Покупка недоступна.'].includes(message)?'<small role="status" class="'+(message.startsWith('Покупка недоступна')||message.startsWith('Предложение')?'danger':'trade-success')+'">'+esc(LosI18n.message(message))+'</small>':'')+(q.help?btn('Подробнее о механике','infoOpen:help/'+q.help,false,'full trade-help'):'');}
function tradeRow(name,desc,action,label,off){return '<button type="button" class="trade-row" data-act="infoOpen:trade/'+esc(action)+'" aria-label="'+esc(name+' · Подробнее')+'">'+itemArt(action)+'<span class="trade-row-text"><b>'+esc(name)+'</b><small>'+esc(desc)+'</small></span><span class="trade-row-price'+(off?' trade-unavailable':'')+'">'+esc(label)+'</span></button>';}

function item(name,desc,action,label,off){if(action.startsWith('buy:')||action.startsWith('marketBuy:'))return tradeRow(name,desc,action,label,off);return `<div class="item row"><div><h3>${itemArt(action)} ${name}</h3><small>${desc}</small></div>${btn(label,action,off)}</div>`}const active=()=>s.pets[s.activePet];function statLine(label,value,v,max,color){return `<div class="stat-line"><div class="row"><small>${label}</small><b>${value}</b></div>${bar(v,max,color)}</div>`}
/* R12.2a: read-only stats and context help. Gameplay and V9 unchanged. */
let infoStack=[],infoReturn=null;
const infoStatNames={atk:'Атака',def:'Защита',hp:'Макс. HP',mp:'Макс. MP',resist:'Сопротивление'};