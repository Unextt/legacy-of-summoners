import { FateCombat } from '../combat/fate.mjs';
import { pets, enemies } from '../data/catalog.mjs';
import { skills } from '../data/skills.mjs';
import { petMeta } from '../data/companions.mjs';
import { petRole, petSpecies, petAttack } from '../pets/companions.mjs';
import { petPower } from '../data/regions.mjs';
import { City } from '../quests/city.mjs';
import { petRules } from '../dungeons/rooms.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { Rifts } from '../rifts/rifts.mjs';
import { note } from '../core/profile.mjs';
import { vfxEvent, damageEnemy, win } from '../combat/battle.mjs';
// rules

// R14: a separate inventory and reward stream. Existing equipment and its RNG retain their rules.
const Echo = (() => {
  const rarity = ['Обычный','Необычный','Редкий','Эпический','Легендарный','Мифический'];
  const quality = ['Обычный','Одарённый','Пробуждённый','Совершенный'];
  const unlock = [8,18,35,60,95,125];
  const slots = ['relic','wing'];
  const limit = 120;
  const effectGroups = [
    ['phys','Сила клинка','Физический урон героя до защиты цели', 'out', 'physical', [1,2,3,4]],
    ['magic','Мощь заклинания','Магический урон героя до сопротивления цели', 'out', 'magic', [1,2,3,4]],
    ['critical','Точный разрез','Дополнительный урон от критического попадания', 'hit', 'crit', [3,5,7,9]],
    ['execute','Последняя черта','Урон героя до защиты цели с 30% здоровья или меньше', 'out', 'execute', [2,3,4,5]],
    ['resolve','Стойкость','Урон героя до защиты цели при 35% здоровья героя или меньше', 'out', 'low', [2,3,4,5]],
    ['boss','Слом печати','Урон героя до защиты босса', 'out', 'boss', [2,3,4,5]],
    ['elite','Охотник за редкими','Урон героя до защиты редкого противника', 'out', 'elite', [2,3,4,5]],
    ['guard','Каменная кожа','Снижение обычного урона после щитов', 'guard', 'ordinary', [2,3,4,5]],
    ['ward','Отражение чар','Снижение магического урона после щитов', 'guard', 'magic', [3,4,5,6]],
    ['brace','Последний заслон','Снижение урона после щитов при 35% здоровья или меньше', 'guard', 'low', [3,4,5,6]],
    ['leech','Корни жизни','Возвращает долю нанесённого героем урона здоровьем раз в 3 с', 'heal', 'all', [4,6,8,10]],
    ['critHeal','Кровавый отблеск','Возвращает долю критического урона здоровьем раз в 3 с', 'heal', 'crit', [6,8,10,12]],
    ['mana','Капля источника','Восстанавливает долю максимальной маны при попадании героя раз в 5 с', 'mana', 'all', [1,2,3,4]],
    ['tempo','Мерный ритм','Сокращает восстановление навыка профессии или специализации раз в 12 с', 'cool', 'all', [14,19,24,30]],
    ['echo','Эхо удара','Добавляет долю нанесённого героем урона раз в 4 с', 'hit', 'all', [4,6,8,10]],
    ['pack','Связь со стаей','Урон питомца до защиты цели', 'pet', 'all', [2,3,4,5]],
    ['duet','Двойной след','Урон питомца до защиты цели при двух призванных питомцах', 'pet', 'pair', [2,3,4,5]],
    ['kill','Дыхание победителя','Возвращает долю максимального здоровья после победы', 'win', 'all', [1,2,3,4]],
    ['find','Чутьё искателя','Относительный прирост шанса новой редкой добычи', 'loot', 'all', [2,4,6,8]],
    ['save','Вторая жизнь','Пережить смертельный удар раз в 10 мин боевого времени и остаться с долей здоровья', 'fatal', 'all', [1,2,3,4]]
  ];
  const effectConditions = {
    phys:['all','quick','danger','companion'], magic:['all','mana','danger','healthy'],
    critical:['all','danger','companion','quick'], execute:['all','quick','mana','danger'],
    resolve:['all','tight','dire','danger'], boss:['all','quick','companion','mana'], elite:['all','quick','companion','healthy'],
    guard:['all','healthy','companion','danger'], ward:['all','quick','companion','danger'], brace:['all','tight','dire','danger'],
    leech:['all','wounded','danger','companion'], critHeal:['all','wounded','danger','quick'], mana:['all','wounded','quick','danger'],
    tempo:['all','healthy','danger','companion'], echo:['all','quick','wounded','danger'], pack:['all','quick','danger','wounded'],
    duet:['all','quick','danger','mana'], kill:['all','wounded','danger','companion'], find:['all','danger','companion','healthy'], save:['all','all','all','all']
  };
  const conditionText = {all:'',quick:'в первые 12 с боя',danger:'против босса или редкого противника',companion:'с призванным питомцем',healthy:'при здоровье героя от 70%',wounded:'при здоровье героя до 60%',tight:'при здоровье героя до 25%',dire:'при здоровье героя до 15%',mana:'при мане героя от 50%'};
  const effects = Object.fromEntries(effectGroups.flatMap(([id,name,desc,event,when,values]) => values.map((value,i) => {
    const condition=effectConditions[id][i];
    const cooldown=id==='save'?[900,800,700,600][i]:id==='critical'?6:id==='echo'?4:0;
    return [id+i,{id:id+i,group:id,name:name+' '+['I','II','III','IV'][i],desc,condition,conditionText:conditionText[condition],cooldown,event,when,value}];
  })));
  Object.assign(effects,{
    riftWard3:{id:'riftWard3',group:'riftWard',name:'Осколочный заслон',desc:'Снижает полученный урон на 7% во время фазы хранителя разлома',condition:'all',conditionText:'',event:'guard',when:'riftPhase',value:7},
    riftBlood3:{id:'riftBlood3',group:'riftBlood',name:'Кровь из трещин',desc:'Возвращает 9% урона здоровьем раз в 3 с, пока герой ранен в разломе',condition:'wounded',conditionText:'',event:'heal',when:'rift',value:9},
    riftTime3:{id:'riftTime3',group:'riftTime',name:'Заём времени',desc:'Сокращает восстановление применённого навыка в фазе хранителя на 10% раз в 12 с',condition:'all',conditionText:'',event:'cool',when:'riftPhase',value:10}
  });
  const relicForms = ['Печать','Осколок','Талисман','Сфера','Перо','Камень','Клык','Сигил','Знак','Сердце'];
  const relicNames = ['дозора','тумана','созвездия','пепла','бури','рассвета'];
  const wingForms = ['Стража','Странника','Грозы','Зари','Охотника','Целителя','Сумерек','Призывателя'];
  const wingThemes = ['льняные','туманные','лазурные','аметистовые','золотые','звёздные'];
  // One signature stat and a smaller complement per form. No random rolls.
  const wingStats = [
    {def:29,hp:245},{attackSpeed:17,atk:28},{castSpeed:22,atk:15},{evasion:7,hp:120},
    {crit:7.5,atk:13},{leech:3.75,hp:135},{accuracy:10,atk:17},{pet:12,hp:125}
  ];
  const wingRoles = [
    ['Стойкость против частых ударов','Endurance under repeated hits'],
    ['Быстрые обычные атаки','Fast basic attacks'],
    ['Быстрое чтение заклинаний','Fast spellcasting'],
    ['Уклонение от обычных ударов','Dodge basic hits'],
    ['Чаще наносите критические удары','Land more critical hits'],
    ['Прямой урон героя возвращает здоровье','Direct hero damage recovers health'],
    ['Меньше промахов по элитам и сильным целям','Fewer misses against elite or higher-level foes'],
    ['Урон призванных питомцев','Damage from summoned pets']
  ];
  const catalog = {};
  for(let tier=0;tier<rarity.length;tier++) {
    for(let i=0;i<relicForms.length;i++) {
      let group=(tier*relicForms.length+i)%19;
      if(tier===5&&i===9)group=19;
      const id=`r${tier}-${i}`, fixed=effectGroups[group][0]+Math.min(3,Math.floor(tier*.75));
      catalog[id]={id,slot:'relic',tier,level:unlock[tier],name:relicForms[i]+' '+relicNames[tier],fixed,source:({'r2-7':'awakened','r4-8':'rift','r5-9':'keeper'})[id]||null};
    }
    for(let i=0;i<wingForms.length;i++) {
      const id=`w${tier}-${i}`;
      catalog[id]={id,slot:'wing',tier,level:unlock[tier],name:`${wingThemes[tier][0].toUpperCase()+wingThemes[tier].slice(1)} крылья ${wingForms[i]}`,stats:wingStats[i],role:wingRoles[i]};
    }
  }
  Object.assign(catalog,{
    riftSeal:{id:'riftSeal',slot:'relic',tier:4,level:110,name:'Печать расколотого щита',fixed:'riftWard3',source:'eternalRifts'},
    riftHeart:{id:'riftHeart',slot:'relic',tier:4,level:110,name:'Сердце разлома',fixed:'riftBlood3',source:'eternalRifts'},
    riftHourglass:{id:'riftHourglass',slot:'relic',tier:5,level:150,name:'Часы Вечности',fixed:'riftTime3',source:'eternalRifts'}
  });
  const chest = {
    lost:{name:'Потерянный сундук',weights:[66,25,7.8,1,.19,.01],pity:12,minimum:2},
    magic:{name:'Зачарованный сундук',weights:[22,42,28,6.8,1.1,.1],pity:30,minimum:4},
    ancient:{name:'Древний сундук',weights:[5,16,42,29,7,1],pity:120,minimum:5}
  };
  const loot = {
    normal:{relic:.012,chest:.008,essence:.003},
    elite:{relic:.13,chest:.10,essence:.045},
    boss:{relic:.15,chest:.12,essence:.06},
    dungeon:{relic:.025,chest:.018,essence:.009},
    rare:{relic:.34,chest:.39,essence:.20}
  };
  const chestQuality={normal:[4,24],elite:[12,45],boss:[25,50],dungeon:[12,42],rare:[30,55]};
  const meetings = {
    goblin:{name:'Сокровищный гоблин',level:8,weight:26,hp:1.7,atk:1.1,bonus:'lost',escape:16},
    mimic:{name:'Мимик',level:15,weight:24,hp:2.15,atk:1.25,bonus:'magic'},
    golden:{name:'Золотой монстр',level:25,weight:20,hp:2.5,atk:1.25,bonus:'relic'},
    awakened:{name:'Пробуждённый зверь',level:35,weight:15,hp:2.9,atk:1.35,bonus:'card'},
    rift:{name:'Пространственный разлом',level:55,weight:10,hp:2.2,atk:1.35,bonus:'magic',waves:2},
    keeper:{name:'Древний хранитель',level:85,weight:5,hp:4,atk:1.55,bonus:'ancient',heavy:true}
  };
  const petTalentGroups = [
    ['bite','Крепкие клыки','Урон питомца до защиты цели', 'all',[2,3,4,5]],
    ['boss','Враг исполинов','Урон питомца до защиты босса', 'attack',[3,4,5,6]],
    ['finish','Верный прыжок','Урон питомца до защиты цели с 30% здоровья или меньше', 'attack',[3,4,5,6]],
    ['pair','Вместе в бою','Урон питомца до защиты цели в паре', 'all',[2,3,4,5]],
    ['crit','Острые когти','Добавочный урон критического попадания', 'attack',[4,5,6,7]],
    ['heal','Лечебный след','Доля нанесённого питомцем урона возвращается герою здоровьем раз в 5 с', 'heal',[4,5,6,7]],
    ['ward','Прикрытие','Снижение обычного урона герою после щитов', 'guard',[1,2,3,4]],
    ['find','Чутьё на редкости','Относительный прирост шанса новой редкой добычи', 'all',[2,3,4,5]],
    ['follow','Второй выпад','Добавочный урон от попадания питомца раз в 5 с', 'attack',[4,5,6,7]],
    ['weaken','Сбивающий удар','Замедление следующей атаки противника в секундах раз в 8 с', 'guard',[.2,.3,.4,.5]]
  ];
  const talents=Object.fromEntries(petTalentGroups.flatMap(([group,name,desc,role,values])=>values.map((value,i)=>[group+i,{group,name:name+' '+['I','II','III','IV'][i],desc,role,value}])));
  const effectCounts=[[1],[1],[2],[2,3],[3,4],[4,5]];
  const relicWeights={normal:[61,29,8.5,1.25,.23,.02],elite:[29,39,24,6.8,1.05,.15],boss:[18,34,32,12,3.55,.45],dungeon:[43,35,17,4.2,.72,.08],rare:[14,30,34,17,4.4,.6]};
  const blank=()=>({version:1,rng:0,seq:1,items:{},worn:{relic:null,wing:null},reserve:null,found:[],chests:{lost:0,magic:0,ancient:0},pity:{lost:0,magic:0,ancient:0},dust:0,essence:0,history:[],quality:{},cards:{},second:null,time:0,fatalAt:0,received:{relic:0,chest:0,card:0,essence:0,meeting:0}});
  const integer=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
  const isObject=n=>n!==null&&typeof n==='object'&&!Array.isArray(n);
  const owns=(o,k)=>Object.hasOwn(o,k);
  const kindNames={relic:'Реликвия',wing:'Крылья'};
  const listFor=Object.fromEntries(slots.map(slot=>[slot,rarity.map((_,tier)=>Object.values(catalog).filter(m=>m.slot===slot&&m.tier===tier))]));
  const count=(d,stored)=>Object.values(d.items).filter(x=>x.stored===stored).length;
  const dualAllowed=s=>['beast','spirit','soulbinder'].includes(s.spec)&&s.lv>=50;
  const secondaryPet=s=>dualAllowed(s)&&s.activePet&&s.echo?.second&&s.echo.second!==s.activePet&&petRole(s,s.echo.second)==='reserve'&&s.pets[s.echo.second]?s.echo.second:null;
  const petStyle=species=>{const style=petMeta[species]?.style||species;return style==='skel'?'guard':style==='fairy'?'heal':'attack';};
  const petQuality=(s,id)=>s.echo?.quality[id]||{rank:0,talents:[]};
  function validItem(x) {
    if(!isObject(x)||typeof x.model!=='string'||!owns(catalog,x.model)||typeof x.stored!=='boolean'||typeof x.locked!=='boolean'||!Array.isArray(x.effects))return false;
    const m=catalog[x.model];
    if(m.slot==='wing')return x.effects.length===0;
    return effectCounts[m.tier].includes(x.effects.length)&&x.effects[0]===m.fixed&&x.effects.every(k=>typeof k==='string'&&owns(effects,k))&&new Set(x.effects.map(k=>effects[k].group)).size===x.effects.length;
  }
  function restore(s,raw) {
    if(raw===undefined)return blank();
    if(!isObject(raw)||raw.version!==1||!isObject(raw.items)||!isObject(raw.worn)||!isObject(raw.quality)||!isObject(raw.cards)||!isObject(raw.chests)||!isObject(raw.received)||!Array.isArray(raw.found)||!Array.isArray(raw.history))return null;
    if(!integer(raw.rng,0xffffffff)||!integer(raw.seq)||!raw.seq||!integer(raw.dust)||!integer(raw.essence)||!Number.isFinite(raw.time)||raw.time<0||!Number.isFinite(raw.fatalAt)||raw.fatalAt<0||raw.fatalAt>raw.time+900)return null;
    if(raw.history.length>30||raw.history.some(a=>!a||!owns(catalog,a.model)||!['chest','hunt','meeting','riftRun'].includes(a.source)))return null;
    if(raw.found.length>Object.keys(catalog).length||new Set(raw.found).size!==raw.found.length||raw.found.some(k=>!owns(catalog,k)))return null;
    const pity=raw.pity??{lost:0,magic:0,ancient:0};
    if(!Object.keys(chest).every(k=>integer(raw.chests[k])&&integer(pity[k],chest[k].pity-1))||!Object.keys(blank().received).every(k=>integer(raw.received[k])))return null;
    if(Object.keys(raw.items).length>2*limit||count(raw,false)>limit||count(raw,true)>limit||Object.entries(raw.items).some(([k,x])=>!/^x[1-9]\d*$/.test(k)||!integer(Number(k.slice(1)))||Number(k.slice(1))>=raw.seq||!validItem(x)))return null;
    if(raw.reserve!==null&&(!validItem(raw.reserve)||raw.reserve.stored)||slots.some(k=>raw.worn[k]!==null&&(!owns(raw.items,raw.worn[k])||raw.items[raw.worn[k]].stored||catalog[raw.items[raw.worn[k]].model].slot!==k)))return null;
    if(Object.entries(raw.cards).some(([k,a])=>!owns(pets,k)||!Array.isArray(a)||a.length!==3||a.some((n,i)=>!integer(n)||a.slice(0,i+1).reduce((sum,v)=>sum+v,0)>s.cards[k])))return null;
    for(const [id,q] of Object.entries(raw.quality)) {
      if(!owns(s.pets,id)||!q||!integer(q.rank,3)||q.rank===0||!Array.isArray(q.talents)||q.talents.length!==q.rank||q.talents.some(k=>!owns(talents,k)||!['all',petStyle(petSpecies(s,id))].includes(talents[k].role))||new Set(q.talents.map(k=>talents[k].group)).size!==q.talents.length)return null;
    }
    if(raw.second!==null&&!owns(s.pets,raw.second))return null;
    return {...raw,pity};
  }
  function random(s) {
    const d=s.echo;
    if(!d.rng){d.rng=((s.lv+1)*2654435761^s.kills^Math.trunc(s.last||0))>>>0||1;}
    let x=d.rng;x^=x<<13;x^=x>>>17;x^=x<<5;d.rng=x>>>0;
    return d.rng/4294967296;
  }
  const pick=(rows,rng)=>rows[Math.floor(rng()*rows.length)];
  function weighted(rows,rng){let n=rng()*rows.reduce((sum,w)=>sum+w,0);for(let i=0;i<rows.length;i++){n-=rows[i];if(n<0)return i;}return rows.length-1;}
  function createItem(s,slot,tier,rng=()=>random(s),source=null) {
    const m=pick(listFor[slot][tier].filter(m=>!m.source||m.source===source),rng);
    const item={model:m.id,stored:false,locked:tier>=3,effects:m.fixed?[m.fixed]:[]};
    if(!m.fixed)return item;
    const maxEffects=pick(effectCounts[tier],rng),used=new Set([effects[m.fixed].group]);
    const allowFatal=tier>=4&&(source==='keeper'||rng()<.025);
    const pools=effectGroups.filter(([id])=>!used.has(id)&&(id!=='save'||allowFatal));
    while(item.effects.length<maxEffects){
      const [group]=pools.splice(Math.floor(rng()*pools.length),1)[0];
      const strength=group==='save'?Math.min(tier-3,Math.floor(rng()*3)):Math.max(0,Math.floor(tier*.67)-Math.floor(rng()*2));
      item.effects.push(group+strength);
    }
    return item;
  }
  function grantRift(s,id,rng){
    const m=catalog[id];
    if(m?.source!=='eternalRifts')return false;
    const base=createItem(s,'relic',m.tier,rng);
    return put(s,{...base,model:id,effects:[m.fixed,...base.effects.slice(1)]},'riftRun');
  }
  function record(s,m,source) {
    const d=s.echo;
    if(!d.found.includes(m.id))d.found.push(m.id);
    if(m.tier>=3){d.history.unshift({model:m.id,source});d.history.length=Math.min(30,d.history.length);if(s.rewardMeta.notify!=='off')note(s,kindNames[m.slot]+': '+m.name+' · '+rarity[m.tier]);}
  }
  // Convert only a genuinely identical new acquisition. Old owned items are untouched.
  const converted=new WeakMap();
  const conversionQuote=m=>m.slot==='wing'?{currency:'dust',amount:[1,2,3,5,8,13][m.tier]}:{currency:'gold',amount:3+3*m.tier};
  const itemKey=x=>x.model+'|'+x.effects.slice().sort().join(',');
  const duplicateQuote=(s,item)=>{
    const d=s.echo,m=catalog[item.model],key=itemKey(item);
    return [...Object.values(d.items),d.reserve].some(x=>x&&itemKey(x)===key)?conversionQuote(m):null;
  };
  const lastConverted=s=>converted.get(s)?.at(-1);
  function takeConverted(s){const rows=converted.get(s)||[];converted.delete(s);return rows;}
  function put(s,item,source){
    const d=s.echo,m=catalog[item.model],q=duplicateQuote(s,item);
    if(q){
      if(q.currency==='dust')d.dust=Math.min(Number.MAX_SAFE_INTEGER,d.dust+q.amount);
      else s.gold=Math.min(Number.MAX_SAFE_INTEGER,s.gold+q.amount);
      const rows=converted.get(s)||[];
      rows.push({model:item.model,status:q.currency==='dust'?'dismantled':'sold',amount:q.amount});
      if(rows.length>32)rows.shift();converted.set(s,rows);
      record(s,m,source);
      note(s,m.name+' · дубликат '+(q.currency==='dust'?'разобран: +'+q.amount+' пыли':'продан: +'+q.amount+' золота'));
      return true;
    }
    if(count(d,false)>=limit){if(d.reserve)return false;d.reserve=item;}
    else d.items['x'+d.seq++]=item;
    record(s,m,source);
    return true;
  }
  const safe=s=>!s.fight&&!s.run;
  const mayWear=(s,item)=>safe(s)&&item&&!item.stored&&s.lv>=catalog[item.model].level;
  function equip(s,id){const x=s.echo.items[id];if(!mayWear(s,x))return false;const k=catalog[x.model].slot;s.echo.worn[k]=s.echo.worn[k]===id?null:id;s.hp=Math.min(s.hp,maxHp(s));return true;}
  function store(s,id){const x=s.echo.items[id];if(!safe(s)||!x||Object.values(s.echo.worn).includes(id)||count(s.echo,!x.stored)>=limit)return false;x.stored=!x.stored;return true;}
  function lock(s,id){if(!safe(s)||!s.echo.items[id])return false;s.echo.items[id].locked=!s.echo.items[id].locked;return true;}
  function disposeQuote(s,id){const x=s.echo.items[id];if(!safe(s)||!x||x.stored||x.locked||Object.values(s.echo.worn).includes(id))return null;const m=catalog[x.model];if(m.slot==='relic')return {currency:'gold',amount:3+3*m.tier};if(!Object.entries(s.echo.items).some(([k,a])=>k!==id&&a.model===x.model))return null;return {currency:'dust',amount:[1,2,3,5,8,13][m.tier]};}
  function dispose(s,id){const q=disposeQuote(s,id);if(!q)return false;if(q.currency==='gold')s.gold+=q.amount;else s.echo.dust+=q.amount;delete s.echo.items[id];return true;}
  function claim(s){const d=s.echo;if(!safe(s)||!d.reserve||count(d,false)>=limit)return false;d.items['x'+d.seq++]=d.reserve;d.reserve=null;return true;}
  function open(s,k,n,rng=Math.random){
    if(typeof k==='string'&&k.startsWith('city/'))return n===1?City.openParcel(s,k.slice(5),rng):null;
    const d=s.echo;
    if(!safe(s)||!owns(chest,k)||!integer(n,10)||n<1||d.chests[k]<n||count(d,false)+n>limit)return null;
    const items=[];
    for(let i=0;i<n;i++){
      const c=chest[k],rolled=weighted(c.weights,()=>random(s));
      const tier=d.pity[k]+1===c.pity?Math.max(rolled,c.minimum):rolled;
      d.pity[k]=tier>=c.minimum?0:d.pity[k]+1;
      const item=createItem(s,'wing',tier);
      put(s,item,'chest');items.push(item.model);
    }
    d.chests[k]-=n;return items;
  }
  function recycle(s){const d=s.echo;if(!safe(s)||d.dust<24)return false;d.dust-=24;d.chests.magic++;return true;}
  function setSecond(s,id){if(!safe(s)||!dualAllowed(s))return false;if(id===null||s.echo.second===id){s.echo.second=null;return true;}if(!s.pets[id]||petRole(s,id)!=='reserve')return false;s.echo.second=id;return true;}
  function changeQuality(s,id,rank){
    const q=petQuality(s,id),species=petSpecies(s,id),style=petStyle(species),chosen=q.talents.slice();
    while(chosen.length<rank){
      const pool=Object.keys(talents).filter(k=>+k.at(-1)<=rank&&['all',style].includes(talents[k].role)&&!chosen.some(n=>talents[n].group===talents[k].group));
      const signature={wolf:'bite',skel:'ward',fairy:'heal',mistlynx:'crit',ironboar:'weaken',iceowl:'heal',starbat:'follow',griffin:'finish',titan:'ward',seraph:'heal',cerberus:'follow',wyrm:'boss'}[species];
      const first=signature+Math.min(3,rank);
      chosen.push(!chosen.length&&pool.includes(first)?first:pick(pool,()=>random(s)));
    }
    if(rank)s.echo.quality[id]={rank,talents:chosen};
  }
  const upgradeCosts=[4,12,28];
  function improvePet(s,id){const p=s.pets[id],rank=petQuality(s,id).rank;if(!safe(s)||!p||rank>=3||p.lv<[10,35,65][rank]||s.echo.essence<upgradeCosts[rank])return false;s.echo.essence-=upgradeCosts[rank];changeQuality(s,id,rank+1);return true;}
  // Total card count includes all quality grades. Explicit selection must never silently consume a different card.
  function cardCounts(s,species){
    const a=s.echo.cards[species]||[0,0,0],total=s.cards[species]||0;
    return [Math.max(0,total-a.reduce((sum,n)=>sum+n,0)),...a];
  }
  function nextCard(s,species,rank=undefined){
    const counts=cardCounts(s,species);
    if(rank===undefined)rank=counts.findLastIndex(n=>n>0); // legacy callers retain the old priority.
    if(!Number.isInteger(rank)||rank<0||rank>3||!counts[rank])return -1;
    if(rank)s.echo.cards[species][rank-1]--;
    return rank;
  }
  function cardDrop(s,species,forced=false){
    if(!species)return 0;
    const d=s.echo,quality=weighted(forced?[0,86,13,1]:[97.8,1.95,.23,.02],()=>random(s));
    if(!quality)return 0;
    d.cards[species]??=[0,0,0];d.cards[species][quality-1]++;d.received.card++;
    return quality;
  }
  const equippedEffects=s=>s.echo?.items[s.echo.worn.relic]?.effects.map(k=>effects[k])||[];
  const wing=s=>s.echo?.items[s.echo.worn.wing];
  function wingBonuses(s,model=wing(s)?.model){const m=catalog[model];if(!m||m.slot!=='wing'||s.lv<m.level)return {};const scale=(.32+.136*m.tier)*Math.min(1,.58+s.lv/355);return Object.fromEntries(Object.entries(m.stats).map(([k,n])=>[k,['atk','def','hp'].includes(k)?Math.floor(n*scale):Math.round(n*scale*10)/10]));}
  const buffCache=new WeakMap();
  function cachedStat(s,k){const item=wing(s);if(!item)return 0;let q=buffCache.get(s);if(!q||q.model!==item.model||q.lv!==s.lv){q={model:item.model,lv:s.lv,stats:wingBonuses(s,item.model)};buffCache.set(s,q);}return q.stats[k]||0;}
  const wingActionRows=[
    ['brace',4,1],['rush',.5,.1],['storm',4,1],['dawn',3,1],
    ['hunt',16,3],['mend',3,.8],['hex',.5,.15],['bond',.65,.13]
  ];
  function wingTechnique(s,model=wing(s)?.model){
    const m=catalog[model];if(!m||m.slot!=='wing'||s.lv<m.level)return null;
    const [kind,base,step]=wingActionRows[Number(model.slice(-1))];
    return {kind,value:Math.round((base+step*m.tier)*100)/100,cooldown:18};
  }
  // One equipped wing and a fight-scoped timer. No extra rolls or chained hit.
  function wingAct(s,event,p={}){
    const f=s.fight,w=wingTechnique(s);if(!w||!f||s.hp<=0||f.hp<=0||f.elapsed<(f.wingReady||0))return 0;
    const n=w.value,a=skills[p.skillId];let extra=0;
    switch(w.kind){
      case 'brace':
        if(event!=='action'||p.source!=='hero'||!(p.telegraph>0)||!(f.telegraph>0)||!(f.shield>p.shield))return 0;
        f.shield+=Math.ceil(maxHp(s)*n/100);break;
      case 'rush':
        if(event!=='action'||p.source!=='hero'||!(a?.path==='warrior'||s.path==='warrior'&&a?.spec)||!p.hit||!(f.heroNext>.25))return 0;
        f.heroNext=Math.max(.25,f.heroNext-n);break;
      case 'storm':
        if(event!=='action'||p.source!=='hero'||!(p.telegraph>0)||f.telegraph>0||s.mp>=maxMp(s))return 0;
        s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*n/100));break;
      case 'dawn':{
        if(event!=='dodge')return 0;const ward=Math.ceil(maxHp(s)*n/100);
        if(ward<=f.shield)return 0;
        f.shield=ward;f.effects.ward=Math.max(f.effects.ward||0,3);break;
      }
      case 'hunt':
        if(event!=='heroHit'||!p.crit||!p.damage||!(f.identityBurn>0||f.effects.bleed>0))return 0;
        extra=Math.floor(p.damage*n/100);if(!extra)return 0;break;
      case 'mend':
        if(event!=='action'||p.source!=='hero'||!a||!(p.hp<maxHp(s)*.5)||!(s.hp>p.hp+p.leech)||s.hp>=maxHp(s))return 0;
        s.hp=Math.min(maxHp(s),s.hp+Rifts.heal(s,Math.ceil(maxHp(s)*n/100)));break;
      case 'hex':
        if(event!=='action'||p.source!=='hero'||!a||!(f.effects.weak>p.weak))return 0;
        f.enemyNext+=n;break;
      case 'bond':
        if(event!=='action'||!a||!s.pets[s.activePet]||!(f.effects.bond>p.bond)||!(f.petNext>.25))return 0;
        f.petNext=Math.max(.25,f.petNext-n);break;
      default:return 0;
    }
    f.wingReady=f.elapsed+w.cooldown;
    return extra||1;
  }

  function matches(s,when,e) {
    const f=s.fight;
    if(when==='rift')return Rifts.active(s);
    if(when==='riftPhase')return Rifts.active(s)&&!!f?.riftPhase;
    if(when==='physical')return !e.magic;
    if(when==='magic')return !!e.magic;
    if(when==='crit')return !!e.crit;
    if(when==='execute')return f.hp/(f.maxHp||e.enemy.hp)<=.3;
    if(when==='low')return s.hp<=maxHp(s)*.35;
    if(when==='boss')return !!e.enemy.boss;
    if(when==='elite')return !!f.elite;
    if(when==='pair')return !!secondaryPet(s);
    if(when==='ordinary')return !!e.ordinary;
    return true;
  }
  function conditions(s,a,data){
    switch(a.condition){
      case 'quick':return (data.fight||s.fight)?.elapsed<=12;
      case 'danger':{const f=data.fight||s.fight;return !!(data.enemy?.boss||f?.elite||f&&enemies.find(e=>e.id===f.id)?.boss);}
      case 'companion':return !!s.activePet;
      case 'healthy':return s.hp>=maxHp(s)*.7;
      case 'wounded':return s.hp<=maxHp(s)*.6;
      case 'tight':return s.hp<=maxHp(s)*.25;
      case 'dire':return s.hp<=maxHp(s)*.15;
      case 'mana':return s.mp>=maxMp(s)*.5;
      default:return true;
    }
  }
  function amount(s,event,data,test=()=>true){return equippedEffects(s).reduce((sum,a)=>a.event===event&&test(a)&&matches(s,a.when,data)&&conditions(s,a,data)?sum+a.value:sum,0);}
  function proc(f,key,cooldown){const timers=f.echoTimers??={};if((timers[key]||0)>f.elapsed)return false;timers[key]=f.elapsed+cooldown;return true;}
  const talentValue=(s,id,k)=>s.echo?.quality[id]?.talents.map(n=>talents[n]).find(t=>t.group===k)?.value||0;
  function lootBias(s,e,f){return 1+Math.min(12,amount(s,'loot',{enemy:e,fight:f})+talentValue(s,s.activePet,'find')+talentValue(s,secondaryPet(s),'find'))/100;}
  function raw(s,value,magic,id,e){
    if(!id){const n=amount(s,'out',{magic,enemy:e});return n?value*(1+Math.min(12,n)/100):value;}
    const f=s.fight;const n=amount(s,'pet',{enemy:e})+cachedStat(s,'pet')+talentValue(s,id,'bite')+(e.boss?talentValue(s,id,'boss'):0)+(secondaryPet(s)?talentValue(s,id,'pair'):0)+(f.hp/(f.maxHp||e.hp)<=.3?talentValue(s,id,'finish'):0);
    return n?value*(1+Math.min(16,n)/100):value;
  }
  function hit(s,f,n,crit,id){
    if(n<=0)return 0;
    const payload={crit},hero=!id;
    let extra=0, healPct=0, relicHeal=0;
    if(hero){
      const procs=equippedEffects(s).filter(a=>a.event==='hit'&&matches(s,a.when,payload)&&conditions(s,a,payload));
      for(const a of procs)if(proc(f,a.group,a.cooldown))extra+=a.value;
      healPct=cachedStat(s,'leech');
      const value=amount(s,'heal',payload);
      if(value&&proc(f,'leech',3))relicHeal=value;
      const mana=amount(s,'mana',payload);
      if(mana&&s.mp<maxMp(s)&&proc(f,'mana',5))s.mp=Math.min(maxMp(s),s.mp+maxMp(s)*Math.min(mana,5)/100);
    }else{
      if(crit)extra+=talentValue(s,id,'crit');
      const follow=talentValue(s,id,'follow');if(follow&&proc(f,id+'follow',5))extra+=follow;
      const heal=talentValue(s,id,'heal');if(heal&&proc(f,id+'heal',5))healPct=heal;
      const slow=talentValue(s,id,'weaken');if(slow&&proc(f,id+'slow',8))f.enemyNext+=slow;
    }
    if((healPct||relicHeal)&&s.hp>0){const H=maxHp(s),recovered=Math.min(n*healPct/100,H*.012)+Math.min(n*relicHeal/100,H*.04);s.hp=Math.min(H,s.hp+Rifts.heal(s,Math.min(H*.04,recovered)));}
    const wingExtra=hero?wingAct(s,'heroHit',{crit,damage:n}):0;
    return Math.floor(n*Math.min(extra,12)/100)+wingExtra;
  }
  function guard(s,dmg,magic,ordinary){
    const extra=ordinary?talentValue(s,s.activePet,'ward')+talentValue(s,secondaryPet(s),'ward'):0;
    const n=amount(s,'guard',{magic,ordinary})+extra;
    return n?Math.max(0,dmg-Math.floor(dmg*Math.min(n,12)/100)):dmg;
  }
  function fatal(s,dmg){
    if(dmg<s.hp||s.hp<=0||s.echo.time<s.echo.fatalAt)return dmg;
    const effect=equippedEffects(s).find(a=>a.event==='fatal');if(!effect)return dmg;
    const n=effect.value;s.echo.fatalAt=s.echo.time+effect.cooldown;note(s,'Вторая жизнь: реликвия спасла от смертельного удара');
    return Math.max(0,s.hp-Math.min(s.hp,Math.max(1,Math.floor(maxHp(s)*n/100))));
  }
  function cooldown(s,k){const a=skills[k],profession=!!(a?.path||a?.spec),n=amount(s,'cool',{},r=>r.group!=='tempo'||profession),f=s.fight;if(n&&proc(f,'cool',12))f.cd[k]*=1-Math.min(30,n)/100;}
  function dropChest(s,k){s.echo.chests[k]++;s.echo.received.chest++;}
  function dropRelic(s,e,source,forcedTier,meetingId=null){const d=s.echo;if(d.reserve)return;const tier=forcedTier??Math.min(unlock.findLastIndex(l=>e.lv>=l),weighted(relicWeights[source],()=>random(s)));if(tier<0)return;if(put(s,createItem(s,'relic',tier,()=>random(s),meetingId),source==='rare'?'meeting':'hunt'))d.received.relic++;}
  function reward(s,e,f,wasRun){
    if(e.lv<8||Math.abs(s.lv-e.lv)>14||f.tame)return;
    const d=s.echo,r=()=>random(s),source=f.echoMeeting?'rare':e.boss?'boss':f.elite?'elite':wasRun?'dungeon':'normal', rates=loot[source];
    const bias=lootBias(s,e,f);
    if(r()<rates.relic*bias)dropRelic(s,e,source,undefined,f.echoMeeting||null);
    if(r()<rates.chest*bias){const [ancient,enchanted]=chestQuality[source],roll=r()*100;dropChest(s,e.lv>=85&&roll<ancient?'ancient':e.lv>=25&&roll<(e.lv>=85?ancient:0)+enchanted?'magic':'lost');}
    if(r()<rates.essence){d.essence++;d.received.essence++;}
    const meet=meetings[f.echoMeeting];
    if(meet){
      if(owns(chest,meet.bonus))dropChest(s,meet.bonus);
      else if(meet.bonus==='relic')dropRelic(s,e,source,Math.min(2,unlock.findLastIndex(l=>e.lv>=l)),f.echoMeeting);
      else if(meet.bonus==='card'){
        const species=e.pet||'wolf';s.cards[species]++;cardDrop(s,species,true);
      }
      d.received.meeting++;
    }
    const heal=amount(s,'win',{enemy:e,fight:f});if(heal)s.hp=Math.min(maxHp(s),s.hp+Math.floor(maxHp(s)*Math.min(heal,5)/100));
  }
  function meeting(s,e){
    if(s.lv<8||e.lv<s.lv-5||e.lv>s.lv+3||random(s)>=.22)return null;
    const options=Object.entries(meetings).filter(([,m])=>s.lv>=m.level);
    return options[weighted(options.map(([,m])=>m.weight),()=>random(s))]?.[0]||null;
  }
  function applyMeeting(s,e,id){
    const f=s.fight,m=meetings[id];
    f.echoMeeting=id;f.echoWave=1;f.elite=true;s.auto=false;
    f.hp=f.maxHp=Math.ceil(e.hp*m.hp);
  }
  function special(s,id,rng=Math.random){
    rng=Rifts.random(s,rng);const f=s.fight;
    if(!f||petQuality(s,id).rank!==3||![s.activePet,secondaryPet(s)].includes(id)||!proc(f,id+'special',18))return false;
    const style=petStyle(petSpecies(s,id)),scale=id===s.activePet?1:.6;
    const target=id===s.activePet?'pet':'pet2';
    vfxEvent(s,f,'skill',{source:target,target,skillId:'special'});
    if(style==='attack'){
      damageEnemy(s,petAttack(s,id)*petPower(s)*.55*scale,false,rng,target,'special');
      if(!f.hp)win(s,rng);
    }else if(style==='heal'){
      const before=s.hp;const heal=Math.min(maxHp(s)-s.hp,Math.ceil(Rifts.heal(s,maxHp(s)*.035*scale)));s.hp+=heal;FateCombat.support(s,f,before,f.shield,true,id);
      if(heal)vfxEvent(s,f,'heal',{source:target,target:'hero',amount:heal});
    }else{
      const before=f.shield;f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*.045*scale));FateCombat.support(s,f,s.hp,before,true,id);f.effects.ward=Math.max(f.effects.ward,4);vfxEvent(s,f,'shield',{source:target,target:'hero',amount:f.shield});
    }
    return true;
  }
  // The secondary pet complements the lead pet. Reuse its real cooldown
  // so saving, switching to auto or reloading never repeats a relay.
  function relay(s,id){
    if(!id||secondaryPet(s)!==id)return null;
    const style=petStyle(petSpecies(s,id)),lead=petStyle(petSpecies(s,s.activePet));
    const tier=Math.min(3,Math.max(1,s.pets[id].stage||1));
    return {style,lead,value:(style==='attack'?.25:style==='guard'?1:2)*(tier+(lead!==style?1:0))};
  }
  function support(s,id,rng=Math.random){
    rng=Rifts.random(s,rng);const f=s.fight;
    if(!id||!f||id!==secondaryPet(s)||!proc(f,'secondSkill',petRules[petSpecies(s,id)].cd+2))return false;
    const {style,value}=relay(s,id);
    if(style==='attack'&&f.petNext>.25)f.petNext=Math.max(.25,f.petNext-value);
    if(style==='guard'&&f.petCd>0)f.petCd=Math.max(0,f.petCd-value);
    if(style==='heal')s.mp=Math.min(maxMp(s),s.mp+value);
    vfxEvent(s,f,'skill',{source:'pet2',target:'pet2',skillId:'support'});
    if(style==='attack'){
      damageEnemy(s,petAttack(s,id)*petPower(s)*.75,false,rng,'pet2','support');if(!f.hp)win(s,rng);
    }else if(style==='heal'){
      const before=s.hp;const heal=Math.min(maxHp(s)-s.hp,Math.ceil(Rifts.heal(s,maxHp(s)*.06)));s.hp+=heal;FateCombat.support(s,f,before,f.shield,true,id);
      if(heal)vfxEvent(s,f,'heal',{source:'pet2',target:'hero',amount:heal});
    }else{
      const before=f.shield;f.shield=Math.max(f.shield,Math.ceil(maxHp(s)*.07));FateCombat.support(s,f,s.hp,before,true,id);f.effects.ward=Math.max(f.effects.ward,4);vfxEvent(s,f,'shield',{source:'pet2',target:'hero',amount:f.shield});
    }
    return true;
  }
  function petTick(s,f,dt,rng){
    const id=secondaryPet(s);
    if(id){
      f.echoSecondNext=(f.echoSecondNext??2)-dt;
      if(f.echoSecondNext<=0){
        f.echoSecondNext=petRules[petSpecies(s,id)].interval*1.35;
        damageEnemy(s,petAttack(s,id)*petPower(s)*.34,false,rng,'pet2');
        if(!f.hp){win(s,rng);return;}
      }
      if(s.petMode==='auto'&&(petStyle(petSpecies(s,id))==='attack'||s.hp<maxHp(s)*.68)){support(s,id,rng);if(s.fight!==f)return;}
    }
    if(s.petMode==='auto')for(const pet of [s.activePet,id]){
      if(pet&&(petStyle(petSpecies(s,pet))==='attack'||s.hp<maxHp(s)*.65))special(s,pet,rng);
      if(s.fight!==f)return;
    }
  }
  return {rarity,quality,unlock,slots,limit,effects,catalog,chest,chestQuality,loot,relicWeights,meetings,talents,kindNames,blank,restore,random,createItem,grantRift,put,takeConverted,lastConverted,count,mayWear,equip,store,lock,disposeQuote,dispose,claim,open,recycle,dropChest,petStyle,dualAllowed,secondaryPet,petQuality,setSecond,upgradeCosts,changeQuality,improvePet,cardCounts,nextCard,cardDrop,wingBonuses,wingTechnique,wingAct,stat:cachedStat,raw,hit,guard,fatal,cooldown,lootBias,reward,meeting,applyMeeting,special,support,relay,petTick};
})();
export { Echo };
