'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const rng=()=>.5;
function start(path,race,rank){
 const s=G.fresh('R1.4 race test',race);Object.assign(s,{lv:10,path,jlv:3,jp:5000,bosses:['guard']});
 const key='race_'+race+'_0';
 for(let i=0;i<rank;i++)assert(G.growthTrain(s,key));
 assert.equal(s.jp,5000-[40,80,160,320,640].slice(0,rank).reduce((a,b)=>a+b,0));
 const restored=G.load(JSON.stringify(s));assert(restored);assert.equal(restored.growthMastery[key]||0,rank);
 assert.equal(G.growthQuote(s,key).rank,rank);
 for(const k of ['drain','curse','ward','stun'])assert(G.learn(s,k),k);
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);assert(G.start(s,'warden'));
 s.fight.heroNext=100;s.fight.petNext=100;s.fight.enemyNext=100;s.fight.bossNext=100;
 return s;
}
function cast(s,k){
 assert(G.cast(s,k,rng),k);
 while(s.fight?.casting)G.tick(s,rng,.25);
}
for(const path of Object.keys(G.paths)){
 for(const [rank,i] of [1,3,5].map((n,i)=>[n,i])){
  const n=6+i*3;
  {
   const a=start(path,'shadow',rank),b=start(path,'shadow',0),c=start(path,'shadow',rank);
   for(const s of [a,b])cast(s,'curse');
   for(const s of [a,b,c]){s.mp=25;cast(s,'drain');}
   assert(Math.abs(a.mp-b.mp-(3+i*2))<.05,path+' shadow mana');
   assert(Math.abs(c.mp-b.mp)<.05,path+' no unearned mana');
  }
  {
   const a=start(path,'dawn',rank),b=start(path,'dawn',0),c=start(path,'dawn',rank);
   for(const s of [a,b])s.hp=Math.floor(s.hp*.40);
   for(const s of [a,b,c])cast(s,'ward');
   assert(a.fight.shield>b.fight.shield);assert.equal(b.fight.shield,c.fight.shield);
   assert.equal(a.fight.shield,Math.ceil(G.maxHp(a)*(.20+.04*a.skill.ward+n/100)));
  }
  {
   const a=start(path,'wild',rank),b=start(path,'wild',0),c=start(path,'wild',rank);
   for(const s of [a,b,c]){s.hp=Math.floor(s.hp*.40);cast(s,'curse');assert(s.fight.racial.poison>0);}
   for(const s of [a,b])s.fight.telegraph=2;
   for(const s of [a,b,c])cast(s,'stun');
   assert.equal(a.fight.telegraph,0);assert.equal(b.fight.telegraph,0);
   assert.equal(a.fight.racial.poison,0);
   assert(c.fight.racial.poison>0&&b.fight.racial.poison>0);
   assert(a.hp-b.hp>0);
   assert.equal(a.hp-b.hp,Math.ceil(G.maxHp(a)*n*b.fight.racial.poison/800));
  }
 }
}
console.log('PASS race milestones at ranks 1, 3 and 5 for all 9 race/profession pairings, including old-save round-trip, costs and failed triggers');
