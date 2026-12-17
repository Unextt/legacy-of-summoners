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
