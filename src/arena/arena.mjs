import { FateArenaLegacy } from '../combat/fate.mjs';
import { MAX_LEVEL, pets, gear } from '../data/catalog.mjs';
import { skills, races, specs, jobCap } from '../data/skills.mjs';
import { racialSkill, growthEffects, growthRegenRates } from '../skills/racial.mjs';
import { aw } from '../characters/jobs.mjs';
import { canLearn } from '../characters/profession.mjs';
import { petSpecies, petSkillPower, petAttack, newPet } from '../pets/companions.mjs';
import { petPower } from '../data/regions.mjs';
import { petRules } from '../dungeons/rooms.mjs';
import { maxHp, stats, maxMp } from '../characters/stats.mjs';
import { Echo } from '../items/echo.mjs';
import { LivingWorld } from '../world/population.mjs';
import { WorldChat } from '../chat/world.mjs';
import { skillPreview, fresh } from '../core/profile.mjs';
import { meterNew, meterStrike, meterSnapshot, meterDuels } from '../combat/meter.mjs';
import { Loot32 } from '../items/gear.mjs';
import { Companions } from '../pets/equipment.mjs';
// rules

/* WORLD.4 DEV-1: isolated deterministic PvP duel simulation. */
const WorldArena=(()=>{
 const SCHEMA=1,LIMIT=24,COOLDOWN=30000,MAX_ROUNDS=60,MAX_GAMES=1000000,MIN_RATING=100,MAX_RATING=3000;
 const tactics=['balanced','aggressive','guard'],results=['win','loss','draw'];
 const int=(v,a,b)=>Number.isSafeInteger(v)&&v>=a&&v<=b;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 const mix=n=>{n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);return (n^(n>>>16))>>>0;};
 const random=(seed,i)=>mix(seed^Math.imul(i+1,0x9e3779b1));
 const blank=()=>({schema:SCHEMA,rating:1000,seq:1,last:null,history:[],rivals:[]});
 function restore(raw,w){
  if(raw===undefined)return blank();
  if(!raw||raw.schema!==SCHEMA||!int(raw.rating,MIN_RATING,MAX_RATING)||!int(raw.seq,1,MAX_GAMES+1)||!(raw.last===null||int(raw.last,0,Number.MAX_SAFE_INTEGER))||!Array.isArray(raw.history)||raw.history.length!==Math.min(LIMIT,raw.seq-1)||!Array.isArray(raw.rivals)||raw.rivals.length>w.count)return null;
  if((raw.seq===1)!==(raw.last===null)||raw.seq===1&&raw.rating!==1000)return null;
  let games=0,previous=-1;const rivals=new Map();
  for(const a of raw.rivals){if(!Array.isArray(a)||a.length!==6||!int(a[0],previous+1,w.count-1)||!int(a[1],-2900,2900)||a.slice(2,5).some(n=>!int(n,0,MAX_GAMES))||!int(a[5],1,raw.seq-1)||a[2]+a[3]+a[4]<1)return null;games+=a[2]+a[3]+a[4];previous=a[0];rivals.set(a[0],a);}
  if(games!==raw.seq-1)return null;
  let time=-1,rating=null;const counts=new Map();
  for(let n=0;n<raw.history.length;n++){const a=raw.history[n];
   if(!Array.isArray(a)||a.length!==12||a[0]!==raw.seq-raw.history.length+n||!int(a[1],0,w.count-1)||!int(a[2],0,Number.MAX_SAFE_INTEGER)||a[2]<time+ (time<0?0:COOLDOWN)||!tactics.includes(a[3])||!results.includes(a[4])||!int(a[5],-24,24)||!int(a[6],MIN_RATING,MAX_RATING)||!int(a[7],0,100)||!int(a[8],0,100)||!int(a[9],1,MAX_ROUNDS)||!int(a[10],1,MAX_LEVEL)||!Array.isArray(a[11])||a[11].length>12||!a[11].length||!rivals.has(a[1]))return null;
   if(rating!==null&&rating+a[5]!==a[6])return null;if(a[4]==='win'&&a[5]<0||a[4]==='loss'&&a[5]>0)return null;
   let r0=0;for(const e of a[11]){if(!Array.isArray(e)||e.length!==5||!int(e[0],r0,a[9])||!int(e[1],0,1)||!['hit','crit','skill','pet','heal','miss','shield','absorb','status','bleed'].includes(e[2])||!int(e[3],0,1000000000)||typeof e[4]!=='string'||e[4].length>80)return null;r0=e[0];}
   const r=counts.get(a[1])||[0,0,0];r[results.indexOf(a[4])]++;counts.set(a[1],r);if(rivals.get(a[1])[5]<a[0])return null;time=a[2];rating=a[6];
  }
  for(const [i,c] of counts)if(c.some((n,j)=>n>rivals.get(i)[j+2]))return null;
  if(raw.history.length&&(time!==raw.last||rating!==raw.rating))return null;
  return {schema:SCHEMA,rating:raw.rating,seq:raw.seq,last:raw.last,history:raw.history.map(a=>[...a.slice(0,11),a[11].map(e=>e.slice())]),rivals:raw.rivals.map(a=>a.slice())};
 }
 const cache=new WeakMap();
 function roster(w){let p=cache.get(w);if(!p){p=LivingWorld.players(w);cache.set(w,p);}return p;}
 const ratingBase=(w,p,i)=>Math.round(780+p.level*5+random(w.seed,i)%161);
 function rankFor(a,w,p,i){return clamp(ratingBase(w,p,i)+(a.rivals.find(r=>r[0]===i)?.[1]||0),MIN_RATING,MAX_RATING);}
 function rankings(s){
  const a=s.worldArena,w=s.livingWorld,rows=roster(w).map((p,i)=>({id:p.id,name:p.name,level:p.level,rating:rankFor(a,w,p,i),virtual:true,index:i}));
  rows.push({id:'hero',name:s.name,level:s.lv,rating:a.rating,virtual:false,index:-1});
  return rows.sort((a,b)=>b.rating-a.rating||b.level-a.level||(a.id<b.id?-1:1)).map((p,i)=>({...p,rank:i+1}));
 }
 // Read shared PvE skill previews and progression; project only into isolated arena state.
 function skillProfile(z,k){
  const d=skillPreview(z,k);if(!d)return null;const v=l=>Number(d.rows.find(r=>r.label===l)?.value)||0,hit=d.rows.find(r=>r.label.includes('урон до защиты и крита')),a=skills[k];
  if((a.needsPet||['bond','huntcall','spiritward','sig_dragonmaster','sig_wardenpet','sig_soulbinder','pack'].includes(k))&&!z.activePet)return null;
  const heal=v('Лечение до'),shield=v('Новый усиленный щит')||v('Щит до'),bleed=v('Урон кровотечения за тик'),poison=v('Урон яда за тик'),burn=v('Горение за тик'),weak=v('Снижение урона врага'),stun=v('Оглушение обычной цели')||v('Оглушение'),bond=v('Усиление атак питомца');
  const legendHits=a.legend?d.rows.filter(r=>r.label.includes('урон до защиты и крита')).map(r=>({raw:Number(r.value)||0,magic:r.label.startsWith('Магический')})):null,refund=v('Возврат MP (не выше 50% расхода)')||v('Возврат MP');
  if(!(hit||heal||shield||bleed||poison||burn||weak||stun||bond||a.legend&&refund))return null;
  return {key:k,name:racialSkill(z,k).name,damage:legendHits?legendHits.reduce((n,x)=>n+x.raw,0):hit?.value||0,magic:hit?.label.startsWith('Магический')||false,...(legendHits?{legendHits}:{}),heal,shield,shieldTime:v('Длительность щита')||v('Длительность нового, более сильного щита')||6,bleed,poison,burn,weak,stun,bond,duration:v('Длительность')||8,drain:v('Лечение от фактического урона')||v('Лечение от рассчитанного урона (до ограничения HP цели)')||v('Лечение от нанесённого урона'),refund:v('Возврат MP (не выше 50% расхода)')||v('Возврат MP'),slow:v('Замедление обычной цели'),haste:v('Прибавка к бонусу скорости атаки (до общего лимита)'),mark:v('Следующая обычная атака врага: снижение'),cost:d.mp,cd:Math.max(1,Math.ceil(d.cd)),cast:d.cast||0,pet:a.effect==='petstrike'||k==='huntcall'};
 }
 function petProfile(z,id,secondary=false){
  const p=z.pets[id];if(!p)return null;const species=petSpecies(z,id),rule=petRules[species],strength=petSkillPower(p),scale=secondary?.6:1;
  return {...(z.companions?.worn[id]?{kitId:id}:{}),species,stage:p.stage,level:p.lv,name:pets[species].name,skill:rule.skill,style:Echo.petStyle(species),interval:rule.interval*(secondary?1.35:1),cd:rule.cd+(secondary?2:0),attack:petAttack(z,id)*petPower(z)*scale,skillAttack:petAttack(z,id,3)*petPower(z)*strength*scale,shield:Math.ceil((maxHp(z)*.18*strength+3*(p.gear?.armor||0))*scale),heal:Math.ceil((maxHp(z)*(.18+(z.spec==='spirit'?.08:0))*strength+p.lv)*scale),bleed:Math.max(2,Math.floor(p.lv*1.5))*scale,quality:Echo.petQuality(z,id).rank,talents:Object.fromEntries(Echo.petQuality(z,id).talents.map(k=>Echo.talents[k]).filter(Boolean).map(t=>[t.group,t.value])),secondary};
 }
 function heroProfile(s){
  const z={...s,fight:null,run:null},q=stats(z),hp=Math.max(1,maxHp(z)),mp=Math.max(0,maxMp(z)),options=[];
  for(const [k,n] of Object.entries(z.skill)){if(!n||!canLearn(z,k))continue;const d=skillProfile(z,k);if(d)options.push(d);}
  options.sort((a,b)=>(b.damage+b.heal*.7)/(b.cd||1)-(a.damage+a.heal*.7)/(a.cd||1));
  const companions=[petProfile(z,z.activePet),petProfile(z,Echo.secondaryPet(z),true)].filter(Boolean),g=growthEffects(z),regen=growthRegenRates(z),fate=FateArenaLegacy.bonuses(z);
  return {...(z.companions?{kit:{companions:z.companions}}:{}),...(Object.keys(fate).length?{fate}:{}),hp,mp,atk:Math.max(1,q.atk),def:Math.max(0,q.def),resist:Math.max(0,q.resist),crit:clamp(q.crit,0,.65),critMult:clamp(q.critMult,1,3),accuracy:q.accuracy,evasion:q.evasion,speed:clamp(1.25/q.interval,.6,2.2),magic:z.path!=='warrior',skills:options,pet:companions.reduce((n,p)=>n+p.attack*.36,0),companions,race:z.race,path:z.path,spec:z.spec,level:z.lv,castSpeed:q.castSpeed,passive:{hpRegen:regen.hp,mpRegen:regen.mp,life:Math.min(6,g.lifesteal+aw(z).lifesteal/100+Loot32.stat(z,'leech')),guard:Math.min(8,g.ordinaryGuard+aw(z).guard),pen:Math.min(10,g.magicPen)}};
 }
 const gearLevels=new Map();
 function levelGear(level){if(!gearLevels.has(level)){const list=Object.values(gear).filter(g=>!g.fate&&g.lv<=level),max=(slot,k)=>Math.max(0,...list.filter(g=>g.slot===slot).map(g=>g[k]||0));gearLevels.set(level,{atk:max('weapon','atk')+max('ring','atk'),def:max('armor','def')+max('head','def')+max('feet','def'),hp:max('belt','hp')});}return gearLevels.get(level);}
 function botProfile(w,p,i){
  const level=p.level,seed=random(w.seed,i),quality=.82+(seed%37)/100,rc=races[p.race]||races.shadow,sp=specs[p.spec]||{},war=p.path==='warrior',mag=p.path==='mage',summ=p.path==='summoner';
  const g=levelGear(level),gearScale=Math.min(1,(level-1)/9),gearAtk=g.atk*.58*quality*gearScale,gearDef=g.def*.60*quality*gearScale;
  const hp=Math.round((100+(level-1)*23+g.hp*.55*quality*gearScale)*rc.hp*(sp.hp||1)*(p.spec==='guardian'?1.15:1)*quality);
  const atk=Math.max(1,Math.round((10+(level-1)*4+gearAtk+(level-1)*.12)*rc.atk*(war||mag?1.08:1)*(sp.atk||1)*(p.spec==='chaos'?1.10:1)*quality));
  const def=Math.round(((level-1)+gearDef+(war?2:0)+(p.spec==='guardian'?4:0))*quality),resist=Math.round(((level-1)/3+gearDef+(p.spec==='oracle'?4:0))*quality);
  return {hp,mp:Math.round((65+(level-1)*9)*rc.mp),atk,def,resist,crit:clamp(.05+(level-1)*.006+(p.spec==='ravager'?.08:0),.05,.35),critMult:1.65,accuracy:Math.min(14,level*.06),evasion:Math.min(12,level*.05),speed:p.spec==='ravager'?1.25:p.race==='wild'?1.11:1,magic:!war,skills:[{name:p.spec?'Приём: '+sp.name:war?'Удар клинком':'Теневой импульс',damage:atk*(level>=50?2.45:1.95),magic:!war,heal:0,cost:8,cd:level>=50?5:3}],pet:summ?Math.round(atk*.28*quality):0};
 }
 const power=q=>Math.round(Math.sqrt(q.hp)*Math.sqrt(q.atk*q.speed+q.pet+1)*(1+Math.min(1,(q.def+q.resist)/(q.atk*5+1))*.25));
 function offers(s){
  const w=s.livingWorld,a=s.worldArena,players=roster(w),hp=heroProfile(s),powerHero=power(hp),last=a.history.at(-1),rivals=new Map(a.rivals.map(r=>[r[0],r]));
  const pool=players.map((p,i)=>{const q=botProfile(w,p,i),rating=rankFor(a,w,p,i),r=rivals.get(i);return {...p,index:i,rating,power:power(q),rival:r?{wins:r[2],losses:r[3],draws:r[4]}:null,distance:Math.abs(p.level-s.lv),tie:random(w.seed^a.seq,i)};});
  pool.sort((x,y)=>x.distance-y.distance||Math.abs(x.rating-a.rating)-Math.abs(y.rating-a.rating)||x.tie-y.tie||x.index-y.index);
  const close=pool.slice(0,Math.min(18,pool.length)).filter(p=>p.index!==last?.[1]);
  const ordered=close.sort((x,y)=>Math.abs(Math.log(x.power/powerHero))-Math.abs(Math.log(y.power/powerHero))||x.tie-y.tie);
  const selected=ordered.slice(0,Math.min(3,ordered.length)).sort((x,y)=>x.power-y.power||x.index-y.index);
  return {heroPower:powerHero,choices:selected.map(p=>({...p,difficulty:p.power/powerHero<.85?'Легче':p.power/powerHero>1.2?'Сложнее':'Равный'})),rematch:last&&a.history.at(-2)?.[1]!==last[1]?pool.find(p=>p.index===last[1]):null};
 }
 function remaining(a,now){return a.last===null?0:Math.max(0,Math.ceil((a.last+COOLDOWN-now)/1000));}
 // Arena-only tuning. PvE tick, inventory, rewards and save schema remain untouched.
 const combatScale=Object.freeze({damage:.27,heal:.50,shield:.48,dot:.40,control:2,pet:.72,regen:.55});
 function duelBot(w,p,index){
  const b=botProfile(w,p,index),z=fresh(p.name,p.race);z.lv=p.level;z.path=p.path||null;z.spec=p.spec||null;z.jlv=jobCap(z);
  for(const k of Object.keys(skills))if(canLearn(z,k))z.skill[k]=1;
  if(p.path==='summoner'){const species=p.level>=110?'wyrm':p.level>=75?'seraph':p.level>=50?'griffin':p.level>=25?'mistlynx':'wolf';z.pets[species]=newPet(species,p.level,0);z.activePet=species;}
  const a=heroProfile(z),ratio=b.atk/a.atk,hRatio=b.hp/a.hp;
  const scale=p.level<4?1:.65;const options=a.skills.map(k=>({...k,damage:k.damage*ratio*scale,...(k.legendHits?{legendHits:k.legendHits.map(x=>({...x,raw:x.raw*ratio*scale}))}:{}),heal:k.heal*hRatio*scale,shield:k.shield*hRatio*scale,bleed:k.bleed*ratio*scale,poison:k.poison*ratio*scale,burn:k.burn*ratio*scale}));
  if(p.level<4)options.splice(0,options.length,...b.skills.map(k=>({...k,key:'bolt'})));
  return {...b,atk:b.atk*scale,skills:options,companions:a.companions.map(c=>({...c,attack:b.pet/.36*scale,skillAttack:b.pet/.36*scale,shield:c.shield*hRatio*scale,heal:c.heal*hRatio*scale})),race:p.race,path:p.path,spec:p.spec,level:p.level,castSpeed:0,passive:{hpRegen:b.hp*.0015,mpRegen:b.mp*.002,life:0,guard:0,pen:0}};
 }
 function duel(s,p,index,tactic){
  const meter=meterNew('arena');
  const pref=s.combatAuto;
  const skillOrder=pref?.active==='pvp'&&pref.enabled?pref.skills.filter(k=>s.skill[k]&&canLearn(s,k)):[];
  const a=heroProfile(s),b=duelBot(s.livingWorld,p,index),seed=random(s.livingWorld.seed^s.worldArena.seq,index),q=[a,b],hp=[a.hp,b.hp],mp=[a.mp,b.mp],cd=q.map(z=>z.skills.map(()=>0)),log=[],frames=[],statusFrames=[];
  const states=q.map(z=>({shield:0,ward:0,weak:0,weakPct:0,stun:0,controlUntil:0,slow:0,slowPct:0,bond:0,bleed:0,bleedDmg:0,burn:0,burnDmg:0,poison:0,poisonDmg:0,hot:0,mark:0,markPct:0,haste:0,accuracy:0,cast:0,iron:0,ironBudget:0,passiveCd:0,expose:0,soul:0,pets:z.companions.map(()=>({next:1,cd:1,special:1,follow:0,heal:0,slow:0}))}));
  const stance=[tactic,p.personality==='competitive'||p.personality==='bold'?'aggressive':p.personality==='patient'||p.personality==='reserved'?'guard':'balanced'];
  const health=()=>hp.map((v,i)=>v<=0?0:Math.max(1,Math.round(100*v/q[i].hp))),mana=()=>mp.map((v,i)=>q[i].mp?Math.max(0,Math.min(100,Math.round(100*v/q[i].mp))):0);
  const statuses=()=>states.map(t=>[['shield','Щит',t.ward>r&&t.shield>0],['weak','Ослабление',t.weak>r],['stun','Оглушение',t.stun>r],['slow','Замедление',t.slow>r],['bleed','Кровотечение',t.bleed>r],['burn','Горение',t.burn>r],['poison','Яд',t.poison>r],['bond','Связь',t.bond>r],['hot','Лечение',t.hot>r],['haste','Ускорение',t.haste>r],['accuracy','Точность',t.accuracy>r],['cast','Колдовство',t.cast>r],['mark','Метка света',t.mark>r]].filter(x=>x[2]).map(x=>x.slice(0,2)));
  const emit=(r,side,kind,n,name='')=>{const e=[r,side,kind,Math.max(0,Math.round(n)),name];log.push(e);frames.push([...e,...health(),...mana()]);statusFrames.push(statuses());if(log.length>12)log.shift();};
  let r=0,step=0;const rnd=()=>random(seed,step++)/4294967296;
  function heal(i,n,name){if(!['Регенерация','Периодическое лечение','Пассивное похищение жизни','Уникальное похищение жизни'].includes(name))n*=1+FateArenaLegacy.percent(q[i].fate,'healReceived')/100;const v=Math.min(q[i].hp-hp[i],Math.max(0,Math.round(n*combatScale.heal)));if(v>0&&hp[i]>0){hp[i]+=v;if(!i)meter.healed+=v;emit(r,i,'heal',v,name);}return v;}
  function shield(i,n,time,name){const t=states[i],base=Math.min(q[i].hp*.24,Math.round(n*combatScale.shield)),v=Math.min(q[i].hp*.24,base+Math.floor(Math.max(0,base-t.shield)*FateArenaLegacy.percent(q[i].fate,'shieldReceived')/100));if(v>t.shield){t.shield=v;t.ward=r+Math.max(1,time);emit(r,i,'shield',v,name);}}
  function status(i,name){emit(r,i,'status',0,name);}
  function dot(i,key,n,time,source='hero',skillId=key){const t=states[1-i];if(t[key]<=r||n*combatScale.dot>=t[key+'Dmg'])t[key+'Cause']={source,skillId};if(t[key]<=r)t[key+'Dmg']=0;t[key]=Math.max(t[key],r+time+1);t[key+'Dmg']=Math.max(t[key+'Dmg'],Math.max(1,Math.round(n*combatScale.dot)));}
  function control(i,n){const t=states[1-i];if(n>0&&r>=t.controlUntil){t.stun=r+Math.min(combatScale.control,Math.max(1,Math.ceil(n*.7)));t.controlUntil=r+5;status(i,'Оглушение');}}
  function damage(i,n,kind,name,crit=false,cause=null){
   const j=1-i,t=states[j],beforeHp=hp[j];n=Math.min(Math.max(1,Math.floor(q[j].hp*.23)),Math.max(0,Math.round(n)));if(t.ward>r&&t.shield>0){const v=Math.min(n,t.shield);t.shield-=v;n-=v;if(!j)meter.absorbed+=v;if(v)emit(r,j,'absorb',v,'Щит');}
   if(t.iron>r&&t.ironBudget>0&&states[i].weak<=r){const v=Math.min(t.ironBudget,Math.floor(n*.35));t.ironBudget-=v;n-=v;if(v)emit(r,j,'absorb',v,'Железный покров');}
   n=Math.min(hp[j],n,Math.max(1,Math.floor(q[j].hp*.23)));hp[j]-=n;
   const emergency=FateArenaLegacy.percent(q[j].fate,'emergencyWard');if(emergency&&hp[j]>0&&beforeHp>=q[j].hp*.25&&hp[j]<q[j].hp*.25&&!t.fate?.ward){FateArenaLegacy.state(t).ward=true;const v=Math.ceil(q[j].hp*emergency/100);if(v>t.shield){t.shield=v;t.ward=Math.max(t.ward,r+4);emit(r,j,'shield',v,'Последний бастион');}}
   if(i)meter.received+=n;
   else{
    meter.seconds=r;
    meterStrike(meter,cause?.source||'hero',cause?.skillId??(kind==='hit'?null:name),n,crit,kind==='bleed');
   }
   emit(r,i,crit?'crit':kind,n,name);return n;
  }
  function hit(i,raw,magic,kind,name,ordinary=false,petCtx=null){
   const j=1-i,att=q[i],target=q[j],u=states[i],out=stance[i]==='aggressive'?1.18:stance[i]==='guard'?.88:1,inc=stance[j]==='aggressive'?1.13:stance[j]==='guard'?.80:1;
   const hitRoll=rnd()*100,hitBase=94+att.accuracy+(u.accuracy>r?u.accuracyPct||8:0);if(hitRoll>=clamp(hitBase-target.evasion,65,99)){if(hitRoll<clamp(hitBase,65,99)&&FateArenaLegacy.percent(target.fate,'evadeDamage'))FateArenaLegacy.state(states[j]).evade=true;if(!i)meter.misses++;emit(r,i,'miss',0,name);return 0;}
   const crit=rnd()<att.crit,armor=(magic?target.resist:target.def)*(magic?1-att.passive.pen/100:1);
   if(u.expose>r){raw*=1.05;u.expose=0;}if(att.race==='shadow'&&u.passiveCd<=r&&hp[j]<target.hp*.35&&!ordinary){raw*=1.06;u.passiveCd=r+12;}
   if(att.fate||att.kit){const enemy=states[j],pet=!!petCtx,skill=pet?name!==petCtx.p.name:!ordinary;const ctx={weak:enemy.weak>r,own:!pet,pet,pet2:pet&&petCtx.p.secondary,dual:att.companions.length>1,skill,ordinary,hp:hp[i]/att.hp,mp:mp[i]/Math.max(1,att.mp),targetHp:hp[j]/target.hp,burn:enemy.burn>r,slow:enemy.slow>r,bleed:enemy.bleed>r,boss:false,elapsed:r};const pct=att.fate?FateArenaLegacy.damagePct(att.fate,ctx,FateArenaLegacy.state(u)):0;const extra=petCtx?.p.kitId?Companions.damage(att.kit,petCtx.p.kitId,ctx):0;raw*=1+Math.min(18,pct+extra)/100;}
   let n=raw*out*inc*(.88+rnd()*.24)*(crit?att.critMult:1)*100/(100+armor*100/(att.atk*3+100))*combatScale.damage;
   if(u.weak>r)n*=1-u.weakPct;if(u.poison>r&&u.weak<=r)n*=.82;if(u.mark>r&&ordinary){n*=1-u.markPct;u.mark=0;}if(ordinary){n*=1-target.passive.guard/100;const t=states[j];if(target.race==='dawn'&&hp[j]<=target.hp*.40&&t.passiveCd<=r){n*=.92;t.passiveCd=r+12;}n*=1-Math.min(12,target.companions.reduce((v,p)=>v+(p.talents.ward||0),0))/100;}
   if(petCtx){const {p,c}=petCtx,ta=p.talents;let extra=(ta.bite||0)+(att.companions.length>1?ta.pair||0:0)+(hp[j]<=target.hp*.30?ta.finish||0:0)+(crit?ta.crit||0:0);if(ta.follow&&c.follow<=r){extra+=ta.follow;c.follow=r+5;}n*=1+Math.min(16,extra)/100;}
   if(target.fate||target.kit){
    const ctx={hp:hp[j]/target.hp,magic,heavy:false,boss:false,elapsed:r};
    const extra=target.kit?Companions.guard(target.kit,target.companions.map(x=>x.kitId),ctx):0;
    n*=1-Math.min(12,FateArenaLegacy.guardPct(target.fate,ctx)+extra)/100;
   }
   const fateLife=kind!=='pet'&&hp[i]<att.hp*.35?FateArenaLegacy.percent(att.fate,'lowHpLeech'):0;
   const dealt=damage(i,Math.max(1,n),kind,name,crit,petCtx?{source:petCtx.p.secondary?'pet2':'pet',skillId:name===petCtx.p.name?'':name}:null);
   if(dealt&&petCtx){const {p,c}=petCtx,ta=p.talents;if(ta.heal&&c.heal<=r){c.heal=r+5;heal(i,Math.min(dealt*ta.heal/100,att.hp*.012),p.name);}if(ta.weaken&&c.slow<=r){c.slow=r+8;states[j].slow=r+2;states[j].slowPct=Math.max(states[j].slowPct,ta.weaken*.25);status(i,'Сбивающий удар');}}
   if(dealt&&(att.passive.life||fateLife)&&kind!=='pet')heal(i,Math.min(dealt*Math.min(fateLife?10:6,att.passive.life+fateLife)/100,att.hp*(fateLife?.004:.003)),fateLife?'Уникальное похищение жизни':'Пассивное похищение жизни');
   if(dealt&&ordinary&&att.race==='wild'&&u.passiveCd<=r){u.haste=r+4;u.passiveCd=r+12;}return dealt;
  }
  function eligible(i,k){
   const t=states[i],j=1-i,low=hp[i]<q[i].hp*.70;
   if(k.legendHits&&k.refund&&mp[i]<q[i].mp*.65&&!k.damage)return true;
   if(k.shield&&!k.damage&&!k.heal)return t.shield<=0&&hp[i]<q[i].hp*.86;
   if(k.heal&&!k.damage&&!k.bond)return low;
   if(k.bond&&!k.damage)return t.bond<=r&&q[i].companions.length>0;
   if(k.weak||k.poison)return states[j].weak<=r&&states[j].poison<=r;
   if(k.stun&&!k.damage)return r>=states[j].controlUntil;
   return !!(k.damage||k.heal||k.shield||k.bond||k.bleed||k.burn||k.stun);
  }
  function castSkill(i,k){
   const z=q[i],t=states[i],j=1-i,enemy=states[j];let n=0;
   if(k.legendHits?.length){for(const x of k.legendHits){if(hp[j]<=0)break;n+=hit(i,x.raw*(k.pet&&t.bond>r&&!x.magic?1.4:1),x.magic,'skill',k.name);}}else if(k.damage){let raw=k.damage;if(k.key==='frenzy')raw*=1.04;if(k.key==='sig_assassin'&&hp[j]<q[j].hp*.35)raw*=1.08;if(k.key==='sig_ranger'&&enemy.bleed>r)raw*=1.05;if(k.pet&&t.bond>r)raw*=1.4;if(k.key==='sig_dragonmaster')raw*=1.25;n=hit(i,raw,k.magic,'skill',k.name);}
   if(k.heal)heal(i,k.heal,k.name);if(k.drain&&n)heal(i,Math.min(n*k.drain/100,z.hp*.28),k.name);if(k.key==='sig_bloodsage'&&n)heal(i,Math.min(n*.05,z.hp*.02),k.name);
   if(k.shield)shield(i,k.shield,k.shieldTime,k.name);if(k.refund)mp[i]=Math.min(z.mp,mp[i]+k.refund);if(hp[j]<=0)return;
   if(k.weak){enemy.weak=r+Math.ceil(k.duration*.65);enemy.weakPct=Math.min(.22,k.weak/100);if(z.race==='shadow')t.expose=r+3;status(i,k.name);}
   if(k.poison){dot(i,'poison',k.poison,8,'hero',k.name);status(i,k.name);}if(k.bleed){dot(i,'bleed',k.bleed,5,'hero',k.name);status(i,k.name);}if(k.burn){dot(i,'burn',k.burn,3,'hero',k.name);status(i,k.name);}if(k.stun)control(i,k.stun);
   if(k.slow){enemy.slow=r+3;enemy.slowPct=Math.min(.20,k.slow/100);status(i,'Замедление');}if(k.mark){enemy.mark=r+3;enemy.markPct=k.mark/100;status(i,'Метка света');}if(k.bond){t.bond=r+Math.ceil(k.duration*.75);status(i,k.name);}if(k.haste){t.haste=r+5;status(i,'Ускорение');}
   if(k.key==='drain'&&z.race==='wild')t.hot=r+3;if(k.key==='sig_dragonmaster'&&n){t.bond=r+4;shield(i,z.hp*.10,4,k.name);}if(k.key==='sig_wardenpet'&&k.heal)shield(i,z.hp*.025,4,k.name);if(k.key==='sig_soulbinder')t.soul=r+4;
  }
  function petTurn(i){
   const z=q[i],t=states[i],j=1-i;
   for(const [k,p] of z.companions.entries()){if(hp[j]<=0||hp[i]<=0)break;const c=t.pets[k],power=(t.bond>r?1.4:1)*(z.spec==='beast'&&t.bond>r?1.2:1);
    if(c.next<=r){c.next=r+Math.max(1,p.interval*1.65);let raw=p.attack*combatScale.pet*power;if(t.soul>r){raw*=1.3;t.soul=0;const n=hit(i,raw,false,'pet',p.name,false,{p,c});heal(i,Math.min(n*.12,z.hp*.05),p.name);}else hit(i,raw,false,'pet',p.name,false,{p,c});}
    if(hp[j]<=0)break;
    if(c.cd<=r&&(p.style==='attack'||hp[i]<z.hp*.70)){c.cd=r+p.cd;
     if(p.style==='attack'){hit(i,p.skillAttack*combatScale.pet*power,false,'pet',p.skill,false,{p,c});if(hp[j]>0&&!p.secondary){dot(i,'bleed',p.bleed,4,'pet',p.skill);if(p.species==='mistlynx'){t.accuracy=r+4;t.accuracyPct=8;}if(p.species==='starbat'){if(z.path==='mage')t.cast=r+4;else{t.accuracy=r+4;t.accuracyPct=4;}}status(i,p.skill);}}
     else if(p.style==='guard'){shield(i,p.shield*(1+(p.kitId?Companions.bonus(z.kit,p.kitId,{petShield:true}):0)/100),5,p.skill);if(p.species==='ironboar'){t.iron=r+5;t.ironBudget=Math.round(p.shield*.1*combatScale.shield);}}
     else {heal(i,p.heal*(1+(p.kitId?Companions.bonus(z.kit,p.kitId,{petHeal:true}):0)/100),p.skill);if(p.species==='iceowl'){states[j].slow=r+3;states[j].slowPct=.15;status(i,p.skill);}}
    }
    if(hp[j]>0&&p.quality===3&&c.special<=r&&(p.style==='attack'||hp[i]<z.hp*.65)){c.special=r+18;if(p.style==='attack')hit(i,p.attack*.55*combatScale.pet*power,false,'pet',p.name+' · Особый навык',false,{p,c});else if(p.style==='heal')heal(i,z.hp*.035,p.name+' · Особый навык');else shield(i,z.hp*.045,4,p.name+' · Особый навык');}
   }
  }
  for(r=1;r<=MAX_ROUNDS;r++){
   for(const i of [0,1]){if(!hp[0]||!hp[1])break;const z=q[i],t=states[i];if(t.ward<=r)t.shield=0;for(const key of ['bleed','burn','poison'])if(t[key]<=r)t[key+'Dmg']=0;
    for(const key of ['bleed','burn','poison'])if(t[key]>r&&hp[i]>0){damage(1-i,t[key+'Dmg'],'bleed',key==='burn'?'Горение':key==='poison'?'Яд':'Кровотечение',false,t[key+'Cause']);if(hp[i]<=0)break;}
    if(hp[i]>0&&t.hot>r)heal(i,z.hp*.012,'Периодическое лечение');if(hp[i]>0&&z.passive.hpRegen>z.hp*.0015)heal(i,z.passive.hpRegen*combatScale.regen,'Регенерация');
   }
   if(!hp[0]||!hp[1])break;
   const speeds=q.map((z,i)=>z.speed*(states[i].slow>r?1-states[i].slowPct:1)*(states[i].haste>r?1.06:1)),order=rnd()<speeds[0]/(speeds[0]+speeds[1])?[0,1]:[1,0];
   for(const i of order){if(!hp[0]||!hp[1])break;const z=q[i],t=states[i],j=1-i;mp[i]=Math.min(z.mp,mp[i]+Math.max(1,z.mp*.017,z.passive.mpRegen)*(1+(mp[i]<z.mp*.35?FateArenaLegacy.percent(z.fate,'lowMpRegen'):0)/100));
    if(t.stun<=r){const ready=z.skills.map((k,n)=>({k,n})).filter(({k,n})=>cd[i][n]<=r&&mp[i]>=k.cost&&eligible(i,k));
     if(!i&&skillOrder.length){
      for(let j=ready.length-1;j>=0;j--)if(!skillOrder.includes(ready[j].k.key))ready.splice(j,1);
      ready.sort((a,b)=>skillOrder.indexOf(a.k.key)-skillOrder.indexOf(b.k.key));
     }else ready.sort((a,b)=>{const pr=k=>(k.heal&&hp[i]<z.hp*.55?5:k.shield&&hp[i]<z.hp*.75?4:k.stun||k.weak||k.poison||k.bond?3:k.damage?2:1);return pr(b.k)-pr(a.k)||(b.k.damage||0)/(b.k.cd||1)-(a.k.damage||0)/(a.k.cd||1);});
     if(ready.length){const {k,n}=ready[0];mp[i]-=k.cost;cd[i][n]=r+Math.max(1,k.cd+(k.cast||0)/(t.cast>r?1.08:1)-Math.min(.9,(z.castSpeed||0)/100));castSkill(i,k);}else hit(i,z.atk*speeds[i],z.magic,'hit','',true);
    }if(hp[j]>0)petTurn(i);
   }if(!hp[0]||!hp[1])break;
  }
  const seconds=Math.min(r,MAX_ROUNDS),percent=health(),difference=hp[0]/a.hp-hp[1]/b.hp;
  const result=!hp[0]?'loss':!hp[1]?'win':Math.abs(difference)<.06?'draw':difference>0?'win':'loss';
  meter.seconds=seconds;meter.result={win:'Победа',loss:'Поражение',draw:'Ничья'}[result];
  meterDuels.set(frames,meterSnapshot(meter));
  return {result,percent,seconds,log,frames,statusFrames,mana:mana(),initialMana:q.map(z=>z.mp?100:0),skillNames:a.skills.map(z=>z.name),companions:q.map(z=>z.companions.map(({species,stage,name})=>({species,stage,name})))};
 }
 function play(s,id,tactic,now,seq,rematch=false){
  const a=s.worldArena,w=s.livingWorld;if(!a||!w||w.cursor===null||s.fight||s.run||s.hp<=0||!int(now,0,Number.MAX_SAFE_INTEGER)||now<(s.offlineStamp??0)||remaining(a,now)>0||seq!==a.seq||seq>MAX_GAMES||!tactics.includes(tactic))return null;
  const choices=offers(s),op=rematch?choices.rematch:choices.choices.find(x=>x.id===id);if(!op||op.id!==id)return null;
  const d=duel(s,op,op.index,tactic),expected=1/(1+10**((op.rating-a.rating)/400)),score=d.result==='win'?1:d.result==='loss'?0:.5;
  const rating=clamp(a.rating+Math.round(24*(score-expected)),MIN_RATING,MAX_RATING),delta=rating-a.rating;
  const rows=a.rivals.map(r=>r.slice()),old=rows.find(r=>r[0]===op.index);const rr=old||[op.index,0,0,0,0,0];rr[1]=clamp(rr[1]-delta,-2900,2900);rr[2+results.indexOf(d.result)]++;rr[5]=a.seq;if(!old)rows.push(rr);rows.sort((x,y)=>x[0]-y[0]);
  const record=[a.seq,op.index,now,tactic,d.result,delta,rating,...d.percent,d.seconds,op.level,d.log];
  const next={schema:SCHEMA,rating,seq:a.seq+1,last:now,history:[...a.history,record].slice(-LIMIT),rivals:rows};
  const c=WorldChat.advance(s.worldChat,w,now),msg=d.result==='win'?'На арене герой оказался сильнее. В следующий раз возьму реванш!':d.result==='loss'?'Победа на арене! Кто хочет проверить свою сборку?':'На арене ничья. Вот это был напряжённый поединок!';
  const chat=c.enabled&&!c.rows.some(r=>r[1]===op.index&&r[2]===msg)&&now>=(c.rows.at(-1)?.[0]??0)?{...c,rows:[...c.rows,[now,op.index,msg,'rivalry']].slice(-WorldChat.LIMIT)}:c;
  return {arena:next,chat,record,replay:{frames:d.frames,statusFrames:d.statusFrames,heroKey:s.spec||s.path||'seeker',enemyKey:op.spec||op.path||'seeker',name:op.name,seq:a.seq,heroLevel:s.lv,enemyLevel:op.level,heroRating:a.rating,enemyRating:op.rating,initialMana:d.initialMana,finalMana:d.mana,skillNames:d.skillNames,companions:d.companions}};
 }
 const tiers=Object.freeze([[100,'Новобранец'],[800,'Бронза'],[1000,'Серебро'],[1200,'Золото'],[1400,'Платина'],[1600,'Алмаз'],[1800,'Мастер'],[2000,'Грандмастер'],[2300,'Чемпион'],[2600,'Легенда']].map(([min,name],i)=>Object.freeze({id:i+1,min,name})));
 function tier(rating){const i=tiers.findLastIndex(t=>rating>=t.min),t=tiers[Math.max(0,i)],next=tiers[i+1]||null;return {...t,next:next?.min??null,remaining:next?Math.max(0,next.min-rating):0};}
 function rivals(s){const a=s.worldArena,w=s.livingWorld,p=roster(w);return a.rivals.map(r=>({id:p[r[0]].id,name:p[r[0]].name,level:p[r[0]].level,rating:rankFor(a,w,p[r[0]],r[0]),wins:r[2],losses:r[3],draws:r[4],games:r[2]+r[3]+r[4],last:r[5]})).sort((x,y)=>y.games-x.games||y.last-x.last||x.id.localeCompare(y.id));}
 function history(s){const p=roster(s.livingWorld);return s.worldArena.history.slice().reverse().map(a=>({seq:a[0],id:p[a[1]].id,name:p[a[1]].name,time:a[2],tactic:a[3],result:a[4],delta:a[5],rating:a[6],heroHP:a[7],enemyHP:a[8],seconds:a[9],level:a[10],log:a[11]}));}
 return Object.freeze({SCHEMA,LIMIT,COOLDOWN,MAX_ROUNDS,blank,restore,rankings,heroProfile,botProfile,offers,remaining,play,history,tiers,tier,rivals});
})();
export { WorldArena };
