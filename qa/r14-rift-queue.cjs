'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,T,GAME}=require('./merge-pwa-fixture.cjs');
const plain=v=>JSON.parse(JSON.stringify(v));
const rng=()=>.51;
function addStone(s,tier,theme,seed){
 const x={id:s.rifts.seq++,seed,rarity:1,tier,theme,stored:false};
 s.rifts.stones.push(x);return x;
}
function make(g,lv=150){
 const s=g.fresh('Rift queue persistence QA','dawn');
 Object.assign(s,{lv,path:'warrior',spec:'guardian',jlv:50,jp:300000,potions:40,bosses:g.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id)});
 for(const slot of ['weapon','armor','head','feet','ring','belt']){
  const model=Object.keys(g.gear).filter(k=>g.gear[k].slot===slot&&g.gear[k].lv<=lv&&!g.gear[k].dropOnly).sort((a,b)=>g.gear[b].lv-g.gear[a].lv)[0];
  const id=g.grantGear(s,model,rng);assert(id&&g.equip(s,id));Object.assign(s.items[id],{rarity:3,plus:10,grade:5});
 }
 const pet=g.grantPet(s,'wyrm');assert(pet&&g.assignPet(s,pet,'active'));Object.assign(s.pets[pet],{lv:Math.min(130,lv),stage:lv>=100?3:2});
 for(const k of ['cleave','bastion','stun','ward','drain','bolt'])assert(g.learn(s,k),k);
 s.farm.skills=['cleave','bolt'];
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);
 Object.assign(s.rifts,{highest:1,auto:true,offline:true,offlineLeft:600});
 const a=addStone(s,0,'forest',387),b=addStone(s,1,'crypt',328),c=addStone(s,2,'ruins',43),spare=addStone(s,0,'forest',411);
 assert(g.Rifts.move(s,spare.id,true));
 assert(g.Rifts.toggleQueue(s,b.id));assert(g.Rifts.toggleQueue(s,c.id));
 assert(g.Rifts.enter(s,a.id));return {s,ids:[a.id,b.id,c.id,spare.id]};
}
function gap(g){
 const x=make(g),s=x.s;
 for(let ticks=0;!s.rifts.wins&&s.run&&ticks<2400;ticks++)g.tick(s,rng,.25);
 assert.equal(s.rifts.wins,1);assert(!s.run&&!s.fight);
 assert.equal(s.rifts.last.status,'Победа');
 assert.deepEqual(plain(s.rifts.queue),x.ids.slice(1,3));
 return x;
}
const load=(g,s)=>{const a=g.load(JSON.stringify(s));assert(a,'save must reload');return a;};
function settle(g,s,sec,time=T){
 assert(g.checkpoint(s,time));
 const loaded=load(g,s),report=g.settleOffline(loaded,time+sec*1000,rng);
 return {loaded,report};
}
if(require.main!==module){module.exports={make,gap};return;}
const candidate=fs.readFileSync(GAME);
const old=loadEngine(get(process.env.RIFT_BASE||'81860f8'));
const G=loadEngine(candidate);
{
 const {s}=gap(old);const {loaded,report}=settle(old,s,480);
 assert.equal(s.offlineTarget,null,'reproduced old checkpoint lost the queue marker');
 assert.equal(report.simulated,0);assert.equal(loaded.rifts.wins,1);
 assert.equal(loaded.rifts.queue.length,2);
 assert.equal(loaded.rewardMeta.wins,0,'old global win ledger never saw the rift payout');
}
const {s,ids}=gap(G);
assert.equal(s.rewardMeta.wins,1);assert.equal(s.rewardMeta.history[0].rift.tier,0);
const {loaded:full,report}=settle(G,s,480);
assert.equal(s.offlineTarget,':rift');assert(report.rift);assert.equal(report.riftWins,2);assert.equal(full.rifts.wins,3);assert.equal(full.rifts.losses,0);
assert(!full.run&&!full.fight);assert.equal(full.rifts.highest,2);
assert.equal(full.rifts.queue.length,0);assert.equal(full.rifts.offlineLeft,s.rifts.offlineLeft-report.simulated);
assert(full.rifts.stones.find(x=>x.id===ids[3])?.stored,'stash untouched');
assert(!full.rifts.stones.some(x=>ids.slice(0,3).includes(x.id)),'used stones cannot reappear');
assert.equal(full.rewardMeta.wins,3);assert.equal(full.rewardMeta.offlineWins,2);assert.equal(full.rewardMeta.autoWins,3);
assert.deepEqual(plain(full.rewardMeta.history.map(v=>[v.mode,v.rift.tier])),[['offline',2],['offline',1],['auto',0]]);
const session=G.rewardReport(full).session;
assert.equal(session.wins,2);assert.equal(session.values.gold,report.gold);assert.equal(session.values.jp,report.jp);
assert.equal(full.rewardMeta.values.gold-s.rewardMeta.values.gold,report.gold);
assert.equal(session.items.filter(x=>x.type==='resource'&&x.id==='cubes').reduce((n,x)=>n+x.count,0),full.cubes-s.cubes);
const stones=session.items.filter(x=>x.type==='riftStone');
assert(stones.length>=1&&stones.every(x=>full.rifts.stones.some(y=>y.id===x.stoneId&&x.id===[y.theme,y.tier,y.rarity].join('~'))));
assert.equal(new Set(stones.map(x=>x.stoneId)).size,stones.length);
assert.equal(report.auraChests,session.items.filter(x=>x.type==='auraChest').reduce((n,x)=>n+x.count,0));
assert.deepEqual(plain(load(G,full).rewardMeta),plain(full.rewardMeta));
const idempotent=load(G,full);
assert.equal(G.settleOffline(idempotent,T+480000,rng),null);
const noMore=settle(G,idempotent,1,T+480000);
assert.equal(noMore.report.simulated,0);assert.equal(noMore.loaded.rewardMeta.wins,3);assert.equal(noMore.loaded.cubes,full.cubes);
const inSync=['gold','jp','kills','potions','cubes','armorCubes','skillCubes','ancient','cards','owned','items','echo','aura'];
const online=load(G,s);
for(let t=0;t<report.simulated;t+=.25)G.tick(online,rng,.25);
for(const k of inSync)assert.deepEqual(plain(online[k]),plain(full[k]),'continuous online '+k);
assert.deepEqual(plain(online.rifts.stones),plain(full.rifts.stones));
assert.equal(online.rewardMeta.offlineWins,0);
assert.equal(online.rewardMeta.wins,full.rewardMeta.wins);
{
 const intermediate=load(G,s);intermediate.rifts.offlineLeft=1.5;
 const short=settle(G,intermediate,0.5);assert.equal(short.report,null);assert(!short.loaded.run);
 assert.deepEqual(plain(short.loaded.rifts.queue),ids.slice(1,3));
 const {loaded,report:limited}=settle(G,short.loaded,6);assert.equal(limited.simulated,1);assert.equal(loaded.rifts.offlineLeft,.5);
 assert.equal(loaded.run.stone.id,ids[1]);assert.equal(loaded.rewardMeta.wins,1);
 const spent=load(G,loaded);
 const noBudget=settle(G,spent,6,T+6000);
 assert.equal(noBudget.report.simulated,0);assert.equal(noBudget.loaded.run.stone.id,ids[1]);assert.equal(noBudget.loaded.rifts.offlineLeft,.5);
}
for(const [label,edit] of [
 ['disabled auto',x=>{x.rifts.auto=false;}],
 ['disabled offline',x=>{x.rifts.offline=false;}],
 ['no queue',x=>{x.rifts.queue=[];}],
 ['rest required',x=>{x.hp=1;}],
 ['ineligible tier',x=>{x.rifts.highest=-1;}],
 ['no previous victory',x=>{x.rifts.last=null;}],
 ['reserved loot',x=>{x.echo.reserve=G.Echo.createItem(x,'wing',1,rng);}],
]){
 const state=load(G,s);edit(state);const row=settle(G,state,8);
 assert.equal(state.offlineTarget,null,label);assert.equal(row.report.simulated,0,label);assert(!row.loaded.run,label);
 assert.equal(row.loaded.rewardMeta.wins,1,label);assert.deepEqual(plain(row.loaded.rifts.queue),plain(state.rifts.queue),label);
}
{
 // Near-tier loot uses the usual randomized gear table. Choose a fixed,
 // known seed with a valuable roll and exercise the real reserved item path.
 const {s:z}=make(G,55);
 const stone=G.Rifts.stone(z,z.rifts.queue[1]);stone.seed=1;
 // Use tier 2 as the completed run and leave tier 1 as the queued target.
 z.rifts.stones.push({...z.run.stone});z.run=null;
 assert(G.Rifts.enter(z,stone.id));
 while(z.owned.length<G.ITEM_LIMIT)assert(G.grantGear(z,'hood',rng));
 z.run.room=G.Rifts.rooms(z.run).length-1;
 assert(G.Rifts.begin(z));z.fight.hp=1;z.fight.riftShield=0;
 assert(G.cast(z,'cleave',rng));
 assert(z.pendingLoot,'fixture must exercise full inventory and a real high-quality drop');
 const loot=z.rifts.last.loot,gear=z.rewardMeta.history[0].items.find(v=>v.type==='gear');
 assert.equal(loot.gearStatus,'pending');assert.equal(gear.status,'pending');
 assert.equal(gear.id,z.pendingLoot.model);assert.equal(gear.rarity,z.pendingLoot.item.rarity);
 assert.equal(gear.count,1);assert.equal(z.owned.length,G.ITEM_LIMIT);
 const blocked=settle(G,z,120);
 assert.equal(blocked.report.simulated,0);assert.equal(blocked.loaded.rewardMeta.wins,1);
 assert.deepEqual(plain(blocked.loaded.pendingLoot),plain(z.pendingLoot));
 const removed=blocked.loaded.owned.find(id=>G.gearModel(id)==='hood');
 assert(G.sellGear(blocked.loaded,removed)&&G.claimPendingLoot(blocked.loaded));
 assert(!blocked.loaded.pendingLoot);assert.equal(blocked.loaded.owned.length,G.ITEM_LIMIT);
 const resumed=settle(G,blocked.loaded,1,T+120000);assert.equal(resumed.report.simulated,1);
 assert.equal(resumed.loaded.run.stone.tier,1);assert.equal(resumed.loaded.rewardMeta.wins,1);
 console.log('PASS actual saturated bag: reserved gear survives reload, blocks queue until claimed, then opens one next stone',JSON.stringify({seed:stone.seed,rarity:gear.rarity,item:gear.id}));
}
{
 // Aura loot has no forced roll; find a repeatable profile name in the real loot entropy.
 let chest=null;
 for(let i=0;i<80&&!chest;i++){
  const {s:z}=make(G,55);z.name='Rift chest QA '+i;
  const stone=G.Rifts.stone(z,z.rifts.queue[1]);z.run=null;
  assert(G.Rifts.enter(z,stone.id));z.rifts.queue=[];
  z.run.room=G.Rifts.rooms(z.run).length-1;
  assert(G.Rifts.begin(z));z.fight.hp=1;z.fight.riftShield=0;
  const out=settle(G,z,1);if(out.report.auraChests)chest={...out,name:z.name};
 }
 assert(chest,'fixture must exercise the actual elemental chest payout');
 assert.equal(chest.loaded.aura.chests,1);assert.equal(chest.report.auraChests,1);
 assert.equal(G.rewardReport(chest.loaded).session.items.filter(x=>x.type==='auraChest').reduce((n,x)=>n+x.count,0),1);
 const replay=load(G,chest.loaded);assert.equal(replay.aura.chests,1);assert.equal(G.settleOffline(replay,T+1000,rng),null);
 assert.equal(replay.rewardMeta.history[0].items.filter(x=>x.type==='auraChest').length,1);
 console.log('PASS real elemental chest credited exactly once and reproducibly persisted',chest.name);
}
console.log('PASS old queue/ledger regression; 3-tier continuous versus split, per-clear ledger, exact rewards, budget, short return, repeated restore, stash and blocked/disabled queues',JSON.stringify({tiers:full.rewardMeta.history.map(x=>x.rift.tier),wins:full.rifts.wins,offline:full.rewardMeta.offlineWins,seconds:report.simulated,stones:stones.map(x=>x.stoneId)}));
