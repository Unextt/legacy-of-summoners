'use strict';
// Node 24, from root. Uses the real packed Game engine and real save journal.
const cp=require('node:child_process'),fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const BASE='491eae1a77915e81e94e703a1d840d4e68e9be84';
const A=loadEngine(cp.execFileSync('git',['show',BASE+':'+GAME],{maxBuffer:10*1024*1024}));
const B=loadEngine(fs.readFileSync(GAME));
const {Roots:R}=B;
const rnd=()=>.79,normal=()=>.5,clone=x=>JSON.parse(JSON.stringify(x));
const own=(x,k)=>Object.hasOwn(x,k);
const pilots=['roots','crypt','frostDungeon'];
const excluded=['hiddenCrypt','hiddenAsh','hiddenVoid','eternalTrial'];
const gearRows=(g,s)=>g.rewardReport(s)?.last?.items?.filter(x=>x.type==='gear')||[];
const targeted=(s)=>s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.type==='gear'&&x.roots);
function setup(G,id,lv=G.dungeons[id].lv,allGates=true){
 const s=G.fresh('Expedition acceptance','shadow');
 s.lv=lv;s.jp=300000;s.gold=400000;s.potions=12;
 if(allGates)s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const slot of G.Roots.slots){
  const models=Object.keys(G.gear).filter(k=>G.gear[k].slot===slot&&G.gear[k].lv<=lv&&!G.gear[k].dropOnly&&!G.gear[k].fate);
  const model=models.sort((a,b)=>G.gear[b].lv-G.gear[a].lv)[0];
  const k=G.grantGear(s,model);assert(k&&G.equip(s,k),slot);
 }
 for(const k of ['ward','stun','drain','curse'])if(G.skillCanTrain(s,k))assert(G.learn(s,k));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}
function win(G,s,rng=rnd){
 const f=s.fight,prior=s.kills;assert(f);
 Object.assign(f,{hp:1,heroNext:.25,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 G.tick(s,rng,.25);
 assert.equal(s.kills,prior+1);
 assert(!s.fight);
}
function pickSequence(s,boss,id,want){
 for(let i=100;i<50000;i++){
  const f=B.fateSelect(s,'dungeon',boss.lv,id,i+3,s.lv);
  if(!!f===want){s.kills=i;return f;}
 }
 throw Error('deterministic Fate witness for '+id);
}
function finish(G,s){
 for(let i=s.run.room;i<3;i++){
  if(!s.fight)assert(G.nextRoom(s));
  win(G,s);
 }
}
async function run(){
 const {createJournal}=await import('../src/save/journal.mjs');
 const aJournal=createJournal(A,'test',()=>null),bJournal=createJournal(B,'test',()=>null);
 const persisted=x=>{const s=bJournal.read(JSON.stringify(x));assert(s,'restore');return s;};
 const rootReport=[];
 assert.deepEqual(clone(B.dungeons),clone(A.dungeons));
 assert.deepEqual(clone(B.enemies),clone(A.enemies));
 assert.deepEqual(clone(B.FateChances),clone(A.FateChances));
 assert.equal(R.regionalIds.length,11);
 assert.deepEqual(Object.keys(B.dungeons).filter(id=>!R.supports(id)),excluded);
 assert.deepEqual(Object.keys(B.dungeons).filter(id=>R.supports(id)&&!R.regionalIds.includes(id)),pilots);
 for(const id of R.regionalIds){
  const d=B.dungeons[id],boss=B.enemies.find(e=>e.id===d.rooms.at(-1)),gate=B.zones[d.zone].requires,limit=d.entryLv;
  assert(R.supports(id)&&R.keepsRare(id)&&R.mechanics(id).length>=1&&R.mechanics(id).length<=2);
  assert(!B.dungeonOpen(setup(B,id,limit-1),id));
  if(gate)assert(!B.dungeonOpen(setup(B,id,limit,false),id));
  const baseline=setup(A,id,limit),same=setup(B,id,limit);
  assert(A.dungeonOpen(baseline,id)&&B.dungeonOpen(same,id));
  assert(A.enterDungeon(baseline,id)&&A.nextRoom(baseline));
  const bytes=JSON.stringify(baseline),legacyA=aJournal.read(bytes),legacyB=bJournal.read(bytes);
  assert(legacyA&&legacyB&&!R.active(legacyB)&&!legacyB.run.dungeonPlan);
  assert.deepEqual(clone(legacyA),clone(legacyB),id+' old active floor');
  finish(A,legacyA);finish(B,legacyB);
  assert.deepEqual(clone(legacyB),clone(legacyA),id+' old progression and drops unchanged');
  assert.deepEqual(clone(B.rewardReport(legacyB)),clone(A.rewardReport(legacyA)),id+' old summary exact');
  const normalClear=setup(B,id,limit),oldAtSameLevel=setup(A,id,limit);
  const before=normalClear.owned.length;
  pickSequence(normalClear,boss,id,false);oldAtSameLevel.kills=normalClear.kills;
  const levels=R.slots.map(slot=>{
   const range=R.levels(1,slot,id);
   assert(range.length>=2&&range[0]>=Math.max(1,boss.lv-13)&&range.at(-1)<=boss.lv&&range.at(-1)>=boss.lv-4);
   for(const k of R.models(1,slot,id))assert(B.gear[k].slot===slot&&!B.gear[k].fate&&!B.gear[k].dropOnly);
   assert.deepEqual(clone(R.levels(2,slot,id)),[range.at(-1)]);
   return clone(range);
  });
  assert(R.select(normalClear,'slot','ring',id));
  assert(!R.select(normalClear,'tier',2,id));assert(!R.select(normalClear,'slot','highly-invented-slot',id));
  assert.deepEqual(clone(persisted(normalClear).dungeonPlans[id]),{tier:1,slot:'ring'});
  assert(B.enterDungeon(normalClear,id)&&B.nextRoom(normalClear)&&R.active(normalClear));
  if(limit<B.zones[d.zone].lv)assert.equal(normalClear.run.entryLevel,limit,id+' legitimate early entry');
  assert.deepEqual(clone(normalClear.run.dungeonPlan),{dungeon:id,tier:1,slot:'ring'});
  assert(!R.select(normalClear,'slot','belt',id));assert(R.modifier(normalClear));
  assert(B.battleReport(normalClear).current);
  const bad=clone(normalClear);
  bad.run.dungeonPlan.dungeon=id==='ash'?'mistDungeon':'ash';
  assert(!bJournal.read(JSON.stringify(bad)),id+' reject copied contract');
  const resumed=persisted(normalClear);
  win(B,resumed);
  assert(!targeted(resumed).length&&resumed.run.room===1);
  assert(B.nextRoom(resumed));
  const f=resumed.fight,startHp=f.maxHp;
  assert(R.modifier(resumed));
  Object.assign(f,{hp:Math.floor(startHp*.53),heroNext:250,enemyNext:250,bossNext:250});
  B.tick(resumed,normal,.25);
  const mid=persisted(resumed);
  assert.equal(mid.fight.hp,resumed.fight.hp);
  if(R.modifier(mid)==='heavy')assert(mid.fight.telegraph>0&&mid.fight.dungeonHeavy==='spent');
  if(R.modifier(mid)==='recover')assert.equal(mid.fight.dungeonRecovery.phase,'casting');
  win(B,mid);assert(!targeted(mid).length);
  assert(B.nextRoom(mid)&&!R.modifier(mid));assert.equal(mid.fight.maxHp,boss.hp);
  win(B,mid);
  assert.equal(mid.owned.length,before+1);
  assert.equal(mid.clears[id],1);
  if(d.key)assert.equal(mid.keys[d.key],baseline.keys[d.key]+1);
  assert(!mid.run&&!mid.fight&&targeted(mid).length===1);
  const chosen=targeted(mid)[0];
  assert.deepEqual(clone(chosen.roots),{dungeon:id,tier:1,slot:'ring'});
  assert(R.models(1,'ring',id).includes(chosen.id));
  assert.deepEqual(clone(targeted(persisted(mid))),clone(targeted(mid)));
  assert(A.enterDungeon(oldAtSameLevel,id));finish(A,oldAtSameLevel);
  assert.deepEqual(clone(B.rewardReport(mid).last.values),clone(A.rewardReport(oldAtSameLevel).last.values),id+' fixed boss currency, stones and experience');
  const canFate=B.fateCandidates(B.FateCatalog,'dungeon',boss.lv,'hero').length>0;
  let witness=null;
  if(canFate){
   const b=setup(B,id),a=setup(A,id);
   witness=pickSequence(b,boss,id,true).id;a.kills=b.kills;
   assert(R.select(b,'slot','belt',id)&&B.enterDungeon(b,id)&&A.enterDungeon(a,id));
   finish(A,a);finish(B,b);
   assert.deepEqual(clone(gearRows(A,a).map(x=>x.id)),[witness],id+' old rare selected model');
   assert.equal(gearRows(B,b).length,2);
   assert(gearRows(B,b).some(x=>x.id===witness&&x.status==='kept'));
   assert(gearRows(B,b).some(x=>x.roots?.slot==='belt'&&R.models(1,'belt',id).includes(x.id)));
   assert.deepEqual(clone(A.rewardReport(a).last.values),clone(B.rewardReport(b).last.values));
  }
  rootReport.push({id,entry:limit,modifiers:R.mechanics(id),rewardLevels:levels[0],sourceRareWitness:witness,legacyExact:true,key:d.key||null});
 }
 const id='eternalDungeon',boss=B.enemies.find(e=>e.id===B.dungeons[id].rooms.at(-1));
 let full=setup(B,id);
 while(full.owned.length<B.ITEM_LIMIT)assert(B.grantGear(full,'robe'));
 const rare=pickSequence(full,boss,id,true).id;
 assert(R.select(full,'slot','head',id)&&B.enterDungeon(full,id));
 finish(B,full);
 assert(full.rootsPrize?.dungeon===id&&full.pendingLoot?.model===rare);
 assert.equal(full.keys.eternalDungeon,1);assert(!R.claim(full)&&!B.claimPendingLoot(full));
 assert(!B.enterDungeon(full,id));
 const reserve=clone(full.rootsPrize),unique=clone(full.pendingLoot);
 full=persisted(full);assert.deepEqual(clone(full.rootsPrize),reserve);assert.deepEqual(clone(full.pendingLoot),unique);
 const free=()=>assert(B.sellGear(full,full.owned.find(k=>B.gearModel(k)==='robe')));
 free();assert.equal(B.gearModel(R.claim(full)),reserve.model);assert(!R.claim(full));
 assert.equal(targeted(persisted(full))[0].status,'kept');
 free();assert.equal(B.gearModel(B.claimPendingLoot(full)),rare);assert(!B.claimPendingLoot(full));
 assert(B.dungeonOpen(full,'eternalTrial'),'key still opens the special dungeon');
 const badPlan=clone(full);badPlan.dungeonPlans.hiddenAsh={tier:1,slot:'head'};assert(!bJournal.read(JSON.stringify(badPlan)));
 for(const id of excluded){
  const d=B.dungeons[id],u=setup(B,id);
  u.keys[d.requires]=1;u.clears[d.requires]=1;
  assert(!R.select(u,'slot','ring',id)&&B.enterDungeon(u,id)&&u.keys[d.requires]===0);
  assert(!u.run.dungeonPlan&&B.nextRoom(u)&&!R.modifier(u)&&!R.active(u));
 }
 console.log(JSON.stringify({pass:true,base:BASE,newPolicies:rootReport,previousPilots:pilots,specialExcluded:excluded,lateTwoReserves:true},null,2));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
