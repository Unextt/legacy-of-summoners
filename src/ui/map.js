


// MAP.2: illustrated atlas, geographic layout is presentation only; existing region indices remain authoritative.
const atlasPoints=[[104,584],[260,588],[389,529],[265,451],[100,435],[104,310],[252,310],[391,355],[394,229],[247,190],[103,186],[100,68],[248,69],[393,66]];
const atlasNames=['Лес пробуждения','Катакомбы','Пепельные руины','Туманные земли','Железные пустоши','Северный предел','Край звёзд','Земли рассвета','Стеклянная пустыня','Лунные топи','Небесный разлом','Бездонный каньон','Предел пустоты','Вечный престол'];
const atlasColors=['#456a47','#58605d','#9b6346','#456b65','#777064','#7397ad','#615a86','#b58c43','#b49d68','#546965','#7590a8','#754b55','#514365','#a58b68'];
let atlasZoom=1,atlasScroll={left:0,top:0},atlasList=false,atlasPinch=null;
function atlasTerrain(){
 const coast='M34 22Q95 9 151 25T254 14Q325 4 421 23L455 49 446 112 469 167 441 220 468 273 452 348 476 410 445 478 460 531 417 608 343 638 270 624 207 649 132 622 51 633 26 590 39 520 13 465 30 395 12 327 34 270 20 201 37 136 15 81Z';
 const terrain=[
 'M37 497 167 500 203 554 187 628 64 626 28 585Z','M169 508 307 514 327 626 211 644 178 597Z','M307 473 450 470 461 532 418 606 328 626Z',
 'M169 374 322 383 342 480 307 514 171 508 153 441Z','M25 374 169 374 155 442 169 508 36 513 13 466Z','M25 255 170 255 170 374 25 374 13 326Z',
 'M170 246 320 256 322 383 169 374Z','M320 284 452 285 476 410 445 478 342 480 322 383Z','M320 163 453 160 468 273 452 285 320 284Z',
 'M170 132 320 134 320 256 170 246Z','M25 132 170 132 170 255 25 255 20 201Z','M34 22 166 24 170 132 25 132 15 81Z','M166 24 319 20 320 134 170 132Z','M319 20 421 23 455 49 446 112 453 160 320 163Z'];
 const symbols=['tree','ruin','peak','tree','peak','snow','star','sun','dune','tree','snow','peak','star','spire'];
 const decoration=atlasPoints.map(([x,y],i)=>{
  const mark=symbols[i],pos=[[-49,-24],[43,22],[-37,31],[37,-37]];
  return pos.map(([dx,dy],j)=>'<use href="#atlas-'+mark+'" x="'+(x+dx)+'" y="'+(y+dy)+'" opacity="'+(j%2?.54:.83)+'"/>').join('');
 }).join('');
 const route=atlasPoints.map(([x,y],i)=>(i?'L':'M')+x+' '+y).join(' ');
 return '<svg class="atlas-terrain" viewBox="0 0 480 670" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>'+
 '<linearGradient id="atlas-sea" x2="1" y2="1"><stop stop-color="#142d37"/><stop offset="1" stop-color="#081b25"/></linearGradient>'+
 '<linearGradient id="atlas-land" x2="0.8" y2="1"><stop stop-color="#b39a69"/><stop offset="1" stop-color="#655a42"/></linearGradient>'+
 '<pattern id="atlas-water" width="32" height="23" patternUnits="userSpaceOnUse"><path d="M2 12q6-5 12 0t12 0M18 22q4-3 10 0" fill="none" stroke="#90a5a4" stroke-opacity=".15" stroke-width=".7"/></pattern>'+
 '<pattern id="atlas-paper" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M0 1L9 8M-2 6L2 10" stroke="#211c19" stroke-opacity=".1" stroke-width=".6"/><circle cx="7" cy="2" r=".55" fill="#e1c68b" opacity=".27"/></pattern>'+
 '<clipPath id="atlas-coast"><path d="'+coast+'"/></clipPath>'+
 '<g id="atlas-peak"><path d="M-19 15L-3-15 5-3 14-13 30 15Z" fill="#2b3033" stroke="#dbbd88" stroke-width="1"/><path d="M-3-15L-8-4-1-6 5-3M14-13L9-3 15-6 22 0" fill="#dad0b6"/></g>'+
 '<g id="atlas-snow"><path d="M-20 15L-2-18 17 15Z" fill="#3c596b" stroke="#e2decc"/><path d="M-2-18L-12 0-5-4 0 2 7-5 10 3Z" fill="#e6edf0"/></g>'+
 '<g id="atlas-tree"><path d="M-10 14v-7M8 16v-8M-19 9L-10-12-1 9ZM-1 10L8-10 17 10Z" fill="#203f37" stroke="#c4b887" stroke-width=".8"/></g>'+
 '<g id="atlas-ruin"><path d="M-14 14V-8h8V2h13V-14h7v28Z" fill="#363b3e" stroke="#d0bc93"/><path d="M-15 14h31M-13 6h7M8-7h6" stroke="#baaa83"/></g>'+
 '<g id="atlas-spire"><path d="M-19 15V0l5-12 5 12v15M-7 15V-8L0-25 7-8v23M9 15V-1l5-12 5 12v16Z" fill="#4a4045" stroke="#f0d7a2"/></g>'+
 '<g id="atlas-star"><path d="M0-15L3-4 15 0 3 4 0 15-3 4-15 0-3-4Z" fill="#d2c3ff" stroke="#39344f"/><circle cx="0" cy="0" r="20" fill="none" stroke="#c5afe2" stroke-dasharray="2 6" opacity=".6"/></g>'+
 '<g id="atlas-sun"><circle r="9" fill="#e5c775" stroke="#755830"/><path d="M0-18V-12M0 12V18M-18 0H-12M12 0H18M-12-12L-8-8M8 8L12 12M-12 12L-8 8M8-8L12-12" stroke="#ebcc77" stroke-width="2"/></g>'+
 '<g id="atlas-dune"><path d="M-22 8Q-4-20 16 6Q4-1-8 8M-12 15Q4-5 26 12" fill="none" stroke="#ede0a4" stroke-width="2"/></g></defs>'+
 '<rect width="480" height="670" fill="url(#atlas-sea)"/><rect width="480" height="670" fill="url(#atlas-water)"/>'+
 '<path d="'+coast+'" fill="url(#atlas-land)" stroke="#d7bb83" stroke-width="4"/><g clip-path="url(#atlas-coast)">'+
 terrain.map((p,i)=>'<path d="'+p+'" fill="'+atlasColors[i]+'" fill-opacity=".92" stroke="#bfa678" stroke-opacity=".42" stroke-width="1.5"/>').join('')+
 '<rect width="480" height="670" fill="url(#atlas-paper)"/>'+
 '<path d="M152 648Q134 578 158 538T214 466Q230 421 195 376T210 277Q190 218 212 151L201 12M467 317Q417 302 370 303T306 268" fill="none" stroke="#172c3a" stroke-width="11" opacity=".62"/><path d="M152 648Q134 578 158 538T214 466Q230 421 195 376T210 277Q190 218 212 151L201 12M467 317Q417 302 370 303T306 268" fill="none" stroke="#8eb0b6" stroke-width="3" opacity=".72"/>'+
 decoration+'<path d="'+route+'" stroke="#33271d" stroke-width="6" fill="none" stroke-linejoin="round" opacity=".7"/><path d="'+route+'" stroke="#e3c88a" stroke-width="2.2" fill="none" stroke-dasharray="5 6" stroke-linecap="round" opacity=".85"/></g>'+
 '<g transform="translate(446 637)" fill="#dac395" stroke="#dac395"><circle r="19" fill="#1e3439" stroke-width=".8"/><path d="M0-16L4-4 16 0 4 4 0 16-4 4-16 0-4-4Z" fill="none"/><path d="M0-16 4-4 0 0-4-4Z"/><text x="0" y="-23" text-anchor="middle" stroke="none" font-size="9">С</text></g></svg>';
}
function atlasFocus(i){const vp=document.querySelector('.atlas-viewport'),pin=vp?.querySelector('[data-act="mapPick:'+i+'"]');if(!vp||!pin)return;vp.scrollLeft=pin.offsetLeft+pin.offsetWidth/2-vp.clientWidth/2;vp.scrollTop=pin.offsetTop+pin.offsetHeight/2-vp.clientHeight/2;atlasScroll={left:vp.scrollLeft,top:vp.scrollTop};}
function atlasAdjust(next,at){const vp=document.querySelector('.atlas-viewport'),canvas=vp?.querySelector('.atlas-canvas');if(!vp||!canvas)return;const old=atlasZoom,box=vp.getBoundingClientRect(),x=at?at.x-box.left:vp.clientWidth/2,y=at?at.y-box.top:vp.clientHeight/2;const px=(vp.scrollLeft+x)/old,py=(vp.scrollTop+y)/old;atlasZoom=Math.max(1,Math.min(2.2,next));canvas.style.width=(atlasZoom*100)+'%';vp.scrollLeft=px*atlasZoom-x;vp.scrollTop=py*atlasZoom-y;atlasScroll={left:vp.scrollLeft,top:vp.scrollTop};const label=document.querySelector('.atlas-scale');if(label)label.textContent=Math.round(atlasZoom*100)+'%';}
document.addEventListener('scroll',ev=>{if(ev.target?.classList?.contains('atlas-viewport'))atlasScroll={left:ev.target.scrollLeft,top:ev.target.scrollTop};},true);
document.addEventListener('touchstart',ev=>{if(ev.touches.length!==2||!ev.target.closest?.('.atlas-viewport'))return;const [a,b]=ev.touches;atlasPinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),zoom:atlasZoom};},{passive:true});
document.addEventListener('touchmove',ev=>{if(!atlasPinch||ev.touches.length!==2)return;const [a,b]=ev.touches;if(ev.cancelable)ev.preventDefault();atlasAdjust(atlasPinch.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/Math.max(1,atlasPinch.distance),{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2});},{passive:false});
for(const event of ['touchend','touchcancel'])document.addEventListener(event,()=>{atlasPinch=null;},{passive:true});
function atlasView(i,count){
 const nodes=G.zones.map((z,k)=>{const [x,y]=atlasPoints[k],open=G.openZone(s,k),done=worldEnemies(k).some(e=>e.boss&&s.bosses.includes(e.id));return '<button type="button" class="atlas-pin'+(i===k?' chosen':'')+(s.zone===k?' here':'')+(!open?' locked':'')+'" data-act="mapPick:'+k+'" style="left:'+(100*x/480)+'%;top:'+(100*y/670)+'%" aria-pressed="'+(i===k)+'" aria-label="'+esc(z.name+' · ур. '+z.lv+' · '+(open?'открыта':'закрыта'))+'"><span class="atlas-pin-art">'+regionArt(k,'mini')+'<i>'+ (s.zone===k?'●':!open?'🔒':done?'✓':'')+'</i></span><b>'+esc(atlasNames[k]||z.name)+'</b><small>'+z.lv+' ур.</small></button>';}).join('');
 return '<div class="atlas-toolbar"><small><b>'+count+'/'+G.zones.length+'</b> открыто</small>'+btn('−','mapZoom:out',false,'atlas-tool')+'<small class="atlas-scale">'+Math.round(atlasZoom*100)+'%</small>'+btn('+','mapZoom:in',false,'atlas-tool')+btn('К герою','mapCenter',false,'atlas-tool')+btn(atlasList?'Карта':'Список','mapList',false,'atlas-tool')+'</div><div class="atlas-viewport" aria-label="Карта континента" tabindex="0"><div class="atlas-canvas" style="width:'+(atlasZoom*100)+'%">'+atlasTerrain()+nodes+'</div></div><div class="atlas-legend"><small>● Герой · ✓ Босс побеждён · 🔒 Закрыто</small></div>'+
 (atlasList?'<div class="atlas-list">'+G.zones.map((z,k)=>btn(regionArt(k,'mini')+'<span>'+esc(z.name)+'<small> · '+z.lv+' ур.</small></span>','mapPick:'+k,false,i===k?'selected':'')).join('')+'</div>':'');
}
function worldMapView(){
 const i=Number.isInteger(mapSelected)&&G.zones[mapSelected]?mapSelected:s.zone,z=G.zones[i],open=G.openZone(s,i),boss=worldEnemies(i).find(e=>e.boss),done=boss&&s.bosses.includes(boss.id),ds=Object.entries(G.dungeons).filter(([,d])=>d.zone===i),count=G.zones.filter((_,k)=>G.openZone(s,k)).length,busy=!!(s.fight||s.run);
 return atlasView(i,count)+'<div class="world-map-summary atlas-region-detail"><div class="world-map-preview">'+worldLayer(R10eAssets.region(i),.45,true)+regionArt(i)+'<div><h3>'+esc(z.name)+'</h3><small>'+esc(G.cities[i].name)+' · ур. '+z.lv+'</small><small>'+esc(open?(done?'Босс повержен':s.zone===i?'Текущее местоположение':'Область открыта'):worldLock(s,i).join(' · '))+'</small></div></div><div class="map-destinations">'+btn('Охота','mapTravel:'+i,!open||busy,'primary')+btn('Город','mapCity:'+i,!open||busy)+'</div><div class="map-dungeons"><small>Подземелья · '+ds.filter(([id])=>G.dungeonOpen(s,id)).length+'/'+ds.length+' доступно</small>'+ds.map(([id,d])=>'<button type="button" class="map-dungeon-link" data-act="infoOpen:dungeon/'+id+'">'+dungeonArt(id,'mini')+'<span><b>'+esc(d.name)+'</b><small>Ур. '+d.lv+(d.requires?' · Скрытое':'')+' · '+esc(G.dungeonOpen(s,id)?'Доступно':worldDungeonLock(id))+(s.clears[id]?' · ✓':'')+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div><div class="world-filter">'+btn(worldFavorites().includes(i)?'★ Убрать':'☆ Избранное','favToggle:'+i,!open)+btn('Мои места · '+worldFavorites().length,'infoOpen:favzones')+btn('Разломы','mapRifts',busy||s.lv<G.Rifts.unlock)+'</div></div>';
}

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