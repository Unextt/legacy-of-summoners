'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,loadEngine,get}=require('./merge-pwa-fixture.cjs');
const old=loadEngine(get(process.env.RIFT_GUARDIAN_BASE||'d9cf445e32822d28a6e9f3a93190bf7806121125'));
const next=loadEngine(fs.readFileSync(GAME));
const rng=()=>.37,restore=(G,s)=>{const copy=G.load(JSON.stringify(s));assert(copy,'restore '+(s.run?.phase??s.run?.room));return copy};
const beforeQ=(G,s)=>JSON.parse(JSON.stringify(G.Rifts.rules(s)));
function starter(G,lv,theme,tier,seed=113){
 const R=G.Rifts,s=G.fresh('Rift guardian QA','shadow');s.lv=lv;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 const x=R.claimStarter(s);x.theme=theme;x.seed=seed;
 assert.equal(R.entryReason(s,x,tier),'');assert(R.enter(s,x.id,tier));return s;
}
function beginBoss(G,s){
 const R=G.Rifts;
 while(R.current(s).kind!=='boss'){
  assert(R.current(s));
  if(['trial','altar','cache'].includes(R.current(s).kind))assert(R.choose(s,false));else{assert(R.begin(s));R.victory(s);}
 }
 assert(R.begin(s));return beforeQ(G,s);
}
for(const theme of ['forest','ice','fire'])for(let tier=0;tier<8;tier++){
 const A=old.Rifts,R=next.Rifts;
 let a=starter(old,1,theme,tier),b=starter(next,1,theme,tier);
 const oldStats=beginBoss(old,a),newStats=beginBoss(next,b);
 const guard=next.enemies.find(e=>e.id==='guard');
 if(tier===0){
  assert.deepEqual([oldStats.maxHp,oldStats.atk],[64,5]);
  assert.deepEqual([newStats.maxHp,newStats.atk,newStats.interval,newStats.armor,newStats.resist],[guard.hp,guard.atk,1.5,4,3]);
 }else assert.deepEqual(newStats,oldStats);
 assert.deepEqual(beforeQ(next,restore(next,a)),oldStats);
 A.victory(a);R.victory(b);
 const decision=restore(next,a);assert(R.decision(decision));assert(R.resolveDecision(decision,true));
 assert(A.resolveDecision(a,true));assert.deepEqual(beforeQ(next,restore(next,a)),beforeQ(old,a));
 assert.deepEqual(beforeQ(next,decision),beforeQ(old,a));
 const bank=restore(next,b),lose=restore(next,b),win=restore(next,b),reward=R.decision(b);
 assert(R.resolveDecision(bank,false));assert.equal(bank.rifts.last.loot.cubes,reward.safeCubes);
 assert(R.resolveDecision(win,true));assert(Math.abs(win.fight.maxHp-newStats.maxHp*.40)<=.70001);
 assert.equal(win.fight.bossNext,.75);
 const live=restore(next,win);
 live.fight.heroNext=60;next.tick(live,rng,.75);assert(live.fight.telegraph>0,'missing early warning');
 assert(R.victory(live)===true);assert.equal(live.rifts.last.loot.cubes,reward.wagerCubes);assert.equal(live.rifts.wins,1);
 assert(!R.resolveDecision(live,true));assert.equal(restore(next,live).cubes,live.cubes);
 assert(R.resolveDecision(lose,true));
 lose.fight.elapsed=29.75;next.tick(lose,rng,.25);
 assert.equal(lose.rifts.last.wager,'lost');assert.equal(lose.rifts.last.loot.cubes,0);assert.equal(lose.rifts.wins,1);
 for(const key of ['gold','jp','xp','armorCubes','ancient'])assert.equal(live[key],bank[key]);
}
function naturalFirst(G,level,seed){
 const R=G.Rifts,s=starter(G,level,'forest',0,seed);
 if(level>1){
  s.jp=2000;s.potions=6;
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const picked=Object.keys(G.gear).filter(k=>G.gear[k].slot===slot&&G.gear[k].lv<=level&&!G.gear[k].dropOnly&&!G.gear[k].fate).sort((a,b)=>G.gear[b].lv-G.gear[a].lv)[0];
   if(picked){const id=G.grantGear(s,picked,()=>.35);if(id&&G.equip(s,id))s.items[id].plus=2;}
  }
  const id=G.grantPet(s,'wolf');assert(id&&G.assignPet(s,id,'active'));s.pets[id].lv=level;
  for(const k of ['bolt','drain','ward','stun'])while(G.canLearn(s,k)&&s.skill[k]<3&&G.learn(s,k)){}
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 }
 const stages=[];
 for(let i=0;s.run&&i<12;i++){
  const row=R.current(s),wager=!!R.decision(s);
  if(wager)assert(R.resolveDecision(s,true));
  else if(['trial','altar','cache'].includes(row.kind)){assert(R.choose(s,false));continue;}
  else assert(R.begin(s));
  let warn=false,seconds=0;
  while(s.fight&&seconds<420){
   if(s.fight.telegraph>0){warn=true;G.cast(s,'stun',rng);if(s.fight.telegraph>0)G.cast(s,'ward',rng);}
   if(s.hp<G.maxHp(s)*.48)G.potion(s);
   if(s.hp<G.maxHp(s)*.8)G.cast(s,'drain',rng);
   G.cast(s,'bolt',rng);G.tick(s,rng,.25);seconds+=.25;
  }
  if(row.kind==='boss')stages.push({seconds,warn});
 }
 return {status:s.rifts.last.status,wager:s.rifts.last.wager,stages};
}
const seeds=[113,224,337,448,551,662,773,884];
for(const seed of seeds){
 assert.equal(naturalFirst(old,1,seed).wager,'won');
 assert.equal(naturalFirst(next,1,seed).status,'Поражение');
 const prepared=naturalFirst(next,5,seed);
 assert.equal(prepared.wager,'won');
 assert(prepared.stages[1].warn&&prepared.stages[1].seconds<30);
}
console.log('PASS: 24 tier/theme cases with exact archived save parity, early warnings, bank/x2/timeout payouts and 24 actual starter/prepared routes');
