'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const rng=()=>.5;
function hero(path,spec=null,lv=10,jlv=3){
 const s=G.fresh('R1.4 profession test','shadow');Object.assign(s,{lv,path,spec,jlv,jp:120,bosses:['guard']});
 if(path==='summoner'){const id=G.grantPet(s,'wolf');assert(id&&G.assignPet(s,id,'active'));}
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;
}
function begin(s,id='warden'){
 assert(G.start(s,id));s.fight.heroNext=100;s.fight.petNext=100;s.fight.enemyNext=100;s.fight.bossNext=100;
}
function cast(s,k){
 assert(G.cast(s,k,rng),k);
 while(s.fight?.casting)G.tick(s,rng,.25);
}
function early(path,key){
 const s=hero(path),p='path_'+path+'_';
 for(const id of Object.keys(G.PM.catalog).filter(x=>x.startsWith(p)))assert(G.PM.quote(s,id).can);
 assert(G.PM.train(s,p+key));assert.equal(s.jp,0);
 for(const id of Object.keys(G.PM.catalog).filter(x=>x.startsWith(p)))assert(!G.PM.quote(s,id).can);
 s.jp=5000;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}
{
 const a=early('mage','reservoir'),b=early('mage','focus');
 for(const s of [a,b]){assert(G.learn(s,'arcane'));assert(G.learn(s,'ward'));begin(s);s.mp=30;cast(s,'arcane');}
 assert(Math.abs(a.mp-b.mp-2)<.01,'refund (MP)');
 const cd=b.fight.cd.arcane;cast(b,'ward');assert.equal(b.fight.cd.arcane,cd-1,'ward spell follow-up');
}
{
 const a=early('warrior','constitution'),b=early('warrior','precision');
 for(const s of [a,b]){assert(G.learn(s,'cleave'));begin(s);s.fight.telegraph=1;cast(s,'cleave');}
 assert.equal(a.fight.shield,Math.ceil(G.maxHp(a)*.04));
 assert.equal(b.fight.shield,0);assert.equal(b.fight.heroNext,99.5);
}
{
 const a=early('summoner','bond'),b=early('summoner','vitality');
 for(const s of [a,b]){assert(G.learn(s,'bond'));begin(s);s.hp=Math.floor(s.hp*.40);cast(s,'bond');}
 assert.equal(a.fight.petNext,99.5);assert.equal(a.fight.shield,0);assert.equal(b.fight.shield,Math.ceil(G.maxHp(b)*.04));
}
let n=0;
for(const [path,d] of Object.entries(G.paths))for(const spec of d.specs){
 const k='legend_'+spec,s=hero(path,spec,60,50);s.professionMastery[k]=7;s.jp=300000;
 assert.equal(G.load(JSON.stringify(s))?.professionMastery[k],7,'partial old rank kept');
 const q=G.PM.bulkQuote(s,k);assert(q.can);assert.equal(q.rank,7);assert.equal(q.target,10);assert.equal(q.cost,620+630+640);
 assert.equal(G.PM.impact(s,k,7),null);
 assert(G.PM.train(s,k,true));assert.equal(s.jp,300000-q.cost);assert.equal(s.professionMastery[k],10);
 assert(!G.PM.bulkQuote(s,k).can);
 const impact=G.PM.impact(s,k,10);assert(G.skills[impact.skill]);assert.equal(G.skills[impact.skill].spec,spec);
 assert(G.learn(s,impact.skill));s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);begin(s,'frostking');s.mp=60;
 const initial={mp:s.mp,heroNext:s.fight.heroNext,petNext:s.fight.petNext};cast(s,impact.skill);
 if(path==='warrior')assert.equal(initial.heroNext-s.fight.heroNext,impact.value);
 if(path==='summoner')assert.equal(initial.petNext-s.fight.petNext,impact.value);
 // The Mage hook is exercised through Arcane above. Here compare against an identical spec
 // without the rank-10 bonus, retaining rank 9 so maximum-MP stats are nearly identical.
 if(path==='mage'){
  const old=hero(path,spec,60,50);old.jp=300000;old.professionMastery[k]=9;assert(G.learn(old,impact.skill));
  old.bosses=s.bosses;begin(old,'frostking');old.mp=60;cast(old,impact.skill);
  assert(Math.abs(s.mp-old.mp-impact.value)<.05,spec+' signature MP difference');
 }
 s.fight=null;s.lv=150;while(G.PM.train(s,k,true)){}
 assert.equal(s.professionMastery[k],100);assert.equal(300000-s.jp,104500-G.PM.catalog[k].cost.slice(0,7).reduce((a,b)=>a+b,0)+20);
 n++;
}
console.log('PASS 6 competing profession milestones in real level-10 battles; bundled signatures, original JP curve and partial-rank save roundtrip for all '+n+' specializations');
