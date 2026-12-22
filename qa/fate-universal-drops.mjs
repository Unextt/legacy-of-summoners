import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
import {FateCatalog,FateDropChances,fateSelectUniversal as pick} from '../src/data/fate-candidate.mjs';
import lab from './merge-pwa-fixture.cjs';
const old=lab.loadEngine(lab.get('62d02df015bf50cba630d001ff91b0fad452e9ab'));
const plain=x=>JSON.parse(JSON.stringify(x));
const rng=()=>.37;
function profile(Game,lv,name='Shared FATE'){
 const s=Game.fresh(name,'shadow');
 s.lv=lv;s.hp=Game.maxHp(s);s.mp=Game.maxMp(s);
 s.bosses=['guard','warden','dragon','mistking','ironking','frostking','starking','sunking','glassking','moonking','celestialking','abyssking','voidking'];
 return s;
}
function win(Game,s,random=rng){
 s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;s.fight.riftShield=0;
 Game.tick(s,random,.25);
}
function rift(Game,kind,tier,lv,seed){
 const s=profile(Game,lv),R=Game.Rifts;
 s.rifts.legendActs=['forest','ice','fire'];const x=kind?R.claimLegend(s,kind):R.claimStarter(s);
 assert(x);x.seed=seed;
 assert(R.enter(s,x.id,tier));return s;
}
function finishRift(Game,s){
 const R=Game.Rifts;
 for(let n=0;s.run&&n<20;n++){
  if(R.decision(s)){assert(R.resolveDecision(s,false));continue;}
  if(['trial','altar','cache'].includes(R.current(s).kind)){assert(R.choose(s,false));continue;}
  if(!s.fight)assert(R.begin(s));
  win(Game,s);
 }
 assert(!s.run&&s.rifts.wins===1&&s.rifts.last.status==='Победа');
 return s.rifts.last.loot;
}
// Every source reaches the same upper-band distribution, independent of the old source tag.
const p=profile(G,150), counts={};
for(const [source,baseChance] of Object.entries(FateDropChances))for(const owner of ['hero','pet']){
 let n=0;const actual=new Set();
 const iterations=source==='normal'?140000:30000;
 for(let i=1;i<=iterations;i++){
  const result=pick(p,source,150,'table',i,150,1,owner);
  if(result){n++;actual.add(result.id);}
 }
 const nominal=source==='normal'&&owner==='pet'?.0005:baseChance;
 const expected=FateCatalog.filter(x=>x.owner===owner&&x.level>=126&&x.level<=150).map(x=>x.id);
 assert.deepEqual([...actual].sort(),expected.sort(),source+' '+owner);
 assert(Math.abs(n/iterations-nominal)<Math.max(.00025,nominal*.12),source+' deviation '+n/iterations);
 counts[source+' '+owner]=+(100*n/iterations).toFixed(3);
}
for (const source of Object.keys(FateDropChances)) {
 assert.equal(pick(p,source,14,'floor',1,14),null);
 assert.equal(pick(p,source,120,'overlevel',1,150),null);
}
// Actual current named VII/VIII and III wins with models from different old sources.
for(const [tier,lv,lootLevel,source] of [[2,30,30,'namedRift'],[6,150,135,'lateNamedRift'],[7,150,150,'apexNamedRift']]){
 let s,h,c;
 for(let seed=1;seed<10000;seed++){
  const q=rift(G,'glass',tier,lv,seed),x=q.run.stone,event=x.theme+':'+x.id+':'+x.seed;
  h=pick(q,source,lootLevel,event,1,lv);
  c=pick(q,source,lootLevel,event,1,lv,1,'pet');
  if(h&&c&&h.source!=='rift'&&c.source!=='rift'){s=q;break}
 }
 assert(s,'no mixed-source hero+pet witness');
 s=G.load(JSON.stringify(s));assert(s);assert.equal(s.run.fateLoot,1);
 const loot=finishRift(G,s);
 assert.equal(loot.gear,h.id);assert.equal(loot.companion,c.id);
 assert.equal(s.companions.bag[c.id],1);
 assert.equal(s.owned.filter(id=>G.gearModel(id)===h.id).length,1);
 assert(G.load(JSON.stringify(s)));
}
for(const [kind,tier,lv] of [[null,6,150],[null,7,150],['glass',6,150],['glass',7,150],['duet',2,30]]){
 for(let seed=1;seed<=12;seed++){
  const was=rift(old,kind,tier,lv,seed),restored=G.load(JSON.stringify(was));
  assert(restored&&!Object.hasOwn(restored.run,'fateLoot'));
  assert.deepEqual(plain(finishRift(G,restored)),plain(finishRift(old,was)));
 }
}
for(let seed=1;seed<=32;seed++){
 const s=rift(G,'glass',2,150,seed);
 assert(G.Rifts.lootPreview(s,s.run.stone).practice);
 const result=finishRift(G,s);
 assert(!result.gear&&!result.companion);
}
// A FATE replacement meets the named rarity floor and still uses the guaranteed
// reward reserve instead of disappearing or paying twice with a packed inventory.
{
 let s,item;
 for(let seed=1;seed<=1000;seed++){
  const q=rift(G,'glass',6,150,seed),x=q.run.stone,event=x.theme+':'+x.id+':'+x.seed;
  item=pick(q,'lateNamedRift',135,event,1);
  if(item){s=q;break}
 }
 assert(s&&item.rarity>=4);
 while(s.owned.length<G.ITEM_LIMIT)assert(G.grantGear(s,'robe',rng,false));
 const loot=finishRift(G,s);
 assert.equal(loot.gear,item.id);assert.equal(loot.gearRarity,item.rarity);
 assert.equal(loot.gearStatus,'pending');
 const restored=G.load(JSON.stringify(s));
 assert(restored&&restored.pendingLoot.model===item.id&&!restored.owned.includes(item.id));
 assert(!G.claimPendingLoot(restored));
 assert(G.sellGear(restored,restored.owned.find(id=>G.gearModel(id)==='robe'&&!G.equipped(restored).includes(id))));
 assert(G.claimPendingLoot(restored));assert(!G.claimPendingLoot(restored));
 assert.equal(restored.owned.filter(id=>G.gearModel(id)===item.id).length,1);
}
// Ordinary hero uniques still require a regular equipment drop. Pet roll is separate.
{
 const s=profile(G,150),e=G.enemies.find(e=>e.id==='eternalshade');s.zone=e.zone;
 for(const owner of ['hero','pet']){
  let item,seq=1;
  for(;seq<=50000;seq++){
   item=pick(s,'normal',e.lv,e.id,seq,s.lv,1,owner);
   if(item&&item.source!=='elite')break;
  }
  assert(item&&seq<=50000);
  const a=structuredClone(s),b=structuredClone(s);
  for(const [x,random] of [[a,()=>0],[b,()=>.5]]){
   x.kills=seq-1;assert(G.start(x,e.id));win(G,x,random);
  }
  if(owner==='hero'){assert(a.owned.includes(item.id));assert(!b.owned.includes(item.id));}
  else {assert(a.companions.bag[item.id]>=1);assert(b.companions.bag[item.id]>=1);}
 }
}
// Targeted dungeon guarantee remains independent of the exact slot on a FATE drop.
{
 const id='frostDungeon',s=profile(G,40),d=G.dungeons[id],level=G.enemies.find(e=>e.id===d.rooms.at(-1)).lv;
 let item;
 for(let seq=1;seq<=10000;seq++){
  item=pick(s,'dungeon',level,id,seq,s.lv);
  if(item&&seq>=d.rooms.length&&item.source!=='dungeon'&&item.slot!=='ring'){s.kills=seq-d.rooms.length;break}
 }
 assert(item&&s.kills>0);
 assert(G.Roots.select(s,'slot','ring',id)&&G.enterDungeon(s,id));
 let live=G.load(JSON.stringify(s));assert(live&&live.run.fateLoot===1);
 for(let i=0;i<d.rooms.length;i++){
  assert(G.nextRoom(live));win(G,live,()=>0);
  assert(!live.fight);
 }
 assert(!live.run);
 assert(G.rewardReport(live).last.items.some(x=>x.roots?.slot==='ring'));
 assert(G.rewardReport(live).last.items.some(x=>x.id===item.id&&!x.roots));
 assert.equal(live.owned.filter(x=>G.gearModel(x)===item.id).length,1);
 assert(G.load(JSON.stringify(live)));
}
console.log(JSON.stringify({nominalDistributionPercent:counts,allPoolsReachableAt150:true,actualNamedMixedSources:'III/VII/VIII',
 archivedRiftParity:60,practiceWins:32,selectedSlotIndependent:true}));
