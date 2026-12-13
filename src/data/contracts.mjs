import { zones, pets, enemies } from '../data/catalog.mjs';
import { petMeta } from '../data/companions.mjs';
import { dungeons } from '../data/regions.mjs';
import { tradeGoods } from '../data/trade.mjs';
// rules
const guildHuntId=zone=>zone===0?'guardWatch':'hunt-'+zone;
const guildDungeonId=id=>id==='crypt'?'cryptRun':'dungeon-'+id;
const guildCardId=id=>id==='wolf'?'wolfTrail':'card-'+id;
const guildContracts={
 ...Object.fromEntries(zones.map((zone,i)=>{
  const goal=15+3*Math.floor(i/3);
  return [guildHuntId(i),{name:'Дозор охотников',rank:'D',target:'Одержи '+goal+' побед над обычными врагами региона.',zone:i,goal,gold:80+i*22}];
 })),
 ...Object.fromEntries(Object.entries(pets).map(([id,pet])=>{
  const zone=enemies.find(enemy=>enemy.pet===id&&!enemy.dungeonOnly).zone;
  return [guildCardId(id),{name:'Поставка: '+pet.name,rank:'C',target:'Сдай 5 пустых карт этого вида из сумки.',zone,pet:id,goal:5,gold:Math.floor((tradeGoods['summon_'+id]?.base??petMeta[id].price)*3.5)}];
 })),
 ...Object.fromEntries(Object.entries(dungeons).map(([id,d])=>[
  guildDungeonId(id),
  {name:d.name,rank:d.requires?'A':'B',target:'Полностью пройди подземелье 3 раза.',zone:d.zone,dungeon:id,goal:3,gold:Math.max(240,Math.ceil(d.gold/20)*10)}
 ]))
};
const cityContractIndex=new Map();
for(const [i,z] of zones.entries()){
 const dungeon=Object.keys(dungeons).find(id=>dungeons[id].zone===i&&!dungeons[id].requires);
 const boss=enemies.find(e=>e.zone===i&&e.boss&&!e.dungeonOnly);
 const material=['armorCubes','ruby','sapphire','amber'][i%4];
 const supplyId='city-contract-supply-'+i,supplyGoal=2+Math.floor(i/6);
 guildContracts[supplyId]={name:'Припасы для караула',target:'Передай материалы из сумки. '+tradeGoods[material].name+' ×'+supplyGoal+'.',zone:i,goal:supplyGoal,gold:Math.floor(tradeGoods[material].base*supplyGoal*.72),rank:'C',supply:material};
 const variety=[
  ['elite','Охота на элиту',i,2,Math.max(28,Math.round(boss.gold*.14)),'B','Победи двух элитных противников региона.'],
  ['boss','Дозор у печати',boss.id,2,Math.round(boss.gold*.24),'A','Дважды одолей регионального босса.'],
  ['rare','Охотник за редкостями',i,3,Math.max(35,Math.round(boss.gold*.16)),'C','Трижды получи ценную добычу в регионе.'],
  ['petGrowth','Тренировка спутника',i,3,Math.max(35,Math.round(boss.gold*.1)),'C','Повысь уровень питомца трижды во время охоты или на ферме в этом регионе.'],
  ['heroic','Испытание гильдии',dungeon,2,Math.max(75,Math.round(dungeons[dungeon].gold*.18)),i>=10?'SS':'S','Дважды пройди подземелье и победи регионального босса.']
 ];
 if(enemies.some(e=>e.zone===i&&e.pet&&!e.dungeonOnly))
  variety.push(['tame','Друг зверей',i,1,Math.max(20,Math.round(boss.gold*.09)),'C','Успешно приручи существо в регионе.']);
 for(const [type,name,target,need,gold,rank,desc] of variety){
  const id='city-contract-'+type+'-'+i,goal=type==='heroic'?3:need;
  guildContracts[id]={name,target:desc,zone:i,goal,gold,rank,type,dungeon:type==='heroic'?dungeon:undefined};
  if(type==='heroic')continue;
  const key=type+':'+target,list=cityContractIndex.get(key)||[];
  list.push(id);
  cityContractIndex.set(key,list);
 }
}
const guildLegacyGold={wolfTrail:30,guardWatch:65,cryptRun:100};
export { guildContracts, cityContractIndex, guildLegacyGold, guildDungeonId, guildHuntId };
