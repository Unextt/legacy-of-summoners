import { Aura } from '../items/aura.mjs';
import { Companions } from '../pets/equipment.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { fateSelect, fateEntropy } from '../data/fate-candidate.mjs';
import { enemies, stoneId, gear, gearFor } from '../data/catalog.mjs';
import { grantGear, dropQuality, lootPoolPick } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { petGain } from '../pets/companions.mjs';
import { bossCards, enemyRules } from '../data/regions.mjs';
import { BossCollection } from '../loot/boss.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { legendAutoEligible, legendAutoOrder, combatAutoActive, xpTotal } from '../offline/farm.mjs';
import { Echo } from '../items/echo.mjs';
import { note, gain } from '../core/profile.mjs';
import { beginFight, damageHero, potion, cast, offlineRewardStates, step } from '../combat/battle.mjs';
import { meterFinish } from '../combat/meter.mjs';
// rules

// Разломы используют штатный бой, но собственные маршруты и таблицу наград.
const Rifts = (() => {
  const unlock = 18, capacity = 60, battleLimit = 420;
  const levels = [18, 30, 50, 80, 110, 135, 150, 150];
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
  const phaseNames = {venom:'Заражение',curse:'Проклятие',barrier:'Барьер',fury:'Ярость'};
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
  const blank = ()=>({seq:1,entropy:0,stones:[],queue:[],wins:0,losses:0,highest:-1,clears:{},best:{},last:null,auto:false,offline:false,offlineLeft:7200});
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
  const unlockedTier = s=>Math.min(levels.findLastIndex(l=>s.lv>=l),s.rifts.highest+1);
  const limit = (s,stored)=>s.rifts.stones.filter(x=>x.stored===stored).length;
  function offer(s,source,lv,forced=false){
    if(s.lv<unlock||s.lv-lv>12||lv<unlock-3||limit(s,false)>=capacity||s.rifts.seq>=Number.MAX_SAFE_INTEGER)return null;
    const seed=nextSeed(s),rng=generator(seed);
    if(!forced&&rng()>=sources[source])return null;
    const best=Math.max(0,unlockedTier(s)),band=levels.findLastIndex(l=>Math.min(lv+8,s.lv+4)>=l);
    const tier=Math.min(7,Math.max(0,Math.min(band,best+(rng()<.18?1:0))));
    const roll=rng()**(source==='hunt'?1:.86);
    const rarity=[.55,.80,.935,.985,.998,1].findIndex(p=>roll<p);
    const x={id:s.rifts.seq++,seed,rarity:Math.min(rarity,tier+2),tier,
      theme:pick(Object.values(themes).filter(t=>t.tier<=tier),rng).id,stored:false};
    s.rifts.stones.push(x);
    note(s,'Добыча: камень разлома «'+themes[x.theme].name+'»');
    return x;
  }
  function move(s,id,stored){
    const x=stone(s,id);
    if(s.run||s.fight||!x||x.stored===stored||limit(s,stored)>=capacity)return false;
    x.stored=stored;
    if(stored)s.rifts.queue=s.rifts.queue.filter(k=>k!==id);
    return true;
  }
  const salePrice = x=>25+12*x.tier+20*x.rarity;
  function sell(s,id){
    const x=stone(s,id);
    if(s.run||s.fight||!x||x.stored||!Number.isSafeInteger(s.gold+salePrice(x)))return false;
    s.gold+=salePrice(x);
    s.rifts.stones=s.rifts.stones.filter(y=>y!==x);
    s.rifts.queue=s.rifts.queue.filter(k=>k!==id);
    return true;
  }
  function quote(s,id,mode){
    const x=stone(s,id);
    if(!x||x.stored||s.run||s.fight)return null;
    const upper=unlockedTier(s),theme=themes[x.theme];
    if(!['reroll','rarity','up','down'].includes(mode)||mode==='rarity'&&(x.rarity>=5||x.rarity>=x.tier+2)||
      mode==='up'&&(x.tier>=upper||x.tier===7)||mode==='down'&&(x.tier<=theme.tier||x.rarity>x.tier+1)||
      mode==='reroll'&&!x.rarity)return null;
    const rarity=x.rarity+(mode==='rarity'?1:0),tier=x.tier+(mode==='up'?1:mode==='down'?-1:0);
    const seed=mix(x.seed^mix(x.id+rarity*163+tier*733+0x196a));
    const material=mode==='rarity'?'armorCubes':'cubes',count=mode==='down'?1:1+rarity;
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
  function route(x){
    const theme=themes[x.theme],rng=generator(mix(x.seed^0xf5a1));
    const aff=Object.fromEntries(modifiers(x).map(m=>[m.group,m.value]));
    const mob=()=>pick(theme.mobs,rng);
    const rows=[{kind:'normal',enemy:mob()},{kind:theme.event,enemy:mob()}];
    const regular=1+Math.floor(x.tier/2)+(aff.adds||0)+(x.tier>=6&&x.rarity>=4?1:0);
    for(let i=0;i<regular;i++)rows.push({kind:i%2===0?'elite':'normal',enemy:mob()});
    if(x.tier>=2)rows.splice(3,0,{kind:pick(['cache','altar','trial'],rng),enemy:mob()});
    rows.push({kind:'boss',enemy:pick(theme.bosses,rng)});
    return rows;
  }
  const routeCache=new WeakMap();
  function rooms(run){
    if(!routeCache.has(run))routeCache.set(run,route(run.stone));
    return routeCache.get(run);
  }
  const current = s=>active(s)?rooms(s.run)[s.run.room]:null;
  const queued = s=>s.rifts.queue.map(id=>stone(s,id)).filter(x=>x&&!entryReason(s,x));
  function entryReason(s,x){
    if(!x||x.stored)return 'Камень должен лежать в сумке';
    if(s.lv<unlock)return 'Разломы открываются на '+unlock+' уровне';
    if(s.run||s.fight)return 'Сначала завершите текущую вылазку';
    if(s.pendingLoot||s.echo.reserve)return 'Сначала заберите добычу из резерва';
    if(s.hp<=1)return 'Восстановите здоровье в лагере';
    if(x.tier>unlockedTier(s))return 'Нужен уровень '+recommended(x)+' и предыдущая ступень освоения';
    return '';
  }
  function enter(s,id){
    const x=stone(s,id);
    if(entryReason(s,x))return false;
    s.rifts.stones=s.rifts.stones.filter(y=>y!==x);
    s.rifts.queue=s.rifts.queue.filter(k=>k!==id);
    s.rifts.last=null;s.auto=false;
    s.run={kind:'rift',stone:{...x},room:0,rng:mix(x.seed^0xf170),boon:0,risk:0,elapsed:0,kills:0};
    note(s,'Открыт разлом «'+themes[x.theme].name+'»');
    return true;
  }
  function toggleQueue(s,id){
    const x=stone(s,id),q=s.rifts.queue;
    if(!x||x.stored||s.fight||s.run)return false;
    if(q.includes(id)){s.rifts.queue=q.filter(k=>k!==id);return true;}
    if(q.length>=3||entryReason(s,x))return false;
    q.push(id);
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
    const x=run.stone,lv=recommended(x),aff=Object.fromEntries(modifiers(x).map(m=>[m.group,m.value]));
    const boss=row.kind==='boss',elite=['elite','trial','altar'].includes(row.kind);
    const challenge=['trial','altar'].includes(row.kind);
    const target=enemies.find(e=>e.id===row.enemy);
    const phase=themes[x.theme].phase;
    const rules=enemyRules[row.enemy];
    const profile=boss?bossAnchors:normalAnchors;
    const health=interpolate(lv,profile,e=>e.riftHp??e.hp)*(boss?.68:elite?1.55:1.02);
    const attack=interpolate(lv,profile,e=>e.atk)*(boss?.72:elite?1.12:.9);
    const difficulty=1+(x.tier===7?.22:0)+x.rarity*.04;
    const endgame=x.tier>=6?Math.max(0,x.rarity-2):0;
    const healthScale=difficulty+endgame*(boss?.14:elite?.07:.04);
    const attackScale=difficulty+endgame*(boss?.26:elite?.14:.07);
    const extra=elite?(aff.elite||0)+(challenge?(aff.event||0):0):0;
    return {lv,phase,boss,elite,aff,maxHp:Math.round(health*healthScale*(1+((aff.hp||0)+extra)/100)),
      atk:attack*attackScale*(1+extra/100),
      interval:Math.max(.85,rules[0]/(1+(aff.haste||0)/100)),
      armor:interpolate(lv,profile,e=>enemyRules[e.id][1])*(1+(aff.armor||0)/100),
      resist:interpolate(lv,profile,e=>enemyRules[e.id][2])*(1+(aff.resist||0)/100),
      magic:['curse','venom'].includes(phase)&&(/witch|mage|wraith|seer|shade/i.test(target.id)||boss)};
  }
  const rulesCache=new WeakMap();
  function rules(s){
    const f=s.fight;
    if(!active(s)||!f)return null;
    if(!rulesCache.has(f))rulesCache.set(f,fightRules(s.run,current(s)));
    return rulesCache.get(f);
  }
  function begin(s){
    const row=current(s);
    if(!row||s.fight||row.kind==='cache'||row.kind==='altar'||row.kind==='trial')return false;
    return combat(s,row);
  }
  function combat(s,row){
    if(!beginFight(s,row.enemy))return false;
    const f=s.fight, q=rules(s);
    Object.assign(f,{hp:q.maxHp,maxHp:q.maxHp,elite:q.elite,enemyNext:q.interval,riftPhase:0,riftShield:0,riftPulse:8});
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
    const fury=q.boss&&q.phase==='fury'&&f.riftPhase?14+f.riftPhase*4:0;
    const boss=q.boss&&f.riftPhase?Math.round((q.aff.boss||0)*.5):0;
    const crit=ordinary&&q.aff.crit&&rng()<(q.aff.crit/100)?1.45:1;
    return raw*(1+((magic?q.aff.magic:q.aff.physical)||0)/100+(fury+boss)/100)*crit;
  }
  function pressure(s,dt,rng){
    const q=rules(s),f=s.fight;
    if(f.elapsed>=battleLimit){lose(s,'Истекло время боя');return true;}
    if(q.boss){
      const phase=f.hp/f.maxHp<=.32?2:f.hp/f.maxHp<=.68?1:0;
      if(phase>f.riftPhase){
        f.riftPhase=phase;
        if(q.phase==='barrier')f.riftShield=f.maxHp*(.09+(q.aff.boss||0)/800);
        if(q.phase==='curse')f.riftPulse=Math.min(f.riftPulse,f.elapsed+2);
        f.bossNext=Math.min(f.bossNext,f.riftPhase===2?3:5);
        note(s,phaseNames[q.phase]+': фаза '+(phase+1));
      }
    }
    if(f.elapsed<f.riftPulse)return false;
    f.riftPulse+=8;
    if(q.aff.poison||q.boss&&f.riftPhase&&['curse','venom'].includes(q.phase)){
      const power=(q.aff.poison||0)+(q.boss&&f.riftPhase?22+8*f.riftPhase+(q.aff.boss||0)/3:0);
      const dmg=damageHero(s,hit(s,q.atk*power/100,true,rng,false),true,false,'corruption');
      note(s,'Порча разлома: '+dmg+' урона');
      if(q.boss&&q.phase==='curse')s.mp=Math.max(0,s.mp-maxMp(s)*.05);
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
  function victory(s){
    const run=s.run,row=current(s),e=enemies.find(x=>x.id===row.enemy);
    s.fight=null;run.kills++;s.kills++;
    if(row.kind==='boss'){finish(s,e);return;}
    s.hp=Math.min(maxHp(s),s.hp+Math.ceil(maxHp(s)*.20));
    s.mp=Math.min(maxMp(s),s.mp+Math.ceil(maxMp(s)*.24));
    run.room++;
  }
  function report(run,status,loot={}){
    return {theme:run.stone.theme,tier:run.stone.tier,status,elapsed:run.elapsed,kills:run.kills,loot};
  }
  function lose(s,status){
    if(!active(s))return false;
    meterFinish(s,status);
    s.rifts.last=report(s.run,status);
    s.rifts.losses=Math.min(Number.MAX_SAFE_INTEGER,s.rifts.losses+1);
    s.rifts.queue=[];s.run=null;s.fight=null;s.auto=false;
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
  function finish(s,e){
    const run=s.run,state=s.rifts,x=run.stone,lv=recommended(x),rng=generator(mix(x.seed^0xa951));
    const base=k=>interpolate(lv,bossAnchors,b=>b[k]);
    const relevance=Math.max(.15,1-Math.max(0,s.lv-lv-5)*.07);
    const lootFactor=1+bonus(x)/100+run.risk*.08+run.boon*.05;
    const factor=1+Math.min(2.7,bonus(x)/100)*.32+run.risk*.06+run.boon*.05;
    const baseXp=base('xp')*1.50*factor*relevance,petXp=Math.floor(baseXp),gold=Math.floor(base('gold')*1.85*factor*relevance*Aura.factor(s.aura,'gold')),xp=Math.floor(baseXp*Aura.factor(s.aura,'xp')),
      jp=Math.floor(base('jp')*1.75*factor*relevance);
    const loot={gold,xp:0,jp,
      cubes:1+Math.floor(x.rarity/2),armorCubes:1+Math.floor(run.boon/2)};
    const lootLuck=Echo.lootBias(s,{...e,lv,boss:true}),fate=fateSelect(s,'rift',lv,x.theme+':'+x.id+':'+x.seed,state.wins+1,s.lv,lootLuck),before=xpTotal(s),goldBefore=s.gold,auraHeroLv=s.lv;
    s.gold+=gold;s.jp+=jp;gain(s,xp);
    loot.xp=xpTotal(s)-before;
    s.cubes+=loot.cubes;s.armorCubes+=loot.armorCubes;
    petGain(s,s.activePet,Math.floor(petXp*.72));
    petGain(s,Echo.secondaryPet(s),Math.floor(petXp*.72));
    if(s.petFarm)petGain(s,s.petFarm,Math.floor(petXp*.28));
    if(rng()<.25*factor){s.skillCubes++;loot.skillCubes=1;}
    if(x.tier>=3&&rng()<.12*factor){s.powder++;loot.powder=1;}
    if(relevance>.5&&rng()<.14*lootFactor){
      const family={venom:'amber',curse:'manastone',barrier:'sapphire',fury:'ruby'}[themes[x.theme].phase];
      const id=stoneId(family,Math.min(3,Math.floor(x.tier/2)));
      s[id]++;loot[id]=1;
    }
    const copies=BossCollection.count(s,e.id);
    if(copies<18&&rng()<.028*lootFactor){
      BossCollection.onVictory(s,e,()=>0);
      loot.boss=e.id;
    }
    const species=[...new Set(themes[x.theme].mobs.map(id=>enemies.find(a=>a.id===id).pet).filter(Boolean))];
    if(species.length&&rng()<.16*factor){loot.pet=pick(species,rng);s.cards[loot.pet]++;}
    if(relevance>.5){
      Object.assign(loot,gearReward(s,e,x,lv,lootFactor,rng,fate,state.wins+1,lootLuck));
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
    const next=offer(s,'clear',lv,relevance>.5&&rng()<.24+Math.min(.16,run.risk*.04));
    if(next)loot.stone=next.id;
    const first=x.tier>state.highest;
    if(Aura.drop(s.aura,'rift',auraHeroLv,lv,false,fateEntropy(s,'rift',lv,x.theme+':'+x.id+':'+x.seed,state.wins+1,'aura-chest'))){loot.auraChest=1;note(s,'Добыча: '+Aura.chest.name);}
    const companion=Companions.grant(s,'rift',lv,x.theme+':'+x.id+':'+x.seed,state.wins+1,auraHeroLv,lootLuck);
    if(companion){loot.companion=companion.id;note(s,'Спутники · '+companion.name);}
    state.wins=Math.min(Number.MAX_SAFE_INTEGER,state.wins+1);
    state.highest=Math.max(state.highest,x.tier);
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
    s.run=null;
    note(s,'Разлом закрыт: '+themes[x.theme].name);
  }
  function tick(s,dt){
    // Бюджет восстанавливается игровыми тиками, а не скачком системных часов.
    if(!offlineRewardStates.has(s))s.rifts.offlineLeft=Math.min(7200,s.rifts.offlineLeft+dt);
    if(!active(s)&&!follow(s))return;
    if(!s.fight&&s.rifts.auto)advance(s);
    if(s.fight)s.run.elapsed+=dt;
  }
  // The between-stone phase counts as an ongoing queued expedition, but
  // inspection must never consume the next stone until a tick is paid for.
  const nextQueued=s=>s.rifts.auto&&s.rifts.last?.status==='Победа'?queued(s)[0]:null;
  const offlineReady=s=>s.rifts.offline&&s.rifts.auto&&(active(s)||!!nextQueued(s));
  function follow(s){
    const next=nextQueued(s);
    return next?enter(s,next.id):false;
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
  function validStone(x,seq){
    return x&&validInt(x.id,1,seq-1)&&validInt(x.seed,1,0xffffffff)&&validInt(x.tier,0,7)&&
      validInt(x.rarity,0,Math.min(5,x.tier+2))&&Object.hasOwn(themes,x.theme)&&themes[x.theme].tier<=x.tier&&typeof x.stored==='boolean';
  }
  function restore(raw){
    if(raw===undefined)return blank();
    if(!raw||!validInt(raw.seq,1,Number.MAX_SAFE_INTEGER)||!validInt(raw.entropy,0,0xffffffff)||
      !validInt(raw.highest,-1,7)||!validInt(raw.wins,0,Number.MAX_SAFE_INTEGER)||!validInt(raw.losses,0,Number.MAX_SAFE_INTEGER)||
      typeof raw.auto!=='boolean'||typeof raw.offline!=='boolean'||!bounded(raw.offlineLeft,7200)||
      !Array.isArray(raw.stones)||raw.stones.length>capacity*2||!raw.stones.every(x=>validStone(x,raw.seq))||
      new Set(raw.stones.map(x=>x.id)).size!==raw.stones.length||raw.stones.filter(x=>x.stored).length>capacity||
      raw.stones.filter(x=>!x.stored).length>capacity||!Array.isArray(raw.queue)||raw.queue.length>3||
      new Set(raw.queue).size!==raw.queue.length||!raw.queue.every(id=>raw.stones.some(x=>x.id===id&&!x.stored))||
      !raw.clears||Array.isArray(raw.clears)||typeof raw.clears!=='object'||!Object.entries(raw.clears).every(([k,n])=>Object.hasOwn(themes,k)&&validInt(n,1,Number.MAX_SAFE_INTEGER))||
      !raw.best||Array.isArray(raw.best)||typeof raw.best!=='object'||!Object.entries(raw.best).every(([k,n])=>/^[0-7]$/.test(k)&&bounded(n,Number.MAX_SAFE_INTEGER)))return null;
    if(raw.last!==null&&(!Object.hasOwn(themes,raw.last?.theme)||!validInt(raw.last.tier,0,7)||
      !['Победа','Поражение','Истекло время боя','Отступление'].includes(raw.last.status)||
      !bounded(raw.last.elapsed,Number.MAX_SAFE_INTEGER)||!validInt(raw.last.kills,0,12)||
      !raw.last.loot||typeof raw.last.loot!=='object'||Array.isArray(raw.last.loot)))return null;
    return raw;
  }
  function resume(s,run,f){
    if(run?.kind!=='rift')return true;
    if(!validStone(run.stone,s.rifts.seq)||run.stone.stored||stone(s,run.stone.id)||
      run.stone.tier>unlockedTier(s)||!validInt(run.rng,0,0xffffffff)||!bounded(run.elapsed,Number.MAX_SAFE_INTEGER)||
      !validInt(run.boon,0,2)||!validInt(run.risk,0,2)||!validInt(run.kills,0,12)||
      !validInt(run.room,0,rooms(run).length-1))return false;
    s.run=run;
    const row=current(s);
    if(f===null)return true;
    const q=fightRules(run,row);
    if(!f||!FateCombat.valid(f)||f.id!==row.enemy||row.kind==='cache'||f.hp<=0||!bounded(f.hp,q.maxHp)||f.maxHp!==q.maxHp||
      f.tame!==false||f.mirror!==false||f.elite!==q.elite||!bounded(f.elapsed,battleLimit)||!f.cd||!f.effects||
      !Object.keys(skills).every(k=>bounded(f.cd[k],600))||!Object.values(f.effects).every(n=>bounded(n,600))||
      !['weak','stun','bleed','ward','bond'].every(k=>Object.hasOwn(f.effects,k))||
      !['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','telegraph','potionCd'].every(k=>Number.isFinite(f[k])&&Math.abs(f[k])<=600)||
      !bounded(f.riftShield,q.maxHp)||!validInt(f.riftPhase,0,2)||!bounded(f.riftPulse,battleLimit+8)||
      !bounded(f.shield,maxHp(s)*10)||f.casting&&(!Object.hasOwn(skills,f.casting.key)||!bounded(f.casting.left,600)))return false;
    s.fight=f;
    return true;
  }
  return {unlock,capacity,levels,themes,mods,bonus,recommended,unlockedTier,modifiers,blank,active,stone,offer,move,sell,salePrice,
    quote,forge,rooms,current,typeName,phaseNames,entryReason,enter,toggleQueue,begin,choose,advance,rules,random,heal,hit,pressure,
    shieldDamage,elementalRaw,automation,gearReward,victory,lose,tick,follow,offlineReady,offline,restore,resume};
})();
export { Rifts };
