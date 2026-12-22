'use strict';
// Reward-path fixtures, not a difficulty simulation. Real starts/ticks/settlement,
// with enemy HP shortened so the tests cover many fixed entropy seeds quickly.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {loadEngine,get,GAME}=require('./merge-pwa-fixture.cjs');
const A=loadEngine(get(process.env.GEAR_BASE||'5ca7f3e10a3e021776917e43b5218c98453613c2')),B=loadEngine(fs.readFileSync(GAME));
const plain=x=>JSON.parse(JSON.stringify(x)),eq=(a,b)=>assert.deepEqual(plain(a),plain(b));
const load=(g,s)=>{const a=g.load(JSON.stringify(s));assert(a,'save rejected');return a;};
const dice=()=>.37;
const counts={ordinary:[0,0,0,0],named:[0,0,0,0],dungeon:[0,0,0,0]};
const gearRows=s=>s.rewardMeta.history[0].items.filter(i=>i.type==='gear');
function rift(g,n,named=false,tier=2,lv=30,auto=false){
 const s=g.fresh('DropQA '+n,'dawn');s.lv=lv;s.hp=g.maxHp(s);s.mp=g.maxMp(s);
 s.rifts.legendActs=['forest','ice','fire'];const x=named?g.Rifts.claimLegend(s,'glass'):g.Rifts.claimStarter(s);
 assert(x);x.seed=n+1;s.rifts.auto=auto;
 if(auto){const q={id:s.rifts.seq++,seed:129,rarity:2,tier:2,theme:'ruins',stored:false};s.rifts.stones.push(q);assert(g.Rifts.toggleQueue(s,q.id));}
 assert(g.Rifts.enter(s,x.id,tier));return s;
}
function toDecision(g,s){
 for(let i=0;s.run&&s.run.phase!=='decision'&&i<120;i++){
  const row=g.Rifts.current(s);if(['altar','trial','cache'].includes(row.kind)){assert(g.Rifts.choose(s,false));continue;}
  if(!s.fight)assert(g.Rifts.begin(s));
  s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;g.tick(s,dice,.25);
 }
 assert.equal(s.rifts.last?.status,'Победа',JSON.stringify({run:s.run,auto:s.rifts.auto,wins:s.rifts.wins})) ;
 return s;
}
function settle(g,s){if(g.Rifts.decision(s))assert(g.Rifts.resolveDecision(s,false));return s;}
function withoutGear(s){const o=plain(s.rifts.last.loot);for(const k of ['gear','gearRarity','gearStatus','extraGear'])delete o[k];return o;}
for(const named of [false,true])for(let n=0;n<100;n++){
 const old=rift(A,n,named),s=rift(B,n,named);
 assert.equal(s.run.gearRolls,3);const archived=load(B,old);assert.equal(archived.run.gearRolls,undefined);
 settle(A,toDecision(A,old));settle(B,toDecision(B,archived));settle(B,toDecision(B,s));
 eq(archived.rifts.last,old.rifts.last);eq(archived.rewardMeta.history,old.rewardMeta.history);
 eq(withoutGear(s),withoutGear(old)); // other drops, quantities, stones, pets/companions
 const rows=gearRows(s);assert(rows.length<4);if(named){assert(rows.length>0&&rows[0].rarity>=2);}
 counts[named?'named':'ordinary'][rows.length]++;
 eq(gearRows(load(B,s)),rows);
}
assert(counts.ordinary.every(Boolean));assert.deepEqual(counts.named.map(Boolean),[false,true,true,true]);
for(const named of [true,false]){
 const s=toDecision(B,rift(B,7,named,0,150));assert(!gearRows(s).length);assert(!s.rifts.last.loot.gear);
}
// The optional wager pays only cubes; toggling, reloading or re-closing does not roll gear again.
for(const win of [true,false]){
 let s=toDecision(B,rift(B,27));const gear=plain(gearRows(s)),owned=plain(s.owned);
 s=load(B,s);assert(B.Rifts.resolveDecision(s,true));
 if(win){s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=20;B.tick(s,dice,.25);}else B.Rifts.lose(s,'Отступление');
 assert(!s.run);eq(gearRows(s),gear);eq(s.owned,owned);eq(gearRows(load(B,s)),gear);
 assert(!B.Rifts.resolveDecision(s,true));
}
// Two actual queued runs have distinct ledgers and cannot start again after reload.
{
 const s=rift(B,9,false,2,30,true);toDecision(B,s);
 assert(!s.run);assert(B.Rifts.follow(s));toDecision(B,s);
 assert.equal(s.rifts.wins,2);assert.equal(s.rewardMeta.wins,2);assert.equal(new Set(s.rewardMeta.history.map(h=>h.rift?.stoneId)).size,2);
 eq(load(B,s).rewardMeta.history,s.rewardMeta.history);
}
function dungeon(g,n,id='roots',tier=1){
 const s=g.fresh('Dungeon DropQA '+n,'shadow');s.lv=id==='roots'?10:150;s.bosses=g.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 if(g.dungeons[id].requires){s.keys[g.dungeons[id].requires]=1;s.clears[g.dungeons[id].requires]=1;}
 if(tier===2)s.clears[id]=1;
 if(g.Roots.supports(id)){assert(g.Roots.select(s,'tier',tier,id));assert(g.Roots.select(s,'slot','belt',id));}
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);assert(g.enterDungeon(s,id));return s;
}
function finishDungeon(g,s){
 while(s.run){assert(g.nextRoom(s));s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=15;g.tick(s,dice,.25);assert(!s.fight);}
 return s;
}
for(let n=0;n<100;n++){
 const tier=n%2+1,old=dungeon(A,n,'roots',tier),s=dungeon(B,n,'roots',tier),archived=load(B,old);
 assert.equal(s.run.gearRolls,3);finishDungeon(B,s);finishDungeon(A,old);finishDungeon(B,archived);
 eq(archived.rewardMeta.history,old.rewardMeta.history);
 const rows=gearRows(s);assert(rows.length>=1&&rows.length<=3);assert.equal(rows[0].roots.slot,'belt');assert.equal(B.gear[rows[0].id].slot,'belt');counts.dungeon[rows.length]++;
 eq(s.rewardMeta.history[0].items.filter(x=>x.type!=='gear'),old.rewardMeta.history[0].items.filter(x=>x.type!=='gear'));eq(gearRows(load(B,s)),rows);
}
assert.deepEqual(counts.dungeon.map(Boolean),[false,true,true,true]);
for(const id of Object.keys(B.dungeons)){
 const s=dungeon(B,20,id);finishDungeon(B,s);const r=gearRows(s);assert(r.length>=1&&r.length<=3,id);
 if(B.Roots.supports(id))assert.equal(r[0].roots.slot,'belt');
}
// Repeated real standard field and boss wins keep exactly the prepatch table.
for(const target of ['wolf','guard'])for(const val of [.03,.59,.97]){
 let ledgers=[];for(const g of [A,B]){
  const s=g.fresh('Unchanged hunt','dawn');s.lv=12;s.hp=g.maxHp(s);s.mp=g.maxMp(s);assert(g.start(s,target));
  s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=20;g.tick(s,()=>val,.25);
  ledgers.push(plain(g.rewardReport(s).last.items));
 }eq(...ledgers);
}
// A full bag must never turn another roll into a second reference to the same prize.
function fill(s){while(s.owned.length<B.ITEM_LIMIT)assert(B.grantGear(s,'blade'));return s;}
function claimFIFO(s,expected){
 let claimed=0;
 while(s.pendingLoot){const p=plain(s.pendingLoot),slot=s.owned.find(k=>B.gearModel(k)==='blade'&&k!==s.weapon);assert(slot);
  assert(B.sellGear(s,slot));const k=B.claimPendingLoot(s);assert(k);assert.equal(B.gearModel(k),p.model);
  eq(s.items[k].lines,p.item.lines);claimed++; s=load(B,s);
 }
 assert.equal(claimed,expected);assert(!s.pendingLootQueue);assert(!B.claimPendingLoot(s));
 return s;
}
let checked={named:false,dungeon:false};
for(let n=0;n<200&&(!checked.named||!checked.dungeon);n++){
 if(!checked.named){
  const s=fill(rift(B,n,true));toDecision(B,s);
  const rows=gearRows(s),pending=rows.filter(i=>i.status==='pending');
  assert(rows.every(i=>['pending','sold'].includes(i.status)));assert.equal(pending.length,Number(!!s.pendingLoot)+(s.pendingLootQueue?.length||0));
  if(pending.length===3){claimFIFO(load(B,s),3);checked.named=true;}
 }
 if(!checked.dungeon){
  const s=dungeon(B,n,'roots');const rooms=B.dungeons.roots.rooms;
  for(let i=0;i<rooms.length-1;i++){assert(B.nextRoom(s));s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;B.tick(s,dice,.25);}
  fill(s);finishDungeon(B,s);const rows=gearRows(s),pending=rows.filter(i=>i.status==='pending'&&!i.roots);
  assert.equal(rows[0].status,'pending');assert.equal(rows[0].id,s.rootsPrize.model);
  assert.equal(pending.length,Number(!!s.pendingLoot)+(s.pendingLootQueue?.length||0));
  if(pending.length===2){const l=claimFIFO(load(B,s),2);assert(B.sellGear(l,l.owned.find(k=>B.gearModel(k)==='blade'&&k!==l.weapon)));assert(B.Roots.claim(l));assert(!B.Roots.claim(l));checked.dungeon=true;}
 }
}
assert(checked.named&&checked.dungeon);
console.log('Drop counts / 100',counts,'; active old runs: 300 exact; ×2, queue, practice, regular/hidden dungeons and field parity OK.');
