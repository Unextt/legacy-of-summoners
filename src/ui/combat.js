
function battleStatuses(){
 const f=s.fight,entries=[];const legend=G.Legend.info(s);if(legend)entries.push({id:'legend-resource',label:displayName('identity',s.spec)+' — '+LosI18n.t('identity.'+s.spec+'.desc'),icon:legend.icon,color:legend.color,value:legend.n+'/'+legend.max});
 for(const [id,seconds] of Object.entries(f.effects)){
  if(seconds>0&&Object.hasOwn(battleStatusIcons,id)){
   const [label,icon,color]=battleStatusIcons[id],time=G.ceilTime(seconds)+'с';
   entries.push({id,label,icon,color,value:time});
  }
 }
 if(f.shield>0){
  const [label,icon,color]=battleStatusIcons.shield;
  entries.push({id:'shield',label,icon,color,value:String(Math.ceil(f.shield))});
 }
 const extra=(id,label,icon,color,value)=>{if(value)entries.push({id,label,icon,color,value:String(value)});},z=f.racial||{},time=n=>n>0?G.ceilTime(n)+'с':'';extra('racial-poison','Ядовитые шипы: осталось тиков','skull','#a9ce7a',z.poison);extra('racial-hot','Дыхание природы: осталось тиков','heart','#a6e3bc',z.hot);extra('racial-mark','Метка света','star','#e5cc96',time(z.mark));extra('racial-expose','Уязвимость: следующий удар','blade','#c0aecc',z.expose?'✓':'');extra('racial-haste','Звериные инстинкты','bolt','#a9ce7a',time(z.haste));extra('racial-passive-haste','Зов чащи','bolt','#a9ce7a',time(z.passiveHaste));extra('racial-slow','Оплетающие корни','snowflake','#a9ce7a',time(Math.max(0,(z.slow||0)-(f.effects.stun||0))));extra('identity-burn','Горение: осталось тиков','bolt','#ef898a',f.identityBurn);extra('identity-slow','Ледяная печать','snowflake','#a7d8f6',time(f.identitySlow));extra('hunt-ward','Защита зверовода','shield-alt','#a9ce7a',f.huntWardLeft>0&&f.huntWard>0?Math.ceil(f.huntWard)+' HP / '+time(f.huntWardLeft):'');extra('pack-ward','Защита стаи','shield-alt','#b9d1da',f.packWardLeft>0&&f.packWard>0?Math.ceil(f.packWard)+' HP / '+time(f.packWardLeft):'');extra('soul-echo','Эхо душ','paw','#d6b7ed',time(f.soulEcho));extra('burst','Боевой разгон','bolt','#e7c477',time(f.burstLeft));for(const [kind,cue] of G.getBattleCues(s)){
  entries.push({id:'cue-'+kind,label:cue.text,icon:kind==='interrupt'?'check':'paw',color:kind==='interrupt'?'#9ae6b1':'#d6b7ed',value:''});
 }
 return entries;
}
function battleStatusView(){
 const entries=battleStatuses(),selected=battleStatusSelection.get(s.fight);
 const detail=entry=>entry.label+(entry.value?' · '+entry.value:'');
 const row=entries.map(entry=>{
  const cls=entry.id.startsWith('cue-')?' battle-cue battle-'+entry.id:'';
  return '<button type="button" class="battle-status-button'+cls+'" data-act="battleStatus:'+entry.id+
   '" aria-label="'+esc(detail(entry))+'" aria-pressed="'+(entry.id===selected)+'"><span class="battle-status-icon">'+
   (entry.id==='legend-resource'?legendClassArt(s.spec):art(entry.icon,entry.color,'mini'))+(entry.value?'<b>'+entry.value+'</b>':'')+'</span></button>';
 }).join('');
 const active=entries.find(entry=>entry.id===selected);
 if(!active&&selected)battleStatusSelection.delete(s.fight);
 const events=entries.filter(entry=>entry.id.startsWith('cue-')).map(entry=>entry.label).join('. ');
 return '<div class="battle-status-events" aria-live="polite">'+esc(events)+'</div><div class="effect-line battle-status-list" tabindex="0" role="group" aria-label="Активные эффекты, горизонтальная прокрутка">'+row+(active?'<small class="battle-status-detail">'+esc(detail(active))+'</small>':'')+'</div>';
}

function worldField(){const es=worldEnemies(s.zone),e=es.find(a=>a.id===enemySelected)||es[0];return '<div class="panel world-hunt">'+huntBanner()+'<div class="era-tools">'+btn('Бестиарий','infoOpen:bestiary')+btn('Избранное','infoOpen:favzones')+infoHelpButton('hunt')+'</div>'+'<div class="world-enemies" style="--world-cols:'+Math.min(3,Math.max(1,es.length))+'">'+es.map(a=>'<button type="button" class="world-enemy '+(a.boss?'world-boss':'')+(a.id===e?.id?' world-chosen':'')+'" data-act="enemyPick:'+a.id+'" aria-pressed="'+(a.id===e?.id)+'"><span class="world-enemy-art">'+enemyArt(a,'portrait')+'</span><b>'+esc(displayEnemy(a))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+a.lv+(a.boss?' · Босс':a.pet?' · Карта':'')+'</small></button>').join('')+'</div>'+(e?worldEnemyDetail(e):'<small>'+uiLabel("Нет противников.")+'</small>')+'<div class="world-controls">'+btn('Повтор: '+(s.auto?'ВКЛ':'ВЫКЛ'),'auto',!!s.run,s.auto?'selected':'')+btn(resourceArt('potions','mini')+' '+s.potions,'potion',!s.potions||s.hp>=G.maxHp(s))+btn('Автоохота','era:farm')+btn('Журнал','infoOpen:eventlog')+'</div>'+(s.farmReason?'<small class="danger">'+esc(LosI18n.message(s.farmReason))+'</small>':'')+'</div>';}

function regionPicker(city=false){return worldRegionPicker(city);}
/* R12.6 compact battle bar */
function battleSkillButton(k,a){a=G.racialSkill(s,k);const f=s.fight,auto=s.combatAuto.skills.includes(k),off=battlePaused()||!G.canLearn(s,k)||!G.ready(f,k)||s.mp<G.skillMp(s,k)||((a.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(a.effect))&&!active()),cd=f.cd[k]>0?G.ceilTime(f.cd[k]):0,mp=G.skillMp(s,k);return '<button type="button" class="battle-skill '+(auto&&s.combatAuto.enabled?'battle-auto-selected':'')+'" data-act="cast:'+k+'" '+(cd?'data-cd style="--cooldown:'+Math.max(0,Math.min(1,f.cd[k]/Math.max(a.cd,0.01)))+'turn"':'')+' aria-label="'+esc(a.name+' · '+(cd?'откат '+cd+' с':mp+' MP')+(auto?' · выбрано авто':''))+'" title="'+esc(a.name)+'" '+(off?'disabled':'')+'>'+skillArt(k)+(cd?'<span class="battle-cd">'+cd+'</span>':'')+'<span class="battle-mp">'+mp+' MP</span>'+(auto?'<span class="battle-auto-dot">'+uiLabel("А")+'</span>':'')+'</button>';}
const pulseProfiles={farm:'Фарм',boss:'Боссы',survival:'Выживание',pvp:'PvP'};
function autoSkillView(){
 const a=s.combatAuto,active=a.active||'farm';
 const keys=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));
 const chosen=a.skills.filter(k=>keys.includes(k));
 const tabs=Object.entries(pulseProfiles).map(([id,title])=>btn(title,'combatAuto:profile:'+id,false,active===id?'selected':'')).join('');
 const rows=[...chosen,...keys.filter(k=>!chosen.includes(k))].map(k=>{
  const i=chosen.indexOf(k),skill=G.racialSkill(s,k);
  const move=(dir,symbol,disabled)=>'<button data-act="combatAuto:'+dir+':'+k+'" aria-label="'+esc(skill.name)+(dir==='up'?' выше':' ниже')+'" '+(disabled?'disabled':'')+'>'+symbol+'</button>';
  const pet=skill.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(skill.effect);
  return '<div class="pulse-option">'+btn(skillArt(k)+'<span>'+esc(skill.name)+'<small>'+(pet&&!s.activePet?'Нужен питомец':G.skillMp(s,k)+' MP · '+skill.cd+' с')+'</small></span>','infoOpen:skill/'+k,false,'pulse-option-name')+
   (i>=0?move('up','↑',i===0)+move('down','↓',i===chosen.length-1):'')+
   btn(i<0?'+':'✓ '+(i+1),'combatAuto:'+k,false,i<0?'':'selected')+'</div>';
 }).join('');
 return '<div class="pulse-tabs profiles">'+tabs+'</div>'+btn('Авто · '+pulseProfiles[active]+' · '+(a.enabled?'вкл.':'выкл.'),'combatAuto:toggle',false,a.enabled?'selected full':'full')+
 '<small>'+uiLabel("Первым сработает верхний доступный навык. В Разломах действует этот профиль. У офлайн-охоты свой список. Для арены выбери PvP и включи авто.")+'</small>'+rows;
}
function battleVitals(label,value,max,color){return '<div class="battle-vital"><div class="battle-vital-label"><span>'+label+'</span><b>'+Math.ceil(value)+' / '+max+'</b></div>'+bar(value,max,color)+'</div>';}
function battleRoomStrip(){if(!s.run)return '';if(rift.active(s))return riftStrip();const d=G.dungeons[s.run.id],room=s.run.room;return '<div class="battle-room-strip"><div>'+dungeonArt(s.run.id,'mini')+' <b>'+esc(displayName('dungeon',s.run.id))+'</b><small>'+LosI18n.t('ui.fragment.23')+''+(room+1)+'/'+d.rooms.length+'</small></div><div class="battle-room-steps" aria-label="Пройдено комнат: '+room+' из '+d.rooms.length+'">'+d.rooms.map((id,i)=>'<span class="'+(i<room?'done':i===room?'current':'waiting')+(G.enemies.find(e=>e.id===id).boss?' boss-step':'')+'">'+(i+1)+'</span>').join('')+'</div></div>';}
/* Echoes inventory, collection and pet quality share the app's existing navigation. */
let echoMode='relic',echoFilter='all',echoPage=0,echoPick=null,echoFound=null,echoOpened=[],echoBusy=false;
const echoLabels={relic:'Реликвии',wing:'Крылья',chests:'Сундуки',collection:'Коллекции'};
const echoStats={atk:'Атака',def:'Защита',hp:'Здоровье',attackSpeed:'Скорость атаки',castSpeed:'Скорость колдовства',evasion:'Уклонение',accuracy:'Точность',crit:'Шанс критического удара',leech:'Возврат здоровья от ударов',pet:'Урон питомца'};
const echoRewards={relic:'Реликвии',chest:'Сундуки',card:'Карты повышенного качества',essence:'Искры пробуждения',meeting:'Пройденные редкие встречи'};
const echoChests=[['lost','Потерянный'],['magic','Зачарованный'],['ancient','Древний']];