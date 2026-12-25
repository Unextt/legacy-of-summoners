
function battleStatuses(){
 const f=s.fight,entries=[];const legend=G.Legend.info(s);if(legend)entries.push({id:'legend-resource',label:displayName('identity',s.spec)+' — '+LosI18n.t('identity.'+s.spec+'.desc'),icon:legend.icon,color:legend.color,value:legend.n+'/'+legend.max});
 for(const [id,seconds] of Object.entries(f.effects)){
  if(seconds>0&&Object.hasOwn(battleStatusIcons,id)){
   const [,icon,color]=battleStatusIcons[id],label=battleText('status.'+id),time=G.ceilTime(seconds)+LosI18n.t('ui.fragment.7');
   entries.push({id,label,icon,color,value:time});
  }
 }
 if(f.shield>0){
  const [,icon,color]=battleStatusIcons.shield,label=battleText('status.shield');
  entries.push({id:'shield',label,icon,color,value:String(Math.ceil(f.shield))});
 }
 const extra=(id,label,icon,color,value)=>{if(value)entries.push({id,label,icon,color,value:String(value)});},z=f.racial||{},time=n=>n>0?G.ceilTime(n)+LosI18n.t('ui.fragment.7'):'';extra('racial-poison',battleText('status.racial-poison'),'skull','#a9ce7a',z.poison);extra('racial-hot',battleText('status.racial-hot'),'heart','#a6e3bc',z.hot);extra('racial-mark',battleText('status.racial-mark'),'star','#e5cc96',time(z.mark));extra('racial-expose',battleText('status.racial-expose'),'blade','#c0aecc',z.expose?'✓':'');extra('racial-haste',battleText('status.racial-haste'),'bolt','#a9ce7a',time(z.haste));extra('racial-passive-haste',battleText('status.racial-passive-haste'),'bolt','#a9ce7a',time(z.passiveHaste));extra('racial-slow',battleText('status.racial-slow'),'snowflake','#a9ce7a',time(Math.max(0,(z.slow||0)-(f.effects.stun||0))));extra('identity-burn',battleText('status.identity-burn'),'bolt','#ef898a',f.identityBurn);for(const [id,ru,en,icon,until] of [['talent-weave','Особый → легендарный','Signature → legendary','star',f.classWeaveUntil],['talent-counter','Прерван замах: особый навык усилен','Interrupt: empowered signature','blade',f.classTacticUntil],['talent-interrupt-guard','Заслон от обычного удара','Normal-hit ward','shield-alt',f.classInterruptUntil],['talent-economy','Профессия → особый навык','Profession → signature','bolt',f.classEconomyUntil],['talent-recovery','Особый → расовая поддержка','Signature → racial support','heart',f.classRecoveryUntil]])if(until>f.elapsed)extra(id,LosI18n.language==='ru'?ru:en,icon,'#b9d1da',time(until-f.elapsed));extra('class-heavy-ward',LosI18n.language==='ru'?'Заслон от тяжёлой атаки':'Heavy attack ward','shield-alt','#b9d1da',f.classHeavyWardUntil>f.elapsed?f.classHeavyWardPower+' HP / '+time(f.classHeavyWardUntil-f.elapsed):'');extra('identity-slow',battleText('status.identity-slow'),'snowflake','#a7d8f6',time(f.identitySlow));extra('hunt-ward',battleText('status.hunt-ward'),'shield-alt','#a9ce7a',f.huntWardLeft>0&&f.huntWard>0?Math.ceil(f.huntWard)+' HP / '+time(f.huntWardLeft):'');extra('pack-ward',battleText('status.pack-ward'),'shield-alt','#b9d1da',f.packWardLeft>0&&f.packWard>0?Math.ceil(f.packWard)+' HP / '+time(f.packWardLeft):'');extra('soul-echo',battleText('status.soul-echo'),'paw','#d6b7ed',time(f.soulEcho));extra('burst',battleText('status.burst'),'bolt','#e7c477',time(f.burstLeft));for(const [kind,cue] of G.getBattleCues(s)){
  const species=kind==='evolution'?String(cue.text).split(':',1)[0]:null;
  const fate=kind==='fate'&&Object.hasOwn(G.FateCombat.effects,cue.text);
  const label=fate?LosI18n.t('fate.ui.proc',{name:fateEffectName(cue.text)}):kind==='interrupt'?battleText('interrupt'):kind==='evolution'?(Object.hasOwn(G.pets,species)?LosI18n.t('pet.evo.combatCueSkill',{skill:displayName('petSkill',species)}):LosI18n.t('pet.evo.combatCue')):LosI18n.message(cue.text);
  entries.push({id:'cue-'+kind,label,icon:fate?'star':kind==='interrupt'?'check':'paw',color:fate?'#e7c477':kind==='interrupt'?'#9ae6b1':'#d6b7ed',value:''});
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
 return '<div class="battle-status-events" aria-live="polite">'+esc(events)+'</div><div class="effect-line battle-status-list" tabindex="0" role="group" aria-label="'+esc(battleText('effects'))+'">'+row+(active?'<small class="battle-status-detail">'+esc(detail(active))+'</small>':'')+'</div>';
}

function guardRetryAdvice(){
 if(s.fight||s.run||s.guardRetryAdvice!=='visible')return '';
 return '<aside class="guard-retry-advice" aria-labelledby="guard-retry-title"><h3 id="guard-retry-title">'+esc(battleText('guardRetry.title'))+'</h3><p>'+esc(battleText('guardRetry.tip'))+'</p><div>'+btn(LosI18n.t('nav.skills'),'tab:skills',false,'primary')+btn(LosI18n.t('nav.inventory'),'tab:inventory')+btn(battleText('guardRetry.close'),'guardRetryDismiss')+'</div></aside>';
}
const starterHasWolf=()=>Object.keys(s.pets).some(id=>G.petSpecies(s,id)==='wolf');
function starterWolfGoal(selected){
 if(s.starterWolfPending!==true||starterHasWolf()||s.zone!==0||s.kills<1||s.bosses.includes('guard')||selected?.id==='wolf'||Object.keys(s.pets).length>=G.PET_LIMIT)return '';
 const wolf=G.enemies.find(e=>e.id==='wolf');
 return '<p class="starter-field-goal">'+esc(battleText('starter.wolfGoal',{name:displayEnemy(wolf)}))+'</p>';
}
function starterGuardFieldGoal(selected){
 // The Guardian's Lv. 5 is its level; the Forest already admits level-1 heroes.
 // Suppress this once the first progression problem no longer applies.
 if(s.fight||s.run||s.zone!==0||s.lv>8||s.bosses.includes('guard')||s.guardRetryAdvice==='visible'||
    !starterHasWolf())return '';
 const last=G.rewardReport(s)?.last;
 if(last?.starterWolf&&rewardVisible(last))return '';
 return '<aside class="starter-guard-goal">'+starterGuardGoal()+
  (selected?.id==='guard'?'':btn(battleText('starter.guardSelect'),'enemyPick:guard'))+'</aside>';
}
function worldField(){const es=worldEnemies(s.zone),e=es.find(a=>a.id===enemySelected)||es[0];return '<div class="panel world-hunt">'+huntBanner()+guardRetryAdvice()+starterWolfGoal(e)+starterGuardFieldGoal(e)+'<div class="era-tools">'+btn('Бестиарий','infoOpen:bestiary')+btn('Избранное','infoOpen:favzones')+infoHelpButton('hunt')+'</div>'+'<div class="world-enemies" style="--world-cols:'+Math.min(3,Math.max(1,es.length))+'">'+es.map(a=>'<button type="button" class="world-enemy '+(a.boss?'world-boss':'')+(a.id===e?.id?' world-chosen':'')+'" data-act="enemyPick:'+a.id+'" aria-pressed="'+(a.id===e?.id)+'"><span class="world-enemy-art">'+enemyArt(a,'portrait')+'</span><b>'+esc(displayEnemy(a))+'</b><small>'+LosI18n.t('ui.fragment.11')+''+a.lv+(a.boss?' · '+battleText('boss'):a.pet?' · '+battleText('cardLabel'):'')+'</small></button>').join('')+'</div>'+(e?worldEnemyDetail(e):'<small>'+uiLabel("Нет противников.")+'</small>')+'<div class="world-controls">'+btn(battleText(s.auto?'fieldRepeatOn':'fieldRepeatOff'),'auto',!!s.run,s.auto?'selected':'')+btn(resourceArt('potions','mini')+' '+s.potions,'potion',!s.potions||s.hp>=G.maxHp(s))+btn('Автоохота','era:farm')+btn('Журнал','infoOpen:eventlog')+'</div>'+(s.farmReason?'<small class="danger">'+esc(LosI18n.message(s.farmReason))+'</small>':'')+'</div>';}

function regionPicker(city=false){return worldRegionPicker(city);}
/* R12.6 compact battle bar */
function battleSkillButton(k,a,heavyCounter=false,starter=false){a=G.racialSkill(s,k);const f=s.fight,auto=s.combatAuto.skills.includes(k),off=battlePaused()||!G.canLearn(s,k)||!G.ready(f,k)||!battleCanAfford(s,G.skillMp(s,k))||((a.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(a.effect))&&!active()),cd=f.cd[k]>0?G.ceilTime(f.cd[k]):0,mp=G.skillMp(s,k),primed=!off&&G.practiceReady(s,k),link=!off&&G.CardLink.ready(s,k),linked=link?(LosI18n.language==='en'?' · Card link ready':' · Связка карты готова'):'';return '<button type="button" class="battle-skill '+(auto&&s.combatAuto.enabled?'battle-auto-selected':'')+(heavyCounter?' battle-heavy-counter':'')+(primed?' chain-ready':'')+(starter?' battle-starter-skill':'')+'" data-act="cast:'+k+'" '+(cd?'data-cd style="--cooldown:'+Math.max(0,Math.min(1,f.cd[k]/Math.max(a.cd,0.01)))+'turn"':'')+' aria-label="'+esc(displaySkillName(s,k)+' · '+(cd?battleText('cooldown',{seconds:cd}):mp+' MP')+(auto?battleText('autoSelected'):'')+linked+(primed?pmText(' · Условие связки выполнено',' · Combo condition met'):''))+'" title="'+esc(displaySkillName(s,k)+linked+(primed?pmText(' · Условие связки выполнено',' · Combo condition met'):''))+'" '+(starter?'aria-describedby="battle-starter-help" ':'')+(off?'disabled':'')+'>'+skillArt(k)+(starter?'<span class="battle-starter-skill-name">'+esc(displaySkillName(s,k))+'</span>':'')+(link?'<span class="battle-card-link" aria-hidden="true">'+(LosI18n.language==='en'?'Link':'Связка')+'</span>':'')+(cd?'<span class="battle-cd">'+cd+'</span>':'')+'<span class="battle-mp">'+mp+' MP</span>'+(auto?'<span class="battle-auto-dot">'+uiLabel("А")+'</span>':'')+'</button>';}
const pulseProfiles={farm:'Фарм',boss:'Боссы',survival:'Выживание',pvp:'PvP'};
const pulseProfileLabel=id=>battleText('profile.'+id);
function autoSkillView(){
 const a=s.combatAuto,active=a.active||'farm';
 const keys=Object.keys(G.skills).filter(k=>s.skill[k]&&G.canLearn(s,k));
 const chosen=a.skills.filter(k=>keys.includes(k));
 const tabs=Object.keys(pulseProfiles).map(id=>btn(pulseProfileLabel(id),'combatAuto:profile:'+id,false,active===id?'selected':'')).join('');
 const rows=[...chosen,...keys.filter(k=>!chosen.includes(k))].map(k=>{
  const i=chosen.indexOf(k),skill=G.racialSkill(s,k);
  const move=(dir,symbol,disabled)=>'<button data-act="combatAuto:'+dir+':'+k+'" aria-label="'+esc(battleText(dir==='up'?'moveUp':'moveDown',{name:displaySkillName(s,k)}))+'" '+(disabled?'disabled':'')+'>'+symbol+'</button>';
  const pet=skill.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(skill.effect);
  return '<div class="pulse-option">'+btn(skillArt(k)+'<span>'+esc(displaySkillName(s,k))+'<small>'+(pet&&!s.activePet?battleText('needsPet'):G.skillMp(s,k)+' MP · '+G.practiceCooldown(skill,s.skill[k])+LosI18n.t('ui.fragment.7'))+'</small></span>','infoOpen:skill/'+k,false,'pulse-option-name')+
   (i>=0?move('up','↑',i===0)+move('down','↓',i===chosen.length-1):'')+
   btn(i<0?'+':'✓ '+(i+1),'combatAuto:'+k,false,i<0?'':'selected')+'</div>';
 }).join('');
 return '<div class="pulse-tabs profiles">'+tabs+'</div>'+btn(battleText(a.enabled?'autoOn':'autoOff',{profile:pulseProfileLabel(active)}),'combatAuto:toggle',false,a.enabled?'selected full':'full')+
 '<small>'+uiLabel("Первым сработает верхний доступный навык. В Разломах действует этот профиль. У офлайн-охоты свой список. Для арены выбери PvP и включи авто.")+'</small>'+rows;
}
function battleVitals(label,value,max,color){return '<div class="battle-vital"><div class="battle-vital-label"><span>'+label+'</span><b>'+Math.ceil(value)+' / '+max+'</b></div>'+bar(value,max,color)+'</div>';}
function battleRoomStrip(){if(!s.run)return '';if(rift.active(s))return riftStrip();const d=G.dungeons[s.run.id],room=s.run.room;return '<div class="battle-room-strip"><div>'+dungeonArt(s.run.id,'mini')+' <b>'+esc(displayName('dungeon',s.run.id))+'</b><small>'+LosI18n.t('ui.fragment.23')+''+(room+1)+'/'+d.rooms.length+'</small></div><div class="battle-room-steps" aria-label="'+esc(battleText('roomProgress',{done:room,total:d.rooms.length}))+'">'+d.rooms.map((id,i)=>'<span class="'+(i<room?'done':i===room?'current':'waiting')+(G.enemies.find(e=>e.id===id).boss?' boss-step':'')+'">'+(i+1)+'</span>').join('')+'</div></div>';}
/* Echoes inventory, collection and pet quality share the app's existing navigation. */
let echoMode='relic',echoFilter='all',echoPage=0,echoPick=null,echoFound=null,echoOpened=[],echoBusy=false;
const echoLabels={relic:'Реликвии',wing:'Крылья',chests:'Сундуки',collection:'Коллекции'};
const echoStats={atk:'Атака',def:'Защита',hp:'Здоровье',attackSpeed:'Скорость атаки',castSpeed:'Скорость колдовства',evasion:'Уклонение',accuracy:'Точность',crit:'Шанс критического удара',leech:'Возврат здоровья от ударов',pet:'Урон питомца'};
const echoRewards={relic:'Реликвии',chest:'Сундуки',card:'Карты повышенного качества',essence:'Искры пробуждения',meeting:'Пройденные редкие встречи'};
const echoChests=[['lost','Потерянный'],['magic','Зачарованный'],['ancient','Древний']];