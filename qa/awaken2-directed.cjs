'use strict';
const A=require('./awaken1-model.cjs');
// Directed single-slot replacement, fixed minimum high quality, no random output.
// A separate optional route, not a pity counter that can be reset or exploited.
const tiers={D1:[1000000,1500000,2250000],D2:[750000,1250000,2000000],D3:[1250000,2000000,3000000]};
function directedQuote(s,G,id,index,stat,candidate='D1'){
 const a=s.items[id],g=G.gearFor(id),p=tiers[candidate];if(!a||!g||!p||!Number.isInteger(index)||!A.pools[g.slot]?.includes(stat)||!a.awaken||!A.validState(g.slot,a.awaken)||a.awaken.pending)return null;
 const n=A.capacity(a.plus),lines=a.awaken.lines;if(index<0||index>=n||lines.length!==n||lines.some((x,i)=>i!==index&&x.stat===stat))return null;
 const locks=lines.flatMap((x,i)=>i===index?[]:[i]);const ordinary=A.quote(s,G,id,'reroll',locks,'M');if(!ordinary)return null;
 const quality=2,value=A.ranges[stat][quality-1]+1;if(lines[index].stat===stat&&lines[index].value>=value)return null;
 const cost=Math.max(500,Math.round(p[n-1]*(g.rank/7)**2/100)*100);return {cost,index,stat,quality,value,can:Number.isSafeInteger(s.gold)&&s.gold>=cost&&Number.isSafeInteger(a.awaken.spent+cost)};
}
function directed(s,G,id,index,stat,candidate='D1'){const q=directedQuote(s,G,id,index,stat,candidate);if(!q?.can)return false;const a=s.items[id],lines=JSON.parse(JSON.stringify(a.awaken.lines));lines[index]={stat:q.stat,quality:q.quality,value:q.value};const next={lines:JSON.parse(JSON.stringify(a.awaken.lines)),spent:a.awaken.spent+q.cost,pending:{lines,cost:q.cost}};if(!A.validState(G.gearFor(id).slot,next))return false;s.gold-=q.cost;a.awaken=next;return true;}
module.exports={tiers,directedQuote,directed};
