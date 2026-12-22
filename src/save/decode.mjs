import { Aura } from '../items/aura.mjs';
import { Companions } from '../pets/equipment.mjs';
import { MAX_LEVEL, gearFor, ITEM_LIMIT, validItemId, gearModel, enemies, pets, materials, stoneTypes, gear } from '../data/catalog.mjs';
import { blankItem, affixes } from '../data/equipment.mjs';
import { Loot32, socketCount, masteryLoad, rarityValid, rarityOf } from '../items/gear.mjs';
import { PM, Talent } from '../skills/mastery.mjs';
import { races, paths, jobCap, pathLevel, specLevel, skills, skillMaxRank, skillRankCap } from '../data/skills.mjs';
import { growthValid } from '../skills/racial.mjs';
import { AW2 } from '../crafting/awakening.mjs';
import { PET_LIMIT, companions } from '../data/companions.mjs';
import { newPet, petStageCap, petTrainCap, beltSlots } from '../pets/companions.mjs';
import { keyDefaults, bossCards, quests, dungeons } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { BossCollection } from '../loot/boss.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { MARKET_PERIOD } from '../data/trade.mjs';
import { economyDefaults } from '../economy/trade.mjs';
import { guildLoad, buyerOrdersLoad, validEconomy } from '../economy/contracts.mjs';
import { validFarm, combatAutoLoad } from '../offline/farm.mjs';
import { Echo } from '../items/echo.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { LivingWorld } from '../world/population.mjs';
import { WorldChat } from '../chat/world.mjs';
import { WorldEconomy } from '../economy/market.mjs';
import { WorldArena } from '../arena/arena.mjs';
import { fresh, encounterLoad, openZone } from '../core/profile.mjs';
import { rewardMetaLoad } from '../combat/battle.mjs';
import { Roots } from '../dungeons/roots.mjs';
import { DungeonRetry } from '../dungeons/retry.mjs';
import { Dominion } from '../combat/battle.mjs';
import { WorldBoss } from '../world/world-boss.mjs';
// rules
// The journal inspects the detached input before migration. Never cache parsed saves.
function load(raw,validate=null){
 let x;try{x=JSON.parse(raw)}catch{return null}
 if(typeof validate==='function'&&!validate(x))return null;
 if(!x||![1,2,3,4,5,6,7,8,9].includes(x.version)||typeof x.name!=='string'||!Number.isInteger(x.lv)||x.lv<1||x.lv>(x.version<8?15:x.version===8?50:MAX_LEVEL))return null;const base=fresh(x.name);for(const k of Object.keys(base))if(k in x)base[k]=x[k];for(const k of ['xp','jp','gold','crystals','hp','mp','potions','cubes','up','kills','boost'])if(!Number.isFinite(base[k])||base[k]<0)return null;if(!gearFor(base.weapon)||!Array.isArray(base.owned)||!Array.isArray(base.bosses)||!base.cards||!base.pets||!base.skill||!Array.isArray(base.log))return null;base.version=9;if(x.version===9&&x.starterWolfPending===true)base.starterWolfPending=true;if(x.version===9&&['visible','seen'].includes(x.guardRetryAdvice))base.guardRetryAdvice=x.guardRetryAdvice;base.guildBoard=guildLoad(x.guildBoard);base.buyerOrders=buyerOrdersLoad(x.buyerOrders,Math.floor(base.marketTime/MARKET_PERIOD));base.encounterMeta=encounterLoad(x.encounterMeta);base.rewardMeta=rewardMetaLoad(x.rewardMeta);if(x.version<9){base.legacyProgress=true;for(const p of Object.values(base.pets))if(p&&typeof p==='object')p.legacyProgress=true;base.cards={...fresh('x').cards,...base.cards};base.skillCards={...fresh('x').skillCards,...base.skillCards};base.keys={...keyDefaults(),...base.keys};}if(typeof base.legacyProgress!=='boolean')return null;if(!Object.hasOwn(races,base.race)||!(base.path===null||Object.hasOwn(paths,base.path))||!(base.spec===null||paths[base.path]?.specs.includes(base.spec))||!Number.isInteger(base.jlv)||base.jlv<1||base.jlv>jobCap(base)||!Number.isInteger(base.over)||base.over<0||base.over>10||base.path&&base.lv<pathLevel(base)||base.spec&&base.lv<specLevel(base))return null;base.professionMastery=PM.clean(base,x.professionMastery);base.legendTalents=Talent.valid(base,x.legendTalents);if(!base.legendTalents)return null;if(!growthValid(base,base.growthMastery))return null;base.skill={...fresh('x').skill,...base.skill};for(const k of Object.keys(skills))if(!Number.isInteger(base.skill[k])||base.skill[k]<0||base.skill[k]>skillMaxRank(skills[k])||!skills[k].legend&&base.skill[k]>5&&((skills[k].path&&skills[k].path!==base.path)||(skills[k].spec&&skills[k].spec!==base.spec)||base.skill[k]>skillRankCap(base,skills[k]))||skills[k].legend&&base.skill[k]>0&&(skills[k].spec!==base.spec||base.skill[k]>skillRankCap(base,skills[k])))return null;if(base.armor!==null&&!gearFor(base.armor))return null;if(base.owned.length>ITEM_LIMIT||!base.owned.every(k=>validItemId(k)&&(x.version>=8||k===gearModel(k)))||!base.bosses.every(k=>enemies.some(e=>e.id===k&&e.boss)))return null;if(typeof base.pets!=='object'||Array.isArray(base.pets)||Object.keys(base.pets).length>PET_LIMIT)return null;for(const k of Object.keys(companions))if(!Object.hasOwn(base.cards,k))base.cards[k]=0;
for(const k of Object.keys(pets))if(!Number.isSafeInteger(base.cards[k])||base.cards[k]<0)return null;
if(x.version<5){base.petSeq=1;base.petBelt=[];base.petFarm=null;base.petPowder=0;base.mirror=0;base.tamingRank=0;for(const [id,p] of Object.entries(base.pets)){if(!Object.hasOwn(pets,id)||!p||!Number.isInteger(p.lv)||p.lv<1||p.lv>15||!Number.isFinite(p.xp)||p.xp<0)return null;const n=newPet(id,p.lv,p.xp);n.legacyProgress=true;n.stage=p.lv>12?3:p.lv>6?2:1;base.pets[id]=n;}}
const nonneg=(v,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(v)&&v>=0&&v<=max;
for(const [id,p] of Object.entries(base.pets)){if(!p||!Object.hasOwn(pets,p.species)||!(id===p.species||new RegExp('^'+p.species+'_[1-9][0-9]*$').test(id))||!nonneg(p.lv,MAX_LEVEL)||p.lv<1||!Number.isFinite(p.xp)||p.xp<0||!nonneg(p.jp)||!nonneg(p.stage,3)||p.stage<1||p.lv>petStageCap(p)||p.stage===2&&p.lv<(p.legacyProgress?5:50)||p.stage===3&&p.lv<(p.legacyProgress?10:100)||!nonneg(p.over,p.legacyProgress?3:25)||!nonneg(p.plus,5)||!p.training||!['power','skill','unity'].every(k=>nonneg(p.training[k],petTrainCap(p)))||!p.gear||!['weapon','armor'].every(k=>nonneg(p.gear[k],5))||p.favorite!==undefined&&p.favorite!==true)return null;}
if(!nonneg(base.petSeq)||base.petSeq<1||!nonneg(base.petPowder)||!nonneg(base.mirror)||!nonneg(base.tamingRank,5)||!Array.isArray(base.petBelt)||base.petBelt.length>beltSlots(base))return null;
if(x.companions!==undefined){if(!Companions.valid(base,x.companions))return null;base.companions=x.companions;}
const roles=[base.activePet,base.petFarm,...base.petBelt].filter(k=>k!==null);if(roles.some(k=>!Object.hasOwn(base.pets,k))||new Set(roles).size!==roles.length||base.petBelt.includes(null))return null;
if(!['auto','manual'].includes(base.petMode)||!openZone(base,base.zone))return null;// Old shared weapon bonus belongs only to the weapon equipped at migration.
if(x.version<4){base.items=Object.fromEntries(base.owned.map(k=>[k,blankItem('plain',k===base.weapon?Math.min(20,Math.floor(base.up)):0)]));base.extraGear={head:null,feet:null,ring:null,belt:null};base.skillCards=fresh('x').skillCards;base.skillEquipped={};}
const obj=v=>v&&typeof v==='object'&&!Array.isArray(v);if(!obj(base.items)||!obj(base.extraGear)||!obj(base.skillCards)||!obj(base.skillEquipped)||new Set(base.owned).size!==base.owned.length||!base.owned.includes(base.weapon)||base.armor&&!base.owned.includes(base.armor)||gearFor(base.weapon).slot!=='weapon'||base.armor&&gearFor(base.armor).slot!=='armor')return null;
for(const k of Object.keys(materials))if(!Number.isSafeInteger(base[k])||base[k]<0)return null;
for(const k of base.owned){const a=base.items[k];if(!obj(a)||!Number.isInteger(a.plus)||a.plus<0||a.plus>20||!Number.isInteger(a.grade)||a.grade<1||a.grade>10||typeof a.broken!=='boolean'||!Object.hasOwn(affixes,a.affix)||!Array.isArray(a.stones)||a.stones.length>socketCount(k)||!a.stones.every(st=>Object.hasOwn(stoneTypes,st)&&gearFor(k).rank>=stoneTypes[st].minRank&&base.lv>=stoneTypes[st].minLv))return null;if(!Loot32.valid(a,gearFor(k)))return null;Loot32.migrateReforge(a);if(gearFor(k).fate&&a.rarity!==gearFor(k).fate.rarity)return null;if(a.favorite!==true)delete a.favorite;masteryLoad(a,gearFor(k));if(!AW2.validState(gearFor(k).slot,a.awaken)||a.awaken&&!['weapon','armor','head','feet'].includes(gearFor(k).slot))return null;}
if(Object.keys(base.items).some(k=>!base.owned.includes(k)))return null;const readReserved=p=>{const a=p?.item;if(!p||!Object.hasOwn(gear,p.model)||!obj(a)||a.proposal||!Loot32.valid(a,gear[p.model])||!rarityValid(a.rarity)||gear[p.model].fate&&a.rarity!==gear[p.model].fate.rarity||!Object.hasOwn(affixes,a.affix)||a.plus!==0||a.grade!==1||a.broken!==false||!Array.isArray(a.stones)||a.stones.length||(p.reserved!==undefined&&p.reserved!==true)||!(p.reserved||rarityOf(a,gear[p.model])>=1||gear[p.model].dropOnly||a.affix!=='plain'))return null;return {model:p.model,...(p.reserved?{reserved:true}:{}),item:masteryLoad({...blankItem(a.affix),rarity:a.rarity,mastery:a.mastery,...(a.lines?{lines:a.lines,temper:a.temper}:{})},gear[p.model])};};
if(x.pendingLoot!==undefined){base.pendingLoot=readReserved(x.pendingLoot);if(!base.pendingLoot)return null;}
if(x.pendingLootQueue!==undefined){if(!base.pendingLoot||!Array.isArray(x.pendingLootQueue)||!x.pendingLootQueue.length||x.pendingLootQueue.length>7)return null;base.pendingLootQueue=x.pendingLootQueue.map(readReserved);if(base.pendingLootQueue.some(p=>!p))return null;}
if(x.version<8)base.itemSeq=1;if(!nonneg(base.itemSeq)||base.itemSeq<1||base.owned.some(k=>k.includes("~")&&Number(k.split("~")[1])>=base.itemSeq))return null;if(base.lv<gearFor(base.weapon).lv||base.armor&&base.lv<gearFor(base.armor).lv)return null;
for(const k of Object.keys(base.extraGear))if(!['head','feet','ring','belt'].includes(k)||base.extraGear[k]!==null&&(!base.owned.includes(base.extraGear[k])||gearFor(base.extraGear[k]).slot!==k||base.lv<gearFor(base.extraGear[k]).lv))return null;
for(const k of Object.keys(skills)){if(skills[k].legend&&!Object.hasOwn(base.skillCards,k))base.skillCards[k]=[0,0,0,0,0];const a=base.skillCards[k],r=base.skillEquipped[k]??0;if(!Array.isArray(a)||a.length!==5||!a.every(n=>Number.isSafeInteger(n)&&n>=0)||!Number.isInteger(r)||r<0||r>5||r>0&&!base.skill[k])return null;}
if(x.version<6){base.questState={};base.clears={};base.keys=keyDefaults();base.bossCards=[];base.bossCard=null;}
if(!obj(base.questState)||!obj(base.clears)||!obj(base.keys)||Object.keys(base.keys).length!==Object.keys(keyDefaults()).length||!Object.keys(keyDefaults()).every(k=>nonneg(base.keys[k]))||!Array.isArray(base.bossCards)||new Set(base.bossCards).size!==base.bossCards.length||!base.bossCards.every(k=>Object.hasOwn(bossCards,k))||base.bossCard!==null&&!base.bossCards.includes(base.bossCard))return null;
base.bossCollection=BossCollection.restore(x.version<6?undefined:x.bossCollection,base.bossCards);if(!base.bossCollection)return null;
for(const [id,a] of Object.entries(base.questState)){if(!Object.hasOwn(quests,id)||!obj(a)||!['active','claimed'].includes(a.status)||!nonneg(a.progress,quests[id].need)||a.status==='claimed'&&a.progress!==quests[id].need)return null;}
for(const [id,n] of Object.entries(base.clears))if(!Object.hasOwn(dungeons,id)||!nonneg(n)||!n)return null;
if(x.version<7)Object.assign(base,economyDefaults());if(!validEconomy(base)||!validFarm(base))return null;
base.combatAuto=combatAutoLoad(base,x.combatAuto);base.echo=Echo.restore(base,x.echo);base.cityStory=City.restore(x.cityStory);if(!base.echo||!base.cityStory)return null;City.migrate(base,x.cityStory===undefined);base.rifts=Rifts.restore(x.rifts);if(!base.rifts)return null;base.livingWorld=LivingWorld.restore(x.livingWorld,base.name,base.race);if(!base.livingWorld)return null;base.worldChat=WorldChat.restore(x.worldChat,base.livingWorld);if(!base.worldChat)return null;base.worldEconomy=WorldEconomy.restore(x.worldEconomy,base.livingWorld,base.listings);if(!base.worldEconomy)return null;base.worldArena=WorldArena.restore(x.worldArena,base.livingWorld);if(!base.worldArena)return null;base.aura=Aura.restore(x.aura);if(!base.aura)return null;Aura.syncArena(base.aura,base.worldArena,WorldArena.tiers);
base.run=null;base.up=base.items[base.weapon].plus;base.fight=null;base.auto=false;
base.hp=Math.min(maxHp(base),base.hp);base.mp=Math.min(maxMp(base),base.mp);
if(x.legendTalents===undefined&&x.run?.kind==='rift'&&obj(x.fight?.cd))for(const k of Object.keys(skills))if(skills[k].legend&&!Object.hasOwn(x.fight.cd,k))x.fight.cd[k]=0;
if(!Rifts.resume(base,x.run,x.fight)||base.offlineTarget===':rift'&&!Rifts.active(base)&&!Rifts.offlineReady(base))return null;
if(!Dominion.restore(base,x.dominion)||Roots.hasContract(x.run)&&base.fight||!Roots.load(base,x))return null;
if(!WorldBoss.restore(base,x))return null;
if(x.version===9)DungeonRetry.restore(base,x.dungeonRetry);
return base;}
export { load };
