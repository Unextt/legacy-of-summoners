


// MAP.5: approved painted continent, coordinates in original 1060 × 1484 pixels.
// Geography is presentation only: retain every region index and destination ID.
const atlasWidth=1060,atlasHeight=1484,atlasImage='assets/world-map/world-continent.webp';
const atlasPoints=[[480,1270],[820,1090],[285,860],[245,1080],[810,875],[560,460],[875,455],[550,690],[205,635],[870,705],[275,235],[195,410],[815,235],[540,105]];
const atlasCityPoints=[[800,1280],[840,1040],[285,785],[170,995],[745,835],[565,365],[910,415],[605,645],[130,690],[845,675],[220,205],[105,350],[755,205],[540,60]];
const atlasDungeonPoints={roots:[365,1205],crypt:[780,1110],ash:[365,895],hiddenCrypt:[940,1105],hiddenAsh:[145,870],mistDungeon:[310,1020],ironDungeon:[860,930],frostDungeon:[650,505],starDungeon:[785,500],sunlandDungeon:[475,750],glassDungeon:[300,590],moonlandDungeon:[940,780],celestialDungeon:[350,275],abysslandDungeon:[270,485],voidlandDungeon:[935,290],eternalDungeon:[660,125],hiddenVoid:[690,265],eternalTrial:[415,120]};
const atlasNames=['Лес','Катакомбы','Руины','Туманы','Пустоши','Север','Край звёзд','Рассвет','Пустыня','Лунные топи','Небеса','Каньон','Пустота','Престол'];
let atlasZoom=1,atlasScroll={left:0,top:0},atlasList=false,atlasPinch=null;
const atlasPosition=([x,y])=>'left:'+(100*x/atlasWidth)+'%;top:'+(100*y/atlasHeight)+'%';
function atlasTerrain(){return '<img class="atlas-terrain atlas-painted" src="'+atlasImage+'" width="'+atlasWidth+'" height="'+atlasHeight+'" alt="" aria-hidden="true" draggable="false" decoding="async">';}
function atlasFocus(i){const vp=document.querySelector('.atlas-viewport'),canvas=vp?.querySelector('.atlas-canvas'),pin=canvas?.querySelector('[data-act="mapPick:'+i+'"]');if(!vp||!canvas||!pin)return;vp.scrollLeft=canvas.offsetLeft+pin.offsetLeft-vp.clientWidth/2;vp.scrollTop=canvas.offsetTop+pin.offsetTop-vp.clientHeight/2;atlasScroll={left:vp.scrollLeft,top:vp.scrollTop};}
function atlasAdjust(next,at){const vp=document.querySelector('.atlas-viewport'),canvas=vp?.querySelector('.atlas-canvas');if(!vp||!canvas)return;const box=vp.getBoundingClientRect(),old=canvas.getBoundingClientRect(),x=at?at.x-box.left:vp.clientWidth/2,y=at?at.y-box.top:vp.clientHeight/2;const px=Math.max(0,Math.min(1,(box.left+x-old.left)/old.width)),py=Math.max(0,Math.min(1,(box.top+y-old.top)/old.height));atlasZoom=Math.max(1,Math.min(3.2,next));canvas.style.setProperty('--atlas-zoom',atlasZoom);canvas.classList.toggle('atlas-detail-zoom',atlasZoom>=1.8);vp.scrollLeft=canvas.offsetLeft+px*canvas.offsetWidth-x;vp.scrollTop=canvas.offsetTop+py*canvas.offsetHeight-y;atlasScroll={left:vp.scrollLeft,top:vp.scrollTop};const label=document.querySelector('.atlas-scale');if(label)label.textContent=Math.round(atlasZoom*100)+'%';}
document.addEventListener('scroll',ev=>{if(ev.target?.classList?.contains('atlas-viewport'))atlasScroll={left:ev.target.scrollLeft,top:ev.target.scrollTop};},true);
document.addEventListener('touchstart',ev=>{if(ev.touches.length!==2||!ev.target.closest?.('.atlas-viewport'))return;const [a,b]=ev.touches;atlasPinch={distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY),zoom:atlasZoom};},{passive:true});
document.addEventListener('touchmove',ev=>{if(!atlasPinch||ev.touches.length!==2)return;const [a,b]=ev.touches;if(ev.cancelable)ev.preventDefault();atlasAdjust(atlasPinch.zoom*Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)/Math.max(1,atlasPinch.distance),{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2});},{passive:false});
for(const event of ['touchend','touchcancel'])document.addEventListener(event,()=>{atlasPinch=null;},{passive:true});
// Distinct engraved marker silhouettes; actual city heraldry and dungeon portraits remain in the destination card.
function atlasIcon(type){
 const shapes={city:'<path d="M7 25V10h5v5h5v-5h6v5h5v-5h5v15Z" fill="#bba377"/><path d="M13 25V19h6v6M24 25V19h4v6M6 27h28" fill="#443528" stroke="#f1d49a" stroke-width="1.3"/><path d="M20 10V3l8 3-8 3" fill="#d4ab56"/>',
 dungeon:'<path d="M5 29V17Q5 7 20 4Q35 7 35 17V29Z" fill="#aa947b"/><path d="M12 29V18Q12 11 20 10Q28 11 28 18V29Z" fill="#17212a" stroke="#eed5a6" stroke-width="1.2"/><path d="M3 30h34M20 4v6M6 15l6 2M34 15l-6 2" stroke="#e0c49a" stroke-width="1.1"/>',
 hidden:'<path d="M5 29V17Q5 7 20 4Q35 7 35 17V29Z" fill="#8666a6" stroke="#e1c5ff"/><path d="M12 29V18Q12 11 20 10Q28 11 28 18V29Z" fill="#251a3e"/><circle cx="20" cy="19" r="3" fill="#efcf93"/><path d="M20 21v5m0-2h3" stroke="#efcf93" stroke-width="2"/>',
 portal:'<path d="M20 2C31 7 36 16 28 28L20 34 12 28C4 16 9 7 20 2Z" fill="#452e72" stroke="#e3c2ff" stroke-width="1.5"/><path d="M20 8Q34 16 20 28Q6 16 20 8Z" fill="#c59cff" stroke="#f5dbff"/><path d="M20 12Q12 19 23 23M7 12l-3-3m29 3 3-3" stroke="#f5e1ff" fill="none" stroke-width="1.4"/>',
 hunt:'<path d="M8 5l5 2 17 20-3 3L8 10ZM32 5l-5 2L10 27l3 3 19-20Z" fill="#dac28f" stroke="#392c23"/><path d="M6 23l10 10M24 33l10-10" stroke="#f1ce7b" stroke-width="2.7"/>'};
 return '<svg class="atlas-icon atlas-icon-'+type+'" viewBox="0 0 40 36" aria-hidden="true">'+shapes[type]+'</svg>';
}
function atlasSitePoints(i){
 const busy=!!(s.fight||s.run),open=G.openZone(s,i);
 const marker=(type,point,label,act,disabled=false)=>'<button type="button" class="atlas-site atlas-site-'+type+'" style="'+atlasPosition(point)+'" data-act="'+act+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(disabled?' disabled':'')+'>'+atlasIcon(type)+'</button>';
 return '<div class="atlas-local-sites" aria-label="'+esc(LosI18n.t('map.ui.sites'))+'">'+marker('city',atlasCityPoints[i],displayName('city',i),'mapCity:'+i,!open||busy)+Object.entries(G.dungeons).filter(([,d])=>d.zone===i).map(([id,d])=>marker(d.requires?'hidden':'dungeon',atlasDungeonPoints[id],displayName('dungeon',id)+' · '+LosI18n.t('ui.fragment.11')+d.entryLv,'infoOpen:dungeon/'+id)).join('')+'</div>';
}
function atlasView(i,count){
 const nodes=G.zones.map((z,k)=>{const [x,y]=atlasPoints[k],open=G.openZone(s,k),done=worldEnemies(k).some(e=>e.boss&&s.bosses.includes(e.id));return '<button type="button" class="atlas-pin'+(i===k?' chosen':'')+(s.zone===k?' here':'')+(!open?' locked':'')+'" data-act="mapPick:'+k+'" style="'+atlasPosition([x,y])+'" aria-pressed="'+(i===k)+'" aria-label="'+esc(displayName('zone',k)+' · '+LosI18n.t('ui.fragment.11')+z.lv+' · '+LosI18n.t(open?'map.ui.unlocked':'map.ui.locked'))+'"><span class="atlas-pin-art">'+regionArt(k,'mini')+'<i>'+ (s.zone===k?'●':!open?'🔒':done?'✓':'')+'</i></span><b>'+esc(LosI18n.language==='ru'?(atlasNames[k]||z.name):LosI18n.t('zone.'+k+'.short'))+'</b><small>'+z.lv+''+LosI18n.t('ui.fragment.81')+'</small><span class="atlas-pin-sites" aria-hidden="true">'+atlasIcon('city')+atlasIcon('dungeon')+(Object.values(G.dungeons).some(d=>d.zone===k&&d.requires)?atlasIcon('hidden'):'')+'</span></button>';}).join('');
 return '<div class="atlas-toolbar"><small><b>'+count+'/'+G.zones.length+'</b> '+uiLabel("открыто")+'</small>'+btn('−','mapZoom:out',false,'atlas-tool')+'<button type="button" class="atlas-scale atlas-tool" data-act="mapFit" aria-label="'+esc(LosI18n.t('map.ui.fit'))+'">'+Math.round(atlasZoom*100)+'%</button>'+btn('+','mapZoom:in',false,'atlas-tool')+btn('К герою','mapCenter',false,'atlas-tool')+btn(atlasList?uiLabel('Карта'):LosI18n.language==='ru'?'Список':'List','mapList',false,'atlas-tool')+'</div><div class="atlas-frame"><div class="atlas-viewport" aria-label="'+esc(LosI18n.t('map.ui.canvas'))+'" tabindex="0"><div class="atlas-canvas'+(atlasZoom>=1.8?' atlas-detail-zoom':'')+'" style="--atlas-zoom:'+atlasZoom+'">'+atlasTerrain()+nodes+atlasSitePoints(i)+'</div></div></div><div class="atlas-legend"><small>'+uiLabel("● Герой · ✓ Босс · 🔒 Закрыто · от 180% — входы")+'</small></div>'+
 (atlasList?'<div class="atlas-list">'+G.zones.map((z,k)=>btn(regionArt(k,'mini')+'<span>'+esc(displayName('zone',k))+'<small> · '+z.lv+''+LosI18n.t('ui.fragment.81')+'</small></span>','mapPick:'+k,false,i===k?'selected':'')).join('')+'</div>':'');
}
function worldMapView(){
 const i=Number.isInteger(mapSelected)&&G.zones[mapSelected]?mapSelected:s.zone,z=G.zones[i],open=G.openZone(s,i),boss=worldEnemies(i).find(e=>e.boss),done=boss&&s.bosses.includes(boss.id),ds=Object.entries(G.dungeons).filter(([,d])=>d.zone===i),count=G.zones.filter((_,k)=>G.openZone(s,k)).length,busy=!!(s.fight||s.run);
 return atlasView(i,count)+'<div class="world-map-summary atlas-region-detail"><div class="world-map-preview">'+worldLayer(R10eAssets.region(i),.45,true)+regionArt(i)+'<div><h3>'+esc(displayName('zone',i))+'</h3><small>'+esc(displayName('city',i))+' · '+LosI18n.t('ui.fragment.11')+z.lv+'</small><small>'+esc(open?(LosI18n.t(done?'map.ui.defeated':s.zone===i?'map.ui.current':'map.ui.open')):worldLock(s,i).join(' · '))+'</small></div></div><div class="map-destinations">'+btn(atlasIcon('hunt')+'<span><b>'+uiLabel("Охота")+'</b><small>'+uiLabel("Монстры региона")+'</small></span>','mapTravel:'+i,!open||busy,'primary atlas-destination')+btn(cityEmblem(i,'city-icon-mini')+'<span><b>'+uiLabel("Город")+'</b><small>'+esc(displayName('city',i))+'</small></span>','mapCity:'+i,!open||busy,'atlas-destination')+'</div><div class="map-dungeons"><small>'+LosI18n.t('ui.fragment.82')+''+ds.filter(([id])=>G.dungeonOpen(s,id)).length+'/'+ds.length+''+LosI18n.t('ui.fragment.83')+'</small>'+ds.map(([id,d])=>'<button type="button" class="map-dungeon-link" data-act="infoOpen:dungeon/'+id+'">'+ '<span class="atlas-dungeon-art">'+dungeonArt(id,'mini')+atlasIcon(d.requires?'hidden':'dungeon')+'</span><span><b>'+esc(displayName('dungeon',id))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+d.entryLv+(d.requires?LosI18n.t('map.ui.hidden'):'')+' · '+esc(G.dungeonOpen(s,id)?LosI18n.t('map.ui.available'):worldDungeonLock(id))+(s.clears[id]?' · ✓':'')+'</small></span><span aria-hidden="true">›</span></button>').join('')+'</div><div class="world-filter">'+btn(worldFavorites().includes(i)?'★ Убрать':'☆ Избранное','favToggle:'+i,!open)+btn(LosI18n.t('map.ui.favorites',{count:worldFavorites().length}),'infoOpen:favzones')+btn(atlasIcon('portal')+' '+uiLabel('Разломы'),'mapRifts',busy||s.lv<G.Rifts.unlock,'atlas-portal-link')+'</div></div>';
}

function worldRegionPicker(city=false){const i=s.zone,z=G.zones[i];return '<div class="world-region world-region-direct"><button type="button" class="world-region-main" data-act="infoOpen:worldmap">'+regionArt(i)+'<span><b>'+esc(city?displayName('city',i):displayName('zone',i))+'</b><small>'+LosI18n.t('ui.fragment.84')+''+(i+1)+'/'+G.zones.length+'</small></span><span class="world-map-label"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 5 6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16m6-14v16"/></svg>'+uiLabel("Карта")+'</span></button></div>';}
// UI.11: read-only preview of the existing Echo.reward chest tables.
function worldChestOdds(heroLevel,e,source=e.boss?'boss':e.dungeonOnly?'dungeon':'normal'){
 const total=e.lv>=8&&Math.abs(heroLevel-e.lv)<=14?G.Echo.loot[source].chest:0;
 const [ancient,enchanted]=G.Echo.chestQuality[source],a=e.lv>=85?ancient/100:0,m=e.lv>=25?enchanted/100:0;
 return {lost:total*(1-a-m),magic:total*m,ancient:total*a};
}
function worldChestLoot(e){
 const odds=worldChestOdds(s.lv,e),eligible=e.lv>=8&&Math.abs(s.lv-e.lv)<=14;
 const names=Object.entries(odds).map(([k,n])=>'<span>'+echoArt(k,'chest')+' '+esc(displayName('chest',k).split(' ')[0])+' '+worldPercent(n)+'</span>').join('');
 return '<div class="world-tame world-chest-loot"><small><b>'+uiLabel("Сундуки · базовый шанс")+'</b></small><div class="world-loot">'+names+'</div><small>'+(eligible?'При текущем уровне героя, без бонусов.':'Недоступно: враг с 8 ур., разница уровней не более 14.')+'</small>'+(!e.boss&&!e.dungeonOnly&&eligible?'<small>'+LosI18n.t('ui.fragment.85')+''+Object.entries(worldChestOdds(s.lv,e,'elite')).map(([k,n])=>esc(displayName('chest',k).split(' ')[0])+' '+worldPercent(n)).join(' · ')+'</small>':'')+'</div>';
}
// Quality selection is per profile/species, transient; the action also carries the explicit grade.
const tameSelections=new WeakMap();
function cardQualityBadge(rank){return '<span class="card-quality-badge" data-card-quality="'+rank+'" aria-hidden="true">'+['I','II','III','IV'][rank]+'</span>';}
function qualityCardArt(species,rank,kind='tile'){return '<span class="quality-card" data-card-quality="'+rank+'">'+petCardArt(species,kind)+cardQualityBadge(rank)+'</span>';}
function tameChoice(species){
 const counts=G.Echo.cardCounts(s,species),rank=tameSelections.get(s)?.[species];
 return Number.isInteger(rank)&&counts[rank]>0?rank:counts.findIndex(n=>n>0);
}
function chooseTameCard(id,rank){
 const e=G.enemies.find(x=>x.id===id&&!x.dungeonOnly);
 if(s.fight||s.run||!e?.pet||!Number.isInteger(rank)||!G.Echo.cardCounts(s,e.pet)[rank])return false;
 let picks=tameSelections.get(s);if(!picks)tameSelections.set(s,picks=Object.create(null));picks[e.pet]=rank;return true;
}
function tameCardPicker(e,busy){
 const counts=G.Echo.cardCounts(s,e.pet),rank=tameChoice(e.pet);
 if(rank<0)return '<small>'+uiLabel("Нет пустых карт этого существа.")+'</small>';
 const possible=rank===0&&e.lv>=8&&Math.abs(s.lv-e.lv)<=14?LosI18n.t('cards.ui.giftedChance'):'';
 return '<div class="tame-quality-picker" role="group" aria-label="'+esc(LosI18n.t('cards.ui.spentQuality'))+'">'+counts.map((n,q)=>n?'<button type="button" class="tame-quality-option'+(rank===q?' selected':'')+'" data-card-quality="'+q+'" data-act="tameQuality:'+e.id+':'+q+'" aria-pressed="'+(q===rank)+'" '+(busy?'disabled':'')+'>'+cardQualityBadge(q)+'<span>'+battleText('card.'+q)+'<small>×'+n+'</small></span></button>':'').join('')+'</div><small>'+uiLabel("Будет израсходована:")+' <b>'+battleText('card.'+rank)+'</b>'+LosI18n.t('ui.fragment.86')+''+uiLabel(G.Echo.quality[rank])+possible+'.</small>';
}
function worldEnemyDetail(e){const tr=(ru,en)=>LosI18n.language==='ru'?ru:en,pet=e.pet?G.pets[e.pet]:null,card=G.bossCards[e.id],limit=Object.keys(s.pets).length>=G.PET_LIMIT,busy=!!s.fight||!!s.run||!!s.pendingLoot||!!s.echo.reserve||s.hp<=0,canTame=pet&&!busy&&!limit&&!!s.cards[e.pet],cardRank=pet?tameChoice(e.pet):-1,starter=e.id==='wolf'&&s.starterWolfPending===true&&!limit,showTame=pet&&(!starter||cardRank>=0);let detail='<div class="world-target" data-target="'+(e.boss?'boss':pet?'tame':'normal')+'"><div class="world-target-head"><h3>'+esc(displayEnemy(e))+'</h3><small>'+esc(e.boss?battleText('boss'):starter?tr('Первый спутник','First companion'):pet?tr('Можно приручить','Can be tamed'):tr('Обычный','Normal'))+'</small></div><div class="world-stat-grid"><span>HP <b>'+e.hp+'</b></span><span>'+uiLabel("АТК")+' <b>'+e.atk+'</b></span><span>'+uiLabel("Ур.")+' <b>'+e.lv+'</b></span></div><small>'+LosI18n.t('ui.fragment.87')+''+infoNum(G.hitChance(s,e))+'%</small><div class="ui21-world-rewards" aria-label="'+esc(tr('Базовые награды','Base rewards'))+'"><span><b>'+e.xp+'</b><small>EXP</small></span><span><b>'+e.jp+'</b><small>JP</small></span><span><b>'+e.gold+'</b><small>'+uiLabel("Золото")+'</small></span></div><details class="era-fold" data-ui-detail="loot-'+e.id+'"><summary>'+uiLabel("Добыча и шансы")+'</summary><div class="world-loot" aria-label="'+esc(tr('Базовые шансы добычи','Base drop chances'))+'"><span>'+resourceArt('cubes','mini')+' '+(e.boss?'100%':'22%')+'</span><span>'+resourceArt('skillCubes','mini')+' 10%</span><span>'+resourceArt('potions','mini')+' '+worldPercent(G.CITY_POTION_DROP)+'</span><span>'+LosI18n.t('ui.fragment.88')+''+(e.boss?'100%':'10%')+'</span></div>'+worldChestLoot(e)+'</details>';if(starter)detail+='<p class="starter-wolf-hint">'+esc(tr('Победи волка в обычном бою, и он станет твоим спутником. Карта не нужна.','Win a normal battle against the wolf to recruit it. No card needed.'))+'</p>';if(showTame)detail+='<div class="world-tame"><small>'+petCardArt(e.pet,'mini')+' '+tr('Карта: ','Card: ')+worldPercent(pet.drop??.22)+tr(' · в сумке ',' · in bag ')+s.cards[e.pet]+'</small><small>'+LosI18n.t('ui.fragment.89')+''+worldPercent(G.tamingChance(s,e.pet))+(limit?tr(' · места нет',' · no space'):'')+'</small>'+tameCardPicker(e,busy||limit)+'</div>';if(card)detail+='<div class="world-tame"><small>'+LosI18n.t('ui.fragment.90')+''+worldPercent(card.chance)+' · '+(s.bossCards.includes(e.id)?tr('в коллекции','in collection'):tr('не найдена','not found'))+'</small></div>';detail+='<div class="world-target-actions">'+btn('Сразиться','fight:'+e.id,busy,'primary')+(showTame?btn('Приручить','tame:'+e.id+':'+cardRank,!canTame||cardRank<0):'')+(showTame&&s.mirror?btn('Зеркало · '+s.mirror,'tameMirror:'+e.id+':'+cardRank,!canTame||cardRank<0):'')+'</div>'+(!e.boss&&!e.dungeonOnly?offlineHuntControl(e.id):'')+'</div>';return detail;}
let guildRegion=0;
document.addEventListener('change',event=>{
 if(event.target.id!=='guild-region'||infoStack.at(-1)!=='guild')return;
 const region=Number(event.target.value);
 if(!Number.isInteger(region)||!G.zones[region])return;
 guildRegion=region;
 render();
});

function guildContractText(q){
 if(LosI18n.language==='ru')return {name:q.name,description:q.target};
 const kind=q.type||(q.pet?'pet':q.supply?'supply':q.dungeon?'dungeon':'hunt');
 const name=kind==='dungeon'?displayName('dungeon',q.dungeon):LosI18n.t('guild.name.'+kind,q.pet?{name:displayName('pet',q.pet)}:{});
 const description=LosI18n.t('guild.target.'+kind,{count:q.goal,material:q.supply?displayMaterial(q.supply):''});
 return {name,description};
}
function guildView(city=null){
 const region=city??guildRegion,busy=!G.City.idle(s)||cityPending;
 const options=G.zones.map((zone,i)=>'<option value="'+i+'"'+(i===guildRegion?' selected':'')+'>'+esc(displayName('zone',i))+(G.openZone(s,i)?'':' · '+LosI18n.t('ui.fragment.11')+zone.lv)+'</option>').join('');
 const rows=Object.entries(G.guildContracts).filter(([,q])=>q.zone===region).map(([id,q])=>{
  const status=G.guildStatus(s,id),d=q.dungeon?G.dungeons[q.dungeon]:null;
  const action=status.claimed?btn('Принять снова','guildAccept:'+id,busy||!status.available):
   status.ready?btn(q.pet&&!status.legacy?LosI18n.t('map.ui.turnInCards',{count:q.goal}):q.supply?'Передать припасы':'Забрать награду','guildClaim:'+id,busy):
   status.accepted?'<b class="guild-status">'+uiLabel("В работе")+'</b>':
   btn('Принять','guildAccept:'+id,busy||!status.available);
  const {name,description}=guildContractText(q);
  const target=status.legacy?LosI18n.t('map.ui.legacy'):description;
  const progress=status.accepted?'<div class="guild-progress"><progress value="'+status.progress+'" max="'+q.goal+'" aria-label="'+esc(name)+'"></progress><small>'+status.progress+' / '+q.goal+'</small></div>':'';
  const unlock=!status.available&&!status.accepted&&d&&G.openZone(s,q.zone)?'<small>'+LosI18n.t('ui.fragment.11')+''+d.entryLv+(d.requires?esc(LosI18n.t('map.ui.prevDungeon',{name:displayName('dungeon',d.requires)})):'')+'</small>':'';
  return '<article class="guild-card" data-contract="'+id+'"><h3><span class="city-contract-rank">'+cityEmblem(14+['D','C','B','A','S','SS'].indexOf(q.rank||'C'),'city-icon-mini')+esc(q.rank||'C')+'</span> '+esc(name)+'</h3><p>'+esc(target)+'</p>'+unlock+progress+'<div class="row"><small>'+status.gold+''+LosI18n.t('ui.fragment.61')+'</small>'+action+'</div></article>';
 }).join('');
 const locked=G.openZone(s,region)?'':'<small class="guild-locked">'+uiLabel("Задания откроются вместе с регионом.")+'</small>';
 return '<div class="guild-board">'+(city===null?'<select id="guild-region" aria-label="'+esc(LosI18n.t('map.ui.contractRegion'))+'">'+options+'</select>':'<small>'+uiLabel("Выбери контракт. Награду можно забрать здесь после выполнения.")+'</small>')+locked+rows+'</div>';
}

function buyerOrdersView(){
 const rows=Object.keys(G.buyerOrderSpecs).map(key=>{
  const order=G.buyerOrder(s,key),name=displayGoods(key);
  const action=order.sold?'<span class="buyer-sold">'+uiLabel("Продано")+'</span>':
   '<button type="button" class="buyer-price" data-act="buyerSell:'+key+':'+order.cycle+'" aria-label="'+esc(LosI18n.t('trade.ui.fulfill',{name,qty:order.qty,gold:order.gold}))+'" '+(order.can?'':'disabled')+'>'+order.gold+resourceArt('gold','mini')+'</button>';
  return '<article class="buyer-row">'+resourceArt(key,'mini')+'<div class="buyer-label"><b>'+esc(name)+'</b><small>'+esc(LosI18n.t('trade.ui.orderAmount',{buyer:tradeTraderName(order.buyer),qty:order.qty,owned:order.owned}))+'</small></div>'+action+'</article>';
 }).join('');
 return '<section class="panel economy-panel buyer-orders"><h2>'+uiLabel("Заказы покупателей")+'</h2><small>'+uiLabel("Оплата сразу · 1 продажа на заказ за цикл")+'</small><div class="buyer-list">'+rows+'</div></section>';
}

function huntBanner(){
 const zone=G.zones[s.zone],path=R10eAssets.region(s.zone);
 return '<div class="hunt-banner" style="--hunt-region:url('+path+');--hunt-accent:'+REGION_COLORS[s.zone]+'">'+worldLayer(path,.42)+'<button class="era-map world-region-main" data-act="infoOpen:worldmap"><b>'+esc(displayName('zone',s.zone))+'</b><small>'+esc(s.zone<3?LosI18n.t('zone.'+s.zone+'.desc'):LosI18n.t('map.ui.huntDesc',{city:displayName('city',s.zone)}))+'</small><span class="world-map-label">'+LosI18n.t('ui.fragment.91')+''+(s.zone+1)+'/'+G.zones.length+'</span></button>'+btn('Карта','infoOpen:worldmap',false,'hunt-guild')+'</div>';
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