'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),R=G.Rifts,B=loadEngine(get((process.env.RIFT_SCENARIO_LEGACY_HEAD||require('node:child_process').execFileSync('git',['log','-1','--format=%H','--grep=^Add named Rifts, endgame marks and mobile hall$'],{encoding:'utf8'}).trim())));
const rng=()=>.37,plain=x=>JSON.parse(JSON.stringify(x));
const restore=s=>{const out=G.load(JSON.stringify(s));assert(out,JSON.stringify({run:s.run,enemy:s.fight?.id,hp:s.fight?.hp}));return out};
const scenarios={
 echo:['keeper','echo'],duet:['keeperFirst','keeperSecond'],
 borrowed:['wave','wave','waveFinal'],reverse:['pursuit','wave','return']
};
function prep(lv){
 let s=G.fresh('Scenario QA','shadow');s.lv=lv;
 if(lv>1){
  s.path='mage';s.spec=lv===150?'oracle':'pyro';s.jlv=lv===150?50:20;s.jp=210000;s.gold=200000;s.potions=12;
  s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const pick=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly&&!g.fate&&id!=='twig').sort((a,b)=>b[1].lv-a[1].lv)[0];
   if(pick){const id=G.grantGear(s,pick[0]);assert(id&&G.equip(s,id));s.items[id].plus=lv===150?12:6;}
  }
  for(const [k,d] of Object.entries(G.skills))if(G.canLearn(s,k))
   while(s.skill[k]<Math.min(G.skillRankCap(s,d),5)&&G.learn(s,k)){}
 }
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return restore(s);
}
function enter(s,key,tier){
 s.rifts.legendActs=['forest','crypt','ice'];
 const x=R.claimLegend(s,key);assert(x&&x.legend===key);
 assert(!R.sell(s,x.id)&&!R.toggleQueue(s,x.id)&&!R.forge(s,x.id,'rarity'));
 assert.equal(R.entryReason(s,x,7),'','VIII must permit all levels');
 assert(R.enter(s,x.id,tier));assert(!R.stone(s,x.id));
 return x;
}
function drive(s,{autoSpell=false,legacy=false,stopAfterFirst=false}={}){
 let time=0,stages=[],actions=0,prev=-1,immediateEcho=false,retreated=false,firstFightReload=true,seenLegacy=false;
 const before={wins:s.rifts.wins,global:s.rewardMeta.wins,cubes:s.cubes,marks:s.rifts.legendMarks,gold:s.gold};
 while(s.run&&time<700){
  const scenario=R.scenarioStatus(s),row=R.current(s),stage=s.run.room;
  if(stage!==prev){
   if(stages.length){
    assert.equal(s.rifts.wins,before.wins);assert.equal(s.rewardMeta.wins,before.global);assert.equal(s.cubes,before.cubes);
    assert.equal(s.rifts.legendMarks,before.marks);assert.equal(s.gold,before.gold);
    if(row.form==='echo')immediateEcho=!!s.fight;
    if(stages.at(-1).form==='pursuit'){retreated=true;assert.equal(s.run.kills,0);}
    if(stopAfterFirst)break;
   }
   const snapshot={status:scenario,room:row,fight:s.fight&&s.fight.id};
   s=restore(s);assert.deepEqual(plain({status:R.scenarioStatus(s),room:R.current(s),fight:s.fight&&s.fight.id}),plain(snapshot));
   stages.push({form:row.form,id:row.enemy});prev=stage;firstFightReload=true;
  }
  if(!legacy)assert(!R.legendChoice(s)&&!R.chooseLegend(s,'armor')&&!R.decision(s));
  if(!s.fight){
   if(legacy&&R.legendChoice(s)){assert(R.chooseLegend(s,'armor'));seenLegacy=true;s=restore(s);}
   assert(legacy||!['cache','altar','trial'].includes(row.kind));
   if(['cache','altar','trial'].includes(row.kind))assert(R.choose(s,row.kind==='cache'));
   else {assert(R.begin(s),'normal next fight');actions++;}
  }else{
   if(firstFightReload&&s.fight.elapsed>=.5){s=restore(s);firstFightReload=false;}
   const f=s.fight;
   if(autoSpell&&s.run.room===0&&f.elapsed===.5){s.combatAuto.enabled=true;s.combatAuto.skills=['bolt'];}
   if(autoSpell&&s.run.room===0&&f.elapsed>=1){s.combatAuto.enabled=false;}
   if(f.telegraph>0){G.cast(s,'stun',rng);if(f.telegraph>0)G.cast(s,'ward',rng);}
   if(s.hp<G.maxHp(s)*.48)G.potion(s);
   if(s.hp<G.maxHp(s)*.85)G.cast(s,'drain',rng);
   if(s.hp<G.maxHp(s)*.67)G.cast(s,'ward',rng);
   if(!f.effects.weak&&s.hp<G.maxHp(s)*.9)G.cast(s,'curse',rng);
   for(const k of ['renewal','legend_oracle_3','legend_pyro_1','sig_pyro','legend_pyro_2','legend_pyro_3','astral','arcane','bolt']){
    if(k==='renewal'&&s.hp>G.maxHp(s)*.75)continue;
    G.cast(s,k,rng);
   }
   G.tick(s,rng,.25);time+=.25;
  }
 }
 return {s,time,stages,actions,immediateEcho,retreated,seenLegacy,before};
}
function verify(out,x,key,marks){
 const {s,time,stages,actions,before}=out;
 assert.equal(s.rifts.last?.status,'Победа',JSON.stringify({key,time,stages,report:s.rifts.last,hp:s.hp}));
 assert.equal(s.rifts.wins,before.wins+1);assert.equal(s.rewardMeta.wins,before.global+1);assert.equal(s.cubes,before.cubes+1);
 assert.equal(s.rifts.legendMarks,before.marks+marks);assert.equal(s.rifts.last.loot.legendMarks??0,marks);
 assert(!s.run&&!R.resolveDecision(s,false)&&!R.resolveDecision(s,true)&&s.rifts.last.wager==='banked');
 assert.deepEqual(stages.map(x=>x.form),scenarios[key]);
 if(key==='echo'){assert(out.immediateEcho&&actions===1&&stages[0].id!==stages[1].id);}
 if(key==='duet'){assert(actions===2&&stages[0].id!==stages[1].id);}
 if(key==='reverse'){assert(out.retreated&&stages[0].id===stages[2].id);}
 const reload=restore(s),reports=reload.rewardMeta.history.filter(h=>h.rift?.stoneId===x.id);
 assert.equal(reports.length,1);assert.equal(reports[0].rift.legendMarks??0,marks);assert.equal(R.offline(reload,120),0);
 assert.equal(reload.rifts.legendMarks,s.rifts.legendMarks);
 console.log(JSON.stringify({key,level:s.lv,tier:s.rifts.last.tier+1,time,actions,marks,rooms:stages.map(x=>x.id)}));
}
for(const [lv,tier] of [[1,0],[50,3],[150,6],[150,7]])for(const key of Object.keys(scenarios)){
 const s=prep(lv),x=enter(s,key,tier);verify(drive(s),x,key,+(lv===150));
}
{
 const before=B.load(JSON.stringify(prep(150))),r=B.Rifts;
 before.rifts.legendActs=['forest','crypt','ice'];
 const x=r.claimLegend(before,'echo');assert(x&&r.enter(before,x.id,6));
 assert(r.begin(before));B.tick(before,rng,.25);
 let s=restore(before);
 assert.equal(R.scenarioStatus(s),null);
 assert.deepEqual(plain(R.rooms(s.run)),plain(r.rooms(before.run)));
 assert.deepEqual(plain(R.rules(s)),plain(r.rules(before)));
 assert.deepEqual(plain(s.fight),plain(before.fight));
 const out=drive(s,{legacy:true});s=out.s;
 assert(out.seenLegacy&&!out.immediateEcho);
 assert.equal(s.rifts.last?.status,'Победа');
 assert.equal(s.rifts.legendMarks,1);assert.equal(s.rifts.last.loot.legendMarks,1);
 assert.equal(restore(s).rewardMeta.history.filter(h=>h.rift?.stoneId===x.id).length,1);
 console.log('Legacy .7 authored choice manually completed and awarded unchanged.');
}
{
 let s=prep(150);const x=enter(s,'borrowed',6);
 verify(drive(s,{autoSpell:true}),x,'borrowed',0);
 s=prep(150);enter(s,'echo',6);
 const out=drive(s,{stopAfterFirst:true});s=out.s;
 assert(s.fight&&R.scenarioStatus(s).form==='echo');
 assert(R.lose(s,'Отступление'));assert(!s.rifts.legendMarks&&!s.rifts.wins&&!s.rewardMeta.wins&&s.cubes===out.before.cubes);
 s=prep(150);enter(s,'reverse',6);
 assert(R.begin(s));s.rifts.auto=true;s.rifts.offline=true;s.farm.skills=['astral','arcane','bolt'];s.farm.potionAt=55;
 assert(R.offline(s,1800)>0);assert(!s.rifts.legendMarks);
}
{
 let s=prep(1);enter(s,'echo',0);assert(R.begin(s));
 Object.assign(s.fight,{potionCd:17,petCd:5,shield:8});s.fight.cd.bolt=12;s.fight.effects.ward=3;s.fight.effects.weak=9;
 const hp=s.hp,mp=s.mp;R.victory(s);s=restore(s);
 assert.equal(R.scenarioStatus(s).form,'echo');assert.equal(s.hp,hp);assert.equal(s.mp,mp);
 assert.equal(s.fight.potionCd,17);assert.equal(s.fight.petCd,5);assert.equal(s.fight.cd.bolt,12);
 assert.equal(s.fight.shield,8);assert.equal(s.fight.effects.ward,3);assert.equal(s.fight.effects.weak,0);
 console.log('Echo transition retains player cooldown/ward and no enemy debuff.');
}
{
 let s=prep(1);enter(s,'borrowed',0);assert(R.begin(s));s.fight.elapsed=420;G.tick(s,rng,.25);
 assert(s.run&&s.fight,'Borrowed Time has no special timer');s=restore(s);
 const mp=G.maxMp(s);s.mp=0;const hp=s.hp;R.victory(s);
 assert.equal(s.run.room,1);assert.equal(s.mp,Math.ceil(mp*.28));assert.equal(s.hp,hp);
 console.log('Controlled boundary: Borrowed Time survives 420 s, +28% MP and no HP between waves.');
}
console.log('PASS: native fixed scenarios, marks, offline and legacy authoring');
