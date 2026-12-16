import { zones, enemies, ITEM_LIMIT, gear, pets } from '../data/catalog.mjs';
import { grantGear, setFavorite, rarityNames, rarityOf, lootPoolPick } from '../items/gear.mjs';
import { dungeons, quests, cities } from '../data/regions.mjs';
import { questAvailable } from '../dungeons/rooms.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { storageGoods } from '../data/trade.mjs';
import { guildContracts, cityContractIndex } from '../data/contracts.mjs';
import { Echo } from '../items/echo.mjs';
import { openZone, note, gain } from '../core/profile.mjs';
// rules
// The city extends the V9 world. Historical IDs and earned rewards remain authoritative.
const City = (() => {
 const ranks=['Незнакомец','Знакомый','Союзник','Защитник','Почётный житель','Легенда города'];
 const thresholds=[0,70,165,280,410,550];
 const labels={xp:'Опыт героя',gold:'Золото с врагов',jp:'JP с врагов',boss:'Сила прямых ударов героя по боссам',hp:'Максимум здоровья',def:'Физическая защита',resist:'Магическая защита',magic:'Сила прямых магических ударов героя',petXp:'Опыт питомца',pet:'Сила атак питомцев',dungeon:'Сила прямых ударов героя в подземельях',mp:'Максимум маны',physical:'Сила прямых физических ударов героя'};
 const regionTitles=[
  ['Первопроходец',{xp:4}],['Страж Воронов',{def:4}],['Повелитель пепла',{magic:3}],['Хозяин туманов',{pet:3}],
  ['Железная воля',{def:3,mp:2}],['Сердце зимы',{hp:4}],['Хранитель звёзд',{resist:4}],['Воин рассвета',{physical:3}],
  ['Песчаный странник',{jp:4}],['Дитя Луны',{mp:5}],['Небесный избранник',{gold:4}],['Покоритель бездны',{boss:3}],
  ['Страж пустоты',{dungeon:3}],['Герой вечности',{hp:3,mp:3}]
 ];
 const trialTitles=[
  ['Проводник искателей',{xp:3}],['Хранитель печатей',{hp:3}],['Клинок цитадели',{physical:2}],['Друг зверей',{petXp:5}],
  ['Испытанный сталью',{def:3}],['Охотник метели',{boss:2}],['Свет далёких звёзд',{magic:2}],['Страж солнца',{resist:3}],
  ['Искатель сокровищ',{gold:5}],['Свидетель полнолуния',{mp:4}],['Покоритель глубин',{dungeon:2}],['Часовой разлома',{jp:3}],
  ['Охотник пустоты',{boss:4}],['Вестник вечности',{dungeon:4}]
 ];
 const titles={};
 const parcelKinds={supplies:'Набор припасов',forge:'Набор кузнеца',stones:'Ларец самоцветов',pets:'Сундук призывателя',gear:'Сундук экипировки',study:'Древний фолиант',boost:'Свиток обучения',treasure:'Региональная сокровищница'};
 const specialties=['supplies','gear','forge','pets','forge','supplies','gear','gear','stones','boost','wing','forge','study','treasure'];
 const vaults=[
  ['Запас первой экспедиции','potions',7],['Казна Вороньей крепости','armorCubes',3],['Казна пепельных кузниц','powder',2],
  ['Дар Туманной гавани','petPowder',2],['Казна Железного бастиона','cubes',4],['Северный запас дозора','potions',10],
  ['Свет Последнего маяка','sapphire',3],['Наследие Солнечного форта','cubes',5],['Хрустальный клад','ruby',3],
  ['Дар Лунного дозора','amber',3],['Казна Небесной гавани','crystals',8],['Печать Форта бездны','restore',2],
  ['Сокровища Последнего оплота','ancient',3],['Тайник Вечной цитадели','crystals',12]
 ];
 const errands=[
  ['За пределами приюта','Подготовка искателя'],['Ночной дозор крепости','Донесение хранителю'],['Угли под пеплом','Клятва цитадели'],
  ['Берег в тумане','Тропой приручителя'],['Вдоль железной стены','Дело мастера'],['Следы на снегу','Зимняя вахта'],
  ['Свет последнего маяка','Небесные знаки'],['Полдень у форта','Дозор рассвета'],['Осколки среди дюн','Грани оазиса'],
  ['Тени лунной тропы','Тихий час дозора'],['Дорога над облаками','Путь ветров'],['На краю бездны','Замкнуть печать'],
  ['За Последним оплотом','Знаки пустоты'],['У врат Вечности','Испытание легенды']
 ];
 const field=zones.map((_,i)=>enemies.filter(e=>e.zone===i&&!e.dungeonOnly));
 const mainDungeon=zones.map((_,i)=>Object.keys(dungeons).find(k=>dungeons[k].zone===i&&!dungeons[k].requires));
 const task=(i,name,type,target,need,desc,reward,prev)=>({
  city:i,name,type,target,need,desc,reward,prev,gold:30+i*46,jp:12+i*11,xp:25+i*60
 });
 const focus=[
  ['socket',1,'Вставь самоцвет в экипировку.','stones'],
  ['upgrade',2,'Дважды успешно улучши экипировку.','forge'],
  ['rare',1,'Получи ценную добычу в регионе.','gear'],
  ['tame',1,'Приручи существо в регионе.','pets'],
  ['socket',2,'Вставь два самоцвета в экипировку.','stones'],
  ['petGrowth',2,'Повысь уровень питомца дважды.','pets'],
  ['rare',2,'Получи ценную добычу дважды.','study'],
  ['upgrade',3,'Трижды успешно улучши экипировку.','forge'],
  ['socket',3,'Вставь три самоцвета в экипировку.','stones'],
  ['evolve',1,'Доведи питомца до следующей стадии эволюции.','pets'],
  ['rare',2,'Получи ценную добычу дважды.','wing'],
  ['elite',2,'Победи двух элитных противников региона.','forge'],
  ['rare',3,'Получи ценную добычу трижды.','study'],
  ['clear',1,'Пройди Испытание вечности.','choice']
 ];
 for(const [i,zone] of zones.entries()){
  const boss=field[i].find(e=>e.boss);
  const a='city-route-'+i,b='city-trial-'+i;
  quests[a]=task(i,errands[i][0],'field',i,6+Math.floor(i/3),'Победи обычных противников в этой области.','supplies');
  quests[b]=task(i,errands[i][1],'elite',i,i<5?1:2,'Победи элитных противников в этой области.',i%3===0?'boost':'study',a);
  if(!Object.values(quests).some(q=>q.city===i&&q.type==='boss'&&q.target===boss.id))
   quests['city-boss-'+i]=task(i,boss.name,'boss',boss.id,1,'Победи регионального босса.','choice',a);
  if(!Object.values(quests).some(q=>q.city===i&&q.type==='clear'&&q.target===mainDungeon[i]))
   quests['city-depths-'+i]=task(i,'Под стенами: '+dungeons[mainDungeon[i]].name,'clear',mainDungeon[i],1,'Полностью пройди подземелье.',specialties[i],a);
  const [type,need,desc,reward]=focus[i];
  quests['city-craft-'+i]=task(i,'Поручение: '+cities[i].npc.split(',')[0],type,type==='clear'?'eternalTrial':i,need,desc,reward,a);
  const [name,bonus]=regionTitles[i], [other,otherBonus]=trialTitles[i];
  titles['region-'+i]={name,bonus,tier:i===13?5:3,source:'Ранг IV · '+cities[i].name};
  titles['trial-'+i]={name:other,bonus:otherBonus,tier:i>11?4:2,source:'Задание «'+quests[b].name+'»'};
  quests[b].title='trial-'+i;
 }
 const milestone=[
  ['wayfarer','Странник дорог',{xp:3},0,'Достигни 10-го уровня',s=>s.lv>=10],
  ['guard','Закалённый в боях',{hp:3},1,'Победи 100 противников',s=>s.kills>=100],
  ['wizard','Повелитель стихий',{magic:3},2,'Изучи магический заряд до 5-го уровня',s=>s.skill.bolt>=5],
  ['keeper','Мастер призыва',{pet:4},4,'Доведи питомца до третьей стадии',s=>Object.values(s.pets).some(p=>p.stage===3)],
  ['antiquary','Знаток древностей',{jp:5},4,'Найди 12 моделей реликвий или крыльев',s=>s.echo.found.length>=12],
  ['explorer','Легенда глубин',{dungeon:4,mp:2},5,'Покори 18 разных подземелий',s=>Object.keys(s.clears).length>=18],
  ['guild-legend','Герой гильдии',{boss:4,mp:2},5,'Сдай исключительное испытание гильдии в Вечной цитадели',s=>!!s.cityStory.first['guild:city-contract-heroic-13']]
 ];
 for(const [id,name,bonus,tier,source] of milestone)titles[id]={name,bonus,tier,source};
 const taskEntries=Object.entries(quests);
 const taskIdsByEvent=new Map();
 for(const [id,q] of taskEntries){
  const key=q.type+':'+q.target;
  const list=taskIdsByEvent.get(key)||[];
  list.push(id);
  taskIdsByEvent.set(key,list);
 }
 const blank=()=>({version:1,reputation:cities.map(()=>0),ranks:{},first:{},titles:[],active:null,parcels:{},history:[],scroll:0});
 const bossIds=new Map(field.map((e,i)=>[e.find(x=>x.boss).id,i]));
 const firstRegion=(key)=>{
  const [type,id]=key.split(':');
  if(type==='boss')return bossIds.get(id);
  if(type==='clear'&&Object.hasOwn(dungeons,id))return dungeons[id].zone;
  if(type==='guild'&&Object.hasOwn(guildContracts,id))return guildContracts[id].zone;
 };
 const offers=[['potions',13],['armorCubes',39],['powder',180],['petPowder',240],['armorCubes',39],['potions',13],['sapphire',72],['cubes',39],['ruby',72],['amber',72],['potions',13],['powder',180],['ancient',340],['restore',390]];
 function merchant(s,i){
  if(!openZone(s,i)||rank(s,i)<2)return null;
  const [key,price]=offers[i];
  return {key,price,name:materialName(key)};
 }
 function buy(s,i){
  const offer=merchant(s,i);
  if(!idle(s)||!offer||s.gold<offer.price||!natural(s[offer.key]+1))return false;
  s.gold-=offer.price;s[offer.key]++;
  return true;
 }
 const natural=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
 function restore(raw){
  if(raw===undefined)return blank();
  if(!raw||raw.version!==1||!Array.isArray(raw.reputation)||raw.reputation.length!==cities.length||!raw.reputation.every(n=>natural(n,thresholds.at(-1))))return null;
  if(!Array.isArray(raw.titles)||new Set(raw.titles).size!==raw.titles.length||!raw.titles.every(id=>Object.hasOwn(titles,id))||raw.active!==null&&!raw.titles.includes(raw.active)||!natural(raw.scroll,12))return null;
  for(const key of ['ranks','first','parcels'])if(!raw[key]||typeof raw[key]!=='object'||Array.isArray(raw[key]))return null;
  if(Object.entries(raw.ranks).some(([key,value])=>!/^\d+:[1-5]$/.test(key)||!natural(Number(key.split(':')[0]),13)||value!==true))return null;
  if(Object.entries(raw.first).some(([key,value])=>firstRegion(key)===undefined||value!==true))return null;
  if(Object.entries(raw.parcels).some(([key,n])=>!parcelData(key)||!natural(n,200)||!n))return null;
  const history=raw.history??[];
  if(!Array.isArray(history)||history.length>12||history.some(h=>!h||typeof h.key!=='string'||!parcelData(h.key)||!Array.isArray(h.lines)||h.lines.length>5||!h.lines.every(line=>typeof line==='string'&&line.length<=160)))return null;
  return {version:1,reputation:[...raw.reputation],ranks:{...raw.ranks},first:{...raw.first},titles:[...raw.titles],active:raw.active,parcels:{...raw.parcels},history:history.map(h=>({key:h.key,lines:[...h.lines]})),scroll:raw.scroll};
 }
 const active=s=>titles[s.cityStory?.active]||null;
 const factor=(s,stat)=>1+(active(s)?.bonus[stat]||0)/100;
 const idle=s=>!s.fight&&!s.run&&!s.auto;
 const rank=(s,i)=>thresholds.findLastIndex(n=>s.cityStory.reputation[i]>=n);
 function rep(s,i,n){s.cityStory.reputation[i]=Math.min(thresholds.at(-1),s.cityStory.reputation[i]+n);}
 function title(s,id){
  if(!id||s.cityStory.titles.includes(id))return;
  s.cityStory.titles.push(id);
  note(s,'Получен титул: '+titles[id].name);
 }
 function equipTitle(s,id){
  if(!idle(s)||id===s.cityStory.active||id!==null&&!s.cityStory.titles.includes(id))return false;
  s.cityStory.active=id;
  s.hp=Math.min(s.hp,maxHp(s));
  s.mp=Math.min(s.mp,maxMp(s));
  return true;
 }
 function first(s,type,id,n){
  const key=type+':'+id,i=firstRegion(key);
  if(i===undefined||s.cityStory.first[key])return;
  s.cityStory.first[key]=true;
  rep(s,i,n);
 }
 function unlock(s){
  for(const [id,q] of taskEntries){
   if(!questAvailable(s,id))continue;
   const prior=q.type==='boss'?s.bosses.includes(q.target):q.type==='clear'&&!!s.clears[q.target];
   s.questState[id]={status:'active',progress:prior?q.need:0};
  }
 }
 function scan(s){
  unlock(s);
  for(const [id,,,,,eligible] of milestone)if(eligible(s))title(s,id);
 }
 function migrate(s,isLegacy){
  for(const id of s.bosses)first(s,'boss',id,85);
  for(const id of Object.keys(s.clears))first(s,'clear',id,75);
  if(isLegacy){
   for(const [id,q] of taskEntries)if(s.questState[id]?.status==='claimed')rep(s,q.city,taskRep(q));
   for(const [id,value] of Object.entries(s.guildBoard))if(value==='claimed')first(s,'guild',id,45);
  }
  scan(s);
 }
 const ready=(s,id)=>s.questState[id]?.status==='active'&&s.questState[id].progress===quests[id]?.need;
 function event(s,type,target,amount=1){
  let completed=false;
  for(const id of taskIdsByEvent.get(type+':'+target)||[]){
   const q=quests[id],a=s.questState[id];
   if(a?.status!=='active'||a.progress===q.need)continue;
   a.progress=Math.min(q.need,a.progress+amount);
   if(a.progress===q.need){completed=true;note(s,'Задание выполнено: '+q.name);}
  }
  if(type==='boss')first(s,type,target,85);
  if(type==='clear')first(s,type,target,75);
  if(completed||type==='boss'||type==='clear')unlock(s);
  contractEvent(s,type,target,amount);
 }
 const taskRep=q=>q.type==='boss'||q.type==='clear'?65:45;
 const choices=['gear','stones','pets','forge'];
 function parcelData(key){
  const [kind,zone,...extra]=key.split(':'),i=Number(zone);
  return extra.length===0&&String(i)===zone&&natural(i,13)&&Object.hasOwn(parcelKinds,kind)?{kind,i,name:kind==='treasure'?vaults[i][0]:parcelKinds[kind]}:null;
 }
 function rewardFits(s,kind,i){return !kind||kind==='wing'?(kind!=='wing'||s.echo.chests[i>=10?'magic':'lost']<Number.MAX_SAFE_INTEGER):(s.cityStory.parcels[kind+':'+i]||0)<200;}
 function award(s,kind,i){
  if(!kind)return;
  if(kind==='wing'){
   Echo.dropChest(s,i>=10?'magic':'lost');
   return;
  }
  const key=kind+':'+i;
  s.cityStory.parcels[key]=(s.cityStory.parcels[key]||0)+1;
 }
 function questClaim(s,id,option){
  if(!Object.hasOwn(quests,id)||!idle(s)||!ready(s,id))return false;
  const q=quests[id];
  const kind=q.reward==='choice'?option:q.reward;
  if(q.reward==='choice'&&!choices.includes(option)||!rewardFits(s,kind,q.city)||s.gold>Number.MAX_SAFE_INTEGER-q.gold||s.jp>Number.MAX_SAFE_INTEGER-q.jp)return false;
  s.questState[id].status='claimed';
  unlock(s);
  s.gold+=q.gold;
  s.jp+=q.jp;
  gain(s,q.xp);
  rep(s,q.city,taskRep(q));
  award(s,kind,q.city);
  title(s,q.title);
  note(s,'Награда за задание: '+q.name);
  return true;
 }
 function claimAll(s){
  let count=0;
  for(const [id,q] of taskEntries)if(q.reward!=='choice'&&questClaim(s,id))count++;
  return count;
 }
 const rankReward=(i,r)=>[null,'supplies',specialties[i],null,'choice','treasure'][r];
 function claimRank(s,i,r,option){
  const key=i+':'+r;
  if(!idle(s)||!natural(i,13)||!natural(r,5)||r===0||!openZone(s,i)||rank(s,i)<r||s.cityStory.ranks[key])return false;
  const reward=rankReward(i,r),kind=reward==='choice'?option:reward;
  if(reward==='choice'&&!choices.includes(option)||!rewardFits(s,kind,i))return false;
  s.cityStory.ranks[key]=true;
  award(s,kind,i);
  if(r===3)title(s,'region-'+i);
  return true;
 }
 function openParcel(s,key,rng=Math.random){
  const parcel=parcelData(key),count=s.cityStory.parcels[key];
  if(!idle(s)||!parcel||!count)return null;
  const {kind,i}=parcel,level=zones[i].lv;
  const lines=[];
  const materials=(k,n)=>{s[k]+=n;lines.push(materialName(k)+' ×'+n);};
  const item=()=>{
   if(s.owned.length>=ITEM_LIMIT)return false;
   const list=Object.keys(gear).filter(k=>k!=='twig'&&gear[k].lv>=Math.max(1,level-8)&&gear[k].lv<=Math.min(s.lv,level+8)&&!gear[k].dropOnly);
   if(!list.length)return false;
   const k=lootPoolPick(list,rng());
   const id=grantGear(s,k,rng,true,{lv:Math.min(s.lv,level+8),kind:'chest',luck:Echo.lootBias(s,{lv:level})});
   if(!id)return false;
   setFavorite(s,id,true);
   lines.push(gear[k].name+' · '+rarityNames[rarityOf(s.items[id],gear[k])]);
   return true;
  };
  if(kind==='treasure'&&!rewardFits(s,specialties[i]==='treasure'?'wing':specialties[i],i))return null;
  switch(kind){
   case 'supplies':materials('potions',3+Math.floor(i/4));break;
   case 'forge':materials('cubes',1+Math.floor(i/4));materials('armorCubes',1);materials('powder',1);break;
   case 'stones':for(const k of ['ruby','sapphire','amber'])materials(k,1+(i>=8?1:0));break;
   case 'pets':{
    const species=field[i].find(e=>e.pet)?.pet||'wolf';
    s.cards[species]++;
    lines.push('Пустая карта: '+pets[species].name);
    break;
   }
   case 'study':{const jp=35+25*i;s.jp+=jp;lines.push('JP +'+jp);break;}
   case 'boost':
    if(s.cityStory.scroll>0)return null;
    s.cityStory.scroll=12;
    lines.push('Опыт героя +10% на 12 побед');
    break;
   case 'gear':if(!item())return null;break;
   case 'treasure':{
    const prize=specialties[i]==='treasure'?'wing':specialties[i];
    award(s,prize,i);
    lines.push(prize==='wing'?'Ларец крыльев':parcelKinds[prize]);
    const [,material,quantity]=vaults[i];
    materials(material,quantity);
    break;
   }
  }
  if(count===1)delete s.cityStory.parcels[key];else s.cityStory.parcels[key]--;
  if(kind==='treasure'||kind==='gear'){
   s.cityStory.history.unshift({key,lines:[...lines]});
   if(s.cityStory.history.length>12)s.cityStory.history.pop();
  }
  note(s,parcel.name+' · '+lines.join(', '));
  return {name:parcel.name,lines};
 }
 const materialName=k=>k==='crystals'?'Кристаллы':storageGoods[k]?.name||k;
 function contractEvent(s,type,target,amount){
  for(const id of cityContractIndex.get(type+':'+target)||[]){
   const contract=guildContracts[id],value=s.guildBoard[id];
   if(Number.isSafeInteger(value))s.guildBoard[id]=Math.min(contract.goal,value+amount);
  }
 }
 return {blank,restore,scan,unlock,migrate,event,first,active,factor,idle,rank,ranks,thresholds,labels,titles,equipTitle,ready,questClaim,claimAll,rankReward,claimRank,choices,parcelKinds,parcelData,openParcel,merchant,buy};
})();
export { City };
