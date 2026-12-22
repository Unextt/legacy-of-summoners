import { ArtifactRules } from '../data/artifacts.mjs';
import { Talent } from '../skills/mastery.mjs';
import { gearFor, stoneTypes, gear, ITEM_LIMIT, rankSets, gearModel } from '../data/catalog.mjs';
import { stoneValue, stoneCanSocket } from '../items/stones.mjs';
import { affixes, equipped, blankItem } from '../data/equipment.mjs';
import { skills, paths, practiceSavings } from '../data/skills.mjs';
import { canLearn } from '../characters/profession.mjs';
import { racialSkill } from '../skills/racial.mjs';
import { City } from '../quests/city.mjs';
import { maxHp, maxMp } from '../characters/stats.mjs';
import { note, heroReaction } from '../core/profile.mjs';
// rules
// Additional sharpening value only at milestones; applies equally to legacy items.
const sharpeningSteps=(a,g)=>a.plus+(g.lv>=20?[0,1,2,4,6][Math.min(4,Math.floor(a.plus/5))]:0);
// Accessories get a gentler stat step than weapons and protective gear.
const sharpenedSlots=Object.freeze({
 weapon:['atk',3,.025], armor:['def',1,.018], head:['def',1,.018], feet:['def',1,.018],
 ring:['atk',1,.012], belt:['hp',1,.005]
});
const sharpeningSpec=g=>Object.hasOwn(sharpenedSlots,g?.slot)?sharpenedSlots[g.slot]:null;
const itemBonus=(s,k,stat)=>{const a=s.items?.[k],g=gearFor(k);if(!a||!g||a.broken)return 0;let v=(g[stat]||0)+(affixes[a.affix]?.[stat]||0);if(g[stat]||stat==='atk'&&g.slot==='weapon')v+=(a.grade-1)*Math.max(1,Math.floor((g[stat]||0)*.12));const f=sharpeningSpec(g);if(f&&stat===f[0])v+=sharpeningSteps(a,g)*Math.max(f[1],Math.round((g[stat]||0)*f[2]));for(const st of a.stones){const t=stoneTypes[st];if(t?.stat===stat)v+=stoneValue(st,g.rank);}return v+rarityBonus(a,g,stat);};
const dropQuality=new WeakMap();
const rarityNames=['Обычный','Необычный','Редкий','Эпический','Легендарный','Мифический'];
const rarityColors=['#a1a5ac','#62bb79','#65a5ef','#b785ec','#e7b34f','#f06d71'];
const rarityValid=q=>Number.isInteger(q)&&q>=0&&q<=5;
const rarityOf=(a,g)=>rarityValid(a?.rarity)?a.rarity:g?.dropOnly?4:a?.affix&&a.affix!=='plain'?1:0;
// Equipment quality is conditional on an existing equipment drop. Move only the
// upper tail; common/uncommon/rare and the number of drops are unchanged.
function rollRarity(roll,e,g){
 const lv=e.lv,rich=!!(e.boss||e.elite||['elite','boss','dungeon','rift','chest'].includes(e.kind)),luck=Math.max(1,Math.min(1.12,e.luck||1));
 const upper=e.relevant===false?(lv>=80||e.boss&&lv>=50?.015:0):lv>=80||rich&&lv>=50?.015:rich&&lv>=15?.01:lv>=25?.005:0;
 const mythic=lv<25||e.relevant===false?0:rich?(lv>=80?.007:lv>=50?.005:.003):(lv>=80?.003:lv>=50?.002:.0015);
 const q=roll<.45?0:roll<.75?1:roll<.92?2:mythic>0&&roll>=1-mythic*luck?5:upper>0&&roll>=1-upper*luck?4:3;
 return Math.max(q,g.dropOnly?4:0);
}
const rates=[0,.04,.08,.12,.17,.22],sales=[1,1.10,1.25,1.45,1.70,2];
const pools={weapon:['atk','accuracy','attackSpeed','castSpeed'],ring:['atk','hp','accuracy','attackSpeed','castSpeed'],armor:['def','hp','evasion'],head:['def','hp','accuracy','castSpeed'],feet:['def','hp','evasion','attackSpeed'],belt:['def','hp','evasion','castSpeed']};
const traitRates={accuracy:.4,evasion:.22,attackSpeed:.35,castSpeed:.45},traitCaps={accuracy:15,evasion:12,attackSpeed:15,castSpeed:20};
function quality(a,g){return Number.isInteger(a?.rarity)&&a.rarity>=0&&a.rarity<=5?a.rarity:g?.dropOnly?4:a?.affix&&a.affix!=='plain'?1:0;}
function rarityIncrement(a,g,stat){const q=quality(a,g),b=g?.[stat]||0;if(!q||!b)return 0;let last=0;for(let i=1;i<=q;i++){const old=i>=2?Math.max(1,Math.floor(b*[0,0,.02,.04,.06,.08][i])):0;const rate=rates[i]*(g.rank===1?.60:g.rank===2?.8:1)*(stat==="def"?.65:1);last=Math.max(old,Math.round(b*rate*100)/100,i===1?.5:Math.round((last+.25)*100)/100);}return last;}
function proposedSale(a,g){return a&&g?Math.max(1,Math.floor(g.price*(a.broken?.1:.25)*sales[quality(a,g)]+a.plus*g.rank*5+1e-8)):0;}
function rollProperties(q,slot,rng){if(!Number.isInteger(q)||q<1||q>5||!pools[slot])return {};let avail=pools[slot].slice(),out={};let count=q>=2&&avail.length>1&&rng()<.5?2:1,remaining=q;for(let i=0;i<count;i++){const k=avail.splice(Math.min(avail.length-1,Math.floor(rng()*avail.length)),1)[0];const pts=i===count-1?remaining:1+Math.min(remaining-(count-i),Math.floor(rng()*(remaining-(count-i)+1)));out[k]=pts;remaining-=pts;}return out;}
function cleanProperties(raw,q,slot){if(!Number.isInteger(q)||q<1||q>5||!pools[slot]||!raw||typeof raw!=='object'||Array.isArray(raw))return {};const ks=Object.keys(raw);if(ks.some(k=>!pools[slot].includes(k)||!Number.isInteger(raw[k])||raw[k]<1)||ks.reduce((n,k)=>n+raw[k],0)>q)return {};return Object.fromEntries(ks.map(k=>[k,raw[k]]));}
const rarityBonus=rarityIncrement;
// Instance rolls never read combat RNG or reroll on deserialization.
const Loot32=(()=>{
 const R=ArtifactRules;
 function random(seed){
  let x=2166136261;
  for(const c of String(seed))x=Math.imul(x^c.charCodeAt(0),16777619);
  return ()=>{x=(x+0x6d2b79f5)|0;let t=Math.imul(x^x>>>15,1|x);t^=t+Math.imul(t^t>>>7,61|t);return ((t^t>>>14)>>>0)/4294967296};
 }
 const size=(a,g)=>rarityOf(a,g);
 const value=(a,g,l,index=a.lines?.findIndex(x=>x.key===l.key))=>R.amount(g,l.key,size(a,g),l.roll,index===0);
 const available=(g,keys)=>R.pools[g.slot].filter(k=>k!==g.profile&&!keys.includes(k));
 function choose(g,keys,rng,family){
  let pool=available(g,keys);
  const target=pool.filter(k=>R.stats[k].family===family);
  if(target.length&&rng()<.72)pool=target;
  return pool[Math.floor(rng()*pool.length)];
 }
 function seedItem(a,g,seed){
  if(a.lines!==undefined)return false;
  const rng=random(seed),lines=[];
  for(let i=0;i<size(a,g);i++)lines.push({key:choose(g,lines.map(x=>x.key),rng),roll:60+Math.floor(rng()*41)});
  a.lines=lines;a.temper=0;return true;
 }
 function validLines(a,g,lines){
  if(!Array.isArray(lines)||lines.length!==size(a,g)||lines.length>5)return false;
  const keys=[];
  for(const l of lines){
   if(!l||!available(g,keys).includes(l.key)||!Number.isInteger(l.roll)||l.roll<60||l.roll>100)return false;
   keys.push(l.key);
  }
  return true;
 }
 const hasLine=(a,index)=>Array.isArray(a.lines)&&Number.isInteger(index)&&index>=0&&index<a.lines.length;
 function canReforgeLine(a,index,mode){
  return hasLine(a,index)&&(mode==='roll'||a.replaceLine===undefined||a.replaceLine===index);
 }
 // The previous test build used one field for two actions. Only a paid
 // proposal with a changed property type proves which action was used.
 function migrateReforge(a){
  const i=a.reforgeLine;
  if(i===undefined)return;
  if(a.proposal&&a.proposal[i].key!==a.lines[i].key)a.replaceLine=i;
  delete a.reforgeLine;
 }
 function valid(a,g){
  const validLock=i=>hasLine(a,i)&&Number.isSafeInteger(a.temper)&&a.temper>0;
  if(a.reforgeLine!==undefined&&(a.replaceLine!==undefined||!validLock(a.reforgeLine)||
    a.proposal&&a.lines.some((l,i)=>i!==a.reforgeLine&&(l.key!==a.proposal[i]?.key||l.roll!==a.proposal[i]?.roll))))return false;
  if(a.replaceLine!==undefined&&(!validLock(a.replaceLine)||a.proposal&&(
    a.lines.some((l,i)=>i!==a.replaceLine&&l.key!==a.proposal[i]?.key)||
    a.lines.filter((l,i)=>l.key!==a.proposal[i]?.key||l.roll!==a.proposal[i]?.roll).length>1)))return false;
  if(a.proposal!==undefined&&(a.broken||a.awaken?.pending||!size(a,g)))return false;
  if(a.lines===undefined)return (a.temper===undefined||Number.isSafeInteger(a.temper)&&a.temper>0)&&
   (a.proposal===undefined||a.temper>0&&validLines(a,g,a.proposal));
  return a.affix==='plain'&&!Object.keys(a.mastery||{}).length&&rarityValid(a.rarity)&&validLines(a,g,a.lines)&&
   Number.isSafeInteger(a.temper)&&a.temper>=0&&(a.proposal===undefined||a.temper>0&&validLines(a,g,a.proposal));
 }
 function item(a,g,k){
  if(!a||a.broken||!g)return 0;
  const l=a.lines?.find(x=>x.key===k);
  return (g.profile===k?R.signature(g):0)+(l?value(a,g,l):0);
 }
 function totals(s){
  const raw={},counts={};
  for(const id of equipped(s)){
   const a=s.items[id],g=gearFor(id);if(!a||a.broken||!g)continue;
   if(g.profile)raw[g.profile]=(raw[g.profile]||0)+R.signature(g);
   for(const l of a.lines||[])raw[l.key]=(raw[l.key]||0)+value(a,g,l);
   if(g.family)counts[g.family]=(counts[g.family]||0)+1;
  }
  for(const id of Object.keys(counts))for(const t of R.catalog[id].tiers)if(counts[id]>=t.count)raw[t.stat]=(raw[t.stat]||0)+t.value;
  return raw;
 }
 function stat(s,k,lines=totals(s)){const {softCap,cap}=R.stats[k],raw=lines[k]||0;return cap===null?R.round(raw):Math.min(cap,R.round(Math.min(raw,softCap)+Math.max(0,raw-softCap)*.5));}
 function quote(s,id,mode,index=0,locks=[],family='any'){
  const a=s.items?.[id],g=gearFor(id);
  if(!g||!a||!s.owned.includes(id)||s.fight||s.run||a.broken||a.proposal||a.awaken?.pending||
   !['swap','roll'].includes(mode)||!Array.isArray(locks)||locks.length||!canReforgeLine(a,index,mode)||!size(a,g)||
   gearModel(id)==='twig'||family!=='any'&&(mode==='roll'||!Object.hasOwn(R.families,family))||a.temper>=Number.MAX_SAFE_INTEGER)return null;
  const pool=available(g,a.lines.map(l=>l.key));
  if(mode==='swap'&&(!pool.length||family!=='any'&&!pool.some(k=>R.stats[k].family===family)))return null;
  const scale=(1+Math.min(8,a.temper||0)*.125)*(family==='any'?1:1.55);
  const gold=Math.ceil((45+g.rank*35)*(1+.22*size(a,g))*scale*(mode==='roll'?.8:1));
  return {gold,count:1,mat:g.slot==='weapon'?'cubes':'armorCubes'};
 }
 function offer(s,id,mode,index=0,locks=[],family='any'){
  const p=quote(s,id,mode,index,locks,family);if(!p||s.gold<p.gold||s[p.mat]<p.count)return false;
  const a=s.items[id],g=gearFor(id),rng=random([s.name,id,a.temper||0,g.lv,mode,index,'',family].join('|'));
  const proposal=a.lines.map(l=>({...l}));
  const key=mode==='roll'?proposal[index].key:choose(g,a.lines.map(l=>l.key),rng,family);
  let roll=60+Math.floor(rng()*41);
  if(mode==='roll'&&roll===proposal[index].roll)roll=60+(roll-59)%41;
  proposal[index]={key,roll};
  if(!validLines(a,g,proposal))return false;
  s.gold-=p.gold;s[p.mat]-=p.count;
  if(mode==='swap')a.replaceLine=index;
  a.temper=(a.temper||0)+1;a.proposal=proposal;return true;
 }
 // An exact key costs the same resources as one ordinary swap plus two
 // marks. Its value and the persisted decision use the ordinary proposal.
 const exactLevel=135,exactMarks=2;
 function exactKeys(s,id,index){
  const a=s.items?.[id],g=gearFor(id);
  if(!Number.isInteger(index)||!g||g.lv<exactLevel||!a?.lines||!valid(a,g)||!quote(s,id,'swap',index))return [];
  return available(g,a.lines.map(l=>l.key));
 }
 function exactQuote(s,id,index,key){
  if(!exactKeys(s,id,index).includes(key))return null;
  return {...quote(s,id,'swap',index),marks:exactMarks};
 }
 function exactOffer(s,id,index,key){
  const cost=exactQuote(s,id,index,key),marks=s.rifts?.legendMarks??0;
  if(!cost||!Number.isInteger(marks)||marks<cost.marks||marks>4||s.gold<cost.gold||s[cost.mat]<cost.count)return false;
  const a=s.items[id],g=gearFor(id);
  const rng=random([s.name,id,a.temper,g.lv,'exact',index,key].join('|'));
  const proposal=a.lines.map((l,i)=>i===index?{key,roll:60+Math.floor(rng()*41)}:{...l});
  if(!validLines(a,g,proposal))return false;
  s.gold-=cost.gold;s[cost.mat]-=cost.count;s.rifts.legendMarks-=cost.marks;
  a.replaceLine=index;a.temper++;a.proposal=proposal;return true;
 }
 function decide(s,id,accept){
  const a=s.items[id];if(s.run||s.fight||!s.owned.includes(id)||!a?.proposal||typeof accept!=='boolean')return false;
  if(accept){a.lines=a.proposal;a.affix='plain';a.mastery={};}
  delete a.proposal;syncUp(s);return true;
 }
 return Object.freeze({...R,seedItem,value,valid,migrateReforge,item,stat,totals,quote,offer,decide,exactLevel,exactMarks,exactKeys,exactQuote,exactOffer});
})();

function masteryRoll(q,g,roll,seq,k){let n=(Math.floor(roll*4294967296)^Math.imul(seq,2654435761))>>>0;for(const c of k)n=(Math.imul(n,16777619)^c.charCodeAt(0))>>>0;return rollProperties(q,g.slot,()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296;});}
function masteryItem(a,g,stat){return !a||!g||a.broken?0:(cleanProperties(a.mastery,rarityOf(a,g),g.slot)[stat]||0)*g.rank*(traitRates[stat]??(stat==='atk'?1:stat==='def'?.5:5));}
function masterySources(s,stat){if(Object.hasOwn(traitCaps,stat)){const raw=equipped(s).reduce((n,k)=>n+masteryItem(s.items[k],gearFor(k),stat),0),cap=traitCaps[stat];return {raw,cap,applied:Math.min(cap,raw)};}const ids=equipped(s).filter(k=>!s.items[k]?.broken),base=(stat==='atk'?10+(s.lv-1)*4:stat==='def'?s.lv-1:100+(s.lv-1)*23)+ids.reduce((n,k)=>n+(gearFor(k)?.[stat]||0),0),cap=Math.max(.5,Math.floor(base*(stat==='hp'?.05:.04)*100)/100),raw=ids.reduce((n,k)=>n+masteryItem(s.items[k],gearFor(k),stat),0);return {raw,cap,applied:Math.min(cap,raw)};}
function masteryLoad(a,g){a.rarity=rarityOf(a,g);a.mastery=cleanProperties(a.mastery,a.rarity,g.slot);return a;}
function putGear(s,k,a){masteryLoad(a,gear[k]);let id=k;if(s.owned.includes(id))do{id=k+'~'+s.itemSeq++;}while(s.owned.includes(id));s.owned.push(id);s.items[id]=a;return id;}
function claimPendingLoot(s){
 if(!s.pendingLoot||s.fight||s.owned.length>=ITEM_LIMIT)return false;
 const {model,item}=s.pendingLoot,id=putGear(s,model,item);
 if(s.pendingLootQueue?.length){
  s.pendingLoot=s.pendingLootQueue.shift();if(!s.pendingLootQueue.length)delete s.pendingLootQueue;
 }else delete s.pendingLoot;
 // The separate, selected-slot dungeon prize has its own claim and ledger row.
 const matches=x=>x.type==='gear'&&!x.roots&&x.id===model&&x.rarity===item.rarity&&x.status==='pending';
 const h=s.rewardMeta?.history.find(entry=>entry.items.some(matches));
 if(h){h.items.find(matches).status='kept';
  if(h.rift?.stoneId&&h.rift.stoneId===s.rifts?.last?.stoneId){
   const loot=s.rifts.last.loot;
   if(loot.gear===model&&loot.gearRarity===item.rarity&&loot.gearStatus==='pending')loot.gearStatus='kept';
   else {const row=loot.extraGear?.find(x=>x.model===model&&x.rarity===item.rarity&&x.status==='pending');if(row)row.status='kept';}
  }
 }
 note(s,'Добыча получена: '+gearFor(id).name);return id;
}
const gearBonus=(s,stat)=>Math.round(equipped(s).reduce((n,k)=>n+itemBonus(s,k,stat),0)+masterySources(s,stat).applied);

/* R12.3 — bonuses derived from equipped item IDs, no new save fields. Values fixed by family level. */
const setPatterns={
 silver:[[2,'hp',.07],[4,'def',.10],[6,'atk',.06]],
 rune:[[2,'atk',.035],[4,'hp',.08],[6,'atk',.055]],
 frost:[[2,'def',.07],[4,'hp',.10],[6,'def',.10]],
 ember:[[2,'atk',.04],[4,'def',.07],[6,'atk',.06]],
 obsidian:[[2,'hp',.08],[4,'def',.10],[6,'hp',.10]],
 storm:[[2,'atk',.04],[4,'hp',.08],[6,'atk',.06]],
 moon:[[2,'hp',.07],[4,'def',.07],[6,'petPct',9]],
 ancient:[[2,'def',.07],[4,'hp',.09],[6,'def',.10]],
 sun:[[2,'atk',.035],[4,'hp',.09],[6,'def',.10]],
 abyss:[[2,'hp',.08],[4,'atk',.04],[6,'petPct',11]],
 void:[[2,'atk',.04],[4,'def',.08],[6,'atk',.06]],
 celestial:[[2,'hp',.08],[4,'def',.09],[6,'atk',.07]]
};
const setCatalog=Object.fromEntries(rankSets.map(r=>[r.id,{id:r.id,name:r.label+' комплект',lv:r.lv,tiers:setPatterns[r.id].map(([count,stat,n])=>({count,stat,value:stat==='petPct'?n:Math.max(1,Math.floor(r[stat]*n))}))}]));
Object.assign(setCatalog,ArtifactRules.catalog);
const namedCatalog={relic:{name:'Пепельная печать',effects:{magic:3}},eternal_relic:{name:'Эхо Вечности',effects:{hp:120,petPct:3}},rift_watch_belt:{name:'Последний дозор',effects:{riftHeavy:12}}};
const setFamily=k=>{const model=gearModel(k),g=gearFor(k),id=model?.split('_')[0];return g?.family||(g&&Object.hasOwn(setCatalog,id)?id:null);};
function effectItems(s){const result=[],seen=new Set();for(const k of equipped(s)){const g=gearFor(k);if(!g||!s.items?.[k]||s.items[k].broken||seen.has(g.slot))continue;seen.add(g.slot);result.push(k);}return result;}
function setCounts(s){const result={};for(const k of effectItems(s)){const id=setFamily(k);if(id)result[id]=(result[id]||0)+1;}return result;}
function setBonus(s,stat){let value=0;for(const [id,count] of Object.entries(setCounts(s)))for(const t of setCatalog[id].tiers)if(!ArtifactRules.catalog[id]&&count>=t.count&&t.stat===stat)value+=t.value;return value;}
function namedBonus(s,stat){let value=0;for(const k of effectItems(s))value+=namedCatalog[gearModel(k)]?.effects[stat]||0;return value;}
const bonusEquip=(s,stat,mode=3)=>(mode&1?setBonus(s,stat):0)+(mode&2?namedBonus(s,stat):0);
function equipPreview(s,k){const g=gearFor(k);if(!g||!s.items?.[k]||s.items[k].broken||!s.owned.includes(k)||s.lv<g.lv)return null;const z={...s,extraGear:{...s.extraGear}};if(g.slot==='weapon')z.weapon=k;else if(g.slot==='armor')z.armor=k;else z.extraGear[g.slot]=k;return z;}

const socketCount=k=>['weapon','armor'].includes(gearFor(k)?.slot)?2:1;
const syncUp=s=>{s.up=s.items[s.weapon]?.plus||0;s.hp=Math.min(s.hp,maxHp(s));s.mp=Math.min(s.mp,maxMp(s));};
function lootPoolPick(list,roll){
 const old=list.filter(k=>!gear[k].art32),modern=list.filter(k=>gear[k].art32);
 if(!old.length||!modern.length)return list[Math.min(list.length-1,Math.floor(roll*list.length))];
 const sample=roll<.45?old:modern,x=roll<.45?roll/.45:(roll-.45)/.55;
 return sample[Math.min(sample.length-1,Math.floor(x*sample.length))];
}
// Batch-only API. Normal hunt RNG and its single reserve entry are untouched.
function grantBatchGear(s,model,rng,source){
 const count=()=>Number(!!s.pendingLoot)+(s.pendingLootQueue?.length||0);
 const before=count(),gold=s.gold;
 const id=grantGear(s,model,rng,true,{...source,multiple:true});
 return {model,status:id?'kept':count()>before?'pending':s.gold>gold?'sold':'full',rarity:dropQuality.get(s)??0};
}
function grantGear(s,k,rng=Math.random,random=false,source=null){if(!Object.hasOwn(gear,k)||gear[k].fate&&(!random||!source))return false;if(s.owned.length>=ITEM_LIMIT&&!source){if(random){s.gold+=Math.max(1,Math.floor(gear[k].price*.25));note(s,'Инвентарь заполнен: добыча продана.');}return false;}if(s.pendingLoot&&source&&(!source.multiple||(s.pendingLootQueue?.length||0)>=7))return false;const roll=random?rng():1;const affix=roll<.15?'fierce':roll<.30?'sturdy':roll<.45?'vital':'plain';const a=blankItem(affix);if(random&&!source){a.rarity=affix==='plain'?0:1;a.affix='plain';Loot32.seedItem(a,gear[k],[k,roll,s.itemSeq].join('|'));}
if(random&&source){a.rarity=gear[k].fate?.rarity??Math.max(rarityValid(source.rarityFloor)?source.rarityFloor:0,rollRarity((roll*997)%1,source,gear[k]));a.affix='plain';a.mastery={};Loot32.seedItem(a,gear[k],[k,roll,s.itemSeq].join('|'));dropQuality.set(s,a.rarity);}if(s.owned.length>=ITEM_LIMIT){if(random&&source&&(source.reserveAll||rarityOf(a,gear[k])>=1||gear[k].dropOnly||a.affix!=='plain')){const prize={model:k,item:a,...(source.reserveAll?{reserved:true}:{})};if(s.pendingLoot)(s.pendingLootQueue??=[]).push(prize);else s.pendingLoot=prize;note(s,'Ценная добыча сохранена отдельно. Освободи место в сумке.');}else if(random){s.gold+=Math.max(1,Math.floor(gear[k].price*.25));note(s,'Инвентарь заполнен: добыча продана.');}return false;}return putGear(s,k,a);}
function canSellGear(s,id){return !s.fight&&!s.run&&s.owned.includes(id)&&!equipped(s).includes(id)&&!s.items[id]?.proposal&&s.items[id]?.favorite!==true&&!s.items[id]?.awaken?.pending;}
function salePrice(s,id){return proposedSale(s.items[id],gearFor(id));}
function setFavorite(s,id,value){if(!s.owned.includes(id)||!s.items[id]||typeof value!=='boolean')return false;if(value)s.items[id].favorite=true;else delete s.items[id].favorite;return true;}
function bulkEligible(s,id){const a=s.items[id],g=gearFor(id);return !!(canSellGear(s,id)&&a&&g&&!g.dropOnly&&rarityOf(a,g)===0&&!a.broken&&!a.plus&&a.grade===1&&a.affix==='plain'&&!a.stones.length&&!a.awaken?.lines.length);}
function sellGear(s,id){if(!canSellGear(s,id))return false;s.gold+=salePrice(s,id);delete s.items[id];s.owned=s.owned.filter(k=>k!==id);return true;}
function manualBulkEligible(s,id){const a=s.items[id],g=gearFor(id);return !!(canSellGear(s,id)&&a&&g&&!g.dropOnly&&!namedCatalog[gearModel(id)]&&!a.broken&&!a.plus&&a.grade===1&&!a.stones.length&&!a.awaken?.lines.length);}
function bulkSellGear(s,ids){if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length||!ids.every(id=>manualBulkEligible(s,id)))return false;const gold=ids.reduce((n,id)=>n+salePrice(s,id),0);if(!Number.isSafeInteger(s.gold+gold))return false;for(const id of ids)sellGear(s,id);return true;}

/* R12.4a: use existing V9 resources and affixes, no schema changes. */
function salvageQuote(s,id){if(!manualBulkEligible(s,id))return null;const g=gearFor(id);return {mat:g.slot==='weapon'?'cubes':['armor','head','feet'].includes(g.slot)?'armorCubes':'amber',count:Math.min(3,Math.max(1,Math.floor(g.rank/2)))};}
function bulkSalvageQuote(s,ids){if(!Array.isArray(ids)||!ids.length||new Set(ids).size!==ids.length)return null;const totals={};for(const id of ids){const q=salvageQuote(s,id);if(!q)return null;totals[q.mat]=(totals[q.mat]||0)+q.count;}return Object.entries(totals).every(([k,n])=>Number.isSafeInteger(s[k]+n))?totals:null;}
function bulkSalvage(s,ids){const totals=bulkSalvageQuote(s,ids);if(!totals)return false;for(const [k,n] of Object.entries(totals))s[k]+=n;const remove=new Set(ids);for(const id of ids)delete s.items[id];s.owned=s.owned.filter(id=>!remove.has(id));return true;}
function salvage(s,id){return bulkSalvage(s,[id]);}
function reforgeQuote(s,id,affix){const a=s.items[id],g=gearFor(id);if(s.fight||s.run||!s.owned.includes(id)||!a||!g||a.broken||a.lines||a.proposal||gearModel(id)==='twig'||!Object.hasOwn(affixes,affix)||affix==='plain'||a.affix===affix)return null;return {gold:75*g.rank,mat:g.slot==='weapon'?'cubes':'armorCubes',count:1};}
function reforge(s,id,affix){const q=reforgeQuote(s,id,affix);if(!q||s.gold<q.gold||s[q.mat]<q.count)return false;s.gold-=q.gold;s[q.mat]-=q.count;masteryLoad(s.items[id],gearFor(id));s.items[id].affix=affix;syncUp(s);return true;}
function transferQuote(s,from,to){const a=s.items[from],b=s.items[to],g=gearFor(from),t=gearFor(to);if(s.fight||s.run||from===to||!canSellGear(s,from)||!s.owned.includes(to)||!a||!b||!g||!t||a.broken||b.broken||a.proposal||b.proposal||a.awaken?.pending||b.awaken?.pending||g.dropOnly||gearModel(to)==='twig'||!sharpeningSpec(g)||g.slot!==t.slot||g.rank!==t.rank||a.plus<1||b.plus!==0)return null;return {plus:a.plus,gold:50*g.rank*a.plus};}
function transfer(s,from,to){const q=transferQuote(s,from,to);if(!q||s.gold<q.gold)return false;s.gold-=q.gold;s.items[to].plus=q.plus;s.items[from].plus=0;syncUp(s);return true;}
function stoneExchange(s,from,to){const a=stoneTypes[from],b=stoneTypes[to];if(s.fight||s.run||from===to||!a||!b||a.quality!==b.quality||s.lv<b.minLv||s[from]<2||s.gold<40*(b.quality+1)||!Number.isSafeInteger(s[to]+1))return false;s[from]-=2;s[to]++;s.gold-=40*(b.quality+1);return true;}

const forgeQuote=(s,k,ancient=false)=>{const g=gearFor(k),a=s.items[k];if(!a||!sharpeningSpec(g))return null;return {cost:30*g.rank+Math.max(0,a.plus-5)*20*g.rank,mat:ancient?'ancient':g.slot==='weapon'?'cubes':'armorCubes',chance:Math.min(1,Math.max(.15,1-a.plus*.12)+(ancient?.15:0)),risk:a.plus>=4};};
function enchant(s,k,rng=Math.random,protect=false,ancient=false){const a=s.items[k],q=forgeQuote(s,k,ancient);if(s.fight||!a||a.proposal||!q||a.broken||a.awaken?.pending||a.plus>=20||s[q.mat]<1||s.gold<q.cost||(protect&&s.powder<1))return false;s[q.mat]--;s.gold-=q.cost;if(protect)s.powder--;if(rng()<q.chance){a.plus++;City.event(s,'upgrade',s.zone);note(s,gearFor(k).name+' +'+a.plus);if(a.plus>=5)heroReaction(s,'enchant',gearFor(k).name+' +'+a.plus);}else if(q.risk&&!protect){a.broken=true;note(s,'Предмет повреждён: '+gearFor(k).name);heroReaction(s,'enchantFail',gearFor(k).name+' +'+a.plus+' (повреждён)');}else {note(s,'Неудача. Предмет сохранён.');if(a.plus>=4)heroReaction(s,'enchantFail',gearFor(k).name+' +'+a.plus+' (сохранён)');}syncUp(s);return true;}
function repair(s,k){const a=s.items[k];if(s.fight||!a?.broken||s.restore<1)return false;s.restore--;a.broken=false;syncUp(s);return true;}
const gradeCost=(s,k)=>s.items[k]?gearFor(k).rank*(25+15*s.items[k].grade):null;
function improve(s,k){const a=s.items[k],cost=gradeCost(s,k);if(s.fight||!a||a.broken||a.grade>=10||s.gold<cost)return false;s.gold-=cost;a.grade++;syncUp(s);City.event(s,'upgrade',s.zone);return true;}
function socket(s,k,stone){if(!stoneCanSocket(s,k,stone))return false;s[stone]--;s.items[k].stones.push(stone);syncUp(s);City.event(s,'socket',s.zone);return true;}
function unsocket(s,k,i){const a=s.items[k];if(s.fight||s.run||!a||a.broken||!Number.isInteger(i)||i<0||i>=a.stones.length||s.gold<15)return false;s.gold-=15;a.stones.splice(i,1);syncUp(s);return true;}
// Until a career choice is made, keep cards from still available branches.
function skillCardForeign(s,a){
 if(!Object.hasOwn(paths,s.path))return false;
 return !!(a.path&&a.path!==s.path||a.spec&&(!paths[s.path].specs.includes(a.spec)||s.spec&&a.spec!==s.spec));
}
const skillCardDropKeys=(s,lv)=>Object.keys(skills).filter(k=>{
 const a=skills[k];
 return !skillCardForeign(s,a)&&(!a.legend||a.unlock<=lv&&a.spec===s.spec);
});
function skillCardExchangeQuote(s,k,r){
 if(!Object.hasOwn(skills,k)||!skillCardForeign(s,skills[k])||!Number.isInteger(r)||r<1||r>5||!s.skillCards[k]?.[r-1])return null;
 const cost=15*(r+1);
 const keys=Object.keys(skills).filter(id=>id!==k&&!skillCardForeign(s,skills[id])&&s.skill[id]>0&&canLearn(s,id)&&Number.isSafeInteger((s.skillCards[id]?.[r-1]??Infinity)+1+(s.skillEquipped[id]===r?1:0)));
 if(!keys.length)return null;
 return {cost,keys,ready:!s.fight&&!s.run&&!s.auto&&!s.offlineTarget&&s.souls>=cost};
}
function skillCardExchange(s,k,r,rng=Math.random){
 const q=skillCardExchangeQuote(s,k,r);
 if(!q?.ready)return null;
 const roll=rng();
 if(!Number.isFinite(roll)||roll<0||roll>=1)return null;
 const id=q.keys[Math.floor(roll*q.keys.length)];
 s.skillCards[k][r-1]--;s.souls-=q.cost;s.skillCards[id][r-1]++;
 return id;
}
const cardRank=(s,k)=>s.skillEquipped?.[k]||0;
const skillMp=(s,k)=>Math.max(1,Math.ceil((skills[k].mp-cardRank(s,k)-practiceSavings(skills[k],s.skill[k]))*(1-(skills[k].legend?Talent.effect(s,'skillCost'):0)/100)));
function giveSkillCard(s,k,n=1){if(!Object.hasOwn(skills,k)||!Number.isInteger(n)||n<1||n>10)return false;s.skillCards[k][0]+=n;return true;}
function equipCard(s,k,r){if(s.fight||!Object.hasOwn(skills,k)||!Number.isInteger(r)||r<0||r>5||r>0&&(!s.skill[k]||!s.skillCards[k][r-1]))return false;const old=cardRank(s,k);if(old===r)return false;if(old)s.skillCards[k][old-1]++;if(r)s.skillCards[k][r-1]--;s.skillEquipped[k]=r;return true;}
function combineCard(s,k,r,rng=Math.random){if(s.fight||!Object.hasOwn(skills,k)||!Number.isInteger(r)||r<1||r>=5||s.skillCards[k][r-1]<2||s.skillCubes<1)return false;s.skillCards[k][r-1]-=2;s.skillCubes--;if(rng()<[.85,.65,.45,.30][r-1]){s.skillCards[k][r]++;note(s,'Карта '+racialSkill(s,k).name+' +'+(r+1));}else note(s,'Объединение карт не удалось.');return true;}
export { grantBatchGear, skillCardDropKeys, skillCardExchangeQuote, skillCardExchange, putGear, lootPoolPick, Loot32, socketCount, cardRank, rarityOf, cleanProperties, skillMp, bonusEquip, grantGear, setFavorite, rarityNames, syncUp, traitRates, traitCaps, gearBonus, sellGear, forgeQuote, namedBonus, rarityValid, giveSkillCard, dropQuality, enchant, masteryLoad, masteryItem, masterySources, salvageQuote, salvage, reforgeQuote, reforge, transferQuote, transfer, stoneExchange, setCatalog, namedCatalog, setFamily, setCounts, setBonus, equipPreview, rarityColors, rollRarity, rarityBonus, claimPendingLoot, canSellGear, salePrice, bulkEligible, manualBulkEligible, bulkSellGear, bulkSalvageQuote, bulkSalvage, itemBonus, repair, gradeCost, improve, socket, unsocket, equipCard, combineCard };
