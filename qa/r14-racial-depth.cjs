'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const vm=require('node:vm');
const {loadEngine}=require('./merge-pwa-fixture.cjs');
const oldRef='81860f8';
const baseline=loadEngine(execFileSync('git',['show',oldRef+':summoners-v010c-demo.html'],{maxBuffer:10e6}));
const ranks=[1,3,5],levels=[10,25,50,80],rng=()=>.5;
const plain=v=>JSON.parse(JSON.stringify(v));
const close=(a,b)=>assert(Math.abs(a-b)<1e-8,`${a} != ${b}`);

(async()=>{
 const {Game:G}=await import('../src/core/game.mjs');
 const {racialResolve,raceState}=await import('../src/skills/racial.mjs');
 const hero=(race,index,rank,ready)=>{
  const s=G.fresh('Racial depth',race);s.lv=levels[index];s.jp=5000;
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);
  s.growthMastery={...s.growthMastery,['race_'+race+'_'+index]:rank};
  for(const key of ['bolt','drain','curse','ward','stun'])s.skill[key]=1;
  assert(G.start(s,'rat'));
  s.fight.hp=s.fight.maxHp=100000;
  const z=raceState(s.fight);
  ready?.(s,z);
  return {s,z};
 };
 const withPair=(race,index,rank,setup,key)=>{
  const before=hero(race,index,0,setup),after=hero(race,index,rank,setup);
  for(const c of [before,after])racialResolve(c.s,key,rng);
  return [before,after];
 };
 const cases=[
  {race:'shadow',i:1,key:'curse',values:[1,1.5,2],ready:(s,z,active)=>{s.mp=G.maxMp(s)*(active?.5:.51);},get:({s})=>s.fight.effects.weak},
  {race:'shadow',i:2,key:'drain',values:[6,9,12],ready:(s,z,active)=>{s.hp=G.maxHp(s)*(active?.35:.51);s.fight.growthLifeSecond=0;s.fight.growthLifeUsed=10000;},get:({s})=>s.hp-G.maxHp(s),round:true},
  {race:'shadow',i:3,key:'curse',values:[4,6,8],ready:(s,z,active)=>{s.fight.hp=s.fight.maxHp*(active?.70:.65);},get:({z})=>z.expose*100},
  {race:'dawn',i:1,key:'drain',values:[4,7,10],ready:(s,z,active)=>{s.mp=0;z.mark=active?2:0;},get:({s})=>s.mp},
  {race:'dawn',i:2,key:'stun',values:[4,6,8],ready:(s,z,active)=>{s.fight.telegraph=active?1:0;},get:({s})=>s.fight.shield,hp:'absolute'},
  {race:'dawn',i:3,key:'bolt',values:[4,6,8],ready:(s,z,active)=>{s.fight.shield=active?10:0;},get:({z})=>z.markPct*100},
  {race:'wild',i:1,key:'drain',values:[3,4,5],ready:(s,z,active)=>{s.hp=1;z.poison=active?4:0;},get:({s})=>s.hp,hp:'extra'},
  {race:'wild',i:2,key:'ward',values:[1,1.5,2],ready:(s,z,active)=>{z.poison=active?4:0;},get:({z})=>z.haste},
  {race:'wild',i:3,key:'curse',values:[1,2,3],ready:(s,z,active)=>{z.haste=active?4:0;},get:({z})=>z.poison}
 ];
 const ui=fs.readFileSync('src/ui/skills.js','utf8').match(/function racialGrowthText\([\s\S]*?(?=function awGrowthView)/)[0];
 for(const c of cases)for(const [n,rank] of ranks.entries()){
  const value=c.values[n],id='race_'+c.race+'_'+c.i;
  const fixture=hero(c.race,c.i,rank).s,q=G.growthQuote(fixture,id);
  assert.equal(q.tactic,value,id);assert.equal(q.nextRank,ranks[n+1],id);
  assert.equal(q.nextTactic,c.values[n+1]||0,id);
  const pos=withPair(c.race,c.i,rank,(s,z)=>c.ready(s,z,true),c.key);
  const neg=withPair(c.race,c.i,rank,(s,z)=>c.ready(s,z,false),c.key);
  close(c.get(neg[1]),c.get(neg[0]));
  const delta=c.get(pos[1])-c.get(pos[0]);
  if(c.round){
   const hp=G.maxHp(pos[1].s),actual=pos[1].s.fight.maxHp-pos[1].s.fight.hp;
   assert.equal(c.get(pos[1]),.35*hp+Math.ceil(Math.min(actual*(.65+value/100),Math.ceil(hp*.28)))-hp);
   assert(delta>=0&&(n===0||delta>0),id+' positive heal');
  }else if(c.hp==='absolute')assert.equal(delta,Math.ceil(G.maxHp(pos[1].s)*value/100),id);
  else if(c.hp==='extra'){
   // UI quotes the HP component; damage/heal rounding may move the total by one.
   assert(Math.abs(delta-G.maxHp(pos[1].s)*value/100)<1,id+' heal');
  }else close(delta,value);
  for(const language of ['ru','en']){
   const u=vm.runInNewContext(ui+';racialGrowthText', {LosI18n:{language},s:pos[1].s,infoNum:String,displaySkillName:(_s,k)=>k});
   const copy=u(id,value);assert(copy.includes(c.key)&&copy.includes(String(value)),id+' '+language);
  }
  fixture.fight=null;
  assert.equal(G.growthTrain(fixture,id),rank<5);
  assert.equal(fixture.jp,5000-(q.cost||0));
 }
 console.log('PASS 9 racial growth tracks, all 27 milestones, positive/negative combat controls, RU/EN and original JP');

 for(const race of ['shadow','dawn','wild']){
  const s=baseline.fresh('Before racial depth',race);s.lv=80;s.jp=7777;s.hp=baseline.maxHp(s);s.mp=baseline.maxMp(s);
  for(const i of [0,1,2,3])s.growthMastery['race_'+race+'_'+i]=5;
  s.rifts.seq=2;
  s.rifts.stones=[{id:1,seed:3157,rarity:1,tier:0,theme:'forest',stored:false}];
  assert(baseline.Rifts.enter(s,1)&&baseline.Rifts.begin(s));
  const raw=JSON.stringify(s),a=baseline.load(raw),b=G.load(raw);
  assert(a?.fight&&b?.fight,race+' old saved Rift battle restore');
  assert.deepEqual(plain(b.growthMastery),plain(s.growthMastery));
  assert.deepEqual(plain(b.fight),plain(a.fight),race+' unchanged battle snapshot');
  assert.equal(b.jp,7777);
  const again=G.load(JSON.stringify(b));assert(again);assert.deepEqual(plain(again.growthMastery),plain(b.growthMastery));
 }
 {
  const {s,z}=hero('wild',3,5);s.growthMastery.race_wild_0=5;s.hp=1;z.haste=4;
  racialResolve(s,'curse',rng);assert.equal(z.poison,11);s.fight.telegraph=1;
  racialResolve(s,'stun',rng);
  assert.equal(s.hp,1+Math.ceil(.12*G.maxHp(s)),'extended poison cannot exceed the early heal limit');
  assert.equal(z.poison,0);
 }
 {
  const {s}=hero('dawn',2,5);s.fight.shield=999;s.fight.telegraph=1;
  racialResolve(s,'stun',rng);assert.equal(s.fight.shield,999);
 }
 console.log('PASS older battle/save roundtrips for all 3 races, shield preservation and Wild healing cap');
})().catch(err=>{console.error(err);process.exitCode=1;});
