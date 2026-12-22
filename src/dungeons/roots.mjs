import { enemies, gear, zones, ITEM_LIMIT, MAX_LEVEL } from '../data/catalog.mjs';
import { blankItem } from '../data/equipment.mjs';
import { dungeons } from '../data/regions.mjs';
import { Loot32, lootPoolPick, putGear, rollRarity } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { maxHp } from '../characters/stats.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { openZone } from '../core/profile.mjs';
import { regionalDungeonPolicies } from './regional-policies.mjs';

// rules
// Authored policies apply only inside opt-in contracts. Enemy definitions and
// signatures remain shared and read-only; a reused enemy does not inherit these rules.
const Roots=(()=>{
 const slots=Object.freeze(['weapon','armor','head','feet','ring','belt']);
 const tiers=Object.freeze({
  1:Object.freeze({level:1,min:1,max:5,hp:1,attack:1}),
  2:Object.freeze({level:10,min:6,max:10,hp:2.2,attack:1.75})
 });
 const rooms=Object.freeze(['bark','rage',null]), barkLayers=3,barkCut=45,rageAt=35,rageBonus=40;
 const recoverAt=55,recoverHp=20,recoverTime=3,heavyAt=55,heavyTime=2.5,heavyPower=1.8;
 const standardMechanic=Object.freeze({barkLayers,barkCut,rageAt,rageBonus,recoverAt,recoverHp,recoverTime,heavyAt,heavyTime,heavyPower});
 const hardMechanic=Object.freeze({...standardMechanic,barkLayers:5,barkCut:65,rageAt:50,rageBonus:60,
  recoverHp:30,recoverTime:2.25,heavyTime:2,heavyPower:2.05});
 function challengeTiers(id,min,max){
  const dungeon=dungeons[id],boss=enemies.find(e=>e.id===dungeon.rooms.at(-1)),base={min,max,hp:1,attack:1};
  return Object.freeze({
   1:Object.freeze({...base,level:dungeon.entryLv}),
   2:Object.freeze({...base,level:Math.min(MAX_LEVEL,boss.lv+2),topOnly:true,mechanic:hardMechanic})
  });
 }
 const pilots=Object.freeze({
  roots:Object.freeze({tiers,rooms,planKey:'rootsPlan'}),
  crypt:Object.freeze({tiers:challengeTiers('crypt',6,10),
   rooms:Object.freeze(['bark','recover',null]),planKey:'cryptPlan'}),
  frostDungeon:Object.freeze({tiers:challengeTiers('frostDungeon',30,40),
   rooms:Object.freeze(['rage','heavy',null]),planKey:'frostPlan',keepRare:true})
 });
 const regional=Object.fromEntries(regionalDungeonPolicies.map(([id,modes,min,max])=>{
  const d=dungeons[id],boss=enemies.find(e=>e.id===d?.rooms.at(-1));
  if(!d||d.requires||!boss?.boss||boss.lv!==max||min<1||min>max||d.rooms.length!==modes.length||
     modes.at(-1)!==null||modes.slice(0,-1).some(m=>m!==null&&!['bark','rage','recover','heavy'].includes(m))||
     d.rooms.slice(0,-1).some(k=>enemies.find(e=>e.id===k)?.boss))throw Error('Invalid regional dungeon policy: '+id);
  return [id,Object.freeze({tiers:challengeTiers(id,min,max),
   rooms:Object.freeze(modes),keepRare:true})];
 }));
 const policies=Object.freeze({...pilots,...regional});
 const supports=id=>Object.hasOwn(policies,id);
 const legacy=id=>Object.hasOwn(pilots,id);
 const regionalIds=Object.freeze(Object.keys(regional)),pilotIds=Object.freeze(Object.keys(pilots));
 const mechanics=id=>policies[id]?.rooms.filter(Boolean)||[];
 const hasContract=run=>!!run&&(run.dungeonPlan!==undefined||pilotIds.some(id=>run[id]!==undefined));
 const keepsRare=id=>!!(supports(id)&&policies[id].keepRare);
 const ordinary=(g,k)=>!!g&&k!=='twig'&&!g.dropOnly&&!g.fate;
 const tierId=(tier,id='roots')=>supports(id)&&Number.isInteger(tier)&&Object.hasOwn(policies[id].tiers,tier);
 const tierInfo=(id,tier)=>tierId(tier,id)?policies[id].tiers[tier]:null;
 const mechanic=(id,tier)=>tierInfo(id,tier)?.mechanic??standardMechanic;
 const isSlot=slot=>slots.includes(slot);
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const bounded=(n,cap)=>Number.isFinite(n)&&n>=0&&n<=cap;
 const pool=(slot,d)=>Object.entries(gear).filter(([k,g])=>ordinary(g,k)&&g.slot===slot&&g.lv>=d.min&&g.lv<=d.max).map(([k])=>k);
 const pools=new Map();
 for(const [id,p] of Object.entries(policies))for(const [tier,d] of Object.entries(p.tiers))for(const slot of slots){
  let models=pool(slot,d);
  if(d.topOnly){
   const highest=Math.max(...models.map(k=>gear[k].lv));
   models=models.filter(k=>gear[k].lv===highest);
  }
  if(!models.length)throw Error('Empty dungeon reward pool: '+id+'/'+tier+'/'+slot);
  pools.set(id+'/'+tier+'/'+slot,Object.freeze(models));
 }
 const models=(tier,slot,id='roots')=>pools.get(id+'/'+tier+'/'+slot)||[];
 const levels=(tier,slot,id='roots')=>[...new Set(models(tier,slot,id).map(k=>gear[k].lv))].sort((a,b)=>a-b);
 function allowed(s,tier,id='roots'){return tierId(tier,id)&&s.lv>=policies[id].tiers[tier].level&&(tier===1||!!s.clears?.[id]);}
 function validPlan(p,id='roots'){return obj(p)&&tierId(p.tier,id)&&isSlot(p.slot);}
 function plan(s,id='roots'){
  const p=legacy(id)?s[pilots[id].planKey]:s.dungeonPlans?.[id];
  return {tier:validPlan(p,id)&&allowed(s,p.tier,id)?p.tier:1,slot:validPlan(p,id)?p.slot:'weapon'};
 }
 function select(s,field,value,id='roots'){
  if(!supports(id)||s.run||s.fight||s.offlineTarget)return false;
  const p=plan(s,id);
  if(field==='slot'&&isSlot(value))p.slot=value;
  else if(field==='tier'&&allowed(s,value,id))p.tier=value;
  else return false;
  if(legacy(id))s[pilots[id].planKey]=p;
  else s.dungeonPlans={...s.dungeonPlans,[id]:p};
  return true;
 }
 function contract(run){
  const id=run?.id;
  if(!supports(id))return null;
  const p=legacy(id)?run[id]:run.dungeonPlan;
  return validPlan(p,id)&&(legacy(id)||p.dungeon===id)?p:null;
 }
 function contractFields(id,p){
  return legacy(id)?{[id]:{tier:p.tier,slot:p.slot}}:{dungeonPlan:{dungeon:id,tier:p.tier,slot:p.slot}};
 }
 function entry(s,id){return supports(id)?contractFields(id,plan(s,id)):{};}
 function active(s){return !!contract(s.run);}
 function canEnter(s){return !s.rootsPrize&&!s.echo?.reserve&&!s.offlineTarget;}
 const roomModifier=(id,room)=>policies[id]?.rooms[room]||null;
 function modifier(s){return active(s)?roomModifier(s.run.id,s.run.room):null;}
 function runPolicy(s){return tierInfo(s.run.id,contract(s.run).tier);}
 function roomMechanic(s){return mechanic(s.run?.id,contract(s.run)?.tier);}
 const roomHeavyPower=s=>roomMechanic(s).heavyPower;
 function roomStats(s,e){
  if(!active(s))return {hp:Math.ceil(e.hp),atk:e.atk};
  const d=runPolicy(s);
  return {hp:Math.ceil(e.hp*d.hp),atk:e.atk*d.attack};
 }
 function start(s,e){
  if(!active(s))return;
  s.fight.hp=s.fight.maxHp=roomStats(s,e).hp;
  if(modifier(s)==='bark')s.fight.rootsLayers=roomMechanic(s).barkLayers;
  if(modifier(s)==='recover')s.fight.dungeonRecovery={phase:'ready'};
  if(modifier(s)==='heavy')s.fight.dungeonHeavy='ready';
 }
 function directDamage(s,n){
  const f=s.fight;
  if(modifier(s)!=='bark'||!(f?.rootsLayers>0)||n<=0)return n;
  f.rootsLayers--;
  return Math.max(1,Math.floor(n*(1-roomMechanic(s).barkCut/100)));
 }
 function enraged(s){return !!(modifier(s)==='rage'&&s.fight?.hp>0&&s.fight.hp*100<=s.fight.maxHp*roomMechanic(s).rageAt);}
 function attackFactor(s,ordinaryHit){return active(s)?runPolicy(s).attack*(ordinaryHit&&enraged(s)?1+roomMechanic(s).rageBonus/100:1):1;}
 // Once per room. Status damage, normal attacks and the pet's own actions do
 // not cancel it; a direct hit from a hero skill does. No extra RNG draws.
 function recoveryTick(s){
  if(modifier(s)!=='recover')return 0;
  const f=s.fight,q=f.dungeonRecovery,{recoverAt,recoverTime,recoverHp}=roomMechanic(s);
  if(q.phase==='ready'&&f.hp*100<=f.maxHp*recoverAt)f.dungeonRecovery={phase:'casting',end:f.elapsed+recoverTime};
  else if(q.phase==='casting'&&f.elapsed+1e-8>=q.end){
   f.dungeonRecovery={phase:'healed'};
   const healed=Math.min(f.maxHp-f.hp,Math.ceil(f.maxHp*recoverHp/100));f.hp+=healed;return healed;
  }
  return 0;
 }
 function recoveryInterrupt(s){
  if(modifier(s)==='recover'&&s.fight.dungeonRecovery.phase==='casting')s.fight.dungeonRecovery={phase:'stopped'};
 }
 // Trigger the regular heavy-attack warning once. A standard interrupt clears
 // the telegraph, not the spent marker, so neither a reload nor stun can re-arm it.
 function heavyWarn(s){
  const f=s.fight,{heavyAt,heavyTime}=roomMechanic(s);
  if(f.dungeonHeavy!=='ready'||f.hp*100>f.maxHp*heavyAt)return false;
  f.dungeonHeavy='spent';f.telegraph=heavyTime;return true;
 }
 // Keep the V9 Roots keys and bought/rolled items unchanged. The shared
 // one-item reserve identifies the source for any dungeon other than Roots.
 const rewardDungeon=p=>p?.dungeon===undefined?'roots':supports(p.dungeon)&&p.dungeon!=='roots'?p.dungeon:null;
 const rewardTag=(p,id)=>({tier:p.tier,slot:p.slot,...(id==='roots'?{}:{dungeon:id})});
 const rewardMatches=(model,p)=>validPlan(p,rewardDungeon(p))&&models(p.tier,p.slot,rewardDungeon(p)).includes(model);
 function award(s,run,e,f,rng,luck){
  const p=contract(run),live=contract(s.run),id=run?.id;
  if(!live||!p||s.run.id!==id||s.run.room!==run.room||live.tier!==p.tier||live.slot!==p.slot||
     run.room!==dungeons[id].rooms.length-1||e.id!==dungeons[id].rooms.at(-1)||f?.id!==e.id||f.hp>0||f.tame||f.elite)return null;
  const list=models(p.tier,p.slot,id);
  if(s.rootsPrize||!list.length)return null;
  // This replaces the boss's existing guaranteed equipment drop. Nothing is
  // added to the currency/drop budget, and no FATE or other special models enter this pool.
  const model=lootPoolPick(list,rng()),g=gear[model],roll=rng(),level=policies[id].tiers[p.tier].max;
  const item={...blankItem(),rarity:rollRarity((roll*997)%1,{lv:level,kind:'dungeon',luck,relevant:s.lv-level<=14},g),mastery:{}};
  Loot32.seedItem(item,g,[model,roll,s.itemSeq].join('|'));
  const roots=rewardTag(p,id);
  const reserved=s.owned.length>=ITEM_LIMIT;
  if(reserved)s.rootsPrize={...roots,model,item};
  else putGear(s,model,item);
  return {model,status:reserved?'pending':'kept',rarity:item.rarity,roots};
 }
 function claim(s){
  const p=s.rootsPrize;
  if(!p||s.run||s.fight||s.owned.length>=ITEM_LIMIT)return false;
  const id=putGear(s,p.model,p.item);
  delete s.rootsPrize;
  const row=s.rewardMeta.history.flatMap(h=>h.items).find(x=>x.type==='gear'&&x.status==='pending'&&x.id===p.model&&x.roots?.tier===p.tier&&x.roots?.slot===p.slot&&rewardDungeon(x.roots)===rewardDungeon(p));
  if(row)row.status='kept';
  return id;
 }
 function load(s,x){
  for(const [id,{planKey}] of Object.entries(pilots))if(x[planKey]!==undefined){
   if(!validPlan(x[planKey],id))return false;
   s[planKey]={tier:x[planKey].tier,slot:x[planKey].slot};
  }
  if(x.dungeonPlans!==undefined){
   if(!obj(x.dungeonPlans)||Object.keys(x.dungeonPlans).length>regionalIds.length)return false;
   const plans={};
   for(const [id,p] of Object.entries(x.dungeonPlans)){
    if(!Object.hasOwn(regional,id)||!validPlan(p,id))return false;
    plans[id]={tier:p.tier,slot:p.slot};
   }
   if(Object.keys(plans).length)s.dungeonPlans=plans;
  }
  if(x.rootsPrize!==undefined){
   const p=x.rootsPrize,a=p?.item,id=rewardDungeon(p);
   if(!p||!rewardMatches(p.model,p)||!allowed(s,p.tier,id)||!obj(a)||!Number.isInteger(a.rarity)||a.rarity<0||a.rarity>(keepsRare(id)?5:3)||
      a.affix!=='plain'||a.plus!==0||a.grade!==1||a.broken!==false||!Array.isArray(a.stones)||a.stones.length||
      !Array.isArray(a.lines)||a.temper!==0||a.proposal!==undefined||a.awaken!==undefined||!Loot32.valid(a,gear[p.model]))return false;
   s.rootsPrize={...rewardTag(p,id),model:p.model,item:{...blankItem(),rarity:a.rarity,mastery:{},lines:a.lines.map(l=>({key:l.key,roll:l.roll})),temper:0}};
  }
  const run=x.run;
  if(!hasContract(run))return true; // legacy dungeon saves retain their old load behavior
  const p=contract(run),id=run.id;
  if(!p||run.kind!==undefined||run.gearRolls!==undefined&&(run.gearRolls!==3||run.fateLoot!==1)||run.fateLoot!==undefined&&run.fateLoot!==1||legacy(id)&&run.dungeonPlan!==undefined||pilotIds.some(other=>other!==id&&run[other]!==undefined)||!allowed(s,p.tier,id)||s.rootsPrize||s.offlineTarget||
     !Number.isInteger(run.room)||run.room<0||run.room>=policies[id].rooms.length)return false;
  const d=dungeons[id],level=run.entryLevel;
  const early=Number.isInteger(level)&&level>=d.entryLv&&level<zones[d.zone].lv&&level<=s.lv;
  if(!openZone({...s,lv:Math.max(s.lv,d.lv)},d.zone)||level!==undefined&&!early||s.zone!==d.zone&&!early)return false;
  s.run={id,room:run.room,...(early?{entryLevel:level}:{}),...(run.fateLoot===1?{fateLoot:1}:{}),...(run.gearRolls===3?{gearRolls:3}:{}),...contractFields(id,p)};
  const f=x.fight;
  if(f===null)return true;
  const e=enemies.find(x=>x.id===dungeons[id].rooms[run.room]),hp=roomStats(s,e).hp,mod=modifier(s),q=f?.dungeonRecovery,heavy=f?.dungeonHeavy;
  const {heavyTime,recoverTime,barkLayers}=mechanic(id,p.tier);
  if(mod==='heavy'?(!['ready','spent'].includes(heavy)||!bounded(f.telegraph,heavyTime)||heavy==='ready'&&f.telegraph!==0):heavy!==undefined)return false;
  if(mod==='recover'?!obj(q)||!['ready','casting','stopped','healed'].includes(q.phase)||
    (q.phase==='casting'?(!Number.isFinite(q.end)||q.end<=f.elapsed||q.end>f.elapsed+recoverTime):q.end!==undefined):q!==undefined)return false;
  if(!obj(f)||!FateCombat.valid(f)||f.id!==e.id||f.tame!==false||f.mirror!==false||f.dom||f.elite||f.echoMeeting||
     f.maxHp!==hp||!bounded(f.hp,hp)||f.hp<=0||s.hp<=0||!bounded(f.elapsed,Number.MAX_SAFE_INTEGER)||!obj(f.cd)||!obj(f.effects)||
     !Object.keys(skills).every(k=>bounded(f.cd[k],600))||!Object.values(f.effects).every(n=>bounded(n,600))||
     !['weak','stun','bleed','ward','bond'].every(k=>Object.hasOwn(f.effects,k))||
     !['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','telegraph','potionCd'].every(k=>Number.isFinite(f[k])&&Math.abs(f[k])<=600)||
     !bounded(f.shield,10*maxHp(s))||f.casting&&(!Object.hasOwn(skills,f.casting.key)||!bounded(f.casting.left,60))||
     (mod==='bark'?(!Number.isInteger(f.rootsLayers)||!bounded(f.rootsLayers,barkLayers)):f.rootsLayers!==undefined))return false;
  s.fight=f;
  return true;
 }
 return Object.freeze({slots,tiers,rooms,barkLayers,barkCut,rageAt,rageBonus,recoverAt,recoverHp,recoverTime,heavyAt,heavyTime,heavyPower,heavyWarn,roomHeavyPower,supports,tierInfo,mechanic,regionalIds,mechanics,entry,hasContract,keepsRare,contract,models,levels,allowed,plan,select,active,canEnter,modifier,roomModifier,roomStats,start,directDamage,enraged,attackFactor,recoveryTick,recoveryInterrupt,rewardDungeon,rewardMatches,award,claim,load});
})();
export { Roots };
