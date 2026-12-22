import { Companions } from '../pets/equipment.mjs';
import { fateEntropy } from '../data/fate-candidate.mjs';
// rules
const arenaDeps={};
const FateCombat=(()=>{
 let equipped,gearFor,maxHp,maxMp,Rifts,Echo,vfxEvent,markBattleCue;
 function bind(v){if(equipped)throw Error('Fate dependencies already bound');({equipped,gearFor,maxHp,maxMp,Rifts,Echo,vfxEvent,markBattleCue}=v); arenaDeps.equipped=equipped;arenaDeps.gearFor=gearFor;}
 // event, predicate, result, cooldown (seconds), percentage multiplier,
 // optional intrinsic chance, number of periodic hits
 const rule=(event,condition,kind,interval,scale=1,chance=1,ticks=0)=>Object.freeze({event,condition,kind,interval,scale,chance,ticks});
 const effects=Object.freeze({
  lowHpLeech:rule('hit','lowHealth','leech',4,3),
  burnDamage:rule('hit','crit','fire',4,2,1,3),
  frostDamage:rule('hit','slow','frost',5,2),
  lowMpDamage:rule('hit','basicLowMana','spark',4,2,.30),
  bleedDamage:rule('hit','physicalCrit','poison',4,3,1,4),
  interruptDamage:rule('interrupt','always','mana',5,.5),
  executeDamage:rule('hit','execute','strike',5,3),
  petSkillDamage:rule('petHit','skill','strike',5,3),
  lowHpDamage:rule('hit','lowHealth','strike',5,3),
  bossSkillDamage:rule('hit','bossSkill','spark',5,3),
  longFightDamage:rule('hit','long','strike',8,3),
  highMpDamage:rule('hit','basicHighMana','spark',4,2,.30),
  lowHpGuard:rule('guard','lowHealth','ward',9),
  healReceived:rule('heal','always','ward',8,.55),
  shieldReceived:rule('shield','always','mana',7,.5),
  lowMpRegen:rule('cast','lowMana','mana',8,.7),
  emergencyWard:rule('wound','cross25','ward',0),
  magicGuard:rule('guard','magic','ward',9),
  telegraphGuard:rule('guard','heavy','ward',8),
  longFightGuard:rule('guard','long','ward',11),
  bossGuard:rule('guard','boss','ward',10),
  highHpDamage:rule('hit','highHealth','strike',5,2.5),
  evadeDamage:rule('evade','always','tempo',5,.08),
  seriesEcho:rule('hit','thirdBasic','spark',3,2),
  dualPetDamage:rule('petHit','second','strike',4,2.5),
  petHighHpDamage:rule('petHit','highHealth','strike',5,2.5),
  petFrostDamage:rule('petHit','slow','frost',6,2),
  petHeal:rule('petHeal','always','ward',8,.55),
  petBleedDamage:rule('petHit','bleed','poison',5,3,1,4),
  petExecute:rule('petHit','execute','strike',6,3),
  petWeakDamage:rule('petHit','weak','strike',5,2.5),
  petBurnDamage:rule('petHit','burn','fire',5,2,1,3),
  petTelegraphDamage:rule('petHit','telegraph','strike',5,3),
  petBossDamage:rule('petHit','boss','strike',6,3),
  petLongFightDamage:rule('petHit','long','strike',8,3),
  petShield:rule('petShield','always','mana',7,.5),
  petLowHpGuard:rule('guard','lowHealth','ward',9),
  petMagicGuard:rule('guard','magic','ward',9),
  petTelegraphGuard:rule('guard','heavy','ward',8),
  petBossGuard:rule('guard','boss','ward',10),
  petLongFightGuard:rule('guard','long','ward',11),
  petDualDamage:rule('petHit','dual','pair',5,.08)
 });
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const extraHealing=new WeakMap();
 const healed=f=>extraHealing.get(f)||0;
 const sourceTypes=['hero','pet','pet2'];
 const dotTypes=['fire','poison'];
 const damageKinds=['spark','frost','strike',...dotTypes];
 const describe=(a,secondary=false)=>{
  if(!a||!Object.hasOwn(effects,a.effect)||!Number.isFinite(a.pct))return null;
  const r=effects[a.effect],petGuard=a.effect.startsWith('pet')&&r.event==='guard';
  const magnitude=Math.round((petGuard?Math.min(6,a.pct*(secondary?.5:1)):a.pct*r.scale)*100)/100;
  return {...r,pct:a.pct,magnitude,seconds:magnitude,chancePct:r.chance*100,cooldown:r.interval,duration:r.kind==='ward'?4:r.ticks};
 };
 const legacyValid=f=>f?.fate===undefined||(obj(f.fate)&&Object.keys(f.fate).length===4&&Number.isInteger(f.fate.ordinary)&&f.fate.ordinary>=0&&f.fate.ordinary<=4&&['evade','interrupt','ward'].every(k=>typeof f.fate[k]==='boolean'));
 const around=(n,max)=>Number.isFinite(n)&&n>=0&&n<=max;
 function valid(f){
  if(!legacyValid(f))return false;
  const p=f?.fateProc;if(p===undefined)return true;
  const t=f.elapsed;
  return obj(p)&&Object.keys(p).length===7&&obj(p.cd)&&obj(p.dots)&&[0,1,2].includes(p.basic)&&typeof p.ward==='boolean'&&
   Number.isSafeInteger(p.roll)&&p.roll>=0&&p.roll<0x100000000&&around(p.offense,t+1)&&around(p.support,t+1)&&
   Object.entries(p.cd).every(([key,v])=>Object.hasOwn(effects,key)&&around(v,t+effects[key].interval))&&
   Object.entries(p.dots).every(([kind,d])=>dotTypes.includes(kind)&&obj(d)&&Object.keys(d).length===5&&
     Object.hasOwn(effects,d.effect)&&effects[d.effect].kind===kind&&sourceTypes.includes(d.source)&&
     around(d.next,t+1)&&Number.isSafeInteger(d.left)&&d.left>=1&&d.left<=effects[d.effect].ticks&&
     Number.isSafeInteger(d.power)&&d.power>=1&&d.power<=100000000);
 }
 const state=f=>f.fateProc??={cd:{},dots:{},basic:0,ward:f.fate?.ward===true,roll:0,offense:0,support:0};
 function setModel(out,a,source){
  if(!a)return;
  const d=describe(a,source==='pet2');if(!d)return;
  if((out[a.effect]?.magnitude??-1)<d.magnitude)out[a.effect]={...d,effect:a.effect,source};
 }
 function candidates(s,event,id){
  const out=Object.create(null),secondary=Echo.secondaryPet(s);
  // Worn hero pieces are also eligible for companion-directed hero set bonuses.
  if(!['petHeal','petShield'].includes(event))for(const item of equipped(s)){
   const a=s.items?.[item],g=gearFor(item);
   if(a&&!a.broken&&g?.fate&&s.lv>=g.lv&&effects[g.fate.effect].event===event)setModel(out,g.fate,event==='petHit'?(id===secondary?'pet2':'pet'):'hero');
  }
  const slots=event==='guard'?[s.activePet,secondary]:['petHit','petHeal','petShield'].includes(event)?[id]:[];
  for(const p of slots){
   if(!p||![s.activePet,secondary].includes(p))continue;
   for(const a of Companions.list(s,p))if(a&&effects[a.effect].event===event)setModel(out,a,p===secondary?'pet2':'pet');
  }
  return out;
 }
 function matches(cond,c,p){
  switch(cond){
   case 'always':return true;
   case 'lowHealth':return c.hp<.35;
   case 'highHealth':return c.hp>.80;
   case 'crit':return c.crit;
   case 'physicalCrit':return c.crit&&!c.magic;
   case 'slow':return c.slow;
   case 'bleed':return c.bleed;
   case 'weak':return c.weak;
   case 'burn':return c.burn;
   case 'skill':return c.skill;
   case 'bossSkill':return c.boss&&c.skill;
   case 'boss':return c.boss;
   case 'long':return c.elapsed>=20;
   case 'cross25':return c.beforeHp>=.25&&c.hp<.25&&!p.ward;
   case 'magic':return c.magic;
   case 'heavy':return c.heavy;
   case 'execute':return c.targetHp<.30;
   case 'telegraph':return c.telegraph;
   case 'lowMana':return c.mp<.35;
   case 'basicLowMana':return c.ordinary&&c.mp<.35;
   case 'basicHighMana':return c.ordinary&&c.mp>.80;
   case 'thirdBasic':return c.thirdBasic;
   case 'second':return c.second&&c.dual;
   case 'dual':return c.dual;
   default:return false;
  }
 }
 function hitPacket(s,f,n,source,effect,kind,periodic=false){
  if(f.hp<=0||n<=0)return 0;
  // A proc is based on the already-mitigated parent hit. Do not feed it back
  // through base-hit callbacks (crit/leech/family counters/armor layers/RNG).
  const amount=Math.min(f.hp,n);f.hp-=amount;
  if(source!=='hero'){
   const id=source==='pet2'?Echo.secondaryPet(s):s.activePet;
   if(id)(f.echoDamage??={})[id]=(f.echoDamage[id]||0)+amount;
  }
  vfxEvent(s,f,periodic?'bleed':'hit',{source,target:'enemy',amount,magic:kind!=='strike'&&kind!=='poison',crit:false,skillId:'fate:'+effect});
  return amount;
 }
 function apply(s,f,r,c,p){
  const {kind,magnitude,source,effect}=r;
  if(damageKinds.includes(kind)){
   const power=Math.min(100000000,Math.floor(c.dealt*magnitude/100/(r.ticks||1)));
   if(power<=0||f.hp<=0)return false;
   if(r.ticks){
    const old=p.dots[kind];if(old&&old.power>power)return false;
    p.dots[kind]={power,left:r.ticks,next:old?.next??f.elapsed+1,source,effect};
   }else{
    hitPacket(s,f,power,source,effect,kind);
    if(kind==='frost'&&f.hp>0)f.enemyNext=Math.min(3599,f.enemyNext+(c.boss?.35:.75));
   }
  }else if(kind==='ward'){
   const amount=Math.ceil(maxHp(s)*magnitude/100);if(f.shield>=amount)return false;
   const before=f.shield;f.shield=amount;f.effects.ward=4;
   if(r.event==='guard'||r.event==='wound')vfxEvent(s,f,'shield',{source,target:'hero',amount:amount-before,skillId:'fate:'+effect});
  }else if(kind==='mana'){
   const limit=maxMp(s);if(s.mp>=limit)return false;
   s.mp=Math.min(limit,s.mp+limit*magnitude/100);
  }else if(kind==='leech'){
   const H=maxHp(s),n=Rifts.heal(s,Math.min(c.dealt*magnitude/100,H*.03,H-s.hp));if(n<=0)return false;
   const before=s.hp;s.hp=Math.min(H,s.hp+n);extraHealing.set(f,healed(f)+s.hp-before);
   vfxEvent(s,f,'heal',{source,target:'hero',amount:n,skillId:'fate:'+effect});
  }else if(kind==='tempo'||kind==='pair'){
   const field=kind==='tempo'?'heroNext':source==='pet2'?'petNext':'echoSecondNext';
   const left=f[field]??(field==='echoSecondNext'?2:0);
   if(!Number.isFinite(left)||left<=0)return false;
   f[field]=Math.max(0,left-magnitude);
  }else return false;
  return true;
 }
 function run(s,f,event,signal={}){
  if(s.fight!==f||f.tame||s.hp<=0||f.hp<=0)return false;
  const mods=candidates(s,event,signal.id);if(!Object.keys(mods).length)return false;
  const p=state(f),H=maxHp(s),M=Math.max(1,maxMp(s)),secondary=Echo.secondaryPet(s);
  const c={elapsed:f.elapsed,hp:s.hp/H,mp:s.mp/M,slow:f.identitySlow>0||f.effects.r13Frost>0||f.racial?.slow>0,
   bleed:f.effects.bleed>0,weak:f.effects.weak>0,burn:f.identityBurn>0||!!p.dots.fire,telegraph:f.telegraph>0,
   second:!!signal.id&&signal.id===secondary,dual:!!s.activePet&&!!secondary,...signal};
  if(event==='hit'&&c.ordinary&&mods.seriesEcho){p.basic=(p.basic+1)%3;c.thirdBasic=p.basic===0;}
  // Distinct elemental/status procs supersede generic extra strikes on a
  // shared hit; armor chooses the strongest relevant shield.
  const rank=['fire','poison','frost','spark','pair','leech','strike','ward','mana','tempo'];
  const options=Object.values(mods).filter(r=>matches(r.condition,c,p)).sort((a,b)=>rank.indexOf(a.kind)-rank.indexOf(b.kind)||b.magnitude-a.magnitude||a.effect.localeCompare(b.effect,'en'));
  const timing=event==='hit'||event==='petHit'?'offense':'support';
  if(event!=='wound'&&p[timing]>f.elapsed)return false;
  for(const r of options){
   if((p.cd[r.effect]||0)>f.elapsed)continue;
   if(r.chance<1){
    const roll=fateEntropy(s,'fate-proc',s.lv,f.id+':'+f.elapsed,p.roll,r.effect);
    p.roll=(p.roll+1)>>>0;if(roll>=r.chance)continue;
   }
   if(event==='wound')p.ward=true;
   if(!apply(s,f,r,c,p))continue;
   if(event!=='wound'){p.cd[r.effect]=f.elapsed+r.interval;p[timing]=f.elapsed+.75;}
   markBattleCue(s,'fate',r.effect);
   return true;
  }
  return false;
 }
 function hit(s,f,e,{own,id,magic,ordinary,skill,crit,dealt,targetHp}){
  if(dealt<=0||!own&&!id)return false;
  return run(s,f,own?'hit':'petHit',{id,magic,ordinary,skill,crit,dealt,targetHp,boss:!!(f.dom||(Rifts.rules(s)?.boss??e?.boss))});
 }
 function hurt(s,f,e,before,magic,heavy){
  if(before<=s.hp)return;
  const c={beforeHp:before/maxHp(s),magic,heavy,boss:!!(f.dom||(Rifts.rules(s)?.boss??e?.boss))};
  if(run(s,f,'wound',c))return;
  run(s,f,'guard',c);
 }
 function support(s,f,hp,shield,allowHeal=true,id=null){
  const healed=allowHeal&&s.hp>hp,shielded=f.shield>shield;
  // Qualify on the original action, not the ward/heal generated by FATE.
  if(healed){if(id)run(s,f,'petHeal',{id});run(s,f,'heal');}
  if(shielded){if(id)run(s,f,'petShield',{id});run(s,f,'shield');}
 }
 function advance(s,f){
  const p=f.fateProc;if(!p)return false;
  for(const kind of dotTypes){
   const d=p.dots[kind];if(!d||d.next>f.elapsed+1e-8)continue;
   hitPacket(s,f,d.power,d.source,d.effect,kind,true);
   if(--d.left<=0)delete p.dots[kind];else d.next+=1;
   if(f.hp<=0)return true;
  }
  return false;
 }
 const clearDots=f=>{if(f.fateProc)f.fateProc.dots={};};
 return Object.freeze({effects,describe,bind,valid,hit,hurt,support,advance,clearDots,healed,
  cast:(s,f)=>run(s,f,'cast'),dodge:(s,f)=>run(s,f,'evade'),interrupted:(s,f)=>run(s,f,'interrupt')});
})();
// Simulated PvP keeps its original, independently balanced item arithmetic.
const FateArenaLegacy=(()=>{
 const caps=Object.freeze({family:12,damage:18,guard:12});
 const percent=(b,k)=>Math.max(0,Math.min(caps.family,b?.[k]||0));
 function bonuses(s){
  const out={};
  for(const id of arenaDeps.equipped(s)){
   const a=s.items?.[id],g=arenaDeps.gearFor(id);
   if(a&&!a.broken&&g?.fate&&s.lv>=g.lv){
    const {effect,pct}=g.fate;out[effect]=Math.min(caps.family,(out[effect]||0)+pct);
   }
  }
  return out;
 }
 const blank=()=>({ordinary:0,evade:false,interrupt:false,ward:false});
 const state=f=>f.fate??=blank();
 function damagePct(b,c,t){
  if(!b||!Object.keys(b).length)return 0;
  let n=0;const add=(k,cond)=>{if(cond)n+=percent(b,k)};
  if(c.own){
   add('burnDamage',c.burn);add('frostDamage',c.slow);add('bleedDamage',c.bleed);
   add('lowHpDamage',c.hp<.35);add('highHpDamage',c.hp>.80);add('executeDamage',c.targetHp<.30);
   add('longFightDamage',c.elapsed>=20);add('lowMpDamage',c.skill&&c.mp<.35);
   add('highMpDamage',c.skill&&c.mp>.80);add('bossSkillDamage',c.skill&&c.boss);
   if(t&&t.evade){add('evadeDamage',true);t.evade=false}
   if(t&&t.interrupt&&c.skill){add('interruptDamage',true);t.interrupt=false}
   if(t&&c.ordinary&&percent(b,'seriesEcho')){t.ordinary=(t.ordinary+1)%3;add('seriesEcho',t.ordinary===0)}
  }else if(c.pet){
   add('petSkillDamage',c.skill);add('dualPetDamage',c.pet2&&c.dual);
  }
  return Math.min(caps.damage,n);
 }
 function guardPct(b,c){let n=0;const add=(k,cond)=>{if(cond)n+=percent(b,k)};
  add('lowHpGuard',c.hp<.35);add('magicGuard',c.magic);add('telegraphGuard',c.heavy);
  add('longFightGuard',c.elapsed>=20);add('bossGuard',c.boss);
  return Math.min(caps.guard,n);
 }
 return Object.freeze({percent,bonuses,state,damagePct,guardPct});
})();
export { FateCombat, FateArenaLegacy };
