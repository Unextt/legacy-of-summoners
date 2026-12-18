'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),rng=()=>.5;
const sig={chaos:'calamity',oracle:'renewal',guardian:'bastion',ravager:'frenzy',beast:'huntcall',spirit:'spiritward'};
const setup=(path,spec,talent)=>{
 const s=G.fresh('Progression synthetic','shadow');
 Object.assign(s,{path,spec,lv:50,jlv:50,jp:1e6});
 const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'fairy');
 assert(G.assignPet(s,a,'active'));
 if(spec==='soulbinder')assert(G.Echo.setSecond(s,b));
 s.petMode='manual';
 const key=sig[spec]||'sig_'+spec;
 assert(G.learn(s,key),key);
 assert.equal(G.Talent.points(s),1);
 if(talent){
  const id='tal_'+spec+'_'+talent;
  assert(G.Talent.train(s,id),id);
  assert(!G.Talent.train(s,id),'only one early point');
  const reload=G.load(JSON.stringify(s));
  assert(reload&&G.Talent.spent(reload)===1);
  assert.equal(G.Talent.refund(reload),G.Talent.refund(s));
  const jp=reload.jp+G.Talent.refund(reload);
  assert(G.Talent.reset(reload));assert.equal(reload.jp,jp);
 }
 s.hp=G.maxHp(s); s.mp=G.maxMp(s);
 assert(G.start(s,'rat'));
 Object.assign(s.fight,{hp:100000,maxHp:100000,heroNext:100,enemyNext:100,petNext:100,bossNext:100});
 return {s,key};
};
const cast=(s,key)=>{
 assert(G.cast(s,key,rng),key);
 while(s.fight?.casting)G.tick(s,rng,.25);
};
const prime=(s,spec)=>{
 const f=s.fight;
 if(['oracle','bloodsage','ravager','spirit','wardenpet'].includes(spec)){
  s.hp=G.maxHp(s)*.35;s.mp=G.maxMp(s)*.50;
 }
 if(spec==='chaos')for(let i=0;i<2;i++)G.Legend.hit(s,true,true,false,5,null);
 if(spec==='guardian')for(let i=0;i<2;i++)G.Legend.guard(s,0,true,5);
 if(spec==='assassin')for(let i=0;i<2;i++)G.Legend.hit(s,true,false,true,5,null);
 if(spec==='frostseer')f.identitySlow=10;
 if(spec==='templar'){f.shield=Math.ceil(G.maxHp(s)*.20);f.effects.ward=10;}
 if(spec==='ranger'){f.effects.bleed=2;f.bleedNext=.5;}
 if(spec==='pyro')G.Legend.burn(s,.8,4);
 if(['beast','dragonmaster'].includes(spec))f.effects.bond=10;
};
const observed=(spec,s)=>{
 const f=s.fight;
 switch(spec){
  case 'oracle':return s.mp;
  case 'pyro':return f.identityBurn;
  case 'bloodsage':return s.hp;
  case 'guardian':return f.guardRiposteUntil||0;
  case 'templar':case 'spirit':return f.shield;
  case 'ranger':return f.rangerBonus||0;
  case 'beast':return f.huntStrikeUntil||0;
  case 'dragonmaster':return f.identityBurn||0;
  case 'wardenpet':return f.packWard;
  case 'soulbinder':return f.soulEchoPower;
  default:return f.maxHp-f.hp;
 }
};
let count=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const base=setup(path,spec),talented=setup(path,spec,1);
 for(const {s,key} of [base,talented]){prime(s,spec);cast(s,key);}
 const a=observed(spec,base.s),b=observed(spec,talented.s);
 assert(b>a,spec+': '+a+' → '+b);
 const guard=setup(path,spec,5).s;
 G.Legend.guard(guard,0,true,5);
 const native=['guardian','templar','wardenpet'].includes(spec)?1:0;
 assert.equal(G.Legend.info(guard).n,native+1,spec+' shield charge');
 assert.equal(guard.fight.classGuardReady,8);
 G.Legend.guard(guard,0,true,5);
 assert.equal(guard.fight.classGuardReady,8,spec+' shield gate');
 const cadence=setup(path,spec,9).s;
 G.Legend.hit(cadence,true,true,false,1,null); // creates per-fight resource state
 cadence.fight.legend.ready=6;
 G.Legend.skill(cadence,'bolt');G.Legend.skill(cadence,'bolt');
 assert.equal(cadence.fight.legend.ready,5.25,spec+' cadence cuts once');
 count++;
}
assert.equal(count,15);
console.log('PASS 15 actual conditional signature casts and level-50 resource/talent alternatives, refunds and save roundtrips');

{
 const {s}=setup('mage','pyro',1),f=s.fight,A=G.attack(s);
 G.Legend.burn(s,.8,4);const strong=f.identityBurnDmg;
 G.tick(s,rng,.25);G.Legend.burn(s,.2,5);
 assert.equal(f.identityBurnDmg,strong);assert.equal(f.identityBurn,4);assert.equal(f.identityBurnNext,.75);
 for(let i=0;i<11;i++)G.tick(s,rng,.25);
 assert.equal(f.maxHp-f.hp,2*strong+Math.ceil(strong*1.5),'third consecutive tick ramps');
 for(let i=0;i<4;i++)G.tick(s,rng,.25);
 assert.equal(f.identityBurnDmg,0);G.Legend.burn(s,.2,4);
 assert.equal(f.identityBurnDmg,Math.ceil(A*.2),'expired snapshotted power cleared');
 assert.equal(G.Legend.detonate(s,.9),(3*Math.ceil(A*.2)+Math.ceil(Math.ceil(A*.2)*1.5))*.9);
 assert.equal(f.identityBurn,0);assert.equal(f.identityBurnDmg,0);
}
console.log('PASS strongest current burn preserves phase, sustained ramp, expiration, and detonation consumes effect');

{
 // Normal combat is intentionally discarded by the existing loader. An active
 // Rift, which DOES resume, must preserve both the next tick and the ramp phase.
 const {s}=setup('mage','pyro',1);
 const normal=G.load(JSON.stringify(s));assert(normal&&!normal.fight);
 s.fight=null;
 s.rifts.seq=2;
 s.rifts.stones=[{id:1,seed:3157,rarity:1,tier:0,theme:'forest',stored:false}];
 assert(G.Rifts.enter(s,1)&&G.Rifts.begin(s));
 Object.assign(s.fight,{heroNext:100,petNext:100,enemyNext:100});
 G.Legend.burn(s,.8,4);
 for(let i=0;i<9;i++)G.tick(s,rng,.25);
 const copy=G.load(JSON.stringify(s));
 assert(copy?.fight);
 assert.equal(copy.fight.identityBurnChain,2);
 assert.equal(copy.fight.identityBurnNext,.75);
 for(let i=0;i<3;i++){G.tick(s,rng,.25);G.tick(copy,rng,.25);}
 assert.equal(s.fight.hp,copy.fight.hp);
 assert.equal(s.fight.identityBurnChain,copy.fight.identityBurnChain);
 assert.equal(s.fight.identityBurn,copy.fight.identityBurn);
}
console.log('PASS active Rift reload preserves burn phase and deterministic next tick');

const late=(path,spec,branch,cap,boss='rat')=>{
 const {s,key}=setup(path,spec);s.fight=null;s.lv=150;
 const nodes=G.Talent.bySpec[spec].filter(n=>n.branch===branch);
 for(const d of nodes.slice(0,3))for(let i=0;i<2;i++)assert(G.Talent.train(s,d.id),d.id);
 if(cap)assert(G.Talent.train(s,nodes[3].id),nodes[3].id);
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 if(!s.skill.ward)assert(G.learn(s,'ward'));
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 assert(G.start(s,boss));
 Object.assign(s.fight,{hp:100000,maxHp:100000,heroNext:100,enemyNext:100,petNext:100,bossNext:100});
 return {s,key};
};
let lateCount=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 for(const charged of [true,false]){
  const values=[];
  for(const cap of [false,true]){
   const {s,key}=late(path,spec,0,cap);
   prime(s,spec);
   G.Legend.skill(s,'bolt'); // create the real encounter resource record
   s.fight.legend.n=charged?2:0;
   if(spec!=='pyro'){
    cast(s,key);
    values.push(spec==='guardian'&&charged?s.fight.guardRipostePower:spec==='beast'?s.fight.huntStrikePower:spec==='dragonmaster'?s.fight.identityBurnDmg:observed(spec,s));
   }else{
    // Capstone focus is sustained burn, not a second immediate spell hit.
    // Compare two ticks before the ramp versus a full three-tick cycle.
    const before=s.fight.hp;G.tick(s,rng,charged?3:2);values.push(before-s.fight.hp);
   }
  }
  assert(charged?values[1]>values[0]:values[1]===values[0],spec+' capstone offense '+charged+' '+values);
 }
 for(const warned of [true,false]){
  const results=[];
  for(const cap of [false,true]){
   const {s}=late(path,spec,1,cap,'frostking');
   if(warned)s.fight.telegraph=.25;
   cast(s,'ward'); // all three professions can time their own racial ward
   assert.equal(Boolean(s.fight.classHeavyWardUntil),cap&&warned,spec+' guard prepared');
   s.fight.shield=0;s.fight.telegraph=.25; // isolate only the trained heavy-attack pool
   const before=s.hp;G.tick(s,rng,.25);results.push(before-s.hp);
   assert.equal(s.fight.classHeavyWardUntil||0,0,'single heavy strike consumes the charge');
  }
  assert(warned?results[1]<results[0]:results[1]===results[0],spec+' capstone guard '+warned+' '+results);
 }
 for(const resting of [true,false]){
  const {s,key}=late(path,spec,2,true);
  G.Legend.skill(s,'bolt');
  s.fight.legend.ready=resting?6:0;s.fight.legend.n=0;
  cast(s,key);
  assert.equal(Boolean(s.fight.classBankReady),resting,spec+' capstone reserves only while cooling');
  if(resting){
   assert.equal(s.fight.legend.n,1);
   s.fight.legend.n=0;s.fight.cd[key]=0;
   cast(s,key);
   assert.equal(s.fight.legend.n,0,spec+' capstone resource cooldown');
  }
 }
 lateCount++;
}
assert.equal(lateCount,15);
console.log('PASS 45 late capstone mechanics across all 15 specs: prepared and unprepared controls, actual heavy impacts and resource lockout');
