import { syncUp } from '../items/gear.mjs';
import { extraPets, companions, petMeta } from '../data/companions.mjs';
import { bossCards, quests, dungeons } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { BossCollection } from '../loot/boss.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { openZone, note } from '../core/profile.mjs';
import { beginFight } from '../combat/battle.mjs';
import { meterFinish } from '../combat/meter.mjs';
import { Roots } from './roots.mjs';
import { DungeonRetry } from './retry.mjs';
import { WorldBoss } from '../world/world-boss.mjs';
// rules
function equipBossCard(s,id){if(s.fight||s.run||id!==null&&(!Object.hasOwn(bossCards,id)||!s.bossCards.includes(id)))return false;s.bossCard=id;syncUp(s);return true;}
function questAvailable(s,id){
 const q=quests[id],prev=s.questState[q?.prev];
 return Object.hasOwn(quests,id)&&openZone(s,q.city)&&(!q.prev||prev?.progress===quests[q.prev].need)&&!s.questState[id];
}
function acceptQuest(s,id){const available=questAvailable(s,id);City.unlock(s);return available&&Object.hasOwn(s.questState,id);}
function questEvent(s,type,target){City.event(s,type,target);}
function claimQuest(s,id,option){return City.questClaim(s,id,option);}
function dungeonOpen(s,id){const d=dungeons[id];return Object.hasOwn(dungeons,id)&&s.lv>=d.entryLv&&openZone({...s,lv:Math.max(s.lv,d.lv)},d.zone)&&(!d.requires||!!s.clears[d.requires]&&s.keys[d.requires]>0);}
function enterDungeon(s,id){if(s.pendingLoot||s.fight||s.run||!dungeonOpen(s,id)||Roots.supports(id)&&!Roots.canEnter(s))return false;const d=dungeons[id];if(d.requires)s.keys[d.requires]--;const early=!openZone(s,d.zone);if(!early)s.zone=d.zone;s.auto=false;s.run={id,room:0,fateLoot:1,gearRolls:3,...(early?{entryLevel:s.lv}:{}),...Roots.entry(s,id)};DungeonRetry.dismiss(s);note(s,'Вход: '+d.name);return true;}
function nextRoom(s){if(s.fight||!s.run)return false;if(Rifts.active(s))return Rifts.begin(s);const d=dungeons[s.run.id];return beginFight(s,d.rooms[s.run.room]);}
function retreat(s){if(s.fight?.worldBoss)return WorldBoss.abandon(s);if(Rifts.active(s))return Rifts.lose(s,'Отступление');if(!s.fight&&!s.run)return false;meterFinish(s,'Отступление');s.fight=null;s.run=null;s.auto=false;note(s,'Ты отступил в лагерь.');return true;}
function roomVictory(s){if(!s.run)return;const id=s.run.id,d=dungeons[id];s.run.room++;if(s.run.room<d.rooms.length){note(s,'Комната очищена. Можно перейти дальше.');return;}s.run=null;s.clears[id]=(s.clears[id]||0)+1;s.gold+=d.gold;s.jp+=d.jp;s.crystals+=s.clears[id]===1||s.lv-d.lv<=15?d.crystals:0;if(d.key){s.keys[d.key]++;note(s,'Найден ключ скрытого подземелья.');}questEvent(s,'clear',id);note(s,'Подземелье пройдено: '+d.name);}
function worldVictory(s,e,rng){questEvent(s,'kill',e.id);if(e.boss){questEvent(s,'boss',e.id);BossCollection.onVictory(s,e,rng);}if(s.run)roomVictory(s);}
const petRules={wolf:{interval:1,skill:'Кровавый укус',cd:6},skel:{interval:1.5,skill:'Костяной заслон',cd:8},fairy:{interval:1.25,skill:'Лунное исцеление',cd:8}};
for(const [id,name,icon,atk,chance,tier,unity,price,style] of extraPets)petRules[id]={...petRules[style],skill:({wolf:"Разящий удар",skel:"Крепкий заслон",fairy:"Свет исцеления"})[style]};
const individualPetSkills={"wolf":{"name":"Кровавый укус","autoCd":6,"manualCd":6,"auto":"Наносит удар и вызывает кровотечение на 4 с.","manual":"Наносит удар и вызывает кровотечение на 4 с."},"skel":{"name":"Костяной заслон","autoCd":8,"manualCd":8,"auto":"Создаёт щит на 5 с, когда здоровье героя ниже 70%.","manual":"Создаёт щит на 5 с."},"fairy":{"name":"Лунное исцеление","autoCd":8,"manualCd":8,"auto":"Восстанавливает здоровье героя, если оно ниже 70%.","manual":"Восстанавливает здоровье героя."},"mistlynx":{"name":"Засада","autoCd":6,"manualCd":6,"auto":"Удар и кровотечение на 4 с. На 4 с повышает шанс попадания героя: например, 90% → 98%, не выше 100% и общего лимита точности.","manual":"Удар и кровотечение на 4 с. На 4 с повышает шанс попадания героя: например, 90% → 98%, не выше 100% и общего лимита точности. Не сокращает действующее кровотечение."},"ironboar":{"name":"Железный покров","autoCd":8,"manualCd":8,"auto":"При здоровье ниже 70% создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов.","manual":"Создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов. Не действует вместе с ослаблением врага."},"iceowl":{"name":"Морозный покров","autoCd":8,"manualCd":8,"auto":"При здоровье ниже 70% лечит героя и замедляет обычные атаки врага на 15% на 3 с.","manual":"Лечит героя и замедляет обычные атаки врага на 15% на 3 с. Не влияет на тяжёлые атаки босса и не складывается с ослаблением."},"starbat":{"name":"Звёздный импульс","autoCd":6,"manualCd":6,"auto":"Удар и кровотечение на 4 с. На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы.","manual":"Удар и кровотечение на 4 с. На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы."},"griffin":{"name":"Пикирование","autoCd":6,"manualCd":6,"auto":"Наносит удар и вызывает кровотечение на 4 с.","manual":"Мощный мгновенный удар вместо собственного кровотечения. Не сбрасывает кровотечение героя."},"titan":{"name":"Рунный барьер","autoCd":8,"manualCd":8,"auto":"При здоровье ниже 70% создаёт щит на 5 с.","manual":"Создаёт щит на 5 с. Если босс готовит тяжёлую атаку, щит на 10% прочнее. Не прерывает атаку."},"seraph":{"name":"Благословение","autoCd":8,"manualCd":8,"auto":"Восстанавливает здоровье героя, если оно ниже 70%.","manual":"Лечит героя. Если босс готовит тяжёлую атаку, остаток лечения сохраняется на 3,25 с и может восстановить здоровье после удара."},"cerberus":{"name":"Тройной укус","autoCd":6,"manualCd":6,"auto":"Наносит удар и вызывает кровотечение на 4 с.","manual":"Три попадания за 0,5 с (50/30/20% урона), один критический бросок на серию. Кровотечение на 2 с; не сокращает действующее."},"wyrm":{"name":"Дыхание древних","autoCd":6,"manualCd":9,"auto":"Наносит удар и вызывает кровотечение на 4 с.","manual":"Мощный одиночный удар вместо собственного кровотечения. Перезарядка 9 с."}};
const merchantCompanions=new Set(['barkheart','geode','mirehex','cinderwing','glyph','rimefang','starweaver','dawnblade']);
for(const [id,[source,,,,,,,,,role,art,name,cd,text,instinct,bonus,when]] of Object.entries(companions)){
 Object.assign(petMeta[id],{source,role,art,instinct,bonus,when,dropOnly:!merchantCompanions.has(id)});
 Object.assign(petRules[id],{cd});
 individualPetSkills[id]={name,autoCd:cd,manualCd:cd,auto:text+(petMeta[id].style==='wolf'?'':' Авто при HP ниже 70%.'),manual:text};
}
for(const [id,v] of Object.entries(individualPetSkills))petRules[id].skill=v.name;
export { questAvailable, petRules, individualPetSkills, dungeonOpen, worldVictory, equipBossCard, acceptQuest, claimQuest, enterDungeon, nextRoom, retreat };
