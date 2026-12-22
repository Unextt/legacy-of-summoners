import { Aura } from '../items/aura.mjs';
import { extraStoneDefaults, pets, MAX_LEVEL, zones, enemies } from '../data/catalog.mjs';
import { stoneBonus } from '../items/stones.mjs';
import { blankItem } from '../data/equipment.mjs';
import { cardRank, namedBonus } from '../items/gear.mjs';
import { Talent } from '../skills/mastery.mjs';
import { races, skills, skillMaxRank, practiceStrength, practiceSavings, practiceCooldown, legendSkillScale } from '../data/skills.mjs';
import { Legend, racialSkill, growthEffects, growthOwnHeal, raceSlots } from '../skills/racial.mjs';
import { offensivePet } from '../characters/jobs.mjs';
import { petAttack } from '../pets/companions.mjs';
import { keyDefaults, petPower } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { BossCollection } from '../loot/boss.mjs';
import { castTime } from '../combat/traits.mjs';
import { maxHp, maxMp, need, attack } from '../characters/stats.mjs';
import { economyDefaults } from '../economy/trade.mjs';
import { combatAutoDefault, farmDefaults, stopFarm, huntPauseReason, repeatHunt, automaticHuntCoins } from '../offline/farm.mjs';
import { Echo } from '../items/echo.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { LivingWorld } from '../world/population.mjs';
import { WorldChat } from '../chat/world.mjs';
import { WorldEconomy } from '../economy/market.mjs';
import { WorldArena } from '../arena/arena.mjs';
import { rewardMetaDefault, offlineRewardStates, start, recordAutoEncounterGift } from '../combat/battle.mjs';
// rules

function fresh(name,r='shadow',options={}){if(!Object.hasOwn(races,r))r='shadow';const s={version:9,rifts:Rifts.blank(),echo:Echo.blank(),aura:Aura.blank(),cityStory:City.blank(),professionMastery:{},legendTalents:{},growthMastery:{},combatAuto:combatAutoDefault(),encounterMeta:encounterDefaults(),rewardMeta:rewardMetaDefault(),guildBoard:{},buyerOrders:{},...farmDefaults(),legacyProgress:false,itemSeq:1,...economyDefaults(),questState:{},clears:{},keys:keyDefaults(),bossCards:[],bossCard:null,bossCollection:BossCollection.blank(),run:null,race:r,path:null,spec:null,jlv:1,over:0,name:String(name).trim().slice(0,20)||'Странник',lv:1,xp:0,jp:0,gold:30,crystals:0,hp:100,mp:65,potions:3,cubes:0,weapon:'twig',armor:null,owned:['twig'],items:{twig:{...blankItem(),rarity:0,mastery:{}}},extraGear:{head:null,feet:null,ring:null,belt:null},up:0,armorCubes:0,ancient:0,powder:0,restore:0,skillCubes:0,ruby:0,sapphire:0,amber:0,...extraStoneDefaults(),skillCards:Object.fromEntries(Object.keys(skills).map(k=>[k,[0,0,0,0,0]])),skillEquipped:{},skill:{...Object.fromEntries(Object.keys(skills).map(k=>[k,0])),bolt:1},cards:{...Object.fromEntries(Object.keys(pets).map(k=>[k,0])),wolf:1},pets:{},activePet:null,petMode:'auto',petSeq:1,petBelt:[],petFarm:null,petPowder:0,mirror:0,tamingRank:0,kills:0,bosses:[],zone:0,boost:0,auto:false,fight:null,log:['Ты вступил на путь призывателя.'],last:Date.now()};s.hp=maxHp(s);s.mp=maxMp(s);City.unlock(s);s.livingWorld=LivingWorld.blank(s.name,s.race);s.worldChat=WorldChat.blank();s.worldEconomy=WorldEconomy.blank();s.worldArena=WorldArena.blank();if(options.starterWolf){s.cards.wolf=0;s.starterWolfPending=true;}return s;}
function note(s,t){s.log.unshift(t);s.log=s.log.slice(0,24)}
// R1.3: single hero-XP policy for all award paths, with four-level transitions.
function progressionXpFactor(lv){const bands=[[21,.90,.75],[51,.75,.60],[81,.60,.45],[111,.45,.35],[131,.35,.25]];let value=.90;for(const [at,high,low] of bands){if(lv<at-2)break;value=lv>=at+2?low:high+(low-high)*(lv-(at-2))/4;}return value;}
function gain(s,xp,fromBattle=false){if(s.lv>=MAX_LEVEL||!Number.isFinite(xp)||xp<=0)return 0;const lv=s.lv;const awarded=Math.max(1,Math.floor(xp*progressionXpFactor(lv)*(offlineRewardStates.has(s)?.5:1)));s.xp+=awarded;while(s.lv<MAX_LEVEL&&s.xp>=need(s)){s.xp-=need(s);s.lv++;s.hp=maxHp(s);s.mp=maxMp(s);note(s,`Новый уровень: ${s.lv}!`)}if(s.lv===MAX_LEVEL)s.xp=0;if(s.lv!==lv){City.scan(s);if(!fromBattle&&Math.floor(s.lv/5)>Math.floor(lv/5))heroReaction(s,'level',s.lv+' уровень');}return awarded;}
function heroReaction(s,kind,detail){if(!offlineRewardStates.has(s)&&s.worldChat&&s.livingWorld)s.worldChat=WorldChat.announce(s.worldChat,s.livingWorld,s.name,kind,detail);}
function openZone(s,i){const z=zones[i];return !!z&&s.lv>=z.lv&&(!z.requires||s.bosses.includes(z.requires))}

/* R12.5: optional online encounters, one offer per ten eligible victories. */
const encounterNames={...Object.fromEntries(Object.entries(Echo.meetings).map(([k,m])=>[k,m.name])),elite:'Редкий противник',chest:'Забытая сокровищница',shrine:'Тайное святилище'};
// Explicit allowlist: future choices, resource costs and taming cannot be auto-accepted accidentally.
const freeHuntEncounters=new Set(['elite','chest','shrine','goblin','mimic','golden','awakened','rift','keeper']);
const encounterDefaults=()=>({progress:0,pending:null,last:null});
function encounterLoad(raw){const d=encounterDefaults();if(!raw||typeof raw!=='object')return d;if(Number.isInteger(raw.progress)&&raw.progress>=0&&raw.progress<=9)d.progress=raw.progress;for(const k of ['pending','last']){const a=raw[k],e=enemies.find(e=>e.id===a?.enemy);if(a&&Object.hasOwn(encounterNames,a.kind)&&e&&!e.boss&&!e.dungeonOnly&&(k!=='last'||a.kind!=='elite'))d[k]={kind:a.kind,enemy:e.id};}return d;}
function encounterKind(roll){return roll<.15?'elite':roll<.25?'chest':roll<.30?'shrine':null;}
function maybeEncounter(s,e,f,wasRun,rng){
  if(wasRun||e.boss||e.dungeonOnly||f.tame||f.elite||s.pendingLoot||s.echo.reserve||s.encounterMeta.pending||s.lv<5||e.lv<s.lv-5||e.lv>s.lv+3)return false;
  const m=s.encounterMeta,offline=offlineRewardStates.has(s);
  if(offline){if(s.kills%10!==0)return false;}
  else{if(++m.progress<10)return false;m.progress=0;}
  const kind=(offline?null:encounterKind(rng()))||Echo.meeting(s,e);
  if(!kind)return false;
  m.pending={kind,enemy:e.id};m.last=null;
  note(s,'Случайная встреча: '+encounterNames[kind]);
  if(s.auto){
    const reason=huntPauseReason(s);if(reason){stopFarm(s,reason);return true;}
    if(!freeHuntEncounters.has(kind)||!encounterAccept(s,true)){stopFarm(s,'Обнаружена случайная встреча');return true;}
    if(s.fight){s.fight.autoEncounter=true;s.auto=true;} // Accept starts exactly the same fight as the manual button.
    else{m.last=null;repeatHunt(s,e.id);} // A free shrine/vault was credited once by encounterAccept.
    return true;
  }
  if(offline)return false;
  return true;
}
function encounterQuote(a){const e=enemies.find(e=>e.id===a?.enemy);if(!e||!Object.hasOwn(encounterNames,a?.kind))return null;if(Object.hasOwn(Echo.meetings,a.kind))return {};if(a.kind==='chest')return {gold:e.gold,ruby:1};if(a.kind==='shrine')return {skillCubes:1,armorCubes:1};return {gold:Math.floor(e.gold*.5),skillCubes:1};}
function encounterSkip(s){if(!s.encounterMeta.pending||s.fight||s.run)return false;s.encounterMeta.pending=null;return true;}
function encounterDismiss(s){s.encounterMeta.last=null;return true;}
const encounterEliteHp=e=>Math.ceil(e.hp*(e.lv<=15?5:3.1));
function encounterAccept(s,automatic=false){const a=s.encounterMeta.pending;if(!a||s.fight||s.run||s.pendingLoot)return false;const e=enemies.find(e=>e.id===a.enemy);if(!e||e.boss||e.dungeonOnly||!openZone(s,e.zone))return false;if(Object.hasOwn(Echo.meetings,a.kind)){if(!start(s,e.id))return false;Echo.applyMeeting(s,e,a.kind);s.encounterMeta.pending=null;return true;}if(a.kind==='elite'){if(!start(s,e.id))return false;s.auto=false;s.fight.elite=true;s.fight.hp=encounterEliteHp(e);s.fight.maxHp=s.fight.hp;s.encounterMeta.pending=null;note(s,'Редкий противник: '+e.name);return true;}const q=encounterQuote(a);if(!q||Object.entries(q).some(([k,n])=>!Number.isSafeInteger(s[k]+n)))return false;s.encounterMeta.pending=null;if(automatic&&a.kind==='chest')q.gold=automaticHuntCoins(s,e,q.gold);for(const [k,n] of Object.entries(q))s[k]+=n;if(automatic)recordAutoEncounterGift(s,e.id,q);s.encounterMeta.last={...a};Rifts.offer(s,'event',e.lv);note(s,encounterNames[a.kind]+': награда получена');return true;}
/* Read-only projections of existing resolve() formulas, without RNG or target defence. */

function skillPreview(s,k,rank=s.skill[k],card=cardRank(s,k)){
 const a=racialSkill(s,k);if(!a||!Number.isInteger(rank)||rank<1||rank>skillMaxRank(a)||!Number.isInteger(card)||card<0||card>5)return null;
 const z={...s,fight:null},r=practiceStrength(rank,card),H=maxHp(z),M=maxMp(z),A=attack(z),e=growthEffects(z),off=offensivePet(z),kind=z.race;
 const out={mp:Math.max(1,Math.ceil((a.mp-card-practiceSavings(a,rank))*(1-(a.legend?Talent.effect(z,'skillCost'):0)/100))),cd:practiceCooldown(a,rank),cast:castTime(z,k),rows:[]},add=(label,value,unit='')=>out.rows.push({label,value,unit});
 const dmg=(raw,magic)=>add(magic?'Магический урон до защиты и крита':'Физический урон до защиты и крита',raw*(1+Math.min(8,e.directPower)/100)+(magic?namedBonus(z,'magic')+stoneBonus(z,'magic'):0));
 const heal=n=>add('Лечение до',Math.ceil(growthOwnHeal(z,n)),' HP'),shield=n=>add('Щит до',Math.ceil(n),' HP'),sec=(l,n)=>add(l,n,' с');
 if(a.legend){const scale=legendSkillScale(rank,card),ops=a.legend,hasPet=z.pets[z.activePet],physical=ops.filter(o=>o[0]==='strike').reduce((n,o)=>n+A*o[1],0),magic=ops.filter(o=>o[0]==='magic').reduce((n,o)=>n+A*o[1],0),pet=ops.filter(o=>['pet','pair'].includes(o[0])).reduce((n,o)=>n+(hasPet?petAttack(z,z.activePet)*petPower(z)*o[1]:0)+(o[0]==='pair'&&Echo.secondaryPet(z)?petAttack(z,Echo.secondaryPet(z))*petPower(z)*o[1]*.6:0),0);
 if(magic)dmg(magic*scale*(1+Talent.effect(z,'skillPower')/100),true);if(physical)dmg(physical*scale*(1+Talent.effect(z,'skillPower')/100),false);if(pet)add('Физический урон до защиты и крита',pet*scale*(1+Talent.effect(z,'skillPower')/100)*(1+Talent.effect(z,'petStrike')/100));if(a.needsPet&&!hasPet)add('Требуется призванный питомец',null);
 for(const [op,v,t] of ops)switch(op){case 'heal':heal(H*v*scale*(1+Talent.effect(z,'support')/100));break;case 'shield':shield(H*v*scale*(1+(Talent.effect(z,'support')+Talent.effect(z,'barrier'))/100));sec('Длительность щита',6);break;case 'mana':add('Возврат MP',Math.ceil(M*v*scale),' MP');break;case 'weak':add('Снижение урона врага',28,'%');sec('Длительность',v);break;case 'slow':add('Замедление обычной цели',10,'%');sec('Длительность',v);break;case 'burn':add('Горение за тик',Legend.burnPower(z,v,scale,k),' HP');sec('Длительность',t);break;case 'bleed':add('Урон кровотечения за тик',Math.ceil(A*v*scale*(1+Talent.effect(z,'dot')/100)),' HP');sec('Длительность',t);break;case 'bond':add('Урон питомца',40,'%');sec('Длительность связи',v*scale);break;case 'petfast':sec('До ближайшей атаки питомца (не более)',.25);break;case 'fast':add('Ускоряет ближайшую автоатаку героя',null);break;case 'execute':add('Доп. урон при HP цели ≤ 40%',A*v*scale);break;case 'ignite':add('Доля оставшегося горения до защиты цели',Math.round(v*100),'%');break;case 'shatter':add('Доп. урон по замедленной цели',A*v*scale);break;case 'shieldstrike':add('Доп. урон при щите',A*v*scale);break;case 'sacrifice':add('Расход HP',Math.ceil(H*v),' HP');break;case 'leech':add('Лечение от последнего попадания',v*scale*100,'%');add('Предел лечения',Math.ceil(H*.15),' HP');break;case 'interrupt':sec('Оглушение обычной цели',v);add('Прерывает тяжёлую атаку',null);break;case 'packward':add('Защита стаи',Math.ceil(H*v*scale*(1+Talent.effect(z,'barrier')/100)),' HP');sec('Длительность защиты',6);break;}
 add('При полном классовом ресурсе: усиление масштабируемых эффектов',12+Talent.effect(z,'chargedPower'),'%');if(Talent.effect(z,'finisher'))add('Доп. бонус по цели ≤ 40% HP',Talent.effect(z,'finisher'),'%');return out;}
 if(raceSlots.includes(k)){
  switch(k){
   case 'bolt':dmg(A*(kind==='shadow'?1.5+.5*r:1.45+.45*r),kind!=='wild');if(kind==='dawn'){add('Следующая обычная атака врага: снижение',8,'%');sec('Метка света',3);}break;
   case 'drain':
    if(kind==='shadow'){dmg(A*(1+.3*r),true);add('Лечение от фактического урона',65,'%');if(z.lv>=50)add('Предел базового лечения',Math.ceil(H*.28),' HP');add('Усиление собственного лечения',Math.min(10,e.healPower),'%');}
    else if(kind==='dawn'){dmg(A*(.55+.18*r),true);heal(H*Math.min(.22,.09+.018*r));}
    else{dmg(A*(1.15+.30*r),false);heal(H*(.10+.012*r));add('Дополнительное лечение за тик',Math.ceil(growthOwnHeal(z,H*.012)),' HP');add('Число тиков (раз в секунду)',3);}
    break;
   case 'curse':
    if(kind==='wild'){add('Урон яда за тик',Math.max(1,Math.ceil(A*(.16+.045*r)*4/8)),' HP');add('Число тиков (раз в секунду)',8);add('Снижение урона врага во время яда без другого ослабления',28,'%');}
    else{add('Снижение урона врага',kind==='shadow'?28:26,'%');sec('Длительность',6+r*.5);if(kind==='shadow')add('Следующий прямой удар героя: бонус',5,'%');}break;
   case 'ward':shield(H*(kind==='dawn'?.20+.04*r:.16+.04*r));sec('Длительность нового, более сильного щита',6);if(kind==='wild'){add('Прибавка к бонусу скорости атаки (до общего лимита)',6,'%');sec('Ускорение',5);}break;
   case 'stun':sec('Оглушение обычной цели',(kind==='shadow'?1.5:kind==='dawn'?1.25:1)+r*.25);sec('Оглушение босса',1);add('Прерывает тяжёлую атаку',null);if(kind==='dawn'){add('Следующая обычная атака врага: снижение',10,'%');sec('Метка света',3);}if(kind==='wild'){add('Замедление обычной цели',12,'%');sec('После оглушения',3);}break;
  }return out;
 }
 const old=legacySkillPreview(z,k,rank,card);if(!old)return null;
 out.rows=old.rows.map(x=>({...x}));const petSkill=k==='huntcall'||a.effect==='petstrike';
 for(const x of out.rows){
  if(x.label==='Магический урон до защиты и крита'&&!petSkill){const flat=namedBonus(z,'magic')+stoneBonus(z,'magic');x.value=(x.value-flat)*(1+Math.min(8,e.directPower)/100)+flat;}
  if(x.label==='Физический урон до защиты и крита'&&!petSkill)x.value*=1+Math.min(8,e.directPower)/100;
 }
 const set=(label,value)=>{const x=out.rows.find(x=>x.label===label);if(x)x.value=value;};
 if(k==='renewal')set('Лечение до',Math.ceil(growthOwnHeal(z,H*(.23+.04*r))));
 if(k==='spiritward')set('Лечение до',Math.ceil(growthOwnHeal(z,H*(.16+.03*r))));
 if(a.effect==='heal')set('Лечение до',Math.ceil(growthOwnHeal(z,H*(a.power+.025*r))));
 if(!petSkill&&out.rows.some(x=>x.label==='Магический урон до защиты и крита'))add('Добавка от сопротивления цели (пассив)',Math.min(10,e.magicPen),'%');if(a.spec!==z.spec)return out;
 switch(k){
 case 'calamity':add('Дополнительный урон до защиты: доля сопротивления цели',8,'%');break;
 case 'renewal':add('Возврат MP (не выше 50% расхода)',Math.min(Math.floor(out.mp*.5),Math.ceil(M*.025)),' MP');break;
 case 'bastion':add('Новый усиленный щит',Math.ceil(Math.ceil(H*(.27+.04*r))*1.06),' HP');break;
 case 'frenzy':add('Бонус урона до защиты цели',4,'%');break;
 case 'huntcall':set('Длительность',10);if(off){add('Бонус к урону питомца до защиты цели при усилении',20,'%');add('Запас защиты от обычных ударов',Math.ceil(H*.08),' HP');add('Поглощение одного обычного удара до',25,'%');sec('Защита',6);}break;
 case 'spiritward':add('Доп. лечение от фактически восстановленного HP',6,'%');break;
 case 'sig_pyro':add('Горение за тик',Legend.burnPower(z,.40,1,k),' HP');add('Число тиков',3);break;
 case 'sig_frostseer':add('Замедление обычной цели',10,'%');sec('Длительность дополнительного замедления',3);break;
 case 'sig_bloodsage':add('Доп. лечение от фактического урона',5,'%');add('Предел дополнительного лечения',H*.02,' HP');break;
 case 'sig_assassin':add('Бонус к урону до защиты цели, если у неё меньше 35% здоровья',8,'%');break;
 case 'sig_templar':add('Новый усиленный щит',Math.ceil(Math.ceil(H*(a.power+.03*r))*1.05),' HP');break;
 case 'sig_ranger':add('Бонус к урону до защиты кровоточащей цели',5,'%');break;
 case 'sig_dragonmaster':sec('Усиление питомца после попадания',4);if(off){add('Бонус к урону особой атаки питомца до защиты цели',25,'%');add('Новый щит, если сильнее текущего',Math.ceil(H*.10),' HP');sec('Щит',4);}break;
 case 'sig_wardenpet':if(z.activePet){add('Запас защиты после фактического лечения',Math.ceil(H*.025),' HP');add('Поглощение обычного удара до',12,'%');sec('Защита',4);}break;
 case 'sig_soulbinder':if(z.activePet){add('Возврат MP',Math.min(Math.floor(out.mp*.5),Math.ceil(M*.025)),' MP');if(off){add('Бонус следующего прямого удара питомца',30,'%');add('Лечение от фактического урона этого удара',12,'%');add('Предел лечения',H*.05,' HP');sec('Окно эха',4);}}break;
 }return out;
}

function legacySkillPreview(s,k,rank=s.skill[k],card=cardRank(s,k)){const a=skills[k];if(!a||!Number.isInteger(rank)||rank<1||rank>skillMaxRank(a)||!Number.isInteger(card)||card<0||card>5)return null;const lv=practiceStrength(rank,card),z={...s,fight:null},hp=maxHp(z),atk=attack(z),p=z.pets[z.activePet],r={mp:Math.max(1,a.mp-card),cd:a.cd,cast:castTime(z,k),rows:[]};const add=(label,value,unit='')=>r.rows.push({label,value,unit});const damage=(raw,magic)=>add(magic?'Магический урон до защиты и крита':'Физический урон до защиты и крита',raw+(magic?namedBonus(z,'magic')+stoneBonus(z,'magic'):0));const heal=n=>add('Лечение до',Math.ceil(n),' HP');const shield=n=>add('Щит до',Math.ceil(n),' HP');const ward=n=>add('Длительность щита',n,' с');const bond=n=>{add('Усиление атак питомца',40,'%');add('Длительность',n,' с');};const petstrike=(mult,extra=undefined)=>{if(!p)add('Требуется призванный питомец',null);else damage(petAttack(z,z.activePet,extra)*mult*petPower(z),false);};if(a.effect){const pow=a.power;switch(a.effect){case 'magic':case 'physical':case 'bleed':case 'control':case 'drain':damage(atk*(pow+lv*.35),a.effect!=='physical'&&a.effect!=='bleed');if(a.effect==='bleed'){add('Кровотечение',5,' с');add('Урон кровотечения за тик',Math.max(2,Math.floor((p?.lv||1)*1.5)));}if(a.effect==='control'){add('Оглушение',1.5,' с');add('Прерывает тяжёлую атаку',null);}if(a.effect==='drain')add('Лечение от рассчитанного урона (до ограничения HP цели)',50,'%');break;case 'shield':shield(hp*(pow+.03*lv));ward(8);break;case 'heal':heal(hp*(pow+.025*lv));break;case 'petstrike':petstrike(pow+.35*lv);break;case 'bond':bond(pow+lv);break;}return r;}switch(k){case 'bolt':damage(atk*(1.5+lv*.5),true);break;case 'drain':damage(atk*(1+lv*.3),true);add('Лечение от нанесённого урона',65,'%');if(z.lv>=50)add('Предел лечения',Math.ceil(hp*.28),' HP');break;case 'curse':add('Снижение урона врага',28,'%');add('Длительность',6+lv*.5,' с');break;case 'ward':shield(hp*(.16+.04*lv));ward(6);break;case 'arcane':damage(atk*(2+lv*.55),true);break;case 'cleave':damage(atk*(1.7+lv*.4),false);break;case 'bond':bond(8+lv);break;case 'calamity':damage(atk*(2.6+lv*.6),true);break;case 'renewal':heal(hp*(.23+.04*lv));break;case 'bastion':shield(hp*(.27+.04*lv));ward(8);break;case 'frenzy':damage(atk*(2.4+lv*.5),false);break;case 'huntcall':petstrike(1.8+lv*.3,3);bond(8);break;case 'spiritward':heal(hp*(.16+.03*lv));shield(hp*.18);ward(6);break;case 'stun':add('Оглушение обычной цели',1.5+lv*.25,' с');add('Оглушение босса',1,' с');add('Прерывает тяжёлую атаку',null);break;}return r;}
export { encounterEliteHp, note, heroReaction, openZone, gain, skillPreview, fresh, encounterQuote, maybeEncounter, encounterLoad, encounterNames, encounterKind, encounterAccept, encounterSkip, encounterDismiss };
