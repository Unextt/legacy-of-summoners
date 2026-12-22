import { beginFight } from '../combat/battle.mjs';
import { meterFinish } from '../combat/meter.mjs';
import { FateCombat } from '../combat/fate.mjs';
import { fateEntropy } from '../data/fate-candidate.mjs';
import { skills } from '../data/skills.mjs';
import { WorldBossRewards } from './world-boss-rewards.mjs';
// rules
// This is an offline, per-profile encounter. No simulated players, server or session IDs.
// The largest consumed UTC half-hour is never reopened on clock rollback within this save.
const WorldBoss=(()=>{
 const period=1800000,duration=30000,pool=2**40,ids=['ironking','glassking','frostking','dragon','cryptlord'];
 const integer=(n,a=0,b=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
 const clock=now=>integer(now,0,Number.MAX_SAFE_INTEGER-period-duration)?Math.floor(now/period):-1;
 const occupied=s=>!!(s.run||s.auto||s.offlineTarget||s.fight||s.hp<=0||s.pendingLoot||s.echo?.reserve);
 const row=(slot,lv,damage)=>({slot,index:slot%ids.length,lv,damage});
 const damage=f=>f?.worldBoss?Math.min(Number.MAX_SAFE_INTEGER,f.worldBoss.banked+Math.max(0,Math.floor(pool-f.hp))):0;
 const recordOk=r=>r&&integer(r.slot)&&r.index===r.slot%ids.length&&integer(r.lv,1,150)&&integer(r.damage);
 // There is no HP pool to deplete. This finite numerical window lets all existing damage routes
 // (ordinary, spells, pets, secondary hits, ailments, FATE) use their actual post-mitigation deltas.
 // It is banked well before approaching zero; immunity does not fake victory or kill triggers.
 function bank(f){if(!f?.worldBoss)return;f.worldBoss.banked=damage(f);f.hp=pool;}
 function status(s,now=Date.now()){
  const slot=clock(now),b=s.worldBoss,f=s.fight,w=f?.worldBoss,pending=b?.pending||null,until=(slot+1)*period;
  return {slot,index:slot<0?0:slot%ids.length,until,remainingMs:Math.max(0,until-now),
   phase:w?'fighting':pending?'ready':slot<0||b&&b.used>=slot?'locked':occupied(s)?'busy':'available',
   damage:w?damage(f):pending?.damage||0,fightRemainingMs:w?Math.max(0,Math.min(w.endsAt-now,duration-f.elapsed*1000)):0,
   pending,last:b?.last||null};
 }
 function start(s,now=Date.now(),expectedSlot=clock(now)){
  const q=status(s,now);if(q.phase!=='available'||q.slot!==expectedSlot)return false;
  const zone=s.zone;if(!beginFight(s,ids[q.index],false,false,undefined,'worldBoss'))return false;
  s.zone=zone;
  s.fight.worldBoss={slot:q.slot,index:q.index,startedAt:now,endsAt:now+duration,lv:s.lv,banked:0};
  s.fight.hp=s.fight.maxHp=pool;s.worldBoss={used:q.slot,last:s.worldBoss?.last||null,pending:null};return true;
 }
 function close(s,give){
  const f=s.fight,w=f?.worldBoss;if(!w||!s.worldBoss||s.worldBoss.used!==w.slot)return false;
  const r=row(w.slot,w.lv,damage(f));
  meterFinish(s,give?'Испытание завершено':'Отступление');
  s.fight=null;s.auto=false;s.offlineTarget=null;
  if(give&&r.damage>0)s.worldBoss.pending=r;
  else s.worldBoss.last={...r,tier:0,items:[],status:give?'empty':'forfeit'};
  return true;
 }
 function settle(s,now=Date.now()){
  const f=s.fight,w=f?.worldBoss;return !!w&&(now>=w.endsAt||f.elapsed>=duration/1000)&&close(s,true);
 }
 function claim(s,rng){
  const b=s.worldBoss,p=b?.pending;if(!p||s.fight||s.run||s.auto||s.offlineTarget||p.slot!==b.used)return false;
  // The pending slot owns its roll. A cancelled save or a reload before claim cannot reroll its models/rarities.
  let draw=0;const roll=typeof rng==='function'?rng:()=>fateEntropy(s,'world-boss-reward',p.lv,p.index,p.slot,++draw);
  const result=WorldBossRewards.award(s,p.index,p.damage,roll,p.lv);
  if(!result||!Array.isArray(result.items)||!result.items.length)return false;
  b.last={...p,tier:result.tier,items:result.items,status:'claimed'};b.pending=null;return true;
 }
 function validFight(s,f){
  const w=f?.worldBoss,b=s.worldBoss;
  return !!w&&!!b&&!b.pending&&(!b.last||b.last.slot!==b.used)&&integer(w.slot)&&w.slot===b.used&&
   w.index===w.slot%ids.length&&w.index>=0&&integer(w.startedAt)&&w.slot===clock(w.startedAt)&&w.endsAt===w.startedAt+duration&&
   integer(w.lv,1,150)&&w.lv===s.lv&&integer(w.banked)&&f.id===ids[w.index]&&f.maxHp===pool&&
   Number.isFinite(f.hp)&&f.hp>0&&f.hp<=pool&&Number.isFinite(f.elapsed)&&f.elapsed>=0&&f.elapsed<=duration/1000&&
   !f.dom&&!f.tame&&!f.mirror&&!f.elite&&!f.echoMeeting&&!f.riftPhase&&!f.telegraph&&FateCombat.valid(f)&&
   ['heroNext','enemyNext','petNext','petCd','bleedNext','bossNext','potionCd','shield'].every(k=>Number.isFinite(f[k]))&&
   Object.keys(skills).every(k=>Number.isFinite(f.cd?.[k]))&&['weak','stun','bleed','ward','bond'].every(k=>Number.isFinite(f.effects?.[k]))&&
   (!f.casting||(Object.hasOwn(skills,f.casting.key)&&Number.isFinite(f.casting.left)));
 }
 function restore(s,x){
  const b=x.worldBoss;if(b===undefined)return !x.fight?.worldBoss;
  if(!b||!integer(b.used)||b.pending!==null&&(!recordOk(b.pending)||b.pending.slot!==b.used||!b.pending.damage)||
    b.last!==null&&(!recordOk(b.last)||b.last.slot>b.used||!['claimed','empty','forfeit'].includes(b.last.status)||
     !integer(b.last.tier,0,4)||!Array.isArray(b.last.items)||
     (b.last.status==='claimed'?(!b.last.damage||!b.last.items.length||!WorldBossRewards.validItems(b.last.items)):b.last.items.length!==0))||
    b.last&&b.pending&&b.last.slot===b.pending.slot)return false;
  s.worldBoss={used:b.used,pending:b.pending,last:b.last};
  if(x.fight?.worldBoss){if(x.run||x.auto||x.offlineTarget||!validFight(s,x.fight))return false;s.fight=x.fight;}
  return true;
 }
 return {period,duration,ids,start,status,settle,claim,abandon:s=>close(s,false),bank,validFight,restore,
  quote:(s,i,d)=>WorldBossRewards.quote(s,i,d,s.fight?.worldBoss?.lv??(s.worldBoss?.pending?.index===i?s.worldBoss.pending.lv:s.lv))};
})();
export { WorldBoss };
