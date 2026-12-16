
let cityViewed=null,cityPage='quests',cityScope='local',cityFilter='open',cityTitleFilter='all',cityRarity='all',cityPurpose='all',cityResult=null,cityPending=false;
const cityTabs={quests:'Задания',reputation:'Репутация',guild:'Гильдия',titles:'Титулы'};
const cityRoman=['I','II','III','IV','V','VI'];
const cityParcelIcons={supplies:20,gear:21,stones:22,pets:23,forge:24,study:25,boost:26,treasure:27};
const cityIcons={supplies:'potions',forge:'armorCubes',stones:'ruby',study:'skillCubes',boost:'stamina',pets:'cardWolf',treasure:'hiddenKey',wing:'crystal',gear:'cubes',choice:'crystal'};
const cityChoiceName=k=>G.City.parcelKinds[k]||(k==='wing'?'Ларец крыльев':k==='choice'?'Награда на выбор':'');
const cityBonus=t=>Object.entries(t.bonus).map(([k,n])=>G.City.labels[k]+' +'+n+'%').join(' · ');
const cityBonusLine=()=>{const t=G.City.active(s);return t?'<small class="city-active-title">◆ '+esc(t.name)+' · '+esc(cityBonus(t))+'</small>':'';};
function citySelect(id,label,selected,options){
 return '<label class="city-select"><span class="sr-only">'+esc(label)+'</span><select id="'+id+'" aria-label="'+esc(label)+'">'+options.map(([k,n])=>'<option value="'+esc(String(k))+'"'+(String(k)===String(selected)?' selected':'')+'>'+esc(n)+'</option>').join('')+'</select></label>';
}
function cityReadyQuests(){return Object.keys(G.quests).filter(id=>G.City.ready(s,id));}
function cityBadge(n){return n?'<span class="city-badge" aria-label="Готово '+n+'">'+n+'</span>':'';}
function cityEmblem(index,extra=''){
 const a=R10eAssets.cityEmblem(index);
 return a?'<span class="city-emblem '+extra+'" aria-hidden="true" style="--city-emblem:url('+a.path+');--city-x:'+a.x+'%;--city-y:'+a.y+'%"></span>':'';
}
function cityPrism(t){
 const k=Object.keys(t.bonus)[0],i={physical:28,boss:29,magic:30,hp:31,pet:32,petXp:32,gold:33,jp:34,xp:34};
 return cityEmblem(i[k]??35,'city-title-mark');
}
function cityPrize(k){return k?'<span class="city-prize">'+(Object.hasOwn(cityParcelIcons,k)?cityEmblem(cityParcelIcons[k],'city-icon-mini'):resourceArt(cityIcons[k],'mini'))+esc(cityChoiceName(k))+'</span>':'';}
function cityChoose(action,disabled){
 return '<fieldset class="city-choice"><legend>'+uiLabel("Выбери одну награду")+'</legend>'+G.City.choices.map(k=>btn(cityPrize(k),action+':'+k,disabled)).join('')+'</fieldset>';
}
function worldQuestStatus(id,q){
 const a=s.questState[id];
 return a?.status==='claimed'?'Получено':G.City.ready(s,id)?'Готово':a?'Выполняется · '+a.progress+'/'+q.need:'Закрыто';
}
function worldQuestDetail(id){
 const q=G.quests[id],a=s.questState[id],busy=!G.City.idle(s)||cityPending,ready=G.City.ready(s,id);
 return '<div class="city-quest-detail"><h3>'+esc(displayName('quest',id))+'</h3><small>'+esc(displayName('city',q.city)+' · '+worldQuestStatus(id,q))+'</small><p>'+esc(LosI18n.language==='ru'&&q.type==='kill'&&q.desc.startsWith('Победи 5:')?'Цель: '+q.desc.slice(9).trim()+' · побед: '+q.need:LosI18n.t('quest.'+id+'.desc'))+'</p>'+
 (a?.status==='active'?bar(a.progress,q.need,'mp'):'')+
 (!a&&q.prev?'<small>'+LosI18n.t('ui.fragment.21')+''+esc(displayName('quest',q.prev))+'».</small>':'')+
 '<div class="city-rewards">'+[['gold',q.gold,'золота'],['skillCubes',q.jp,'JP'],['stamina',q.xp,'опыта']].filter(([,n])=>n).map(([k,n,l])=>'<span>'+resourceArt(k,'mini')+infoNum(n)+' '+l+'</span>').join('')+cityPrize(q.reward)+'</div>'+
 (q.reward==='choice'&&ready?cityChoose('cityClaim:'+id,busy):ready?btn('Забрать награду','cityClaim:'+id,busy,'primary full'):'')+'</div>';
}
function cityQuestRows(entries){
 return entries.map(([id,q])=>'<button type="button" class="world-list-row world-list-button city-task" data-act="infoOpen:quest/'+id+'"><span class="world-status '+(G.City.ready(s,id)?'world-ready':'')+'">'+(s.questState[id]?.status==='claimed'?'✓':G.City.ready(s,id)?'!':'·')+'</span><span class="world-list-text"><b>'+esc(displayName('quest',id))+'</b><small>'+esc((cityScope==='all'?displayName('city',q.city)+' · ':'')+worldQuestStatus(id,q))+'</small></span><span class="world-chevron">›</span></button>').join('');
}
function cityQuests(i,ready){
 const entries=Object.entries(G.quests).filter(([,q])=>cityScope==='all'?G.openZone(s,q.city):q.city===i);
 const readyEntries=ready.map(id=>[id,G.quests[id]]);
 const done=entries.filter(([id])=>s.questState[id]?.status==='claimed');
 const pending=entries.filter(([id])=>!G.City.ready(s,id)&&s.questState[id]?.status!=='claimed'&&(cityFilter!=='open'||s.questState[id]));
 const claimable=ready.some(id=>G.quests[id].reward!=='choice'),busy=!G.City.idle(s)||cityPending;
 return '<section class="city-section">'+(ready.length?'<div class="row"><h3>'+uiLabel("Готовы к сдаче")+'</h3>'+cityBadge(ready.length)+'</div>'+
 btn('Забрать все награды','cityClaimAll',busy||!claimable,'primary full')+
 (busy?'<small>'+uiLabel("Останови охоту, чтобы забрать награды.")+'</small>':!claimable?'<small>'+uiLabel("Открой задание и выбери награду.")+'</small>':'')+
 cityQuestRows(readyEntries):'')+
 '<div class="city-filters">'+citySelect('city-scope','Области заданий',cityScope,[['local','Этот город'],['all','Все открытые города']])+
 citySelect('city-filter','Статус заданий',cityFilter,[['open','В работе'],['all','С будущими'],['ready','Готовые']])+'</div>'+
 (cityFilter==='ready'?(!ready.length?'<small>'+uiLabel("Готовых заданий пока нет.")+'</small>':''):(cityQuestRows(pending)||'<small>'+uiLabel("Текущих заданий нет.")+'</small>')+
 (done.length?'<details data-city-detail="quests-done"><summary>'+LosI18n.t('ui.fragment.22')+''+done.length+'</summary>'+cityQuestRows(done)+'</details>':''))+'</section>';
}
function cityReputation(i,rank){
 const busy=!G.City.idle(s)||cityPending;
 return '<section class="city-section"><div class="row"><h3>'+uiLabel("Награды за репутацию")+'</h3>'+btn('Торговец','cityShop',rank<2)+'</div><small>'+uiLabel("Репутацию дают задания, первые победы над боссами, первые прохождения и первые сдачи каждого контракта.")+'</small>'+
 G.City.ranks.slice(1).map((name,n)=>{
  const r=n+1,reward=G.City.rankReward(i,r),got=s.cityStory.ranks[i+':'+r],open=rank>=r;
  const action='cityRank:'+i+':'+r;
  const merchant=r===2?'<small>'+uiLabel("У торговца откроется региональный товар.")+'</small>':'';
  const description=r===3?'◆ '+esc(G.City.titles['region-'+i].name):cityPrize(reward);
  return '<article class="city-rank"><span class="city-rank-mark">'+cityEmblem(14+r)+cityRoman[r]+'</span><div><h3>'+esc(name)+'</h3><small>'+G.City.thresholds[r]+' репутации'+(got?' · Получено':open?' · Готово':'')+'</small><div>'+description+'</div>'+merchant+
  (open&&!got?(reward==='choice'?cityChoose(action,busy):btn('Забрать награду',action,busy)): '')+'</div></article>';
 }).join('')+'</section>';
}
function cityTitles(){
 const active=G.City.active(s),busy=!G.City.idle(s)||cityPending;
 const list=Object.entries(G.City.titles).filter(([id,t])=>(cityTitleFilter==='all'||s.cityStory.titles.includes(id)===(cityTitleFilter==='owned'))&&(cityRarity==='all'||Number(cityRarity)===t.tier)&&(cityPurpose==='all'||Object.hasOwn(t.bonus,cityPurpose)));
 return '<section class="city-section"><div class="row"><h3>'+uiLabel("Коллекция титулов")+'</h3><small>'+s.cityStory.titles.length+' / '+Object.keys(G.City.titles).length+'</small></div>'+
 (active?'<div class="city-title-current">'+cityBonusLine()+btn('Снять','cityTitle:clear',busy)+'</div>':'<small>'+uiLabel("Выбери один титул вне боя и автоохоты.")+'</small>')+
 '<div class="city-filters">'+citySelect('city-owned','Доступность титула',cityTitleFilter,[['all','Все титулы'],['owned','Полученные'],['locked','Не полученные']])+
 citySelect('city-rarity','Редкость титула',cityRarity,[['all','Все редкости'],...G.rarityNames.map((name,i)=>[i,name])])+
 citySelect('city-purpose','Назначение титула',cityPurpose,[['all','Все бонусы'],...Object.entries(G.City.labels)])+'</div>'+
 (list.map(([id,t])=>'<article class="city-title" style="--city-title-color:'+G.rarityColors[t.tier]+'">'+cityPrism(t)+'<div><h3>'+esc(t.name)+'</h3><small>'+esc(displayName('rarity',t.tier))+' · '+esc(t.source)+'</small><b>'+esc(cityBonus(t))+'</b></div>'+
 (id===s.cityStory.active?'<small>'+uiLabel("Активен")+'</small>':s.cityStory.titles.includes(id)?btn('Выбрать','cityTitle:'+id,busy):'')+'</article>').join('')||'<small>'+uiLabel("Нет титулов с такими фильтрами.")+'</small>')+'</section>';
}
function cityView(){
 const i=G.openZone(s,cityViewed??s.zone)?cityViewed??s.zone:s.zone,c=G.cities[i];
 const rank=G.City.rank(s,i),rep=s.cityStory.reputation[i],next=G.City.thresholds[rank+1],floor=G.City.thresholds[rank];
 const tasks=cityReadyQuests(),rewards=Array.from({length:rank},(_,n)=>n+1).filter(r=>!s.cityStory.ranks[i+':'+r]).length;
 const guildReady=Object.entries(G.guildContracts).filter(([id,q])=>q.zone===i&&G.guildStatus(s,id).ready).length;
 const image=R10eAssets.cityPanorama(i)||R10eAssets.region(i);
 const tabs=Object.entries(cityTabs).map(([k,n])=>btn(n+cityBadge(({quests:tasks.length,reputation:rewards,guild:guildReady})[k]),'cityPage:'+k,false,cityPage===k?'selected':'')).join('');
 return '<section class="panel city-hub"><header class="city-header" style="--city-image:url('+image+');--city-color:'+REGION_COLORS[i]+'">'+worldLayer(image,.46)+cityEmblem(i,'city-heraldry')+'<div><h2>'+esc(displayName('city',i))+'</h2><small>'+esc(c.npc)+'</small></div>'+btn('Карта','infoOpen:worldmap',false,'city-atlas-open')+'</header>'+
 '<div class="city-controls">'+citySelect('city-viewed','Просматриваемый город',i,G.cities.flatMap((city,j)=>G.openZone(s,j)?[[j,displayName('city',j)]]:[]))+
 '<div class="city-standing"><b>'+cityEmblem(14+rank,'city-icon-mini')+esc(G.City.ranks[rank])+'</b><small>'+rep+(next?' / '+next:' · максимум')+'</small>'+bar(next?rep-floor:1,next?next-floor:1,'xp')+'</div></div>'+
 '<div class="ui21-world-summary ui21-city-summary" aria-label="Доступные действия"><span><b>'+tasks.length+'</b><small>'+uiLabel("Заданий к сдаче")+'</small></span><span><b>'+rewards+'</b><small>'+uiLabel("Наград ранга")+'</small></span><span><b>'+guildReady+'</b><small>'+uiLabel("Контрактов города")+'</small></span></div>'+
 '<div class="city-tabs" role="group" aria-label="Разделы города">'+tabs+'</div>'+
 ({quests:()=>cityQuests(i,tasks),reputation:()=>cityReputation(i,rank),guild:()=>guildView(i),titles:cityTitles})[cityPage]()+'</section>';
}
function cityParcelView(){
 const entries=Object.entries(s.cityStory.parcels),history=s.cityStory.history;
 if(!entries.length&&!cityResult&&!history.length)return '';
 const busy=!G.City.idle(s)||cityPending;
 return '<section class="echo-detail city-parcels"><h3>'+uiLabel("Городские награды")+'</h3>'+
 (cityResult?'<div class="city-reveal" role="status"><b>'+esc(cityResult.name)+'</b><p>'+esc(cityResult.lines.join(' · '))+'</p>'+btn('Закрыть','cityResultClose')+'</div>':'')+
 entries.map(([key,n])=>{
  const p=G.City.parcelData(key);
  const detail={supplies:(3+Math.floor(p.i/4))+' зелий лечения',forge:'Кубы атаки и защиты, защитный порошок',stones:'Камни силы, защиты и жизни',pets:'Пустая карта существа этого региона',gear:'Один из подходящих предметов региона. Тип и свойства определяются при открытии.',study:(35+25*p.i)+' JP',boost:'Опыт героя +10% на 12 побед. Можно открыть после окончания действия прежнего свитка.',treasure:'Региональные припасы и дополнительный сундук или ларец'}[p.kind];
  return '<article class="city-parcel"><div>'+cityEmblem(cityParcelIcons[p.kind],'city-icon-mini')+' <b>'+esc(p.name)+' ×'+n+'</b><small>'+esc(detail)+'</small></div>'+btn('Открыть','cityParcel:'+key,busy||p.kind==='boost'&&s.cityStory.scroll>0||p.kind==='gear'&&s.owned.length>=G.ITEM_LIMIT)+'</article>';
 }).join('')+
 (history.length?'<details data-city-detail="reward-history"><summary>'+uiLabel("История ценных городских наград")+'</summary>'+history.map(h=>'<p><b>'+esc(G.City.parcelData(h.key).name)+'</b><small>'+esc(h.lines.join(' · '))+'</small></p>').join('')+'</details>':'')+'</section>';
}
function cityAtomic(change,onComplete){
 if(cityPending||!G.City.idle(s))return;
 cityPending=true;
 const run=()=>{
  if(!G.City.idle(s))return;
  const before=JSON.stringify(s);
  try{
   if(localStorage.getItem(KEY)!==storageBytes)throw new Error('В другом окне сохранён более новый профиль. Обнови страницу.');
   const result=change();
   if(!result){message='Награда недоступна. Проверь условия и место в сумке.';return;}
   if(!save())throw new Error('Сохранить награду не удалось. Повтори попытку после обновления страницы.');
   onComplete?.(result);
  }catch(error){
   s=JSON.parse(before);
   message=error.message;
  }
 };
 const complete=()=>{cityPending=false;render();};
 if(navigator.locks)navigator.locks.request(KEY+':city',run).then(complete,()=>{message='Сохранение занято. Повтори попытку.';complete();});
 else {run();complete();}
}