'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),rng=()=>.5;
const sig={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward'};
const pathSkills={mage:'arcane',warrior:'cleave',summoner:'bond'};
const setup=(path,spec,node)=>{
 const s=G.fresh('Intermediate talent QA','shadow'),key=sig[spec]||'sig_'+spec,next='legend_'+spec+'_1';
 Object.assign(s,{path,spec,lv:110,jlv:50,jp:1e6});
 const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'fairy');assert(G.assignPet(s,a,'active'));
 if(spec==='soulbinder')assert(G.Echo.setSecond(s,b));s.petMode='manual';
 const pathKey=pathSkills[path];for(const k of [key,next,pathKey,'ward','stun'])assert(G.learn(s,k),k);
 const T=G.Talent,list=T.bySpec[spec],d=list[node];
 if(d){
  for(const p of list.filter(x=>x.branch===d.branch&&x.tier<d.tier))for(let i=0;i<2;i++)assert(T.train(s,p.id));
  const balance=s.jp,ranks=T.spent(s);
  for(let i=0;i<3;i++){assert(T.train(s,d.id));assert.equal(T.effect(s,d.effect),d.copy[2][i]);}
  const reload=G.load(JSON.stringify(s));assert(reload);
  assert.equal(T.spent(reload),ranks+3);assert.equal(reload.jp,balance-d.cost.reduce((a,b)=>a+b,0));
 }
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 assert(G.start(s,'rat'));
 Object.assign(s.fight,{hp:1e5,maxHp:1e5,heroNext:100,petNext:100,enemyNext:100,bossNext:100});
 G.Legend.skill(s,'bolt');
 return {s,key,next,pathKey};
};
const cast=(s,key)=>{assert(G.cast(s,key,rng),key);while(s.fight?.casting)G.tick(s,rng,.25);};
const relax=(s,key)=>{s.fight.cd[key]=0;s.mp=G.maxMp(s);};
let count=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 {
  const {s,key,next}=setup(path,spec,1),f=s.fight;
  assert.equal(G.Legend.weave(s),1,'no signature, no combo');
  cast(s,key);assert(f.classWeaveUntil>f.elapsed);
  cast(s,next);assert.equal(f.classWeaveUntil,0,'legendary cast consumes combo');
  assert.equal(G.Legend.weave(s),1,'no doubled consumption');
  relax(s,key);cast(s,key);assert.equal(G.Legend.weave(s),1.2);
 }
 {
  const samples=[];
  for(const prepared of [false,true]){
   const {s,key}=setup(path,spec,2),f=s.fight;
   if(prepared){f.telegraph=2;cast(s,'stun');}
   f.legend.n=2;s.hp=G.maxHp(s)*.35;s.mp=G.maxMp(s)*.45;
   f.effects.bond=10;f.effects.bleed=2;f.bleedNext=.5;f.identitySlow=10;
   if(spec==='templar'){f.shield=Math.ceil(G.maxHp(s)*.20);f.effects.ward=10;}
   if(spec==='pyro')G.Legend.burn(s,.1,1);
   const before=f.hp;cast(s,key);
   assert.equal(f.identityBeforeTactic,prepared,spec+' snapshots actual interrupt opportunity');
   const payoff={oracle:s.mp,pyro:f.identityBurnDmg,bloodsage:s.hp,guardian:f.guardRipostePower,templar:f.shield,ranger:f.rangerBonus,beast:f.huntStrikePower,spirit:f.shield,dragonmaster:f.identityBurnDmg,wardenpet:f.packWard,soulbinder:f.soulEchoPower};
   samples.push(payoff[spec]??before-f.hp);
  }
  assert(samples[1]>samples[0],spec+' stronger role payoff after interrupt: '+samples);
 }
 {
  const {s}=setup(path,spec,5),f=s.fight,H=G.maxHp(s);s.hp=H*.5;
  G.Legend.guard(s,20,true,0);assert.equal(s.hp,H*.5);
  G.Legend.guard(s,20,false,100);assert.equal(s.hp,H*.5);
  G.Legend.guard(s,0,true,H);
  assert(Math.abs(s.hp-H*.53)<1e-8,'3% max health cap');
  G.Legend.guard(s,0,true,H);assert(Math.abs(s.hp-H*.53)<1e-8,'7-second lockout');
  assert.equal(f.classMendReady,7);
 }
 {
  const {s}=setup(path,spec,6),f=s.fight;
  cast(s,'stun');assert.equal(G.Legend.deflect(s,1e5,false,true),0,'plain stun is not an interrupt');
  relax(s,'stun');f.telegraph=2;cast(s,'stun');
  assert(f.classInterruptUntil>f.elapsed);assert.equal(G.Legend.deflect(s,1e5,true,false),0,'ordinary ward does not affect heavy attacks');
  assert.equal(G.Legend.deflect(s,1e5,false,true),Math.ceil(G.maxHp(s)*.12));
  assert.equal(G.Legend.deflect(s,1e5,false,true),0,'one use');
  f.telegraph=2;relax(s,'stun');cast(s,'stun');assert.equal(f.classInterruptUntil,0,'10-second lockout');
 }
 {
  const {s,key,pathKey}=setup(path,spec,9),f=s.fight,M=G.maxMp(s);
  s.mp=M*.4;cast(s,key);assert(!f.classEconomyReady,'no path setup');
  relax(s,key);cast(s,pathKey);cast(s,key);assert(!f.classEconomyReady,'no refund at high mana');
  relax(s,key);relax(s,pathKey);cast(s,pathKey);s.mp=M*.4;cast(s,key);
  assert(f.classEconomyReady>f.elapsed);assert.equal(f.classEconomyUntil,0,'combo consumed');
 }
 {
  const {s,key}=setup(path,spec,10),f=s.fight;
  cast(s,'ward');assert(!f.classRecoveryReady,'support alone has no effect');
  cast(s,key);relax(s,'ward');f.classTempoReady=f.elapsed+100;f.legend.ready=f.elapsed+5;const ready=f.legend.ready;
  cast(s,'ward');assert.equal(f.legend.ready,ready-1.75);assert.equal(f.classRecoveryUntil,0);
  relax(s,key);cast(s,key);relax(s,'ward');f.legend.ready=f.elapsed+5;
  const before=f.legend.ready;cast(s,'ward');assert.equal(f.legend.ready,before,'8-second lockout');
 }
 count+=6;
}
assert.equal(count,90);
console.log('PASS 90 intermediate talent nodes, three-rank save roundtrips, charge timing, no-prep controls and repeat gates');
