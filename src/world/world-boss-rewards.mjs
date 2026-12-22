import { gear, ITEM_LIMIT } from '../data/catalog.mjs';
import { lootPoolPick, grantBatchGear } from '../items/gear.mjs';
import { Companions } from '../pets/equipment.mjs';
import { Echo } from '../items/echo.mjs';
import { FateCatalog } from '../data/fate-candidate.mjs';
// rules
const WorldBossRewards=(()=>{
 // Actual 30-second reference bouts are reproducible in qa/world-boss-balance.mjs.
 // Thresholds depend on entry level only (never current gear/DPS, past score, or NPC standings).
 const anchors=[[1,260,460,760],[10,2000,4500,8500],[30,6000,14000,35000],[50,11000,36000,85000],[100,25000,90000,230000],[150,40000,150000,380000]];
 const materials=new Set(['cubes','armorCubes','skillCubes','powder','petPowder']);
 const material=(id,qty)=>({kind:'material',id,qty}),chest=(id,qty)=>({kind:'chest',id,qty});
 const okLevel=n=>Number.isSafeInteger(n)&&n>=1&&n<=150;
 function thresholds(lv){
  if(!okLevel(lv))return [];
  const hi=anchors.find(a=>a[0]>=lv),lo=anchors[Math.max(0,anchors.indexOf(hi)-1)];
  return [1,...[1,2,3].map(i=>Math.round(lo[i]+(hi[i]-lo[i])*(lv-lo[0])/Math.max(1,hi[0]-lo[0])))];
 }
 // tier 0 means no participation. The rest always receive the pool's base reward.
 function quote(s,index,damage,lv=s.lv){
  if(!Number.isInteger(index)||index<0||index>4||!okLevel(lv)||!Number.isFinite(damage)||damage<0)return null;
  const cut=thresholds(lv),tier=cut.filter(v=>damage>=v).length,next=cut[tier]??null;
  let items=[];
  if(tier){
   if(index===0||index===2)items=[{kind:index===0?'weapon':'equipment',qty:3,rarityFloor:Math.min(tier-1,lv>=50?3:lv>=15?2:1),fatePct:lv>=15?[0,1,1.5,2.25,3][tier]:0}];
   if(index===1){
    items=[material('cubes',1+(tier>=3?1:0)),material('armorCubes',1+(tier>=2?1:0))];
    if(tier>=3)items.push(material('powder',1));
    if(tier>=4)items.push(material('skillCubes',1));
   }
   if(index===3){
    items=[{kind:'companion',qty:1,...(lv<15?{minLevel:15}:{})}];
    if(tier>=2)items.push(material('petPowder',tier-1));
   }
   if(index===4)items=tier===1?[chest('lost',1)]:tier===2?[chest('lost',2)]:tier===3?
    (lv>=25?[chest('magic',1),chest('lost',1)]:[chest('lost',3)]):
    (lv>=85?[chest('ancient',1),chest('magic',1)]:lv>=25?[chest('magic',2)]:[chest('lost',4)]);
  }
  return {tier,next,thresholds:cut,items};
 }
 const select=(a,r)=>a[Math.min(a.length-1,Math.floor(r()*a.length))];
 const owned=(o,k)=>Object.hasOwn(o,k);
 function planGear(lv,index,t,r){
  const pool=Object.entries(gear).filter(([id,g])=>id!=='twig'&&!g.dropOnly&&!g.fate&&g.lv<=lv&&(index===0?g.slot==='weapon':g.slot!=='weapon'));
  const allSlots=[...new Set(pool.map(([,g])=>g.slot))],slots=allSlots.slice(),models=[],choice=[];
  const fates=FateCatalog.filter(x=>x.owner==='hero'&&x.level<=lv&&lv-x.level<=24&&(index===0?x.slot==='weapon':x.slot!=='weapon'));
  // At most one FATE per entire three-item pack. Do not triple the special rate.
  const signature=t.fatePct&&fates.length&&r()*100<t.fatePct?select(fates,r):null;
  for(let j=0;j<3;j++){
   if(j===0&&signature){choice.push(signature.id);if(index===2)slots.splice(slots.indexOf(signature.slot),1);continue;}
   const slot=index===0?'weapon':select(slots.length?slots:allSlots,r);
   if(index===2&&slots.includes(slot))slots.splice(slots.indexOf(slot),1);
   const p=pool.filter(([,g])=>g.slot===slot),top=p.reduce((m,[,g])=>Math.max(m,g.lv),1);
   // A modern upper-level candidate near the actual slot's most recent model;
   // never pull old Act I items at max level, or a future model at level 1.
   const band=p.filter(([,g])=>g.lv>=top-Math.min(18,Math.max(2,Math.floor(lv*.14)))).map(([id])=>id);
   let remaining=band.filter(id=>!models.includes(id));if(!remaining.length)remaining=band;
   const id=lootPoolPick(remaining,r());choice.push(id);models.push(id);
  }
  return choice;
 }
 function award(s,index,damage,rng=Math.random,lv=s.lv){
  const q=quote(s,index,damage,lv);if(!q)return null;
  if(!q.tier)return {tier:0,next:q.next,items:[]};
  const items=[];
  if(index===0||index===2){
   const reserve=Number(!!s.pendingLoot)+(s.pendingLootQueue?.length||0);
   // No partial grant; keep the saved award queued if other activity filled the reserve.
   if(reserve>5||!Number.isSafeInteger(s.itemSeq+3))return null;
   const plan=planGear(lv,index,q.items[0],rng);
   for(let j=0;j<plan.length;j++){
    const x=grantBatchGear(s,plan[j],rng,{kind:'worldBoss',lv,rarityFloor:j===0?q.items[0].rarityFloor:0,reserveAll:true});
    items.push({kind:'gear',id:x.model,qty:1,status:x.status,rarity:x.rarity});
   }
  }else{
   const deliveries=q.items.map(x=>({...x}));
   if(index===3){
    // There are no pet items below L15. New heroes keep a real L15 item to grow into;
    // never grant an endgame model, and never require owning a particular pet.
    const soft=Math.max(15,lv),pool=Object.values(Companions.models).filter(x=>x.level<=soft&&soft-x.level<=24);
    const m=select(pool,rng);deliveries[0]={kind:'companion',id:m.id,qty:1,rarity:m.rarity};
   }
   if(!deliveries.every(x=>Number.isSafeInteger((x.kind==='companion'?s.companions?.bag[x.id]||0:x.kind==='chest'?s.echo.chests[x.id]:s[x.id])+x.qty))||
    !Number.isSafeInteger(s.echo.received.chest+deliveries.filter(x=>x.kind==='chest').reduce((n,x)=>n+x.qty,0)))return null;
   for(const x of deliveries){
    if(x.kind==='companion'){const c=s.companions??=Companions.blank();c.bag[x.id]=(c.bag[x.id]||0)+x.qty;}
    else if(x.kind==='chest')for(let j=0;j<x.qty;j++)Echo.dropChest(s,x.id);
    else s[x.id]+=x.qty;
    items.push({...x,status:'kept'});
   }
  }
  return {tier:q.tier,next:q.next,items};
 }
 function validItems(a){
  return Array.isArray(a)&&a.length<=4&&a.every(x=>x&&Object.keys(x).every(k=>['kind','id','qty','rarity','status'].includes(k))&&typeof x.id==='string'&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=4&&(
   x.kind==='gear'?owned(gear,x.id)&&x.qty===1&&['kept','pending'].includes(x.status)&&Number.isInteger(x.rarity)&&x.rarity>=0&&x.rarity<=5:
   x.kind==='companion'?owned(Companions.models,x.id)&&x.qty===1&&x.status==='kept'&&x.rarity===Companions.models[x.id].rarity:
   x.kind==='material'||x.kind==='chest'?x.status==='kept'&&x.rarity===undefined&&(x.kind==='material'?materials.has(x.id):owned(Echo.chest,x.id)):false));
 }
 return Object.freeze({quote,award,thresholds,validItems});
})();
export { WorldBossRewards };
