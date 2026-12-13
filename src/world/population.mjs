import { MAX_LEVEL } from '../data/catalog.mjs';
import { paths, races } from '../data/skills.mjs';
// rules

/* WORLD.1 DEV-2: deterministic virtual population, compact atomic save. */
const LivingWorld=(()=>{
 const SCHEMA=2, SLOT=900000, MAX_CATCHUP=96, COUNT=500, LEGACY_COUNT=45, MAX_POP=2000, MAX_COUNTER=1000000000;
 const legacyNames=['Астерион','Лиора','Северин','Вейра','Рейнар','Элиан','Морвен','Кайра','Тарен','Нериэль','Дориан','Искра','Грейв','Лунария','Валтор','Эйрин','Рунар','Сильва','Кронос','Мираэль','Арден','Тэсса','Фенрик','Лисса','Равен','Альта','Бранн','Иллира','Орвин','Веста','Кассар','Нимея','Дрейк','Аурелия','Риан','Мелис','Эйдан','Селена','Гаррет','Талия','Ворон','Норд','Киара','Родан','Эстель'];
 const first=['Альвейн','Ариэль','Бальдор','Бриана','Валериан','Велена','Гален','Гвендис','Далрик','Дара','Элвар','Элиса','Жарен','Зария','Илмар','Ирена','Кадар','Калиста','Лоран','Лира','Маэр','Мелина','Найр','Нериса','Олден','Офира','Паллен','Риэль','Сайрен','Сафира','Талрен','Тария','Ульрик','Фелина','Хальд','Целия','Шадар','Эмрис','Ювель','Ярвен'];
 const epithets=['Серый','Сумерек','Рассвета','Клинок','Ветра','Пепла','Инея','Рун','Тени','Солнца','Луны','Зари','Оникс','Янтарь','Кварц','Обсидиан','Бури','Грома','Пламени','Мглы','Леса','Скалы','Реки','Песков','Степи','Севера','Юга','Запада','Востока','Звёзд','Бездны','Тумана','Золота','Стали','Меди','Серебра','Костей','Шипов','Крыльев','Волн','Ночи','Утра','Грани','Света','Сна','Эха','Искры','Холмов','Башни','Кристалла'];
 const habits=['hunter','explorer','merchant','trainer'];
 const newHabits=['hunter','explorer','merchant','trainer','wanderer','collector','casual','veteran'];
 const personalities=['quiet','friendly','competitive','curious','pragmatic','patient','bold','reserved'];
 const activities=['offline','hunt','dungeon','market','training','rest'];
 const jobs=Object.entries(paths).flatMap(([path,p])=>p.specs.map(spec=>({path,spec}))), raceIds=Object.keys(races);
 const hash=(...args)=>{let h=2166136261;for(const c of args.join('|')){h=Math.imul(h^c.codePointAt(0),16777619)>>>0;}h=Math.imul(h^(h>>>16),0x85ebca6b)>>>0;return (h^(h>>>13))>>>0;};
 const mix=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
 const int=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
 const maxSlot=Math.floor(Number.MAX_SAFE_INTEGER/SLOT);
 const blank=(name,race,count=COUNT)=>{if(!int(count,LEGACY_COUNT,MAX_POP))throw RangeError('population');return {schema:SCHEMA,count,seed:hash('world-v1',name,race),cursor:null,rows:null};};
 const row=()=>[0,0,null,0,0,0,0];
 const initial=count=>Array.from({length:count},row);
 function restore(raw,name,race,count=COUNT){
  if(!int(count,LEGACY_COUNT,MAX_POP))return null;
  if(raw===undefined)return blank(name,race,count);
  if(!raw||![1,SCHEMA].includes(raw.schema)||!int(raw.seed,0,4294967295))return null;
  const previous=raw.schema===1?LEGACY_COUNT:raw.count;
  if(raw.schema===1&&raw.count!==undefined||raw.schema===SCHEMA&&previous!==count)return null;
  if(raw.cursor===null)return raw.rows===null?{schema:SCHEMA,count,seed:raw.seed,cursor:null,rows:null}:null;
  if(!int(raw.cursor,0,maxSlot)||!Array.isArray(raw.rows)||raw.rows.length!==previous)return null;
  if(!raw.rows.every(r=>Array.isArray(r)&&r.length===7&&int(r[0],0,MAX_COUNTER)&&int(r[1],0,activities.length-1)&&(r[2]===null||int(r[2],0,raw.cursor))&&(r[1]===0||r[2]===raw.cursor)&&r.slice(3).every(n=>int(n,0,MAX_COUNTER))))return null;
  return {schema:SCHEMA,count,seed:raw.seed,cursor:raw.cursor,rows:[...raw.rows.map(r=>r.slice()),...initial(count-previous)]};
 }
 function identity(seed,i){
  const job=jobs[i%jobs.length], h=hash(seed,i,'identity'), legacy=i<LEGACY_COUNT;
  const personality=personalities[mix(h^0x73c1)%personalities.length];
  if(legacy){
   const tier=Math.floor(i/jobs.length),base=tier===0?1+h%45:tier===1?50+h%50:100+h%51;
   const habit=habits[hash(seed,i,'habit')%habits.length],race=raceIds[hash(seed,i,'race')%raceIds.length];
   return {id:'vw-'+String(i+1).padStart(3,'0'),name:legacyNames[i],race,path:job.path,targetSpec:job.spec,habit,personality,base,shift:hash(seed,i,'shift')%96,window:32,bias:habits.indexOf(habit)+1,salt:0,tempo:1,legacy:true};
  }
  const j=i-LEGACY_COUNT, k=(j*37+seed%(first.length*epithets.length))%(first.length*epithets.length),n=j%455;
  const band=n<110?[1,24]:n<295?[25,74]:n<380?[75,109]:n<440?[110,139]:[140,150];
  const base=band[0]+h%(band[1]-band[0]+1),habit=newHabits[mix(h^0xcafe)%newHabits.length];
  const window={hunter:42,explorer:36,merchant:30,trainer:30,wanderer:24,collector:38,casual:14,veteran:50}[habit];
  const bias={hunter:1,explorer:2,merchant:3,trainer:4,wanderer:5,collector:2,casual:1,veteran:2}[habit];
  return {id:'vw-'+String(i+1).padStart(3,'0'),name:first[k%first.length]+' '+epithets[Math.floor(k/first.length)],race:raceIds[mix(h^0x81a1)%raceIds.length],path:job.path,targetSpec:job.spec,habit,personality,base,shift:mix(h^0x184d)%96,window,bias,salt:mix(h^0xa95d),tempo:habit==='casual'?1:habit==='veteran'?3:1+mix(h^0x72)%2,legacy:false};
 }
 function advance(w,now){
  if(!Number.isSafeInteger(now)||now<0)return w;
  const end=Math.floor(now/SLOT);
  if(w.cursor===null)return {...w,cursor:end,rows:initial(w.count)};
  if(end<=w.cursor)return w;
  const rows=w.rows.map(r=>r.slice()), start=Math.max(w.cursor+1,end-MAX_CATCHUP+1);
  const ids=rows.map((_,i)=>identity(w.seed,i));
  for(let t=start;t<=end;t++)for(let i=0;i<rows.length;i++){
   const r=rows[i],p=ids[i], phase=(t+p.shift)%96;
   if(phase>=p.window){r[1]=0;continue;}
   const roll=(p.legacy?hash(w.seed,i,t,'activity'):mix(p.salt^mix(t>>>0)^mix(Math.floor(t/4294967296))))%100;
   if(roll<18){r[1]=0;continue;}
   let act=roll<60?p.bias:roll<73?1:roll<83?2:roll<92?3:roll<97?4:5;
   const level=Math.min(MAX_LEVEL,p.base+Math.floor(r[0]/12));
   if(act===2&&level<10)act=1;
   r[1]=act;r[2]=t;
   if(act<=4){
    r[act+2]=Math.min(MAX_COUNTER,r[act+2]+1);
    const gain=act===1?2:act===2?3:act===4?1:0;
    r[0]=Math.min((MAX_LEVEL-p.base)*12,r[0]+gain*p.tempo);
   }
  }
  return {...w,cursor:end,rows};
 }
 // CHAT.NICK.1: presentation-only names; indices and simulation identities are unchanged.
 const nickData={"en":["DarkRaven","NightWolf","xKiraX","Moonie","NoMana","R0gue","OldSchool","Vex","Nova","SoulReaper","M1rage","Ashen","Frostbite","LittleFox","Tanky","WyrmHunter","LuckyLoot","RavenX","Nox","Arty","Shadowless","Kenz","Hexa","NoCrit","Viper","Ezrael","SilentStep","HealMePls","BlackLotus","Miko","RuneX","Skyfall","zRage","CoffeeMage","LunaByte","Ghosty","SilverFox","Dread","LostSoul","Xeno","IceTea","Windy","NeoBlade","Fenixx","M4x","Echoe","Noctis","Jinx","Raze","Stormy","Lilith","Grimlock","ZeroCool","Kuro","Blueberry","LootGoblin","V1ctor","Spellbound","Shiro","RedPanda","ChaosKid","TinyTank","MadPotato","SnowKitty","Riven","SlyFox","Neko","Arkan","Kain","MissCrit","Zerat","ColdTea","Irony","AFKhero","Haze","Wolfie","Dr4ke","MoonSugar","Sora","Nyx","xXKainXx","BrokenBow","Axell","RustyKnight","Keks","VoidCat","Duskblade","Rook","L1ght","Ender","RelicRush","MrBones","Rina","Vaal","Rurik","Sable","Linx","Lobo","Zefir"],"ru":["СтарыйГном","Лисичка","БезМаны","КотНаФарме","ДедТанк","Тихоня","Ворон","Север","Плюшка","Ёжик","Бродяга","КритовНет","Сумрак","Злюка","Рыжая","Бессонница","Шальной","Лунная","Мышка","Печенька","Пепел","Сова","Капля","Туман","Шаманчик","НаглыйКот","Мрак","БезДропа","Валькирия","Костяной","ДедМороз","ТёплыйЧай","Буря","ЗаточкаНеИдёт","ВечныйНуб","Котик","Клык","Мята","Ледышка","ТихийМаг","Барсик","ЧёрныйЛис","Сахарок","ЛисаВТени","Осколок","Снегирь","Бублик","Кедр","Лапочка","Кусь","КапитанКраб","Рунник","Бессмертный","ГрозныйЁж","ЗлойХил","Князь","Тень","НочнойДозор","МимоКассы","Пухляш","МечБезРуки","СиняяЛуна","Громыч","Гречка","Дикий","Крысолов","Ветерок","Пушистик","Пельмень","Багира","Шустрик","Кошмарик","Чайник","Седой","ЛедянойПёс","Мелкий","Шахтёр","Криворукий","ХитрыйЛис","Ярость","Кнопка","НеСплю","Свояк","Топотун","Кефир","Снежок","Хмурый","КотОбормот","ХилБезМаны","Белка","Рысь","Ржавый","СтарыйВолк","Критуля","Золушка","Монах","БоецНаЧиле","Уголёк","Сухарик","Гроза"],"enA":["Dark","Night","Moon","Frost","Ash","Iron","Void","Storm","Blood","Silent","Wild","Silver","Black","Red","Blue","Grim","Rune","Soul","Dusk","Sky","Snow","Mist","Shadow","Ember","Wolf","Raven","Star","Ghost","Cold","Fire","Stone","Wind","Thorn","Jade","Chaos","Dawn"],"enB":["Blade","Wolf","Fang","Heart","Walker","Hunter","Knight","Soul","Wing","Hex","Moon","Fox","Shade","Mage","Rune","Wyrm","Crow","Raven","Storm","Arrow","Flame","Guard","Claw","Mist","Bane","Seeker","Dream","Wisp","King","Song","Dust","Echo"],"ruA":["Лунный","Ночной","Серый","Белый","Чёрный","Рыжий","Дикий","Тихий","Старый","Малый","Хитрый","Злой","Добрый","Сонный","Ледяной","Огненный","Снежный","Лесной","Стальной","Рунный","Тёмный","Синий","Красный","Пепельный","Морозный","Золотой","Горный","Северный","Южный","Грозный","Мрачный","Весёлый","Быстрый","Упрямый","Ловкий","Хмурый"],"ruB":["Волк","Лис","Кот","Ворон","Барс","Маг","Гном","Рыцарь","Филин","Танк","Хил","Лучник","Шаман","Жук","Ёж","Краб","Клык","Клинок","Страж","Друид","Зверь","Ветер","Дракон","Пёс","Сокол","Путник","Кузнец","Купец","Охотник","Воин","Дед","Монах"]};
 function nickPool(hand,a,b,salt){const seen=new Set(),out=[];const add=x=>{const key=x.toLowerCase();if(!seen.has(key)){seen.add(key);out.push(x);}};hand.forEach(add);
  const generated=a.flatMap(x=>b.map(y=>x+y)).sort((x,y)=>hash(salt,x)-hash(salt,y)|| (x<y?-1:x>y?1:0));generated.forEach(add);return out;}
 const nickEn=nickPool(nickData.en,nickData.enA,nickData.enB,'nick-en-v1'),nickRu=nickPool(nickData.ru,nickData.ruA,nickData.ruB,'nick-ru-v1');
 function nickname(i){return (i%2?nickRu:nickEn)[Math.floor(i/2)];}
 function players(w){
  if(!w)return [];
  return Array.from({length:w.count},(_,i)=>{
   const p=identity(w.seed,i),r=w.rows?.[i]||row(),level=Math.min(MAX_LEVEL,p.base+Math.floor(r[0]/12));
   return {id:p.id,name:nickname(i),race:p.race,path:level>=10?p.path:null,spec:level>=50?p.targetSpec:null,targetSpec:p.targetSpec,habit:p.habit,personality:p.personality,level,progress:r[0]%12,activity:activities[r[1]],online:r[1]!==0,lastActive:r[2]===null?null:r[2]*SLOT,hunts:r[3],dungeons:r[4],trades:r[5],training:r[6],virtual:true};
  });
 }
 return Object.freeze({SCHEMA,SLOT,MAX_CATCHUP,COUNT,MAX_POP,blank,restore,advance,players});
})();
export { LivingWorld };
