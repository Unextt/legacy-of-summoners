

function worldMapView(){const i=Number.isInteger(mapSelected)&&G.zones[mapSelected]?mapSelected:s.zone,z=G.zones[i],open=G.openZone(s,i),es=worldEnemies(i),boss=es.find(e=>e.boss),done=boss&&s.bosses.includes(boss.id),ds=Object.entries(G.dungeons).filter(([,d])=>d.zone===i),count=G.zones.filter((_,k)=>G.openZone(s,k)).length;return '<div class="world-map-summary"><div class="world-map-preview">'+worldLayer(R10eAssets.region(i),.45,true)+regionArt(i)+'<div><h3>'+esc(z.name)+'</h3><small>'+esc(G.cities[i].name)+' · ур. '+z.lv+'</small><small>'+esc(open?(done?'Босс повержен':'Область открыта'):worldLock(s,i).join(' · '))+'</small><small>Подземелья: '+ds.filter(([id])=>G.dungeonOpen(s,id)).length+'/'+ds.length+' доступно · '+ds.filter(([id])=>s.clears[id]>0).length+' пройдено</small></div></div>'+'<div class="map-destinations">'+btn('Охота','mapTravel:'+i,!open||!!s.fight||!!s.run,'primary')+btn('Город','mapCity:'+i,!open||!!s.fight||!!s.run)+'</div><div class="map-dungeons"><small>Подземелья области</small>'+ds.map(([id,d])=>'<button type="button" class="map-dungeon-link" data-act="infoOpen:dungeon/'+id+'">'+dungeonArt(id,'mini')+'<span><b>'+esc(d.name)+'</b><small>Ур. '+d.lv+' · '+esc(G.dungeonOpen(s,id)?'Доступно':worldDungeonLock(id))+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div>'+'<div class="world-filter">'+btn(worldFavorites().includes(i)?'Убрать из избранного':'В избранное','favToggle:'+i,!open)+btn('Избранное · '+worldFavorites().length,'infoOpen:favzones')+'</div></div><div class="world-map-caption"><small>Маршрут развития · '+count+'/'+G.zones.length+' открыто</small><small>Победа = босс повержен</small></div>'+bar(count,G.zones.length,'xp')+'<div class="world-map-grid">'+G.zones.map((a,k)=>{const b=worldEnemies(k).find(e=>e.boss),unlocked=G.openZone(s,k),cleared=b&&s.bosses.includes(b.id),row=Math.floor(k/2)+1,col=row%2===1?k%2+1:2-k%2;return '<button type="button" class="world-map-node '+(unlocked?'world-open':'world-locked')+(i===k?' world-chosen':'')+(s.zone===k?' world-here':'')+'" style="grid-row:'+row+';grid-column:'+col+'" data-act="mapPick:'+k+'" aria-pressed="'+(i===k)+'" aria-label="'+esc(a.name+' · уровень '+a.lv+' · '+(unlocked?'открыта':'закрыта'))+'"><span class="world-map-index">'+(k+1)+'</span>'+regionArt(k)+'<span><b>'+esc(a.name)+'</b><small>Ур. '+a.lv+' · '+(s.zone===k?'Здесь':unlocked?(cleared?'Победа':'Открыта'):'Закрыта')+'</small></span></button>';}).join('')+'</div><small>Выбери область, чтобы узнать условия перехода. Линии показывают порядок открытия, а не реальные расстояния.</small>';}
function worldRegionPicker(city=false){const i=s.zone,z=G.zones[i];return '<div class="world-region world-region-direct"><button type="button" class="world-region-main" data-act="infoOpen:worldmap">'+regionArt(i)+'<span><b>'+esc(city?G.cities[i].name:z.name)+'</b><small>Открыть карту мира · '+(i+1)+'/'+G.zones.length+'</small></span><span class="world-compass" aria-hidden="true">⌖</span></button></div>';}
// UI.11: read-only preview of the existing Echo.reward chest tables.
function worldChestOdds(heroLevel,e,source=e.boss?'boss':e.dungeonOnly?'dungeon':'normal'){
 const total=e.lv>=8&&Math.abs(heroLevel-e.lv)<=14?G.Echo.loot[source].chest:0;
 const [ancient,enchanted]=G.Echo.chestQuality[source],a=e.lv>=85?ancient/100:0,m=e.lv>=25?enchanted/100:0;
 return {lost:total*(1-a-m),magic:total*m,ancient:total*a};
}
function worldChestLoot(e){
 const odds=worldChestOdds(s.lv,e),eligible=e.lv>=8&&Math.abs(s.lv-e.lv)<=14;
 const names=Object.entries(odds).map(([k,n])=>'<span>'+echoArt(k,'chest')+' '+esc(G.Echo.chest[k].name.split(' ')[0])+' '+worldPercent(n)+'</span>').join('');
 return '<div class="world-tame world-chest-loot"><small><b>Сундуки · базовый шанс</b></small><div class="world-loot">'+names+'</div><small>'+(eligible?'При текущем уровне героя, без бонусов.':'Недоступно: враг с 8 ур., разница уровней не более 14.')+'</small>'+(!e.boss&&!e.dungeonOnly&&eligible?'<small>Элитный: '+Object.entries(worldChestOdds(s.lv,e,'elite')).map(([k,n])=>esc(G.Echo.chest[k].name.split(' ')[0])+' '+worldPercent(n)).join(' · ')+'</small>':'')+'</div>';
}
function worldEnemyDetail(e){const pet=e.pet?G.pets[e.pet]:null,card=G.bossCards[e.id],limit=Object.keys(s.pets).length>=G.PET_LIMIT,busy=!!s.fight||!!s.run||!!s.pendingLoot||!!s.echo.reserve||s.hp<=0,canTame=pet&&!busy&&!limit&&!!s.cards[e.pet];let detail='<div class="world-target" data-target="'+(e.boss?'boss':pet?'tame':'normal')+'"><div class="world-target-head"><h3>'+esc(e.name)+'</h3><small>'+esc(e.boss?'Босс':pet?'Можно приручить':'Обычный')+'</small></div><div class="world-stat-grid"><span>HP <b>'+e.hp+'</b></span><span>АТК <b>'+e.atk+'</b></span><span>Ур. <b>'+e.lv+'</b></span></div><small>Попадание автоатак: '+infoNum(G.hitChance(s,e))+'%</small><div class="ui21-world-rewards" aria-label="Базовые награды"><span><b>'+e.xp+'</b><small>EXP</small></span><span><b>'+e.jp+'</b><small>JP</small></span><span><b>'+e.gold+'</b><small>Золото</small></span></div><div class="world-loot" aria-label="Базовые шансы добычи"><span>'+resourceArt('cubes','mini')+' '+(e.boss?'100%':'22%')+'</span><span>'+resourceArt('skillCubes','mini')+' 10%</span><span>'+resourceArt('potions','mini')+' '+worldPercent(G.CITY_POTION_DROP)+'</span><span>Экип. '+(e.boss?'100%':'10%')+'</span></div>'+worldChestLoot(e);if(pet)detail+='<div class="world-tame"><small>'+petCardArt(e.pet,'mini')+' Карта: '+worldPercent(pet.drop??.22)+' · в сумке '+s.cards[e.pet]+'</small><small>Приручение: '+worldPercent(G.tamingChance(s,e.pet))+(limit?' · места нет':'')+'</small></div>';if(card)detail+='<div class="world-tame"><small>Карта босса: '+worldPercent(card.chance)+' · '+(s.bossCards.includes(e.id)?'в коллекции':'не найдена')+'</small></div>';detail+='<div class="world-target-actions">'+btn('Сразиться','fight:'+e.id,busy,'primary')+(pet?btn('Приручить','tame:'+e.id,!canTame):'')+(pet&&s.mirror?btn('Зеркало · '+s.mirror,'tameMirror:'+e.id,!canTame):'')+'</div>'+(!e.boss&&!e.dungeonOnly?offlineHuntControl(e.id):'')+'</div>';return detail;}
let guildRegion=0;
document.addEventListener('change',event=>{
 if(event.target.id!=='guild-region'||infoStack.at(-1)!=='guild')return;
 const region=Number(event.target.value);
 if(!Number.isInteger(region)||!G.zones[region])return;
 guildRegion=region;
 render();
});

function guildView(city=null){
 const region=city??guildRegion,busy=!G.City.idle(s)||cityPending;
 const options=G.zones.map((zone,i)=>'<option value="'+i+'"'+(i===guildRegion?' selected':'')+'>'+esc(zone.name)+(G.openZone(s,i)?'':' · ур. '+zone.lv)+'</option>').join('');
 const rows=Object.entries(G.guildContracts).filter(([,q])=>q.zone===region).map(([id,q])=>{
  const status=G.guildStatus(s,id),d=q.dungeon?G.dungeons[q.dungeon]:null;
  const action=status.claimed?btn('Принять снова','guildAccept:'+id,busy||!status.available):
   status.ready?btn(q.pet&&!status.legacy?'Сдать карты ×'+q.goal:q.supply?'Передать припасы':'Забрать награду','guildClaim:'+id,busy):
   status.accepted?'<b class="guild-status">В работе</b>':
   btn('Принять','guildAccept:'+id,busy||!status.available);
  const target=status.legacy?'Выполнено в предыдущей сборке.':q.target;
  const progress=status.accepted?'<div class="guild-progress"><progress value="'+status.progress+'" max="'+q.goal+'" aria-label="'+esc(q.name)+'"></progress><small>'+status.progress+' / '+q.goal+'</small></div>':'';
  const unlock=!status.available&&!status.accepted&&d&&G.openZone(s,q.zone)?'<small>Ур. '+d.lv+(d.requires?' · пройди '+esc(G.dungeons[d.requires].name):'')+'</small>':'';
  return '<article class="guild-card" data-contract="'+id+'"><h3><span class="city-contract-rank">'+cityEmblem(14+['D','C','B','A','S','SS'].indexOf(q.rank||'C'),'city-icon-mini')+esc(q.rank||'C')+'</span> '+esc(q.name)+'</h3><p>'+esc(target)+'</p>'+unlock+progress+'<div class="row"><small>'+status.gold+' золота</small>'+action+'</div></article>';
 }).join('');
 const locked=G.openZone(s,region)?'':'<small class="guild-locked">Задания откроются вместе с регионом.</small>';
 return '<div class="guild-board">'+(city===null?'<select id="guild-region" aria-label="Регион контрактов">'+options+'</select>':'<small>Выбери контракт. Награду можно забрать здесь после выполнения.</small>')+locked+rows+'</div>';
}

function buyerOrdersView(){
 const rows=Object.keys(G.buyerOrderSpecs).map(key=>{
  const order=G.buyerOrder(s,key),name=G.tradeGoods[key].name;
  const action=order.sold?'<span class="buyer-sold">Продано</span>':
   '<button type="button" class="buyer-price" data-act="buyerSell:'+key+':'+order.cycle+'" aria-label="'+esc('Продать: '+name+', '+order.qty+' шт. за '+order.gold+' золота')+'" '+(order.can?'':'disabled')+'>'+order.gold+resourceArt('gold','mini')+'</button>';
  return '<article class="buyer-row">'+resourceArt(key,'mini')+'<div class="buyer-label"><b>'+esc(name)+'</b><small>'+esc(order.buyer)+' · '+order.qty+' шт. · в сумке '+order.owned+'</small></div>'+action+'</article>';
 }).join('');
 return '<section class="panel economy-panel buyer-orders"><h2>Заказы покупателей</h2><small>Оплата сразу · 1 продажа на заказ за цикл</small><div class="buyer-list">'+rows+'</div></section>';
}

function huntBanner(){
 const zone=G.zones[s.zone],path=R10eAssets.region(s.zone);
 return '<div class="hunt-banner" style="--hunt-region:url('+path+');--hunt-accent:'+REGION_COLORS[s.zone]+'">'+worldLayer(path,.42)+'<div><h2>'+esc(zone.name)+'</h2><small>'+esc(zone.desc)+'</small></div>'+btn('Гильдия','cityPage:guild',false,'hunt-guild')+'</div>';
}
const battleStatusIcons={
 weak:['Слабость','skull','#c0aecc'],stun:['Оглушение','bolt','#e7c477'],
 bleed:['Кровотечение','blade','#ef898a'],ward:['Покров','shield-alt','#9ecce7'],
 bond:['Усиление питомца','paw','#d6b7ed'],r13Accuracy:['Точность','crosshairs','#a4d8c8'],
 r13Iron:['Защитный резерв','armor','#b9d1da'],r13Frost:['Замедление','snowflake','#a7d8f6'],
 r13Cast:['Звёздный импульс','star','#c6b5ff'],r13Bless:['Резерв лечения','heart','#a6e3bc'],
 shield:['Щит','shield-alt','#e5cc96']
};
const battleStatusSelection=new WeakMap();