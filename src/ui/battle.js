
const battleText=(id,values)=>LosI18n.t('battle.ui.'+id,values);
function battlePaused(state=s){return !!state?.fight&&battleOptions===state.fight;}
function resetBattleClock(){last=performance.now();carry=0;}
// All 19 professions use the approved full-length export; legacy portrait is a fallback.
// AURA.1: presentation only; never reads cached s.up or mutates a profile.
function weaponAuraLevel(profile){
 const item=profile?.items?.[profile.weapon];
 return !item||item.broken||!Number.isFinite(item.plus)?-1:Math.max(0,Math.min(20,Math.floor(item.plus)));
}
function weaponAuraAttributes(level){
 if(level<0)return '';
 const tier=level<4?0:level<7?1:level<10?2:level<13?3:level<16?4:level<20?5:6;
 return ' data-weapon-aura="'+tier+'" data-aura-plus="'+level+'" style="--aura-power:'+(.26+level*.037).toFixed(3)+'"';
}
function sceneHeroArt(){return pngArt(sceneHeroPath(),heroArt(),'portrait');}
const battleDungeonBackgroundIds=new Set(["roots","crypt","hiddenCrypt","ash","hiddenAsh","mistDungeon","ironDungeon","frostDungeon","starDungeon","sunlandDungeon","glassDungeon","moonlandDungeon","celestialDungeon","abysslandDungeon","voidlandDungeon","hiddenVoid","eternalDungeon","eternalTrial"]);
function v019Atmos(id,zone){const k=String(id||'').toLowerCase();if(/frost/.test(k))return 'frost';if(/ash|sun/.test(k))return 'ember';if(/void|abyss|eternal|star|celestial|moon/.test(k))return 'void';if(id)return 'dungeon';return ['forest','dungeon','ember','forest','dungeon','frost','void','ember','dungeon','forest','void','void','void','void'][zone]||'forest';}
function sceneBackdrop(e){
  if(rift.active(s)){
    const zone=rift.themes[s.run.stone.theme].zones[0];
    return '<div class="scene-backdrop rift-backdrop" data-atmos="void" aria-hidden="true">'+pngArt('assets/battle-scene/backgrounds/world/region_'+zone+'.webp',pngArt(R10eAssets.region(zone),'','portrait'),'portrait')+worldLayer('assets/battle-scene/backgrounds/world/region_'+zone+'.webp',.55)+'</div>';
  }
  const old=s.run?R10eAssets.dungeon(s.run.id):R10eAssets.region(e.zone);
  const id=s.run?s.run.id:null;
  const zone=e.zone;
  const path=s.run?(battleDungeonBackgroundIds.has(id)?'assets/battle-scene/backgrounds/dungeon/'+id+'.webp':null):(Number.isInteger(zone)&&zone>=0&&zone<14?'assets/battle-scene/backgrounds/world/region_'+zone+'.webp':null);
  const fallback=pngArt(old,'','portrait');
  return '<div class="scene-backdrop" data-atmos="'+v019Atmos(id,zone)+'" aria-hidden="true">'+pngArt(path,fallback,'portrait')+worldLayer(failedArt.has(path)?old:path,.55)+'</div>';
}
const battleCanAfford=(profile,cost)=>profile.mp>=cost||G.petEvolutionCanAfford?.(profile,cost)===true;
// Only the combat timer can be cancelled. Other boss effects and animations are not casts.
function heavyAttackHint(profile,paused){
  const f=profile.fight;
  if(!f?.telegraph||paused||f.casting)return null;
  const learned=k=>profile.skill[k]>0&&G.canLearn(profile,k);
  const known=Object.entries(G.skills).filter(([k,a])=>learned(k)&&
    (k==='stun'||(a.legend?a.legend.some(([op])=>op==='interrupt'):a.effect==='control')));
  const speed=G.combatTraits(profile).castSpeed;
  const fits=k=>{const base=G.skills[k].cast;return !base||Math.ceil(G.speedPlan(base,speed,f.castCredit||0).time*4-1e-8)/4<=f.telegraph+1e-8;};
  const can=k=>learned(k)&&G.ready(f,k)&&battleCanAfford(profile,G.skillMp(profile,k))&&fits(k);
  const named=(line,k,action=false)=>({text:battleText('heavy.'+line,{name:displaySkillName(profile,k)}),key:action?k:null});
  const counter=known.find(([k])=>can(k))?.[0];
  if(counter)return named('interrupt',counter,true);
  // The early Guardian and the authored dungeon strike support other ways to respond.
  if(f.id==='guard'&&!profile.run&&!f.dom||f.dungeonHeavy==='spent'&&G.Roots.modifier(profile)==='heavy'){
    if(f.shield<=0&&can('ward'))return named('shield','ward');
    if(!f.effects.weak&&!f.racial?.poison&&can('curse'))return named('weaken','curse');
    if(profile.potions>0&&f.potionCd<=0)return {text:battleText('heavy.potion')};
    if(can('drain'))return named('heal','drain');
  }
  const fallback=known[0]?.[0];
  if(!fallback)return null;
  if(f.cd[fallback]>0)return named('cooldown',fallback);
  if(!battleCanAfford(profile,G.skillMp(profile,fallback)))return named('mana',fallback);
  if(!fits(fallback))return {text:battleText('heavy.late')};
  return null;
}
function compactCombat(){
  const f=s.fight,e=G.enemies.find(a=>a.id===f.id),second=G.Echo.secondaryPet(s),primary=s.activePet,interval=G.battleInterval(s),hpCap=G.maxHp(s),paused=battlePaused();
  const challenge=rift.rules(s),wb=f.worldBoss?wbLiveStatus(f):null;
  const title=wb?wbTitle():f.dom?battleText('dominion'):G.Echo.meetings[f.echoMeeting]?displayName('encounter',f.echoMeeting):f.elite?displayName('encounter','elite'):f.tame?battleText('taming',{quality:battleText('card.'+(f.echoTameRank||0))}):e.boss?battleText('boss'):battleText('fight');
  const kind=f.elite?'rare':e.boss?'boss':'normal',w=f.telegraph?'danger-alert':'';
  const phase=G.bossPhase(s,e);
  const tactic=phase?(phase.late?pmText('II · Скорость атак +','II · Attack speed +')+Math.round((phase.tempo-1)*100)+'%':pmText('I · При замахе −15% прямого урона','I · Wind-up blocks 15% direct damage')):'';
  const enemyInterval=challenge?.interval??G.enemyRules[e.id][0];
  const timing=(left,total,cls)=>`<div class="battle-timing"><small>${LosI18n.t('ui.fragment.6')}${G.ceilTime(Math.max(0,left))}${LosI18n.t('ui.fragment.7')}</small>${bar(total-Math.max(0,left),total,cls)}</div>`;
  const hint=wb?null:heavyAttackHint(s,paused);
  const starter=!wb&&s.starterWolfPending===true&&s.lv===1&&s.kills===0&&!s.run&&!f.dom&&!f.tame&&!f.elite&&!f.echoMeeting&&!s.auto&&['rat','wolf'].includes(f.id);
  const starterHelp=starter?'<small id="battle-starter-help" class="battle-starter-help">'+esc(battleText('starter.tap'))+'</small>':'';
  const learnedButtons=Object.entries(G.skills).filter(([k])=>s.skill[k]&&G.canLearn(s,k));const skillButtons=learnedButtons.map(([k,a])=>battleSkillButton(k,a,k===hint?.key,starter&&k==='bolt')).join('');
  const petButtons=[primary,second].flatMap((id,i)=>id?[echoPetSkillButton(id,i+1),...(G.Echo.petQuality(s,id).rank===3?[echoPetSkillButton(id,i+1,true)]:[])]:[]);
  const pets=petButtons.join('');
  const casting=f.casting?`${esc(displaySkillName(s,f.casting.key))} · ${G.ceilTime(f.casting.left)}${LosI18n.t('ui.fragment.7')}`:'';
  const status=`<div class="echo-casting ${w}">${f.telegraph?`<b>${LosI18n.t('ui.fragment.8')}${G.ceilTime(f.telegraph)}${LosI18n.t('ui.fragment.7')}</b>`:''}${hint?`<span class="heavy-attack-hint">${esc(hint.text)}</span>`:''}${casting?`<span>${casting}</span>`:''}</div>`;
  const settings=paused?`<section class="echo-battle-menu"><div class="echo-pause" role="status">${uiLabel("Бой на паузе · время боя остановлено.")}</div><div class="echo-actions">${challenge||f.dom?'':btn(battleText(s.auto?'repeatOn':'repeatOff'),'auto',!!s.run||!!f.elite&&!f.autoEncounter)}${btn(battleText('autoProfile',{profile:pulseProfileLabel(s.combatAuto.active||'farm')}),'infoOpen:autoskills')}${btn('Автоохота','tab:settings')}${primary?btn(battleText(s.petMode==='auto'?'petsAuto':'petsManual'),'petmode'):''}</div>${challenge?riftMode():!f.dom&&!e.boss&&!f.tame&&(!f.elite||f.autoEncounter)&&!s.run?offlineHuntControl(e.id):''}</section>`:'';
  return `<section class="panel combat-panel combat-${kind} ${f.telegraph?'is-winding':''} echo-combat scene-pilot"><div class="battle-title"><h2>${esc(title)}</h2>${btn('DPS '+pulseFormat(G.battleReport(s).current?.dps),'infoOpen:meter',false,'pulse-dps')}<small>${paused?battleText('paused'):''}${wb?wbTime(wb.secs*1000):G.ceilTime(f.elapsed)+LosI18n.t('ui.fragment.7')}</small></div>${f.dom?'<div class="echo-pause" role="status">'+esc(battleText('dominion.'+f.dom.trait))+'</div>':''}${wb?wbCombatProgress(wb):`<div class="battle-progress"><span>${LosI18n.t('ui.fragment.9')}${s.lv===G.MAX_LEVEL?100:Math.floor(s.xp/G.need(s)*100)}%</span>${bar(s.lv===G.MAX_LEVEL?1:s.xp,s.lv===G.MAX_LEVEL?1:G.need(s),'xp')}<span>${LosI18n.t('ui.fragment.10')}${Math.floor(s.stamina)}/100</span></div>`}${s.run?battleRoomStrip():''}<div class="combat">${sceneBackdrop(e)}<div class="center battle-side battle-hero"><div class="echo-portraits">${echoBattlePet(primary,1)}<div class="big battle-portrait aura-render ${failedArt.has(sceneHeroPath())?'scene-fallback':'scene-full'}${primary||second?' scene-with-pets':''}"${weaponAuraAttributes(weaponAuraLevel(s))} data-vfx="hero">${auraLayer(s.aura.worn)}${sceneHeroArt()}</div>${echoBattlePet(second,2)}</div><div class="battle-name"><b>${esc(s.name)}</b><small>${LosI18n.t('ui.fragment.11')}${s.lv}</small></div>${battleVitals(battleText('health'),s.hp,hpCap,'hp')}${battleVitals(battleText('mana'),Math.floor(s.mp),G.maxMp(s),'mp')}${timing(f.heroNext,interval,'mp')}</div><div class="center battle-side battle-enemy"><div class="echo-portraits"><div class="big battle-portrait ${e.boss?'boss-frame':f.elite?'rare-frame':''}" data-vfx="enemy">${enemyArt(e,'portrait')}</div></div><div class="battle-name"><b>${esc(wb?wbName(wb.i):displayBattleEnemy(e,f.dom))}</b>${wb?'':`<small>${LosI18n.t('ui.fragment.11')}${f.dom?150:challenge?.lv??e.lv}</small>`}</div>${wb?wbCombatEnemyReadout():battleVitals(battleText('health'),f.hp,f.maxHp||e.hp,'hp')+timing(f.enemyNext,enemyInterval,'enemy-time')}</div></div>${wb?'':`<div class="combat-traits"><span>${uiLabel("Попадание")} <b>${infoNum(G.hitChance(s,e,!!f.elite))}%</b></span><span>${uiLabel("Уклонение")} <b>${infoNum(Math.max(0,G.combatTraits(s).evasion-(challenge?.aff.accuracy||0)))}%</b></span></div>`}${tactic?'<small class="boss-tactic">'+esc(tactic)+'</small>':''}${status}${battleStatusView()}${rootsBattleStatus()}<div class="battle-skill-bar legend-battle-bar ${learnedButtons.length>=7&&pets&&learnedButtons.length+petButtons.length<=12?'single-pack':''}" aria-label="${battleText('skills')}">${starterHelp}<div class="legend-hero-skills" role="group" aria-label="${battleText('heroSkills')}">${skillButtons}</div>${pets?`<div class="legend-pet-skills" role="group" aria-label="${battleText('petSkills')}"><small>${uiLabel("Питомцы")}</small>${pets}</div>`:''}</div>${wb?'':`<div class="battle-actions">${btn(resourceArt('potions','mini')+' '+battleText('potion',{count:s.potions})+(f.potionCd?' · '+G.ceilTime(f.potionCd)+LosI18n.t('ui.fragment.7'):''),'potion',paused||!s.potions||s.hp>=hpCap||f.potionCd>0)}${btn('Отступить',challenge?'riftQuit':'retreat',paused)}${btn(paused?(LosI18n.language==='ru'?'Продолжить бой':'Resume battle'):(LosI18n.language==='ru'?'Настройки':'Settings'),'echoBattleOptions',false,paused?'selected':'')}</div>`}</section>${settings}<section class="echo-battle-journal">${btn('Журнал боя','echoBattleLog',false,battleLog===f?'selected':'')}${battleLog===f?`<div class="panel log">${s.log.map(t=>`<div>${esc(LosI18n.message(t))}</div>`).join('')}</div>`:''}</section>`;
}
async function echoTransaction(action){
  if(echoBusy||!s)return;
  echoBusy=true;
  const run=()=>{
    const before=structuredClone(s);
    if(storageBytes!==localStorage.getItem(KEY)){message='Профиль обновлён в другом окне. Открой игру заново.';return;}
    const result=action();if(!result)return;
    if(!save()){s=before;message='Изменение не сохранено. Ресурсы возвращены.';return;}
    if(Array.isArray(result)){echoOpened=result;echoOpenedDust=s.echo.dust-before.echo.dust;message='';requestAnimationFrame(()=>document.querySelector('.echo-reveal')?.scrollIntoView({block:'start'}));}
  };
  try{if(navigator.locks)await navigator.locks.request(KEY,run);else run();}
  catch{message='Не удалось подтвердить сохранение.';}
  finally{echoBusy=false;render();}
}
function echoAction(k,v,rest){
  if(!k.startsWith('echo'))return false;
  if(k==='echoBattleOptions'){if(!s.fight)return true;battleOptions=battlePaused()?null:s.fight;resetBattleClock();save();}
  else if(k==='echoBattleLog'){battleLog=battleLog===s.fight?null:s.fight;}
  else if(k==='echoMode'||k==='echoEquipped'){
    const id=k==='echoEquipped'?v:null,item=s.echo.items[id];
    const mode=item?echoModel(item).slot:v;
    if(!Object.hasOwn(echoLabels,mode))return true;if(mode!=='chests')echoOpened=[];
    tab='inventory';inventoryPage='echo';echoMode=mode;echoPage=0;echoFilter='all';echoPick=id;echoFound=null;
  }else if(k==='echoRevealClose'){echoOpened=[];}else if(k==='echoPick'){echoPick=v;}
  else if(k==='echoFound'){echoFound=v;}
  else if(k==='echoFilter'){echoFilter=v;echoPage=0;echoPick=null;echoFound=null;}
  else if(k==='echoPage'){echoPage+=v==='next'?1:-1;}
  else if(k==='echoSpecial'||k==='echoSupport'){
    if(k==='echoSpecial')G.Echo.special(s,v);else G.Echo.support(s,G.Echo.secondaryPet(s));save();
  }else{
    const E=G.Echo;
    const apply={echoEquip:()=>E.equip(s,v),echoStore:()=>E.store(s,v),echoLock:()=>E.lock(s,v),echoDispose:()=>E.disposeQuote(s,v)&&confirm(LosI18n.t('confirm.dispose'))&&E.dispose(s,v),echoClaim:()=>E.claim(s),echoOpen:()=>rest.length===2&&E.open(s,rest[0],+rest[1]),echoRecycle:()=>E.recycle(s),echoSecond:()=>E.setSecond(s,v),echoPetImprove:()=>E.improvePet(s,v)}[k];
    if(apply)void echoTransaction(apply);
    return true;
  }
  render();return true;
}