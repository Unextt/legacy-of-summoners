import { enemies, ITEM_LIMIT, gearFor } from '../data/catalog.mjs';
import { equipped } from '../data/equipment.mjs';
import { rarityOf, sellGear } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { canLearn } from '../characters/profession.mjs';
import { petNeed, petGain } from '../pets/companions.mjs';
import { quests } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { maxHp, maxMp, need } from '../characters/stats.mjs';
import { OFFLINE_LIMIT, TRADE_OFFLINE_LIMIT, marketTick } from '../economy/contracts.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { LivingWorld } from '../world/population.mjs';
import { WorldChat } from '../chat/world.mjs';
import { WorldEconomy } from '../economy/market.mjs';
import { openZone, note } from '../core/profile.mjs';
import { offlineRewardStates, cast, potion, start, tick } from '../combat/battle.mjs';
import { meterFinish } from '../combat/meter.mjs';
// rules
function farmDefaults(){return {farm:{enabled:false,offline:false,skills:['bolt'],potionAt:45,stopHp:25,stopMp:0,stopNoPotions:false,stopFull:false,sellLower:false},farmReason:'',farmGoldCarry:0,offlineStamp:null,offlineTarget:null};}
function validFarm(s){const f=s.farm;return Number.isSafeInteger(s.farmGoldCarry)&&s.farmGoldCarry>=0&&s.farmGoldCarry<1000000&&!!f&&typeof f==='object'&&['enabled','offline','stopNoPotions','stopFull','sellLower'].every(k=>typeof f[k]==='boolean')&&Array.isArray(f.skills)&&f.skills.length<=Object.keys(skills).length&&new Set(f.skills).size===f.skills.length&&f.skills.every(k=>Object.hasOwn(skills,k))&&[0,30,45,60,75].includes(f.potionAt)&&[10,25,40].includes(f.stopHp)&&[0,10,25].includes(f.stopMp)&&typeof s.farmReason==='string'&&s.farmReason.length<=100&&(s.offlineStamp===null||Number.isSafeInteger(s.offlineStamp)&&s.offlineStamp>=0)&&(s.offlineTarget===null||typeof s.offlineTarget==='string'&&(s.offlineTarget===':rift'||enemies.some(e=>e.id===s.offlineTarget&&!e.boss&&!e.dungeonOnly)))&&(s.offlineStamp!==null||s.offlineTarget===null);}
// Automated field hunts retain loot, XP and JP. Only the monster's purse is
// scaled: 8% at L1 to 12% at L150; low targets inherit the normal XP relevance.
// Keep millionths in the profile so sub-coin kills are neither rounded up per
// kill nor lost when stopping, changing targets or switching online/offline.
function automaticHuntCoins(s,e,gross,entryLevel=s.lv){
 if(!Number.isSafeInteger(gross)||gross<=0)return 0;
 const level=Math.max(1,Math.min(150,entryLevel,e.lv));
 const rate=800+Math.round(400*(level-1)/149);
 const relevance=entryLevel<=15?100:Math.max(5,100-9*Math.max(0,entryLevel-e.lv-5));
 const u=gross*rate*relevance+(s.farmGoldCarry||0);s.farmGoldCarry=u%1000000;
 return Math.floor(u/1000000);
}
function configureFarm(s,k,v){if(!Object.hasOwn(s.farm,k))return false;const f={...s.farm};if(k==='skills'){if(!Object.hasOwn(skills,v)||!s.skill[v]||!canLearn(s,v))return false;f.skills=f.skills.includes(v)?f.skills.filter(x=>x!==v):[...f.skills,v];}else f[k]=v;const draft={...s,farm:f};if(!validFarm(draft))return false;s.farm=f;if(!f.enabled)s.farmReason='';return true;}
function eligible(s,id){const e=enemies.find(e=>e.id===id);return !!e&&!e.boss&&!e.dungeonOnly&&openZone(s,e.zone);}
function farmActive(s){return s.farm.enabled&&s.auto&&s.fight&&!s.fight.dom&&!s.fight.worldBoss&&!s.run&&!s.fight.tame&&(!s.fight.elite||s.fight.autoEncounter===true)&&eligible(s,s.fight.id);}
function farmStopReason(s){if(s.pendingLoot||s.echo.reserve)return 'Забери ценную добычу';const f=s.farm;if(s.hp/maxHp(s)*100<=f.stopHp)return 'Низкое здоровье';if(f.stopMp&&s.mp/maxMp(s)*100<=f.stopMp)return 'Мало маны';if(f.stopNoPotions&&!s.potions)return 'Зелья закончились';if(f.stopFull&&s.owned.length>=ITEM_LIMIT)return 'Инвентарь заполнен';return '';}
// Only a previously armed field hunt can continue. Optional encounters do not select
// another enemy, consume tickets, spend currencies, or override the owner's safety settings.
function huntPauseReason(s){return s.farm.enabled?farmStopReason(s):s.pendingLoot||s.echo.reserve?'Забери ценную добычу':s.hp<=maxHp(s)*.35?'Низкое здоровье':'';}
function repeatHunt(s,id){
 if(!s.auto||s.fight||s.run||!eligible(s,id))return false;
 const reason=huntPauseReason(s);if(reason){stopFarm(s,reason);return false;}
 if(start(s,id))return true;stopFarm(s,'Цель недоступна');return false;
}
function stopFarm(s,reason){meterFinish(s,reason);s.auto=false;s.fight=null;s.farmReason=reason;note(s,'Автоохота остановлена: '+reason);}
/* R12.6 online battle-skill automation. Defaults off; independent from offline farm. */
const combatAutoDefault=()=>({enabled:false,skills:[]});
const autoKeys=['farm','boss','survival','pvp'];
function autoList(s,raw){
 return Array.isArray(raw)?[...new Set(raw.filter(k=>typeof k==='string'&&Object.hasOwn(skills,k)&&s.skill[k]>0&&canLearn(s,k)))]:[];
}
function combatAutoLoad(s,raw){
 const read=a=>({enabled:a?.enabled===true,skills:autoList(s,a?.skills)});
 const current=read(raw);
 // Legacy saves remain byte-compatible until a profile is selected.
 if(!autoKeys.includes(raw?.active))return current;
 const profiles={};
 for(const id of autoKeys)if(id!==raw.active)profiles[id]=read(raw.profiles?.[id]);
 return {...current,active:raw.active,profiles};
}
function configureCombatAuto(s,k){
 if(typeof k!=='string')return false;
 const a=s.combatAuto,[op,id]=k.split(':');
 if(op==='profile'&&autoKeys.includes(id)){
  if((a.active||'farm')===id)return true;
  const profiles=a.profiles||{};
  profiles[a.active||'farm']={enabled:a.enabled,skills:[...a.skills]};
  const next=profiles[id]||combatAutoDefault();delete profiles[id];
  s.combatAuto=combatAutoLoad(s,{...next,active:id,profiles});
  return true;
 }
 if(op==='up'||op==='down'){
  const i=a.skills.indexOf(id),j=i+(op==='up'?-1:1);
  if(i<0||j<0||j>=a.skills.length)return false;
  [a.skills[i],a.skills[j]]=[a.skills[j],a.skills[i]];return true;
 }
 if(k==='toggle'){a.enabled=!a.enabled;return true;}
 if(!Object.hasOwn(skills,k)||!s.skill[k]||!canLearn(s,k))return false;
 a.skills=a.skills.includes(k)?a.skills.filter(x=>x!==k):[...a.skills,k];return true;
}
function combatAutoActive(s){return !!(s.fight&&s.combatAuto?.enabled&&s.combatAuto.skills.length&&(!offlineRewardStates.has(s)||Rifts.active(s)));}
// LEGEND.7: apply context-sensitive automation only to the new abilities.
function legendAutoEligible(s,k){const a=skills[k],f=s.fight;if(!a?.legend)return true;if(!f||a.needsPet&&!s.pets[s.activePet])return false;
 const ops=a.legend,has=op=>ops.some(o=>o[0]===op),hp=s.hp/maxHp(s),mp=s.mp/maxMp(s);
 if(has('sacrifice')&&hp<.30)return false;
 const damage=ops.some(o=>['magic','strike','pet','pair','burn','bleed'].includes(o[0]));
 if(damage)return true;
 const heal=(has('heal')||has('leech'))&&hp<=.70;
 const ward=(has('shield')||has('packward'))&&(hp<=.85||f.telegraph>0)&&(!has('shield')||f.shield<=0)&&(!has('packward')||!f.packWardLeft||!f.packWard);
 const mana=has('mana')&&mp<=.65;
 const bond=has('bond')&&!!s.pets[s.activePet]&&!(f.effects.bond>0);
 const control=has('interrupt')&&f.telegraph>0;
 return heal||ward||mana||bond||control;
}
function legendAutoOrder(s,keys){if(!s.fight?.telegraph)return keys;const interrupt=keys.filter(k=>skills[k]?.legend?.some(o=>o[0]==='interrupt'));return interrupt.length?[...interrupt,...keys.filter(k=>!interrupt.includes(k))]:keys;}
function combatAutoCast(s,rng){if(!combatAutoActive(s))return false;for(const k of legendAutoOrder(s,s.combatAuto.skills))if(legendAutoEligible(s,k)&&cast(s,k,rng))return true;return false;}
function autoActions(s,rng){const f=s.farm, hp=s.hp/maxHp(s)*100;if(f.potionAt&&hp<=f.potionAt)potion(s);const reason=farmStopReason(s);if(reason){stopFarm(s,reason);return;}if(combatAutoActive(s))return;for(const k of legendAutoOrder(s,f.skills)){const a=skills[k],now=s.fight;if(!now)return;if(a.legend){if(legendAutoEligible(s,k)&&cast(s,k,rng))break;continue;}if((['drain','renewal','spiritward'].includes(k)||['drain','heal'].includes(a.effect))&&s.hp/maxHp(s)>.70)continue;if((['ward','bastion'].includes(k)||a.effect==='shield')&&(now.shield>0||s.hp/maxHp(s)>.80))continue;if(k==='curse'&&(s.race==='wild'?now.racial?.poison>0:now.effects.weak>0))continue;if((k==='bond'||a.effect==='bond')&&now.effects.bond>0)continue;if(cast(s,k,rng))break;}}
function filterDrop(s,id,e,f){if(!s.farm.enabled||!s.auto||!s.farm.sellLower||s.run||e.boss||f.tame)return false;const a=s.items[id],g=gearFor(id),current=equipped(s).find(k=>gearFor(k).slot===g.slot);if(!current||s.items[current].broken||g.dropOnly||rarityOf(a,g)>=1||g.lv>=gearFor(current).lv||g.rank>=gearFor(current).rank||a.affix!=='plain'||a.plus||a.grade!==1||a.stones.length)return false;if(sellGear(s,id)){note(s,'Фильтр добычи: продано '+g.name);return true;}return false;}
function offlineHuntReason(s,id){if(!eligible(s,id))return 'Выбери доступного обычного противника';if(s.run)return 'Сначала выйди из подземелья';if(s.fight&&(s.fight.worldBoss||s.fight.dom||s.fight.id!==id||s.fight.tame||s.fight.elite&&!s.fight.autoEncounter))return 'Сначала заверши текущий бой';if(s.hp<=0)return 'Восстанови здоровье';return farmStopReason(s);}
function startOfflineHunt(s,id){const reason=offlineHuntReason(s,id);if(reason)return {ok:false,reason};if(!s.fight&&!start(s,id))return {ok:false,reason:'Не удалось начать бой'};s.farm={...s.farm,enabled:true,offline:true};s.auto=true;s.farmReason='';return {ok:true};}
function checkpoint(s,now=Date.now()){if(!Number.isSafeInteger(now)||now<0)return false;s.livingWorld=LivingWorld.advance(s.livingWorld,now);s.worldChat=WorldChat.advance(s.worldChat,s.livingWorld,now);const prevEconomy=s.worldEconomy;s.worldEconomy=WorldEconomy.advance(prevEconomy,s.livingWorld,now);const linked=WorldEconomy.linkChat(s.worldEconomy,prevEconomy,s.worldChat,s.livingWorld,now);s.worldEconomy=linked.economy;s.worldChat=linked.chat;s.offlineStamp=Math.max(s.offlineStamp??0,now);s.offlineTarget=Rifts.offlineReady(s)?':rift':s.farm.offline&&farmActive(s)?s.fight.id:null;return true;}
function xpTotal(s){let sum=s.xp;for(let i=1;i<s.lv;i++)sum+=need({lv:i});return sum;}
function settleOffline(s,now=Date.now(),rng=Math.random){if(!Number.isSafeInteger(now)||s.offlineStamp===null||now<s.offlineStamp)return null;const elapsed=Math.floor((now-s.offlineStamp)/1000);if(elapsed<1)return null;const target=s.offlineTarget,seconds=Math.min(elapsed,OFFLINE_LIMIT),tradeSeconds=Math.min(elapsed,TRADE_OFFLINE_LIMIT),farmId=s.petFarm,oldPet=s.pets[farmId],oldPetLv=oldPet?.lv||0,oldPetXp=oldPet?.xp||0;const readyBefore=new Set(Object.keys(quests).filter(id=>City.ready(s,id)));const echoBefore={...s.echo.received},auraChestsBefore=s.aura?.chests||0;const before={kills:s.kills,riftWins:s.rifts.wins,gold:s.gold,jp:s.jp,xp:xpTotal(s),lv:s.lv,crystals:s.crystals,souls:s.souls,potions:s.potions,income:s.marketIncome,listed:s.listings.length,gear:s.owned.length,cards:Object.values(s.cards).reduce((a,b)=>a+b,0)};
// Unlike a fresh field target, a special encounter cannot be reconstructed by ID (mimic,
 // two waves, escape deadline, etc.). Resume precisely its recorded phase if it was armed.
const savedEncounter=s.auto&&s.fight?.autoEncounter===true&&s.fight.id===target&&!s.run?s.fight:null;
s.offlineStamp=now;s.offlineTarget=null;s.auto=false;
let used=0,reason='',passive=0;
if(target===':rift'||Rifts.active(s)){
  if(target===':rift'&&Rifts.offlineReady(s)){
    used=Rifts.offline(s,seconds);
    reason=s.rifts.last?.status||'Прохождение разлома сохранено';
  }
}else if(!s.fight?.worldBoss){
s.fight=null;s.run=null;
if(s.farm.enabled&&s.farm.offline&&eligible(s,target)){s.auto=true;s.farmReason='';reason=farmStopReason(s);if(!reason&&((savedEncounter&&(s.fight=savedEncounter))||start(s,target))){offlineRewardStates.add(s);try{while(used<seconds&&s.auto&&s.fight){tick(s,rng,.25);used+=.25;}}finally{offlineRewardStates.delete(s);}reason=s.farmReason||(!s.auto||!s.fight?'Охота завершилась':'Лимит времени');}else reason=reason||'Цель недоступна';s.auto=false;if(!s.fight?.autoEncounter)s.fight=null;}}
// Passive farm is distinct from battle XP: only idle whole minutes, capped by the same 2h budget.
if(s.farm.offline&&s.pets[farmId]){for(let m=0;m<Math.floor((seconds-used)/60);m++){const p=s.pets[farmId],amount=Math.max(1,Math.floor(petNeed(p)*.02));petGain(s,farmId,amount);passive++;}}
// Market continues during the remainder without expiring active-time premium buffs.
marketTick(s,Math.max(0,tradeSeconds-used));const p=s.pets[farmId];return {elapsed,questsReady:Object.keys(quests).filter(id=>City.ready(s,id)&&!readyBefore.has(id)),simulated:used,tradeSeconds,reason:reason||(target?'Охота отключена':'Автоохота не была запущена'),kills:s.kills-before.kills,rift:target===':rift',riftWins:s.rifts.wins-before.riftWins,gold:s.gold-before.gold,jp:s.jp-before.jp,xp:xpTotal(s)-before.xp,levels:s.lv-before.lv,crystals:s.crystals-before.crystals,souls:s.souls-before.souls,potions:s.potions-before.potions,gear:s.owned.length-before.gear,cards:Object.values(s.cards).reduce((a,b)=>a+b,0)-before.cards,market:s.marketIncome-before.income,sold:before.listed-s.listings.length,farmLevels:(p?.lv||0)-oldPetLv,farmXpDelta:(p?.xp||0)-oldPetXp,farmMinutes:passive,auraChests:(s.aura?.chests||0)-auraChestsBefore,echo:Object.fromEntries(Object.entries(s.echo.received).map(([k,n])=>[k,n-echoBefore[k]]))};}
export { automaticHuntCoins, huntPauseReason, repeatHunt, legendAutoEligible, legendAutoOrder, combatAutoActive, xpTotal, combatAutoDefault, farmDefaults, stopFarm, filterDrop, farmStopReason, farmActive, autoActions, combatAutoCast, validFarm, combatAutoLoad, configureCombatAuto, configureFarm, offlineHuntReason, startOfflineHunt, checkpoint, settleOffline };
