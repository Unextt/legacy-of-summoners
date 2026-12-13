import { pets } from '../data/catalog.mjs';
let maxHp, maxMp;
export function bindVitals(hp,mp){maxHp=hp;maxMp=mp}
// rules
// R05 — independent pet instances; first ID remains species for old saves.
const PET_LIMIT=46;
const petMeta={wolf:{tier:'Обычный',unity:'atk',price:80},skel:{tier:'Необычный',unity:'def',price:160},fairy:{tier:'Редкий',unity:'hp',price:260}};
const extraPets=[['mistlynx','Туманный хищник','🐺',35,.30,'Необычный','atk',650,'wolf','mistwolf',.18],['ironboar','Железный зверь','🦏',55,.24,'Редкий','def',1200,'skel','ironbeast',.15],['iceowl','Ледяной призрак','👻',80,.18,'Редкий','hp',2200,'fairy','frostmage',.12],['starbat','Пожиратель света','✦',110,.12,'Исключительный','atk',4000,'wolf','starbeast',.09],['griffin','Грифон рассвета','🦅',160,.10,'Исключительный','atk',7000,'wolf','sungriffin',.07],['titan','Рунный титан','🗿',215,.08,'Исключительный','def',11000,'skel','glassguard',.06],['seraph','Серафим','✨',290,.08,'Легендарный','hp',18000,'fairy','celestialseraph',.05],['cerberus','Цербер бездны','🐺',350,.06,'Легендарный','atk',26000,'wolf','abysshound',.04],['wyrm','Древний вирм','🐉',440,.04,'Мифический','atk',40000,'wolf','voidwyrm',.035]];
// Species-specific skills use existing combat timers, including during offline hunts.
// Source, name, tier, base attack, tame, drop, value, unity, style, role, icon,
// active, cooldown, description, instinct, bonus %, condition (primary summon only).
const companions={
 barkheart:['guard','Страж корней',2,9,.35,.17,280,'def','skel','Защитник','sig_wardenpet','Живые корни',9,'Щит 13% HP на 5 с, лечение 4% HP.','Кора · +9% урона под щитом',9,(s,f)=>f.shield>0],
 geode:['golem','Кристальный голем',2,14,.32,.16,380,'def','skel','Страж-маг','bastion','Осколочный щит',8,'Щит 12% HP на 5 с и магический удар 65%.','Грань · +7% урона при HP ниже 70%',7,s=>s.hp<maxHp(s)*.7],
 cinderwing:['dragon','Крыло пепла',3,20,.23,.12,760,'atk','wolf','Штурмовик','sig_pyro','Пепельный шквал',7,'Магический удар 115%, при HP цели выше 70% — 145%.','Уголь · +7% урона кровоточащей цели',7,(s,f)=>f.effects.bleed>0],
 mirehex:['mistwitch','Болотная ведунья',2,27,.29,.15,660,'hp','fairy','Целительница','curse','Топкая мгла',9,'Лечение 11% HP и слабость врага на 2 с.','Трясина · +10% урона ослабленной цели',10,(s,f)=>f.effects.weak>0],
 glyph:['ironmage','Рунописец',3,39,.23,.13,1050,'atk','wolf','Боевой маг','arcane','Рунный ток',8,'Магический удар 95% и восстановление 5% MP.','Резонанс · +6% урона при MP ниже 50%',6,s=>s.mp<maxMp(s)*.5],
 rimefang:['frostwolf','Снежный клык',3,52,.21,.115,1520,'def','wolf','Контроль','sig_frostseer','Ледяная хватка',8,'Удар 90% и замедление обычных атак на 15% на 3 с без слабости.','Наст · +9% урона при морозе',9,(s,f)=>f.effects.r13Frost>0],
 starweaver:['starmage','Ткач звёзд',3,75,.16,.09,2600,'hp','fairy','Маг поддержки','astral','Созвездие',9,'Лечение 10% HP, на 5 с магу +8 к скорости чтения, другим +4 к точности.','Орбита · +8% урона во время чтения заклинаний',8,(s,f)=>!!f.casting],
 dawnblade:['sunknight','Клинок рассвета',4,101,.115,.08,4450,'def','skel','Паладин','sig_templar','Солнечный бастион',9,'Щит 14% HP на 5 с и +8 к точности на 4 с.','Свет · +6% урона при HP выше 80%',6,s=>s.hp>maxHp(s)*.8],
 mirage:['glasswitch','Дева миражей',4,138,.10,.065,6800,'atk','wolf','Маг проклятий','sig_bloodsage','Песчаная завеса',9,'Магический удар 80% и слабость на 1,75 с.','Мираж · +5% урона боссам',5,(s,f,e)=>e.boss],
 nightclaw:['moonbeast','Лунный ловчий',4,164,.09,.06,8500,'atk','wolf','Охотник','sig_assassin','Ночная охота',7,'Удар 90%, при HP цели ниже 35% — 155%.','След · +6% урона при HP цели ниже половины',6,(s,f,e)=>f.hp<(f.maxHp||e.hp)*.5],
 lunaria:['moonmage','Жрица прилива',4,183,.085,.055,10700,'hp','fairy','Целительница','renewal','Прилив',8,'Лечение 13% HP и восстановление 4% MP.','Отлив · +8% урона при HP ниже 40%',8,s=>s.hp<maxHp(s)*.4],
 skyward:['celestialguard','Хранитель зенита',4,214,.08,.05,12900,'def','skel','Телохранитель','spiritward','Небесный свод',9,'Щит 10% HP на 6 с и замедление обычных атак на 15% на 4 с без слабости.','Высота · +9% урона при подготовке атаки врага',9,(s,f)=>f.telegraph>0],
 reaver:['abysswitch','Жнец глубин',5,263,.07,.043,19400,'hp','wolf','Вампир','drain','Жатва',8,'Магический удар 95% и лечение 5% HP, при HP ниже 35% — 8%.','Голод · +5% урона при HP ниже половины',5,s=>s.hp<maxHp(s)*.5],
 foresight:['voidseer','Провидец пустоты',5,316,.06,.035,27700,'hp','fairy','Оракул','sig_soulbinder','Предвидение',9,'Лечение 9% HP и щит 7% HP на 4 с.','Знамение · +7% урона при MP выше 75%',7,s=>s.mp>maxMp(s)*.75],
 oathkeeper:['eternalknight','Рыцарь клятвы',5,355,.055,.032,32600,'def','skel','Страж','ward','Несломленная клятва',10,'Щит 12% HP на 5 с, при HP ниже 40% — 20%. Слабость на 1 с.','Клятва · +6% урона с 12-й секунды боя',6,(s,f)=>f.elapsed>=12],
 dusk:['eternalshade','Тень эпох',5,381,.05,.028,37500,'atk','wolf','Дуэлянт','calamity','Закат эпохи',8,'Удар 100%, с 12-й секунды — 138% магией.','Сумерки · +5% урона с 20-й секунды боя',5,(s,f)=>f.elapsed>=20]
};
const companionTiers=['','Обычный','Необычный','Редкий','Исключительный','Легендарный'];
for(const [id,[enemy,name,tier,atk,chance,drop,price,unity,style]] of Object.entries(companions))
 extraPets.push([id,name,'✦',atk,chance,companionTiers[tier],unity,price,style,enemy,drop]);

for(const [id,name,icon,atk,chance,tier,unity,price,style,enemy,drop] of extraPets){pets[id]={name,icon,atk,chance,drop};petMeta[id]={tier,unity,price,style,dropOnly:drop<=.07};}
export { PET_LIMIT, petMeta, extraPets, companions };
