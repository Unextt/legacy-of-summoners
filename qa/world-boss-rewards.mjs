import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {WorldBossRewards as W} from '../src/world/world-boss-rewards.mjs';
const seed=n=>()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);
let draws=0,gearCount=0,petCount=0,chestCount=0;
for(let lv=1;lv<=150;lv++){
 const thresholds=W.thresholds(lv);assert.equal(thresholds.length,4);assert.equal(thresholds[0],1);
 thresholds.forEach((v,i)=>{assert(Number.isSafeInteger(v));if(i)assert(v>thresholds[i-1]);if(lv>1)assert(v>=W.thresholds(lv-1)[i]);});
 const s=G.fresh('Reward threshold','shadow');s.lv=lv;
 for(let ix=0;ix<5;ix++){
  const raw=JSON.stringify(s);assert.equal(W.quote(s,ix,0).tier,0);
  for(let i=0;i<4;i++){const t=thresholds[i];assert.equal(W.quote(s,ix,t-1).tier,i);assert.equal(W.quote(s,ix,t).tier,i+1);assert.equal(W.quote(s,ix,t).next,i===3?null:thresholds[i+1]);}
  assert.deepEqual(W.award(s,ix,0,seed(1)).items,[]);assert.equal(JSON.stringify(s),raw,'quote/zero must not mutate');
 }
}
for(const lv of [1,14,15,24,25,49,50,84,85,110,135,150])for(let ix=0;ix<5;ix++)for(let tier=1;tier<=4;tier++)for(let sample=0;sample<5;sample++){
 const s=G.fresh('Reward audit','shadow');s.lv=lv;
 const r=seed(1277*lv+11*tier+sample),damage=W.thresholds(lv)[tier-1],raw=JSON.stringify(s),snapshot=structuredClone(s);
 const q=W.quote(s,ix,damage),w=W.award(s,ix,damage,r);draws++;
 assert.equal(w.tier,tier);assert(W.validItems(w.items));assert.equal(w.next,q.next);
 assert.equal(s.gold,snapshot.gold);assert.equal(s.xp,snapshot.xp);assert.equal(s.kills,snapshot.kills);
 assert.deepEqual(s.bosses,snapshot.bosses);assert.deepEqual(s.quests,snapshot.quests);assert.deepEqual(s.rifts,snapshot.rifts);
 if(ix===0||ix===2){
  assert.equal(w.items.length,3);assert.equal(s.owned.length,snapshot.owned.length+3);
  assert(w.items.every(x=>x.kind==='gear'&&x.status==='kept'&&G.gear[x.id].lv<=lv&&(ix===0)===(G.gear[x.id].slot==='weapon')));
  if(ix===2)assert.equal(new Set(w.items.map(x=>G.gear[x.id].slot)).size,3);
  assert(w.items[0].rarity>=q.items[0].rarityFloor);assert(w.items.filter(x=>G.gear[x.id].fate).length<=1);
  gearCount+=w.items.length;
 }else if(ix===1){assert(w.items.every(x=>x.kind==='material'&&s[x.id]-snapshot[x.id]===x.qty));}
 else if(ix===3){
  const c=w.items.filter(x=>x.kind==='companion');assert.equal(c.length,1);const m=G.Companions.models[c[0].id];
  assert(m.level<=Math.max(15,lv)&&Math.max(15,lv)-m.level<=24);assert.equal(s.companions.bag[m.id],1);
  assert.equal(s.petPowder-snapshot.petPowder,tier-1);petCount++;
 }else{
  assert(w.items.every(x=>x.kind==='chest'&&s.echo.chests[x.id]-snapshot.echo.chests[x.id]===x.qty));
  assert(lv>=25||!s.echo.chests.magic);assert(lv>=85||!s.echo.chests.ancient);
  chestCount+=w.items.reduce((n,x)=>n+x.qty,0);
 }
 assert(G.load(JSON.stringify(s)),'roundtrip');
 const second=G.load(raw);assert.deepEqual(W.award(second,ix,damage,seed(1277*lv+11*tier+sample)),w,'fixed slot RNG yields deterministic result');
}
const s=G.fresh('Frozen level','shadow');s.lv=150;
const age=W.award(s,0,W.thresholds(1)[3],seed(7),1);
assert(age.items.every(x=>G.gear[x.id].lv===1));assert.equal(age.tier,4);
for(const value of [-1,Infinity,NaN])assert.equal(W.award(s,0,value,seed(1)),null);
const full=G.fresh('Reserve','shadow');for(let i=full.owned.length;i<G.ITEM_LIMIT;i++)assert(G.grantGear(full,'robe'));
const n=W.award(full,0,1,()=>.5);assert(n.items.every(x=>x.status==='pending'));assert.equal(full.pendingLootQueue.length,2);
let restored=G.load(JSON.stringify(full));assert(restored);for(const row of n.items){
 assert(G.sellGear(restored,restored.owned.find(k=>G.canSellGear(restored,k))));const k=G.claimPendingLoot(restored);assert(k);assert.equal(G.gearModel(k),row.id);
}
assert(!restored.pendingLoot&&!restored.pendingLootQueue?.length);
assert(W.award(full,2,1,seed(0)));assert.equal(full.pendingLootQueue.length,5);
const before=JSON.stringify(full);assert.equal(W.award(full,2,1,seed(9)),null);assert.equal(JSON.stringify(full),before);
s.powder=Number.MAX_SAFE_INTEGER;
const currencyBefore=JSON.stringify(s);assert.equal(W.award(s,1,W.thresholds(150)[2],seed(5)),null);assert.equal(JSON.stringify(s),currencyBefore);
assert(!W.validItems([{kind:'material',id:'__proto__',qty:1,status:'kept'}]));
assert(!W.validItems([{kind:'gear',id:'unknown',qty:1,status:'pending',rarity:1}]));
console.log(JSON.stringify({draws,gearCount,petCount,chestCount,all150Thresholds:true,fullBagAndRoundtrip:true}));
