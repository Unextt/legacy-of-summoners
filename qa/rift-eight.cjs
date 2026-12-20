'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),R=G.Rifts,rng=()=>.37;
const forms={
 relay:['relayFirst','relaySecond','relayThird'],sanctuary:['sanctuaryWatch','sanctuaryKeeper'],
 glass:['glassKeeper'],flood:['floodWave','floodWave','floodKeeper']
};
const restore=s=>{const x=G.load(JSON.stringify(s));assert(x,JSON.stringify({run:s.run,enemy:s.fight?.id,hp:s.fight?.hp}));return x};
function start(key,lv,tier){
 const s=G.fresh('Rift Eight QA','shadow');s.lv=lv;
 if(lv===150){
  s.path='mage';s.spec='oracle';s.jlv=50;s.jp=210000;s.gold=200000;s.potions=12;
  s.bosses=G.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const slot of ['weapon','armor','head','feet','ring','belt']){
   const picked=Object.keys(G.gear).filter(k=>G.gear[k].slot===slot&&G.gear[k].lv<=lv&&!G.gear[k].dropOnly&&!G.gear[k].fate&&k!=='twig').sort((a,b)=>G.gear[b].lv-G.gear[a].lv)[0];
   const id=G.grantGear(s,picked);assert(id&&G.equip(s,id));s.items[id].plus=12;
  }
  for(const [k,d] of Object.entries(G.skills))if(G.canLearn(s,k))
    while(s.skill[k]<Math.min(G.skillRankCap(s,d),5)&&G.learn(s,k)){}
 }
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);s.rifts.legendActs=['forest','crypt','ice'];
 const x=R.claimLegend(s,key);assert(x&&!R.forge(s,x.id,'rarity')&&!R.sell(s,x.id)&&!R.toggleQueue(s,x.id));
 assert.equal(R.entryReason(s,x,7),'');assert(R.enter(s,x.id,tier));assert(!R.stone(s,x.id));return {s,x};
}
function run(s,stopAt=null){
 const before={gold:s.gold,cubes:s.cubes,wins:s.rifts.wins,rows:s.rewardMeta.wins,marks:s.rifts.legendMarks};
 const foes=[],stages=[];let n=0,actions=0,last=-1,mid=false;
 while(s.run&&n<700){
  const q=R.scenarioStatus(s),oldRoom=s.run.room;
  assert(!R.legendChoice(s)&&!R.decision(s));
  if(oldRoom!==last){
   assert.deepEqual([s.gold,s.cubes,s.rifts.wins,s.rewardMeta.wins,s.rifts.legendMarks],Object.values(before));
   stages.push(q.form);foes.push(R.current(s).enemy);
   last=oldRoom;mid=false;
   s=restore(s);
   if(q.form===stopAt)break;
  }
  if(!s.fight){assert(R.begin(s));actions++;continue;}
  if(!mid&&s.fight.elapsed>=.5){s=restore(s);mid=true;}
  if(s.run.stone.legend==='relay'){assert(!R.rules(s).boss&&R.rules(s).elite);}
  if(s.fight.telegraph>0){G.cast(s,'stun',rng);if(s.fight.telegraph>0)G.cast(s,'ward',rng);}
  if(s.hp<G.maxHp(s)*.48)G.potion(s);
  for(const k of ['renewal','legend_oracle_3','drain','astral','arcane','bolt']){
   if(['renewal','drain'].includes(k)&&s.hp>G.maxHp(s)*.75)continue;
   G.cast(s,k,rng);
  }
  G.tick(s,rng,.25);n+=.25;
 }
 return {s,n,stages,foes,actions,before};
}
for(const [lv,tier] of [[1,0],[150,6],[150,7]])for(const key of Object.keys(forms)){
 const {s,x}=start(key,lv,tier),o=run(s),r=restore(o.s),l=r.rifts.last;
 assert.equal(l?.status,'Победа',JSON.stringify({lv,key,l,t:o.n,hp:r.hp}));
 assert.deepEqual(o.stages,forms[key]);
 assert.equal(o.actions,key==='relay'||key==='glass'?1:forms[key].length);
 if(key==='relay'||key==='flood')assert.equal(new Set(o.foes).size,o.foes.length);
 assert.equal(r.rifts.wins,o.before.wins+1);assert.equal(r.rewardMeta.wins,o.before.rows+1);assert.equal(r.cubes,o.before.cubes+1);
 assert.equal(r.rifts.legendMarks,o.before.marks+ +(lv===150));
 assert.equal(l.loot.legendMarks??0,+(lv===150));
 assert(!r.run&&l.wager==='banked'&&!R.resolveDecision(r,true));
 assert.equal(r.rewardMeta.history.filter(h=>h.rift?.stoneId===x.id).length,1);
 if(key==='relay')assert(!l.loot.boss);
 console.log(JSON.stringify({key,lv,tier:tier+1,seconds:o.n,actions:o.actions,foes:o.foes,marks:l.loot.legendMarks??0}));
}
{
 let {s}=start('relay',150,6);assert(R.begin(s));s.fight.potionCd=17;s.fight.cd.bolt=12;
 const hp=s.hp,mp=s.mp;R.victory(s);s=restore(s);
 assert(s.fight&&s.hp===hp&&s.mp===mp&&s.fight.potionCd===17&&s.fight.cd.bolt===12);
 assert(!s.rifts.last&&!s.rifts.wins);assert(R.lose(s,'Отступление'));assert(!s.rifts.legendMarks&&!s.rifts.wins);
}
{
 let {s}=start('sanctuary',150,6);assert(R.begin(s));s.hp=10;s.mp=0;R.victory(s);
 assert.equal(s.hp,10+Math.ceil(G.maxHp(s)*.35));assert.equal(s.mp,Math.ceil(G.maxMp(s)*.24));assert(!s.fight);
}
{
 let {s}=start('glass',150,6);assert(R.begin(s));
 for(const [i,t] of [.86,.86,3.10,.86].entries()){
  s.fight.enemyNext=0;G.tick(s,rng,.25);s=restore(s);
  assert.equal(s.run.glassStrike,(i+1)%3);assert.equal(s.fight.enemyNext,t);
 }
}
{
 let {s}=start('flood',150,6);assert(R.begin(s));R.victory(s);assert(R.begin(s));R.victory(s);assert(R.begin(s));
 s.fight.elapsed=0;assert.equal(R.scenarioTempo(s),1.52);
 s.fight.elapsed=4;s=restore(s);assert.equal(R.scenarioTempo(s),.65);
 s.fight.elapsed=8;assert.equal(R.scenarioTempo(s),1.52);
 const r=run(s,{});
 assert.equal(r.s.rifts.last.loot.legendMarks,1);
}
{
 let {s}=start('relay',150,6);assert(R.begin(s));s.rifts.auto=true;s.rifts.offline=true;s.farm.skills=['astral','arcane','bolt'];s.farm.potionAt=55;
 assert(R.offline(s,1800)>0);assert(!s.rifts.legendMarks);
}
console.log('PASS: eight-stone expansion; natural clears, relay continuity, recovery/cadence, reload/archive, offline and one payment');
