
const riftText=(key,values)=>LosI18n.t('rift.ui.'+key,values);
const riftForgeModes=['reroll','rarity','up','down'];
const riftExclusiveArt={riftSeal:'r4-8',riftHeart:'r4-4',riftHourglass:'r5-8'};
let riftSelection=null,riftFilter='all',riftSort='tier',riftPage=0,riftForge=null;
function riftArt(x){
  return '<span class="rift-icon" aria-hidden="true">'+echoArt(['r0-5','r1-5','r2-5','r3-5','r4-5','r5-5'][x.rarity],'relic',x.rarity)+
    '<img class="rift-frame" src="assets/collection-frames/item-'+(x.rarity+1)+'.webp" alt=""></span>';
}
function riftModifiers(x){
  const mods=rift.modifiers(x);
  return mods.length?'<ul class="rift-mods">'+mods.map(m=>'<li><b>'+esc(riftText('mod.'+m.id))+'</b><small>'+esc(riftText('modGroup.'+m.group,{value:m.value}))+'</small></li>').join('')+'</ul>':'<small>'+uiLabel("Без модификаторов.")+'</small>';
}
function riftStock(stored=false,trade=false){
  const order=riftSort==='rarity'?(a,b)=>b.rarity-a.rarity||b.tier-a.tier:(a,b)=>b.tier-a.tier||b.rarity-a.rarity;
  const rows=s.rifts.stones.filter(x=>x.stored===stored&&(riftFilter==='all'||x.rarity===Number(riftFilter))).sort((a,b)=>order(a,b)||a.id-b.id);
  const pages=Math.max(1,Math.ceil(rows.length/6));
  riftPage=Math.max(0,Math.min(pages-1,riftPage));
  const visible=rows.slice(riftPage*6,riftPage*6+6);
  const x=visible.find(y=>y.id===riftSelection)||visible[0];
  const title=riftText(stored?'storage':'stock');
  return '<section class="panel rift-panel"><div class="row"><h2>'+title+'</h2><small>'+s.rifts.stones.filter(x=>x.stored===stored).length+'/'+rift.capacity+'</small></div>'+
    '<div class="rift-filters"><label>'+uiLabel("Редкость")+'<select data-rift="filter"><option value="all">'+uiLabel("Все")+'</option>'+G.rarityNames.map((n,i)=>'<option value="'+i+'"'+(String(i)===riftFilter?' selected':'')+'>'+esc(displayName('rarity',i))+'</option>').join('')+
    '</select></label><label>'+uiLabel("Сортировка")+'<select data-rift="sort"><option value="tier"'+(riftSort==='tier'?' selected':'')+'>'+uiLabel("По ступени")+'</option><option value="rarity"'+(riftSort==='rarity'?' selected':'')+'>'+uiLabel("По редкости")+'</option></select></label></div>'+
    (visible.length?'<div class="rift-grid">'+visible.map(y=>btn(riftArt(y)+'<span><b>'+esc(displayName('rift',y.theme))+'</b><small style="color:'+G.rarityColors[y.rarity]+'">'+displayName('rarity',y.rarity)+' · '+(y.tier+1)+'</small></span>',
      'riftPick:'+y.id,false,'rift-stone'+(y===x?' selected':''))).join('')+'</div>':'<p class="muted">'+(riftText(stored?'empty':'sources'))+'</p>')+
    (pages>1?'<div class="rift-pager">'+btn('Назад','riftPage:prev',!riftPage)+'<small>'+(riftPage+1)+' / '+pages+'</small>'+btn('Далее','riftPage:next',riftPage===pages-1)+'</div>':'')+
    (x?riftDetail(x,trade):'')+'</section>';
}
function riftEntryMessage(reason){
  const level=reason.match(/^Разломы открываются на (\d+) уровне$/u);
  if(level)return riftText('requiresLevel',{level:level[1]});
  const tier=reason.match(/^Нужен уровень (\d+) и предыдущая ступень освоения$/u);
  if(tier)return riftText('requiresPrevious',{level:tier[1]});
  const key=({'Камень должен лежать в сумке':'mustCarry','Сначала завершите текущую вылазку':'finishRun','Сначала заберите добычу из резерва':'claimLoot','Восстановите здоровье в лагере':'healCamp'})[reason];
  return key?riftText(key):reason;
}
function riftDetail(x,trade){
  const state=s.rifts,theme=rift.themes[x.theme],reason=rift.entryReason(s,x),pending=state.queue.includes(x.id),busy=!!(s.run||s.fight);
  const eligible=riftForgeModes.filter(k=>rift.quote(s,x.id,k));
  const q=eligible.includes(riftForge)?rift.quote(s,x.id,riftForge):null;
  const moves=x.stored?btn('Забрать','riftMove:'+x.id+':bag',busy||state.stones.filter(y=>!y.stored).length>=rift.capacity):
    btn('На склад','riftMove:'+x.id+':store',busy||state.stones.filter(y=>y.stored).length>=rift.capacity)+btn(riftText('sell',{gold:rift.salePrice(x)}),'riftSell:'+x.id,busy);
  const exclusive=displayName('echo',x.tier>=6?'riftHourglass':theme.phase==='barrier'?'riftSeal':'riftHeart');
  return '<article class="rift-detail"><div class="row ui21-rift-detail-title">'+riftArt(x)+'<div><h3>'+esc(displayName('rift',x.theme))+'</h3><small>'+LosI18n.t('ui.fragment.46')+''+(x.tier+1)+riftText('tierDetail',{level:rift.recommended(x),bonus:rift.bonus(x)})+'</small></div></div>'+
    (x.tier>=4&&x.rarity>=2?'<small>'+LosI18n.t('ui.fragment.117')+''+exclusive+(x.tier===7&&x.rarity>=4?' · '+displayGearName('rift_watch_belt'):'')+'</small>':'')+
    (x.tier>=5||x.rarity>=3?'<small class="danger">'+uiLabel("Высокая сложность. Проверь экипировку и запас зелий.")+'</small>':'')+
    '<details data-ui-detail="rift-mods-'+x.id+'"><summary>'+LosI18n.t('ui.fragment.118')+''+rift.modifiers(x).length+')</summary>'+riftModifiers(x)+'</details>'+
    (x.stored?'':'<div class="rift-actions">'+ (trade?btn(riftText('toRifts'),'riftOpen'):btn(riftText('enter'),'riftEnter:'+x.id,!!reason,'primary')+
      btn(riftText(pending?'unqueue':'queue'),'riftQueue:'+x.id,!!reason||(!pending&&state.queue.length>=3)))+'</div>'+
      (!trade&&reason?'<small>'+esc(riftEntryMessage(reason))+'</small>':'')+
      (eligible.length?'<details data-ui-detail="rift-forge-'+x.id+'"'+(q?' open':'')+'><summary>'+uiLabel("Перековка")+'</summary><div class="rift-actions">'+eligible.map(k=>btn(riftText(k),'riftQuote:'+x.id+':'+k,false,k===riftForge?'selected':'')).join('')+'</div>'+
        (q?'<div class="rift-preview"><b>'+LosI18n.t('ui.fragment.46')+''+(q.out.tier+1)+' · '+displayName('rarity',q.out.rarity) +riftText('lootBonus',{bonus:rift.bonus(q.out)})+'</b><p>'+esc(riftText('price',{gold:q.gold,material:displayMaterial(q.material),count:q.count}))+'</p>'+riftModifiers(q.out)+btn(riftText('confirm'),'riftForge:'+x.id+':'+riftForge,!q.can,'primary')+'</div>':'')+'</details>':''))+
    '<div class="rift-actions">'+moves+'</div></article>';
}
function riftMode(){
  const state=s.rifts;
  return '<div class="rift-actions">'+btn(riftText(state.auto?'autoOn':'autoOff'),'riftMode:auto',false,state.auto?'selected':'')+
    btn(riftText(state.offline?'offlineOn':'offlineOff'),'riftMode:offline',!state.auto,state.offline?'selected':'')+'</div>';
}
function riftPageView(){
  const state=s.rifts,unlocked=rift.unlockedTier(s);
  return riftResult()+'<section class="panel rift-panel"><header class="ui21-rift-cover"><span aria-hidden="true" class="world-layer" data-src="assets/battle-scene/backgrounds/dungeon/crypt.webp" data-align="0.5"></span><h2>'+uiLabel("Разломы Вечности")+'</h2><small>'+uiLabel("Испытания · хранители · камни разломов")+'</small></header>'+
    (unlocked<0?'<p>'+LosI18n.t('ui.fragment.119')+''+rift.unlock+''+LosI18n.t('ui.fragment.120')+'</p>':
      '<div class="ui21-world-summary ui21-rift-summary" aria-label="'+esc(riftText('progress'))+'"><span><b>'+(unlocked+1)+'/'+rift.levels.length+'</b><small>'+uiLabel("Доступная ступень")+'</small></span><span><b>'+state.queue.length+'/3</b><small>'+uiLabel("Очередь")+'</small></span><span><b>'+state.wins+'</b><small>'+uiLabel("Побед")+'</small></span></div>'+riftMode()+
      '<details data-ui-detail="rift-progress"><summary>'+uiLabel("Освоение")+'</summary><p>' +riftText('record',{wins:state.wins,losses:state.losses,tier:state.highest+1})+'</p>'+
      (Object.entries(state.best).map(([k,n])=>'<small>'+LosI18n.t('ui.fragment.46')+''+(+k+1)+' · '+Math.ceil(n)+''+LosI18n.t('ui.fragment.7')+'</small>').join(' · ')||'<small>'+uiLabel("Первое прохождение ступени даёт древний куб и камень следующей ступени.")+'</small>')+
      '</details><details data-ui-detail="rift-help"><summary>'+uiLabel("Как работают разломы")+'</summary><p>'+uiLabel("Камень расходуется при входе. Основные награды выдаются после победы над хранителем. Опасные свойства повышают бонус добычи. Перековка использует золото и кубы.")+'</p><p>'+uiLabel("Автобой использует выбранные навыки и зелья. Офлайн — до 2 ч: текущий разлом и очередь до 3 камней.")+'</p></details>')+'</section>'+(unlocked>=0?riftStock():'');
}
function riftStrip(){
  const run=s.run,x=run.stone,room=rift.current(s),rows=rift.rooms(run),f=s.fight;
  return '<section class="rift-strip"><div class="row"><strong>'+esc(displayName('rift',x.theme))+'</strong><small>'+(run.room+1)+'/'+rows.length+'</small></div>'+
    '<progress aria-label="'+esc(riftText('roomsDone'))+'" value="'+run.room+'" max="'+rows.length+'"></progress><small>'+riftText('room.'+room.kind)+
    (f?.riftPhase?' · '+riftText('phase.'+rift.themes[x.theme].phase)+' '+(f.riftPhase+1)+(f.riftShield?riftText('shield',{hp:Math.ceil(f.riftShield)}):''):'')+
    '</small><details data-ui-detail="rift-run-mods-'+x.id+'"><summary>'+LosI18n.t('ui.fragment.121')+''+rift.modifiers(x).length+')</summary>'+riftModifiers(x)+'</details></section>';
}
function riftRunView(){
  const room=rift.current(s),e=G.enemies.find(a=>a.id===room.enemy),event=['altar','trial','cache'].includes(room.kind);
  return '<section class="panel rift-panel" data-rift-run>'+riftStrip()+'<div class="row">'+
    (room.kind==='cache'?echoArt('lost','chest'):room.kind==='boss'&&!Object.values(G.petMeta).some(m=>m.source===e.id)?bossCollectionArt(e.id,'tile'):enemyArt(e,'tile'))+
    '<div><h2>'+esc(event?riftText('room.'+room.kind):displayEnemy(e))+'</h2><small>'+esc(event?riftText(room.kind):riftText('room.'+room.kind))+'</small></div></div>'+
    '<div class="rift-actions">'+(event?btn(room.kind==='cache'?'Открыть':riftText('accept'),'riftChoice:yes',false,'primary')+btn('Пропустить','riftChoice:no'):
      btn(room.kind==='boss'?riftText('guardian'):'Продолжить','riftNext',false,'primary'))+'</div>'+riftMode()+
    btn(riftText('exit'),'riftQuit',false,'full')+'</section>';
}
function riftResult(){
  const a=s.rifts.last;
  if(!a)return '';
  const loot=a.loot,values={gold:'Золото',xp:'Опыт',jp:'JP',...G.materials};
  const lootLines=Object.entries(loot).filter(([k,n])=>typeof n==='number'&&n&&Object.hasOwn(values,k)).map(([k,n])=>'<li>'+resourceArt(k,'mini')+' '+esc(Object.hasOwn(G.materials,k)?displayMaterial(k):uiLabel(values[k]))+' ×'+n+'</li>');
  const items=[];if(loot.auraChest===1)items.push({type:'auraChest',id:'elemental',count:1,status:'kept'});if(G.Echo.catalog[loot.echo])items.push({type:'echoItem',id:loot.echo,count:1,status:['sold','dismantled'].includes(loot.echoStatus)?loot.echoStatus:s.echo.reserve?.model===loot.echo?'pending':'kept'});if(Object.hasOwn(G.Companions.models,loot.companion))items.push({type:'companion',id:loot.companion,count:1,status:'kept'});if(G.gear[loot.gear])items.push({type:'gear',id:loot.gear,count:1,status:['kept','pending','sold','full'].includes(loot.gearStatus)?loot.gearStatus:'kept',rarity:Number.isInteger(loot.gearRarity)&&loot.gearRarity>=0&&loot.gearRarity<6?loot.gearRarity:undefined});if(G.pets[loot.pet])items.push({type:'card',id:loot.pet,count:1,status:'kept'});if(G.bossCards[loot.boss])items.push({type:'boss',id:loot.boss,count:1,status:'kept'});const names=[];for(const [id,fallback] of [[loot.stone,riftText('newStone')],[loot.stage,riftText('nextStone')]])if(id){const x=rift.stone(s,id);if(x)items.push({type:'riftStone',id:x.theme+'~'+x.tier+'~'+x.rarity,count:1,status:'kept'});else names.push(fallback);}
  return '<section class="panel rift-panel rift-result" role="status"><div class="row"><h2>'+esc(a.status==='Отступление'?LosI18n.t('loot.ui.retreat'):a.status==='Победа'?LosI18n.t('loot.ui.win'):LosI18n.message(a.status))+'</h2>'+btn('Закрыть','riftDismiss')+'</div><small>'+esc(displayName('rift',a.theme))+riftText('wins',{wins:a.kills})+Math.ceil(a.elapsed)+''+LosI18n.t('ui.fragment.7')+'</small>'+
    (lootLines.length||names.length?'<ul class="rift-rewards">'+lootLines.join('')+names.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'')+(items.length?'<div class="loot-items">'+items.map(lootItem).join('')+'</div>':'')+'</section>';
}
function riftAtomic(change){
  if(!storeOk)return false;
  const before=JSON.stringify(s);
  if(!change())return false;
  if(save())return true;
  s=G.load(before);
  message='Сохранение разлома недоступно. Обнови страницу.';
  return false;
}
function riftAction(k,v,rest){
  if(!k.startsWith('rift'))return false;
  const state=s.rifts,id=Number(rest[0]),riftTab=tab==='hunt'&&worldPage==='rifts';
  const action={
    riftEnter:()=>riftTab&&rift.enter(s,id),
    riftQueue:()=>riftTab&&rift.toggleQueue(s,id),
    riftMove:()=>['bag','store'].includes(rest[1])&&rift.move(s,id,rest[1]==='store'),
    riftSell:()=>{const x=rift.stone(s,id);return x&&confirm(LosI18n.t('confirm.sellRift',{gold:rift.salePrice(x)}))&&rift.sell(s,id);},
    riftForge:()=>rift.forge(s,id,rest[1]),
    riftMode:()=>{
      if(v==='auto'){state.auto=!state.auto;if(!state.auto)state.offline=false;return true;}
      if(v==='offline'&&state.auto){state.offline=!state.offline;return true;}
      return false;
    },
    riftNext:()=>rift.begin(s),
    riftChoice:()=>rift.choose(s,v==='yes'),
    riftQuit:()=>rift.active(s)&&confirm(LosI18n.t('confirm.leaveRift'))&&G.retreat(s),
    riftDismiss:()=>{state.last=null;return true;}
  };
  if(k==='riftOpen'){tab='hunt';worldPage='rifts';riftPage=0;}
  else if(k==='riftPick'){riftSelection=id;riftForge=null;}
  else if(k==='riftPage'){riftPage+=v==='next'?1:-1;riftSelection=null;riftForge=null;}
  else if(k==='riftFilter'){riftFilter=v;riftSelection=null;riftPage=0;riftForge=null;}
  else if(k==='riftSort'){riftSort=v;riftSelection=null;riftPage=0;riftForge=null;}
  else if(k==='riftQuote'){riftSelection=id;riftForge=rest[1];}
  else if(Object.hasOwn(action,k)&&riftAtomic(action[k])){
    if(k==='riftEnter'||k==='riftQuit')window.scrollTo(0,0);
    if(k==='riftForge')riftForge=null;
  }
  render();
  return true;
}

function runView(){if(rift.active(s))return riftRunView();const d=G.dungeons[s.run.id],room=s.run.room,e=G.enemies.find(a=>a.id===d.rooms[room]),p=G.Roots.roomStats(s,e);return '<div class="panel mastery-dungeon"><div class="dungeon-run-title world-illustration">'+worldLayer(R10eAssets.dungeon(s.run.id),.45,true)+dungeonArt(s.run.id,'portrait')+'<div><h2>'+esc(displayName('dungeon',s.run.id))+'</h2><small>'+LosI18n.t('ui.fragment.48')+''+room+' / '+d.rooms.length+''+LosI18n.t('ui.fragment.122')+'</small></div><b class="dungeon-progress-number">'+Math.round(room/d.rooms.length*100)+'%</b></div>'+bar(room,d.rooms.length,'xp')+rootsRunLabel()+'<div class="dungeon-run-track">'+d.rooms.map((id,i)=>{const a=G.enemies.find(x=>x.id===id),state=i<room?LosI18n.t('rift.ui.dungeonCleared'):i===room?LosI18n.t('rift.ui.dungeonCurrent'):LosI18n.t('rift.ui.dungeonUpcoming');return '<button type="button" data-act="infoOpen:monster/'+id+'" aria-label="'+esc(LosI18n.t('rift.ui.dungeonRoom',{number:i+1,enemy:displayEnemy(a),state}))+'" class="dungeon-run-node '+(i<room?'done':i===room?'current':'waiting')+(a.boss?' run-boss':'')+'"><span class="room-index">'+(i+1)+'</span>'+enemyArt(a,'portrait')+'<small>'+esc(displayEnemy(a))+'</small><span class="room-state">'+(a.boss?LosI18n.t('rift.ui.dungeonBoss'):'')+state+'</span></button>';}).join('')+'</div><div class="dungeon-next-line"><div><small>'+(e.boss?LosI18n.t('rift.ui.dungeonFinal'):LosI18n.t('rift.ui.dungeonNext'))+'</small><b class="'+(e.boss?'world-gold':'')+'">'+esc(displayEnemy(e))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+e.lv+' · HP '+infoNum(p.hp)+LosI18n.t('rift.ui.dungeonAtk')+infoNum(p.atk)+'</small></div>'+btn('В бой ›','nextRoom',s.hp<=0||!!s.pendingLoot&&!G.Roots.active(s),'primary dungeon-fight')+'</div><div class="dungeon-run-actions">'+btn(resourceArt('potions','mini')+LosI18n.t('rift.ui.potionCount',{count:s.potions}),'potion',!s.potions||s.hp>=G.maxHp(s))+btn('Покинуть','leaveDungeon',false,'dungeon-exit')+'</div><small class="dungeon-run-note">'+uiLabel("Между комнатами нет пассивного лечения. Можно использовать зелье и подготовить экипировку.")+'</small></div>';}
let rewardExpanded=false,historyExpanded=false,historyPage=0;
function lootItem(x){let label='',pic='';switch(x.type){case 'resource':label=displayMaterial(x.id);pic=resourceArt(x.id);break;case 'card':label=LosI18n.t('cards.ui.riftCard',{name:displayName('pet',x.id),quality:battleText('card.0')});pic=qualityCardArt(x.id,0);break;case 'skill':label=LosI18n.t('loot.ui.skill',{name:displaySkillName(s,x.id)});pic=skillArt(x.id);break;case 'boss':label=displayName('bossCard',x.id);pic=enemyArt(G.enemies.find(e=>e.id===x.id));break;case 'pet':label=LosI18n.t('loot.ui.pet',{name:displayName('pet',x.id)});pic=petArt(G.pets[x.id],'tile',x.id,1);break;case 'companion':label=displayCompanionGearName(x.id)+LosI18n.t('loot.ui.companion');pic=compIcon(x.id);break;case 'gear':label=displayGearName(x.id)+(Number.isInteger(x.rarity)?' · '+displayName('rarity',x.rarity):'');pic=gearArt(x.id,x.rarity);break;case 'key':label=LosI18n.t('loot.ui.key');pic=resourceArt('hiddenKey');break;case 'auraChest':label=displayName('auraChest','elemental');pic=echoArt('magic','chest');break;case 'chest':label=Object.hasOwn(G.Echo.chest,x.id)?displayName('chest',x.id):x.id;pic=echoArt(x.id,'chest');break;case 'echoItem':{const m=G.Echo.catalog[x.id];label=displayName('echo',m.id)+' · '+displayName('rarity',m.tier);pic=echoArt(x.id,m.slot,m.tier);break;}case 'echoCard':{const [id,q]=x.id.split('~');label=LosI18n.t('cards.ui.riftCard',{name:displayName('pet',id),quality:battleText('card.'+Number(q))});pic=qualityCardArt(id,+q);break;}case 'echoEssence':label=LosI18n.t('loot.ui.spark');pic=resourceArt('crystal');break;case 'riftStone':{const [theme,tier,rarity]=x.id.split('~');label=LosI18n.t('loot.ui.stone',{name:displayName('rift',theme),rarity:displayName('rarity',Number(rarity)),tier:Number(tier)+1});pic=riftArt({rarity:+rarity});break;}}const status=({sold:x.type==='echoItem'?LosI18n.t('loot.ui.duplicate'):LosI18n.t('loot.ui.filtered'),dismantled:LosI18n.t('loot.ui.dismantled'),full:LosI18n.t('loot.ui.full'),returned:LosI18n.t('loot.ui.returned'),pending:LosI18n.t('loot.ui.reserved')})[x.status];return `<div class="loot-item${G.isValuableReward(x)?' valuable-loot':''}${x.type==='gear'&&Number.isInteger(x.rarity)?' loot-rarity':''}" ${x.type==='gear'&&Number.isInteger(x.rarity)?'style="border-color:'+G.rarityColors[x.rarity]+';color:'+G.rarityColors[x.rarity]+'"':''}>${pic}<span>${esc(label)}${x.count>1?' ×'+x.count:''}${x.roots?'<small class="roots-loot-label">'+esc(rootsText('targetReward'))+'</small>':''}${status?'<small>'+status+'</small>':''}</span></div>`;}
function lootTotals(v){return `<div class="loot-totals">${[['xp','EXP',art('star','#80bd8d','mini')],['jp','JP',art('scroll','#83b9e8','mini')],['gold','Золото',resourceArt('gold','mini')],['crystals','Кристаллы',resourceArt('crystal','mini')],['souls','Энергия душ',resourceArt('souls','mini')],['levels','Уровни',art('star','#e2c17c','mini')]].filter(([k])=>v[k]>0||['xp','jp','gold'].includes(k)).map(([k,n,pic])=>`<div>${pic}<b>+${LosI18n.formatNumber(v[k])}</b><small>${uiLabel(n)}</small></div>`).join('')}</div>`;}
function detailedEchoRows(items){return (items||[]).filter(x=>['chest','auraChest','echoItem','echoCard','echoEssence','riftStone'].includes(x.type));}
function echoSummaryRows(echo,items){const types={chest:'chest',relic:'echoItem',card:'echoCard',essence:'echoEssence'};return Object.entries(echo||{}).filter(([k,n])=>n>0&&Object.hasOwn(echoRewards,k)&&(!types[k]||(items||[]).filter(x=>x.type===types[k]).reduce((a,x)=>a+x.count,0)!==n));}
function echoVictoryNotice(l){const rows=echoSummaryRows(l.echo,l.items);if(!rows.length)return '';return '<div class="echo-detail echo-victory-notice"><b>'+uiLabel("Добыча эпохи · последний бой")+'</b>'+rows.map(([k,n])=>infoRow(echoRewards[k],n)).join('')+'<small>'+uiLabel("Реликвии и сундуки автоматически поступают во вкладку «Вещи → Эхо древних».")+'</small></div>';}
function rewardEnemyTitle(h,e){if(h.rift)return displayName('rift',h.rift.theme)+' · '+(LosI18n.language==='ru'?'ступень ':'tier ')+(h.rift.tier+1);const dom=h.dom&&G.Dominion.describe(h.dom.m,h.dom.i,h.dom.t);return dom?displayBattleEnemy(e,dom)+' · '+h.dom.t:displayEnemy(e);}
function starterGuardGoal(){
 if(s.bosses.includes('guard'))return '';
 const guard=G.enemies.find(e=>e.id==='guard');
 return '<p class="starter-field-goal">'+esc(battleText('starter.guardGoal',{name:displayEnemy(guard),level:guard.lv}))+'</p>';
}
function rewardVisible(l){
 return !!l&&(!!l.dom||s.rewardMeta.notify!=='off'&&(s.rewardMeta.notify!=='rare'||l.mode==='auto'||l.items.some(G.isValuableReward)||Object.values(l.echo||{}).some(Boolean)));
}
function rewardView(){const r=G.rewardReport(s);if(!rewardVisible(r?.last))return '';const l=r.last,a=r.session,starter=l.starterWolf?'<p class="starter-wolf-hint">'+esc(l.starterWolf==='active'?(LosI18n.language==='ru'?'Волк теперь сражается рядом с тобой: его укус вызывает кровотечение. Других питомцев можно приручить с помощью карт.':'The wolf fights alongside you. Its bite makes enemies bleed. Use cards to tame other pets.'):(LosI18n.language==='ru'?'Волк в резерве. Выбери его в «Питомцах», если хочешь призвать.':'The wolf is in reserve. Choose it in Pets if you want to summon it.'))+'</p>'+starterGuardGoal():'';const enemy=G.enemies.find(e=>e.id===l.enemy);if(l.mode==='auto'&&a){return `<section class="panel loot-panel" id="loot-panel" aria-label="${LosI18n.t('loot.ui.autoLoot')}"><div class="row"><h2>${s.auto&&s.fight?LosI18n.t('settings.farm'):LosI18n.t('loot.ui.autoSummary')} · ${a.wins}${LosI18n.t('ui.fragment.123')}</h2>${btn('Сбросить','rewardDismiss')}</div><small>${esc(displayEnemy(enemy))}${LosI18n.t('ui.fragment.124')}</small>${lootTotals(a.values)}<div class="loot-items">${l.items.filter(x=>!detailedEchoRows([x]).length).slice(0,3).map(lootItem).join('')}${detailedEchoRows(a.items).map(lootItem).join('')||(!l.items.length?'<small>'+uiLabel("В последнем бою нет предметной добычи.")+'</small>':'')}</div>${echoVictoryNotice(l)}${starter}${btn(rewardExpanded?LosI18n.t('loot.ui.collapse'):LosI18n.t('loot.ui.expand'),'rewardExpand',false,'full')}${rewardExpanded?`<div class="loot-items">${a.items.filter(x=>!detailedEchoRows([x]).length).map(lootItem).join('')||'<small>'+uiLabel("Нет других предметов")+'</small>'}</div>`:''}</section>`;}return `<section class="panel loot-panel victory-panel" id="loot-panel" aria-label="${LosI18n.t('loot.ui.winLoot')}"><h2>${uiLabel("Победа!")}</h2><p class="loot-enemy">${enemyArt(enemy,'mini')} ${esc(rewardEnemyTitle(l,enemy))}${l.elite?' · '+displayName('encounter','elite'):''}${l.cleared?LosI18n.t('loot.ui.cleared'):''}</p>${lootTotals(l.values)}<h3>${uiLabel("Полученные награды")}</h3><div class="loot-items">${l.items.map(lootItem).join('')||'<small>'+uiLabel("В этом бою нет обычной предметной добычи.")+'</small>'}</div>${echoVictoryNotice(l)}${starter}<small>${uiLabel("Награды уже начислены. EXP — фактически зачисленный опыт.")}</small>${btn('Продолжить','rewardDismiss',false,'full primary')}</section>`;}
function worldShortcuts(){return '<div class="world-shortcuts" role="group" aria-label="'+LosI18n.t('rift.ui.worldShortcuts')+'"><div class="world-chat-entry">'+btn('Мировой чат','infoOpen:worldchat',false,'world-chat-open')+'</div><div class="world-chat-entry arena-entry">'+btn(arenaTierIcon(s.worldArena.rating)+''+LosI18n.t('ui.fragment.125')+'<span class="arena-rating">'+s.worldArena.rating+'</span>','infoOpen:arena',false,'world-chat-open')+'</div></div>';}