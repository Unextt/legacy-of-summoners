import { FateCatalog, fateEntropy, fatePick, FateChances, fateSelectUniversal } from '../data/fate-candidate.mjs';
// rules
const Companions=(()=>{
 const slots={weapon:'Оружие',armor:'Броня',amulet:'Амулет'};
 const models=Object.fromEntries(FateCatalog.filter(x=>x.owner==='pet').map(x=>[x.id,x]));
 const blank=()=>({bag:{},worn:{}});
 const used=(c,k)=>Object.values(c.worn).filter(x=>Object.values(x).includes(k)).length;
 const obj=x=>x&&typeof x==='object'&&!Array.isArray(x);
 function valid(s,c){
  if(!obj(c)||!obj(c.bag)||!obj(c.worn))return false;
  for(const [k,n] of Object.entries(c.bag))if(!Object.hasOwn(models,k)||!Number.isSafeInteger(n)||n<1)return false;
  for(const [id,q] of Object.entries(c.worn)){
   if(!Object.hasOwn(s.pets,id)||!obj(q))return false;
   for(const [slot,k] of Object.entries(q)){
    if(typeof k!=='string'||!Object.hasOwn(models,k)||models[k].slot!==slot||!c.bag[k]||s.lv<models[k].level)return false;
   }
  }
  return Object.keys(c.bag).every(k=>used(c,k)<=c.bag[k]);
 }
 function change(s,id,slot,k){
  const c=s.companions;
  if(!c||s.fight||s.run||!Object.hasOwn(s.pets,id)||!Object.hasOwn(slots,slot))return false;
  const old=c.worn[id]?.[slot];
  if(k==='off'){
   if(!old)return false;
   delete c.worn[id][slot];if(!Object.keys(c.worn[id]).length)delete c.worn[id];
  }else{
   if(!Object.hasOwn(models,k)||models[k].slot!==slot||old===k||s.lv<models[k].level||!(c.bag[k]>used(c,k)))return false;
   (c.worn[id]??={})[slot]=k;
  }
  return true;
 }
 function legacyDrop(s,source,lv,event,seq,level,luck){
  if(!Object.hasOwn(FateChances,source)||level>lv+14||!Number.isSafeInteger(seq)||seq<1)return null;
  const roll=salt=>fateEntropy(s,source,lv,event,seq,'comp-'+salt);
  if(roll('chance')>=FateChances[source]*Math.max(1,Math.min(1.12,luck)))return null;
  return fatePick(FateCatalog,source,lv,'pet',roll('item'));
 }
 function grant(s,source,lv,event,seq,level=s.lv,luck=1,universal=false){
  const item=universal?fateSelectUniversal(s,source,lv,event,seq,level,luck,'pet'):legacyDrop(s,source,lv,event,seq,level,luck);
  if(!item)return null;
  const c=s.companions??=blank();
  c.bag[item.id]=Math.min(Number.MAX_SAFE_INTEGER,(c.bag[item.id]||0)+1);
  return item;
 }
 const list=(s,id)=>Object.values(s.companions?.worn[id]||{}).map(k=>models[k]);
 function bonus(s,id,conditions,cap=12){
  let sum=0;
  for(const a of list(s,id))if(a&&conditions[a.effect])sum+=a.pct;
  return Math.min(cap,sum);
 }
 function damage(s,id,c){
  return bonus(s,id,{petSkillDamage:c.skill,petHighHpDamage:c.hp>.8,petFrostDamage:c.slow,petBleedDamage:c.bleed,
   petExecute:c.targetHp<.3,petWeakDamage:c.weak,petBurnDamage:c.burn,petTelegraphDamage:c.heavy,
   petBossDamage:c.boss,petLongFightDamage:c.elapsed>=20,petDualDamage:c.dual});
 }
 function guard(s,ids,c){
  // The main guardian has full effect. The secondary slot is half-strength;
  // putting on two pieces or taking both companions cannot exceed 6%.
  return Math.min(6,ids.reduce((n,id,i)=>n+(id?bonus(s,id,{petLowHpGuard:c.hp<.35,petMagicGuard:c.magic,
   petTelegraphGuard:c.heavy,petBossGuard:c.boss,petLongFightGuard:c.elapsed>=20})*(i===0?1:.5):0),0));
 }
 return Object.freeze({slots,models,blank,used,valid,change,grant,list,bonus,damage,guard});
})();
export { Companions };
