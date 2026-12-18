import { enemies } from '../data/catalog.mjs';
import { dungeons } from '../data/regions.mjs';
import { Roots } from './roots.mjs';

// rules
// An optional note about a first observed defeat, not a balance modifier.
// Keep only one visible note plus the bounded list of already coached dungeons.
const DungeonRetry=(()=>{
 const pending=s=>s.dungeonRetry?.pending??null;
 const reasons=['heavy','boss','healed','rage','armor','room'];
 const object=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 function dismiss(s){
  if(!pending(s))return false;
  delete s.dungeonRetry.pending;
  return true;
 }
 function onDefeat(s,hit){
  if(!Roots.active(s))return;
  const {id,room}=s.run,f=s.fight,d=dungeons[id],e=enemies.find(e=>e.id===f?.id);
  if(!e||d.rooms[room]!==e.id||s.dungeonRetry?.seen.includes(id))return;
  const mod=Roots.modifier(s);
  // Only state actually observed in this fight can make a specific claim.
  const reason=hit==='heavy'?'heavy':e.boss?'boss':
   mod==='recover'&&f.dungeonRecovery?.phase==='healed'?'healed':
   mod==='rage'&&Roots.enraged(s)?'rage':
   mod==='bark'&&f.rootsLayers>0?'armor':'room';
  const hp=Math.max(1,Math.min(100,Math.ceil(f.hp*100/f.maxHp)));
  s.dungeonRetry={seen:[...(s.dungeonRetry?.seen??[]),id],pending:{id,room,reason,hp}};
 }
 function restore(s,raw){
  // Corrupt advice must never make an otherwise valid profile unloadable.
  if(!object(raw)||!Array.isArray(raw.seen))return;
  const seen=[...new Set(raw.seen.slice(0,3+Roots.regionalIds.length).filter(id=>typeof id==='string'&&Roots.supports(id)))];
  if(!seen.length)return;
  s.dungeonRetry={seen};
  const p=raw.pending,d=object(p)&&seen.includes(p.id)&&dungeons[p.id];
  if(!d||!Number.isInteger(p.room)||p.room<0||p.room>=d.rooms.length||
     !reasons.includes(p.reason)||!Number.isInteger(p.hp)||p.hp<1||p.hp>100)return;
  const mod=Roots.roomModifier(p.id,p.room),boss=p.room===d.rooms.length-1;
  if((boss?!['heavy','boss'].includes(p.reason):
     p.reason==='boss'||p.reason==='heavy'&&mod!=='heavy'||p.reason==='healed'&&mod!=='recover'||
     p.reason==='rage'&&mod!=='rage'||p.reason==='armor'&&mod!=='bark'))return;
  s.dungeonRetry.pending={id:p.id,room:p.room,reason:p.reason,hp:p.hp};
 }
 return Object.freeze({pending,dismiss,onDefeat,restore});
})();
export { DungeonRetry };
