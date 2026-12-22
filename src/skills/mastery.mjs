// rules
const PM=(function makeMastery(){
 const paths={mage:[["reservoir","Резерв маны","mp",1],["focus","Концентрация","castSpeed",1]],warrior:[["constitution","Закалка","hp",1],["precision","Владение оружием","accuracy",1]],summoner:[["bond","Связь с питомцем","pet",1],["vitality","Стойкость призывателя","hp",1]]};
 const specs={chaos:["Сила хаоса","atk",1],oracle:["Источник маны","mp",1],pyro:["Пламенный ритм","castSpeed",1],frostseer:["Ледяное спокойствие","castSpeed",1],bloodsage:["Крепость крови","hp",1],guardian:["Несокрушимость","hp",1],ravager:["Боевой ритм","attackSpeed",1],assassin:["Точный клинок","accuracy",1],templar:["Священная броня","hp",1],ranger:["Безошибочный выстрел","accuracy",1],beast:["Звериная мощь","pet",1],spirit:["Живая душа","hp",1],dragonmaster:["Драконья связь","pet",1],wardenpet:["Защита стаи","hp",1],soulbinder:["Резерв душ","mp",1]};
 const catalog={};for(const [path,list] of Object.entries(paths))list.forEach(([id,name,stat,per],i)=>{catalog["path_"+path+"_"+id]={path,name,stat,per,lv:10,job:3,cost:[120,240,480]};});
 for(const [spec,[name,stat,per]] of Object.entries(specs))catalog["spec_"+spec]={spec,name,stat,per,lv:65,job:10,cost:[200,400,800]};
 // LEGEND.1: separate rank track, no change to legacy three-rank passives.
 for(const [spec,[name,stat]] of Object.entries(specs))catalog['legend_'+spec]={spec,name:'Мастерство специализации',stat,per:.1,lv:50,job:50,legend:true,cost:Array.from({length:100},(_,i)=>550+i*10)};
 // Profession passives retain their original first three ranks. Later ranks
 // alternate a visible stat gain and a conditional change to a real skill.
 for(const d of Object.values(catalog))if(!d.legend)d.cost=d.cost.concat(d.path?[260,320,380,460,540,640,760]:[500,580,680,790,910,1040,1180]);
 const stepLevels=[0,0,0,4,9,14,19,24,29,34];
 const statRanks=[0,1,2,3,4,4,5,5,6,6,7];
 const value=(d,n)=>d.per*(d.legend?n:statRanks[n]||0);
 const limit=(s,d)=>d.legend?Math.max(0,Math.min(100,s.lv-50)):Math.max(3,stepLevels.filter(v=>s.lv>=d.lv+v).length);
 const belongs=(s,d)=>!!d&&s.lv>=d.lv&&(!d.path||s.path===d.path)&&(!d.spec||s.spec===d.spec);
 const clean=(s,raw)=>{const a={};if(!raw||typeof raw!=="object"||Array.isArray(raw))return a;for(const [k,d] of Object.entries(catalog))if(Object.hasOwn(raw,k)&&belongs(s,d)&&Number.isInteger(raw[k])&&raw[k]>=1&&raw[k]<=limit(s,d))a[k]=raw[k];return a;};
 const effects=s=>{const out={hp:0,mp:0,atk:0,pet:0,accuracy:0,evasion:0,attackSpeed:0,castSpeed:0};for(const [k,n] of Object.entries(clean(s,s.professionMastery)))out[catalog[k].stat]+=value(catalog[k],n);for(const k of ['hp','mp','atk','pet'])out[k]+=Talent.effect(s,k);return out;};
 const quote=(s,k)=>{if(!Object.hasOwn(catalog,k))return null;const d=catalog[k],rank=clean(s,s.professionMastery)[k]||0,cost=d.cost[rank]??null,job=Math.min(d.job,s.legacyProgress?10:50),eligible=belongs(s,d)&&(!!d.path&&!!s.spec||s.jlv>=job);const cap=limit(s,d);return {rank,cost,eligible,cap,nextLevel:d.legend?null:rank<10?d.lv+stepLevels[rank]:null,can:eligible&&rank<cap&&cost!==null&&!s.fight&&!s.run&&Number.isSafeInteger(s.jp)&&s.jp>=cost};};
 const train=(s,k,milestone=false)=>{const q=milestone?bulkQuote(s,k):quote(s,k);if(!q?.can)return false;const a=clean(s,s.professionMastery);a[k]=q.target??q.rank+1;s.jp-=q.cost;s.professionMastery=a;return true;};
 // Keep every existing rank and its JP cost. The UI buys a complete ten-rank milestone at once.
 const bulkQuote=(s,k)=>{const d=catalog[k];if(!Object.hasOwn(catalog,k)||!d.legend)return null;const q=quote(s,k),target=Math.min(100,(Math.floor(q.rank/10)+1)*10),cost=q.rank===100?null:d.cost.slice(q.rank,target).reduce((a,b)=>a+b,0);return {...q,target,cost,can:q.eligible&&q.cap>=target&&cost!==null&&!s.fight&&!s.run&&!s.offlineTarget&&Number.isSafeInteger(s.jp)&&s.jp>=cost};};
 const signatures={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward'};
 const mechanics={
  path_mage_reservoir:{skill:'arcane',kind:'mana',at:n=>2*n},
  path_mage_focus:{skill:'ward',kind:'arcaneCd',at:n=>n},
  path_warrior_constitution:{skill:'cleave',kind:'heavyWard',at:n=>4*n},
  path_warrior_precision:{skill:'cleave',kind:'heroNext',at:n=>.5*n},
  path_summoner_bond:{skill:'bond',kind:'petNext',at:n=>.5*n},
  path_summoner_vitality:{skill:'bond',kind:'lowWard',at:n=>4*n},
 };
 const specLessons={
  chaos:['weak','cooldown','curse',1,2,3],oracle:['wound','mana','',4,7,10],
  pyro:['burn','cooldown','bolt',.5,.75,1],frostseer:['slow','cooldown','stun',1,2,3],
  bloodsage:['wound','ward','',3,5,7],guardian:['heavy','cooldown','stun',1,2,3],
  ravager:['wound','heroNext','',.5,.75,1],assassin:['execute','heroNext','',.5,.75,1],
  templar:['guard','cooldown','ward',1,2,3],ranger:['bleed','heroNext','',.5,.75,1],
  beast:['bond','petNext','',.5,.75,1],spirit:['wound','cooldown','drain',1,2,3],
  dragonmaster:['bond','mana','',4,7,10],wardenpet:['wound','petNext','',.5,.75,1],
  soulbinder:['pair','cooldown','ward',1,2,3]
 };
 const legendTypes={mage:{kind:'mana',at:n=>3+n},warrior:{kind:'heroNext',at:n=>.4+.1*n},summoner:{kind:'petNext',at:n=>.4+.1*n}};
 const impact=(s,k,n)=>{const d=catalog[k];if(!Object.hasOwn(catalog,k)||!n)return null;
  if(d.legend){const band=Math.floor(n/10),rule=legendTypes[s.path];return band&&rule?{skill:signatures[d.spec]||'sig_'+d.spec,kind:rule.kind,value:Math.round(rule.at(band)*10)/10}:null;}
  const stage=(n>=5?1:0)+(n>=7?1:0)+(n>=9?1:0);
  if(d.spec){const x=specLessons[d.spec];return !stage||!x?null:{skill:signatures[d.spec]||'sig_'+d.spec,condition:x[0],kind:x[1],target:x[2],value:x[2+stage]};}
  const rule=mechanics[k];return rule?{skill:rule.skill,kind:rule.kind,value:rule.at(Math.min(3,n))+(stage*({mana:1,arcaneCd:.25,heavyWard:2,heroNext:.25,petNext:.25,lowWard:2}[rule.kind]||0))}:null;
 };
 const followUp=(s,k,maxHealth,maxMana,lessonReady=false)=>{const f=s.fight;if(!f||!s.professionMastery)return;
  for(const [key,n] of Object.entries(s.professionMastery)){const d=catalog[key];if(!Object.hasOwn(catalog,key)||!belongs(s,d)||!Number.isInteger(n)||n<1||n>limit(s,d))continue;
   const a=impact(s,key,n);if(!a||a.skill!==k||a.condition&&!lessonReady)continue;const v=a.value;
   switch(a.kind){
    case 'mana':s.mp=Math.min(maxMana(s),s.mp+v);break;
    case 'cooldown':if(f.cd[a.target]>0)f.cd[a.target]=Math.max(0,f.cd[a.target]-v);break;
    case 'ward':{const shield=Math.ceil(maxHealth(s)*v/100);if(shield>f.shield){f.shield=shield;f.effects.ward=Math.max(f.effects.ward||0,4);}break;}
    case 'arcaneCd':if(f.cd.arcane>0)f.cd.arcane=Math.max(0,f.cd.arcane-v);break;
    case 'heroNext':f.heroNext=Math.min(f.heroNext,Math.max(.25,f.heroNext-v));break;
    case 'petNext':if(s.pets[s.activePet])f.petNext=Math.min(f.petNext,Math.max(.25,f.petNext-v));break;
    case 'heavyWard':case 'lowWard':{if(a.kind==='heavyWard'&&!(f.telegraph>0))break;const H=maxHealth(s);if(a.kind==='lowWard'&&s.hp>=H*.5)break;const shield=Math.ceil(H*v/100);if(shield>f.shield){f.shield=shield;f.effects.ward=Math.max(f.effects.ward||0,4);}break;}
   }
  }
 };
 // Snapshot before the skill resolves: applying a status cannot create its own trigger.
 const lessonCondition=(s,k)=>{if(!s.spec)return null;const key='spec_'+s.spec,rank=s.professionMastery?.[key];if(!Number.isInteger(rank)||rank<5)return null;const a=impact(s,key,rank);return a?.skill===k?a.condition:null;};
 return {catalog,clean,effects,quote,train,bulkQuote,impact,followUp,value,lessonCondition};
})();
// LEGEND.4: three paths, 12 nodes of three ranks, 20 earned points.
const Talent=(()=>{
 const rows=[{"spec":"chaos","branches":["Разрушение","Устойчивость хаоса","Повеление бездной"],"names":["Сила распада","Глубина разлома","Грань гибели","Эхо коллапса","Крепость пустоты","Поглощение хаоса","Кожа бездны","Покров разлома","Запас хаоса","Экономия рун","Стабилизация","Владыка нестабильности"],"off":"atk","special":"finisher"},{"spec":"oracle","branches":["Возмездие","Покровительство","Предвидение"],"names":["Свет пророчества","Сила видения","Благословение","Вспышка знания","Жизненный источник","Чистый свет","Оберег судьбы","Небесный щит","Вечная мана","Мудрость оракула","Ясность мысли","Глас судьбы"],"off":"atk","special":"support"},{"spec":"pyro","branches":["Пламя","Жаростойкость","Горнило"],"names":["Искра","Сила пожара","Пепельная рана","Солнечная вспышка","Сердце печи","Тёплый пепел","Огнеупорность","Пламенный покров","Жар маны","Искусство пламени","Раздувание углей","Вечный огонь"],"off":"atk","special":"dot"},{"spec":"frostseer","branches":["Мороз","Ледяная защита","Зимняя воля"],"names":["Осколок льда","Ледяной удар","Холодный приговор","Разлом ледника","Сердце зимы","Ледяное восстановление","Морозная броня","Стена льда","Глубины холода","Чистый иней","Зимний ритм","Вечная мерзлота"],"off":"atk","special":"finisher"},{"spec":"bloodsage","branches":["Кровавая жатва","Живучесть","Алый ритуал"],"names":["Кровавая сила","Алый разряд","Долгая рана","Кровавый экстаз","Жизнь в крови","Вампирический дар","Плоть мудреца","Кровяная печать","Резерв крови","Цена ритуала","Пульс","Алый завет"],"off":"atk","special":"dot"},{"spec":"guardian","branches":["Контратака","Бастион","Дисциплина"],"names":["Сила щита","Боевой ответ","Кара поверженных","Неотвратимость","Стальная воля","Второй рубеж","Несокрушимая сталь","Крепость","Резерв защитника","Отточенный приём","Боевая выдержка","Ветеран"],"off":"atk","special":"finisher"},{"spec":"ravager","branches":["Разрушение","Выносливость","Ярость"],"names":["Мощь удара","Ломатель","Добивающий натиск","Взрыв ярости","Грубая сила","Жажда жизни","Закалка","Костяной заслон","Боевой запас","Экономный удар","Неукротимость","Безудержная ярость"],"off":"atk","special":"finisher"},{"spec":"assassin","branches":["Убийство","Тень","Метка смерти"],"names":["Острый клинок","Тайный удар","Ядовитая сталь","Смертный час","Тело тени","Теневая живучесть","Ускользание","Плащ ночи","Тайный резерв","Лёгкость клинка","Охота в тени","Безмолвная казнь"],"off":"atk","special":"dot"},{"spec":"templar","branches":["Правосудие","Священная броня","Воздаяние"],"names":["Меч света","Священный удар","Приговор","Свет суда","Обет стойкости","Благодать","Броня веры","Святой барьер","Источник веры","Чистый обряд","Верность обету","Высшее воздаяние"],"off":"atk","special":"finisher"},{"spec":"ranger","branches":["Охота","Выживание","След добычи"],"names":["Меткий выстрел","Сила стрелы","Глубокая рана","Звериный приговор","Жизнь следопыта","Лесное лечение","Походная закалка","Укрытие","Запас охотника","Лёгкое натяжение","Чтение следов","Неотступная охота"],"off":"atk","special":"dot"},{"spec":"beast","branches":["Клыки","Защита стаи","Инстинкт"],"names":["Мощь зверя","Зов охоты","Хищный бросок","Свирепость","Жизнь вожака","Звериная живучесть","Шкура вепря","Защита вожака","Дух стаи","Послушание","Ритм охоты","Первобытный инстинкт"],"off":"pet","special":"petStrike"},{"spec":"spirit","branches":["Сила духов","Хранение","Свет духа"],"names":["Сила призыва","Эхо духов","Милость духов","Сияние","Духовная жизнь","Тихое исцеление","Духовный оберег","Незримая стена","Душевный резерв","Спокойствие","Созвучие","Хранитель света"],"off":"pet","special":"support"},{"spec":"dragonmaster","branches":["Драконья мощь","Чешуя","Пламя дракона"],"names":["Коготь дракона","Древняя мощь","Дыхание пламени","Воля древних","Драконье сердце","Живучая чешуя","Панцирь","Крыло-защитник","Драконья мана","Узы дракона","Ритм крыльев","Наследие вирма"],"off":"pet","special":"dot"},{"spec":"wardenpet","branches":["Сила стаи","Оплот","Сплочённость"],"names":["Удар вожака","Сила единства","Общая помощь","Зов стаи","Жизнь вожака","Уход за стаей","Оплот стаи","Круг защиты","Резерв вожака","Согласие","Ритм стаи","Нерушимый круг"],"off":"pet","special":"support"},{"spec":"soulbinder","branches":["Слияние","Нерушимая связь","Резонанс"],"names":["Сила душ","Сплетение душ","Совместный удар","Триединая сила","Сердце связи","Обмен жизнью","Защита душ","Завеса связи","Резерв душ","Экономия резонанса","Согласование","Вечный резонанс"],"off":"pet","special":"petStrike"}];
 // Foundation talents spend old rank IDs, so existing allocations work without migration.
 const signatures={
  chaos:['«Разлом» при двух зарядах и выше наносит дополнительный урон (доля атаки)','Rift with at least two charges deals extra damage (share of attack)',[60,80,100],'%'],
  oracle:['«Обновление» при здоровье ниже 50% возвращает долю максимальной маны','Renewal below 50% health restores a share of maximum mana',[6,8,10],'%'],
  pyro:['«Метеор» по горящей цели продлевает горение на тик (до пяти), возвращает ману; каждый третий тик непрерывного горения усилен на 50%','Meteor on a burning target adds one tick (up to five) and restores mana; every third consecutive burn tick deals 50% extra',[2,4,6],' MP'],
  frostseer:['«Ледяная печать» по замедленной цели наносит дополнительный урон (доля атаки)','Ice Seal on a slowed target deals extra damage (share of attack)',[60,80,100],'%'],
  bloodsage:['«Кровавый вихрь» при здоровье ниже 65% даёт дополнительное лечение (доля макс. HP)','Blood Whirl below 65% health heals for an extra share of max HP',[5,7,9],'%'],
  guardian:['«Бастион» при двух зарядах и выше тратит их на усиление следующего физического попадания в течение 5 с','Bastion with at least two charges spends them to boost the next physical hit within 5s',[38,46,54],'%'],
  ravager:['«Ярость» при здоровье ниже 65% наносит дополнительный урон (доля атаки)','Frenzy below 65% health deals extra damage (share of attack)',[55,75,95],'%'],
  assassin:['«Точный разрез» при полной Метке смерти может её потратить даже до порога 40% HP; усиление такого попадания','Precision Slash can spend a full Death Mark above 40% enemy health; bonus damage on that hit',[35,45,55],'%'],
  templar:['«Световая крепость» с уже активным щитом даёт прибавку к новому щиту (доля макс. HP)','Light Fortress with an active shield adds a share of max HP to the new shield',[5,7,9],'%'],
  ranger:['«Залп» по кровоточащей цели добавляет сильный тик без сброса таймера (доля атаки)','Volley on a bleeding target adds a strong tick without resetting its timer (share of attack)',[50,65,80],'%'],
  beast:['«Дикий натиск» при активной связи ускоряет автоатаку боевого питомца и усиливает её (в течение 3 с)','Wild Charge under Bond hastens a combat pet’s next basic attack and boosts it (within 3s)',[30,40,50],'%'],
  spirit:['«Духовный оберег» при здоровье ниже 60% и призванном питомце доводит щит до доли макс. HP','Spirit Ward below 60% health with a summoned pet raises the shield to a share of max HP',[24,27,30],'%'],
  dragonmaster:['«Зов древних» под связью с боевым питомцем поджигает на 4 тика (урон тика — доля атаки героя)','Call of the Ancients under Bond with a combat pet ignites for 4 ticks (damage per tick as a share of hero attack)',[40,50,60],'%'],
  wardenpet:['«Общее дыхание» при HP ниже 70% и призванном питомце создаёт защиту стаи на 6 с (доля макс. HP)','Shared Breath below 70% health with a summoned pet gains Pack Ward for 6s (share of max HP)',[15,20,25],'%'],
  soulbinder:['«Печать единства» с двумя питомцами усиливает следующий удар боевого питомца (в течение 4 с)','Seal of Unity with two pets strengthens the next combat pet strike within 4s',[55,65,75],'%']
 };
 const foundation={
  guardCharge:['Заряд за поглощённый щитом обычный удар. Интервал','Gain a class charge when a shield absorbs a normal hit. Interval',[8,7,6],' s'],
  weave:['После особого навыка первый легендарный навык в течение 4 с сильнее; эффект расходуется','The first legendary skill within 4s of your signature is stronger; consumes the effect',[10,15,20],'%'],
  counterRider:['Первый особый навык в течение 5 с после прерывания тяжёлой атаки усиливает его изученный эффект','The first signature within 5s of interrupting a heavy attack strengthens its trained rider',[15,25,35],'%'],
  emberCounter:['Первый «Метеор» в течение 5 с после прерывания тяжёлой атаки поджигает сильнее, не увеличивая длительность','The first Meteor within 5s of interrupting a heavy attack applies a stronger burn, not a longer one',[20,30,40],'%'],
  shieldMend:['Обычный удар, поглощённый щитом, лечит на долю поглощения, но не больше 3% макс. HP; не чаще раза в 7 с','A normal hit absorbed by a shield heals for a share of the absorption, up to 3% max HP; once per 7s',[24,36,48],'%'],
  interruptGuard:['Прерывание тяжёлой атаки даёт заслон от одного обычного удара на 4 с (доля макс. HP); не чаще раза в 10 с','Interrupting a heavy attack grants a ward against one normal hit for 4s (share of max HP); once per 10s',[6,9,12],'%'],
  economyChain:['После атакующего навыка или зова профессии первый особый навык в течение 5 с при мане ниже 50% возвращает долю расхода; не чаще раза в 10 с','After a profession skill, the first signature within 5s refunds a share of its cost if mana was below 50%; once per 10s',[25,35,45],'%'],
  recoveryChain:['После особого навыка первый расовый навык поддержки в течение 5 с сокращает восстановление ресурса; не чаще раза в 8 с','After a signature, the first racial support skill within 5s shortens resource recovery; once per 8s',[.75,1.25,1.75],' s'],
  castTempo:['Навык сокращает ожидание зарядов, не чаще раза в 2 с. Сокращение','Casting a skill cuts charge recovery, at most once per 2s. Reduction',[.75,1.125,1.5],' s']
 };
 const capstones={
  chargedPower:['При двух классовых зарядах усиливает изученный эффект особого навыка','With at least two class charges, strengthens the trained signature rider',[20,35,50],'%'],
  ember:['Дополнительно усиливает каждый третий тик непрерывного горения','Further strengthens every third consecutive burn tick',[15,30,45],'%'],
  barrier:['Расовый щит или особый навык во время замаха блокирует часть ближайшего тяжёлого удара (от макс. HP); окно 4 с, отдых 12 с','Your racial ward or signature during a windup blocks part of the next heavy hit (share of max HP); 4s window, 12s cooldown',[8,12,16],'%'],
  proc:['Особый навык во время восстановления запоминает один заряд на потом. Интервал','Your signature banks a charge during resource recovery. Interval',[12,10,8],' s']
 };
 const capstoneCopy=(spec,kind)=>kind==='chargedPower'&&spec==='pyro'?capstones.ember:capstones[kind];
 const foundationCopy=(spec,key)=>key==='signature'||key==='meteorEmber'?signatures[spec]:foundation[key];
 const effectsInfo={meteorEmber:['Метеор по горящей цели продлевает горение на один тик (до пяти) и возвращает ману',2,' MP'],atk:['Атака',1,'%'],pet:['Атака питомца',1,'%'],skillPower:['Прямой урон новых навыков',2,'%'],dot:['Урон нового горения и кровотечения',3,'%'],support:['Лечение и щиты новых навыков',3,'%'],petStrike:['Прямой урон новых навыков питомца',3,'%'],finisher:['Прямой урон новых навыков при HP врага ≤ 40%',3,'%'],chargedPower:['Дополнительный бонус новых навыков при полных зарядах',3,'%'],hp:['Максимальное HP',1.5,'%'],heal:['Собственное лечение',2,'%'],guard:['Снижение обычного урона',1,'%'],barrier:['Щиты и защита стаи новых навыков',3,'%'],mp:['Максимальное MP',2,'%'],skillCost:['Снижение расхода MP новых навыков',2,'%'],recovery:['Сокращение восстановления классового ресурса',.5,' с'],proc:['Сила эффекта классового ресурса',5,'%']};
 const catalog={},bySpec={};
 for(const row of rows){const es=[row.spec==='pyro'?'meteorEmber':'signature','weave',row.spec==='pyro'?'emberCounter':'counterRider','chargedPower','guardCharge','shieldMend','interruptGuard','barrier','castTempo','economyChain','recoveryChain','proc'];bySpec[row.spec]=[];for(let i=0;i<12;i++){const branch=Math.floor(i/4),tier=i%4,id='tal_'+row.spec+'_'+(i+1),effect=es[i],copy=foundationCopy(row.spec,effect),[label,per,unit]=copy?[copy[0],null,copy[3]]:effectsInfo[effect];const d={copy,capstone:capstoneCopy(row.spec,effect),id,spec:row.spec,branch,tier,branchName:row.branches[branch],name:row.names[i],effect,label,per,unit,lv:[50,75,95,115][tier],cost:Array.from({length:3},(_,r)=>[900,1300,1800,2400][tier]+300*r),requires:tier?'tal_'+row.spec+'_'+i:null};catalog[id]=d;bySpec[row.spec].push(d);}}
 const points=s=>Object.hasOwn(bySpec,s.spec)?(s.lv<50?0:Math.max(1,Math.min(20,Math.floor((s.lv-50)/5)))):0;
 const read=s=>s.legendTalents&&typeof s.legendTalents==='object'&&!Array.isArray(s.legendTalents)?s.legendTalents:{};
 const spent=s=>(bySpec[s.spec]||[]).reduce((n,d)=>n+(read(s)[d.id]||0),0);
 const valid=(s,raw)=>{if(raw===undefined)return {};if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;const out={};let sum=0;for(const [id,n] of Object.entries(raw)){const d=catalog[id];if(!Object.hasOwn(catalog,id)||d.spec!==s.spec||s.lv<d.lv||!Number.isInteger(n)||n<1||n>3)return null;out[id]=n;sum+=n;}if(sum>points(s))return null;for(const id of Object.keys(out)){const d=catalog[id];if(d.requires&&(out[d.requires]||0)<2)return null;}return out;};
 const value=(d,rank)=>rank>0?(d.copy?d.copy[2][rank-1]??0:rank*d.per):0;
 const effect=(s,key)=>{if(s.lv<50||!s.legendTalents)return 0;let n=0;for(const d of bySpec[s.spec]||[])if(d.effect===key)n+=value(d,read(s)[d.id]||0);return n;};
 const capstone=(s,key)=>{if(s.lv<115)return 0;const d=(bySpec[s.spec]||[]).find(x=>x.effect===key&&x.capstone);return d?.capstone[2][(read(s)[d.id]||0)-1]||0;};
 const idle=s=>!s.fight&&!s.run&&!s.offlineTarget;
 const quote=(s,id)=>{if(!Object.hasOwn(catalog,id))return null;const d=catalog[id],rank=read(s)[id]||0,cost=d.cost[rank]??null,free=points(s)-spent(s),eligible=s.spec===d.spec&&s.lv>=d.lv&&(!d.requires||(read(s)[d.requires]||0)>=2);return {rank,cost,free,eligible,can:eligible&&free>0&&cost!==null&&idle(s)&&Number.isSafeInteger(s.jp)&&s.jp>=cost};};
 const train=(s,id)=>{const q=quote(s,id);if(!q?.can||!valid(s,read(s)))return false;s.legendTalents={...read(s),[id]:q.rank+1};s.jp-=q.cost;return true;};
 const refund=s=>{let n=0;for(const d of bySpec[s.spec]||[])for(let i=0;i<(read(s)[d.id]||0);i++)n+=d.cost[i];return n;};
 const reset=s=>{if(!idle(s)||!valid(s,read(s))||!spent(s)||!Number.isSafeInteger(s.jp+refund(s)))return false;s.jp+=refund(s);s.legendTalents={};s.hp=Math.min(s.hp,maxHp(s));s.mp=Math.min(s.mp,maxMp(s));return true;};
 return {catalog,bySpec,points,spent,effect,value,capstone,valid,quote,train,refund,reset};
})();
export { PM, Talent };
