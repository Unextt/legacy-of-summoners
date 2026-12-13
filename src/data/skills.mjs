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
for(const [path,id,name,skill,effect,power,atk,hp,mp] of advancedSpecs){paths[path].specs.push(id);specs[id]={name,desc:'Особый навык: '+skill,atk,hp,mp,pet:path==='summoner'?1.18:1};skills['sig_'+id]={name:skill,mp:28,cd:12,cast:path==='mage'?1:0,unlock:50,spec:id,job:1,desc:({magic:'Магический удар',control:'Урон и оглушение',drain:'Урон и лечение',physical:'Физический удар',shield:'Защитный щит',bleed:'Урон и кровотечение',petstrike:'Мощная атака питомца',heal:'Восстанавливает HP',bond:'Усиливает питомца'})[effect],effect,power};}
for(const [path,k,name,effect,power] of [['mage','astral','Астральный разряд','magic',3.1],['warrior','onslaught','Неудержимый натиск','physical',3.0],['summoner','pack','Зов стаи','petstrike',2.3]])skills[k]={name,mp:34,cd:9,cast:.5,unlock:80,path,job:15,desc:'Высший навык профессии',effect,power};
const jobCap=s=>s.legacyProgress?10:s.path?50:10;
const pathLevel=s=>s.legacyProgress?3:10, pathJob=s=>s.legacyProgress?3:10;
const specLevel=s=>s.legacyProgress?10:50, specJob=s=>s.legacyProgress?8:40;
export { skills, races, jobCap, paths, pathLevel, pathJob, specLevel, specJob, advancedSpecs, specs };
