import { enemies, zones, gear } from '../data/catalog.mjs';
import { stoneBonus } from '../items/stones.mjs';
import { bonusEquip, Loot32 } from '../items/gear.mjs';
import { PM } from '../skills/mastery.mjs';
import { specs } from '../data/skills.mjs';
import { growthEffects } from '../skills/racial.mjs';
import { aw } from '../characters/jobs.mjs';
import { extraPets } from '../data/companions.mjs';
// rules
const petPower=s=>(s.race==='wild'?1.1:1)*(s.path==='summoner'?(s.lv>=50?1.65:1.15):1)*(s.spec==='beast'?1.25:1)*(specs[s.spec]?.pet||1)*(s.fight?.effects.bond>0?1.4:1)*(1+(bonusEquip(s,'petPct')+Loot32.stat(s,'petPct')+stoneBonus(s,'pet'))/100)*(1+PM.effects(s).pet/100)*(1+Math.min(14,growthEffects(s).petPower+aw(s).petPower)/100);
const enemyRules={rat:[1.25,0,0],wolf:[1,1,1],guard:[1.5,4,3],skel:[1.25,4,2],shade:[1.25,2,8],warden:[1.5,7,5],golem:[1.75,12,4],dragon:[1.5,10,12]};
// R06: data-driven world, quest journal, instanced dungeons and boss cards.
const cities=[{name:'Приют Искателей',npc:'Элира, наставница',desc:'Первый лагерь на границе леса.'},{name:'Крепость Ворон',npc:'Бран, хранитель печатей',desc:'Оплот охотников за нежитью.'},{name:'Пепельная цитадель',npc:'Сайра, исследовательница',desc:'Последняя крепость перед руинами.'}];
const dungeons={
 roots:{name:'Подземелье старых корней',zone:0,lv:4,rooms:['rootling','rootling','rootking'],gold:120,jp:45,crystals:4},
 crypt:{name:'Глубокий склеп',zone:1,lv:8,rooms:['cryptguard','cryptwraith','cryptlord'],gold:240,jp:90,crystals:6,key:'crypt'},
 ash:{name:'Храм пепла',zone:2,lv:12,rooms:['ashguard','ashguard','ashlord'],gold:400,jp:140,crystals:8,key:'ash'},
 hiddenCrypt:{name:'Скрытый склеп',zone:1,lv:11,rooms:['cryptwraith','nightguard','nightlord'],gold:380,jp:120,crystals:10,requires:'crypt'},
 hiddenAsh:{name:'Скрытое святилище',zone:2,lv:15,rooms:['ashguard','nightguard','voidlord'],gold:650,jp:200,crystals:14,requires:'ash'}
};
for(const [id,name,icon,lv,hp,atk,xp,jp,gold,zone,boss,rule] of [
 ['rootling','Корневой ползун','🌿',4,125,11,45,18,30,0,false,[1.25,2,2]],
 ['rootking','Сердце корней','🌲',5,260,17,110,42,75,0,true,[1.5,4,4]],
 ['cryptguard','Страж гробницы','🛡️',8,235,23,85,32,55,1,false,[1.5,6,3]],
 ['cryptwraith','Призрак склепа','👻',9,285,26,105,40,65,1,false,[1.25,3,7]],
 ['cryptlord','Владыка склепа','☠️',10,600,36,260,95,160,1,true,[1.5,8,7]],
 ['ashguard','Пепельный рыцарь','⚔️',12,460,39,180,70,100,2,false,[1.5,12,6]],
 ['ashlord','Владыка пепла','🔥',14,950,46,440,165,260,2,true,[1.5,12,10]],
 ['nightguard','Страж бездны','🦇',12,480,42,190,75,115,1,false,[1.25,9,10]],
 ['nightlord','Безымянный король','👁️',12,980,49,480,180,280,1,true,[1.5,11,12]],
 ['voidlord','Вестник пустоты','🌑',15,1650,65,800,280,480,2,true,[1.5,16,15]]
]){enemies.push({id,name,icon,lv,hp,atk,xp,jp,gold,zone,boss,dungeonOnly:true});enemyRules[id]=rule;}
const bossCards=Object.fromEntries([
 ['guard','Карта лесного стража','hp',25,.20],['warden','Карта хранителя склепа','def',4,.20],['dragon','Карта дракона пепла','atk',8,.20],
 ['rootking','Карта сердца корней','hp',35,.30],['cryptlord','Карта владыки склепа','def',5,.30],['ashlord','Карта владыки пепла','atk',9,.30],['nightlord','Карта безымянного короля','hp',65,.50],['voidlord','Карта вестника пустоты','atk',13,.50]
].map(([id,name,stat,value,chance])=>[id,{name,stat,value,chance}]));
const quests={
 q1:{city:0,name:'Первые шаги',desc:'Победи 3 пещерных крыс.',type:'kill',target:'rat',need:3,gold:45,jp:25,xp:35},
 q2:{city:0,name:'Зов леса',desc:'Победи 3 серых волков.',type:'kill',target:'wolf',need:3,gold:70,jp:40,xp:65,prev:'q1'},
 q3:{city:0,name:'Печать леса',desc:'Одолей Лесного стража.',type:'boss',target:'guard',need:1,gold:100,jp:45,xp:80,prev:'q2'},
 q4:{city:0,name:'Под старыми корнями',desc:'Пройди подземелье старых корней.',type:'clear',target:'roots',need:1,gold:130,jp:50,xp:100,prev:'q3'},
 q5:{city:1,name:'Беспокойные мертвецы',desc:'Победи 4 скелетов-разведчиков.',type:'kill',target:'skel',need:4,gold:160,jp:65,xp:120},
 q6:{city:1,name:'Глубокий склеп',desc:'Пройди Глубокий склеп.',type:'clear',target:'crypt',need:1,gold:250,jp:100,xp:180,prev:'q5'},
 q7:{city:1,name:'За тайной дверью',desc:'Пройди Скрытый склеп.',type:'clear',target:'hiddenCrypt',need:1,gold:350,jp:130,xp:250,prev:'q6'},
 q8:{city:2,name:'Пепельная печать',desc:'Одолей Дракона пепла.',type:'boss',target:'dragon',need:1,gold:350,jp:140,xp:250},
 q9:{city:2,name:'Древний храм',desc:'Пройди Храм пепла.',type:'clear',target:'ash',need:1,gold:400,jp:160,xp:300,prev:'q8'},
 q10:{city:2,name:'По ту сторону',desc:'Пройди Скрытое святилище.',type:'clear',target:'hiddenAsh',need:1,gold:650,jp:220,xp:400,prev:'q9'}
};
// Each region supplies monsters, a city, one dungeon and two quest objectives.
const regionCatalog=[
 {id:'mist',name:'Туманные земли',city:'Гавань Туманов',npc:'Лира, следопыт',lv:15,requires:'dragon',mobs:[['mistwolf','Туманный хищник','🐺',16],['mistwitch','Болотная ведьма','🧙',19],['mistking','Князь тумана','👑',22]],dungeon:'Затонувшая крепость'},
 {id:'iron',name:'Железные пустоши',city:'Железный бастион',npc:'Дорн, кузнец',lv:22,requires:'mistking',mobs:[['ironbeast','Железный зверь','🦏',23],['ironmage','Рунный колдун','🔮',27],['ironking','Титан пустоши','🗿',30]],dungeon:'Рунная шахта'},
 {id:'frost',name:'Северный предел',city:'Северный дозор',npc:'Ингрид, хранительница',lv:30,requires:'ironking',mobs:[['frostwolf','Морозный волк','🐺',31],['frostmage','Ледяной призрак','👻',36],['frostking','Владыка зимы','❄️',40]],dungeon:'Ледяная обитель'},
 {id:'star',name:'Край угасших звёзд',city:'Последний маяк',npc:'Эйдан, звездочёт',lv:40,requires:'frostking',mobs:[['starbeast','Пожиратель света','🦇',41],['starmage','Проводник пустоты','🌑',46],['starking','Архонт звёзд','🐉',50]],dungeon:'Чертог Архонта'},
{"id": "sunland", "name": "Земли рассвета", "city": "Солнечный форт", "npc": "Астра, разведчица", "lv": 50, "requires": "starking", "mobs": [["sungriffin", "Грифон рассвета", "🦅", 51], ["sunknight", "Солнечный рыцарь", "⚔️", 57], ["sunking", "Владыка рассвета", "☀️", 65]], "dungeon": "Золотой храм"},
{"id": "glass", "name": "Стеклянная пустыня", "city": "Оазис стекла", "npc": "Салир, проводник", "lv": 65, "requires": "sunking", "mobs": [["glassguard", "Рунный титан", "🗿", 66], ["glasswitch", "Песчаная ведьма", "🦂", 73], ["glassking", "Стеклянный император", "👑", 80]], "dungeon": "Хрустальный лабиринт"},
{"id": "moonland", "name": "Лунные топи", "city": "Лунный дозор", "npc": "Луна, лекарь", "lv": 80, "requires": "glassking", "mobs": [["moonbeast", "Лунный зверь", "🐺", 81], ["moonmage", "Лунная жрица", "🌙", 87], ["moonking", "Король полнолуния", "🌕", 90]], "dungeon": "Затонувшая луна"},
{"id": "celestial", "name": "Небесный разлом", "city": "Небесная гавань", "npc": "Аурел, хранитель", "lv": 90, "requires": "moonking", "mobs": [["celestialseraph", "Серафим", "✨", 91], ["celestialguard", "Небесный страж", "🛡️", 96], ["celestialking", "Владыка небес", "⚡", 100]], "dungeon": "Врата небес"},
{"id": "abyssland", "name": "Бездонный каньон", "city": "Форт бездны", "npc": "Варн, охотник", "lv": 100, "requires": "celestialking", "mobs": [["abysshound", "Цербер бездны", "🐺", 101], ["abysswitch", "Жнец бездны", "💀", 110], ["abyssking", "Архонт бездны", "🔥", 120]], "dungeon": "Чертог глубин"},
{"id": "voidland", "name": "Предел пустоты", "city": "Последний оплот", "npc": "Нокс, хронист", "lv": 120, "requires": "abyssking", "mobs": [["voidwyrm", "Древний вирм", "🐉", 121], ["voidseer", "Оракул пустоты", "👁️", 129], ["voidking", "Повелитель пустоты", "🌑", 135]], "dungeon": "Печать пустоты"},
{"id": "eternal", "name": "Вечный престол", "city": "Вечная цитадель", "npc": "Ирион, страж", "lv": 135, "requires": "voidking", "mobs": [["eternalknight", "Вечный рыцарь", "⚔️", 136], ["eternalshade", "Пожиратель эпох", "🌌", 144], ["eternalking", "Владыка вечности", "🐉", 150]], "dungeon": "Престол вечности"}
];
function regionEnemy(id,name,icon,lv,zone,boss=false,dungeonOnly=false){const t=lv-15;const h=lv<=50?650+105*t+3*t*t:8000+280*(lv-50)+1.4*(lv-50)**2;const e={id,name,icon,lv,zone,boss,dungeonOnly,hp:Math.round(h*(boss?4.8:2.0)),atk:Math.round((48+3.1*t+Math.max(0,lv-50)*3.2)*(boss?1.55:1.12)),xp:Math.round((180+lv*15+2*t*t)*(boss?1.5:1)),jp:Math.round((55+lv*4)*(boss?1.5:1)),gold:Math.round((80+lv*7)*(boss?1.8:1))};enemies.push(e);enemyRules[id]=[boss?1.5:1.25,Math.round(lv*.65),Math.round(lv*.55)];if(boss)bossCards[id]={name:'Карта: '+name,stat:zone%2?'atk':'hp',value:zone%2?Math.round(lv*.8):lv*5,chance:dungeonOnly?.12:.08};return e;}
for(const r of regionCatalog){const z=zones.length;zones.push({name:r.name,lv:r.lv,requires:r.requires,desc:'Охотничьи земли: '+r.city});cities.push({name:r.city,npc:r.npc,desc:'Убежище искателей региона '+r.name});for(const [i,m] of r.mobs.entries())regionEnemy(...m,z,i===2);const lv=r.mobs[2][3];const guard=r.id+'DungeonGuard',boss=r.id+'DungeonBoss',d=r.id+'Dungeon';regionEnemy(guard,'Страж: '+r.dungeon,'🛡️',lv-2,z,false,true);regionEnemy(boss,'Хранитель: '+r.dungeon,'⚔️',lv,z,true,true);dungeons[d]={name:r.dungeon,zone:z,lv,rooms:[guard,guard,boss],gold:lv*35,jp:lv*12,crystals:10+z};quests[r.id+'Hunt']={city:z,name:'Разведка: '+r.name,desc:'Победи 5: '+r.mobs[0][1],type:'kill',target:r.mobs[0][0],need:5,gold:lv*20,jp:lv*8,xp:lv*30};quests[r.id+'Clear']={city:z,name:'Печать: '+r.dungeon,desc:'Пройди '+r.dungeon,type:'clear',target:d,need:1,gold:lv*40,jp:lv*12,xp:lv*45,prev:r.id+'Hunt'};}
for(const p of extraPets){const e=enemies.find(e=>e.id===p[9]);if(e)e.pet=p[0];}
// repeatable endgame challenges, key from the regular dungeon
for(const [id,name,source,lv] of [['hiddenVoid','Скрытая печать пустоты','voidlandDungeon',145],['eternalTrial','Испытание вечности','eternalDungeon',150]]){const d=dungeons[source],z=d.zone;d.key=source;const a=id+'Guard',b=id+'Boss';regionEnemy(a,'Страж: '+name,'🛡️',lv,z,false,true);const boss=regionEnemy(b,'Владыка: '+name,'👑',lv,z,true,true);boss.hp=Math.round(boss.hp*1.25);boss.atk=Math.round(boss.atk*1.12);bossCards[b].chance=.06;dungeons[id]={name,zone:z,lv,rooms:[a,a,b],gold:lv*65,jp:lv*20,crystals:30,requires:source};}
for(const d of Object.values(dungeons))d.entryLv=Math.max(1,d.lv-3);
const keyDefaults=()=>Object.fromEntries(Object.values(dungeons).filter(d=>d.key).map(d=>[d.key,0]));
gear.eternal_relic={name:'Реликвия Вечности',slot:'weapon',rank:7,lv:150,price:60000,atk:920,dropOnly:true};
quests.endgameVoid={city:zones.length-2,name:'Скрытая печать',desc:'Пройди Скрытую печать пустоты.',type:'clear',target:'hiddenVoid',need:1,gold:18000,jp:3000,xp:45000,prev:'voidlandClear'};quests.endgameEternal={city:zones.length-1,name:'Наследие вечности',desc:'Пройди Испытание вечности.',type:'clear',target:'eternalTrial',need:1,gold:25000,jp:5000,xp:0,prev:'eternalClear'};
// R122.3: fixed durability by enemy role and level, never by hero gear.
for(const e of enemies){const m=e.boss?(e.lv<=15?4.8:(e.dungeonOnly?1.9:2.1)):e.dungeonOnly?(e.lv<=15?1.8:(1.45*1.08)):1;e.hp=Math.ceil(e.hp*m*(e.boss&&e.lv>15?1.2:1));if(e.boss)e.atk=Math.ceil(e.atk*(e.lv<=15?2:1.12));if(!e.dungeonOnly){if(e.boss){e.hp=Math.ceil(e.hp*(e.lv<=15?1.12:1.08));e.atk=Math.ceil(e.atk*(e.lv<=15?1.15:1.10));}else if(e.lv>1){e.hp=Math.ceil(e.hp*(e.lv<=15?1.20:1.15));e.atk=Math.ceil(e.atk*(e.lv<=15?1.12:1.15));}}}
// R1.3: campaign boss durability. Keep legacy rift anchors stable for in-progress saves.
for(const e of enemies)if(e.boss){e.riftHp=e.hp;const lv=e.lv,m=lv<=20?1.4:lv<=50?1.4+(lv-20)*.4/30:lv<=110?1.8+(lv-50)*.7/60:2.5+Math.min(40,lv-110)/40;e.hp=Math.ceil(e.hp*m);}
export { enemyRules, dungeons, quests, cities, bossCards, petPower, keyDefaults, regionCatalog };
