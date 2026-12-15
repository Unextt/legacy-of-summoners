import { Companions } from '../pets/equipment.mjs';
// rules
const FateCombat=(()=>{
 let equipped,gearFor,maxHp,maxMp,Rifts,Echo;
 function bind(v){if(equipped)throw Error('Fate dependencies already bound');({equipped,gearFor,maxHp,maxMp,Rifts,Echo}=v);}
 const caps=Object.freeze({family:12,damage:18,guard:12});
 const percent=(b,k)=>Math.max(0,Math.min(caps.family,b?.[k]||0));
 function bonuses(s){
  const out={};
  for(const id of equipped(s)){
   const a=s.items?.[id],g=gearFor(id);
   if(a&&!a.broken&&g?.fate&&s.lv>=g.lv){
    const {effect,pct}=g.fate;out[effect]=Math.min(caps.family,(out[effect]||0)+pct);
   }
  }
  return out;
 }
 const blank=()=>({ordinary:0,evade:false,interrupt:false,ward:false});
 const valid=f=>f?.fate===undefined||!!(f.fate&&typeof f.fate==='object'&&!Array.isArray(f.fate)&&Object.keys(f.fate).length===4&&Number.isInteger(f.fate.ordinary)&&f.fate.ordinary>=0&&f.fate.ordinary<=4&&['evade','interrupt','ward'].every(k=>typeof f.fate[k]==='boolean'));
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
 function context(s,f,e){
  return {hp:s.hp/maxHp(s),mp:s.mp/Math.max(1,maxMp(s)),targetHp:f.hp/(f.maxHp||e.hp),elapsed:f.elapsed,
   burn:f.identityBurn>0,slow:f.identitySlow>0||f.effects.r13Frost>0||f.racial?.slow>0,
   bleed:f.effects.bleed>0,boss:Rifts.rules(s)?.boss??!!e.boss};
 }
 function raw(s,f,e,raw,own,id,skill,ordinary){
  const b=bonuses(s);if((!id||!s.companions?.worn[id])&&!Object.keys(b).length||raw<=0)return raw;
  const c={...context(s,f,e),own,pet:!!id,pet2:!!id&&id===Echo.secondaryPet(s),dual:!!s.activePet&&!!Echo.secondaryPet(s),skill:!!skill,ordinary};
  const t=(b.seriesEcho||b.evadeDamage||b.interruptDamage)?state(f):null;
  const extra=id?Companions.damage(s,id,{...c,weak:f.effects.weak>0,heavy:f.telegraph>0}):0;
  return raw*(1+Math.min(caps.damage,damagePct(b,c,t)+extra)/100);
 }
 function guard(s,f,e,dmg,magic,heavy){
  const b=bonuses(s);if(!Object.keys(b).length&&!Object.keys(s.companions?.worn||{}).length||dmg<=0)return dmg;
  const c={...context(s,f,e),magic,heavy};
  const n=Math.min(caps.guard,guardPct(b,c)+Companions.guard(s,[s.activePet,Echo.secondaryPet(s)],c));
  return n?Math.max(1,Math.floor(dmg*(1-n/100))):dmg;
 }
 function dodge(s,f){if(percent(bonuses(s),'evadeDamage'))state(f).evade=true}
 function interrupted(s,f){if(percent(bonuses(s),'interruptDamage'))state(f).interrupt=true}
 function ward(s,f,before){
  const n=percent(bonuses(s),'emergencyWard');if(!n||s.hp<=0)return 0;
  const H=maxHp(s);if(before<H*.25||s.hp>=H*.25||f.fate?.ward)return 0;
  state(f).ward=true;
  const old=f.shield;f.shield=Math.max(old,Math.ceil(H*n/100));f.effects.ward=Math.max(f.effects.ward,4);return f.shield-old;
 }
 function support(s,f,hp,shield,allowHeal=true,petId=null){
  if(s.fight!==f||s.hp<=0)return;
  const b=bonuses(s),heal=allowHeal?Math.min(12,percent(b,'healReceived')+Companions.bonus(s,petId,{petHeal:true})):0,
   ward=Math.min(12,percent(b,'shieldReceived')+Companions.bonus(s,petId,{petShield:true}));
  if(heal&&s.hp>hp)s.hp=Math.min(maxHp(s),s.hp+(s.hp-hp)*heal/100);
  if(ward&&f.shield>shield)f.shield+=Math.floor((f.shield-shield)*ward/100);
 }
 function mana(s,before){
  const n=percent(bonuses(s),'lowMpRegen');if(n&&before<maxMp(s)*.35&&s.mp>before)s.mp=Math.min(maxMp(s),s.mp+(s.mp-before)*n/100);
 }
 function leech(s){return s.fight&&s.hp>0&&s.hp<maxHp(s)*.35?percent(bonuses(s),'lowHpLeech'):0}
 return Object.freeze({bind,caps,percent,bonuses,blank,valid,state,damagePct,guardPct,raw,guard,dodge,interrupted,ward,support,mana,leech});
})();
export { FateCombat };
