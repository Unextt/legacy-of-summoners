import { gearFor } from '../data/catalog.mjs';
import { equipped } from '../data/equipment.mjs';
// rules

const AW2=(()=>{'use strict';
// AWAKEN.1: standalone research engine. Gold only; never changes the production runtime.
const pools={weapon:['attackSpeed','castSpeed','critDamage','lifesteal','petPower'],armor:['hpRegen','mpRegen','guard','petPower','maxHp'],head:['castSpeed','mpRegen','accuracy','resist','maxMp'],feet:['attackSpeed','hpRegen','evasion','guard','maxHp']};
const ranges={attackSpeed:[4,7,11,18],castSpeed:[4,7,10,15],critDamage:[2,4,6,9],lifesteal:[20,40,70,100],petPower:[2,3,5,7],hpRegen:[2,4,8,12],mpRegen:[3,6,10,16],guard:[1,2,3,4],maxHp:[1,2,3,5],maxMp:[1,2,3,5],accuracy:[1,2,3,4],resist:[1,2,3,4],evasion:[1,2,3,4]};
 // hp/mp regen and lifesteal units: hundredths of one percentage point.
const weights=[55,30,12,3],prices={L:[35000,21000,70000,175000],M:[50000,30000,100000,250000],H:[75000,45000,150000,375000]};
const capacity=plus=>plus>=20?3:plus>=15?2:plus>=10?1:0;
const cap={attackSpeed:36,castSpeed:30,critDamage:18,lifesteal:200,petPower:14,hpRegen:24,mpRegen:32,guard:8,maxHp:10,maxMp:10,accuracy:8,resist:8,evasion:8};
const clone=x=>JSON.parse(JSON.stringify(x));
function validLines(slot,lines){return Array.isArray(lines)&&lines.length<=3&&lines.every(x=>x&&pools[slot]?.includes(x.stat)&&Number.isInteger(x.quality)&&x.quality>=0&&x.quality<4&&Number.isInteger(x.value)&&x.value>=1&&x.value<=ranges[x.stat][x.quality]&&x.value>=(x.quality?ranges[x.stat][x.quality-1]+1:1))&&new Set(lines.map(x=>x.stat)).size===lines.length;}
function validState(slot,a){if(a===undefined)return true;return !!a&&validLines(slot,a.lines)&&Number.isSafeInteger(a.spent)&&a.spent>=0&&(a.pending===null||a.pending&&validLines(slot,a.pending.lines)&&a.pending.lines.length===a.lines.length&&Number.isSafeInteger(a.pending.cost)&&a.pending.cost>0);}
function quote(s,G,id,action,locks=[],candidate='M'){
 const a=s.items[id],g=G.gearFor(id),p=prices[candidate];if(!a||!g||!p||!pools[g.slot]||a.proposal||a.broken||s.fight||s.run||!s.owned.includes(id)||s.lv<g.lv||!validState(g.slot,a.awaken)||a.awaken?.pending)return null;
 const n=capacity(a.plus),lines=a.awaken?.lines||[];if(!n||!Array.isArray(locks)||locks.some(i=>!Number.isInteger(i)||i<0||i>=n)||new Set(locks).size!==locks.length)return null;
 let base;if(action==='unlock'){if(lines.length>=n||locks.length)return null;base=p[0];}else if(action==='reroll'){if(lines.length!==n||locks.length>=n)return null;base=p[1+locks.length];}else return null;
 // Rank-scaled; min rank1 is affordable, never tied to a player's current wallet.
 const unit=Math.max(500,Math.round(base*(g.rank/7)**2/100)*100);
 const cost=unit*(action==='unlock'?n-lines.length:1);
 return {cost,n,action,locks:[...locks],can:Number.isSafeInteger(s.gold)&&s.gold>=cost&&Number.isSafeInteger((a.awaken?.spent||0)+cost)};
}
function roll(slot,used,rng){const pool=pools[slot].filter(k=>!used.has(k));const stat=pool[Math.floor(rng()*pool.length)];if(!stat)throw Error('invalid RNG');let x=rng()*100,q=0;while(q<3&&x>=weights[q]){x-=weights[q];q++;}const min=q?ranges[stat][q-1]+1:1,max=ranges[stat][q];return {stat,quality:q,value:min+Math.floor(rng()*(max-min+1))};}
function transact(s,G,id,action,locks=[],rng=Math.random,candidate='M'){const q=quote(s,G,id,action,locks,candidate);if(!q?.can)return false;const a=s.items[id],g=G.gearFor(id),old=a.awaken||{lines:[],spent:0,pending:null};let lines=clone(old.lines);
 if(action==='unlock'){const used=new Set(lines.map(x=>x.stat));while(lines.length<q.n){const x=roll(g.slot,used,rng);used.add(x.stat);lines.push(x);}}
 else{const used=new Set(locks.map(i=>lines[i].stat));for(let i=0;i<lines.length;i++)if(!locks.includes(i)){const x=roll(g.slot,used,rng);used.add(x.stat);lines[i]=x;}}
 if(!validLines(g.slot,lines))throw Error('invalid roll');
 const next={lines:action==='unlock'?lines:clone(old.lines),spent:old.spent+q.cost,pending:action==='reroll'?{lines,cost:q.cost}:null};
 s.gold-=q.cost;a.awaken=next;return true;
}
function decide(s,G,id,accept){const a=s.items[id],g=G.gearFor(id);if(s.fight||s.run||!a||!g||!s.owned.includes(id)||!validState(g.slot,a.awaken)||!a.awaken?.pending||typeof accept!=='boolean')return false;if(accept)a.awaken.lines=clone(a.awaken.pending.lines);a.awaken.pending=null;return true;}
function effects(s,G){const out=Object.fromEntries(Object.keys(cap).map(k=>[k,0]));for(const id of G.equipped(s)){const a=s.items[id],g=G.gearFor(id);if(!a||a.broken||!validState(g.slot,a.awaken))continue;for(const x of (a.awaken?.lines||[]).slice(0,capacity(a.plus)))out[x.stat]=Math.min(cap[x.stat],out[x.stat]+x.value);}return out;}
const D=(()=>{'use strict';
const A={pools,ranges,capacity,quote,validState};
// Directed single-slot replacement, fixed minimum high quality, no random output.
// A separate optional route, not a pity counter that can be reset or exploited.
const tiers={D1:[1000000,1500000,2250000],D2:[750000,1250000,2000000],D3:[1250000,2000000,3000000]};
function directedQuote(s,G,id,index,stat,candidate='D1'){
 const a=s.items[id],g=G.gearFor(id),p=tiers[candidate];if(!a||!g||!p||a.proposal||!Number.isInteger(index)||!A.pools[g.slot]?.includes(stat)||!a.awaken||!A.validState(g.slot,a.awaken)||a.awaken.pending)return null;
 const n=A.capacity(a.plus),lines=a.awaken.lines;if(index<0||index>=n||lines.length!==n||lines.some((x,i)=>i!==index&&x.stat===stat))return null;
 const locks=lines.flatMap((x,i)=>i===index?[]:[i]);const ordinary=A.quote(s,G,id,'reroll',locks,'M');if(!ordinary)return null;
 const quality=2,value=A.ranges[stat][quality-1]+1;if(lines[index].stat===stat&&lines[index].value>=value)return null;
 const cost=Math.max(500,Math.round(p[n-1]*(g.rank/7)**2/100)*100);return {cost,index,stat,quality,value,can:Number.isSafeInteger(s.gold)&&s.gold>=cost&&Number.isSafeInteger(a.awaken.spent+cost)};
}
function directed(s,G,id,index,stat,candidate='D1'){const q=directedQuote(s,G,id,index,stat,candidate);if(!q?.can)return false;const a=s.items[id],lines=JSON.parse(JSON.stringify(a.awaken.lines));lines[index]={stat:q.stat,quality:q.quality,value:q.value};const next={lines:JSON.parse(JSON.stringify(a.awaken.lines)),spent:a.awaken.spent+q.cost,pending:{lines,cost:q.cost}};if(!A.validState(G.gearFor(id).slot,next))return false;s.gold-=q.cost;a.awaken=next;return true;}
return {directedQuote,directed};
})();return {validState,effects,quote,transact,decide,pools,capacity,directedQuote:D.directedQuote,directed:D.directed};
})();
const awAccess={gearFor,equipped};
export { AW2, awAccess };
