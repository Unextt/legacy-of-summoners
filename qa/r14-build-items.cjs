'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const base='81860f8ac50f54ff02265f3736324025f20724c2';
const A=loadEngine(get(base));
const plain=x=>JSON.parse(JSON.stringify(x));
const rng=()=>.51;

async function run(){
 const G=process.argv.includes('--source')?(await import('../src/core/game.mjs')).Game:loadEngine(fs.readFileSync(GAME));
 const make=(g,path,spec,lv=150)=>{
  const s=g.fresh('R1.4 item roles','shadow');Object.assign(s,{lv,path,spec,jlv:50,jp:50000,gold:100000,potions:3});
  s.bosses=g.enemies.filter(e=>e.lv<=lv&&e.boss&&!e.dungeonOnly).map(e=>e.id);
  s.hp=g.maxHp(s);s.mp=g.maxMp(s);s.companions=g.Companions.blank();return s;
 };
 const same=(g,s)=>{const u=g.load(JSON.stringify(s));assert(u);return u;};
 const stat=(g,s,k)=>k==='crit'?g.stats(s).crit*100:k==='critMult'?g.stats(s).critMult*100:k==='hpPct'?g.maxHp(s):k==='mpPct'?g.maxMp(s):k==='petPct'?g.petPower(s):k==='heal'?g.Loot32.stat(s,k):k==='leech'?g.Loot32.stat(s,k):g.combatTraits(s)[k];
 const setRows=[];
 for(const [family,path,spec] of [['moonlit','mage','oracle'],['veil','warrior','assassin'],['packlord','summoner','beast'],['hunter','warrior','assassin'],['bastion','warrior','guardian'],['reaper','warrior','ravager']]){
  const old=make(A,path,spec), list=[];
  for(const slot of Object.keys(A.slots)){
   const id=Object.keys(A.gear).find(id=>A.gear[id].slot===slot&&A.gear[id].family===family);
   if(id&&list.length<4){assert.equal(A.grantGear(old,id),id);assert(A.equip(old,id));list.push(id);}
  }
  assert.equal(list.length,4);const now=same(G,old);
  assert.deepEqual(plain(now.items),plain(old.items));
  const two=same(G,old);for(const id of list.slice(2))two.items[id].broken=true;
  const rows=[];
  for(const tier of G.Loot32.catalog[family].tiers){
   const oldValue=A.Loot32.catalog[family].tiers.find(x=>x.count===tier.count).value;
   assert(tier.value>oldValue);
   const full=G.Loot32.totals(now)[tier.stat],active=G.Loot32.totals(two)[tier.stat]||0;
   assert(full>=tier.value);
   if(tier.count===4)assert(full>=active+tier.value-1e-8);
   rows.push({k:tier.stat,bonusFrom:oldValue,bonusTo:tier.value,liveFrom:stat(A,old,tier.stat),liveTo:stat(G,now,tier.stat)});
  }
  setRows.push({family,rows});
 }
 const gemRows=[];
 const candidates=['ruby_q3','flamestone_q3','aimstone_q3','luckstone_q3','pawstone_q3','wingstone_q3','manastone_q3','healstone_q3'];
 const weapon='art_a04_weapon_05';
 for(const gem of candidates){
  const before=make(A,'mage','oracle',80);assert.equal(A.grantGear(before,weapon),weapon);assert(A.equip(before,weapon));
  before[gem]=1;
  assert(A.socket(before,weapon,gem));
  const after=same(G,before),g=G.gear[weapon],k=G.stoneTypes[gem].stat;
  assert.equal(after[gem],0);assert.deepEqual(plain(after.items[weapon].stones),[gem]);
  const x=A.stoneValue(gem,g.rank),y=G.stoneValue(gem,g.rank);
  assert(y>=x);
  assert.equal(G.stoneBonus(after,k),y);
  if(gem!==candidates[0])assert(y>x);
  assert(G.unsocket(after,weapon,0));assert.equal(after[gem],0);assert.equal(after.items[weapon].stones.length,0);
  gemRows.push({gem,x,y});
 }
 for(const lv of [1,9,10,35,80,150])for(let i=0;i<100;i++)assert.equal(G.stoneDropPick(lv,i/100+.00001),A.stoneDropPick(lv,i/100+.00001));
 const gemFight=(g,path,spec,stone)=>{
  const s=make(g,path,spec,80);const id=g.grantGear(s,weapon);assert(id&&g.equip(s,id));s[stone]=1;assert(g.socket(s,id,stone));
  assert(g.learn(s,'bolt'));assert(g.start(s,'frostking'));g.vfxObserve(s);
  s.fight.enemyNext=10;s.fight.heroNext=10;s.fight.bossNext=10;
  assert(g.cast(s,'bolt',rng));while(s.fight?.casting)g.tick(s,rng,.25);
  return g.vfxDrain(s).find(x=>x.target==='enemy'&&x.skillId==='bolt'&&x.type==='hit').amount;
 };
 const flame=[A,G].map(g=>gemFight(g,'mage','oracle','flamestone_q3')), ruby=[A,G].map(g=>gemFight(g,'mage','oracle','ruby_q3'));
 // A small coefficient Ruby hit can win against Flame in some high multiplier
 // skills; the test covers Flame's focus advantage on the low-rank race bolt.
 assert(flame[1]>flame[0]);assert.equal(ruby[0],ruby[1]);assert(flame[1]>ruby[1],JSON.stringify({flame,ruby}));

 const relic=(g,s,id,extras)=>{
  const k='x'+s.echo.seq++,m=g.Echo.catalog[id];
  s.echo.items[k]={model:id,effects:[m.fixed,...extras],stored:false,locked:false};
  assert(g.Echo.equip(s,k));assert.deepEqual(plain(same(g,s).echo.items[k]),plain(s.echo.items[k]));
 };
 const tempo=g=>{
  const s=make(g,'mage','pyro'),pet=g.grantPet(s,'wolf');assert(pet&&g.assignPet(s,pet,'active'));relic(g,s,'r5-1',['phys0','guard0','pack0']);
  for(const k of ['bolt','arcane'])assert(g.learn(s,k));
  assert(g.start(s,'frostking'));
  assert(g.cast(s,'bolt',rng));const bolt=s.fight.cd.bolt;
  while(s.fight.casting)g.tick(s,rng,.25);
  assert(g.cast(s,'arcane',rng));const arcane=s.fight.cd.arcane;
  while(s.fight.casting)g.tick(s,rng,.25);
  return [bolt,arcane];
 };
 const [priorTempo,nextTempo]=[tempo(A),tempo(G)];
 assert(priorTempo[0]<A.skills.bolt.cd&&priorTempo[1]===A.skills.arcane.cd);
 assert(nextTempo[0]===G.skills.bolt.cd&&Math.abs(nextTempo[1]-G.skills.arcane.cd*.70)<1e-8);
 const relicHeal=g=>{
  const s=make(g,'warrior','assassin');relic(g,s,'r1-0',[]);assert(g.start(s,'frostking'));
  const H=g.maxHp(s),hp=H*.25;
  s.hp=hp;g.Echo.hit(s,s.fight,100000,false,null);
  const gain=s.hp-hp;
  const once=s.hp;g.Echo.hit(s,s.fight,100000,false,null);assert.equal(s.hp,once,'relic does not retrigger immediately');
  s.fight.elapsed=3;g.Echo.hit(s,s.fight,100000,false,null);assert(s.hp>once);
  return gain/H;
 };
 assert(Math.abs(relicHeal(G)-.04)<1e-8&&Math.abs(relicHeal(A)-.012)<1e-8);
 const gearLeech=(g)=>{
  const s=make(g,'warrior','assassin');
  for(const slot of ['weapon','ring']){
   const id=Object.keys(g.gear).filter(k=>g.gear[k].art32&&g.gear[k].slot===slot&&g.gear[k].lv<=150&&g.gear[k].profile!=='leech').at(-1);
   const model=g.gear[id];assert.equal(g.grantGear(s,id),id);assert(g.equip(s,id));
   Object.assign(s.items[id],{rarity:5,mastery:{},affix:'plain',temper:0,lines:['leech',...g.Loot32.pools[slot].filter(k=>k!=='leech'&&k!==model.profile)].slice(0,5).map(key=>({key,roll:100}))});
   assert(g.Loot32.valid(s.items[id],model));
  }
  assert(g.learn(s,'cleave'));assert(g.start(s,'frostking'));
  const H=g.maxHp(s);
  s.hp=H*.25;
  const elapsed=[0,0,.5,1,1,2],secondTotals=[0,0,0];
  for(const time of elapsed){
   const hp=s.hp;s.fight.elapsed=time;s.fight.cd.cleave=0;
   assert(g.cast(s,'cleave',rng));secondTotals[Math.floor(time)]+=(s.hp-hp)/H;
  }
  return secondTotals;
 };
 const gearLeechBefore=gearLeech(A),gearLeechAfter=gearLeech(G);
 assert(gearLeechBefore.every(x=>Math.abs(x-.003)<1e-8));
 assert(gearLeechAfter.every(x=>Math.abs(x-.005)<1e-8));
 const incoming=(g,phase)=>{
  const s=make(g,'summoner','spirit');
  const main=g.grantPet(s,'skel'),second=g.grantPet(s,'titan');
  assert(main&&second&&g.assignPet(s,main,'active')&&g.Echo.setSecond(s,second));
  const id='fate_pet_armor_05';s.companions.bag[id]=2;
  for(const pet of phase==='both'?[main,second]:phase==='primary'?[main]:[second])assert(g.Companions.change(s,pet,'armor',id));
  const now=same(g,s);assert.deepEqual(plain(now.companions),plain(s.companions));
  assert(g.start(now,'frostking'));
  const e=g.enemies.find(e=>e.id==='frostking');
  const f=now.fight;
  if(!g.FateCombat.effects)return [g.FateCombat.guard(now,f,e,1000,true,false),g.FateCombat.guard(now,f,e,1000,false,false)];
  Object.assign(f,{heroNext:250,enemyNext:250,petCd:250,petNext:250,bossNext:250});
  f.telegraph=.25;g.tick(now,rng,.25);
  const initial=f.shield;
  assert.equal(f.effects.ward,4,'gear grants a real ward after the boss hit');
  f.telegraph=.25;g.tick(now,rng,.25);
  assert(f.shield<initial,'second hit spends ward, does not reapply during cooldown');
  return initial;
 };
 assert.deepEqual(incoming(A,'primary'),[965,1000]);
 assert.equal(incoming(G,'primary'),Math.ceil(G.maxHp(make(G,'summoner','spirit'))*.06));
 assert.equal(incoming(G,'secondary'),Math.ceil(G.maxHp(make(G,'summoner','spirit'))*.035));
 assert.equal(incoming(G,'both'),incoming(G,'primary'),'duplicate copies take the strongest viable ward');
 const specializePet=(effect,pet,observe)=>{
  const s=make(G,'summoner','spirit'),id=G.grantPet(s,pet);assert(id&&G.assignPet(s,id,'active'));Object.assign(s.pets[id],{lv:120,stage:3});
  const gear=Object.values(G.Companions.models).find(x=>x.effect===effect);
  s.companions.bag[gear.id]=1;
  const both=[same(G,s),same(G,s)];assert(G.Companions.change(both[1],id,gear.slot,gear.id));
  const [unworn,worn]=both.map(t=>{
   assert(G.start(t,'frostking'));G.vfxObserve(t);t.hp=G.maxHp(t)*.5;t.mp=0;
   assert(G.petCast(t,rng));return observe(t,G.vfxDrain(t));
  });
  assert(worn>unworn,effect+' applies in actual pet skill');return [unworn,worn];
 };
 const petRoles={
  damage:specializePet('petSkillDamage','wolf',(s,events)=>events.filter(e=>e.source==='pet'&&e.target==='enemy'&&e.type==='hit').reduce((n,e)=>n+e.amount,0)),
  heal:specializePet('petHeal','fairy',s=>s.fight.shield),
  shield:specializePet('petShield','skel',s=>s.mp)
 };
 console.log('PASS item build depth',JSON.stringify({base,setRows,gemRows,flame,ruby,priorTempo,nextTempo,relicHeal:[relicHeal(A),relicHeal(G)],gearLeechBefore,gearLeechAfter,petRoles,petGuard:[incoming(A,'primary'),incoming(G,'primary')]}));
}
run().catch(e=>{console.error(e);process.exitCode=1;});
