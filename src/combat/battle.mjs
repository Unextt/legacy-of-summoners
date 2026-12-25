import { PetEvolution } from '../pets/evolution.mjs';
import { Aura } from '../items/aura.mjs';
import { Companions } from '../pets/equipment.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { fateBattleSource, fateSelect, fateSelectUniversal, fateEntropy } from '../data/fate-candidate.mjs';
import { enemies, materials, pets, gear, gearFor, stoneTypes, zones, ITEM_LIMIT } from '../data/catalog.mjs';
import { stoneBonus, stoneDropPick } from '../items/stones.mjs';
import { rarityValid, rarityNames, giveSkillCard, skillCardDropKeys, grantBatchGear, grantGear, dropQuality, namedBonus, cardRank, skillMp, syncUp, enchant, lootPoolPick } from '../items/gear.mjs';
import { skills, practiceStrength, practiceCooldown, techniqueWeight, legendSkillScale } from '../data/skills.mjs';
import { PM, Talent } from '../skills/mastery.mjs';
import { Legend, racialSkill, growthPetAction, growthHeroDamage, growthLife, passiveEnabled, raceState, RACE_CANDIDATE, growthGuard, identityBefore, growthAsPet, identityAfter, raceSlots, racialResolve, growthOwnHeal, growthRegen, growthRegenRates, growthSpeed, growthInterval, burstTick, racialTick, identityTick, secondary } from '../skills/racial.mjs';
import { summonRaw } from '../characters/jobs.mjs';
import { canLearn, skillCanTrain, skillLearnCost } from '../characters/profession.mjs';
import { PET_LIMIT, petMeta, companions } from '../data/companions.mjs';
import { petSpecies, tamingChance, grantPet, assignPet, petGain, petAttack, petSkillPower } from '../pets/companions.mjs';
import { enemyRules, bossCards, keyDefaults, dungeons, petPower } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { BossSignature } from '../loot/boss.mjs';
import { worldVictory, petRules } from '../dungeons/rooms.mjs';
import { speedPlan, normalInterval, combatTraits, autoHit, ordinaryEnemyHit } from '../combat/traits.mjs';
import { maxHp, criticalStats, magicResistance, def, attack, maxMp, ready } from '../characters/stats.mjs';
import { guildRecord, economyReward, markBattleCue, economyTick, premium } from '../economy/contracts.mjs';
import { automaticHuntCoins, xpTotal, filterDrop, stopFarm, repeatHunt, farmStopReason, farmActive, autoActions, combatAutoActive, combatAutoCast } from '../offline/farm.mjs';
import { Echo } from '../items/echo.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { openZone, note, heroReaction, gain, encounterQuote, maybeEncounter } from '../core/profile.mjs';
import { meterStart, meterSync, meterEvent, meterFinish } from '../combat/meter.mjs';
import { equipped } from '../data/equipment.mjs';
import { CardLink } from './card-links.mjs';
import { Roots } from '../dungeons/roots.mjs';
import { DungeonRetry } from '../dungeons/retry.mjs';
import { WorldBoss } from '../world/world-boss.mjs';
// rules

// V0.36. Encounters are single fights. Only victories persist.
const Dominion=(()=>{
 const names=['Пожиратель душ','Владыка хаоса','Король проклятых','Хранитель бездны','Повелитель времени','Первородный призыватель'];
 const traits=['Лечение ослаблено на 45%','Ниже 50% здоровья атакует вдвое чаще','Урон растёт каждые 8 с до +60%','Каждые 16 с на 4 с снижает прямой урон на 70%','Каждые 12 с продлевает активные перезарядки на 2 с','Каждые 6 с зверь наносит дополнительный удар'];
 const tiers=['Пробуждение','Осквернение','Катастрофа','Забвение','Вечность'];
 const drops=['cubes','armorCubes','skillCubes','powder','crystals','ancient'];
 const lootSlots=["weapon","armor","head","feet","ring","belt"],lootNames=["оружие","броня","шлем","обувь","кольцо","пояс"];
 const labels=['Кубы оружия','Кубы брони','Кубы навыков','Порошок','Кристаллы','Древние кубы'];
 const blank=()=>({lands:Array(14).fill(0),lords:Array(6).fill(0),floor:0,marks:{}});
 const get=s=>s.dominion||blank();
 const open=s=>s.lv===150&&!!s.clears.eternalTrial;
 const slots=s=>[...equipped(s).filter(k=>s.items[k]?.rarity>=4&&!s.items[k].broken),...new Set(Object.values(s.companions?.worn||{}).flatMap(x=>Object.values(x)))];
 function restore(s,x){
  if(x===undefined)return true;
  const list=(a,n)=>Array.isArray(a)&&a.length===n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<=5);
  if(!x||!list(x.lands,14)||!list(x.lords,6)||!Number.isSafeInteger(x.floor)||x.floor<0||!x.marks||typeof x.marks!=='object'||Array.isArray(x.marks))return false;
  const marks={};
  for(const [k,v] of Object.entries(x.marks)){
   if(!['strike','guard'].includes(v))return false;
   if(Object.hasOwn(s.items,k)||Object.hasOwn(s.companions?.bag||{},k))marks[k]=v;
  }
  s.dominion={lands:x.lands,lords:x.lords,floor:x.floor,marks};return true;
 }
 function allowed(s,m,i,t){
  const d=get(s);
  if(!open(s)||s.fight||s.run||s.auto||s.offlineTarget||!Number.isInteger(i)||!Number.isInteger(t)||t<1||t>5)return false;
  if(m==='land')return i>=0&&i<14&&d.lands[i]>=t-1&&(!i||d.lands[i-1]>=t)&&(! (t>1)||d.lords.every(v=>v>=t-1));
  if(m==='elite')return i>=0&&i<14&&d.lands[i]>=t;
  if(m==='lord')return i>=0&&i<6&&d.lands[[1,3,5,7,10,13][i]]>=t;
  return m==='deep'&&i===d.floor+1&&t===1&&d.lords.every(v=>v>=1);
 }
 function encounter(m,i,t){
  const deep=m==='deep',lord=m==='lord',landElite=m==='elite',z=deep?(i-1)%14:lord?[2,5,8,11,12,13][i]:i;
  const boss=!landElite&&(!deep||i%10===0),elite=landElite||deep&&!boss&&i%5===0;
  const e=enemies.find(a=>a.zone===z&&!a.dungeonOnly&&!!a.boss===boss);
  if(!e)return null;
  const scale=deep?1+i*.035:1+(t-1)*.32;
  const trait=lord?i:deep?Math.floor((i-1)/5)%6:(i+t-1)%6;
  const dom={m,i,t,trait,name:lord?names[i]:deep?'Бездна '+i+' · '+(elite?'Элита · ':'')+e.name:(elite?'Пробуждённая элита · ':'Пробуждённый · ')+e.name,
   atk:Math.round((lord?1820:deep&&!boss?950:1420)*(lord?(1.05+.014*i)+(Math.sqrt(scale)-(1.05+.014*i))*(t===1?0:.45):Math.sqrt(scale))*(deep&&elite?1.45:landElite?.86:1)*(lord?1+i*.035:m==='land'?1+.035*(t-1)+.004*i:1))};
  const hp=Math.round((lord?420000*(1+(.5+.1*i)/scale):deep?(boss?365000:elite?205000:105000):landElite?220000+i*3500:470000+i*10000)*scale*(lord?1+i*.1:1));
  if(!Number.isSafeInteger(hp)||!Number.isSafeInteger(dom.atk))return null;
  return {e,dom,hp};
 }
 function enter(s,m,i,t){
  if(!allowed(s,m,i,t))return false;
  const a=encounter(m,i,t);if(!a)return false;
  const zone=s.zone;if(!beginFight(s,a.e.id,false,false,undefined,true))return false;s.zone=zone;
  const f=s.fight;f.dom=a.dom;f.hp=f.maxHp=a.hp;note(s,a.dom.name+' · '+traits[a.dom.trait]);return true;
 }
 function validFight(s,f){
  if(!f?.dom)return true;
  const {m,i,t}=f.dom;
  if(!allowed(s,m,i,t)||f.tame||f.mirror||f.elite||f.echoMeeting||f.riftPhase)return false;
  const a=encounter(m,i,t);
  return !!a&&f.id===a.e.id&&f.maxHp===a.hp&&f.hp<=a.hp&&Object.keys(a.dom).every(k=>f.dom[k]===a.dom[k])&&Object.keys(f.dom).length===Object.keys(a.dom).length;
 }
 function awaken(s,k,v){
  if(!open(s)||s.fight||s.run||s.auto||s.ancient<5||!slots(s).includes(k)||!['strike','guard'].includes(v)||get(s).marks[k]===v)return false;
  (s.dominion??=blank()).marks[k]=v;s.ancient-=5;return true;
 }
 function power(s,v,id){
  if(!s.dominion)return 0;
  const keys=id?Object.values(s.companions?.worn[id]||{}):equipped(s).filter(k=>!s.items[k]?.broken);
  return Math.min(3,keys.filter(k=>s.dominion.marks[k]===v).length);
 }
 // Reward preview and award use the same pool, quantities and probability.
 function lootQuote(s,m,i,t){
  if(!['land','elite','lord','deep'].includes(m)||!Number.isInteger(i)||!Number.isInteger(t)||t<1||t>5||(m==='deep'?(i<1||t!==1):i<0||i>=(m==='lord'?6:14)))return null;
  const d=get(s),deep=m==='deep',lord=m==='lord',elite=m==='elite',first=!deep&&!elite&&(lord?d.lords:d.lands)[i]<t;
  const key=lord?'ancient':deep?'crystals':drops[i%6],n=lord?2*t:deep?i%10?1:10:t;
  const slot=deep?null:lootSlots[i%6],pool=deep?[]:Object.keys(gear).filter(k=>gear[k].lv>=135&&gear[k].lv<=150&&gear[k].slot===slot&&!gear[k].dropOnly&&!gear[k].fate);
  return {key,n,gold:Math.round((elite?900:1800)*t*Aura.factor(s.aura,'gold')),jp:(elite?150:300)*t,slot,pool,chance:deep?0:first?100:lord?50:elite?30:45,repeatChance:deep?0:lord?50:elite?30:45,aura:deep?({25:'abyss',50:'death',100:'fracture'})[i]||null:null};
 }
 function award(s,x,rng){
  const q=lootQuote(s,x.m,x.i,x.t),d=s.dominion??=blank(),deep=x.m==='deep',lord=x.m==='lord',elite=x.m==='elite';
  if(deep)d.floor=x.i;else if(!elite){const a=lord?d.lords:d.lands;a[x.i]=Math.max(a[x.i],x.t);}
  const {key,n,aura}=q;
  s[key]+=n;s.gold+=q.gold;s.jp+=q.jp;
  let gearDrop=null;
  if(!deep&&(q.chance===100||rng()<q.chance/100)){
   const model=lootPoolPick(q.pool,rng());if(model){const item=grantGear(s,model,rng,true,{lv:150,boss:!elite,elite});gearDrop={model,status:item?'kept':s.pendingLoot?'pending':'full',rarity:dropQuality.get(s)??0};if(item)note(s,'Добыча: '+gearFor(item).name);}
  }
  if(aura&&!s.aura.owned.includes(aura))s.aura.owned.push(aura);
  note(s,x.name+' · '+labels[drops.indexOf(key)]+' +'+n+(aura?' · '+Aura.catalog[aura].name:''));
  return gearDrop;
 }
 return {get,open,restore,names,traits,tiers,labels,lootNames,allowed,enter,award,lootQuote,describe:(m,i,t)=>encounter(m,i,t)?.dom,slots,awaken,power,validFight};
})();

function start(s,id,tame=false,mirror=false,cardRank=undefined){if(s.run||enemies.find(e=>e.id===id)?.dungeonOnly)return false;return beginFight(s,id,tame,mirror,cardRank);}
function beginFight(s,id,tame=false,mirror=false,cardRank=undefined,dominion=false){if((s.pendingLoot&&!Roots.active(s)||s.echo.reserve)&&s.run?.phase!=='surge')return false;const e=enemies.find(x=>x.id===id);if(!e||(!dominion&&!s.run&&!openZone(s,e.zone))||s.fight||s.hp<=0||(tame&&(!e.pet||!s.cards[e.pet]||Object.keys(s.pets).length>=PET_LIMIT||mirror&&s.mirror<1)))return false;const echoTameRank=tame?Echo.nextCard(s,e.pet,cardRank):0;if(echoTameRank<0)return false;if(dominion!=='worldBoss'&&s.guardRetryAdvice==='visible')s.guardRetryAdvice='seen';if(tame){s.cards[e.pet]--;if(mirror)s.mirror--;}if(!s.run)s.zone=e.zone;s.fight={id,hp:e.hp,elapsed:0,...(echoTameRank?{echoTameRank}:{}),cd:Object.fromEntries(Object.keys(skills).map(k=>[k,0])),tame,mirror:!!(tame&&mirror),heroNext:1,enemyNext:enemyRules[id][0],petNext:1,petCd:0,casting:null,effects:{weak:0,stun:0,bleed:0,ward:0,bond:0},shield:0,bleedNext:1,bossNext:7,telegraph:0,potionCd:0};Roots.start(s,e);note(s,dominion==='worldBoss'?'Испытание мирового босса':`${tame?'Приручение':'Бой'}: ${e.name}`);BossSignature.start(s);meterStart(s);return true;}
const rewardReports=new WeakMap();
const rewardMetaDefault=()=>({notify:'all',wins:0,autoWins:0,offlineWins:0,values:{xp:0,jp:0,gold:0,crystals:0,souls:0,levels:0},history:[]});
function rewardDom(raw){if(!raw||!['land','elite','lord','deep'].includes(raw.m)||!Number.isSafeInteger(raw.i)||!Number.isInteger(raw.t)||raw.t<1||raw.t>5)return null;const limit=raw.m==='lord'?6:14;if(raw.m==='deep'?(raw.i<1||raw.i>1000000||raw.t!==1):(raw.i<0||raw.i>=limit))return null;return {m:raw.m,i:raw.i,t:raw.t};}
function rewardRift(raw){return raw&&Number.isInteger(raw.tier)&&raw.tier>=0&&raw.tier<=7&&Object.hasOwn(Rifts.themes,raw.theme)?{theme:raw.theme,tier:raw.tier,...(Number.isSafeInteger(raw.stoneId)&&raw.stoneId>0?{stoneId:raw.stoneId}:{}),...(typeof raw.legend==='string'&&Object.hasOwn(Rifts.legendary,raw.legend)?{legend:raw.legend,...(raw.legendMarks===1?{legendMarks:1}:{})}:{})}:null;}
function rewardMetaLoad(raw){const d=rewardMetaDefault();if(!raw||typeof raw!=='object')return d;const nn=n=>Number.isSafeInteger(n)&&n>=0?n:0;d.notify=['all','rare','off'].includes(raw.notify)?raw.notify:'all';for(const k of ['wins','autoWins','offlineWins'])d[k]=nn(raw[k]);d.autoWins=Math.min(d.wins,d.autoWins);d.offlineWins=Math.min(d.autoWins,d.offlineWins);for(const k of Object.keys(d.values))d.values[k]=nn(raw.values?.[k]);const catalog={resource:{potions:1,mirror:1,petPowder:1,...materials},card:pets,skill:skills,boss:bossCards,pet:pets,companion:Companions.models,gear,key:keyDefaults(),chest:Echo.chest,auraChest:{elemental:1},echoItem:Echo.catalog,echoEssence:{essence:1},echoCard:Object.fromEntries(Object.keys(pets).flatMap(id=>[1,2,3].map(q=>[id+'~'+q,1]))),riftStone:Object.fromEntries(Object.keys(Rifts.themes).flatMap(id=>Array.from({length:8},(_,t)=>Array.from({length:6},(_,r)=>[id+'~'+t+'~'+r,1])).flat()))};if(Array.isArray(raw.history))for(const h of raw.history.slice(0,50)){if(!h||!enemies.some(e=>e.id===h.enemy)||!Array.isArray(h.items))continue;const items=h.items.slice(0,32).filter(x=>x&&typeof x.type==='string'&&typeof x.id==='string'&&Object.hasOwn(catalog,x.type)&&Object.hasOwn(catalog[x.type],x.id)&&['kept','sold','full','returned','pending','dismantled'].includes(x.status)&&nn(x.count)>0).map(x=>({type:x.type,id:x.id,count:x.count,status:x.status,...(x.type==='gear'&&rarityValid(x.rarity)?{rarity:x.rarity}:{}),...(x.type==='gear'&&Roots.rewardMatches(x.id,x.roots)?{roots:{tier:x.roots.tier,slot:x.roots.slot,...(x.roots.dungeon?{dungeon:x.roots.dungeon}:{})}}:{}),...(x.type==='riftStone'&&nn(x.stoneId)>0?{stoneId:x.stoneId}:{})}));const dom=rewardDom(h.dom),rift=rewardRift(h.rift);if(items.length||dom||rift){d.history.push({enemy:h.enemy,mode:['manual','auto','offline'].includes(h.mode)?h.mode:'manual',items,...(dom?{dom}:{}),...(rift?{rift}:{}),...(dom||rift?{values:Object.fromEntries(Object.keys(d.values).map(k=>[k,nn(h.values?.[k])]))}:{})});}}return d;}
const offlineRewardStates=new WeakSet();
// BATTLE.VFX.3: optional, transient observer. No state, RNG, time or save writes.
const vfxObservers=new WeakMap();
function vfxObserve(s,on=true){if(!s)return;if(!on){vfxObservers.delete(s);return;}if(!vfxObservers.has(s))vfxObservers.set(s,{events:[]});}
function vfxDrain(s){const q=vfxObservers.get(s);if(!q)return [];const out=q.events;q.events=[];return out;}
function vfxEvent(s,f,type,detail={}){
 if(!f)return;
 const q=vfxObservers.get(s),c=meterStart(s)?.context||{};
 const event={fight:f,elapsed:f.elapsed,type,source:c.source||'hero',skillId:c.skillId||null,speciesId:c.speciesId||null,...detail};
 meterEvent(s,f,event);
 if(!q||offlineRewardStates.has(s))return;
 if(q.events.length>=32)q.events.shift();
 q.events.push(event);
}
// Observation only: some completed active skills restore MP or change combat
// timing/status without an existing hit/shield event. Snapshot only while the
// live UI is observing: do not touch cooldowns, RNG, saved fight data or log.
function visualAbilitySnapshot(s,f){
 const r=f.racial||{};
 return [s.mp,f.packWard||0,f.packWardLeft||0,f.huntWard||0,f.huntWardLeft||0,
   f.identityBurn||0,f.identityBurnDmg||0,f.identitySlow||0,r.slow||0,
   r.poison||0,r.poisonDmg||0,r.haste||0,r.hot||0,f.heroNext,f.petNext];
}
function visualAbilityDiff(s,f,prior){
 const q=visualAbilitySnapshot(s,f);
 return {
  mana:Math.max(0,q[0]-prior[0]),
  protection:q[1]>prior[1]||q[1]>0&&q[2]>prior[2]||q[3]>prior[3]||q[3]>0&&q[4]>prior[4],
  burn:q[5]>prior[5]||q[5]>0&&q[6]>prior[6],
  slow:q[7]>prior[7]||q[8]>prior[8],
  poison:q[9]>prior[9]||q[9]>0&&q[10]>prior[10],
  renewal:q[12]>prior[12],
  tempo:q[11]>prior[11]||q[13]<prior[13],
  petTempo:q[14]<prior[14]
 };
}
function vfxAction(s,f,context,fn,success){
 if(!f)return fn();
 const visualBefore=context.heroAction&&vfxObservers.has(s)&&!offlineRewardStates.has(s)?visualAbilitySnapshot(s,f):null;
 const m=meterStart(s),previous=m.context,hp=s.hp,enemyHp=f.hp,shield=f.shield,ward=f.effects.ward,telegraph=f.telegraph,effects={...f.effects},fateLifeBefore=f.growthLifeUsed||0,fateLifeSecond=f.growthLifeSecond,fateExtraHp=FateCombat.healed(f);
 m.context=context;
 try{
  const result=fn();
  if(success(result)){
   const {rng:actionRng,heroAction,paid,started,...cueContext}=context;
   const abilityVisual=visualBefore&&s.fight===f?visualAbilityDiff(s,f,visualBefore):null;
   vfxEvent(s,f,'skill',{...cueContext,target:context.source,...(abilityVisual?{abilityVisual}:{})});
   if(s.fight===f){
    const lifeGain=Math.max(0,(f.growthLifeUsed||0)-(f.growthLifeSecond===fateLifeSecond?fateLifeBefore:0));FateCombat.support(s,f,hp+lifeGain+FateCombat.healed(f)-fateExtraHp,shield,true,context.source==='pet'?s.activePet:context.source==='pet2'?Echo.secondaryPet(s):null);
    Echo.wingAct(s,'action',{...context,hp,shield,telegraph,bond:effects.bond||0,weak:effects.weak||0,leech:lifeGain,hit:f.hp<enemyHp});
    if(s.hp>hp)vfxEvent(s,f,'heal',{target:'hero',amount:s.hp-hp});
    if(f.shield>shield||f.effects.ward>ward)vfxEvent(s,f,'shield',{target:'hero',amount:Math.max(0,f.shield-shield)});
    for(const [key,value] of Object.entries(f.effects))if(value>(effects[key]||0)&&key!=='ward')vfxEvent(s,f,'status',{target:['weak','stun','bleed','r13Frost'].includes(key)?'enemy':'hero',status:key});
    if(telegraph>0&&!f.telegraph){if(context.source==='hero')FateCombat.interrupted(s,f);vfxEvent(s,f,'bossInterrupt',{target:'enemy'});}
    if(paid&&heroAction)FateCombat.cast(s,f);
    if(heroAction){const q=PetEvolution.ensure(s);if(q)PetEvolution.onHeroAction(s,q,{skill:context.skillId,paid,started,damage:Math.max(0,enemyHp-f.hp),hit:f.hp<enemyHp,interrupt:telegraph>0&&!f.telegraph},actionRng);}
   }
  }
  return result;
 }finally{m.context=previous}
}
function isValuableReward(x){return ['kept','pending'].includes(x.status)&&(x.type==='boss'||x.type==='companion'||['chest','auraChest','echoItem','echoCard','riftStone'].includes(x.type)||x.type==='gear'&&(gearFor(x.id)?.dropOnly||x.rarity>=2)||['card','pet'].includes(x.type)&&['Редкий','Исключительный','Легендарный','Мифический'].includes(petMeta[x.id]?.tier));}
function rememberReward(s,last){const m=s.rewardMeta;const offline=offlineRewardStates.has(s);m.wins=Math.min(Number.MAX_SAFE_INTEGER,m.wins+1);if(last.mode==='auto')m.autoWins=Math.min(Number.MAX_SAFE_INTEGER,m.autoWins+1);if(offline)m.offlineWins=Math.min(Number.MAX_SAFE_INTEGER,m.offlineWins+1);for(const k of Object.keys(m.values))m.values[k]=Math.min(Number.MAX_SAFE_INTEGER,m.values[k]+Math.max(0,last.values[k]||0));if(last.items.length||last.dom||last.rift){m.history.unshift({enemy:last.enemy,mode:offline?'offline':last.mode,items:last.items.map(x=>({...x})),...(last.dom?{dom:{...last.dom}}:{}),...(last.rift?{rift:{...last.rift}}:{}),...(last.dom||last.rift?{values:{...last.values}}:{})});m.history.length=Math.min(50,m.history.length);}}

const rewardCurrencies=['gold','jp','crystals','souls'];
const rewardMaterials=['potions',...Object.keys(materials),'mirror','petPowder'];
function rewardSnapshot(s){return {xp:xpTotal(s),lv:s.lv,echo:{...s.echo.received},chests:{...s.echo.chests},auraChests:s.aura?.chests||0,echoItems:{...s.echo.items},echoReserve:s.echo.reserve,echoConverted:Echo.takeConverted(s),echoCards:Object.fromEntries(Object.entries(s.echo.cards).map(([k,a])=>[k,[...a]])),riftStones:new Set(s.rifts.stones.map(x=>x.id)),values:Object.fromEntries([...rewardCurrencies,...rewardMaterials].map(k=>[k,s[k]||0])),cards:{...s.cards},skillCards:Object.fromEntries(Object.entries(s.skillCards).map(([k,a])=>[k,a[0]])),bossCards:new Set(s.bossCards),bossCopies:{...s.bossCollection.copies},pets:new Set(Object.keys(s.pets)),keys:{...s.keys}};}
function rewardReport(s){return rewardReports.get(s)||null;}
function clearRewardReport(s){rewardReports.delete(s);}
function recordReward(s,before,e,f,gearDrop,refund,wasRun,wasAuto){const after=rewardSnapshot(s),values=Object.fromEntries(rewardCurrencies.map(k=>[k,after.values[k]-before.values[k]]));values.xp=after.xp-before.xp;values.levels=after.lv-before.lv;const items=[];const add=(type,id,count,status='kept')=>{if(count>0)items.push({type,id,count,status});};for(const k of rewardMaterials)add('resource',k,after.values[k]-before.values[k]);for(const k of Object.keys(pets)){let enhanced=0;for(let q=1;q<=3;q++){const n=Math.max(0,(after.echoCards[k]?.[q-1]||0)-(before.echoCards[k]?.[q-1]||0)-(refund&&k===e.pet&&f.echoTameRank===q?1:0));enhanced+=n;add('echoCard',k+'~'+q,n);}add('card',k,after.cards[k]-before.cards[k]-(refund&&k===e.pet?1:0)-enhanced);}for(const k of Object.keys(skills))add('skill',k,after.skillCards[k]-before.skillCards[k]);for(const k of after.bossCards)add('boss',k,before.bossCards.has(k)?(after.bossCopies[k]||0)-(before.bossCopies[k]||0):1);for(const k of after.pets)if(!before.pets.has(k))add('pet',petSpecies(s,k),1);for(const k of Object.keys(after.keys))add('key',k,after.keys[k]-before.keys[k]);for(const k of Object.keys(Echo.chest))add('chest',k,after.chests[k]-before.chests[k]);add('auraChest','elemental',after.auraChests-before.auraChests);for(const [id,x] of Object.entries(after.echoItems))if(!Object.hasOwn(before.echoItems,id))add('echoItem',x.model,1);if(after.echoReserve&&after.echoReserve!==before.echoReserve)add('echoItem',after.echoReserve.model,1,'pending');for(const x of after.echoConverted)add('echoItem',x.model,1,x.status);add('echoEssence','essence',after.echo.essence-before.echo.essence);for(const x of s.rifts.stones)if(!before.riftStones.has(x.id))items.push({type:'riftStone',id:x.theme+'~'+x.tier+'~'+x.rarity,count:1,status:'kept',stoneId:x.id});if(f.companionDrop)add('companion',f.companionDrop,1);if(gearDrop)items.push({type:'gear',id:gearDrop.model,count:1,status:gearDrop.status,rarity:gearDrop.rarity,...(gearDrop.roots?{roots:gearDrop.roots}:{})});for(const a of gearDrop?.extra||[])items.push({type:'gear',id:a.model,count:1,status:a.status,rarity:a.rarity});if(gearDrop?.rare)items.push({type:'gear',id:gearDrop.rare.model,count:1,status:gearDrop.rare.status,rarity:gearDrop.rare.rarity});if(refund)add(f.echoTameRank?'echoCard':'card',f.echoTameRank?e.pet+'~'+f.echoTameRank:e.pet,1,'returned');const rift=wasRun?.kind==='rift'?rewardRift({...wasRun.stone,...(wasRun.ruleset?{stoneId:wasRun.stone.id}:{}),...(wasRun.stone.legend?{legendMarks:s.rifts.last?.loot?.legendMarks}:{})}):null,mode=wasAuto&&(rift||!wasRun&&!e.boss&&!f.tame)?'auto':'manual';const echo=Object.fromEntries(Object.entries(after.echo).map(([k,n])=>[k,n-before.echo[k]]));const last={enemy:e.id,mode,values,items,echo,...(f.starterWolf?{starterWolf:f.starterWolf}:{}),...(f.dom?{dom:rewardDom(f.dom)}:{}),elite:!!f.elite,tame:!!f.tame,dungeon:wasRun?.id||null,cleared:!!wasRun&&(!s.run||wasRun.kind==='rift'&&s.run.phase==='decision'),...(rift?{rift}:{})};let prev=rewardReports.get(s),session=prev?.session||null;if(mode==='auto'){const offline=offlineRewardStates.has(s);if(!session||(rift?!session.rift||session.offline!==offline:session.rift||session.enemy!==e.id))session={enemy:e.id,wins:0,values:Object.fromEntries(Object.keys(values).map(k=>[k,0])),items:[],...(rift?{rift:true,offline}:{})};session.wins++;for(const k of Object.keys(values))session.values[k]+=values[k];for(const x of items){const old=session.items.find(a=>a.type===x.type&&a.id===x.id&&a.status===x.status&&a.rarity===x.rarity&&a.stoneId===x.stoneId);if(old)old.count+=x.count;else session.items.push({...x});}}if(!f.dom&&!rift)guildRecord(s,last,e);rememberReward(s,last);rewardReports.set(s,{last,session});if(!f.dom&&!rift)reactToReward(s,last,before,e);}
// The guardian win gets one history row. On a manual bank or wager win,
 // append the payout to that row even if the decision was reloaded.
// A free encounter is not another kill. Append the actual credited gift to the hunt
// that opened it, including small normalized coin awards, without incrementing victories.
function recordAutoEncounterGift(s,enemy,gift){
 const {last,session}=rewardReport(s)||{};
 if(last?.mode!=='auto'||last.enemy!==enemy||session?.enemy!==enemy)return;
 const m=s.rewardMeta,entry=last.items.length?m.history[0]:null;
 if(gift.gold){last.values.gold+=gift.gold;session.values.gold+=gift.gold;m.values.gold=Math.min(Number.MAX_SAFE_INTEGER,m.values.gold+gift.gold);}
 const add=(arr,id,count)=>{const a=arr.find(x=>x.type==='resource'&&x.id===id&&x.status==='kept');if(a)a.count+=count;else arr.push({type:'resource',id,count,status:'kept'});};
 for(const [id,n] of Object.entries(gift))if(id!=='gold'&&n>0){add(last.items,id,n);add(session.items,id,n);if(entry)add(entry.items,id,n);}
 if(!entry&&last.items.length){m.history.unshift({enemy,mode:offlineRewardStates.has(s)?'offline':'auto',items:last.items.map(x=>({...x}))});m.history.length=Math.min(50,m.history.length);}
}
function recordRiftStake(s,stoneId,count){
 if(count<=0)return;
 const item={type:'resource',id:'cubes',count,status:'kept'};
 const history=s.rewardMeta.history.find(x=>x.rift?.stoneId===stoneId);
 if(history&&!history.items.some(x=>x.type==='resource'&&x.id==='cubes'))history.items.unshift({...item});
 const last=rewardReports.get(s)?.last;
 if(last?.rift?.stoneId===stoneId&&!last.items.some(x=>x.type==='resource'&&x.id==='cubes'))last.items.unshift({...item});
}
function reactToReward(s,last,before,e){
 if(offlineRewardStates.has(s))return;
 const pet=last.items.find(x=>x.type==='pet'&&x.status==='kept'),rare=last.items.find(x=>x.status==='kept'&&isValuableReward(x));
 if(pet)heroReaction(s,'tame',pets[pet.id].name);
 else if(last.tame)heroReaction(s,'tameFail',pets[e.pet].name);
 else if(rare){const name=rare.type==='companion'?Companions.models[rare.id].name:rare.type==='gear'?gearFor(rare.id).name+' ('+rarityNames[rare.rarity||0]+')':rare.type==='boss'?bossCards[rare.id].name:rare.type==='chest'?Echo.chest[rare.id].name:rare.type==='auraChest'?Aura.chest.name:rare.type==='echoItem'?Echo.catalog[rare.id].name:rare.type==='echoCard'?'карта '+pets[rare.id.split('~')[0]].name:rare.type==='riftStone'?'камень разлома «'+Rifts.themes[rare.id.split('~')[0]].name+'»':'карта '+pets[rare.id].name;heroReaction(s,'loot',name);}
 else if(Math.floor(s.lv/5)>Math.floor(before.lv/5))heroReaction(s,'level',s.lv+' уровень');
 else if(last.cleared)heroReaction(s,'win',dungeons[last.dungeon].name);
 else if(e.boss||last.elite||s.kills%25===0)heroReaction(s,'win',e.name);
}
const CITY_POTION_DROP=.12;
// Same reward path for online and offline victories; exposed for deterministic QA.
function battleGearReward(s,e,f,rewardRun,heroLevel,rng,luck=Echo.lootBias(s,e,f)){
 const result=baseBattleGearReward(s,e,f,rewardRun,heroLevel,rng,luck);
 if(!result||rewardRun?.gearRolls!==3||f.hp>0||f.tame||f.elite||!s.run||s.run.id!==rewardRun.id||s.run.room!==rewardRun.room)return result;
 const id=rewardRun.id,rooms=dungeons[id]?.rooms;
 if(!rooms||rewardRun.room!==rooms.length-1||rooms.at(-1)!==e.id)return result;
 // A rare FATE proc occupies one bonus slot, never a fourth item. Its
 // original chance is not rerolled. The other rolls may be any hero slot.
 const plan=Roots.contract(rewardRun),level=plan?Roots.tierInfo(id,plan.tier).max:e.lv;
 const list=plan?Roots.slots.flatMap(slot=>Roots.models(plan.tier,slot,id)):
   Object.keys(gear).filter(k=>k!=='twig'&&!gear[k].fate&&!gear[k].dropOnly&&gear[k].lv<=level&&gear[k].lv>=Math.max(1,level-18));
 for(let i=result.rare?1:0;i<2&&list.length;i++){
  const draw=key=>fateEntropy(s,'dungeon',level,id,s.kills,'extra-gear-'+i+'-'+key);
  if(draw('check')>=.35)continue;
  const model=lootPoolPick(list,draw('model'));
  (result.extra??=[]).push(grantBatchGear(s,model,()=>draw('affix'),{...e,lv:level,kind:'dungeon',luck,relevant:heroLevel-level<=14}));
 }
 return result;
}
function baseBattleGearReward(s,e,f,rewardRun,heroLevel,rng,luck){
 const universal=!rewardRun||rewardRun.fateLoot===1,select=universal?fateSelectUniversal:fateSelect;
 const targeted=Roots.award(s,rewardRun,e,f,rng,luck);
 if(targeted){
  // The chosen slot is an independent guarantee; keep it even if FATE drops.
  if(universal||Roots.keepsRare(rewardRun.id)){
   const fate=select(s,'dungeon',e.lv,rewardRun.id,s.kills,heroLevel,luck);
   if(fate){
    const affix=universal?()=>fateEntropy(s,'dungeon',e.lv,rewardRun.id,s.kills,'affix'):rng;
    const id=grantGear(s,fate.id,affix,true,{...e,kind:'dungeon',luck,relevant:heroLevel-e.lv<=14});
    targeted.rare={model:fate.id,status:id?'kept':s.pendingLoot?'pending':'full',rarity:dropQuality.get(s)??0};
    if(id)note(s,'Добыча: '+gearFor(id).name);
   }
  }
  return targeted;
 }
 if(Roots.active(s)&&s.pendingLoot)return null;
 const fateSource=fateBattleSource(e,f,rewardRun,dungeons),fateEvent=rewardRun?.id||e.id;
 const fate=fateSource&&select(s,fateSource,e.lv,fateEvent,s.kills,heroLevel,luck);
 const source={...e,kind:fateSource||(f.elite?'elite':rewardRun?'dungeon':'normal'),luck,relevant:heroLevel-e.lv<=14};
 let rewardGear=null;
 if(e.boss||rng()<.10){
  const list=Object.keys(gear).filter(k=>k!=='twig'&&!gearFor(k).fate&&gearFor(k).lv<=e.lv&&(e.lv<=15||gearFor(k).lv>=Math.max(10,e.lv-13))&&(!gearFor(k).dropOnly||e.id==='dragon'));
  const legacy=e.id==='eternalTrialBoss'&&rng()<.20?'eternal_relic':e.id==='dragon'&&!s.owned.includes('relic')?'relic':lootPoolPick(list,rng());
  const normalFate=!fateSource&&!f.tame&&!f.echoMeeting&&!rewardRun&&!e.boss&&!e.dungeonOnly?select(s,'normal',e.lv,e.id,s.kills,heroLevel,luck):null;
  const selected=fate||normalFate,k=selected&&!gearFor(legacy)?.dropOnly?selected.id:legacy;
  if(k){
   const id=grantGear(s,k,rng,true,source);
   rewardGear={model:k,status:id?'kept':s.pendingLoot?'pending':'full',rarity:dropQuality.get(s)??0};
   if(id){note(s,'Добыча: '+gearFor(k).name);if(filterDrop(s,id,e,f))rewardGear.status='sold';}
  }
 }
 if(fate&&!rewardGear){
  const k=fate.id,id=grantGear(s,k,()=>fateEntropy(s,fateSource,e.lv,fateEvent,s.kills,'affix'),true,source);
  rewardGear={model:k,status:id?'kept':s.pendingLoot?'pending':'full',rarity:dropQuality.get(s)??0};
  if(id)note(s,'Добыча: '+gearFor(k).name);
 }
 return rewardGear;
}
// Only newly created player profiles opt in; normal drops and taming stay unchanged.
function starterWolfReward(s,e,f,run){
 if(s.starterWolfPending!==true||e.id!=='wolf'||f.hp>0||run||f.tame||f.elite||f.echoMeeting)return;
 if(Object.keys(s.pets).some(id=>petSpecies(s,id)==='wolf')){delete s.starterWolfPending;return;}
 const id=grantPet(s,'wolf');
 if(!id)return;
 delete s.starterWolfPending;
 f.starterWolf=!s.activePet&&assignPet(s,id,'active')?'active':'reserve';
}
function win(s,rng=Math.random){
if(s.fight?.worldBoss){WorldBoss.bank(s.fight);return;}
if(s.fight?.dom){const f=s.fight,x=f.dom,e=enemies.find(a=>a.id===f.id),before=rewardSnapshot(s);meterFinish(s,'Победа');vfxEvent(s,f,'result',{clip:'win'});s.fight=null;s.auto=false;const gearDrop=Dominion.award(s,x,rng);recordReward(s,before,e,f,gearDrop,false,null,false);return;}const f=s.fight,e=enemies.find(x=>x.id===f.id);
if(Rifts.active(s)){
 const run=s.run,row=Rifts.current(s),finished=row?.kind==='boss'&&run.phase!=='surge',before=finished?rewardSnapshot(s):null,auto=s.rifts.auto;
 if(row?.form==='keeper')meterFinish(s,'Появилось эхо');
 else if(row?.form==='relayFirst'||row?.form==='relaySecond')meterFinish(s,'Смена дозора');
 else if(row?.form!=='pursuit'){meterFinish(s,'Победа');vfxEvent(s,f,'result',{clip:'win'});}
 Rifts.victory(s);
 // Intermediate rooms have no crate/drop payout. The completed rift uses the
 // rewards already granted by its existing deterministic loot path, never a new roll.
 if(before){const loot=s.rifts.last.loot;
  if(loot.companion)f.companionDrop=loot.companion;
  const gear=loot.gear?{model:loot.gear,status:loot.gearStatus,rarity:loot.gearRarity,extra:loot.extraGear}:null;
  recordReward(s,before,e,f,gear,false,run,auto);
 }
 return;
}
const meeting=Echo.meetings[f.echoMeeting];
if(meeting?.waves&&f.echoWave<meeting.waves){FateCombat.clearDots(f);f.echoWave++;f.hp=f.maxHp;f.enemyNext=enemyRules[e.id][0];note(s,'Из разлома выходит второй противник');return;}
meterFinish(s,'Победа');const rewardBefore=rewardSnapshot(s),rewardRun=s.run?{...s.run}:null,rewardAuto=s.auto;let rewardGear=null,rewardRefund=false;s.fight=null;s.kills++;const rested=economyReward(s,e);const relevance=s.lv>15?Math.max(.05,1-Math.max(0,s.lv-e.lv-5)*.09):1;const xp=e.xp*(s.lv>=50?.82:1)*(s.boost>0?1.5:1)*rested*relevance*City.factor(s,'xp')*(s.cityStory.scroll>0?1.10:1)*Aura.factor(s.aura,'xp'),jp=Math.floor(e.jp*rested*relevance*City.factor(s,'jp')),grossGold=Math.floor(e.gold*City.factor(s,'gold')*Aura.factor(s.aura,'gold')),autoPurse=!rewardRun&&!e.boss&&!e.dungeonOnly&&!f.tame&&!f.dom&&(f.autoEncounter===true||!f.elite&&!f.echoMeeting&&(rewardAuto||f.autoPurse===true)),gold=autoPurse?automaticHuntCoins(s,e,grossGold,rewardBefore.lv):grossGold;if(s.cityStory.scroll>0)s.cityStory.scroll--;const earnedXp=gain(s,Math.floor(xp),true);s.jp+=jp;s.gold+=gold;note(s,`Победа: +${earnedXp} EXP, +${jp} JP, +${gold} золота`);const potionRoll=rng();if(potionRoll<CITY_POTION_DROP){s.potions++;note(s,'Добыча: зелье')};if(rng()<.22||e.boss){s.cubes++;note(s,'Добыча: куб заточки')};// Mix the low bits of an existing uniform draw. No extra RNG step for old loot.
if(e.pet&&(petMeta[e.pet].source?((Math.imul(Math.floor(potionRoll*4294967296),0x9e3779b1)>>>0)/4294967296):rng())<(pets[e.pet].drop??.22)){s.cards[e.pet]++;if(e.lv>=8&&Math.abs(s.lv-e.lv)<=14)Echo.cardDrop(s,e.pet);note(s,`Пустая карта: ${pets[e.pet].name}`)}if(e.boss){s.crystals+=s.bosses.includes(e.id)?(s.lv-e.lv<=15?2:0):15;if(!s.bosses.includes(e.id))s.bosses.push(e.id);note(s,'Получены кристаллы шопа')};if(s.kills%10===0&&s.lv-e.lv<=15)s.crystals+=3;if(f.tame){if(rng()<tamingChance(s,e.pet)){const id=grantPet(s,e.pet);if(id){if(f.echoTameRank)Echo.changeQuality(s,id,f.echoTameRank);else if(e.lv>=8&&Math.abs(s.lv-e.lv)<=14&&Echo.random(s)<.015)Echo.changeQuality(s,id,1);if(!s.activePet)assignPet(s,id,'active');City.event(s,'tame',e.zone);note(s,`Приручение успешно: ${pets[e.pet].name}!`);}}else{if(f.mirror){s.cards[e.pet]++;if(f.echoTameRank)s.echo.cards[e.pet][f.echoTameRank-1]++;rewardRefund=true;}note(s,f.mirror?'Приручение не удалось. Карта сохранена.':'Приручение не удалось. Карта израсходована.');}}petGain(s,s.activePet,e.xp);petGain(s,Echo.secondaryPet(s),e.xp);if(s.petFarm)petGain(s,s.petFarm,Math.floor(e.xp*.4));// Additional drops are granted after the legacy reward rolls.
if(rng()<.24){s.armorCubes++;note(s,'Добыча: куб защиты');}if(rng()<.10){s.skillCubes++;note(s,'Добыча: куб навыков');}if(rng()<.12){const st=stoneDropPick(e.lv,rng());s[st]++;note(s,'Добыча: '+materials[st]);}if(rng()<.10){const keys=skillCardDropKeys(s,e.lv);const k=keys[Math.min(keys.length-1,Math.floor(rng()*keys.length))];giveSkillCard(s,k);note(s,'Карта навыка: '+racialSkill(s,k).name);}const lootLuck=Echo.lootBias(s,e,f),fateSource=fateBattleSource(e,f,rewardRun,dungeons),fateEvent=rewardRun?.id||e.id;const companionSource=fateSource||(!rewardRun&&!f.tame&&!f.echoMeeting&&!e.boss&&!e.dungeonOnly?'normal':null);
const companionDrop=companionSource&&Companions.grant(s,companionSource,e.lv,fateEvent,s.kills,rewardBefore.lv,lootLuck,!rewardRun||rewardRun.fateLoot===1);
if(companionDrop){f.companionDrop=companionDrop.id;note(s,'Спутники · '+companionDrop.name);}
rewardGear=battleGearReward(s,e,f,rewardRun,rewardBefore.lv,rng,lootLuck);if(e.boss){s.powder++;if(e.lv>=10)s.ancient++;}if(s.lootBoost>0&&rng()<.35){s.cubes++;note(s,"Усилитель добычи: дополнительный куб атаки");}if(f.elite&&!f.echoMeeting){const extra=encounterQuote({kind:'elite',enemy:e.id});s.gold+=f.autoEncounter?automaticHuntCoins(s,e,extra.gold,rewardBefore.lv):extra.gold;s.skillCubes+=extra.skillCubes;if(!f.autoEncounter)s.auto=false;note(s,'Редкая добыча: бонус золота и куб навыков');}const wasRun=!!s.run;
if(!wasRun&&!e.boss&&!f.tame)City.event(s,f.elite||f.echoMeeting?'elite':'field',e.zone);
worldVictory(s,e,rng);
if(!f.tame){
  Rifts.offer(s,wasRun?'dungeon':f.echoMeeting?'event':f.elite?'elite':e.boss?'boss':'hunt',e.lv);
  if(wasRun&&!s.run)Rifts.offer(s,'clear',e.lv);
}
const foundBefore=s.echo.received.relic+s.echo.received.chest+s.echo.received.card;
Echo.reward(s,e,f,wasRun);
const auraSource=f.echoMeeting?'rare':e.boss?'boss':f.elite?'elite':wasRun?'dungeon':'normal';
if(Aura.drop(s.aura,auraSource,rewardBefore.lv,e.lv,f.tame,fateEntropy(s,auraSource,e.lv,e.id,s.kills,'aura-chest')))note(s,'Добыча: '+Aura.chest.name);
if((rewardGear?.rarity>=2&&rewardGear.status!=='full')||(rewardGear?.rare?.rarity>=2&&rewardGear.rare.status!=='full')||rewardGear?.extra?.some(a=>a.rarity>=2&&a.status!=='full')||s.echo.received.relic+s.echo.received.chest+s.echo.received.card>foundBefore)City.event(s,'rare',e.zone);
City.scan(s);starterWolfReward(s,e,f,rewardRun);recordReward(s,rewardBefore,e,f,rewardGear,rewardRefund,rewardRun,rewardAuto);vfxEvent(s,f,'result',{clip:rewardReport(s).last.items.some(isValuableReward)?'loot':'win',auto:rewardAuto});if(maybeEncounter(s,e,f,wasRun,rng))return;if((s.pendingLoot||s.echo.reserve)&&s.auto){stopFarm(s,'Забери ценную добычу');return;}if(!wasRun&&s.auto&&!e.boss&&!f.tame&&(!f.elite||f.autoEncounter===true))repeatHunt(s,e.id);}
function rollEnemyDamage(s,raw,magic,rng){const f=s.fight;if(!f)return {n:0,crit:false};const r=enemyRules[f.id],q=Rifts.rules(s),roll=rng(),chance=criticalStats(s),crit=roll<chance.crit;
const armor=f.worldBoss?1:f.dom?(magic?83:98):(magic?(q?.resist??r[2]):(q?.armor??r[1]));
const total=Rifts.elementalRaw(s,raw+(magic?namedBonus(s,'magic')+stoneBonus(s,'magic'):0),magic);
const n=Math.max(1,q?Math.floor(total*.12):1,Math.floor((total-armor)*(crit?chance.critMult:1)));
return {n:Rifts.shieldDamage(s,n,magic),crit,armorLost:Math.max(0,Math.min(armor,total-1))};}
// Derive the phase from the current enemy, so reconnecting cannot grant
// another shield or repeat a phase reward. No extra timers or save fields.
function bossPhase(s,e){
 const f=s.fight;
 if(!f||f.worldBoss||!e?.boss||f.tame||(!f.dom&&e.lv<50)||Rifts.active(s))return null;
 const late=f.hp<=(f.maxHp||e.hp)*.4;
 const guard=!!f.telegraph&&!late;
 return {late,guard,tempo:late?(f.dom?1.15:1.10):1};
}
function damageEnemy(s,raw,magic,rng,source,skillId,ordinary=false,evoMode=null){const f=s.fight;if(!f)return 0;const own=!source&&!growthPetAction.has(s),id=source==='pet2'?Echo.secondaryPet(s):own?null:s.activePet;const enemy=enemies.find(e=>e.id===f.id);
const evo=evoMode?PetEvolution.read(s):null;
if(evo)raw=PetEvolution.beforeBlow(s,evo,raw,evoMode);
raw=CardLink.strike(f,raw,own);
if(id&&id===s.activePet){
 const m=petMeta[petSpecies(s,id)];
 if(m?.when?.(s,f,enemy))raw*=1+m.bonus/100;
}
raw*=own?City.factor(s,magic?'magic':'physical')*(enemy.boss?City.factor(s,'boss'):1)*(s.run?City.factor(s,'dungeon'):1):City.factor(s,'pet');
if(f.dom){
 raw*=1+.04*Dominion.power(s,'strike',id);
 if(f.dom.trait===3&&f.elapsed>=16&&f.elapsed%16<4)raw*=.3;
 if(f.dom.m==='lord')raw/=1.25+.12*(f.dom.t-1);
}
raw=Legend.raw(s,Echo.raw(s,raw,magic,id,enemy),own,magic,id,skillId||meterStart(s)?.context?.skillId);const {n:rolled,crit,armorLost}=own?growthHeroDamage(s,raw,magic,rng):rollEnemyDamage(s,summonRaw(s,raw),magic,rng);const protectedHit=f.telegraph&&bossPhase(s,enemy)?.guard?Math.max(1,Math.floor(rolled*.85)):rolled;
 const processed=Roots.directDamage(s,Rifts.legendDamage(s,protectedHit,own,ordinary,skillId||f.riftSkill)),before=f.hp;const n=evo&&evoMode==='cast'?PetEvolution.splitCast(s,evo,processed,crit,armorLost):processed;f.hp=Math.max(0,f.hp-n);if(own&&n>0&&!ordinary&&(skillId||meterStart(s)?.context?.skillId))Roots.recoveryInterrupt(s);if(own)growthLife(s,before-f.hp);else if(f.soulHeal){f.soulHeal=false;if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Rifts.heal(s,Math.min((before-f.hp)*0.12,maxHp(s)*0.05)));}const extra=Echo.hit(s,f,before-f.hp,crit,id);f.hp=Math.max(0,f.hp-extra);if(id){(f.echoDamage??={})[id]=(f.echoDamage[id]||0)+(before-f.hp);}Legend.hit(s,own,magic,crit,before-f.hp,id);if(crit)note(s,`Критический удар: ${n}`);vfxEvent(s,f,'hit',{target:'enemy',amount:before-f.hp,rolled:n,magic,crit,...(skillId?{skillId}:{}),...(source?{source,speciesId:petSpecies(s,id)}:{})});const signature=own?BossSignature.hit(s,enemy,magic,crit,before-f.hp):0;FateCombat.hit(s,f,enemy,{own,id,magic,ordinary,skill:!!(skillId||meterStart(s)?.context?.skillId),crit,dealt:Math.min(before,n),targetHp:before/(f.maxHp||enemy.hp)});const stagePet=PetEvolution.read(s);if(stagePet)PetEvolution.afterFoeChange(s,stagePet,before);return n+extra+signature;}
function damageHero(s,raw,magic=false,ordinary=false,skillId=null,heavy=false,evoRng=Math.random){const f=s.fight;if(f?.worldBoss)return 0;const enemy=enemies.find(e=>e.id===f.id);if(Roots.active(s))raw*=Roots.attackFactor(s,ordinary);if(!f.dom&&Rifts.active(s)){const q=Rifts.rules(s);if(q?.boss)raw*=1.15+.35*Math.min(1,q.lv/150);else if(q?.elite)raw*=1.2;}else if(!f.dom){if(enemy?.boss){const lv=enemy.lv;raw*=lv<=20?1.25:lv<=50?1.4:lv<=110?1.65:1+(.65+.35*Math.min(1,(lv-110)/40));}else if(f.elite)raw*=1.2;}if(f.dom){
 raw*=1.20+Math.min(.8,Math.max(0,f.elapsed-45)*.012);
 raw*=1-.03*Dominion.power(s,'guard')-.02*(s.activePet?Dominion.power(s,'guard',s.activePet):0);
 if(f.dom.trait===2)raw*=1+Math.min(.6,.1*Math.floor(f.elapsed/8));
}
const z=f.racial;let factor=f.effects.weak>0?1-(z?.weakPct||.28):1;if(ordinary&&z?.mark>0){factor*=1-z.markPct;z.mark=0;z.markPct=0;}if(s.race==='wild'&&z?.poison>0&&f.effects.weak<=0)factor*=0.72;const effective=raw*factor;const late=!!f.dom||(Rifts.rules(s)?.lv??enemies.find(e=>e.id===f.id).lv)>=16;let dmg=Math.max(late?Math.ceil(effective*.12):1,Math.floor(effective)-(magic?magicResistance(s):def(s)));if(ordinary&&passiveEnabled()&&s.race==='dawn'&&s.hp/maxHp(s)<=.40&&raceState(f).passiveCd<=0){dmg=Math.max(late?Math.ceil(effective*.12):1,Math.floor(dmg*(1-(RACE_CANDIDATE==='C'?.10:.08))));raceState(f).passiveCd=12;}if(ordinary)dmg=growthGuard(s,dmg,late?Math.ceil(effective*.12):1);const report=meterSync(s).data;let blocked=0,sustainBlocked=0;if(ordinary&&f.huntWardLeft>0){const absorbed=Math.min(f.huntWard||0,Math.floor(dmg*.25));f.huntWard-=absorbed;dmg-=absorbed;blocked+=absorbed;}if(ordinary&&f.packWardLeft>0){const absorbed=Math.min(f.packWard||0,Math.floor(dmg*.12));f.packWard-=absorbed;dmg-=absorbed;blocked+=absorbed;}const beforeHp=s.hp,evo=ordinary||heavy?PetEvolution.ensure(s):null,w=evo&&PetEvolution.ward(s,evo);let evoAbsorbed=0;
if(f.shield>0){const absorbed=Math.min(dmg,f.shield);f.shield-=absorbed;dmg-=absorbed;blocked+=absorbed;if(w){w.left=f.shield;evoAbsorbed=absorbed;}}
const evoIncoming={ordinary,heavy,boss:!!(enemy.boss||f.dom||Rifts.rules(s)?.boss),absorbed:evoAbsorbed,w};
if(evo){const n=PetEvolution.extraGuard(s,evo,dmg,evoIncoming,w);dmg-=n;blocked+=n;}
sustainBlocked=blocked;const classBlocked=Legend.deflect(s,dmg,heavy,ordinary);dmg-=classBlocked;blocked+=classBlocked;if(ordinary&&f.effects.r13Iron>0&&f.effects.weak<=0&&!enemies.find(e=>e.id===f.id).boss){const n=Math.min(f.r13IronBudget||0,Math.floor(dmg*.35));f.r13IronBudget-=n;dmg-=n;}dmg=Echo.fatal(s,Echo.guard(s,dmg,magic,ordinary));dmg=BossSignature.guard(s,dmg,magic,ordinary);s.hp=Math.max(0,s.hp-dmg);const hitTaken=beforeHp-s.hp;FateCombat.hurt(s,f,enemy,beforeHp,magic,heavy);report.received+=hitTaken;report.absorbed+=blocked;if(blocked)vfxEvent(s,f,'absorb',{source:'enemy',target:'hero',amount:blocked});if(hitTaken>0)vfxEvent(s,f,ordinary?'hit':'bossImpact',{source:'enemy',target:'hero',amount:hitTaken,skillId,magic,crit:false});Legend.guard(s,dmg,ordinary,sustainBlocked);if(evo)PetEvolution.afterHurt(s,evo,{...evoIncoming,lost:hitTaken},evoRng);return dmg;}
function defeat(s,hit){
 const last=meterStart(s);
 if(last)last.data.lossCause=hit==='heavy'?'heavy':s.mp<skillMp(s,'ward')?'dry':'pressure';
 meterFinish(s,'Поражение');vfxEvent(s,s.fight,'result',{clip:'loss'});if(Rifts.active(s)){Rifts.lose(s,'Поражение');return;}const f=s.fight,opponent=enemies.find(e=>e.id===f?.id);
DungeonRetry.onDefeat(s,hit);
if(opponent?.id==='guard'&&!s.run&&!f.dom&&!f.elite&&!f.echoMeeting&&!f.tame&&!offlineRewardStates.has(s)&&!s.bosses.includes('guard')&&!s.guardRetryAdvice)s.guardRetryAdvice='visible';
if(s.farm.enabled&&s.auto)s.farmReason='Поражение';s.run=null;s.auto=false;s.fight=null;s.hp=1;let loss=Math.floor(s.gold*.05);s.gold-=loss;note(s,`Поражение. Возвращение в лагерь. Потеря: ${loss} золота.`);if(opponent)heroReaction(s,'loss',opponent.name);}
// Milestone choices use existing technique operations. Snapshot the condition
// before resolution and never cast recursively or consume an additional roll.
const practiceChains=Object.freeze({
 bolt:['weak','hero',.25],drain:['criticalHp','barrier',2],curse:['guard','bolt',.5],
 ward:['heavy','stun',.5],stun:['heavy','signature',1],
 arcane:['weak','drain',.5],cleave:['prey','hero',.5],bond:['wound','barrier',3],
 astral:['lowMp','mana',3],onslaught:['guard','hero',.75],pack:['bond','pet',.75],
 calamity:['charged','curse',1],renewal:['criticalHp','barrier',4],
 sig_pyro:['burn','arcane',1],sig_frostseer:['slow','ward',1],
 sig_bloodsage:['wound','drain',1],bastion:['heavy','hero',1],
 frenzy:['wound','cleave',1],sig_assassin:['execute','hero',1],
 sig_templar:['guard','stun',1],sig_ranger:['bleed','cleave',1],
 huntcall:['bond','pet',1],spiritward:['wound','bond',1],
 sig_dragonmaster:['bond','pet',.75],sig_wardenpet:['wound','barrier',4],
 sig_soulbinder:['pair','pet',.75]
});
function practiceChain(s,k,n=s.skill[k]){
 const a=skills[k],row=practiceChains[k];
 if(!a||!row||!Number.isInteger(n)||n<6)return null;
 const [condition,op,base]=row;
 const bonus=[];
 if(n>=8&&a.spec===s.spec&&a.spec){
  const tree=Talent.bySpec[s.spec];
  for(const branch of [0,1,2]){
   const id=tree[branch*4].id;
   if(s.legendTalents?.[id]>=2)bonus.push(branch);
  }
 }
 return {condition,op,value:base*(n>=10?2:n>=8?1.5:1),bonus};
}
function practiceReady(s,k,chain=practiceChain(s,k)){
 return !!s.fight&&!!chain&&techniqueReady(s,chain.condition,Legend.info(s));
}
function practicePay(s,chain){
 const f=s.fight,{op,value,bonus}=chain;
 if(Object.hasOwn(skills,op))f.cd[op]=Math.max(0,(f.cd[op]||0)-value);
 else techniquePay(s,op==='barrier'?'ward':op,value);
 for(const b of bonus){
  if(b===0)techniquePay(s,'hero',.5);
  if(b===1)techniquePay(s,'ward',3);
  if(b===2){
   const key='legend_'+s.spec+'_1';
   if(f.cd[key]>0)f.cd[key]=Math.max(0,f.cd[key]-1);
  }
 }
}
function resolve(s,k,rng,preMana=s.mp+skillMp(s,k)){const f=s.fight,a=skills[k],priorTelegraph=f.telegraph;if(Rifts.active(s))f.riftSkill=k;const pet=!a.legend&&(['huntcall'].includes(k)||a.effect==='petstrike');return vfxAction(s,f,{source:pet?'pet':'hero',skillId:k,speciesId:pet?petSpecies(s,s.activePet):null,heroAction:true,paid:skillMp(s,k)>0,started:!!a.cast,rng},()=>CardLink.run(s,k,()=>{const lesson=PM.lessonCondition(s,k),lessonReady=lesson==='execute'?f.hp<=(f.maxHp||enemies.find(e=>e.id===f.id)?.hp)*.4:!!lesson&&techniqueReady(s,lesson,Legend.info(s));const chain=practiceChain(s,k),primed=practiceReady(s,k,chain);
 identityBefore(s,k);const result=pet?growthAsPet(s,()=>resolveCore(s,k,rng)):resolveCore(s,k,rng);identityAfter(s,f,k);if(s.fight===f){PM.followUp(s,k,maxHp,maxMp,lessonReady);
 if(primed&&f.hp>0)practicePay(s,chain);
 Legend.skill(s,k,priorTelegraph,preMana);if(priorTelegraph>0&&f.telegraph<=0)Rifts.legendHeavyResolved(s);}if(f.riftSkill)delete f.riftSkill;return result;}),()=>true);}
// LEGEND.3: ordered operations use the existing combat/reward pipeline.
function techniqueReady(s,cond,info){const f=s.fight;switch(cond){
 case 'weak':return f.effects.weak>0;case 'burn':return f.identityBurn>0;
 case 'slow':return f.identitySlow>0;case 'bleed':return f.effects.bleed>0;
 case 'guard':return f.shield>0;case 'heavy':return f.telegraph>0;
 case 'wound':return s.hp<=maxHp(s)*.7;case 'criticalHp':return s.hp<=maxHp(s)*.4;
 case 'lowMp':return s.mp<=maxMp(s)*.5;case 'charged':return info?.n>=2;
 case 'bond':return f.effects.bond>0&&!!s.pets[s.activePet];case 'pair':return !!s.pets[s.activePet]&&!!Echo.secondaryPet(s);
 case 'packguard':return f.packWardLeft>0&&f.packWard>0;case 'prey':return f.hp<=(f.maxHp||enemies.find(e=>e.id===f.id)?.hp)*.7;
 case 'execute':return f.hp<=(f.maxHp||enemies.find(e=>e.id===f.id)?.hp)*.4;default:return false;
}}
function techniquePay(s,op,n){const f=s.fight;switch(op){
 case 'mana':s.mp=Math.min(maxMp(s),s.mp+n);break;
 case 'ward':{const fresh=Math.ceil(maxHp(s)*n/100);if(fresh>f.shield){f.shield=fresh;f.effects.ward=Math.max(f.effects.ward||0,4);}break;}
 case 'slow':{const boss=enemies.find(e=>e.id===f.id)?.boss||Rifts.rules(s)?.boss;
 f.identitySlow=Math.max(f.identitySlow||0,boss?Math.min(2,n):n);break;}
 case 'signature':{const k=Object.keys(skills).find(id=>skills[id].spec===s.spec&&!skills[id].legend);if(k&&f.cd[k]>0)f.cd[k]=Math.max(0,f.cd[k]-n);break;}
 case 'hero':if(f.heroNext>.25)f.heroNext=Math.max(.25,f.heroNext-n);break;
 case 'pet':if(s.pets[s.activePet]&&f.petNext>.25)f.petNext=Math.max(.25,f.petNext-n);break;
}}
// The last node of each branch masters the corresponding legend. No
// extra roll or hit. Only the original pre-cast condition can grant it.
function legendMastery(s,a,rank){
 if(!a?.technique||a.spec!==s.spec)return null;
 const node=Talent.bySpec[a.spec][4*a.legendTier+3];
 const trained=s.legendTalents?.[node.id]||0;
 const op=a.technique[1],step=({mana:3,ward:2,hero:.25,pet:.25,signature:.5,slow:1})[op];
 const active=rank>=10&&trained>=2;
 const amount=techniqueWeight(a,rank)+(active?step:0);
 return {id:node.id,trained,active,amount,preview:techniqueWeight(a,10)+step};
}
function resolveLegend(s,k,rng){const f=s.fight,a=skills[k],info=Legend.info(s),scale=Legend.weave(s)*legendSkillScale(s.skill[k],cardRank(s,k))*(1+(.12+Talent.effect(s,'chargedPower')/100)*(info?.n||0)/(info?.max||1)),H=maxHp(s),M=maxMp(s),A=attack(s);let total=0,last=0;
 const techN=legendMastery(s,a,s.skill[k])?.amount??techniqueWeight(a,s.skill[k]),hasTech=techN>0&&techniqueReady(s,a.technique[0],info);
 const strike=(raw,magic,source)=>{if(f.hp<=0)return;const before=f.hp;damageEnemy(s,raw*scale*(1+Talent.effect(s,'skillPower')/100)*(1+(source?Talent.effect(s,'petStrike'):0)/100)*(1+(f.hp<=.4*(f.maxHp||enemies.find(e=>e.id===f.id).hp)?Talent.effect(s,'finisher'):0)/100),magic,rng,source,k);last=Math.max(0,before-f.hp);total+=last;};
 const pet=(id,raw,source)=>{if(id&&s.pets[id])strike(petAttack(s,id)*petPower(s)*raw,false,source);};
 const heal=p=>{const before=s.hp;s.hp=Math.min(H,s.hp+Math.ceil(Rifts.heal(s,growthOwnHeal(s,H*p*scale*(1+Talent.effect(s,'support')/100)))));if(s.hp>before)vfxEvent(s,f,'heal',{source:'hero',skillId:k,target:'hero',amount:s.hp-before});};
 const shield=p=>{const n=Math.ceil(H*p*scale*(1+(Talent.effect(s,'support')+Talent.effect(s,'barrier'))/100));if(n>f.shield){f.shield=n;f.effects.ward=Math.max(f.effects.ward||0,6);}};
 for(const [op,v,t] of a.legend){if(f.hp<=0&&['magic','strike','pet','pair','execute','ignite','shatter','shieldstrike'].includes(op))continue;switch(op){
 case 'magic':strike(A*v,true);break;case 'strike':strike(A*v,false);break;
 case 'pet':pet(s.activePet,v,'pet');break;case 'pair':pet(s.activePet,v,'pet');pet(Echo.secondaryPet(s),v*.60,'pet2');break;
 case 'heal':heal(v);break;case 'shield':shield(v);break;
 case 'mana':s.mp=Math.min(M,s.mp+Math.ceil(M*v*scale));break;
 case 'weak':f.effects.weak=Math.max(f.effects.weak||0,v);break;
 case 'slow':f.identitySlow=Math.max(f.identitySlow||0,(enemies.find(e=>e.id===f.id)?.boss||Rifts.rules(s)?.boss)?Math.min(2,v):v);break;
 case 'burn':Legend.burn(s,v,t,scale,k);break;
 case 'bleed':if(!f.effects.bleed)f.bleedNext=1;f.effects.bleed=Math.max(f.effects.bleed||0,t);f.legendBleedUntil=Math.max(f.legendBleedUntil||0,f.elapsed+t);f.legendBleedPower=Math.max(f.legendBleedPower||0,Math.ceil(A*v*scale*(1+Talent.effect(s,'dot')/100)));break;
 case 'bond':f.effects.bond=Math.max(f.effects.bond||0,v*scale);break;
 case 'petfast':if(s.activePet)f.petNext=Math.min(f.petNext,.25);break;case 'fast':f.heroNext=Math.min(f.heroNext,.25);break;
 case 'execute':if(f.hp<=.4*(f.maxHp||enemies.find(e=>e.id===f.id).hp))strike(A*v,false);break;
 // Cash out only the remaining ticks, with a conversion cost. Clear first
 // so an on-hit Heat proc can start a genuinely new burn.
 case 'ignite':{const raw=Legend.detonate(s,v);if(raw)strike(raw/scale,true);break;}
 case 'shatter':if(f.identitySlow>0)strike(A*v,true);break;case 'shieldstrike':if(f.shield>0)strike(A*v,false);break;
 case 'sacrifice':s.hp=Math.max(1,s.hp-Math.ceil(H*v));break;
 case 'leech':{const before=s.hp;s.hp=Math.min(H,s.hp+Math.ceil(Rifts.heal(s,Math.min(last*v*scale,H*.15))));if(s.hp>before)vfxEvent(s,f,'heal',{source:'hero',skillId:k,target:'hero',amount:s.hp-before});break;}
 case 'interrupt':f.effects.stun=Math.max(f.effects.stun||0,enemies.find(e=>e.id===f.id)?.boss?1:v);if(f.telegraph>0){f.telegraph=0;f.bossNext=7;markBattleCue(s,'interrupt','Тяжёлая атака прервана');}break;
 case 'packward':f.packWard=Math.max(f.packWard||0,Math.ceil(H*v*scale*(1+Talent.effect(s,'barrier')/100)));f.packWardLeft=Math.max(f.packWardLeft||0,6);break;
 }}
 if(hasTech&&f.hp>0&&s.hp>0)techniquePay(s,a.technique[1],techN);
 note(s,a.name+(total?': '+total+' урона':''));if(f.hp<=0)win(s,rng);
}
function resolveCore(s,k,rng){if(skills[k].legend)return resolveLegend(s,k,rng);if(raceSlots.includes(k))return racialResolve(s,k,rng);const f=s.fight,lv=practiceStrength(s.skill[k],cardRank(s,k));let dmg=0;const a=skills[k];if(a.effect){const pow=a.power;switch(a.effect){case 'magic':case 'physical':case 'bleed':case 'control':case 'drain':dmg=damageEnemy(s,attack(s)*(pow+lv*.35),a.effect!=='physical'&&a.effect!=='bleed',rng);if(a.effect==='bleed'){if(petSpecies(s,s.activePet)==='mistlynx'){if(!f.effects.bleed)f.bleedNext=1;meterStart(s).bleed=meterStart(s).context;f.effects.bleed=Math.max(f.effects.bleed,5);}else{meterStart(s).bleed=meterStart(s).context;f.effects.bleed=5;f.bleedNext=1;}}if(a.effect==='control'){f.effects.stun=1.5;if(f.telegraph){f.telegraph=0;f.bossNext=7;markBattleCue(s,'interrupt','Тяжёлая атака прервана');note(s,'Тяжёлая атака прервана!');}}if(a.effect==='drain')s.hp=Math.min(maxHp(s),s.hp+Math.ceil(Rifts.heal(s,dmg*.5)));break;case 'shield':f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*(pow+.03*lv)));f.effects.ward=8;break;case 'heal':s.hp=Math.min(maxHp(s),s.hp+Math.ceil(growthOwnHeal(s,maxHp(s)*(pow+.025*lv))));break;case 'petstrike':dmg=damageEnemy(s,petAttack(s,s.activePet)*(pow+.35*lv)*petPower(s),false,rng);break;case 'bond':f.effects.bond=pow+lv;break;}}else switch(k){case 'bolt' :dmg=damageEnemy(s,attack(s)*(1.5+lv*.5),true,rng);break;case 'drain':dmg=damageEnemy(s,attack(s)*(1+lv*.3),true,rng);s.hp=Math.min(maxHp(s),s.hp+Math.min(Math.ceil(dmg*.65),s.lv>=50?Math.ceil(maxHp(s)*.28):Infinity));break;case 'curse':f.effects.weak=6+lv*.5;break;case 'ward':f.effects.ward=6;f.shield=Math.ceil(maxHp(s)*(.16+.04*lv));break;case 'arcane':dmg=damageEnemy(s,attack(s)*(2+lv*.55),true,rng);break;
case 'cleave':dmg=damageEnemy(s,attack(s)*(1.7+lv*.4),false,rng);break;
case 'bond':f.effects.bond=8+lv;break;
case 'calamity':dmg=damageEnemy(s,attack(s)*(2.6+lv*.6),true,rng);break;
case 'renewal':s.hp=Math.min(maxHp(s),s.hp+Math.ceil(Rifts.heal(s,growthOwnHeal(s,maxHp(s)*(.23+.04*lv)))));break;
case 'bastion':f.effects.ward=8;f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*(.27+.04*lv)));break;
case 'frenzy':dmg=damageEnemy(s,attack(s)*(2.4+lv*.5),false,rng);break;
case 'huntcall':{const p=s.pets[s.activePet];if(p){dmg=damageEnemy(s,petAttack(s,s.activePet,3)*(1.8+lv*.3)*petPower(s),false,rng);f.effects.bond=8;}break;}
case 'spiritward':s.hp=Math.min(maxHp(s),s.hp+Math.ceil(Rifts.heal(s,growthOwnHeal(s,maxHp(s)*(.16+.03*lv)))));f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*.18));f.effects.ward=6;break;
case 'stun':{const boss=enemies.find(e=>e.id===f.id).boss;f.effects.stun=boss?1:1.5+lv*.25;if(f.telegraph>0){f.telegraph=0;f.bossNext=7;markBattleCue(s,'interrupt','Тяжёлая атака прервана');note(s,'Тяжёлая атака прервана!');}break;}}
note(s,skills[k].name+(dmg?`: ${dmg} урона`:''));if(f.hp<=0)win(s,rng);}
function petCast(s,rng=Math.random){if(s.fight?.worldBoss&&WorldBoss.settle(s))return false;rng=Rifts.random(s,rng);return vfxAction(s,s.fight,{source:'pet',skillId:'petcast',speciesId:petSpecies(s,s.activePet)},()=>growthAsPet(s,()=>petCastCore(s,rng)),r=>r===true);}
function petCastCore(s,rng=Math.random){const f=s.fight,p=s.pets[s.activePet],r=petRules[petSpecies(s,s.activePet)];if(!f||!p||!r||f.petCd>0)return false;f.petCd=r.cd;markBattleCue(s,'pet',r.skill);const species=petSpecies(s,s.activePet),evo=PetEvolution.open(s);
 const foe=enemies.find(e=>e.id===f.id);if(evo)evo.enemyHp=foe.hp;
 const castHit=(raw,magic=false)=>damageEnemy(s,raw,magic,rng,undefined,undefined,false,evo?'cast':null);
 const castHeal=n=>{s.hp=Math.min(maxHp(s),s.hp+(evo?PetEvolution.initialHeal(s,evo,n):n));};
 const castMana=n=>{s.mp=Math.min(maxMp(s),s.mp+(evo?PetEvolution.initialMana(s,evo,n):n));};
 const castShield=(n,d=5)=>{f.shield=Math.max(f.shield,evo?PetEvolution.noteShield(s,evo,n,d):n);f.effects.ward=Math.max(f.effects.ward||0,d);};
 const done=(name=r.skill)=>{note(s,name);if(f.hp<=0)win(s,rng);else if(evo)PetEvolution.finish(s,evo,rng);return true;};
 const castBleed=(n,keep)=>{if((evo||keep)&&f.effects.bleed>0){f.effects.bleed=Math.max(f.effects.bleed,n);return;}
   meterStart(s).bleed=meterStart(s).context;f.effects.bleed=n;f.bleedNext=1;};
if(Object.hasOwn(companions,species)){
 const m=petMeta[species],scale=petSkillPower(p),hp=maxHp(s),enemy=enemies.find(e=>e.id===f.id);
 const hit=(factor,magic=false)=>castHit(petAttack(s,s.activePet,3)*petPower(s)*scale*factor,magic);
 const time=(key,n)=>f.effects[key]=Math.max(f.effects[key]||0,n);
 const heal=n=>castHeal(Math.ceil(Rifts.heal(s,(hp*(n+(s.spec==='spirit'&&m.style==='fairy'?.04:0))+p.lv*n/.18)*scale)));
 const mana=n=>castMana(Math.ceil(maxMp(s)*n));
 const guard=(n,d=5)=>castShield(Math.ceil(hp*n*scale+3*(p.gear?.armor||0)),d);
 const ratio=f.hp/(f.maxHp||enemy.hp);
 switch(species){
  case 'barkheart':guard(.13);heal(.04);break;
  case 'geode':guard(.12);hit(.65,true);break;
  case 'cinderwing':hit(ratio>.7?1.45:1.15,true);break;
  case 'mirehex':heal(.11);time('weak',2);break;
  case 'glyph':hit(.95,true);mana(.05);break;
  case 'rimefang':hit(.90);time('r13Frost',3);break;
  case 'starweaver':heal(.10);time('r13Cast',5);break;
  case 'dawnblade':guard(.14);time('r13Accuracy',4);break;
  case 'mirage':hit(.8,true);time('weak',1.75);break;
  case 'nightclaw':hit(ratio<.35?1.55:.9);break;
  case 'lunaria':heal(.13);mana(.04);break;
  case 'skyward':guard(.1,6);time('r13Frost',4);break;
  case 'reaver':hit(.95,true);heal(s.hp<hp*.35?.08:.05);break;
  case 'foresight':heal(.09);guard(.07,4);break;
  case 'oathkeeper':guard(s.hp<hp*.4?.20:.12);time('weak',1);break;
  case 'dusk':if(f.elapsed>=12)hit(1.38,true);else hit(1);break;
 }
 return done();
}

if(species==='mistlynx'){castHit(petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p));if(evo)castBleed(4,true);else{if(!f.effects.bleed)f.bleedNext=1;meterStart(s).bleed=meterStart(s).context;f.effects.bleed=Math.max(f.effects.bleed,4);}f.effects.r13Accuracy=4;return done('Засада');}
if(species==='ironboar'){const budget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));castShield(budget);f.effects.r13Iron=5;f.r13IronBudget=Math.floor(budget*.1);return done('Железный покров');}
if(species==='iceowl'){castHeal(Math.ceil(Rifts.heal(s,maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv)));f.effects.r13Frost=evo?Math.max(f.effects.r13Frost||0,3):3;return done('Морозный покров');}
if(species==='starbat'){castHit(petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p));castBleed(4,false);f.effects.r13Cast=evo?Math.max(f.effects.r13Cast||0,4):4;return done('Звёздный импульс');}
if(species==='griffin'&&s.petMode!=='auto'){const z=criticalStats(s),comp=4*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1));castHit(petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)+comp);return done('Пикирование');}
if(species==='titan'){const budget=Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0));const timed=f.telegraph>0&&s.petMode!=='auto';castShield(timed?Math.ceil(budget*1.1):budget);return done('Рунный барьер');}
if(species==='seraph'&&evo){const budget=maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv,room=maxHp(s)-s.hp;const base=Math.ceil(budget);evo.seraphExcess=Math.max(0,base-room);castHeal(Math.ceil(Rifts.heal(s,Math.min(base,room))));evo.excessHP=0;return done('Благословение');}
if(species==='seraph'&&s.petMode!=='auto'&&f.telegraph>0){const budget=Math.ceil(maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv),heal=Math.min(budget,maxHp(s)-s.hp);s.hp+=Rifts.heal(s,heal);f.r13BlessBudget=budget-heal;f.r13BlessNext=1;f.effects.r13Bless=3.25;return done('Благословение');}
if(species==='cerberus'&&s.petMode!=='auto'){const z=criticalStats(s),comp=2*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1)),base=petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p)+comp;if(evo){castHit(base);castBleed(2,true);return done('Тройной укус');}
 const {n,crit}=rollEnemyDamage(s,base,false,rng);const first=Math.floor(n*.5),second=Math.floor(n*.3);const before=f.hp;f.hp=Math.max(0,f.hp-first);(f.echoDamage??={})[s.activePet]=(f.echoDamage[s.activePet]||0)+(before-f.hp);meterStart(s).biteCrit=crit;vfxEvent(s,f,'hit',{source:'pet',target:'enemy',amount:before-f.hp,crit,hitIndex:1});FateCombat.hit(s,f,foe,{own:false,id:s.activePet,magic:false,ordinary:false,skill:true,crit,dealt:Math.min(before,first),targetHp:before/(f.maxHp||foe.hp)});f.r13Bite=[second,n-first-second];f.r13BiteNext=.25;if(!f.effects.bleed)f.bleedNext=1;meterStart(s).bleed=meterStart(s).context;f.effects.bleed=Math.max(f.effects.bleed,2);return done('Тройной укус 1/3: '+first+(crit?' (критическая серия)':''));}
if(species==='wyrm'&&s.petMode!=='auto'){const z=criticalStats(s),raw=petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p),armor=enemyRules[f.id][1],comp=6*Math.max(2,Math.floor(p.lv*1.5))/(1+z.crit*(z.critMult-1));f.petCd=9;castHit(armor+1.5*Math.max(1,raw-armor)+comp);return done('Дыхание древних');}
switch(petMeta[species]?.style||species){
 case 'wolf':castHit(petAttack(s,s.activePet,3)*petPower(s)*petSkillPower(p));castBleed(4,false);break;
 case 'skel':castShield(Math.ceil(maxHp(s)*.18*petSkillPower(p)+3*(p.gear?.armor||0)));break;
 case 'fairy':castHeal(Math.ceil(Rifts.heal(s,maxHp(s)*(.18+(s.spec==='spirit'?.08:0))*petSkillPower(p)+p.lv)));break;
}return done();}

function step(s,rng,dt){if(s.fight?.worldBoss){if(WorldBoss.settle(s))return;dt=Math.min(dt,30-s.fight.elapsed);if(s.fight.hp<s.fight.maxHp*.9)WorldBoss.bank(s.fight);}
if(s.fight&&s.auto&&!s.run&&!s.fight.tame&&!s.fight.dom&&!s.fight.worldBoss)s.fight.autoPurse=true;
if(s.fight)meterStart(s);Rifts.tick(s,dt);rng=Rifts.random(s,rng);economyTick(s,dt);if(s.boost>0)s.boost=Math.max(0,s.boost-dt);if(!s.fight){if(s.run)return;const hpCap=maxHp(s);s.hp=Math.min(hpCap,s.hp+Math.ceil(hpCap*.06)*dt);const mpCap=maxMp(s);s.mp=Math.min(mpCap,s.mp+Math.max(4,Math.ceil(mpCap*.04))*dt*(1+stoneBonus(s,'regen')/100));return;}
if(Rifts.active(s)){const f0=s.fight;Rifts.automation(s,rng);if(s.fight!==f0)return;}
if(farmActive(s)){const f0=s.fight;autoActions(s,rng);if(s.fight!==f0)return;}if(combatAutoActive(s)){const f0=s.fight;Rifts.legendAutoAction(s);combatAutoCast(s,rng);if(s.fight!==f0)return;}
const f=s.fight,baseEnemy=enemies.find(x=>x.id===f.id),e=f.worldBoss?{...baseEnemy,lv:s.lv,atk:0}:f.dom?{...baseEnemy,lv:150,hp:f.maxHp,atk:f.dom.atk}:baseEnemy,r=enemyRules[e.id];f.elapsed+=dt;
if(f.dom){
 const pulse=n=>Math.floor(f.elapsed/n)>Math.floor((f.elapsed-dt)/n);
 if(f.dom.trait===4&&pulse(12))for(const k of Object.keys(f.cd))if(f.cd[k]>0)f.cd[k]+=2;
 if(f.dom.trait===5&&pulse(6)){damageHero(s,e.atk*.85);if(s.hp<=0){defeat(s);return;}}
}s.echo.time+=dt;const rift=Rifts.rules(s);if(rift&&Rifts.pressure(s,dt,rng))return;const manaFactor=1-(rift?.aff.mana||0)/100;const meeting=Echo.meetings[f.echoMeeting];if(meeting?.escape&&f.elapsed>=meeting.escape){meterFinish(s,'Противник скрылся');s.fight=null;note(s,meeting.name+' скрылся');if(s.auto&&f.autoEncounter)repeatHunt(s,e.id);return;}for(const k of Object.keys(f.cd))f.cd[k]=Math.max(0,f.cd[k]-dt);f.petCd=Math.max(0,f.petCd-dt);f.potionCd=Math.max(0,f.potionCd-dt);for(const k of Object.keys(f.effects))f.effects[k]=Math.max(0,f.effects[k]-dt);const stagePet=PetEvolution.read(s);if(stagePet){PetEvolution.step(s,stagePet,rng);if(s.fight!==f)return;}if(!f.effects.ward)f.shield=0;if(growthRegen()){const rates=growthRegenRates(s);if(s.hp>0)s.hp=Math.min(maxHp(s),s.hp+Rifts.heal(s,rates.hp*dt));s.mp=Math.min(maxMp(s),s.mp+rates.mp*dt*manaFactor);}else s.mp=Math.min(maxMp(s),s.mp+dt*(1+stoneBonus(s,'regen')/100)*manaFactor);
if(FateCombat.advance(s,f)){win(s,rng);return;}
BossSignature.tick(s,e);
if(f.casting){f.casting.left-=dt;if(f.casting.left<=0){const {key:k,preMana}=f.casting;f.casting=null;resolve(s,k,rng,preMana);if(s.fight!==f)return;}}
f.heroNext-=dt;if(growthSpeed()&&f.casting)f.heroNext=Math.max(0,f.heroNext);if(f.heroNext<=0&&!f.casting){if(growthSpeed()){f.heroNext=Math.max(0,f.heroNext+growthInterval(s));}else{const plan=speedPlan(normalInterval(s),combatTraits(s).attackSpeed,f.attackCredit||0);f.heroNext=plan.time;f.attackCredit=plan.credit;}const q=PetEvolution.read(s),before=f.hp;const got=PetEvolution.tail(s,q,'ordinary',()=>autoHit(s,e,rng));if(q)PetEvolution.onHeroAction(s,q,{ordinary:true,hit:got>0,damage:before-f.hp},rng);if(s.fight!==f)return;if(f.hp<=0){win(s,rng);return;}}
const p=s.pets[s.activePet];if(p){f.petNext-=dt;if(f.petNext<=0){f.petNext=petRules[petSpecies(s,s.activePet)].interval;const q=PetEvolution.read(s),before=f.hp;damageEnemy(s,CardLink.pet(f,petAttack(s,s.activePet)*petPower(s)),false,rng,'pet',undefined,false,q?'ordinary':null);if(q)PetEvolution.afterOrdinary(s,q,before-f.hp,rng);if(s.fight!==f)return;if(f.hp<=0){win(s,rng);return;}}if(s.petMode==='auto'&&f.petCd<=0&&((petMeta[petSpecies(s,s.activePet)]?.style||petSpecies(s,s.activePet))==='wolf'||s.hp<maxHp(s)*.7)){petCast(s,rng);if(s.fight!==f)return;}}
Echo.petTick(s,f,dt,rng);if(s.fight!==f)return;
if(f.r13Bite?.length){f.r13BiteNext-=dt;while(f.r13Bite.length&&f.r13BiteNext<=1e-8){const index=4-f.r13Bite.length,bite=f.r13Bite.shift();const before=f.hp;f.hp=Math.max(0,f.hp-bite);(f.echoDamage??={})[s.activePet]=(f.echoDamage[s.activePet]||0)+(before-f.hp);vfxEvent(s,f,'hit',{source:'pet',speciesId:'cerberus',skillId:'petcast',target:'enemy',amount:before-f.hp,crit:meterStart(s).biteCrit===true,hitIndex:index});f.r13BiteNext+=.25;note(s,'Тройной укус '+index+'/3: '+bite);if(!f.hp){win(s,rng);return;}}}if(f.effects.bleed>0){f.bleedNext-=dt;if(f.bleedNext<=0){f.bleedNext=1;const before=f.hp,bonus=f.rangerBonus||0;f.rangerBonus=0;f.hp=Math.max(0,f.hp-bonus-Math.max(2,Math.floor((p?.lv||1)*1.5),f.legendBleedUntil>=f.elapsed?Math.max(f.legendBleedPower||0,s.spec==='ranger'?Math.ceil(attack(s)*.12):0):0));vfxEvent(s,f,'bleed',{source:'status',target:'enemy',amount:before-f.hp});if(!f.hp){win(s,rng);return;}}}
if(f.effects.r13Bless>0&&f.r13BlessBudget>0){f.r13BlessNext-=dt;if(f.r13BlessNext<=0){f.r13BlessNext=1;const heal=Math.min(f.r13BlessBudget,maxHp(s)-s.hp);s.hp+=Rifts.heal(s,heal);f.r13BlessBudget-=heal;if(heal>0)vfxEvent(s,f,'heal',{source:'pet',speciesId:'seraph',skillId:'petcast',target:'hero',amount:heal});}}
burstTick(f,dt);racialTick(s,dt,rng);if(s.fight!==f)return;identityTick(s,f,dt,rng);if(s.fight!==f)return;const recovered=Roots.recoveryTick(s);if(recovered)vfxEvent(s,f,'heal',{source:'enemy',target:'enemy',amount:recovered});if(f.worldBoss){WorldBoss.settle(s);return;}if(f.effects.stun>0)return;
const dungeonHeavy=Roots.modifier(s)==='heavy';
const oldTelegraph=f.telegraph;
if(e.boss||meeting?.heavy||dungeonHeavy){if(f.telegraph>0){f.telegraph=Math.max(0,f.telegraph-dt);if(!f.telegraph){const d=damageHero(s,rift?Rifts.hit(s,rift.atk*1.9*Rifts.legendHeavyFactor(s)*(1-namedBonus(s,'riftHeavy')/100),true,rng,false):e.atk*(dungeonHeavy?Roots.roomHeavyPower(s):1.9),true,false,null,true,rng);if(s.fight!==f)return;Rifts.legendHeavyResolved(s);note(s,`Тяжёлая атака: ${d} урона`);f.bossNext=rift?.boss&&f.riftPhase?8-f.riftPhase:8;if(s.hp<=0){defeat(s,'heavy');return;}}}else if(dungeonHeavy){
 if(Roots.heavyWarn(s)){note(s,'Враг готовит тяжёлую атаку!');vfxEvent(s,f,'bossWarn',{source:'enemy',target:'enemy'});}
}else{f.bossNext-=dt;if(f.bossNext<=0){f.telegraph=rift?Math.max(1.25,2/(1+(rift.aff.cast||0)/100)):2;note(s,'Босс готовит тяжёлую атаку!');vfxEvent(s,f,'bossWarn',{source:'enemy',target:'enemy'});}}}
if(!oldTelegraph&&f.telegraph>0){const q=PetEvolution.read(s);if(q)PetEvolution.telegraph(s,q);}
f.enemyNext-=dt*(e.boss?(bossPhase(s,e)?.tempo||1):1)*(rift?.form==='floodKeeper'?Rifts.scenarioTempo(s):1)*(f.dom?.trait===1&&f.hp<f.maxHp/2?2:rift?.boss&&rift.mechanic==='frenzy'&&(rift.surge||f.hp<f.maxHp/2)?1.25:1)*Math.min(f.effects.r13Frost>0&&f.effects.weak<=0?.85:1,f.racial?.slow>0?1-.12*secondary():1,f.identitySlow>0?.90:1,BossSignature.speed(s));if(f.enemyNext<=0){f.enemyNext=rift?.form==='glassKeeper'?Rifts.scenarioSwing(s,rift.interval):rift?.interval??r[0];ordinaryEnemyHit(s,e,rng);if(s.fight===f&&s.hp<=0)defeat(s);}}
function tick(s,rng=Math.random,seconds=1){if(!Number.isFinite(seconds)||seconds<=0)return;let left=Math.min(60,seconds);while(left>1e-8){const dt=Math.min(.25,left);step(s,rng,dt);left-=dt;}}
const petEvolutionCanAfford=(s,cost)=>s.mp>=cost||PetEvolution.runeCan(s,PetEvolution.read(s),cost);
function cast(s,k,rng=Math.random){if(s.fight?.worldBoss&&WorldBoss.settle(s))return false;rng=Rifts.random(s,rng);const f=s.fight,a=racialSkill(s,k),lv=s.skill[k];if(!f||!a||!lv||!canLearn(s,k)||((a.needsPet||['bond','huntcall','spiritward'].includes(k)||['petstrike','bond'].includes(a.effect))&&!s.pets[s.activePet])||!ready(f,k)||!petEvolutionCanAfford(s,skillMp(s,k)))return false;const preMana=s.mp,cost=skillMp(s,k),q=PetEvolution.read(s);s.mp-=cost;PetEvolution.spend(s,q,cost);f.cd[k]=practiceCooldown(a,lv);Echo.cooldown(s,k);if(a.cast){const plan=PetEvolution.tail(s,q,'cast',()=>speedPlan(a.cast,combatTraits(s).castSpeed,f.castCredit||0));f.castCredit=plan.credit;f.casting={key:k,left:plan.time,preMana};note(s,`Подготовка: ${a.name}`);vfxEvent(s,f,'castStart',{source:'hero',skillId:k,target:'hero'});}else resolve(s,k,rng,preMana);return true;}
function learn(s,k){if(!skillCanTrain(s,k))return false;s.jp-=skillLearnCost(s,k);s.skill[k]++;return true;}
function potion(s){if(!s.potions||s.hp>=maxHp(s)||s.fight?.potionCd>0)return false;s.potions--;const before=s.hp;s.hp=Math.min(maxHp(s),s.hp+Math.ceil(Rifts.heal(s,maxHp(s)*(.45+stoneBonus(s,'potion')/100))));if(s.fight){FateCombat.support(s,s.fight,before,s.fight.shield);s.fight.potionCd=5+(Rifts.rules(s)?.aff.potion||0);if(s.hp>before)vfxEvent(s,s.fight,'heal',{source:'hero',skillId:'potion',target:'hero',amount:s.hp-before});}return true;}
// PET.24.4: shared merchant availability. No new save fields; existing level and boss progress.
function petShopQuote(s,id){
 if(!Object.hasOwn(petMeta,id))return {listed:false,unlocked:false,price:null,requirement:'',reason:'Неизвестный вид'};
 const m=petMeta[id];
 if(m.dropOnly)return {listed:false,unlocked:false,price:null,requirement:'',reason:'Охота или аукцион'};
 if(!m.source)return {listed:true,unlocked:true,price:m.price,requirement:'',reason:''};
 const e=enemies.find(x=>x.id===m.source);
 if(!e)return {listed:true,unlocked:false,price:m.price,requirement:'Источник недоступен',reason:'Источник недоступен'};
 const requirement='Ур. '+e.lv+' · открыта область «'+zones[e.zone].name+'»'+(e.boss?' · победить '+e.name:'');
 const unlocked=s.lv>=e.lv&&openZone(s,e.zone)&&(!e.boss||s.bosses.includes(e.id));
 return {listed:true,unlocked,price:m.price,requirement,reason:unlocked?'':requirement};
}
function buy(s,k){if(s.fight||s.run)return false;if(Object.hasOwn(premium,k)){const a=premium[k];if(s[k]>0||s.crystals<a.price)return false;s.crystals-=a.price;s[k]=a.duration;return true;}if(k==='potion'){if(s.gold<15)return false;s.gold-=15;s.potions++;return true;}if(k==='boost'){if(s.crystals<5||s.boost)return false;s.crystals-=5;s.boost=180;return true;}if(k.startsWith('card:')){let p=k.slice(5);const q=petShopQuote(s,p);if(!q.unlocked||s.gold<q.price)return false;s.gold-=q.price;s.cards[p]++;return true;}const market={armorCubes:[45,'gold'],cubes:[45,'gold'],skillCubes:[65,'gold'],ruby:[80,'gold'],sapphire:[80,'gold'],amber:[80,'gold'],ancient:[4,'crystals'],powder:[3,'crystals'],restore:[5,'crystals'],mirror:[4,'crystals'],petPowder:[5,'crystals']};if(Object.hasOwn(market,k)){const [price,cur]=market[k];if(s[cur]<price)return false;s[cur]-=price;s[k]++;return true;}let g=Object.hasOwn(gear,k)?gear[k]:null;if(!g||g.dropOnly||s.lv<g.lv||s.owned.length>=ITEM_LIMIT||s.gold<g.price)return false;const id=grantGear(s,k);if(!id)return false;s.gold-=g.price;equip(s,id);return true;}
function equip(s,k){if(s.fight||!s.owned.includes(k)||!gearFor(k)||s.lv<gearFor(k).lv||s.items[k].broken)return false;const slot=gearFor(k).slot;if(slot==='weapon')s.weapon=k;else if(slot==='armor')s.armor=k;else s.extraGear[slot]=k;syncUp(s);return true;}
function upgrade(s,rng=Math.random){return enchant(s,s.weapon,rng);}
export { legendMastery, bossPhase, practiceChain, practiceReady, recordAutoEncounterGift, Dominion, damageEnemy, win, battleGearReward, vfxEvent, rollEnemyDamage, beginFight, damageHero, offlineRewardStates, petEvolutionCanAfford, cast, potion, start, tick, step, petShopQuote, rewardMetaDefault, rewardMetaLoad, recordRiftStake, CITY_POTION_DROP, vfxObserve, vfxDrain, rewardReport, clearRewardReport, isValuableReward, petCast, learn, buy, equip, upgrade };
