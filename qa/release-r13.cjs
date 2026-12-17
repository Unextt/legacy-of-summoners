'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const kernel=fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const G=new Function(kernel.replace('return {LivingWorld','return {LivingWorld,offlineRewardStates,win')+'\nreturn Game')();
for(const [lv,factor] of [[1,.9],[30,.75],[65,.6],[95,.45],[120,.35],[140,.25]]){
 const s=G.fresh('R13');s.lv=lv;const active=G.gain(s,10000);assert.equal(active,10000*factor);
 const o=G.fresh('R13');o.lv=lv;G.offlineRewardStates.add(o);assert.equal(G.gain(o,10000),active/2);G.offlineRewardStates.delete(o);
}
for(const e of G.enemies.filter(e=>e.boss))assert(e.hp>=e.riftHp*1.4);
for(let i=0;i<6;i++){
 const s=G.fresh('R13');s.lv=150;s.clears.eternalTrial=1;s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.dominion=G.Dominion.get(s);
 const required=[1,3,5,7,10,13][i];assert(!G.Dominion.allowed(s,'lord',i,1));s.dominion.lands[required]=1;
 for(const roll of [.1,.9]){
  const before=[s.gold,s.jp,s.ancient,s.owned.length];assert(G.Dominion.enter(s,'lord',i,1));s.fight.hp=0;G.win(s,()=>roll);
  assert.equal(s.gold-before[0],1800);assert.equal(s.jp-before[1],300);assert.equal(s.ancient-before[2],2);assert.equal(s.owned.length-before[3],roll<.5?1:0);
  assert.equal(G.rewardReport(s).last.dom.i,i);const loaded=G.load(JSON.stringify(s));assert(loaded);assert.equal(loaded.rewardMeta.history[0].dom.i,i);assert.equal(loaded.rewardMeta.history[0].values.gold,1800);
 }
}
console.log('R1.3 XP and all six lord reward paths PASS');

 // R1.3 acceptance diagnostics: real XP award function and actual combat ticks.
 const {loadEngine,get}=require('./merge-pwa-fixture.cjs');
 const {builds,make,seed,rotate}=require('./v018-rifts-balance.cjs');
 const R12=loadEngine(get('aba3f1ca7a80095e99dce5e67d9099214d2c0db0'));
 const current=loadEngine(fs.readFileSync('summoners-v010c-demo.html'));
 function progression(engine,offline){
  const s=engine.fresh('Progression QA'),milestones={},targets=[20,50,80,110,130,150];
  // Isolate progression from equipment, optional bonuses, quests and time spent in combat.
  let awards=0;
  if(offline) G.offlineRewardStates.add(s);
  while(s.lv<150&&awards<250000){
   const e=engine.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&e.lv<=s.lv).sort((a,b)=>b.lv-a.lv)[0];
   assert(e&&e.xp>0,'missing eligible enemy at '+s.lv);
   const raw=Math.floor(e.xp*(s.lv>=50?.82:1));
   const previous=s.lv;engine.gain(s,raw);awards++;
   for(const t of targets)if(previous<t&&s.lv>=t)milestones[t]=awards;
  }
  assert.equal(s.lv,150,'progression must reach level cap');
  return milestones;
 }
 // Use the exposed engine for the offline flag, rather than a flag from another VM.
 const prior=progression(R12,false),active=progression(current,false),offline=progression(G,true);
 assert(active[150]>prior[150],'R1.3 should slow progression');
 assert(offline[150]>active[150],'offline progression should be slower');
 console.log('R1.3 PROGRESSION '+JSON.stringify({prior,active,offline,unit:'synthetic XP awards, not playtime'}));
 const matrix=[];
 for(const [i,build] of builds.entries())for(const tier of [1,2,3,4,5])for(const band of (tier===1?[0,1,2]:[2]))for(const lord of [0,1,2,3,4,5]){
  const s=make(current,150,build,band,i);
  s.clears.eternalTrial=1;s.dominion=current.Dominion.get(s);
  s.dominion.lands[[1,3,5,7,10,13][lord]]=tier;
  s.dominion.lords.fill(tier-1);
  assert(current.Dominion.enter(s,'lord',lord,tier));
  const hp=s.fight.hp,rng=seed(13000+i*100+lord*10+band+(tier-1)*10000);let ticks=0;
  while(s.fight&&ticks<720){
   if(ticks%4===0)rotate(current,s,rng);
   current.tick(s,rng,.25);ticks++;
  }
  assert(Number.isFinite(s.hp)&&s.hp>=0);
  matrix.push({spec:build.spec,band,lord,tier,seconds:ticks/4,outcome:s.dominion.lords[lord]>=tier?'win':s.fight?'timeout':'defeat',heroHp:s.hp,bossHp:s.fight?.hp??null,initialBossHp:hp});
 }
 assert.equal(matrix.length,630);
 const groups={};
 for(const row of matrix){
  const key=row.tier+'/'+row.band;
  const g=groups[key]??={win:0,defeat:0,timeout:0};
  g[row.outcome]++;
 }
 assert.equal(groups['1/0'].win,0,'Basic equipment must not trivialize Tier 1');
 assert(matrix.filter(x=>x.tier===1&&x.band===2&&x.lord===0).every(x=>x.outcome==='win'),'Prepared builds must beat the first lord');
 assert(matrix.filter(x=>x.tier===1&&x.band===2&&x.lord===5&&x.outcome==='win').length<15,'Final lord must require more preparation');
 for(let lord=0;lord<6;lord++){
  let hp=0,atk=0;
  for(let tier=1;tier<=5;tier++){
   const s=current.fresh('Tier QA');s.lv=150;s.clears.eternalTrial=1;s.dominion=current.Dominion.get(s);s.dominion.lands.fill(5);s.dominion.lords.fill(tier-1);
   assert(current.Dominion.enter(s,'lord',lord,tier));assert(s.fight.maxHp>hp&&s.fight.dom.atk>=atk);hp=s.fight.maxHp;atk=s.fight.dom.atk;
  }
 }
 console.log('R1.3 LORD MATRIX SUMMARY '+JSON.stringify(groups));
 fs.mkdirSync('qa-output/release-i18n',{recursive:true});
 fs.writeFileSync('qa-output/release-i18n/r13-balance.json',JSON.stringify({progression:{prior,active,offline},matrix,limitations:'Synthetic XP awards; seeded combat samples capped at 180 seconds; equipment band 2 is held fixed across tiers; no actual player save or full campaign.'},null,2));

 // Verify the exact pool and reward preview against the real award path.
 for(const mode of ['land','elite','lord'])for(let i=0;i<(mode==='lord'?6:14);i++)for(let t=1;t<=5;t++){
  const s=G.fresh('Reward table QA');s.lv=150;s.clears.eternalTrial=1;
  s.dominion=G.Dominion.get(s);
  const q=G.Dominion.lootQuote(s,mode,i,t);
  assert(q.pool.length>0,mode+' '+i+' '+t+' has empty loot pool');
  assert(q.pool.every(id=>G.gear[id].slot===q.slot&&G.gear[id].lv>=135&&G.gear[id].lv<=150&&!G.gear[id].fate&&!G.gear[id].dropOnly));
  assert.equal(q.chance,mode==='elite'?30:100);
  const before=[s.gold,s.jp,s[q.key]];
  const drop=G.Dominion.award(s,{m:mode,i,t,name:'QA'},()=>.1);
  assert(drop&&q.pool.includes(drop.model));
  assert.deepEqual([s.gold-before[0],s.jp-before[1],s[q.key]-before[2]],[q.gold,q.jp,q.n]);
  const repeat=G.Dominion.lootQuote(s,mode,i,t);
  assert.equal(repeat.chance,q.repeatChance);
 }
 const deep=G.fresh('Abyss QA');deep.lv=150;deep.clears.eternalTrial=1;deep.dominion=G.Dominion.get(deep);deep.dominion.lords.fill(1);
 assert(G.Dominion.enter(deep,'deep',1,1));deep.fight.hp=0;G.win(deep,()=>.9);
 assert.equal(G.rewardReport(deep).last.values.crystals,1);
 const deepSave=G.load(JSON.stringify(deep));assert(deepSave);assert.equal(deepSave.rewardMeta.history[0].dom.m,'deep');assert.equal(deepSave.rewardMeta.history[0].values.crystals,1);
 console.log('R1.3 170 reward previews and currency-only Abyss history PASS');
