import { enemies, gear, ITEM_LIMIT } from '../data/catalog.mjs';
import { blankItem } from '../data/equipment.mjs';
import { dungeons } from '../data/regions.mjs';
import { Loot32, lootPoolPick, putGear, rollRarity } from '../items/gear.mjs';
import { skills } from '../data/skills.mjs';
import { maxHp } from '../characters/stats.mjs';
import { FateCombat } from '../combat/fate.mjs';

// rules
// Single authored dungeon pilot. Policies describe rooms; they never modify the
// shared enemy definition, signatures, or any of the other encounter types.
const Roots=(()=>{
 const slots=Object.freeze(['weapon','armor','head','feet','ring','belt']);
 const tiers=Object.freeze({
  1:Object.freeze({level:1,min:1,max:5,hp:1,attack:1}),
  2:Object.freeze({level:10,min:6,max:10,hp:2.2,attack:1.75})
 });
 const rooms=Object.freeze(['bark','rage',null]), barkLayers=3,barkCut=45,rageAt=35,rageBonus=40;
 const ordinary=(g,k)=>!!g&&k!=='twig'&&!g.dropOnly&&!g.fate;
 const tierId=tier=>Number.isInteger(tier)&&Object.hasOwn(tiers,tier);
 const isSlot=slot=>slots.includes(slot);
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const bounded=(n,cap)=>Number.isFinite(n)&&n>=0&&n<=cap;
 const pool=(tier,slot)=>Object.entries(gear).filter(([k,g])=>ordinary(g,k)&&g.slot===slot&&g.lv>=tiers[tier]?.min&&g.lv<=tiers[tier]?.max).map(([k])=>k);
 const pools=new Map();
 for(const tier of [1,2])for(const slot of slots)pools.set(tier+'/'+slot,Object.freeze(pool(tier,slot)));
 const models=(tier,slot)=>pools.get(tier+'/'+slot)||[];
 const levels=(tier,slot)=>[...new Set(models(tier,slot).map(k=>gear[k].lv))].sort((a,b)=>a-b);
 function allowed(s,tier){return tierId(tier)&&s.lv>=tiers[tier].level&&(tier===1||!!s.clears?.roots);}
 function validPlan(p){return obj(p)&&tierId(p.tier)&&isSlot(p.slot);}
 function plan(s){
  const p=s.rootsPlan;
  return {tier:validPlan(p)&&allowed(s,p.tier)?p.tier:1,slot:validPlan(p)?p.slot:'weapon'};
 }
 function select(s,field,value){
  if(s.run||s.fight||s.offlineTarget)return false;
  const p=plan(s);
  if(field==='slot'&&isSlot(value))p.slot=value;
  else if(field==='tier'&&allowed(s,value))p.tier=value;
  else return false;
  s.rootsPlan=p;
  return true;
 }
 function active(s){return s.run?.id==='roots'&&validPlan(s.run.roots);}
 function canEnter(s){return !s.rootsPrize&&!s.echo?.reserve&&!s.offlineTarget;}
 function modifier(s){return active(s)?rooms[s.run.room]||null:null;}
 function roomStats(s,e){
  const d=active(s)?tiers[s.run.roots.tier]:tiers[1];
  return {hp:Math.ceil(e.hp*d.hp),atk:e.atk*d.attack};
 }
 function start(s,e){
  if(!active(s))return;
  s.fight.hp=s.fight.maxHp=roomStats(s,e).hp;
  if(modifier(s)==='bark')s.fight.rootsLayers=barkLayers;
 }
 function directDamage(s,n){
  const f=s.fight;
  if(modifier(s)!=='bark'||!(f?.rootsLayers>0)||n<=0)return n;
  f.rootsLayers--;
  return Math.max(1,Math.floor(n*(1-barkCut/100)));
 }
 function enraged(s){return !!(modifier(s)==='rage'&&s.fight?.hp>0&&s.fight.hp*100<=s.fight.maxHp*rageAt);}
 function attackFactor(s,ordinaryHit){return active(s)?tiers[s.run.roots.tier].attack*(ordinaryHit&&enraged(s)?1+rageBonus/100:1):1;}
 const rewardMatches=(model,p)=>validPlan(p)&&models(p.tier,p.slot).includes(model);
 function award(s,run,e,f,rng,luck){
  if(!active(s)||run?.id!=='roots'||!validPlan(run.roots)||s.run.room!==run.room||s.run.roots.tier!==run.roots.tier||s.run.roots.slot!==run.roots.slot||
     run.room!==dungeons.roots.rooms.length-1||e.id!==dungeons.roots.rooms.at(-1)||f?.id!==e.id||f.hp>0||f.tame||f.elite)return null;
  const p=run.roots,list=models(p.tier,p.slot);
  if(s.rootsPrize||!list.length)return null;
  // This replaces the boss's existing guaranteed equipment drop. Nothing is
  // added to the currency/drop budget, and no FATE or other special models enter this pool.
  const model=lootPoolPick(list,rng()),g=gear[model],roll=rng(),level=tiers[p.tier].max;
  const item={...blankItem(),rarity:rollRarity((roll*997)%1,{lv:level,kind:'dungeon',luck,relevant:s.lv-level<=14},g),mastery:{}};
  Loot32.seedItem(item,g,[model,roll,s.itemSeq].join('|'));
  const roots={tier:p.tier,slot:p.slot};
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
  const row=s.rewardMeta.history.flatMap(h=>h.items).find(x=>x.type==='gear'&&x.status==='pending'&&x.id===p.model&&x.roots?.tier===p.tier&&x.roots?.slot===p.slot);
  if(row)row.status='kept';
  return id;
 }
 function load(s,x){
  if(x.rootsPlan!==undefined){
   if(!validPlan(x.rootsPlan))return false;
   s.rootsPlan={tier:x.rootsPlan.tier,slot:x.rootsPlan.slot};
  }
  if(x.rootsPrize!==undefined){
   const p=x.rootsPrize,a=p?.item;
   if(!p||!rewardMatches(p.model,p)||!allowed(s,p.tier)||!obj(a)||!Number.isInteger(a.rarity)||a.rarity<0||a.rarity>3||
      a.affix!=='plain'||a.plus!==0||a.grade!==1||a.broken!==false||!Array.isArray(a.stones)||a.stones.length||
      !Array.isArray(a.lines)||a.temper!==0||a.proposal!==undefined||a.awaken!==undefined||!Loot32.valid(a,gear[p.model]))return false;
   s.rootsPrize={tier:p.tier,slot:p.slot,model:p.model,item:{...blankItem(),rarity:a.rarity,mastery:{},lines:a.lines.map(l=>({key:l.key,roll:l.roll})),temper:0}};
  }
  const run=x.run;
  if(run?.roots===undefined)return true; // legacy dungeon saves retain their old load behavior
  if(run.id!=='roots'||run.kind!==undefined||!validPlan(run.roots)||!allowed(s,run.roots.tier)||s.rootsPrize||s.offlineTarget||
     !Number.isInteger(run.room)||run.room<0||run.room>=rooms.length)return false;
  s.run={id:'roots',room:run.room,roots:{tier:run.roots.tier,slot:run.roots.slot}};
  const f=x.fight;
  if(f===null)return true;
  const e=enemies.find(x=>x.id===dungeons.roots.rooms[run.room]),hp=roomStats(s,e).hp;
  if(!obj(f)||!FateCombat.valid(f)||f.id!==e.id||f.tame!==false||f.mirror!==false||f.dom||f.elite||f.echoMeeting||
     f.maxHp!==hp||!bounded(f.hp,hp)||f.hp<=0||s.hp<=0||!bounded(f.elapsed,Number.MAX_SAFE_INTEGER)||!obj(f.cd)||!obj(f.effects)||
     !Object.keys(skills).every(k=>bounded(f.cd[k],600))||!Object.values(f.effects).every(n=>bounded(n,600))||
     !['weak','stun','bleed','ward','bond'].every(k=>Object.hasOwn(f.effects,k))||
     !['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','telegraph','potionCd'].every(k=>Number.isFinite(f[k])&&Math.abs(f[k])<=600)||
     !bounded(f.shield,10*maxHp(s))||f.casting&&(!Object.hasOwn(skills,f.casting.key)||!bounded(f.casting.left,60))||
     (rooms[run.room]==='bark'?(!Number.isInteger(f.rootsLayers)||!bounded(f.rootsLayers,barkLayers)):f.rootsLayers!==undefined))return false;
  s.fight=f;
  return true;
 }
 return Object.freeze({slots,tiers,rooms,barkLayers,barkCut,rageAt,rageBonus,models,levels,allowed,plan,select,active,canEnter,modifier,roomStats,start,directDamage,enraged,attackFactor,rewardMatches,award,claim,load});
})();
export { Roots };
