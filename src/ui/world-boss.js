/* One personal attempt per shared rotation. Presentation only: all thresholds, awards and eligibility come from the rules. */
const wbText=(ru,en)=>LosI18n.language==='ru'?ru:en;
const wbNames=[
 ['Арсенальник','Arsenal Keeper','ironking','ironDungeon','Оружие','Weapons'],
 ['Стекольщик','Glasswright','glassking','glassDungeon','Кубы и порошки','Cubes & powders'],
 ['Латник Инея','Rimeguard','frostking','frostDungeon','Доспехи и украшения','Armor & jewelry'],
 ['Прародитель','Broodfather','dragon','ash','Снаряжение питомцев','Pet equipment'],
 ['Хранитель ключей','Keywarden','cryptlord','crypt','Сундуки','Chests']
];
const wbRoman=['I','II','III','IV','V'];
const wbName=i=>wbText(...wbNames[i]),wbPool=i=>wbText(...wbNames[i].slice(4));
const wbNum=n=>LosI18n.formatNumber(Math.max(0,Number(n)||0),{maximumFractionDigits:0});
const wbTitle=()=>wbText('Мировой босс','World boss');
const wbTime=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return Math.floor(n/60)+':'+String(n%60).padStart(2,'0');};
const wbClock=t=>new Intl.DateTimeFormat(LosI18n.language==='ru'?'ru-RU':'en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}).format(t);
let wbNotice='',wbObserved=null,wbRecentClaim=null;
function wbShortcut(){
 const q=G.WorldBoss.status(s),state=q.phase==='ready'?'ready':q.phase==='available'?'open':'';
 return '<div class="world-chat-entry wb-shortcut">'+btn('<span class="wb-sigil" aria-hidden="true"></span><span>'+wbTitle()+'</span>'+(state==='ready'?'<i class="wb-ready-mark" aria-label="'+wbText('Награда готова','Reward ready')+'"></i>':''),'infoOpen:worldboss',false,'world-chat-open')+'</div>';
}
const wbFightActive=()=>s?.fight?.worldBoss;
function wbBossArt(i){return '<img class="wb-creature" src="assets/enemy/'+wbNames[i][2]+'.png" width="172" height="160" alt="" draggable="false">';}
function wbBanner(i,q){
 const source='assets/battle-scene/backgrounds/dungeon/'+wbNames[i][3]+'.webp';
 return '<div class="wb-banner wb-palette-'+i+'" style="--wb-scene:url('+source+')"><div class="wb-banner-ink"><div class="wb-kicker"><span class="wb-star" aria-hidden="true"></span> '+wbText('Сейчас в мире','Now in the world')+'</div><h3>'+esc(wbName(i))+'</h3><span class="wb-pool">'+esc(wbPool(i))+'</span></div>'+wbBossArt(i)+'<div class="wb-until"><span>'+wbText('До смены','Changes in')+'</span><b>'+wbTime(q.remainingMs)+'</b></div></div>';
}
function wbAwardName(a){
 if(a.kind==='gear')return displayGearName(a.id);
 if(a.kind==='material')return displayMaterial(a.id);
 if(a.kind==='companion')return displayCompanionGearName(a.id);
 if(a.kind==='chest')return displayName('chest',a.id);
 return a.id||'';
}
function wbPreviewPart(x){
 const gear=['weapon','equipment'].includes(x.kind);
 if(gear)return '<b>×'+wbNum(x.qty)+'</b> '+(x.kind==='weapon'?wbText('оружие','weapons'):wbText('экипировка','gear'))+(Number.isInteger(x.rarityFloor)?' · '+wbText('1 шт. от редкости «','1 item at least “')+esc(displayName('rarity',x.rarityFloor))+wbText('»','”'):'')+(x.fatePct?' · '+wbText('Шанс FATE ','FATE chance ')+String(x.fatePct).replace('.',LosI18n.language==='ru'?',':'.')+'%':'');
 if(x.kind==='companion')return '<b>×'+wbNum(x.qty)+'</b> '+wbText('предмет питомца','pet gear')+(x.minLevel?' · '+wbText('экипировка с ур. ','equip at Lv ')+x.minLevel:'');
 return '<b>×'+wbNum(x.qty)+'</b> '+esc(wbAwardName(x));
}
function wbLadder(i){
 const thresholds=G.WorldBoss.quote(s,i,0).thresholds;
 return '<details class="wb-fold" data-ui-detail="worldBossTiers"><summary>'+wbText('Пороги урона и награды','Damage tiers & rewards')+'</summary><ol class="wb-ladder">'+thresholds.map((n,j)=>{
  const items=G.WorldBoss.quote(s,i,n).items;return '<li><span class="wb-tier">'+wbRoman[j]+'</span><div><b>'+wbNum(n)+' '+wbText('урона','damage')+'</b><small>'+items.map(wbPreviewPart).join(' · ')+'</small></div></li>';
 }).join('')+'</ol></details>';
}
function wbSchedule(q){
 const idx=(q.index+1)%5;
 return '<details class="wb-fold wb-next" data-ui-detail="worldBossSchedule"><summary><img src="assets/enemy/'+wbNames[idx][2]+'.png" alt="" width="34" height="34"><span><small>'+wbText('Следующий босс','Next boss')+'</small><b>'+esc(wbName(idx))+'</b></span><time>'+wbClock(q.until)+'</time></summary><ol>'+[1,2,3,4].map(k=>{
  const i=(q.index+k)%5;return '<li><time>'+wbClock(q.until+(k-1)*1800000)+'</time><img src="assets/enemy/'+wbNames[i][2]+'.png" alt="" width="34" height="34"><span><b>'+esc(wbName(i))+'</b><small>'+esc(wbPool(i))+'</small></span></li>';
 }).join('')+'</ol></details>';
}
function wbResult(r,pending){
 if(!r)return '';
 const i=r.index,hasLoot=(r.items||[]).length,reason=r.status==='forfeit'?wbText('Попытка прервана','Attempt ended early'):(!r.damage?wbText('Урон не нанесён','No damage dealt'):wbText('Результат попытки','Attempt result')),tier=r.tier??G.WorldBoss.quote(s,i,r.damage).tier;
 return '<section class="wb-result'+(pending?' wb-result-ready':'')+'"><div class="wb-kicker">'+reason+'</div><div class="wb-result-head"><h4>'+esc(wbName(i))+'</h4><span>'+wbNum(r.damage)+' '+wbText('урона','damage')+'</span></div>'+(tier?'<small>'+wbText('Награда ','Reward ')+wbRoman[tier-1]+'</small>':'')+(pending?btn(wbText('Забрать награду','Claim reward'),'worldBossClaim:'+r.slot,false,'wb-primary'):(hasLoot?'<ul class="wb-awards">'+r.items.map(a=>'<li><span>'+esc(wbAwardName(a))+'</span><b>×'+wbNum(a.qty)+'</b>'+(a.status==='pending'?'<small>'+wbText('В резерве','In reserve')+'</small>':'')+'</li>').join('')+'</ul>':''))+'</section>';
}
function worldBossView(){
 const q=G.WorldBoss.status(s),i=q.index,p=q.phase,prior=q.pending;
 const used=p==='locked',last=q.last&&(q.last.slot===q.slot||q.last.slot===wbRecentClaim)?q.last:null;
 const note=prior?wbText('Награда сохранена до получения.','Your reward is saved until claimed.'):p==='busy'?(s.pendingLoot||s.echo?.reserve?wbText('Сначала забери предмет из резерва.','Claim the reserved item first.'):!s.hp?wbText('Сначала восстанови здоровье.','Restore your health first.'):wbText('Заверши текущий бой, поход или автоохоту.','Finish your current battle, run or offline hunt.')):
  p==='ready'&&!prior?wbText('Награда ожидает получения.','A reward is waiting.'):
  used?wbText('Попытка потрачена. Новая откроется со сменой босса.','Attempt spent. Your next one opens with the next boss.'):
  wbText('Босс не атакует. Чем больше урон, тем лучше добыча.','The boss never attacks. More damage earns better loot.');
 const guarantee=i===0||i===2?'<strong class="wb-guarantee">'+wbText('3 предмета за любой урон','3 items for any damage')+'</strong>':'';
 return '<div class="wb-hub">'+wbBanner(i,q)+
  '<div class="wb-rules"><span>'+wbText('Бой','Fight')+' <b>'+wbText('30 сек','30 sec')+'</b></span><i></i><span>'+wbText('Попытка','Attempt')+' <b>'+(used||p==='fighting'&&s.fight?.worldBoss?.slot===q.slot||p==='ready'&&prior?.slot===q.slot?'0':'1')+'/1</b></span></div>'+
  (prior?wbResult(prior,true):'')+
  '<p class="wb-note">'+esc(note)+'</p>'+guarantee+
  (p==='ready'?'':btn(p==='fighting'?wbText('Вернуться в бой','Return to battle'):used?wbText('Попытка завершена','Attempt complete'):wbText('Вступить в бой','Enter battle'),p==='fighting'?'worldBossReturn':'worldBossStart:'+q.slot,p!=='available'&&p!=='fighting'||!storeOk,'wb-primary'))+
  (wbNotice?'<p role="status" class="wb-error">'+esc(wbNotice)+'</p>':'')+
  (!prior&&last?wbResult(last,false):'')+wbSchedule(q)+wbLadder(i)+'</div>';
}
function wbLiveStatus(f){
 const q=G.WorldBoss.status(s),i=f.worldBoss.index;return {q,i,damage:wbNum(q.damage),secs:Math.ceil(Math.max(0,q.fightRemainingMs)/1000),quote:G.WorldBoss.quote(s,i,q.damage)};
}
function wbCombatProgress(m){
 const {q,quote}=m,overall=quote.thresholds.at(-1),v=Math.min(100,Math.max(0,100*q.damage/Math.max(1,quote.next||overall)));
 return '<div class="wb-live"><div><span>'+wbText('Нанесено','Damage dealt')+'</span><b>'+m.damage+'</b><small>'+(quote.next?wbText('Следующая награда: ','Next tier: ')+wbNum(quote.next):wbText('Высшая награда','Highest tier'))+'</small></div><div class="wb-live-track" aria-hidden="true"><i style="width:'+v.toFixed(2)+'%"></i></div></div>';
}
function wbCombatEnemyReadout(){
 return '<div class="wb-infinity" aria-label="'+wbText('Бесконечное здоровье','Infinite health')+'"><b>∞</b><span>'+wbText('Не атакует','Does not attack')+'</span></div>';
}
// Do not reopen a dismissed result on periodic paints. Backgrounding never makes up lost hit ticks.
function wbObserve(){
 if(!s)return;
 const f=wbFightActive(),now=Date.now();
 if(f){wbObserved=f.slot;if(f.endsAt<=now&&storeOk&&G.WorldBoss.settle(s,now))save();}
 if(wbObserved!==null&&!wbFightActive()){
  const slot=wbObserved;wbObserved=null;
  const q=G.WorldBoss.status(s,now),r=q.pending||q.last;
  if(r?.slot===slot&&tab==='hunt'&&!infoStack.length&&!s.fight&&!safeConfirmState){infoStack=['worldboss'];infoReturn='infoOpen:worldboss';}
 }
}
function wbAtomic(fn){
 if(!storeOk){wbNotice=wbText('Сначала восстанови доступ к сохранению.','Restore save access first.');return false;}
 const old=structuredClone(s);
 try{
  if(localStorage.getItem(KEY)!==storageBytes)throw Error('save');
  if(!fn())return false;
  if(!save())throw Error('save');
  return true;
 }catch(e){s=old;wbNotice=wbText('Изменение не сохранено. Открой игру заново.','Change not saved. Reopen the game.');return false;}
}
function worldBossAction(k,v){
 if(!k.startsWith('worldBoss'))return false;
 if(!s)return true;
 const q=G.WorldBoss.status(s);wbNotice='';
 if(infoStack.at(-1)!=='worldboss')return true;
 if(k==='worldBossStart'&&String(q.slot)===v&&q.phase==='available'){
  if(wbAtomic(()=>G.WorldBoss.start(s,Date.now(),q.slot))){infoStack=[];infoReturn=null;tab='hunt';wbObserved=q.slot;resetBattleClock();gameScroller.scrollTo(0,0);}
 }else if(k==='worldBossClaim'&&q.phase==='ready'&&String(q.pending?.slot)===v){
  if(wbAtomic(()=>G.WorldBoss.claim(s)))wbRecentClaim=q.pending.slot;else if(!wbNotice)wbNotice=wbText('Не удалось получить награду. Проверь свободное место.','Could not claim the reward. Check available storage.');
 }else if(k==='worldBossReturn'&&wbFightActive()){infoStack=[];tab='hunt';gameScroller.scrollTo(0,0);}
 render();return true;
}
