'use strict';
// Run after node tools/build.mjs; old release used only for the untrained/old-rank oracle.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {get,loadEngine,GAME,plain}=require('./merge-pwa-fixture.cjs');
const OLD='5ca7f3e10a3e021776917e43b5218c98453613c2',A=loadEngine(get(OLD)),G=loadEngine(fs.readFileSync(GAME));
const stable=x=>JSON.stringify(x),rng=()=>.51,counts={oldPreviews:0,advanced:0,legacy:0,cadence:0,passives:0,positive:0,negative:0},combat=[];
function hero(g,path,spec,lv=150,race='shadow'){
 const s=g.fresh('Training',race);Object.assign(s,{lv,path,spec,jlv:50,jp:99999});
 s.bosses=g.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 const id=g.grantPet(s,'wolf');g.assignPet(s,id,'active');s.hp=g.maxHp(s);s.mp=g.maxMp(s);return s;
}
function castBegin(g,s,id){assert(g.start(s,id));s.fight.heroNext=100;s.fight.petNext=100;s.fight.enemyNext=100;s.fight.bossNext=100;}
const foes=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).sort((a,b)=>a.lv-b.lv);
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 for(const race of Object.keys(G.races)){
  const s=hero(G,path,spec,150,race),old=A.load(stable(s));assert(old,spec);
  for(const [k,d] of Object.entries(G.skills).filter(([k,a])=>G.canLearn(s,k))){
   for(const rank of (d.legend?[1,3,6,10]:[1,2,3,4,5]))for(const card of [0,5]){
    assert.equal(stable(G.skillPreview(s,k,rank,card)),stable(A.skillPreview(old,k,rank,card)),[race,k,rank,card].join('/'));counts.oldPreviews++;
   }
   if(d.legend)continue;
   for(let rank=6;rank<=10;rank++){
    const at=G.skillRankLevel(d,rank);assert(G.skillRankCap({...s,lv:at-1},d)<rank);assert(G.skillRankCap({...s,lv:at},d)>=rank);
    s.skill[k]=rank-1;const cost=G.skillLearnCost(s,k);assert(!G.skillCanTrain({...s,jp:cost-1},k));
    const r={...s,skill:{...s.skill},jp:cost};assert(G.learn(r,k));assert.equal(r.jp,0);assert.equal(r.skill[k],rank);
    const v=G.skillPreview(r,k,rank,0),b=G.skillPreview(r,k,5,0);
    assert(v&&v.rows.every(x=>x.value===null||Number.isFinite(x.value)));assert.equal(v.mp,G.skillMp(r,k));
    assert(v.mp>=1&&v.mp<=b.mp&&v.cd>=b.cd*.90-1e-8);
    if(rank===10){assert(v.cd<b.cd);assert(!G.learn(r,k));assert.equal(G.load(stable(r)).skill[k],10);}
    counts.advanced++;
   }
  }
 }
 const s=hero(G,path,spec),legacy=hero(A,path,spec);
 for(const [k,d] of Object.entries(G.skills))if(G.canLearn(s,k)){legacy.skill[k]=d.legend?10:5;s.skill[k]=legacy.skill[k];}
 for(const [key,d] of Object.entries(G.PM.catalog).filter(([,d])=>!d.legend&&(d.spec===spec||d.path===path))){
  legacy.professionMastery[key]=3;s.professionMastery[key]=3;
  const start=s.jp;
  for(let n=4;n<=10;n++){
   const q=G.PM.quote(s,key);assert(q.can);assert(Number.isInteger(q.nextLevel)&&q.nextLevel<=150);
   assert(!G.PM.quote({...s,lv:q.nextLevel-1,jp:99999},key).can);
   const v={...s,lv:q.nextLevel,jp:q.cost,professionMastery:{...s.professionMastery}};assert(G.PM.train(v,key));assert.equal(v.jp,0);assert.equal(v.professionMastery[key],n);
   assert(G.PM.train(s,key));assert.equal(s.professionMastery[key],n);counts.passives++;
  }assert(!G.PM.train(s,key));assert(s.jp<start);
 }
 const from=G.load(stable(legacy));assert(from);assert.equal(stable(from.skill),stable(legacy.skill));assert.equal(stable(from.professionMastery),stable(legacy.professionMastery));assert.equal(from.jp,legacy.jp);
 const saved=G.load(stable(s));assert(saved);assert.equal(stable(saved.professionMastery),stable(s.professionMastery));counts.legacy++;
 // In-battle test of each signature, conditions off and on. Compare against identical
 // rank-8 stats without the rank-9 rider increase, so no change in underlying stats.
 const key='spec_'+spec,perk=G.PM.impact(s,key,9),k=perk.skill;
 for(const on of [false,true]){
  const states=[8,9].map(n=>{
   const v=hero(G,path,spec);v.skill[k]=5;v.professionMastery[key]=n;
   if(on&&perk.condition==='pair'){const id=G.grantPet(v,'mistlynx');assert(id);assert(G.Echo.setSecond(v,id));}
   castBegin(G,v,foes.at(-1).id);const f=v.fight;
   switch(perk.condition){
   case 'wound':v.hp=G.maxHp(v)*(on?.6:1);break;case 'weak':f.effects.weak=on?6:0;break;case 'burn':f.identityBurn=on?4:0;break;case 'slow':f.identitySlow=on?4:0;break;case 'bleed':f.effects.bleed=on?4:0;break;
   case 'heavy':f.telegraph=on?6:0;break;case 'guard':f.shield=on?50:0;break;case 'bond':f.effects.bond=on?8:0;break;case 'execute':f.hp=Math.round((f.maxHp||foes.at(-1).hp)*(on?.35:.9));break;
   case 'pair':assert.equal(!!G.Echo.secondaryPet(v),on);break;
   }
   if(perk.target)f.cd[perk.target]=8;v.mp=G.maxMp(v)*.6;
   assert(G.cast(v,k,rng),spec);while(v.fight?.casting)G.tick(v,rng,.25);assert(v.fight);
   return perk.kind==='cooldown'?f.cd[perk.target]:perk.kind==='ward'?f.shield:perk.kind==='mana'?v.mp:perk.kind==='heroNext'?f.heroNext:f.petNext;
  });
  assert(on?states[0]!==states[1]:states[0]===states[1],stable({spec,on,perk,states}));counts[on?'positive':'negative']++;
 }
}
for(const [path,p] of Object.entries(G.paths)){
 const d=Object.values(G.skills).find(a=>a.path===path&&a.unlock<10);
 for(const lv of [10,16,24,32,40,48]){const cap=G.skillRankCap({lv},d);assert.equal(cap,[10,16,24,32,40,48].indexOf(lv)+5);counts.cadence++;}
}
// Real 30-second trials, same hero/gear/direct rotation, real campaign bosses (no artificial HP).
function fight(g,path,spec,lv,newRanks,geared=false,target=false){
 const v=hero(g,path,spec,lv);if(!spec)v.spec=null;
 const id=foes.reduce((a,b)=>Math.abs(a.lv-lv)<=Math.abs(b.lv-lv)?a:b).id;
 if(geared){
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const pick=Object.entries(g.gear).filter(([,d])=>d.slot===slot&&d.lv<=lv&&!d.dropOnly).sort((a,b)=>b[1].lv-a[1].lv)[0];if(!pick)continue;
   const item=g.grantGear(v,pick[0]);assert(item);assert(g.equip(v,item));v.items[item].plus=3;v.items[item].grade=2;
  }
  v.pets[v.activePet].lv=Math.min(50,lv);v.pets[v.activePet].stage=1;
 }
 const moves=Object.keys(g.skills).filter(k=>g.canLearn(v,k));
 for(const k of moves){const d=g.skills[k];v.skill[k]=newRanks?g.skillRankCap(v,d):Math.min(g.skillRankCap(v,d),d.legend?10:5);}
 for(const [k,d] of Object.entries(g.PM.catalog))if(!d.legend&&(d.path===path||!!spec&&d.spec===spec)&&lv>=d.lv)v.professionMastery[k]=newRanks?g.PM.quote(v,k).cap:3;
 v.hp=g.maxHp(v);v.mp=g.maxMp(v);assert(g.start(v,id));const f=v.fight;if(target){f.hp=f.maxHp=1e8;f.enemyNext=f.bossNext=1e4;}const max=f.maxHp||f.hp;
 let elapsed=0;
 for(;v.fight&&elapsed<30;elapsed+=.25){
  if(v.fight.telegraph>0)g.cast(v,'stun',rng);
  for(const k of moves.slice().reverse())if(v.fight&&g.cast(v,k,rng))break;
  if(v.fight)g.tick(v,rng,.25);
 }
 const result={enemy:id,seconds:elapsed,dealt:max-f.hp,won:!v.fight&&f.hp<=0};
 assert(Number.isFinite(result.dealt)&&result.dealt>=0&&result.dealt<=max);return result;
}
for(const geared of [false,true])for(const lv of [18,35])for(const path of Object.keys(G.paths)){
 const old=fight(A,path,null,lv,false,geared),same=fight(G,path,null,lv,false,geared),now=fight(G,path,null,lv,true,geared);assert.equal(stable(old),stable(same));combat.push({lv,geared,path,old,now});
}
for(const geared of [false,true])for(const lv of [75,150])for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const old=fight(A,path,spec,lv,false,geared),same=fight(G,path,spec,lv,false,geared),now=fight(G,path,spec,lv,true,geared);assert.equal(stable(old),stable(same));combat.push({lv,geared,spec,old,now});
}
const training=[];
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const old=fight(A,path,spec,150,false,true,true),same=fight(G,path,spec,150,false,true,true),now=fight(G,path,spec,150,true,true,true);assert.equal(stable(old),stable(same));assert(old.seconds===30&&now.seconds===30);training.push({spec,before:old.dealt,after:now.dealt,ratio:now.dealt/old.dealt});
}
console.log(JSON.stringify({counts,pairedFights:combat.length,beforeWins:combat.filter(x=>x.old.won).length,afterWins:combat.filter(x=>x.now.won).length,training,results:combat},null,2));
