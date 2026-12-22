// rules
const skills={
bolt:{name:'Теневой импульс',mp:8,cd:3,cast:0.75,unlock:1,desc:'Магический урон'},
drain:{name:'Похищение жизни',mp:12,cd:7,cast:1,unlock:4,desc:'Урон и лечение'},
curse:{name:'Печать слабости',mp:10,cd:12,cast:0.5,unlock:5,desc:'Ослабляет атаки врага на 6 сек.'},
ward:{name:'Теневой покров',mp:14,cd:16,cast:0,unlock:7,desc:'Поглощает урон на 6 сек.'},
stun:{name:'Разрыв воли',mp:16,cd:14,cast:0.5,unlock:9,desc:'Прерывает тяжёлую атаку и оглушает'}
};
// R03: compressed prototype milestones; final level-50 promotion is deferred.
const races={shadow:{name:'Ночные',desc:'Магическая сила и запас маны',hp:1,mp:1.10,atk:1.04},dawn:{name:'Рождённые светом',desc:'Здоровье и защита',hp:1.10,mp:1,atk:1},wild:{name:'Дети леса',desc:'Скорость атак и связь с питомцем',hp:1,mp:1,atk:1}};
const paths={mage:{name:'Маг',desc:'Магическая атака и мана',specs:['chaos','oracle']},warrior:{name:'Воин',desc:'Физическая атака и защита',specs:['guardian','ravager']},summoner:{name:'Призыватель',desc:'Усиление питомца',specs:['beast','spirit']}};
const specs={chaos:{name:'Маг хаоса',desc:'Магическая атака +10%'},oracle:{name:'Оракул',desc:'Мана +20%, сопротивление +4'},guardian:{name:'Страж',desc:'HP +15%, защита +4'},ravager:{name:'Разрушитель',desc:'Повышает шанс крита (например, 10% → 18%, максимум базового шанса 35%), быстрее атаки'},beast:{name:'Зверовод',desc:'Урон питомца +25%'},spirit:{name:'Хранитель духов',desc:'HP +10%, лечение питомца усилено'}};
Object.assign(skills,{
 arcane:{name:'Рунный всплеск',mp:13,cd:6,cast:1,unlock:3,path:'mage',job:3,desc:'Сильный магический удар'},
 cleave:{name:'Рассекающий удар',mp:8,cd:5,cast:0,unlock:3,path:'warrior',job:3,desc:'Физический удар'},
 bond:{name:'Зов крови',mp:12,cd:12,cast:0,unlock:3,path:'summoner',job:3,desc:'Усиливает атаки питомца на 8 сек.'},
 calamity:{name:'Разлом',mp:22,cd:10,cast:1.25,unlock:10,spec:'chaos',job:1,desc:'Мощный магический удар'},
 renewal:{name:'Обновление',mp:18,cd:12,cast:0.5,unlock:10,spec:'oracle',job:1,desc:'Восстанавливает HP'},
 bastion:{name:'Бастион',mp:12,cd:14,cast:0,unlock:10,spec:'guardian',job:1,desc:'Мощный защитный щит'},
 frenzy:{name:'Ярость',mp:12,cd:9,cast:0,unlock:10,spec:'ravager',job:1,desc:'Физический удар с повышенным множителем'},
 huntcall:{name:'Дикий натиск',mp:14,cd:10,cast:0,unlock:10,spec:'beast',job:1,desc:'Удар питомца и усиление его атак'},
 spiritward:{name:'Духовный оберег',mp:16,cd:12,cast:0,unlock:10,spec:'spirit',job:1,desc:'Лечение и щит при призванном питомце'}
});
// R08b: nine further specializations; each has a different signature effect.
const advancedSpecs=[
 ['mage','pyro','Пиромант','Метеор','magic',3.3,1.10,1,1],
 ['mage','frostseer','Ледяной пророк','Ледяная печать','control',2.2,1,1,1.10],
 ['mage','bloodsage','Кровавый мудрец','Кровавый вихрь','drain',2.2,1.04,1.08,1],
 ['warrior','assassin','Ассасин','Точный разрез','physical',3.4,1.08,1,1],
 ['warrior','templar','Храмовник','Световая крепость','shield',.32,1,1.16,1],
 ['warrior','ranger','Следопыт','Залп','bleed',2.7,1.06,1,1],
 ['summoner','dragonmaster','Драконий владыка','Зов древних','petstrike',2.8,1,1,1],
 ['summoner','wardenpet','Хранитель стаи','Общее дыхание','heal',.38,1,1.1,1],
 ['summoner','soulbinder','Связующий души','Печать единства','bond',12,1,1,1.12]
];
for(const [path,id,name,skill,effect,power,atk,hp,mp] of advancedSpecs){paths[path].specs.push(id);specs[id]={name,desc:'Особый навык: '+skill,atk,hp,mp,pet:path==='summoner'?1.18:1};skills['sig_'+id]={name:skill,mp:28,cd:12,cast:path==='mage'?1:0,unlock:50,spec:id,job:1,desc:id==='pyro'?'Наносит магический урон и поджигает цель, не сбивая более сильное горение.':({magic:'Магический удар',control:'Урон и оглушение',drain:'Урон и лечение',physical:'Физический удар',shield:'Защитный щит',bleed:'Урон и кровотечение',petstrike:'Мощная атака питомца',heal:'Восстанавливает HP',bond:'Усиливает питомца'})[effect],effect,power};}
for(const [path,k,name,effect,power] of [['mage','astral','Астральный разряд','magic',3.1],['warrior','onslaught','Неудержимый натиск','physical',3.0],['summoner','pack','Зов стаи','petstrike',2.3]])skills[k]={name,mp:34,cd:9,cast:.5,unlock:80,path,job:15,desc:'Высший навык профессии',effect,power};
 // LEGEND.3: three exclusive skills per specialization. Cards stay +1..+5.
const legendSkillRows=[{"spec":"chaos","tier":0,"name":"Метка распада","effect":"magic","icon":"bolt","ops":[["magic",2],["weak",3]]},{"spec":"chaos","tier":1,"name":"Разрыв ткани","effect":"magic","icon":"skull","ops":[["magic",3.1],["mana",0.025]]},{"spec":"chaos","tier":2,"name":"Коллапс","effect":"magic","icon":"star","ops":[["magic",4.1],["burn",0.14,3]]},{"spec":"oracle","tier":0,"name":"Предвидение","effect":"shield","icon":"star","ops":[["shield",0.18],["mana",0.035]]},{"spec":"oracle","tier":1,"name":"Поток маны","effect":"magic","icon":"bolt","ops":[["magic",2.1],["mana",0.065]]},{"spec":"oracle","tier":2,"name":"Второе дыхание","effect":"heal","icon":"heart","ops":[["heal",0.22],["shield",0.12],["mana",0.04]]},{"spec":"pyro","tier":0,"name":"Тлеющая печать","effect":"magic","icon":"bolt","ops":[["magic",1.65],["burn",0.22,5]]},{"spec":"pyro","tier":1,"name":"Огненный вихрь","effect":"magic","icon":"star","ops":[["magic",2.55],["ignite",0.9]]},{"spec":"pyro","tier":2,"name":"Пепельное солнце","effect":"magic","icon":"bolt","ops":[["magic",3.65],["burn",0.35,5]]},{"spec":"frostseer","tier":0,"name":"Морозный осколок","effect":"magic","icon":"snowflake","ops":[["magic",1.95],["slow",4]]},{"spec":"frostseer","tier":1,"name":"Ледяная тюрьма","effect":"control","icon":"shield-alt","ops":[["magic",1.8],["interrupt",1.25],["slow",5]]},{"spec":"frostseer","tier":2,"name":"Абсолютный ноль","effect":"magic","icon":"snowflake","ops":[["magic",3.6],["shatter",1.1],["slow",4]]},{"spec":"bloodsage","tier":0,"name":"Кровавая метка","effect":"drain","icon":"heart","ops":[["magic",1.8],["leech",0.28]]},{"spec":"bloodsage","tier":1,"name":"Жертвенный обряд","effect":"magic","icon":"skull","ops":[["sacrifice",0.04],["magic",3.4],["burn",0.15,4]]},{"spec":"bloodsage","tier":2,"name":"Пир крови","effect":"drain","icon":"heart","ops":[["magic",3.1],["leech",0.42],["heal",0.06]]},{"spec":"guardian","tier":0,"name":"Ответный удар","effect":"physical","icon":"blade","ops":[["strike",1.9],["shield",0.09]]},{"spec":"guardian","tier":1,"name":"Несгибаемость","effect":"shield","icon":"shield-alt","ops":[["shield",0.27],["weak",4]]},{"spec":"guardian","tier":2,"name":"Последний бастион","effect":"shield","icon":"star","ops":[["shield",0.35],["strike",2.1],["heal",0.075]]},{"spec":"ravager","tier":0,"name":"Натиск ярости","effect":"physical","icon":"blade","ops":[["strike",2.2],["fast",1]]},{"spec":"ravager","tier":1,"name":"Кровавое безумие","effect":"physical","icon":"heart","ops":[["sacrifice",0.035],["strike",3],["leech",0.16]]},{"spec":"ravager","tier":2,"name":"Сокрушение","effect":"physical","icon":"blade","ops":[["strike",3.7],["execute",0.85]]},{"spec":"assassin","tier":0,"name":"Теневой шаг","effect":"physical","icon":"blade","ops":[["strike",1.9],["fast",1]]},{"spec":"assassin","tier":1,"name":"Смертельный яд","effect":"bleed","icon":"skull","ops":[["strike",2.1],["bleed",0.27,5]]},{"spec":"assassin","tier":2,"name":"Казнь","effect":"physical","icon":"skull","ops":[["strike",3.15],["execute",1.7]]},{"spec":"templar","tier":0,"name":"Священный обет","effect":"shield","icon":"shield-alt","ops":[["shield",0.19],["heal",0.06]]},{"spec":"templar","tier":1,"name":"Отражающий свет","effect":"physical","icon":"star","ops":[["strike",2.25],["shieldstrike",1.05]]},{"spec":"templar","tier":2,"name":"Суд света","effect":"physical","icon":"star","ops":[["strike",3.15],["shield",0.22],["weak",3]]},{"spec":"ranger","tier":0,"name":"Прицельный выстрел","effect":"physical","icon":"blade","ops":[["strike",2.3]]},{"spec":"ranger","tier":1,"name":"Ловушка охотника","effect":"control","icon":"paw","ops":[["strike",1.6],["bleed",0.21,6],["slow",4]]},{"spec":"ranger","tier":2,"name":"Град стрел","effect":"bleed","icon":"blade","ops":[["strike",3.2],["bleed",0.36,5]]},{"spec":"beast","tier":0,"name":"Охотничий клич","effect":"bond","icon":"paw","ops":[["bond",6],["petfast",1]]},{"spec":"beast","tier":1,"name":"Свирепая стая","effect":"petstrike","icon":"paw","ops":[["pet",2.7],["petfast",1]]},{"spec":"beast","tier":2,"name":"Звериное безумие","effect":"petstrike","icon":"blade","ops":[["pet",3.7],["bond",5],["petfast",1]]},{"spec":"spirit","tier":0,"name":"Духовное исцеление","effect":"heal","icon":"heart","ops":[["heal",0.16],["mana",0.025]]},{"spec":"spirit","tier":1,"name":"Завеса духов","effect":"shield","icon":"shield-alt","ops":[["shield",0.25],["weak",3]]},{"spec":"spirit","tier":2,"name":"Возрождение духа","effect":"heal","icon":"star","ops":[["heal",0.28],["shield",0.16],["petfast",1]]},{"spec":"dragonmaster","tier":0,"name":"Драконье клеймо","effect":"petstrike","icon":"paw","ops":[["pet",1.9],["burn",0.16,4]]},{"spec":"dragonmaster","tier":1,"name":"Дыхание древних","effect":"petstrike","icon":"bolt","ops":[["pet",3],["burn",0.25,4]]},{"spec":"dragonmaster","tier":2,"name":"Воля дракона","effect":"petstrike","icon":"star","ops":[["pet",3.8],["bond",6],["shield",0.12]]},{"spec":"wardenpet","tier":0,"name":"Знак стаи","effect":"petstrike","icon":"paw","ops":[["pet",1.8],["packward",0.1]]},{"spec":"wardenpet","tier":1,"name":"Общая стойкость","effect":"shield","icon":"shield-alt","ops":[["packward",0.23],["shield",0.14]]},{"spec":"wardenpet","tier":2,"name":"Великая стая","effect":"heal","icon":"heart","ops":[["heal",0.18],["packward",0.22],["pet",2.1]]},{"spec":"soulbinder","tier":0,"name":"Резонанс душ","effect":"bond","icon":"paw","ops":[["bond",6],["mana",0.025],["petfast",1]]},{"spec":"soulbinder","tier":1,"name":"Нерушимая связь","effect":"shield","icon":"shield-alt","ops":[["shield",0.22],["packward",0.12],["heal",0.06]]},{"spec":"soulbinder","tier":2,"name":"Триединство","effect":"petstrike","icon":"star","ops":[["magic",1.7],["pair",2.8],["mana",0.035]]}];
const legendOpLabels={"magic":"магический удар","strike":"физический удар","pet":"удар питомца","pair":"удары призванных питомцев","heal":"исцеление","shield":"щит","mana":"восстановление маны","weak":"ослабление","burn":"горение","bleed":"кровотечение","slow":"замедление","bond":"усиление связи","petfast":"ускорение атаки питомца","fast":"ускорение автоатаки героя","execute":"дополнительный урон по цели ниже 40% HP","ignite":"детонация горения","shatter":"дополнительный урон по замедленной цели","shieldstrike":"дополнительный урон при наличии щита","sacrifice":"расход части HP","interrupt":"прерывание тяжёлой атаки","packward":"защита стаи","leech":"вампиризм"};
for(const x of legendSkillRows){const unlock=[60,80,100][x.tier],needsPet=paths.summoner.specs.includes(x.spec);skills['legend_'+x.spec+'_'+(x.tier+1)]={name:x.name,spec:x.spec,unlock,job:[15,25,35][x.tier],mp:[32,45,58][x.tier],cd:[8,14,23][x.tier],cast:paths.mage.specs.includes(x.spec)?[.5,.75,1][x.tier]:0,effect:x.effect,legend:x.ops,legendTier:x.tier,legendIcon:x.icon,needsPet,maxRank:10,desc:x.ops.map(o=>legendOpLabels[o[0]]).join(', ')+'. Эффект усиливается текущими классовыми зарядами.'};}
// A trained technique is a conditional rider, not another unconditional damage multiplier.
// Conditions are sampled at impact, before any operation from this skill can prime itself.
// All three coefficients are actual values at trained ranks 3, 6, 10. Cards never unlock techniques.
skills.legend_pyro_2.desc='Магический удар; 90% оставшегося горения превращается в прямой урон до защиты цели.';
const techniqueRows={
 chaos:[['weak','mana',5,9,14],['weak','signature',1,2,3],['charged','slow',2,3,4]],
 oracle:[['lowMp','signature',1,2,3],['guard','mana',6,10,15],['wound','signature',1,2,3]],
 pyro:[['burn','mana',6,10,16],['burn','signature',1,2,3],['burn','ward',4,7,10]],
 frostseer:[['slow','mana',5,9,14],['heavy','signature',1,2,3],['slow','ward',4,7,10]],
 bloodsage:[['wound','mana',7,11,16],['wound','ward',4,7,10],['criticalHp','signature',1,3,5]],
 guardian:[['guard','hero',.5,.9,1.3],['heavy','signature',1,2,3],['criticalHp','mana',10,16,24]],
 ravager:[['wound','mana',5,9,14],['wound','hero',.5,.9,1.3],['execute','signature',1,2,4]],
 assassin:[['bleed','signature',1,2,3],['execute','hero',.5,.9,1.3],['execute','mana',7,12,18]],
 templar:[['wound','signature',1,2,3],['guard','mana',6,10,15],['guard','hero',.5,.9,1.3]],
 ranger:[['slow','hero',.5,.9,1.3],['bleed','signature',1,2,3],['bleed','mana',6,10,15]],
 beast:[['bond','mana',5,9,14],['bond','signature',1,2,3],['prey','ward',4,7,10]],
 spirit:[['wound','pet',.5,1,1.5],['guard','mana',6,10,15],['criticalHp','signature',1,3,5]],
 dragonmaster:[['bond','mana',6,10,15],['burn','pet',.5,1,1.5],['bond','signature',1,2,3]],
 wardenpet:[['guard','pet',.5,1,1.5],['wound','signature',1,2,3],['packguard','mana',7,12,18]],
 soulbinder:[['lowMp','signature',1,2,3],['bond','pet',.5,1,1.5],['pair','ward',4,7,10]]
};
for(const [spec,rows] of Object.entries(techniqueRows))rows.forEach((v,i)=>{skills['legend_'+spec+'_'+(i+1)].technique=v;});
const techniqueWeight=(a,rank)=>!a?.technique||rank<3?0:a.technique[rank>=10?4:rank>=6?3:2];
// Old investments stay intact. Advanced practice alternates economy and strength
// instead of applying the original linear rank curve twice.
const skillMaxRank=a=>a?10:0;
const practiceLevelOffset=[6,14,22,30,38];
const practiceLevelBase=a=>Math.max(a.unlock,a.spec?50:a.path?10:1);
const skillRankLevel=(a,r)=>a.legend?a.unlock+Math.floor((150-a.unlock)*([0,.045,.12,.23,.34,.46,.59,.72,.86,1][Math.min(9,Math.max(0,r-1))])):r<=5?a.unlock:practiceLevelBase(a)+practiceLevelOffset[Math.min(4,r-6)];
const skillRankCap=(s,a)=>!a?0:a.legend?Array.from({length:10},(_,i)=>skillRankLevel(a,i+1)).filter(lv=>lv<=s.lv).length:5+practiceLevelOffset.filter(v=>s.lv>=practiceLevelBase(a)+v).length;
const practiceStrength=(rank,card=0)=>Math.min(rank,5)+(rank>=7?.5:0)+(rank>=9?.5:0)+card*.25;
const practiceSavings=(a,rank)=>a.legend?0:(rank>=6?1:0)+(rank>=8?1:0);
const practiceCooldown=(a,rank)=>a.cd-(!a.legend&&rank>=10?Math.min(1,Math.floor(a.cd*.4)/4):0);
const legendSkillScale=(rank,card=0)=>1+.045*Math.max(0,rank+card*.25-1);
const jobCap=s=>s.legacyProgress?10:s.path?50:10;
const pathLevel=s=>s.legacyProgress?3:10, pathJob=s=>s.legacyProgress?3:10;
const specLevel=s=>s.legacyProgress?10:50, specJob=s=>s.legacyProgress?8:40;
export { practiceCooldown, practiceStrength, practiceSavings, techniqueWeight, skillMaxRank, skillRankLevel, skillRankCap, legendSkillScale, skills, races, jobCap, paths, pathLevel, pathJob, specLevel, specJob, advancedSpecs, specs };
