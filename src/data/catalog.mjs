import { ArtifactRules } from './artifacts.mjs';
import { FateCatalog } from './fate-candidate.mjs';
// rules
const enemies=[
{id:'rat',name:'Пещерная крыса',icon:'🐀',lv:1,hp:48,atk:5,xp:18,jp:8,gold:12,zone:0},
{id:'wolf',name:'Серый волк',icon:'🐺',lv:3,hp:100,atk:9,xp:35,jp:15,gold:23,zone:0,pet:'wolf'},
{id:'guard',name:'Лесной страж',icon:'🌳',lv:5,hp:210,atk:15,xp:90,jp:35,gold:60,zone:0,boss:true},
{id:'skel',name:'Скелет-разведчик',icon:'💀',lv:6,hp:180,atk:19,xp:68,jp:25,gold:40,zone:1,pet:'skel'},
{id:'shade',name:'Теневая фея',icon:'🧚',lv:8,hp:260,atk:25,xp:100,jp:38,gold:55,zone:1,pet:'fairy'},
{id:'warden',name:'Хранитель склепа',icon:'👑',lv:10,hp:530,atk:33,xp:230,jp:85,gold:145,zone:1,boss:true},
{id:'golem',name:'Каменный голем',icon:'🗿',lv:11,hp:420,atk:37,xp:165,jp:65,gold:90,zone:2},
{id:'dragon',name:'Дракон пепла',icon:'🐉',lv:15,hp:1100,atk:48,xp:650,jp:220,gold:350,zone:2,boss:true}];
const zones=[{name:'Лес пробуждения',lv:1,desc:'Первые шаги призывателя.'},{name:'Забытые катакомбы',lv:5,requires:'guard',desc:'Тени, кости и древние тайны.'},{name:'Пепельные руины',lv:10,requires:'warden',desc:'Испытание для опытного героя.'}];
const pets={wolf:{name:'Серый волк',icon:'🐺',atk:7,chance:.65},skel:{name:'Скелет',icon:'💀',atk:12,chance:.4},fairy:{name:'Теневая фея',icon:'🧚',atk:15,chance:.25}};
const gear={twig:{name:'Посох ученика',atk:0,price:0,slot:'weapon'},staff:{name:'Посох сумерек',atk:9,price:150,slot:'weapon'},staff2:{name:'Рунный жезл',atk:19,price:500,slot:'weapon'},robe:{name:'Походная мантия',def:3,price:120,slot:'armor'},robe2:{name:'Мантия хранителя',def:7,price:420,slot:'armor'}};
// R04: distinct equipment records, upgrade paths and skill cards.
Object.assign(gear,{
 hood:{name:'Капюшон странника',def:2,price:75,slot:'head'},boots:{name:'Сапоги следопыта',def:1,price:90,slot:'feet'},ring:{name:'Кольцо искры',atk:2,price:110,slot:'ring'},belt:{name:'Пояс охотника',hp:18,price:130,slot:'belt'},
 helm2:{name:'Шлем хранителя',def:5,price:380,slot:'head',rank:2,lv:10},boots2:{name:'Сапоги пепла',def:4,price:330,slot:'feet',rank:2,lv:10},ring2:{name:'Кольцо сумерек',atk:6,price:450,slot:'ring',rank:2,lv:10},belt2:{name:'Пояс древних',hp:45,price:420,slot:'belt',rank:2,lv:10},
 blade:{name:'Клинок охотника',atk:10,price:170,slot:'weapon'},blade2:{name:'Клинок руин',atk:21,price:520,slot:'weapon',rank:2,lv:10},
 relic:{name:'Жезл пепельного дракона',atk:25,price:800,slot:'weapon',rank:2,lv:10,dropOnly:true}});
for(const k of ['staff2','robe2'])Object.assign(gear[k],{rank:2,lv:10});
for(const g of Object.values(gear)){g.rank??=1;g.lv??=1;}
// R08a: reusable rank sets and a declarative region catalog.
const MAX_LEVEL=150, ITEM_LIMIT=120;
const rankSets=[{id:'silver',label:'Серебряный',rank:2,lv:20,price:850,atk:40,def:13,hp:85},{id:'rune',label:'Рунный',rank:3,lv:30,price:1700,atk:70,def:22,hp:145},{id:'frost',label:'Северный',rank:3,lv:40,price:3000,atk:110,def:34,hp:230},{id:'ember',label:'Огненный',rank:3,lv:50,price:4500,atk:155,def:48,hp:320},{id:'storm',label:'Грозовой',rank:4,lv:80,price:9000,atk:290,def:95,hp:570},{id:'ancient',label:'Древний',rank:5,lv:100,price:15000,atk:420,def:145,hp:850},{id:'abyss',label:'Бездонный',rank:6,lv:120,price:24000,atk:570,def:200,hp:1250},{id:'celestial',label:'Небесный',rank:7,lv:150,price:40000,atk:800,def:285,hp:1750}];
rankSets.push({id:'obsidian',label:'Обсидиановый',rank:3,lv:65,price:6500,atk:215,def:68,hp:430},{id:'moon',label:'Лунный',rank:4,lv:90,price:11500,atk:350,def:120,hp:690},{id:'sun',label:'Солнечный',rank:5,lv:110,price:19000,atk:490,def:175,hp:1050},{id:'void',label:'Пустотный',rank:6,lv:135,price:32000,atk:680,def:240,hp:1500});rankSets.sort((a,b)=>a.lv-b.lv);
for(const r of rankSets){for(const [suffix,label,slot,stat,mul,price] of [['staff','жезл','weapon','atk',1,1],['blade','клинок','weapon','atk',1.05,1],['armor','доспех','armor','def',1,.85],['head','шлем','head','def',.4,.65],['feet','сапоги','feet','def',.35,.6],['ring','перстень','ring','atk',.23,.7],['belt','пояс','belt','hp',1,.7]])gear[r.id+'_'+suffix]={name:r.label+' '+label,slot,rank:r.rank,lv:r.lv,price:Math.round(r.price*price),[stat]:Math.round(r[stat]*mul)};}
gear.rift_watch_belt={name:'Пояс последнего дозора',slot:'belt',rank:7,lv:150,price:19000,hp:1350,dropOnly:true};
// FATE.4 — hero models use a 100% matched base-stat budget before rarity and forge.
const fateBaseGear=Object.entries(gear).filter(([id,g])=>id!=='twig'&&!g.dropOnly);
for(const a of FateCatalog.filter(x=>x.owner==='hero')){
 const candidates=fateBaseGear.filter(([id,g])=>g.slot===a.slot&&g.lv<=a.level&&
   (a.slot!=='weapon'||id.includes(a.form)));
 candidates.sort(([,x],[,y])=>y.lv-x.lv||y.price-x.price);
 const [baseModel,g]=candidates[0];
 const model={name:a.name,slot:a.slot,rank:g.rank,lv:a.level,price:g.price,dropOnly:true,
   fate:Object.freeze({effect:a.effect,pct:a.pct,rarity:a.rarity,source:a.source,baseModel})};
 for(const stat of ['atk','def','hp'])if(g[stat])model[stat]=Math.max(1,Math.round(g[stat]*100/100));
 gear[a.id]=model;
}
ArtifactRules.addModels(gear);
const gearModel=k=>typeof k==='string'?k.split('~')[0]:null;
const gearFor=k=>Object.hasOwn(gear,gearModel(k))?gear[gearModel(k)]:undefined;
const validItemId=k=>typeof k==='string'&&!!gearFor(k)&&(/^[a-z0-9_]+$/.test(k)||/^[a-z0-9_]+~[1-9][0-9]*$/.test(k));
const slots={weapon:'Оружие',armor:'Броня',head:'Голова',feet:'Обувь',ring:'Кольцо',belt:'Пояс'};
const materials={cubes:'Куб атаки',armorCubes:'Куб защиты',ancient:'Древний куб',powder:'Защитный порошок',restore:'Порошок восстановления',skillCubes:'Куб навыков',ruby:'Камень силы',sapphire:'Камень защиты',amber:'Камень жизни'};
const stoneFamilies=[['ruby','Сила','atk',2],['sapphire','Защита','def',2],['amber','Жизнь','hp',12],['healstone','Исцеление','potion',1.2],['wingstone','Поток','regen',1.8],['manastone','Мана','mp',8],['aimstone','Критический шанс','crit',.8],['pawstone','Связь','pet',1.35],['luckstone','Удача','critMult',1.75],['flamestone','Пламя','magic',7]];
const stoneRanks=[1,2,3,4,5,7],stoneLevels=[1,20,30,80,100,150],stoneScale=[1,1.3,1.65,2.05,2.5,3],stoneQualityNames=['Обычный','Необычный','Редкий','Эпический','Легендарный','Мифический'];
const stoneId=(family,q)=>q?family+'_q'+q:family;
const stoneTypes=Object.fromEntries(stoneQualityNames.flatMap((quality,q)=>stoneFamilies.map(([family,name,stat,value],col)=>{const id=stoneId(family,q);return [id,{name,stat,value,quality:q,family,col,minRank:stoneRanks[q],minLv:stoneLevels[q]}]})));
for(const [id,t] of Object.entries(stoneTypes))if(!Object.hasOwn(materials,id))materials[id]='Камень: '+t.name+' · '+stoneQualityNames[t.quality];
const extraStoneDefaults=()=>Object.fromEntries(Object.keys(stoneTypes).filter(id=>!['ruby','sapphire','amber'].includes(id)).map(id=>[id,0]));
export { stoneTypes, stoneScale, gearFor, stoneId, gear, ITEM_LIMIT, rankSets, gearModel, enemies, pets, MAX_LEVEL, zones, materials, extraStoneDefaults, validItemId, stoneFamilies, stoneQualityNames, stoneRanks, stoneLevels, slots };
