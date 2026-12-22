import { Aura } from '../items/aura.mjs';
import { Companions } from '../pets/equipment.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { fateSelect, fateSelectUniversal, fateEntropy, FateCatalog, fatePick } from '../data/fate-candidate.mjs';
import { enemies, stoneId, gear, gearFor } from '../data/catalog.mjs';
import { grantBatchGear, grantGear, dropQuality, lootPoolPick } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { petGain } from '../pets/companions.mjs';
import { bossCards, enemyRules } from '../data/regions.mjs';
import { BossCollection } from '../loot/boss.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { legendAutoEligible, legendAutoOrder, combatAutoActive, xpTotal } from '../offline/farm.mjs';
import { Echo } from '../items/echo.mjs';
import { note, gain } from '../core/profile.mjs';
import { beginFight, damageHero, potion, cast, offlineRewardStates, step, recordRiftStake } from '../combat/battle.mjs';
import { meterFinish } from '../combat/meter.mjs';
// rules

// Разломы используют штатный бой, но собственные маршруты и таблицу наград.
const Rifts = (() => {
  const unlock = 1, capacity = 60, battleLimit = 420, surgeLimit = 30;
  const legacyLevels = [18, 30, 50, 80, 110, 135, 150, 150];
  // Difficulty depends on the selected tier, never on the hero. Saved battles
  // with no ruleset marker must retain their exact old health and room layout.
  const levels = [1, 12, 30, 50, 80, 110, 135, 150];
  const version = 2, scenarioVersion = 1, legendNeeded = 3, legendMarkCap = 4;
  // Only new ordinary runs adopt the balance revision. In-progress snapshots
  // (including the decision and wager) must retain their exact combat rules.
  const guardianBalanceVersion = 1, namedRewardsVersion = 1, forestGuardian = enemies.find(e=>e.id==='guard');
  const firstGuardianRules = enemyRules[forestGuardian.id];
  const legendary = Object.freeze(Object.fromEntries([
    ['echo','ice',['armor','heavy'],'armor'],
    ['duet','forest',['alternating','cadence'],'alternating'],
    ['borrowed','fire',['borrow','decline'],'decline'],
    ['reverse','swamp',[],null],
    ['relay','ruins',[],null],
    ['sanctuary','forest',[],null],
    ['glass','sky',[],null],
    ['flood','sunken',[],null]
  ].map(([id,theme,options,safe])=>[id,Object.freeze({id,theme,options:Object.freeze(options),safe,scenario:true})])));
  const lootBonus = [10, 20, 40, 80, 150, 250];
  const modCounts = [[0,0],[1,1],[2,3],[3,4],[5,6],[6,8]];
  const themes = Object.fromEntries([
    ['forest','Проклятый лес',0,[0],'venom','cache'],
    ['crypt','Затерянные катакомбы',1,[1],'curse','altar'],
    ['ice','Ледяная бездна',1,[5],'barrier','trial'],
    ['fire','Огненные недра',2,[2],'fury','altar'],
    ['ruins','Древние руины',2,[4,6],'barrier','cache'],
    ['sunken','Затонувшее святилище',3,[7],'curse','trial'],
    ['swamp','Ядовитые болота',3,[3,9],'venom','altar'],
    ['titans','Пустоши титанов',4,[8],'barrier','trial'],
    ['necro','Некрополь забвения',4,[1,12],'curse','altar'],
    ['sky','Небесная цитадель',5,[10],'fury','cache'],
    ['chaos','Владения хаоса',6,[11],'venom','trial'],
    ['eternity','Разлом Вечности',7,[13],'fury','altar']
  ].map(([id,name,tier,zones,phase,event])=>[id,{id,name,tier,zones,phase,event,
    mobs:enemies.filter(e=>zones.includes(e.zone)&&!e.boss).map(e=>e.id),
    bosses:enemies.filter(e=>zones.includes(e.zone)&&Object.hasOwn(bossCards,e.id)).map(e=>e.id)}]));
  const modGroups = {
    hp:['Запас жизни врагов','%', [['roots','Живые корни',10],['vital','Стойкая плоть',18],['ancient','Древняя кровь',27]]],
    physical:['Физический урон врагов','%', [['fang','Острые клыки',9],['steel','Удары стали',15],['crush','Сокрушение',22]]],
    magic:['Магический урон врагов','%', [['runes','Злые руны',10],['storm','Надвигающаяся гроза',17],['void','Сила пустоты',25]]],
    armor:['Физическая защита врагов','%', [['shell','Хитиновый панцирь',15],['plate','Панцирь из стали',25],['granite','Гранитный доспех',40]]],
    resist:['Защита врагов от любой магии','%', [['veil','Пелена чар',12],['mirror','Зеркальная завеса',22],['seal','Печать безмолвия',35]]],
    accuracy:['Снижает шанс уклонения героя','%', [['sight','Острый взгляд',4],['hunter','Глаз охотника',7],['true','Верный удар',10]]],
    evasion:['Снижает точность обычных атак героя','%', [['dust','Облако пыли',5],['shade','Неуловимая тень',9],['phantom','Призрачная поступь',13]]],
    haste:['Скорость обычных атак врагов','%', [['rush','Быстрые враги',8],['pursuit','Без передышки',14],['blitz','Стремительный натиск',20]]],
    cast:['Скорость подготовки тяжёлых атак','%', [['whisper','Быстрый шёпот',10],['omen','Зловещий знак',18],['sudden','Внезапное заклинание',27]]],
    crit:['Шанс усиленного на 45% попадания врага','%', [['blade','Разящий клинок',6],['edge','Острая грань',10],['ruthless','Беспощадный удар',15]]],
    heal:['Снижение боевого лечения','%', [['wither','Увядание',10],['famine','Голод земли',20],['scar','Незаживающие раны',30]]],
    poison:['Магический урон от порчи каждые 8 с, доля атаки врага','%', [['spore','Ядовитые споры',27],['blight','Порча',38],['rot','Глубокая гниль',52]]],
    elite:['Дополнительные здоровье и урон элитных врагов','%', [['pack','Опасная стая',12],['champions','Матёрые враги',20],['vanguard','Авангард разлома',28]]],
    boss:['Дополнительная сила фаз босса','%', [['throne','Воля трона',15],['rage','Ярость хранителя',25],['crown','Треснувшая корона',35]]],
    adds:['Дополнительные встречи с врагами','', [['guarded','Подкрепление',1],['siege','Двойной дозор',2]]],
    event:['Усиление врага в испытании и на проклятом алтаре','%', [['risk','Опасный обет',12],['price','Цена сокровищ',24]]],
    mana:['Снижение восстановления маны в бою','%', [['thirst','Иссохший источник',12],['drought','Засуха маны',24]]],
    frost:['Снижение урона ледяных навыков','%', [['rime','Ледяная броня',12],['glacier','Ледник',23]]],
    fire:['Снижение урона огненных навыков','%', [['ash','Стена пепла',12],['ember','Печь разлома',23]]],
    potion:['Перезарядка зелий дольше на',' с', [['glass','Хрупкие склянки',1],['slowBrew','Густой настой',2]]]
  };
  const mods = Object.fromEntries(Object.entries(modGroups).flatMap(([group,[label,unit,rows]])=>
    rows.map(([id,name,value],i)=>[id,{id,name,group,value,risk:i+1,text:label+' '+value+unit}])));
  const conflicts = {heal:['potion'],potion:['heal'],fire:['frost'],frost:['fire'],physical:['crit'],crit:['physical']};
  const sources = {hunt:.038,elite:.18,dungeon:.08,clear:.35,boss:.24,event:.28};
  const typeName = {normal:'Схватка',elite:'Элитный дозор',cache:'Сокровищница',altar:'Проклятый алтарь',trial:'Испытание',boss:'Хранитель разлома'};
  const phaseNames = {venom:'Заражение',curse:'Проклятие',barrier:'Барьер',fury:'Ярость',legend:'Печать хранителя'};
  const validInt = (n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  const bounded = (n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
  const mix = n => {
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    n=Math.imul(n^(n>>>16),0x45d9f3b);
    return (n^(n>>>16))>>>0||1;
  };
  function generator(seed){
    let n=seed;
    return ()=>{n=(n+0x9e3779b9)>>>0;return mix(n)/4294967296;};
  }
  const pick = (rows,rng)=>rows[Math.floor(rng()*rows.length)];
  const blank = ()=>({seq:1,entropy:0,stones:[],queue:[],wins:0,losses:0,highest:-1,clears:{},best:{},last:null,completed:0,starterClaimed:false,refillPending:false,queuePaused:false,queueTiers:{},legendMarks:0,legendActs:[],auto:false,offline:false,offlineLeft:7200});
  const active = s=>s.run?.kind==='rift';
  const stone = (s,id)=>s.rifts.stones.find(x=>x.id===id);
  function nextSeed(s){
    if(!s.rifts.entropy){
      let seed=0;
      for(const c of s.name)seed=Math.imul(seed,31)+c.codePointAt(0);
      s.rifts.entropy=mix(seed^s.lv^s.kills^s.echo.rng);
    }
    const state=s.rifts;
    state.entropy=mix(state.entropy+0x9e3779b9);
    return state.entropy;
  }
  function rollMods(seed,rarity){
    const rng=generator(seed),[min,max]=modCounts[rarity];
    const count=min+Math.floor(rng()*(max-min+1));
    let pool=Object.values(mods);
    const ids=[];
    while(ids.length<count){
      const m=pick(pool,rng);
      ids.push(m.id);
      pool=pool.filter(n=>n.group!==m.group&&!conflicts[m.group]?.includes(n.group));
    }
    return ids;
  }
  const modifiers = x=>rollMods(x.seed,x.rarity).map(id=>mods[id]);
  const bonus = x=>lootBonus[x.rarity]+modifiers(x).reduce((n,m)=>n+2*m.risk,0);
  const recommended = x=>levels[x.tier];
  const unlockedTier = ()=>levels.length-1;
  const mechanic = x=>({barrier:'ward',fury:'frenzy',curse:'exposure',venom:'exposure'})[themes[x.theme].phase];
  const forTier = (x,tier)=>({...x,tier,rarity:Math.min(x.rarity,tier+2)});
  const queueTier = (s,x)=>s.rifts.queueTiers[x.id]??x.tier;
  function dequeue(s,id){
    s.rifts.queue=s.rifts.queue.filter(k=>k!==id);
    delete s.rifts.queueTiers[id];
  }
  function claimStarter(s){
    const state=s.rifts;
    if(state.starterClaimed||s.run||s.fight||state.stones.length||state.seq>=Number.MAX_SAFE_INTEGER)return null;
    const x={id:state.seq++,seed:nextSeed(s)||1,rarity:0,tier:0,theme:'forest',stored:false,training:true};
    state.starterClaimed=true;state.refillPending=false;state.stones.push(x);
    note(s,'Получен первый камень разлома');
    return x;
  }
  function legendProgress(s){
    const acts=s.rifts.legendActs,held=s.rifts.stones.some(x=>x.legend)||!!s.run?.stone?.legend;
    return {acts:[...acts],count:acts.length,needed:legendNeeded,ready:acts.length===legendNeeded&&!held,held,marks:s.rifts.legendMarks,maxMarks:legendMarkCap};
  }
  function claimLegend(s,key){
    const state=s.rifts,d=Object.hasOwn(legendary,key)&&legendary[key];
    if(!d||!legendProgress(s).ready||s.run||s.fight||limit(s,false)>=capacity||state.seq>=Number.MAX_SAFE_INTEGER)return null;
    const x={id:state.seq++,seed:nextSeed(s)||1,rarity:0,tier:Math.max(0,levels.findLastIndex(l=>l<=s.lv)),theme:d.theme,stored:false,legend:key};
    state.stones.push(x);state.legendActs=[];
    return x;
  }
  const limit = (s,stored)=>s.rifts.stones.filter(x=>x.stored===stored).length;
  function offer(s,source,lv,forced=false,legacy=false,allowLateReturn=false){
    if(!Object.hasOwn(sources,source)||s.lv-lv>12&&!allowLateReturn||limit(s,false)>=capacity||s.rifts.seq>=Number.MAX_SAFE_INTEGER||
      legacy&&(s.lv<legacyLevels[0]||lv<legacyLevels[0]-3))return null;
    const rolledSeed=nextSeed(s),seed=legacy?rolledSeed:rolledSeed||1,rng=generator(seed);
    // A real failed expedition can earn one non-tradeable retry. Selling or
    // warehousing a stone never triggers this guarantee.
    const refill=!legacy&&s.rifts.refillPending&&!s.rifts.stones.length&&!active(s);
    if(!forced&&!refill&&rng()>=sources[source])return null;
    let tier=Math.max(0,levels.findLastIndex(l=>lv+4>=l));
    if(legacy){
      // A save made mid-raid used the old loot table. Keep its extra RNG
      // roll and pool, too, so both rarity and act survive the update.
      const best=Math.max(0,Math.min(legacyLevels.findLastIndex(l=>s.lv>=l),s.rifts.highest+1));
      const band=legacyLevels.findLastIndex(l=>Math.min(lv+8,s.lv+4)>=l);
      tier=Math.min(7,Math.max(0,Math.min(band,best+(rng()<.18?1:0))));
    }
    const roll=rng()**(source==='hunt'?1:.86);
    const rarity=[.55,.80,.935,.985,.998,1].findIndex(p=>roll<p);
    const pool=Object.values(themes).filter(t=>!legacy||t.tier<=tier);
    const x={id:s.rifts.seq++,seed,rarity:refill?0:Math.min(rarity,tier+2),tier,
      theme:pick(pool,rng).id,stored:false,...(refill?{training:true}:{})};
    if(!legacy)s.rifts.refillPending=false;
    s.rifts.stones.push(x);
    note(s,'Добыча: камень разлома «'+themes[x.theme].name+'»');
    return x;
  }
  function move(s,id,stored){
    const x=stone(s,id);
    if(s.run||s.fight||!x||x.stored===stored||limit(s,stored)>=capacity)return false;
    x.stored=stored;
    if(stored)dequeue(s,id);
    return true;
  }
  const salePrice = x=>x.training||x.legend?0:25+12*x.tier+20*x.rarity;
  function sell(s,id){
    const x=stone(s,id);
    if(s.run||s.fight||!x||x.stored||x.training||x.legend||!Number.isSafeInteger(s.gold+salePrice(x)))return false;
    s.gold+=salePrice(x);
    s.rifts.stones=s.rifts.stones.filter(y=>y!==x);
    dequeue(s,id);
    return true;
  }
  function quote(s,id,mode){
    const x=stone(s,id);
    if(!x||x.stored||x.training||x.legend||s.run||s.fight)return null;
    if(mode!=='reroll'&&mode!=='rarity'||mode==='rarity'&&x.rarity>=5||mode==='reroll'&&!x.rarity)return null;
    // Keep the historical tier for old queues and prices, not as a crafting gate.
    const rarity=x.rarity+(mode==='rarity'?1:0),tier=x.tier;
    const seed=mix(x.seed^mix(x.id+rarity*163+tier*733+0x196a));
    const material=mode==='rarity'?'armorCubes':'cubes',count=1+rarity;
    const gold=50+45*tier+55*rarity;
    return {out:{...x,rarity,tier,seed},material,count,gold,can:s.gold>=gold&&s[material]>=count};
  }
  function forge(s,id,mode){
    const q=quote(s,id,mode);
    if(!q?.can)return false;
    s.gold-=q.gold;s[q.material]-=q.count;
    Object.assign(stone(s,id),q.out);
    return true;
  }
  function route(x,modern=false){
    const theme=themes[x.theme],rng=generator(mix(x.seed^0xf5a1));
    const aff=Object.fromEntries(modifiers(x).map(m=>[m.group,m.value]));
    const mob=()=>pick(theme.mobs,rng);
    if(modern&&x.tier===0){
      const rows=[{kind:'normal',enemy:mob()}];
      for(let i=0;i<(aff.adds||0);i++)rows.push({kind:'elite',enemy:mob()});
      return [...rows,{kind:'boss',enemy:pick(theme.bosses,rng)}];
    }
    const rows=[{kind:'normal',enemy:mob()},{kind:theme.event,enemy:mob()}];
    const regular=1+Math.floor(x.tier/2)+(aff.adds||0)+(x.tier>=6&&x.rarity>=4?1:0);
    for(let i=0;i<regular;i++)rows.push({kind:i%2===0?'elite':'normal',enemy:mob()});
    if(x.tier>=2)rows.splice(3,0,{kind:pick(['cache','altar','trial'],rng),enemy:mob()});
    rows.push({kind:'boss',enemy:pick(theme.bosses,rng)});
    return rows;
  }
  // Only stamped runs use these routes. The old .7 choice encounters share
  // the existing food/loot/seed snapshot and never adopt new rooms on import.
  function scenarioRoute(x){
    const from = id => themes[id], theme=from(x.theme), rng=generator(mix(x.seed^0x45e9));
    const first=pick(theme.bosses,rng), mob=()=>pick(theme.mobs,rng);
    const row=(kind,enemy,form)=>({kind,enemy,form});
    if(x.legend==='echo')return [row('elite',first,'keeper'),row('boss',pick(from('necro').bosses,rng),'echo')];
    if(x.legend==='duet')return [row('elite',first,'keeperFirst'),row('boss',pick(from('crypt').bosses,rng),'keeperSecond')];
    if(x.legend==='borrowed'){
      const vanguard=mob(),reinforcements=theme.mobs.filter(id=>id!==vanguard);
      return [row('normal',vanguard,'wave'),row('normal',reinforcements.length?pick(reinforcements,rng):vanguard,'wave'),row('boss',first,'waveFinal')];
    }
    if(x.legend==='reverse')return [row('elite',first,'pursuit'),row('normal',mob(),'wave'),row('boss',first,'return')];
    function patrol(pool,count){
      const ids=[...new Set(pool)],chosen=[];
      for(let i=0;i<count;i++){const j=Math.floor(rng()*ids.length);chosen.push(ids.splice(j,1)[0]);}
      return chosen;
    }
    if(x.legend==='relay'){
      const foes=patrol([...theme.mobs,...from('crypt').mobs],3);
      return [row('elite',foes[0],'relayFirst'),row('elite',foes[1],'relaySecond'),row('boss',foes[2],'relayThird')];
    }
    if(x.legend==='sanctuary')return [row('elite',mob(),'sanctuaryWatch'),row('boss',first,'sanctuaryKeeper')];
    if(x.legend==='glass')return [row('boss',first,'glassKeeper')];
    if(x.legend==='flood'){
      const foes=patrol([...theme.mobs,...from('swamp').mobs],2);
      return [row('normal',foes[0],'floodWave'),row('normal',foes[1],'floodWave'),row('boss',first,'floodKeeper')];
    }
    return null;
  }
  const routeCache=new WeakMap();
  function rooms(run){
    if(!routeCache.has(run))routeCache.set(run,run.scenario===scenarioVersion&&Object.hasOwn(legendary,run.stone.legend)?
      scenarioRoute(run.stone):route(run.stone,run.ruleset===version));
    return routeCache.get(run);
  }
  const current = s=>active(s)?rooms(s.run)[s.run.room]:null;
  function scenarioStatus(s){
    const run=s.run;
    if(!active(s)||run.scenario!==scenarioVersion)return null;
    return {key:run.stone.legend,stage:run.room+1,total:rooms(run).length,form:current(s).form};
  }
  function profile(x,tier=x?.tier){
    if(!x||!Object.hasOwn(themes,x.theme)||!validInt(tier,0,7))return null;
    const selected=forTier(x,tier),rows=x.legend&&Object.hasOwn(legendary,x.legend)?scenarioRoute(selected):route(selected,true);
    return {act:x.theme,actNumber:themes[x.theme].zones[0]+1,enemy:rows.at(-1).enemy,
      firstEnemy:rows[0].enemy,mechanic:mechanic(x),tier,level:!x.legend&&tier===0?forestGuardian.lv:recommended(selected),rarity:selected.rarity};
  }
  function stake(s,x,tier=x?.tier,entryLevel=s.lv){
    if(!x||!validInt(tier,0,7))return null;
    // Keep both VII and VIII rewarding at the cap, without making I a cube farm.
    const guide=levels[tier],practice=entryLevel-guide>Math.max(12,Math.floor(guide*.12));
    const safeCubes=practice?0:1+Math.floor(forTier(x,tier).rarity/2);
    return {safeCubes,wagerCubes:safeCubes*2,practice};
  }
  const relevanceFor=(hero,lv)=>Math.max(.15,1-Math.max(0,hero-lv-5)*.07);
  // Only restore the ordinary replacement-stone roll on living VII at cap;
  // VIII keeps its higher equipment band and its separate exclusives.
  const lateReturn=(hero,tier,practice)=>hero===levels.at(-1)&&tier===6&&!practice;
  function namedRewardPlan(s,x,tier=x?.tier,entryLevel=s.lv){
    if(!x?.legend||!Object.hasOwn(legendary,x.legend)||!validInt(tier,0,7)||stake(s,x,tier,entryLevel).practice)return null;
    // Entry stays open; reward bands still follow the selected tier and cannot
    // jump more than eight levels ahead of the hero at admission.
    const level=Math.min(tier===0?forestGuardian.lv:levels[tier],entryLevel+8);
    return {level,rarity:tier>=6?4:tier>=3?3:2,late:entryLevel===levels.at(-1)&&tier>=6};
  }
  function lootPreview(s,x,tier=x?.tier){
    const q=stake(s,x,tier);
    if(!q)return null;
    const lv=levels[tier],relevant=relevanceFor(s.lv,lv)>.5&&!q.practice;
    const named=namedRewardPlan(s,x,tier);
    return {equipment:!!named||relevant,...(named?{named}:{}),echo:relevant&&tier>=1,returnStone:!x.legend&&(s.lv-lv<=12||lateReturn(s.lv,tier,q.practice)),practice:q.practice};
  }
  function entryReason(s,x,tier=x?.tier){
    if(!x||x.stored)return 'Камень должен лежать в сумке';
    if(!validInt(tier,0,7))return 'Выберите ступень разлома';
    if(s.run||s.fight)return 'Сначала завершите текущую вылазку';
    if(s.pendingLoot||s.echo.reserve)return 'Сначала заберите добычу из резерва';
    if(s.hp<=1)return 'Восстановите здоровье в лагере';
    return '';
  }
  function enter(s,id,tier){
    const x=stone(s,id);
    tier??=x?.tier;
    if(entryReason(s,x,tier))return false;
    s.rifts.stones=s.rifts.stones.filter(y=>y!==x);
    dequeue(s,id);
    s.rifts.last=null;s.auto=false;
    s.run={kind:'rift',ruleset:version,returnVersion:1,fateLoot:1,gearRolls:3,...(x.legend?{scenario:scenarioVersion,scenarioManual:!s.rifts.auto,namedRewards:namedRewardsVersion}:{guardianBalance:guardianBalanceVersion}),levelAtEntry:s.lv,stone:forTier(x,tier),room:0,rng:mix(x.seed^0xf170),boon:0,risk:0,elapsed:0,kills:0};
    note(s,'Открыт разлом «'+themes[x.theme].name+'»');
    return true;
  }
  function toggleQueue(s,id,tier){
    const x=stone(s,id),q=s.rifts.queue;
    if(!x||x.stored||x.legend||s.fight||s.run)return false;
    if(q.includes(id)){dequeue(s,id);return true;}
    tier??=x.tier;
    if(q.length>=3||entryReason(s,x,tier))return false;
    q.push(id);s.rifts.queueTiers[id]=tier;
    return true;
  }
  const pauseQueue = s=>{s.rifts.queuePaused=true;return true;};
  function resumeQueue(s){
    const x=stone(s,s.rifts.queue[0]);
    if(entryReason(s,x,x&&queueTier(s,x)))return false;
    if(!enter(s,x.id,queueTier(s,x)))return false;
    s.rifts.queuePaused=false;s.rifts.auto=true;
    return true;
  }
  const normalAnchors=enemies.filter(e=>!e.boss&&!e.dungeonOnly);
  const bossAnchors=enemies.filter(e=>e.boss&&e.dungeonOnly).sort((a,b)=>a.lv-b.lv);
  function interpolate(lv,list,read){
    const i=list.findIndex(e=>e.lv>=lv);
    if(i<=0)return read(list[i<0?list.length-1:0]);
    const a=list[i-1],b=list[i],t=(lv-a.lv)/(b.lv-a.lv);
    return read(a)*(1-t)+read(b)*t;
  }
  function fightRules(run,row){
    const x=run.stone,modern=run.ruleset===version,lv=modern?recommended(x):legacyLevels[x.tier],aff=Object.fromEntries(modifiers(x).map(m=>[m.group,m.value]));
    const form=run.scenario===scenarioVersion?row.form:null;
    const relay=['relayFirst','relaySecond','relayThird'].includes(form);
    const boss=row.kind==='boss'&&!relay||['keeper','keeperFirst','pursuit'].includes(form);
    const elite=relay||form==='sanctuaryWatch'||!form&&['elite','trial','altar'].includes(row.kind);
    const challenge=['trial','altar'].includes(row.kind);
    const target=enemies.find(e=>e.id===row.enemy);
    const authored=!form&&boss&&x.legend&&run.legendState?.choice!=='decline';
    const scenarioMechanic=({keeper:'ward',echo:'exposure',keeperFirst:'ward',keeperSecond:'frenzy',pursuit:'frenzy',return:'exposure',sanctuaryKeeper:'ward'})[form];
    const id=authored?null:form?scenarioMechanic??null:mechanic(x),phase=authored||form&&!scenarioMechanic?'legend':modern?({ward:'barrier',frenzy:'fury',exposure:'curse'})[id]:themes[x.theme].phase;
    const surge=modern&&run.phase==='surge';
    const revised=run.guardianBalance===guardianBalanceVersion;
    const firstGuardian=revised&&boss&&x.tier===0;
    const earlySurge=surge&&revised;
    const rules=enemyRules[row.enemy];
    const profile=boss?bossAnchors:normalAnchors;
    const health=firstGuardian?forestGuardian.hp:modern&&x.tier===0?(boss?64:37):interpolate(lv,profile,e=>e.riftHp??e.hp)*(boss?.68:elite?1.55:1.02);
    const attack=firstGuardian?forestGuardian.atk:modern&&x.tier===0?(boss?5:3):interpolate(lv,profile,e=>e.atk)*(boss?.72:elite?1.12:.9);
    const difficulty=1+(x.tier===7?.22:0)+x.rarity*.04;
    const endgame=x.tier>=6?Math.max(0,x.rarity-2):0;
    const healthScale=difficulty+endgame*(boss?.14:elite?.07:.04);
    const attackScale=difficulty+endgame*(boss?.26:elite?.14:.07);
    const extra=elite?(aff.elite||0)+(challenge?(aff.event||0):0):0;
    // At most the approximate health budget of an ordinary named route.
    // Different phase families change telegraphs and non-heavy attacks.
    const [life,force,cadence]=({keeper:[.58,.78,1],echo:[.67,.82,.72],
      keeperFirst:[.74,.81,1],keeperSecond:[.76,.86,.92],
      wave:[.66,.77,.71],waveFinal:[.80,.84,.73],
      pursuit:[.87,.77,1],return:[.66,.9,.88],
      relayFirst:[.61,.80,.94],relaySecond:[.68,.82,.92],relayThird:[.75,.85,.90],
      sanctuaryWatch:[1.06,.92,.95],sanctuaryKeeper:[.78,.82,1],
      glassKeeper:[.65,.90,1],floodWave:[.58,.81,.94],floodKeeper:[1.04,.87,.96]})[form]??[1,1,1];
    return {lv,phase,boss,elite,aff,...(modern?{mechanic:id,surge}:{}),...(form?{form}:{}),...(earlySurge?{earlySurge}:{}),
      maxHp:Math.max(1,Math.round(health*healthScale*(1+((aff.hp||0)+extra)/100)*(surge?(earlySurge?.40:.22):1)*life)),
      atk:attack*attackScale*(1+extra/100)*(surge?1.12:1)*force,
      interval:Math.max(.85,(firstGuardian?firstGuardianRules[0]:modern&&x.tier===0?(boss?2.45:2.6):rules[0])*cadence/(1+(aff.haste||0)/100)),
      armor:(firstGuardian?firstGuardianRules[1]:modern&&x.tier===0?1:interpolate(lv,profile,e=>enemyRules[e.id][1]))*(1+(aff.armor||0)/100),
      resist:(firstGuardian?firstGuardianRules[2]:modern&&x.tier===0?1:interpolate(lv,profile,e=>enemyRules[e.id][2]))*(1+(aff.resist||0)/100),
      magic:['curse','venom'].includes(phase)&&(/witch|mage|wraith|seer|shade/i.test(target.id)||boss)};
  }
  const rulesCache=new WeakMap();
  function rules(s){
    const f=s.fight;
    if(!active(s)||!f)return null;
    if(!rulesCache.has(f))rulesCache.set(f,fightRules(s.run,current(s)));
    return rulesCache.get(f);
  }
  function legendChoice(s){
    const run=s.run;
    if(!active(s)||!run.stone.legend||run.scenario!==undefined||s.fight||run.phase||run.legendState||current(s)?.kind!=='boss')return null;
    const key=run.stone.legend;
    return {key,options:legendary[key].options};
  }
  function chooseLegend(s,choice){
    const ask=legendChoice(s);
    if(!ask||!ask.options.includes(choice))return false;
    s.run.legendState={choice,count:0,previous:'',beatAt:0,ready:false,manual:!s.rifts.auto};
    return true;
  }
  function legendStatus(s){
    const run=s.run,l=run?.legendState;
    if(!active(s)||!run.stone.legend||!l)return null;
    return {key:run.stone.legend,choice:l.choice,count:l.count,ready:l.ready,manual:l.manual,
      target:({armor:4,heavy:1,alternating:2,cadence:2,borrow:1,decline:0})[l.choice]};
  }
  const legendFight=s=>s.fight&&active(s)&&s.run.stone.legend&&!s.run.phase&&current(s)?.kind==='boss'?s.run.legendState:null;
  function legendDamage(s,n,own,ordinary,skill){
    const l=legendFight(s);
    if(!l||l.ready||n<=0)return n;
    if(l.choice==='armor'){
      if(!l.count||s.fight.elapsed-l.beatAt>=.4){
        l.beatAt=s.fight.elapsed;
        if(++l.count>=4)l.ready=true;
      }
      return Math.max(1,Math.floor(n*.5));
    }
    const basic=own&&ordinary;
    const spell=own&&!ordinary&&!!skill;
    if(l.choice==='alternating'&&(basic||spell)){
      const style=basic?'basic':'skill';
      if(l.previous&&l.previous!==style&&++l.count>=2)l.ready=true;
      l.previous=style;
    }
    if(l.choice==='cadence'&&spell&&(!l.count||s.fight.elapsed-l.beatAt>=2)){
      l.beatAt=s.fight.elapsed;
      if(++l.count>=2)l.ready=true;
    }
    return !l.ready&&['alternating','cadence'].includes(l.choice)?Math.max(1,Math.floor(n*.55)):n;
  }
  function legendAutoAction(s){
    if(active(s)&&s.run.scenario===scenarioVersion)s.run.scenarioManual=false;
    const l=legendFight(s);if(l)l.manual=false;
  }
  function scenarioSwing(s,fallback){
    if(rules(s)?.form!=='glassKeeper')return fallback;
    s.run.glassStrike=((s.run.glassStrike??0)+1)%3;
    if(s.run.glassStrike===0){note(s,'Серия хранителя закончилась: передышка');return 3.10;}
    if(s.run.glassStrike===1)note(s,'Хранитель начинает серию');
    return .86;
  }
  function scenarioTempo(s){
    if(rules(s)?.form!=='floodKeeper')return 1;
    return Math.floor(s.fight.elapsed/4)%2===0?1.52:.65;
  }
  function legendHeavyFactor(s){
    const l=legendFight(s);
    return l&&!l.ready?l.choice==='heavy'?1.10:l.choice==='borrow'?1.25:1:1;
  }
  function legendHeavyResolved(s){
    const l=legendFight(s);
    if(l&&!l.ready&&s.hp>0&&['heavy','borrow'].includes(l.choice)){l.ready=true;l.count=1;}
  }
  function begin(s){
    const row=current(s);
    if(!row||s.fight||s.run.phase||legendChoice(s)||row.kind==='cache'||row.kind==='altar'||row.kind==='trial')return false;
    return combat(s,row);
  }
  function combat(s,row){
    if(!beginFight(s,row.enemy))return false;
    const f=s.fight, q=rules(s);
    // A surge is a short return of the same guardian, not another full boss.
    Object.assign(f,{hp:q.maxHp,maxHp:q.maxHp,elite:q.elite,enemyNext:q.interval,riftPhase:0,
      riftShield:q.surge&&q.mechanic==='ward'?Math.ceil(q.maxHp*.22):0,riftPulse:8});
    if(q.boss&&!q.surge&&s.run.legendState){
      const choice=s.run.legendState.choice;
      if(choice==='heavy'||choice==='borrow')f.bossNext=1.5;
      if(choice==='borrow')s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*.40));
    }
    if(q.surge)f.bossNext=q.earlySurge?.75:q.mechanic==='frenzy'?3:4;
    if(q.form==='glassKeeper')f.enemyNext=1;
    if(q.form==='floodKeeper')note(s,'Прилив: атаки хранителя учащаются');
    if(q.form==='echo')f.bossNext=4;
    if(q.form==='return')f.bossNext=4;
    return true;
  }
  function choose(s,accept){
    const row=current(s),run=s.run;
    if(!row||s.fight||!['cache','altar','trial'].includes(row.kind))return false;
    if(accept&&row.kind!=='cache'){
      if(!combat(s,row))return false;
      run.risk++;
      return true;
    }
    if(accept){
      run.boon++;
      note(s,'Сокровищница добавлена к итоговой добыче');
    }else note(s,'Встреча пропущена');
    run.room++;
    return true;
  }
  function advance(s){
    if(!active(s))return false;
    const row=current(s);
    if(row.kind==='cache')return choose(s,true);
    if(row.kind==='altar'||row.kind==='trial')return choose(s,s.hp>=maxHp(s)*.8&&s.potions>=2);
    if(decision(s))return resolveDecision(s,false);
    const ask=legendChoice(s);
    if(ask&&(!s.rifts.auto||!chooseLegend(s,legendary[ask.key].safe)))return false;
    return begin(s);
  }
  function random(s,fallback){
    if(!active(s))return fallback;
    const run=s.run;
    return ()=>{run.rng=(run.rng+0x9e3779b9)>>>0;return mix(run.rng)/4294967296;};
  }
  const heal = (s,n)=>n*(s.fight?.dom?.trait===0?.55:1)*(1-(rules(s)?.aff.heal||0)/100);
  function hit(s,raw,magic,rng,ordinary){
    const q=rules(s),f=s.fight;
    if(!q)return raw;
    const fury=q.boss&&q.phase==='fury'?(q.surge?22:f.riftPhase?14+f.riftPhase*4:0):0;
    const boss=q.boss&&f.riftPhase?Math.round((q.aff.boss||0)*.5):0;
    const crit=ordinary&&q.aff.crit&&rng()<(q.aff.crit/100)?1.45:1;
    return raw*(1+((magic?q.aff.magic:q.aff.physical)||0)/100+(fury+boss)/100)*crit;
  }
  function pressure(s,dt,rng){
    const q=rules(s),f=s.fight;
    if(q.form==='floodKeeper'&&Math.floor(f.elapsed/4)!==Math.floor((f.elapsed-dt)/4))
      note(s,scenarioTempo(s)>1?'Прилив: атаки хранителя учащаются':'Отлив: атаки хранителя замедляются');
    if(q.form==='pursuit'&&f.hp<=f.maxHp*.55){pursuitEscapes(s);return true;}
    // Borrowed Time has no encounter timer. The general offline budget keeps
    // catch-up bounded; the waves use no recurring corruption damage.
    if(s.run.scenario===scenarioVersion&&s.run.stone.legend==='borrowed')return false;
    if(f.elapsed>=(q.surge?surgeLimit:battleLimit)){lose(s,'Истекло время боя');return true;}
    if(q.surge){
      // A shielding surge has an interruptible strike if the shield survives
      // four seconds. Every source that damages the guardian's body helps.
      if(q.mechanic==='ward'&&f.riftPulse===8&&(f.riftShield<=0||f.hp<=f.maxHp*.85||f.elapsed>=4)){
        f.riftPulse=battleLimit;
        if(f.riftShield>0&&f.hp>f.maxHp*.85){
          if(!q.earlySurge){
            f.bossNext=0;
            note(s,'Печать уцелела: Хранитель готовит удар');
          }else note(s,'Печать рассеялась');
        }else note(s,'Печать разбита');
        f.riftShield=0;
        if(!q.earlySurge&&!f.telegraph)f.bossNext=7;
      }
      return false;
    }
    if(q.boss){
      const phase=f.hp/f.maxHp<=.32?2:f.hp/f.maxHp<=.68?1:0;
      if(phase>f.riftPhase){
        f.riftPhase=phase;
        if(q.phase==='barrier')f.riftShield=f.maxHp*(.09+(q.aff.boss||0)/800);
        if(q.mechanic==='exposure')f.bossNext=Math.min(f.bossNext,phase===2?1.5:2.5);
        if(q.phase==='curse'&&!q.mechanic)f.riftPulse=Math.min(f.riftPulse,f.elapsed+2);
        f.bossNext=Math.min(f.bossNext,f.riftPhase===2?3:5);
        note(s,phaseNames[q.phase]+': фаза '+(phase+1));
      }
    }
    if(f.elapsed<f.riftPulse)return false;
    f.riftPulse+=8;
    if(q.aff.poison||q.boss&&f.riftPhase&&!q.mechanic&&['curse','venom'].includes(q.phase)){
      const power=(q.aff.poison||0)+(q.boss&&f.riftPhase?22+8*f.riftPhase+(q.aff.boss||0)/3:0);
      const dmg=damageHero(s,hit(s,q.atk*power/100,true,rng,false),true,false,'corruption');
      note(s,'Порча разлома: '+dmg+' урона');
      if(q.boss&&q.phase==='curse'&&!q.mechanic)s.mp=Math.max(0,s.mp-maxMp(s)*.05);
      if(s.hp<=0){lose(s,'Поражение');return true;}
    }
    return false;
  }
  function shieldDamage(s,n,magic){
    const f=s.fight,q=rules(s);
    if(!q||!f.riftShield)return n;
    const absorbed=Math.min(f.riftShield,Math.floor(n*(magic?.45:.65)));
    f.riftShield-=absorbed;
    return n-absorbed;
  }
  const elemental = {sig_pyro:'fire',sig_frostseer:'frost',icebolt:'frost',fireball:'fire',
    flame:'fire',frost:'frost',firestorm:'fire',frostbolt:'frost'};
  function elementalRaw(s,raw,magic){
    const q=rules(s);
    if(!magic||!q)return raw;
    const key=s.fight.riftSkill;
    return raw*(1-(q.aff[elemental[key]]||0)/100);
  }
  function automation(s,rng){
    if(!s.rifts.auto)return;
    if(s.farm.potionAt&&s.hp/maxHp(s)*100<=s.farm.potionAt)potion(s);
    if(combatAutoActive(s))return;
    for(const k of legendAutoOrder(s,s.farm.skills)){
      const a=skills[k];
      if(a.legend){if(legendAutoEligible(s,k)&&cast(s,k,rng))break;continue;}
      if((['renewal','spiritward'].includes(k)||a.effect==='heal')&&s.hp>maxHp(s)*.7)continue;
      if(cast(s,k,rng))break;
    }
  }
  function pursuitEscapes(s){
    meterFinish(s,'Хранитель отступил');
    s.fight=null;
    s.run.room++;
    note(s,'Хранитель отступил и вернётся в финале');
  }
  function victory(s){
    const run=s.run,row=current(s),e=enemies.find(x=>x.id===row.enemy);
    if(run.phase==='surge')return settleDecision(s,'won');
    // Overkill still makes the first guardian retreat instead of double-crediting it.
    if(row.form==='pursuit')return pursuitEscapes(s);
    const continuous=['keeper','relayFirst','relaySecond'].includes(row.form);
    const previous=continuous?s.fight:null;
    s.fight=null;run.kills++;s.kills++;
    if(row.kind==='boss'){finish(s,e);return;}
    if(continuous){
      run.room++;
      note(s,row.form==='keeper'?'Призрачное эхо сменяет хранителя':'Следующий дозорный сменяет поверженного');
      if(begin(s)&&previous){
        const f=s.fight;
        // The player is still in the same encounter; only the enemy changes.
        for(const k of ['cd','heroNext','petNext','petCd','potionCd','casting','castCredit','attackCredit'])
          if(previous[k]!==undefined)f[k]=previous[k];
        f.shield=previous.shield;
        f.effects.ward=previous.effects.ward;
      }
      return;
    }
    if(run.scenario===scenarioVersion&&run.stone.legend==='borrowed'){
      s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*.28));
      run.room++;
      return;
    }
    if(row.form==='sanctuaryWatch')note(s,'Тихая гавань восстанавливает часть здоровья');
    s.hp=Math.min(maxHp(s),s.hp+Math.ceil(maxHp(s)*(row.form==='sanctuaryWatch'?.35:.20)));
    s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*.24));
    run.room++;
  }
  function report(run,status,loot={}){
    return {theme:run.stone.theme,tier:run.stone.tier,status,elapsed:run.elapsed,kills:run.kills,loot,
      ...(run.stone.legend?{legend:run.stone.legend,legendObjective:run.scenario===scenarioVersion?status==='Победа':!!run.legendState?.ready}:{})};
  }
  function lose(s,status){
    if(!active(s))return false;
    meterFinish(s,status);
    if(s.run.phase==='decision'){
      if(status==='Отступление')pauseQueue(s);
      return settleDecision(s,'banked');
    }
    if(s.run.phase==='surge'){pauseQueue(s);return settleDecision(s,'lost');}
    s.rifts.last=report(s.run,status);
    s.rifts.losses=Math.min(Number.MAX_SAFE_INTEGER,s.rifts.losses+1);
    if(!s.rifts.stones.length)s.rifts.refillPending=true;
    pauseQueue(s);s.run=null;s.fight=null;s.auto=false;
    s.hp=Math.max(1,s.hp);
    note(s,status+' в разломе');
    return true;
  }
  function gearReward(s,e,x,lv,lootFactor,rng,fate,sequence,luck=1){
    const loot={};
      const models=Object.keys(gear).filter(k=>!gear[k].dropOnly&&gear[k].lv<=lv&&gear[k].lv>=lv-18);
      const exclusiveGear=x.tier===7&&x.rarity>=4&&rng()<.023*lootFactor;
      if(exclusiveGear||models.length&&rng()<Math.min(.89,.25*lootFactor)){
        const legacy=exclusiveGear?'rift_watch_belt':lootPoolPick(models,rng());
        const model=fate&&!exclusiveGear?fate.id:legacy;
        const before=s.gold,id=grantGear(s,model,rng,true,{...e,lv,boss:false,kind:'rift',luck});
        loot.gear=model;loot.gearStatus=id?'kept':s.pendingLoot?'pending':s.gold>before?'sold':'full';loot.gearRarity=dropQuality.get(s)??0;
      }
      if(fate&&!loot.gear){const model=fate.id,before=s.gold,id=grantGear(s,model,()=>fateEntropy(s,'rift',lv,x.theme+':'+x.id+':'+x.seed,sequence,'affix'),true,{...e,lv,boss:false,kind:'rift',luck});loot.gear=model;loot.gearStatus=id?'kept':s.pendingLoot?'pending':s.gold>before?'sold':'full';loot.gearRarity=dropQuality.get(s)??0;if(id)note(s,'Добыча: '+gearFor(model).name);}
    return loot;
  }
  function namedGearReward(s,e,x,plan,event,sequence,luck,rolledFate,universal){
    const roll=salt=>fateEntropy(s,'rift',plan.level,event,sequence,salt);
    let fate=rolledFate?.level<=plan.level?rolledFate:null;
    // Keep normal FATE drops intact. At the cap, add a separate 5% chance
    // for an eligible uncraftable base instead of increasing all drop tables.
    if(!universal&&!fate&&plan.late&&roll('named-fate-chance')<.05)
      fate=fatePick(FateCatalog,'rift',plan.level,'hero',roll('named-fate-model'));
    const candidates=Object.keys(gear).filter(k=>k!=='twig'&&!gear[k].dropOnly&&!gear[k].fate&&gear[k].lv<=plan.level);
    const top=Math.max(...candidates.map(k=>gear[k].lv));
    const model=fate?.id??lootPoolPick(candidates.filter(k=>gear[k].lv===top),roll('named-base'));
    if(!model)return {};
    const before=s.gold,id=grantGear(s,model,()=>roll('named-affix'),true,
      {...e,lv:plan.level,boss:false,kind:'rift',luck,rarityFloor:plan.rarity});
    return {gear:model,gearStatus:id?'kept':s.pendingLoot?'pending':s.gold>before?'sold':'full',gearRarity:dropQuality.get(s)??0};
  }
  function finish(s,e){
    const run=s.run,state=s.rifts,x=run.stone,modern=run.ruleset===version,lv=modern?recommended(x):legacyLevels[x.tier],rng=generator(mix(x.seed^0xa951));
    const base=k=>modern&&x.tier===0?({xp:25,gold:12,jp:10})[k]:interpolate(lv,bossAnchors,b=>b[k]);
    const practice=modern&&stake(s,x,x.tier,run.levelAtEntry).practice;
    const relevance=relevanceFor(s.lv,lv);
    const lootFactor=1+bonus(x)/100+run.risk*.08+run.boon*.05;
    const factor=1+Math.min(2.7,bonus(x)/100)*.32+run.risk*.06+run.boon*.05;
    const baseXp=base('xp')*1.50*factor*relevance,petXp=Math.floor(baseXp),gold=Math.floor(base('gold')*1.85*factor*relevance*Aura.factor(s.aura,'gold')),xp=Math.floor(baseXp*Aura.factor(s.aura,'xp')),
      jp=Math.floor(base('jp')*1.75*factor*relevance);
    const loot={gold,xp:0,jp,
      cubes:modern?0:1+Math.floor(x.rarity/2),armorCubes:practice?0:1+Math.floor(run.boon/2)};
    const lootLuck=Echo.lootBias(s,{...e,lv,boss:true}),event=x.theme+':'+x.id+':'+x.seed,sequence=state.wins+1;
    const named=run.namedRewards===namedRewardsVersion?namedRewardPlan(s,x,x.tier,run.levelAtEntry):null;
    const universal=run.fateLoot===1,lootLevel=universal&&named?named.level:lv;
    const fateSource=universal&&named?(x.tier===7?'apexNamedRift':x.tier===6?'lateNamedRift':'namedRift'):'rift';
    const fate=universal?(named||relevance>.5)&&!practice&&fateSelectUniversal(s,fateSource,lootLevel,event,sequence,run.levelAtEntry,lootLuck):
      fateSelect(s,'rift',lv,event,sequence,s.lv,lootLuck);
    const before=xpTotal(s),goldBefore=s.gold,auraHeroLv=s.lv;
    s.gold+=gold;s.jp+=jp;gain(s,xp);
    loot.xp=xpTotal(s)-before;
    s.cubes+=loot.cubes;s.armorCubes+=loot.armorCubes;
    petGain(s,s.activePet,Math.floor(petXp*.72));
    petGain(s,Echo.secondaryPet(s),Math.floor(petXp*.72));
    if(s.petFarm)petGain(s,s.petFarm,Math.floor(petXp*.28));
    if(rng()<.25*factor&&!practice){s.skillCubes++;loot.skillCubes=1;}
    if(x.tier>=3&&rng()<.12*factor&&!practice){s.powder++;loot.powder=1;}
    if(relevance>.5&&rng()<.14*lootFactor){
      const family={venom:'amber',curse:'manastone',barrier:'sapphire',fury:'ruby'}[themes[x.theme].phase];
      const id=stoneId(family,Math.min(3,Math.floor(x.tier/2)));
      s[id]++;loot[id]=1;
    }
    const copies=BossCollection.count(s,e.id);
    if(!practice&&(x.legend!=='relay'||Object.hasOwn(bossCards,e.id))&&(!modern||x.tier>0&&e.lv<=lv+12)&&copies<18&&rng()<.028*lootFactor){
      BossCollection.onVictory(s,e,()=>0);
      loot.boss=e.id;
    }
    const species=[...new Set(themes[x.theme].mobs.map(id=>enemies.find(a=>a.id===id)).filter(a=>!modern||a.lv<=lv+4).map(a=>a.pet).filter(Boolean))];
    if(species.length&&rng()<.16*factor&&!practice){loot.pet=pick(species,rng);s.cards[loot.pet]++;}
    if(named)Object.assign(loot,namedGearReward(s,e,x,named,event,sequence,lootLuck,fate,universal));
    if(relevance>.5&&!practice){
      if(!named)Object.assign(loot,gearReward(s,e,x,lv,lootFactor,rng,fate,state.wins+1,lootLuck));
      const beforeConversion=Echo.lastConverted(s);
      const exclusive=x.tier>=4&&x.rarity>=2&&rng()<.035*lootFactor;
      if(exclusive){
        const id=x.tier>=6?'riftHourglass':themes[x.theme].phase==='barrier'?'riftSeal':'riftHeart';
        if(Echo.grantRift(s,id,rng))loot.echo=id;
      }else if(x.tier>=1&&rng()<.085*lootFactor){
        const tier=Math.min(x.tier-1,4,x.rarity+1),slot=rng()<.35?'wing':'relic';
        const item=Echo.createItem(s,slot,tier,rng);
        if(Echo.put(s,item,'riftRun'))loot.echo=item.model;
      }
      const conversion=Echo.lastConverted(s);
      if(loot.echo&&conversion&&conversion!==beforeConversion)loot.echoStatus=conversion.status;
    }
    // Separate labeled draws, never advancing the original generator (Echo, stones,
    // auras, pets and the FATE roll retain their original per-finish odds).
    if(run.gearRolls===3&&!practice&&(named||relevance>.5)){
      const level=named?.level??lv,chance=Math.min(.89,.25*lootFactor);
      const pool=Object.keys(gear).filter(k=>k!=='twig'&&!gear[k].dropOnly&&!gear[k].fate&&gear[k].lv<=level&&gear[k].lv>=level-18);
      for(let i=0;i<2&&pool.length;i++){
        const draw=key=>fateEntropy(s,'rift',level,event,sequence,'extra-gear-'+i+'-'+key);
        if(draw('check')>=chance)continue;
        const model=lootPoolPick(pool,draw('model'));
        const item=grantBatchGear(s,model,()=>draw('affix'),{...e,lv:level,boss:false,kind:'rift',luck:lootLuck});
        if(!loot.gear)Object.assign(loot,{gear:model,gearStatus:item.status,gearRarity:item.rarity});
        else (loot.extraGear??=[]).push(item);
      }
    }
    const canReturnLate=modern&&run.returnVersion===1&&lateReturn(run.levelAtEntry,x.tier,practice);
    const next=!x.legend&&offer(s,'clear',lv,(relevance>.5||canReturnLate)&&rng()<.24+Math.min(.16,run.risk*.04),!modern,canReturnLate);
    if(modern&&run.returnVersion===1&&!x.legend&&!practice&&state.legendActs.length<legendNeeded&&!state.legendActs.includes(x.theme))state.legendActs.push(x.theme);
    const manualLegend=run.scenario===scenarioVersion?run.scenarioManual:run.legendState?.ready&&run.legendState.manual;
    if(x.legend&&manualLegend&&!state.auto&&!offlineRewardStates.has(s)&&
      run.levelAtEntry===levels.at(-1)&&x.tier>=6&&!practice&&state.legendMarks<legendMarkCap){
      state.legendMarks++;loot.legendMarks=1;
    }
    if(next)loot.stone=next.id;
    const first=(state.completed&(1<<x.tier))===0;
    if(!practice&&Aura.drop(s.aura,'rift',auraHeroLv,lv,false,fateEntropy(s,'rift',lv,x.theme+':'+x.id+':'+x.seed,state.wins+1,'aura-chest'))){loot.auraChest=1;note(s,'Добыча: '+Aura.chest.name);}
    const companion=!practice&&Companions.grant(s,fateSource,lootLevel,event,sequence,universal?run.levelAtEntry:auraHeroLv,lootLuck,universal);
    if(companion){loot.companion=companion.id;note(s,'Спутники · '+companion.name);}
    state.wins=Math.min(Number.MAX_SAFE_INTEGER,state.wins+1);
    state.highest=Math.max(state.highest,x.tier);
    state.completed|=1<<x.tier;
    state.best[x.tier]=Math.min(state.best[x.tier]??Infinity,run.elapsed);
    state.clears[x.theme]=Math.min(Number.MAX_SAFE_INTEGER,(state.clears[x.theme]||0)+1);
    if(first){
      s.ancient+=x.tier>=3?2:1;loot.ancient=x.tier>=3?2:1;
      if(x.tier<7&&limit(s,false)<capacity&&state.seq<Number.MAX_SAFE_INTEGER){
        const tier=x.tier+1;
        const stage={id:state.seq++,seed:mix(x.seed^0x8913),rarity:Math.min(2,x.rarity+1),tier,
          theme:pick(Object.values(themes).filter(t=>t.tier===tier),rng).id,stored:false};
        state.stones.push(stage);loot.stage=stage.id;
      }
    }
    loot.gold=s.gold-goldBefore;s.rifts.last=report(run,'Победа',loot);
    if(modern){
      state.last.stoneId=x.id;
      run.phase='decision';
      // A queued/offline run banks at once.
      if(state.auto||practice||x.legend)settleDecision(s,'banked');
      return;
    }
    s.run=null;
    note(s,'Разлом закрыт: '+themes[x.theme].name);
  }
  function decision(s){
    if(!active(s)||s.run.phase!=='decision'||s.fight)return null;
    const x=s.run.stone,q=stake(s,x,x.tier,s.run.levelAtEntry);
    return q.practice?null:{...q,duration:surgeLimit,mechanic:mechanic(x)};
  }
  function resolveDecision(s,wager){
    if(!decision(s)||typeof wager!=='boolean')return false;
    if(!wager)return settleDecision(s,'banked');
    if(s.rifts.auto)return false;
    s.run.phase='surge';
    if(!combat(s,current(s))){s.run.phase='decision';return false;}
    return true;
  }
  function settleDecision(s,outcome){
    const run=s.run,state=s.rifts,x=run.stone;
    const safe=stake(s,x,x.tier,run.levelAtEntry).safeCubes,delta=outcome==='banked'?safe:outcome==='won'?safe*2:0;
    const credited=Math.min(delta,Math.max(0,Number.MAX_SAFE_INTEGER-s.cubes));
    s.cubes+=credited;
    state.last.wager=outcome;state.last.loot.cubes=credited;
    recordRiftStake(s,x.id,credited);
    s.run=null;s.fight=null;s.hp=Math.max(1,s.hp);
    note(s,'Разлом закрыт: '+themes[x.theme].name);
    return true;
  }
  function tick(s,dt){
    // Бюджет восстанавливается игровыми тиками, а не скачком системных часов.
    if(!offlineRewardStates.has(s))s.rifts.offlineLeft=Math.min(7200,s.rifts.offlineLeft+dt);
    if(!active(s)&&!follow(s))return;
    if(s.rifts.auto||offlineRewardStates.has(s)){
      if(s.run.legendState)s.run.legendState.manual=false;
      if(s.run.scenario===scenarioVersion)s.run.scenarioManual=false;
    }
    if(!s.fight&&s.rifts.auto)advance(s);
    if(s.fight)s.run.elapsed+=dt;
  }
  // The between-stone phase counts as an ongoing queued expedition, but
  // inspection must never consume the next stone until a tick is paid for.
  function nextQueued(s){
    if(!s.rifts.auto||s.rifts.queuePaused||s.rifts.last?.status!=='Победа')return null;
    const x=stone(s,s.rifts.queue[0]);
    return x&&!entryReason(s,x,queueTier(s,x))?x:null;
  }
  const offlineReady=s=>s.rifts.offline&&s.rifts.auto&&(active(s)?s.run.phase!=='surge':!!nextQueued(s));
  function follow(s){
    const next=nextQueued(s);
    return next?enter(s,next.id,queueTier(s,next)):false;
  }
  function offline(s,seconds){
    const state=s.rifts;
    if(!offlineReady(s))return 0;
    const budget=Math.floor(Math.min(seconds,state.offlineLeft));
    let used=0;
    offlineRewardStates.add(s);
    try{
      while(used<budget&&(active(s)||follow(s))){
        step(s,random(s,Math.random),.25);
        used+=.25;
      }
    }finally{
      offlineRewardStates.delete(s);
      state.offlineLeft-=used;
    }
    return used;
  }
  function validStone(x,seq,inRun=false){
    return x&&validInt(x.id,1,seq-1)&&validInt(x.seed,1,0xffffffff)&&validInt(x.tier,0,7)&&
      validInt(x.rarity,0,inRun?Math.min(5,x.tier+2):5)&&Object.hasOwn(themes,x.theme)&&typeof x.stored==='boolean'&&(x.training===undefined||x.training===true&&x.rarity===0)&&
      (x.legend===undefined||typeof x.legend==='string'&&Object.hasOwn(legendary,x.legend)&&!x.training&&x.rarity===0&&x.theme===legendary[x.legend].theme);
  }
  function restore(raw){
    if(raw===undefined)return blank();
    if(!raw||!validInt(raw.seq,1,Number.MAX_SAFE_INTEGER)||!validInt(raw.entropy,0,0xffffffff)||
      !validInt(raw.highest,-1,7)||!validInt(raw.wins,0,Number.MAX_SAFE_INTEGER)||!validInt(raw.losses,0,Number.MAX_SAFE_INTEGER)||
      typeof raw.auto!=='boolean'||typeof raw.offline!=='boolean'||!bounded(raw.offlineLeft,7200)||
      !Array.isArray(raw.stones)||raw.stones.length>capacity*2||!raw.stones.every(x=>validStone(x,raw.seq))||
      new Set(raw.stones.map(x=>x.id)).size!==raw.stones.length||raw.stones.filter(x=>x.stored).length>capacity||
      raw.stones.filter(x=>!x.stored).length>capacity||!Array.isArray(raw.queue)||raw.queue.length>3||
      new Set(raw.queue).size!==raw.queue.length||!raw.queue.every(id=>raw.stones.some(x=>x.id===id&&!x.stored&&!x.legend))||
      !raw.clears||Array.isArray(raw.clears)||typeof raw.clears!=='object'||!Object.entries(raw.clears).every(([k,n])=>Object.hasOwn(themes,k)&&validInt(n,1,Number.MAX_SAFE_INTEGER))||
      !raw.best||Array.isArray(raw.best)||typeof raw.best!=='object'||!Object.entries(raw.best).every(([k,n])=>/^[0-7]$/.test(k)&&bounded(n,Number.MAX_SAFE_INTEGER)))return null;
    if(raw.last!==null&&(!Object.hasOwn(themes,raw.last?.theme)||!validInt(raw.last.tier,0,7)||
      !['Победа','Поражение','Истекло время боя','Отступление'].includes(raw.last.status)||
      !bounded(raw.last.elapsed,Number.MAX_SAFE_INTEGER)||!validInt(raw.last.kills,0,12)||
      !raw.last.loot||typeof raw.last.loot!=='object'||Array.isArray(raw.last.loot)))return null;
    const extras=raw.last?.loot?.extraGear;
    if(extras!==undefined&&(!Array.isArray(extras)||extras.length>2||!raw.last.loot.gear||
      !extras.every(i=>i&&Object.hasOwn(gear,i.model)&&['kept','pending','sold','full'].includes(i.status)&&validInt(i.rarity,0,5))))return null;
    if(raw.stones.filter(x=>x.legend).length>1||raw.legendMarks!==undefined&&!validInt(raw.legendMarks,0,legendMarkCap)||
      raw.legendActs!==undefined&&(!Array.isArray(raw.legendActs)||raw.legendActs.length>legendNeeded||
        new Set(raw.legendActs).size!==raw.legendActs.length||!raw.legendActs.every(x=>typeof x==='string'&&Object.hasOwn(themes,x))))return null;
    if(raw.last?.legend!==undefined&&(!Object.hasOwn(legendary,raw.last.legend)||typeof raw.last.legendObjective!=='boolean'||
      raw.last.loot.legendMarks!==undefined&&(raw.last.loot.legendMarks!==1||!raw.last.legendObjective||raw.last.status!=='Победа')))return null;
    if(raw.completed!==undefined&&!validInt(raw.completed,0,255)||
      raw.starterClaimed!==undefined&&typeof raw.starterClaimed!=='boolean'||
      raw.queuePaused!==undefined&&typeof raw.queuePaused!=='boolean'||
      raw.refillPending!==undefined&&typeof raw.refillPending!=='boolean'||
      raw.queueTiers!==undefined&&(!raw.queueTiers||typeof raw.queueTiers!=='object'||Array.isArray(raw.queueTiers)||
        !Object.entries(raw.queueTiers).every(([id,tier])=>raw.queue.some(x=>String(x)===id)&&validInt(tier,0,7))))return null;
    if(raw.last?.stoneId!==undefined&&!validInt(raw.last.stoneId,1,raw.seq-1)||
      raw.last?.wager!==undefined&&!['banked','won','lost'].includes(raw.last.wager))return null;
    return {...raw,completed:raw.completed??((1<<(raw.highest+1))-1),starterClaimed:raw.starterClaimed??false,
      queuePaused:raw.queuePaused??false,refillPending:raw.refillPending??false,queueTiers:raw.queueTiers??{},legendMarks:raw.legendMarks??0,legendActs:raw.legendActs??[]};
  }
  function validLegendState(key,l){
    if(!l||!legendary[key].options.includes(l.choice)||typeof l.manual!=='boolean'||typeof l.ready!=='boolean'||
      !['','basic','skill'].includes(l.previous)||!bounded(l.beatAt,battleLimit))return false;
    const target=({armor:4,heavy:1,alternating:2,cadence:2,borrow:1,decline:0})[l.choice];
    return validInt(l.count,0,target)&&l.ready===(target>0&&l.count===target)&&
      (l.choice==='alternating'||l.previous==='')&&(['armor','cadence'].includes(l.choice)||l.beatAt===0);
  }
  function resume(s,run,f){
    if(run?.kind!=='rift')return true;
    if(run.ruleset!==undefined&&(run.ruleset!==version||!validInt(run.levelAtEntry,1,s.lv))||
      (run.phase!==undefined&&(run.ruleset!==version||!['decision','surge'].includes(run.phase)))||
      !validStone(run.stone,s.rifts.seq,true)||run.stone.stored||stone(s,run.stone.id)||
      !validInt(run.rng,0,0xffffffff)||!bounded(run.elapsed,Number.MAX_SAFE_INTEGER)||
      !validInt(run.boon,0,2)||!validInt(run.risk,0,2)||!validInt(run.kills,0,12)||
      !validInt(run.room,0,rooms(run).length-1))return false;
    s.run=run;
    const row=current(s);
    if(run.namedRewards!==undefined&&(run.namedRewards!==namedRewardsVersion||run.ruleset!==version||run.scenario!==scenarioVersion||!run.stone.legend))return false;
    if(run.guardianBalance!==undefined&&(run.guardianBalance!==guardianBalanceVersion||run.ruleset!==version||run.stone.legend))return false;
    if(run.gearRolls!==undefined&&(run.gearRolls!==3||run.fateLoot!==1))return false;
    if(run.fateLoot!==undefined&&(run.fateLoot!==1||run.ruleset!==version))return false;
    if(run.returnVersion!==undefined&&(run.returnVersion!==1||run.ruleset!==version))return false;
    if(run.scenario!==undefined){
      if(run.scenario!==scenarioVersion||!run.stone.legend||typeof run.scenarioManual!=='boolean'||run.legendState!==undefined||
        run.boon!==0||run.risk!==0||run.kills!==(run.stone.legend==='reverse'?Math.max(0,run.room-1):run.room))return false;
      if(run.glassStrike!==undefined&&(run.stone.legend!=='glass'||!validInt(run.glassStrike,0,2)||!f))return false;
    }else if(run.scenarioManual!==undefined||run.glassStrike!==undefined||['reverse','relay','sanctuary','glass','flood'].includes(run.stone.legend))return false;
    if(run.stone.legend&&(s.rifts.stones.some(x=>x.legend)||run.ruleset!==version||run.phase||
      (run.scenario===undefined&&(run.legendState===undefined?!!f&&row.kind==='boss':row.kind!=='boss'||!validLegendState(run.stone.legend,run.legendState))))||
      !run.stone.legend&&run.legendState!==undefined)return false;
    if(run.phase){
      const a=s.rifts.last;
      if(stake(s,run.stone,run.stone.tier,run.levelAtEntry).practice||row.kind!=='boss'||!a||a.status!=='Победа'||a.stoneId!==run.stone.id||a.tier!==run.stone.tier||
        a.theme!==run.stone.theme||a.wager!==undefined||a.loot.cubes!==0||!(s.rifts.completed&(1<<a.tier))||
        ((run.phase==='decision')!==(f===null)))return false;
    }
    if(f===null)return true;
    const q=fightRules(run,row);
    if(!f||!FateCombat.valid(f)||f.id!==row.enemy||row.kind==='cache'||f.hp<=0||!bounded(f.hp,q.maxHp)||f.maxHp!==q.maxHp||
      f.tame!==false||f.mirror!==false||f.elite!==q.elite||!bounded(f.elapsed,q.surge?surgeLimit:run.scenario===scenarioVersion&&run.stone.legend==='borrowed'?Number.MAX_SAFE_INTEGER:battleLimit)||!f.cd||!f.effects||
      !Object.keys(skills).every(k=>bounded(f.cd[k],600))||!Object.values(f.effects).every(n=>bounded(n,600))||
      !['weak','stun','bleed','ward','bond'].every(k=>Object.hasOwn(f.effects,k))||
      !['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','telegraph','potionCd'].every(k=>Number.isFinite(f[k])&&Math.abs(f[k])<=600)||
      !bounded(f.riftShield,q.maxHp)||!validInt(f.riftPhase,0,2)||!bounded(f.riftPulse,battleLimit+8)||
      !bounded(f.shield,maxHp(s)*10)||f.casting&&(!Object.hasOwn(skills,f.casting.key)||!bounded(f.casting.left,600)))return false;
    s.fight=f;
    return true;
  }
  return {unlock,capacity,surgeDuration:surgeLimit,levels,themes,mods,bonus,recommended,unlockedTier,modifiers,blank,active,stone,offer,move,sell,salePrice,
    quote,forge,rooms,current,typeName,phaseNames,profile,stake,lootPreview,legendary,legendProgress,claimLegend,scenarioStatus,legendChoice,chooseLegend,legendStatus,legendDamage,legendAutoAction,scenarioSwing,scenarioTempo,legendHeavyFactor,legendHeavyResolved,claimStarter,entryReason,enter,toggleQueue,pauseQueue,resumeQueue,decision,resolveDecision,begin,choose,advance,rules,random,heal,hit,pressure,
    shieldDamage,elementalRaw,automation,gearReward,victory,lose,tick,follow,offlineReady,offline,restore,resume};
})();
export { Rifts };
