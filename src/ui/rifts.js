
const riftText=(key,values)=>LosI18n.t('rift.ui.'+key,values);
const riftExclusiveArt={riftSeal:'r4-8',riftHeart:'r4-4',riftHourglass:'r5-8'};
const riftForgeModes=['reroll','rarity'];
const riftTierNames=['I','II','III','IV','V','VI','VII','VIII'];
let riftSelection=null,riftFilter='all',riftSort='rarity',riftPage=0,riftForge=null,riftTier=null,riftLegendPreview=null,riftHallPane=null;
function riftOpenWorld(id){
  if(s.run||s.fight)return false;
  infoStack=[];infoReturn=null;tab='hunt';worldPage='rifts';regionOpen=false;riftPage=0;riftForge=null;riftHallPane=null;
  const x=rift.stone(s,id);
  if(x&&!x.stored){
    riftSelection=id;riftFilter='all';
    riftPage=Math.floor(riftStockRows(false).findIndex(y=>y.id===id)/6);
  }
  return true;
}
function riftStockRows(stored){
  const order=riftSort==='recent'?(a,b)=>b.id-a.id:(a,b)=>b.rarity-a.rarity;
  return s.rifts.stones.filter(x=>x.stored===stored&&(riftFilter==='all'||x.rarity===Number(riftFilter))).sort((a,b)=>order(a,b)||a.id-b.id);
}
function riftDefaultTier(){
  return Math.max(0,rift.levels.findLastIndex(level=>s.lv>=level));
}
function riftTierBadge(tier){return riftTierNames[tier]||riftTierNames[0];}
function riftTierButton(n,i,tier){
  const label=esc(riftText('tierName',{tier:n}));
  return '<button type="button" class="'+(i===tier?'selected':'')+'" aria-pressed="'+(i===tier)+'" aria-label="'+label+'" data-act="riftTier:'+i+'">'+n+'</button>';
}
function riftFightName(id){return id?displayEnemy(G.enemies.find(a=>a.id===id)):'';}
function riftProfileView(p,named=false){
  const guardian=riftFightName(p.enemy),first=riftFightName(p.firstEnemy);
  return '<dl class="rift-profile"><div><dt>'+esc(riftText('actLabel'))+'</dt><dd>'+esc(displayName('zone',p.actNumber-1))+'</dd></div>'+
    '<div><dt>'+esc(riftText('guardianLabel'))+'</dt><dd>'+esc(guardian)+'</dd></div>'+
    (first?'<div><dt>'+esc(riftText('firstEnemy'))+'</dt><dd>'+esc(first)+'</dd></div>':'')+
    (named?'':'<div><dt>'+esc(riftText('stoneMechanic'))+'</dt><dd>'+esc(riftText('mechanic.'+p.mechanic+'.title'))+'</dd></div>')+'</dl>'+
    (named?'':'<p class="rift-mechanic-note">'+esc(riftText('mechanic.'+p.mechanic+'.description'))+'</p>');
}
function riftArt(x){
  const tone=riftLegendKey(x)?4:x.rarity;
  return '<span class="rift-icon" aria-hidden="true">'+echoArt(['r0-5','r1-5','r2-5','r3-5','r4-5','r5-5'][tone],'relic',tone)+
    '<img class="rift-frame" src="assets/collection-frames/item-'+(tone+1)+'.webp" alt=""></span>';
}
function riftModifiers(x){
  const mods=rift.modifiers(x);
  return mods.length?'<ul class="rift-mods">'+mods.map(m=>'<li><b>'+esc(riftText('mod.'+m.id))+'</b><small>'+esc(riftText('modGroup.'+m.group,{value:m.value}))+'</small></li>').join('')+'</ul>':'<small>'+uiLabel("Без модификаторов.")+'</small>';
}
function riftLegendKey(x){return x?.legend&&Object.hasOwn(rift.legendary??{},x.legend)?x.legend:null;}
function riftLegendName(key){return riftText('legend.'+key+'.name');}
function riftLegendScenario(key){return riftText('legend.'+key+'.scenario');}
function riftScenarioActive(){return s.run?.scenario===1;}
function riftScenarioMark(s,tier){
  if(s.lv!==150||tier<6)return riftText('scenarioMarkTier');
  const p=rift.legendProgress?.(s);
  if(p?.maxMarks>0&&p.marks>=p.maxMarks)return riftText('markCount',{count:p.marks,max:p.maxMarks});
  if(s.rifts.auto||s.rifts.offline||(s.combatAuto?.enabled&&s.combatAuto.skills.length))return riftText('scenarioMarkAuto');
  return riftText('scenarioMarkWin');
}
function riftStoneTitle(x){const key=riftLegendKey(x);return key?riftLegendName(key):displayName('rift',x.theme);}
function riftHallStock(){
  const rows=s.rifts.stones.filter(x=>!x.stored).sort((a,b)=>b.rarity-a.rarity||b.id-a.id);
  const x=rows.find(y=>y.id===riftSelection)||rows[0];
  const label=y=>riftStoneTitle(y)+' · '+(riftLegendKey(y)?riftText('namedStone'):displayName('rarity',y.rarity));
  const counts=new Map();
  for(const y of rows)counts.set(label(y),(counts.get(label(y))||0)+1);
  const variants=new Map();
  const chooser=x?'<select class="rift-stone-select" data-rift="pick" aria-label="'+esc(riftText('pickStone'))+'">'+rows.map(y=>{
    const name=label(y),number=(variants.get(name)||0)+1;
    variants.set(name,number);
    return '<option value="'+y.id+'"'+(y===x?' selected':'')+'>'+esc(name+(counts.get(name)>1?' #'+number:''))+'</option>';
  }).join('')+'</select>':'';
  return '<section class="panel rift-panel rift-hall-stock" data-rift-jump="stock" tabindex="-1">'+
    (x?riftDetail(x,false,chooser,rows.length):'<p class="rift-empty">'+esc(riftText('sources'))+'</p>')+'</section>';
}
function riftStock(stored=false,trade=false){
  if(!stored&&!trade)return riftHallStock();
  const rows=riftStockRows(stored),pages=Math.max(1,Math.ceil(rows.length/6));
  riftPage=Math.max(0,Math.min(pages-1,riftPage));
  const visible=rows.slice(riftPage*6,riftPage*6+6);
  const x=visible.find(y=>y.id===riftSelection)||visible[0],detail=x?riftDetail(x,trade):'';
  const heading='<div class="row"><h2>'+esc(riftText(stored?'storage':'stock'))+'</h2><small>'+s.rifts.stones.filter(x=>x.stored===stored).length+'/'+rift.capacity+'</small></div>';
  const list='<div class="rift-bag-browser">'+
    '<div class="rift-filters"><label>'+uiLabel("Редкость")+'<select data-rift="filter"><option value="all">'+uiLabel("Все")+'</option>'+G.rarityNames.map((n,i)=>'<option value="'+i+'"'+(String(i)===riftFilter?' selected':'')+'>'+esc(displayName('rarity',i))+'</option>').join('')+
    '</select></label><label>'+uiLabel("Сортировка")+'<select data-rift="sort"><option value="rarity"'+(riftSort==='rarity'?' selected':'')+'>'+uiLabel("По редкости")+'</option><option value="recent"'+(riftSort==='recent'?' selected':'')+'>'+esc(riftText('sortRecent'))+'</option></select></label></div>'+
    (visible.length?'<div class="rift-grid">'+visible.map(y=>btn(riftArt(y)+'<span><b>'+esc(riftStoneTitle(y))+'</b><small'+(riftLegendKey(y)?' class="rift-named-label"':' style="color:'+G.rarityColors[y.rarity]+'"')+'>'+
      esc(riftLegendKey(y)?riftText('namedStone'):displayName('rarity',y.rarity))+'</small></span>',
      'riftPick:'+y.id,false,'rift-stone'+(y===x?' selected':'')+(riftLegendKey(y)?' rift-named-stone':''))).join('')+'</div>':'<p class="muted">'+esc(riftText(stored||s.rifts.stones.some(y=>!y.stored)?'empty':'sources'))+'</p>')+
    (pages>1?'<div class="rift-pager">'+btn('Назад','riftPage:prev',!riftPage)+'<small>'+(riftPage+1)+' / '+pages+'</small>'+btn('Далее','riftPage:next',riftPage===pages-1)+'</div>':'')+'</div>';
  return '<section class="panel rift-panel">'+heading+list+detail+'</section>';
}
function riftEntryMessage(reason){
  const key=({'Камень должен лежать в сумке':'mustCarry','Сначала завершите текущую вылазку':'finishRun','Сначала заберите добычу из резерва':'claimLoot','Восстановите здоровье в лагере':'healCamp','Выберите ступень разлома':'selectTierError'})[reason];
  return key?riftText(key):reason;
}
function riftLootGlance(s,x,tier,stage){
  const loot=rift.lootPreview?.(s,x,tier),practice=loot?.practice??stage.practice;
  const rows=[];
  if(practice)rows.push('<span class="rift-loot-empty">'+esc(riftText('practiceWarning'))+'</span>');
  else {
    rows.push('<span data-rift-cubes>'+esc(riftText(riftLegendKey(x)?'glanceNamedCubes':'glanceCubes',{count:stage.safeCubes}))+'</span>');
    if(loot?.named)rows.push('<span data-rift-named-loot>'+esc(riftText('namedGearFloor',{rarity:displayName('rarity',loot.named.rarity)}))+'</span>');
    else if(loot?.equipment)rows.push('<span>'+esc(riftText('glanceGear'))+'</span>');
    if(loot?.echo)rows.push('<span>'+esc(riftText('glanceEcho'))+'</span>');
    if(loot?.returnStone)rows.push('<span>'+esc(riftText('glanceNewStone'))+'</span>');
  }
  if(riftLegendKey(x))rows.push('<span data-rift-scenario-mark>'+esc(riftScenarioMark(s,tier))+'</span>');
  return '<div class="rift-loot-glance"><small>'+esc(riftText('glanceTitle'))+'</small><div>'+rows.join('')+'</div></div>';
}
function riftDetail(x,trade,chooser='',stockCount=0){
  const state=s.rifts,tier=riftTier??riftDefaultTier(),named=riftLegendKey(x);
  const reason=rift.entryReason(s,x,tier),pending=state.queue.includes(x.id),busy=!!(s.run||s.fight),runPicker=!trade&&!x.stored;
  const stake=runPicker?rift.stake(s,x,tier):null,practice=stake?.practice;
  const profile=rift.profile(x,runPicker?tier:x.tier),preview={...x,tier,rarity:profile.rarity??x.rarity},runTier=riftTierBadge(tier),queuedTier=riftTierBadge(state.queueTiers?.[x.id]??x.tier);
  const eligible=named?[]:riftForgeModes.filter(k=>rift.quote(s,x.id,k));
  const q=eligible.includes(riftForge)?rift.quote(s,x.id,riftForge):null;
  const forged=q&&(runPicker?{...q.out,tier,rarity:rift.profile(q.out,tier).rarity}:q.out);
  const moves=x.stored?btn('Забрать','riftMove:'+x.id+':bag',busy||!storeOk||state.stones.filter(y=>!y.stored).length>=rift.capacity):
    btn('На склад','riftMove:'+x.id+':store',busy||!storeOk||state.stones.filter(y=>y.stored).length>=rift.capacity)+(x.training||named?'':btn(riftText('sell',{gold:rift.salePrice(x)}),'riftSell:'+x.id,busy||!storeOk));
  const mods=rift.modifiers(runPicker?preview:x).length;
  const stoneColor=named?'#c9a570':G.rarityColors[x.rarity];
  const title='<div class="row ui21-rift-detail-title'+(chooser?' rift-chooser':'')+'"'+(chooser?' style="--rift-stone-color:'+stoneColor+'"':'')+'>'+riftArt(x)+'<div>'+
    (chooser?'<div class="rift-picker-caption"><span>'+esc(riftText('pickStone'))+'</span><span>'+stockCount+'/'+rift.capacity+'</span></div>':'')+
    '<h3>'+esc(riftStoneTitle(x))+'</h3><small>'+
    (named?esc(riftText('namedStone'))+' · '+esc(displayName('rift',x.theme)):esc(displayName('rarity',x.rarity)))+'</small></div>'+chooser+'</div>';
  const entrance=x.stored?'':'<div class="rift-actions'+(runPicker?' rift-primary-actions':'')+'">'+
      (trade?btn(riftText('toRifts'),'riftOpen:'+x.id,busy,'primary'):btn(riftText('enterTier',{tier:runTier}),'riftEnter:'+x.id+':'+tier,!storeOk||!!reason,'primary')+
        (named?'':btn(riftText(pending?'unqueue':'queueTier',{tier:runTier}),'riftQueue:'+x.id+':'+tier,!storeOk||(pending?busy:!!reason||state.queue.length>=3))))+'</div>';
  const route='<details class="rift-route-details" data-ui-detail="rift-mods-'+x.id+'"><summary>'+esc(riftText(runPicker?'routeAndLoot':'routeDetails',{count:mods}))+'</summary>'+
    (named?'<p class="rift-mechanic-note" data-rift-scenario-summary>'+esc(riftLegendScenario(named))+'</p>':'')+
    (runPicker?'<p>'+esc(riftText(practice?'practiceWarning':'recommendedLevel',{level:profile.level,bonus:rift.bonus(preview)}))+'</p>'+riftLootGlance(s,x,tier,stake):'')+
    (runPicker&&preview.rarity!==x.rarity?'<small>'+esc(riftText('effectiveRarity',{rarity:displayName('rarity',preview.rarity)}))+'</small>':'')+
    riftProfileView(profile,!!named)+(mods?riftModifiers(runPicker?preview:x):'')+'</details>';
  const management=(named?'<small class="rift-entry-note rift-named-label">'+esc(riftText('namedRules'))+'</small>':'')+
    (x.training?'<small>'+esc(riftText('trainingStone'))+'</small>':'')+
    (eligible.length?'<details data-ui-detail="rift-forge-'+x.id+'"'+(q?' open':'')+'><summary>'+uiLabel("Перековка")+'</summary><p class="rift-mechanic-note">'+esc(riftText('forgeNote'))+'</p><div class="rift-actions">'+eligible.map(k=>btn(riftText(k),'riftQuote:'+x.id+':'+k,false,k===riftForge?'selected':'')).join('')+'</div>'+
      (q?'<div class="rift-preview"><b>'+esc(displayName('rarity',q.out.rarity))+esc(riftText('lootBonus',{bonus:rift.bonus(forged)}))+'</b><p>'+esc(riftText('price',{gold:q.gold,material:displayMaterial(q.material),count:q.count}))+'</p>'+(forged.rarity!==q.out.rarity?'<p>'+esc(riftText('forgeTierLimit',{tier:runTier,rarity:displayName('rarity',forged.rarity)}))+'</p>':'')+riftModifiers(forged)+btn(riftText('confirm'),'riftForge:'+x.id+':'+riftForge,!storeOk||!q.can,'primary')+'</div>':'')+'</details>':'')+
    '<div class="rift-actions rift-stone-management">'+moves+'</div>';
  const namedLoot=runPicker&&named&&!practice?rift.lootPreview(s,x,tier)?.named:null;
  const facts=!runPicker?'':'<div class="rift-quick-facts"'+(practice?' data-rift-practice':'')+'><span'+(profile.level>s.lv?' class="rift-quick-warning"':'')+'>'+esc(riftText(profile.level>s.lv?'compactHard':'compactLevel',{level:profile.level}))+'</span>'+
    '<span>'+esc(riftText(practice?'compactPractice':named?'compactNamedLoot':'compactLoot',{count:stake.safeCubes}))+'</span>'+
    (namedLoot?'<span class="rift-named-label">'+esc(riftText('namedGearFloor',{rarity:displayName('rarity',namedLoot.rarity)}))+'</span>':'')+'</div>';
  return '<article class="rift-detail'+(named?' rift-named-detail':'')+'" data-rift-stone-id="'+x.id+'"'+(runPicker?' data-rift-jump="setup" tabindex="-1"':'')+'>'+title+
    (runPicker?'<fieldset class="rift-tier-picker"><legend>'+esc(riftText('chooseTier'))+'</legend><div class="rift-tier-grid">'+riftTierNames.map((n,i)=>riftTierButton(n,i,tier)).join('')+'</div></fieldset>'+facts:'')+entrance+
    (runPicker&&reason?'<small class="rift-entry-note">'+esc(riftEntryMessage(reason))+'</small>':'')+
    (runPicker&&pending?'<small class="rift-entry-note">'+esc(riftText('queuedTier',{tier:queuedTier}))+'</small>':'')+
    (runPicker&&!named&&!pending&&!reason&&state.queue.length>=3?'<small class="rift-entry-note">'+esc(riftText('queueFull'))+'</small>':'')+
    (runPicker?'<div class="rift-card-tools">'+route+'<details data-ui-detail="rift-manage-'+x.id+'"><summary>'+esc(riftText('manageStone'))+'</summary>'+management+'</details></div>':route+management)+'</article>';
}
function riftCanPauseQueueAfter(){
  return rift.active(s)&&!s.run.stone.legend&&s.rifts.auto&&s.rifts.queue.length>0;
}
function riftMode(){
  const state=s.rifts,paused=state.queuePaused;
  return '<div class="rift-actions">'+btn(riftText(state.auto?'autoOn':'autoOff'),'riftMode:auto',!storeOk,state.auto?'selected':'')+
    btn(riftText(state.offline?'offlineOn':'offlineOff'),'riftMode:offline',!storeOk||!state.auto,state.offline?'selected':'')+
    (riftCanPauseQueueAfter()?btn(riftText(paused?'queuePauseCancel':'queuePauseAfter'),'riftQueueAfter:'+(paused?'cancel':'pause'),!storeOk,paused?'selected':''):'')+'</div>';
}
function riftQueueView(){
  const state=s.rifts,rows=state.queue.map(id=>rift.stone(s,id)).filter(Boolean);
  if(!rows.length)return '';
  const first=rows[0],reason=rift.entryReason(s,first,state.queueTiers?.[first.id]??first.tier);
  return '<section class="panel rift-queue" data-rift-jump="queue" tabindex="-1" aria-label="'+esc(riftText('queueLabel'))+'"><div class="row"><b>'+esc(riftText('queueLabel'))+'</b><small>'+rows.length+'/3</small></div>'+
    '<ol>'+rows.map(x=>'<li><span>'+esc(displayName('rift',x.theme))+'</span><b>'+riftTierBadge(state.queueTiers?.[x.id]??x.tier)+'</b>'+btn(riftText('removeQueued'),'riftQueue:'+x.id,!storeOk,'rift-queue-remove')+'</li>').join('')+'</ol>'+
    '<div class="rift-actions">'+btn(riftText(state.queuePaused?'resumeQueue':'startQueue'),'riftQueueControl:resume',!storeOk||!!reason,'primary')+
    (!state.queuePaused?btn(riftText('pauseQueue'),'riftQueueControl:pause',!storeOk):'')+'</div>'+
    (state.queuePaused?'<small>'+esc(riftText('queuePaused'))+'</small>':'')+(reason?'<small>'+esc(riftEntryMessage(reason))+'</small>':'')+'</section>';
}
function riftLegendClaimable(p,full=s.rifts.stones.filter(x=>!x.stored).length>=rift.capacity){
  return !!(p?.ready&&!p.held&&storeOk&&!s.fight&&!s.run&&!full&&s.rifts.seq<Number.MAX_SAFE_INTEGER);
}
function riftLegendHall(p){
  if(!p||!rift.legendary)return '';
  const count=riftText('legendCount',{count:p.count,needed:p.needed});
  const marks=riftText('markCount',{count:p.marks,max:p.maxMarks});
  const acts=p.acts.map(key=>displayName('rift',key)).join(' · ');
  const full=s.rifts.stones.filter(x=>!x.stored).length>=rift.capacity;
  const hint=p.held?'legendHeld':p.ready?(full?'legendBagFull':'legendReady'):'legendEarn';
  const choices=rift.legendary,held=s.rifts.stones.find(x=>riftLegendKey(x));
  const owned=riftLegendKey(held),selected=Object.hasOwn(choices,riftLegendPreview)?riftLegendPreview:owned??Object.keys(choices)[0];
  const cards=Object.keys(choices).map(id=>{
    const active=id===selected;
    const label=esc(riftLegendName(id));
    const place=id===owned?'<small>'+esc(riftText(held.stored?'legendInStorage':'legendInBag'))+'</small>':'';
    return '<button type="button" class="rift-legend-tile'+(active?' selected':'')+'" data-act="riftLegendPreview:'+esc(id)+'" aria-pressed="'+active+'" aria-controls="rift-legend-preview">'+label+place+'</button>';
  }).join('');
  return '<section class="panel rift-legend-hall" data-rift-jump="legend" tabindex="-1" aria-labelledby="rift-legend-heading">'+
    '<div class="row"><h2 id="rift-legend-heading">'+esc(riftText('namedStones'))+'</h2><small class="rift-named-label">'+esc(count)+'</small></div>'+
    '<p class="rift-legend-status" role="status">'+esc(riftText(hint,{needed:p.needed}))+'</p>'+
    (acts?'<small class="rift-legend-acts">'+esc(riftText('legendActs',{acts}))+'</small>':'')+
    '<div class="rift-legend-cards" role="group" aria-label="'+esc(riftText('legendList'))+'">'+cards+'</div>'+
    (selected?'<div class="rift-legend-card" id="rift-legend-preview" data-rift-scenario-card="'+esc(selected)+'"><strong>'+esc(riftLegendName(selected))+'</strong><small>'+esc(riftLegendScenario(selected))+'</small>'+
      (p.ready&&!p.held?btn(esc(riftText('legendClaim',{name:riftLegendName(selected)})),'riftLegendClaim:'+selected,!riftLegendClaimable(p,full),'full primary'):'')+'</div>':'')+
    '<details data-ui-detail="rift-legend-marks"><summary>'+esc(marks)+'</summary><p>'+esc(riftText('markHelp'))+'</p></details></section>';
}
function riftPageView(){
  const state=s.rifts,completed=riftTierNames.filter((_,i)=>state.completed&(1<<i)).length,legend=rift.legendProgress?.(s);
  const shortcut=(key,label,ready=false)=>'<button type="button" class="'+(riftHallPane===key?'selected ':'')+(ready?'era-ready':'')+'" data-act="riftJump:'+key+'" aria-expanded="'+(riftHallPane===key)+'"'+(ready?' aria-label="'+esc(label+' · '+riftText('legendShortcutReady'))+'"':'')+'>'+esc(label)+'</button>';
  const shortcuts=shortcut('queue',riftText('queueShortcut',{count:state.queue.length}))+
    (legend?shortcut('legend',riftText('legendShortcut'),riftLegendClaimable(legend)):'')+
    shortcut('extras',riftText('extrasShortcut'));
  const starter=!state.starterClaimed&&!state.stones.length;
  return riftResult()+'<section class="panel rift-panel rift-hall-intro"><header class="ui21-rift-cover"><span aria-hidden="true" class="world-layer" data-src="assets/battle-scene/backgrounds/dungeon/crypt.webp" data-align="0.5"></span><h2>'+uiLabel("Разломы Вечности")+'</h2></header>'+
    (starter?'<div class="rift-starter"><small>'+esc(riftText('starterHint'))+'</small>'+btn(riftText('claimStarter'),'riftStarter',!storeOk,'primary')+'</div>':'')+'</section>'+
    (starter?'':riftStock())+'<div class="rift-shortcuts" role="group" aria-label="'+esc(riftText('hallSections'))+'">'+shortcuts+'</div>'+
    (riftHallPane==='queue'?(riftQueueView()||'<section class="panel rift-panel rift-queue" data-rift-jump="queue" tabindex="-1"><small>'+esc(riftText('emptyQueue'))+'</small></section>'):'')+
    (riftHallPane==='legend'?riftLegendHall(legend):'')+
    (riftHallPane==='extras'?'<section class="panel rift-panel rift-hall-extras" data-rift-jump="extras" tabindex="-1"><details data-ui-detail="rift-auto-settings"><summary>'+esc(riftText('autoSettings'))+'</summary>'+riftMode()+'</details>'+
    '<details data-ui-detail="rift-progress"><summary>'+uiLabel("Освоение")+'</summary>'+
    '<div class="ui21-world-summary ui21-rift-summary" aria-label="'+esc(riftText('progress'))+'"><span><b>'+completed+'/'+riftTierNames.length+'</b><small>'+esc(riftText('tiersCleared'))+'</small></span><span><b>'+state.queue.length+'/3</b><small>'+esc(riftText('queueLabel'))+'</small></span><span><b>'+state.wins+'</b><small>'+uiLabel("Побед")+'</small></span></div>'+
    '<p>'+esc(riftText('record',{wins:state.wins,losses:state.losses,tier:state.highest>=0?riftTierBadge(state.highest):'—'}))+'</p>'+
    (Object.entries(state.best).map(([k,n])=>'<small>'+esc(riftText('tierName',{tier:riftTierBadge(+k)}))+' · '+Math.ceil(n)+''+LosI18n.t('ui.fragment.7')+'</small>').join(' · ')||'<small>'+esc(riftText('firstWin'))+'</small>')+
    '</details><details data-ui-detail="rift-help"><summary>'+uiLabel("Как работают разломы")+'</summary><p>'+esc(riftText('anyLevel'))+'</p><p>'+esc(riftText('setupHelp'))+'</p><p>'+esc(riftText('safeHelp'))+'</p><p>'+esc(riftText('queueHelp'))+'</p></details></section>':'');
}
function riftLegendRunStatus(){
  const p=rift.legendStatus?.(s);
  if(!p||!p.choice)return '';
  const label=riftText('legend.'+p.key+'.'+p.choice+'.title');
  return '<small class="rift-legend-run-status" data-rift-legend-status>'+esc(p.target?riftText('legendObjective',{name:label,count:p.count,target:p.target}):label)+'</small>';
}
function riftStrip(){
  const run=s.run,x=run.stone,room=rift.current(s),rows=rift.rooms(run),f=s.fight,surge=run.phase==='surge';
  const scenario=riftScenarioActive()?rift.scenarioStatus?.(s):null;
  const done=surge?rows.length:Math.min(rows.length,run.room);
  const status=surge?riftText('surgeTime',{seconds:Math.ceil(Math.max(0,rift.surgeDuration-(f?.elapsed||0)))}):
    scenario?riftText('scenarioForm.'+scenario.form):(room?riftText('room.'+room.kind):'');
  const progress=scenario?scenario.stage+'/'+scenario.total:Math.min(rows.length,run.room+1)+'/'+rows.length;
  const rules=f?rift.rules(s):null;
  const hasThemePhase=!surge&&!scenario&&f?.riftPhase&&rules?.phase!=='legend';
  const phaseLabel=hasThemePhase?(rules?.mechanic?riftText('mechanic.'+rules.mechanic+'.title'):riftText('phase.'+(rules?.phase??rift.themes[x.theme].phase))):'';
  return '<section class="rift-strip"'+(surge?' data-rift-surge':'')+(scenario?' data-rift-scenario-form="'+esc(scenario.form)+'"':'')+'><div class="row"><strong>'+esc(riftStoneTitle(x))+' · '+riftTierBadge(x.tier)+'</strong><small>'+(surge?esc(riftText('surging')):esc(progress))+'</small></div>'+
    '<progress aria-label="'+esc(riftText('roomsDone'))+'" value="'+done+'" max="'+rows.length+'"></progress><small>'+esc(status)+
    (hasThemePhase?' · '+esc(phaseLabel)+' '+(f.riftPhase+1)+(f.riftShield?riftText('shield',{hp:Math.ceil(f.riftShield)}):''):'')+
    '</small>'+(!surge&&!riftScenarioActive()?riftLegendRunStatus():'')+'<details data-ui-detail="rift-run-mods-'+x.id+'"><summary>'+LosI18n.t('ui.fragment.121')+''+rift.modifiers(x).length+')</summary>'+riftModifiers(x)+'</details></section>';
}
function riftDecisionView(q){
  return '<section class="panel rift-panel rift-decision" data-rift-run data-rift-decision aria-labelledby="rift-decision-title">'+
    '<div><small>'+esc(displayName('rift',s.run.stone.theme))+' · '+riftTierBadge(s.run.stone.tier)+'</small><h2 id="rift-decision-title">'+esc(riftText('decisionTitle'))+'</h2></div>'+
    '<p>'+esc(riftText('decisionIntro'))+'</p><div class="rift-decision-grid">'+
    '<div><strong>'+esc(riftText('safeLabel'))+'</strong><p>'+esc(riftText('safePayout',{count:q.safeCubes}))+'</p>'+btn(riftText('bankReward'),'riftDecision:bank',!storeOk,'primary full')+'</div>'+
    '<div><strong>'+esc(riftText('riskLabel'))+'</strong><p>'+esc(riftText('riskPayout',{count:q.wagerCubes,duration:q.duration}))+'</p><p>'+esc(riftText('mechanic.'+q.mechanic+'.risk'))+'</p>'+btn(riftText('riskReward'),'riftDecision:risk',!storeOk,'full')+'</div></div></section>';
}
function riftLegendCanEarn(){return s.run?.levelAtEntry===150&&s.run.stone.tier>=6;}
function riftLegendAutoCast(){return !!(s.combatAuto?.enabled&&s.combatAuto.skills.length);}
function riftLegendDecisionView(q){
  const mark=riftLegendCanEarn(),auto=s.rifts.auto||riftLegendAutoCast();
  return '<section class="panel rift-panel rift-legend-choice" data-rift-run data-rift-legend-choice aria-labelledby="rift-legend-choice-heading">'+riftStrip()+
    '<h2 id="rift-legend-choice-heading">'+esc(riftText('legendChooseTitle'))+'</h2>'+
    '<p>'+esc(riftText('legendChooseHint'))+'</p>'+
    (mark&&auto?btn(riftText('legendManual'),'riftLegendManual',!storeOk,'full'):'')+
    '<div class="rift-legend-branches">'+q.options.map(option=>{
      const key='legend.'+q.key+'.'+option;
      return btn('<strong>'+esc(riftText(key+'.title'))+'</strong><small>'+esc(riftText(key+'.description'))+'</small>','riftLegendChoose:'+option,!storeOk,'rift-legend-option');
    }).join('')+'</div><small>'+esc(riftText(mark?'legendChoiceEarn':'legendChoicePractice'))+'</small>'+
    btn(riftText('exit'),'riftQuit',!storeOk,'full')+'</section>';
}
function riftRunView(){
  const q=rift.decision(s);
  if(q)return riftDecisionView(q);
  const fixed=riftScenarioActive(),legend=fixed?null:rift.legendChoice?.(s);
  if(legend)return riftLegendDecisionView(legend);
  const room=rift.current(s),e=G.enemies.find(a=>a.id===room?.enemy),event=!fixed&&['altar','trial','cache'].includes(room?.kind);
  if(!room||!e)return riftResult();
  return '<section class="panel rift-panel" data-rift-run>'+riftStrip()+'<div class="row">'+
    (room.kind==='cache'?echoArt('lost','chest'):room.kind==='boss'&&!Object.values(G.petMeta).some(m=>m.source===e.id)?bossCollectionArt(e.id,'tile'):enemyArt(e,'tile'))+
    '<div><h2>'+esc(event?riftText('room.'+room.kind):displayEnemy(e))+'</h2>'+
    (!fixed?'<small>'+esc(event?riftText(room.kind):riftText('room.'+room.kind))+'</small>':'')+'</div></div>'+
    '<div class="rift-actions'+(fixed?' rift-primary-actions':'')+'">'+(event?btn(room.kind==='cache'?'Открыть':riftText('accept'),'riftChoice:yes',!storeOk,'primary')+btn('Пропустить','riftChoice:no',!storeOk):
      btn(fixed?riftText('scenarioFight'):room.kind==='boss'?riftText('guardian'):'Продолжить','riftNext',!storeOk,'primary'))+'</div>'+(!fixed?riftMode():'')+
    btn(riftText('exit'),'riftQuit',!storeOk,'full')+'</section>';
}
function riftResult(){
  const a=s.rifts.last;
  if(!a||a.dismissed===true)return '';
  const loot=a.loot,values={gold:'Золото',xp:'Опыт',jp:'JP',...G.materials};
  const lootLines=Object.entries(loot).filter(([k,n])=>typeof n==='number'&&n&&Object.hasOwn(values,k)).map(([k,n])=>'<li>'+resourceArt(k,'mini')+' '+esc(Object.hasOwn(G.materials,k)?displayMaterial(k):uiLabel(values[k]))+' ×'+n+'</li>');
  const legend=riftLegendKey({legend:a.legend});
  if(loot.legendMarks>0)lootLines.push('<li class="rift-named-label">'+esc(riftText('markAward',{count:loot.legendMarks}))+'</li>');
  const items=[];if(loot.auraChest===1)items.push({type:'auraChest',id:'elemental',count:1,status:'kept'});if(G.Echo.catalog[loot.echo])items.push({type:'echoItem',id:loot.echo,count:1,status:['sold','dismantled'].includes(loot.echoStatus)?loot.echoStatus:s.echo.reserve?.model===loot.echo?'pending':'kept'});if(Object.hasOwn(G.Companions.models,loot.companion))items.push({type:'companion',id:loot.companion,count:1,status:'kept'});if(G.gear[loot.gear])items.push({type:'gear',id:loot.gear,count:1,status:['kept','pending','sold','full'].includes(loot.gearStatus)?loot.gearStatus:'kept',rarity:Number.isInteger(loot.gearRarity)&&loot.gearRarity>=0&&loot.gearRarity<6?loot.gearRarity:undefined});for(const a of loot.extraGear||[])items.push({type:'gear',id:a.model,count:1,status:a.status,rarity:a.rarity});if(G.pets[loot.pet])items.push({type:'card',id:loot.pet,count:1,status:'kept'});if(G.bossCards[loot.boss])items.push({type:'boss',id:loot.boss,count:1,status:'kept'});const names=[];for(const [id,fallback] of [[loot.stone,riftText('newStone')],[loot.stage,riftText('nextStone')]])if(id){const x=rift.stone(s,id);if(x)items.push({type:'riftStone',id:x.theme+'~'+x.tier+'~'+x.rarity,count:1,status:'kept'});else names.push(fallback);}
  return '<section class="panel rift-panel rift-result" role="status"><div class="row"><h2>'+esc(a.status==='Отступление'?LosI18n.t('loot.ui.retreat'):a.status==='Победа'?LosI18n.t('loot.ui.win'):LosI18n.message(a.status))+'</h2>'+btn('Закрыть','riftDismiss')+'</div><small>'+esc(legend?riftLegendName(legend):displayName('rift',a.theme))+' · '+riftTierBadge(a.tier)+riftText('wins',{wins:a.kills})+Math.ceil(a.elapsed)+''+LosI18n.t('ui.fragment.7')+'</small>'+
    ((a.wager==='lost'||loot.cubes>0&&['banked','won'].includes(a.wager))?'<p class="rift-result-wager">'+esc(riftText('result.'+a.wager))+'</p>':'')+
    (lootLines.length||names.length?'<ul class="rift-rewards">'+lootLines.join('')+names.map(n=>'<li>'+esc(n)+'</li>').join('')+'</ul>':'')+(items.length?'<div class="loot-items">'+items.map(lootItem).join('')+'</div>':'')+'</section>';
}
function riftAtomic(change){
  if(!storeOk){message=riftText('saveError');return false;}
  const before=JSON.stringify(s);
  if(!change())return false;
  if(save())return true;
  s=journal.read(before)??s;
  message=riftText('saveError');
  return false;
}
function riftJump(area,focus=false){
  if(!['setup','queue','legend','stock','extras'].includes(area))return;
  const target=app.querySelector('[data-rift-jump="'+area+'"]');
  if(focus)target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'start'});
}
function riftAction(k,v,rest){
  if(!k.startsWith('rift'))return false;
  const state=s.rifts,id=Number(rest[0]),tier=rest[1]===undefined?undefined:Number(rest[1]);
  const riftTab=tab==='hunt'&&worldPage==='rifts'&&!infoStack.length,atHall=riftTab&&!s.run&&!s.fight;
  const validTier=n=>Number.isInteger(n)&&n>=0&&n<riftTierNames.length;
  let claimed=null,go=null,checkEntry=false;
  const action={
    riftStarter:()=>atHall&&rift.claimStarter(s),
    riftLegendClaim:()=>{
      if(!atHall||!Object.hasOwn(rift.legendary??{},v))return false;
      const p=rift.legendProgress(s);
      return !!(p?.ready&&!p.held&&(claimed=rift.claimLegend(s,v)));
    },
    riftLegendManual:()=>{
      if(!riftTab||s.fight||riftScenarioActive()||!riftLegendCanEarn()||!rift.legendChoice?.(s)||(!state.auto&&!riftLegendAutoCast()))return false;
      if(riftLegendAutoCast()&&!G.configureCombatAuto(s,'toggle'))return false;
      state.auto=false;state.offline=false;
      return true;
    },
    riftLegendChoose:()=>{
      if(!riftTab||s.fight||riftScenarioActive())return false;
      const q=rift.legendChoice?.(s);
      return !!(q?.options.includes(v)&&rift.chooseLegend(s,v));
    },
    riftEnter:()=>atHall&&(tier===undefined||validTier(tier))&&rift.enter(s,id,tier),
    riftQueue:()=>atHall&&(tier===undefined||validTier(tier))&&rift.toggleQueue(s,id,tier),
    riftQueueControl:()=>atHall&&(v==='resume'?rift.resumeQueue(s):v==='pause'&&rift.pauseQueue(s)),
    riftQueueAfter:()=>{
      if(!riftTab||!riftCanPauseQueueAfter())return false;
      if(v==='pause'&&!state.queuePaused)return rift.pauseQueue(s);
      // Hall resume starts/consumes the head stone; here we unpause without starting it.
      if(v==='cancel'&&state.queuePaused){state.queuePaused=false;return true;}
      return false;
    },
    riftDecision:()=>riftTab&&!s.fight&&['risk','bank'].includes(v)&&rift.resolveDecision(s,v==='risk'),
    riftMove:()=>['bag','store'].includes(rest[1])&&rift.move(s,id,rest[1]==='store'),
    riftForge:()=>rift.forge(s,id,rest[1]),
    riftMode:()=>{
      if(v==='auto'){state.auto=!state.auto;if(!state.auto)state.offline=false;return true;}
      if(v==='offline'&&state.auto){state.offline=!state.offline;return true;}
      return false;
    },
    riftNext:()=>rift.begin(s),
    riftChoice:()=>rift.choose(s,v==='yes')
  };
  if(k==='riftJump'){
    if(atHall&&['queue','legend','extras'].includes(v)){
      riftHallPane=riftHallPane===v?null:v;
      render();
      if(riftHallPane)riftJump(v,true);
      else app.querySelector('[data-act="riftJump:'+v+'"]')?.focus({preventScroll:true});
    }
    return true;
  }
  if(k==='riftLegendPreview'){
    if(atHall&&Object.hasOwn(rift.legendary??{},v)&&v!==riftLegendPreview){
      riftLegendPreview=v;
      render();
      app.querySelector('.rift-legend-tile[aria-pressed="true"]')?.focus({preventScroll:true});
    }
    return true;
  }
  if(k==='riftQuit'){triggerSafeConfirm('leaveRift',k);return true;}
  if(k==='riftSell'){
    const x=rift.stone(s,id);
    if(storeOk&&x&&!x.training&&!riftLegendKey(x)&&!x.stored&&!s.fight&&!s.run&&!infoStack.length&&!picking)
      showSafeConfirm({kind:'sellRift',trigger:k+':'+id,profile:s,stone:x,gold:rift.salePrice(x)});
    return true;
  }
  if(k==='riftOpen'){if(riftOpenWorld(id))gameScroller.scrollTo(0,0);}
  else if(k==='riftDismiss'){
    if(atHall&&state.last){
      // Persist only the card's visibility; keep the outcome and its credited loot.
      state.last.dismissed=true;
      save();
    }
  }
  else if(k==='riftTier'){if(atHall&&validTier(id)){riftTier=id;checkEntry=true;}}
  else if(k==='riftPick'){if(rift.stone(s,id)&&(!atHall||!rift.stone(s,id).stored)){riftSelection=id;riftForge=null;}}
  else if(k==='riftPage'){riftPage+=v==='next'?1:-1;riftSelection=null;riftForge=null;}
  else if(k==='riftFilter'){riftFilter=v;riftSelection=null;riftPage=0;riftForge=null;}
  else if(k==='riftSort'){riftSort=v;riftSelection=null;riftPage=0;riftForge=null;}
  else if(k==='riftQuote'){if(riftForgeModes.includes(rest[1])&&rift.quote(s,id,rest[1])){riftSelection=id;riftForge=rest[1];}}
  else if(Object.hasOwn(action,k)&&riftAtomic(action[k])){
    if(k==='riftEnter'||k==='riftLegendChoose'||k==='riftDecision'||k==='riftQueueControl'&&v==='resume')gameScroller.scrollTo(0,0);
    if(k==='riftForge')riftForge=null;
    if(k==='riftLegendClaim'&&claimed){
      riftSelection=claimed.id;riftForge=null;riftFilter='all';
      riftPage=Math.floor(Math.max(0,riftStockRows(false).findIndex(y=>y.id===claimed.id))/6);
      go='setup';
    }
  }
  render();
  if(go)riftJump(go,true);
  else if(k==='riftPick'&&atHall)app.querySelector('.rift-stone-select')?.focus({preventScroll:true});
  else if(checkEntry){
    const row=app.querySelector('.rift-primary-actions')?.getBoundingClientRect();
    const dock=nav.hidden?innerHeight:Math.min(innerHeight,nav.getBoundingClientRect().top);
    if(row&&row.bottom>dock-4)riftJump('setup');
  }
  return true;
}

function runView(){if(rift.active(s))return riftRunView();const d=G.dungeons[s.run.id],room=s.run.room,e=G.enemies.find(a=>a.id===d.rooms[room]),p=G.Roots.roomStats(s,e);return '<div class="panel mastery-dungeon"><div class="dungeon-run-title world-illustration">'+worldLayer(R10eAssets.dungeon(s.run.id),.45,true)+dungeonArt(s.run.id,'portrait')+'<div><h2>'+esc(displayName('dungeon',s.run.id))+'</h2><small>'+LosI18n.t('ui.fragment.48')+''+room+' / '+d.rooms.length+''+LosI18n.t('ui.fragment.122')+'</small></div><b class="dungeon-progress-number">'+Math.round(room/d.rooms.length*100)+'%</b></div>'+bar(room,d.rooms.length,'xp')+rootsRunLabel()+'<div class="dungeon-run-track">'+d.rooms.map((id,i)=>{const a=G.enemies.find(x=>x.id===id),state=i<room?LosI18n.t('rift.ui.dungeonCleared'):i===room?LosI18n.t('rift.ui.dungeonCurrent'):LosI18n.t('rift.ui.dungeonUpcoming');return '<button type="button" data-act="infoOpen:monster/'+id+'" aria-label="'+esc(LosI18n.t('rift.ui.dungeonRoom',{number:i+1,enemy:displayEnemy(a),state}))+'" class="dungeon-run-node '+(i<room?'done':i===room?'current':'waiting')+(a.boss?' run-boss':'')+'"><span class="room-index">'+(i+1)+'</span>'+enemyArt(a,'portrait')+'<small>'+esc(displayEnemy(a))+'</small><span class="room-state">'+(a.boss?LosI18n.t('rift.ui.dungeonBoss'):'')+state+'</span></button>';}).join('')+'</div><div class="dungeon-next-line"><div><small>'+(e.boss?LosI18n.t('rift.ui.dungeonFinal'):LosI18n.t('rift.ui.dungeonNext'))+'</small><b class="'+(e.boss?'world-gold':'')+'">'+esc(displayEnemy(e))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+e.lv+' · HP '+infoNum(p.hp)+LosI18n.t('rift.ui.dungeonAtk')+infoNum(p.atk)+'</small></div>'+btn('В бой ›','nextRoom',s.hp<=0||!!s.pendingLoot&&!G.Roots.active(s),'primary dungeon-fight')+'</div><div class="dungeon-run-actions">'+btn(resourceArt('potions','mini')+LosI18n.t('rift.ui.potionCount',{count:s.potions}),'potion',!s.potions||s.hp>=G.maxHp(s))+btn('Покинуть','leaveDungeon',false,'dungeon-exit')+'</div><small class="dungeon-run-note">'+uiLabel("Между комнатами нет пассивного лечения. Можно использовать зелье и подготовить экипировку.")+'</small></div>';}
let rewardExpanded=false,historyExpanded=false,historyPage=0;
function lootItem(x){let label='',pic='';switch(x.type){case 'resource':label=displayMaterial(x.id);pic=resourceArt(x.id);break;case 'card':label=LosI18n.t('cards.ui.riftCard',{name:displayName('pet',x.id),quality:battleText('card.0')});pic=qualityCardArt(x.id,0);break;case 'skill':label=LosI18n.t('loot.ui.skill',{name:displaySkillName(s,x.id)});pic=skillArt(x.id);break;case 'boss':label=displayName('bossCard',x.id);pic=enemyArt(G.enemies.find(e=>e.id===x.id));break;case 'pet':label=LosI18n.t('loot.ui.pet',{name:displayName('pet',x.id)});pic=petArt(G.pets[x.id],'tile',x.id,1);break;case 'companion':label=displayCompanionGearName(x.id)+LosI18n.t('loot.ui.companion');pic=compIcon(x.id);break;case 'gear':label=displayGearName(x.id)+(Number.isInteger(x.rarity)?' · '+displayName('rarity',x.rarity):'');pic=gearArt(x.id,x.rarity);break;case 'key':label=LosI18n.t('loot.ui.key');pic=resourceArt('hiddenKey');break;case 'auraChest':label=displayName('auraChest','elemental');pic=echoArt('magic','chest');break;case 'chest':label=Object.hasOwn(G.Echo.chest,x.id)?displayName('chest',x.id):x.id;pic=echoArt(x.id,'chest');break;case 'echoItem':{const m=G.Echo.catalog[x.id];label=displayName('echo',m.id)+' · '+displayName('rarity',m.tier);pic=echoArt(x.id,m.slot,m.tier);break;}case 'echoCard':{const [id,q]=x.id.split('~');label=LosI18n.t('cards.ui.riftCard',{name:displayName('pet',id),quality:battleText('card.'+Number(q))});pic=qualityCardArt(id,+q);break;}case 'echoEssence':label=LosI18n.t('loot.ui.spark');pic=resourceArt('crystal');break;case 'riftStone':{const [theme,tier,rarity]=x.id.split('~'),p=rift.profile({theme,tier:+tier,rarity:+rarity,seed:1});label=LosI18n.t('loot.ui.stone',{name:displayName('rift',theme),rarity:displayName('rarity',Number(rarity)),mechanic:p?riftText('mechanic.'+p.mechanic+'.title'):''});pic=riftArt({rarity:+rarity});break;}}const status=({sold:x.type==='echoItem'?LosI18n.t('loot.ui.duplicate'):LosI18n.t('loot.ui.filtered'),dismantled:LosI18n.t('loot.ui.dismantled'),full:LosI18n.t('loot.ui.full'),returned:LosI18n.t('loot.ui.returned'),pending:LosI18n.t('loot.ui.reserved')})[x.status];return `<div class="loot-item${G.isValuableReward(x)?' valuable-loot':''}${x.type==='gear'&&Number.isInteger(x.rarity)?' loot-rarity':''}" ${x.type==='gear'&&Number.isInteger(x.rarity)?'style="border-color:'+G.rarityColors[x.rarity]+';color:'+G.rarityColors[x.rarity]+'"':''}>${pic}<span>${esc(label)}${x.count>1?' ×'+x.count:''}${x.roots?'<small class="roots-loot-label">'+esc(rootsText('targetReward'))+'</small>':''}${status?'<small>'+status+'</small>':''}</span></div>`;}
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
function worldShortcuts(){return '<div class="world-shortcuts" role="group" aria-label="'+LosI18n.t('rift.ui.worldShortcuts')+'"><div class="world-chat-entry">'+btn('Мировой чат','infoOpen:worldchat',false,'world-chat-open')+'</div><div class="world-chat-entry arena-entry">'+btn(arenaTierIcon(s.worldArena.rating)+''+LosI18n.t('ui.fragment.125')+'<span class="arena-rating">'+s.worldArena.rating+'</span>','infoOpen:arena',false,'world-chat-open')+'</div>'+wbShortcut()+'</div>';}