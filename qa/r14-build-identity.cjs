'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {get,loadEngine,GAME,protectedState}=require('./merge-pwa-fixture.cjs');
const baseline='71346bb39c6140b9abbe9306a372b004616edb9a';
const stage=fs.readFileSync(GAME);
const old=loadEngine(get(baseline)),game=loadEngine(stage);
const rng=()=>.5;
const plain=v=>JSON.parse(JSON.stringify(v));
const burn=s=>[s.fight.identityBurn,s.fight.identityBurnDmg,s.fight.identityBurnNext];

function setup(g,lv=65,spec='pyro'){
 const s=g.fresh('R1.4 synthetic','shadow');Object.assign(s,{lv,path:'mage',spec,jlv:15,jp:5000});
 s.bosses=g.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);
 return s;
}
function boss(g,s){
 assert(g.start(s,'frostking'));
 s.fight.heroNext=100;s.fight.enemyNext=100;s.fight.petNext=100;s.fight.bossNext=100;
}
function skill(g,s,key){
 assert(g.cast(s,key,rng),key);
 while(s.fight?.casting)g.tick(s,rng,.25);
}
function weapon(g,s){
 const id=g.grantGear(s,'fate_hero_weapon_02',()=>.75,true,{lv:25,boss:true});
 assert(id&&g.equip(s,id));return id;
}
function wing(g,s,slot){
 const id='x'+s.echo.seq++;
 s.echo.items[id]={model:'w5-'+slot,effects:[],locked:false,stored:false};
 assert(g.Echo.equip(s,id));return id;
}

{
 const a=setup(old),b=setup(game);
 for(const [g,s] of [[old,a],[game,b]]){
  assert(g.learn(s,'sig_pyro'));assert(g.learn(s,'legend_pyro_1'));boss(g,s);
  skill(g,s,'legend_pyro_1');assert.equal(burn(s)[0],5);
 }
 const prior=burn(b),priorOld=burn(a);assert.equal(priorOld[0],prior[0]);assert(prior[1]>priorOld[1]);
 skill(old,a,'sig_pyro');skill(game,b,'sig_pyro');
 // Both casts take one second: one old tick is due naturally. The baseline then
 // overwrites it with a weak Meteor burn; the candidate keeps four strong ticks.
 assert.equal(burn(a)[0],3);assert(burn(a)[1]<priorOld[1]);
 assert.equal(burn(b)[0],4);assert.equal(burn(b)[1],prior[1]);
 console.log('PASS Meteor preserves strong burn ticks and damage',burn(a),burn(b));
}
{
 const a=setup(game,55),b=setup(game,55);
 assert(game.Talent.train(b,'tal_pyro_1'));
 for(const s of [a,b]){
  assert(game.learn(s,'sig_pyro'));boss(game,s);
  // No legendary skill at 55: the early class resource itself primes Meteor.
  for(let i=0;i<4;i++)game.Legend.hit(s,true,true,false,1,null);
  s.fight.identityBurnNext=.8;
  skill(game,s,'sig_pyro');
 }
 assert.equal(game.Talent.effect(b,'meteorEmber'),2);
 assert.equal(b.mp-a.mp,2);
 assert.equal(b.fight.identityBurn,a.fight.identityBurn+1);
 assert.equal(b.fight.identityBurnDmg,a.fight.identityBurnDmg);
 const c=setup(game,55);assert(game.Talent.train(c,'tal_pyro_1'));assert(game.learn(c,'sig_pyro'));boss(game,c);
 skill(game,c,'sig_pyro');assert.equal(c.mp,a.mp,'no refund if target was not already burning');
 console.log('PASS level-55 Spark trades casting order for an additional tick and mana');
}
{
 const a=setup(old,130),b=setup(game,130),c=setup(game,130);
 const wa=weapon(old,a),wb=weapon(game,b);assert.equal(wa,wb);
 const run=(g,s,burning,critical=false)=>{
  s.fight=null;boss(g,s);if(burning){s.fight.identityBurn=4;s.fight.identityBurnDmg=100;}
  const roll=()=>critical?0:.5;
  g.vfxObserve(s);s.skill.bolt=1;assert(g.cast(s,'bolt',roll));
  while(s.fight?.casting)g.tick(s,roll,.25);
  const hits=g.vfxDrain(s).filter(e=>e.type==='hit'&&e.target==='enemy'&&e.skillId==='bolt');
  assert.equal(hits.length,1);assert.equal(hits[0].crit,critical);
  return [hits[0].rolled,!!s.fight.fateProc?.dots.fire];
 };
 const [oldCold]=run(old,a,false),[oldFire]=run(old,a,true);
 const [newCold,coldProc]=run(game,b,false),[newFire,fireProc]=run(game,b,true);
 assert(oldFire>oldCold,'historical fixture retains old FATE bonus');
 assert.equal(newCold,newFire,'new item does not passively multiply damage against a burning target');
 assert(!coldProc&&!fireProc,'noncritical projectile cannot ignite from the staff');
 assert(run(game,b,false,true)[1],'actual critical projectile ignites a previously cold target');
 a.fight=b.fight=null;
 wing(old,a,0);wing(game,b,0);wing(game,c,2);
 assert(game.maxHp(b)>old.maxHp(a));
 assert(game.def(b)>old.def(a));
 assert(game.combatTraits(c).castSpeed>game.combatTraits(b).castSpeed);
 assert(game.Echo.wingBonuses(c)['castSpeed']>old.Echo.wingBonuses(setup(old,130),'w5-2')['castSpeed']);
 assert(!game.Echo.wingBonuses(b).castSpeed);
 const d=game.load(JSON.stringify(a));assert(d);
 assert.equal(d.weapon,wa);assert.deepEqual(plain(d.echo.worn),plain(a.echo.worn));
 assert.deepEqual(plain(d.echo.items),plain(a.echo.items));
 assert.deepEqual(protectedState(d),protectedState(old.load(JSON.stringify(a))));
 const saved=setup(old,150);
 for(let i=0;i<3;i++)assert(old.Talent.train(saved,'tal_pyro_1'));
 const reload=game.load(JSON.stringify(saved));
 assert(reload);assert.equal(game.Talent.spent(reload),3);
 assert.equal(game.Talent.refund(reload),old.Talent.refund(saved));
 assert.equal(reload.jp,saved.jp);assert(old.load(JSON.stringify(reload)));
 console.log('PASS item/wing contrast, unchanged save ids and migration-free talent ranks');
}
{
 function event(g,enemy){
  const s=setup(g,35,'');s.jlv=10;
  assert(g.learn(s,'bolt'));assert(g.start(s,enemy));
  for(let i=0;i<32&&s.fight;i++){
   if(i%12===0)g.cast(s,'bolt',rng);
   g.tick(s,rng,.25);
  }
  return [s.hp,s.mp,s.xp,s.jp,s.kills,s.fight?.hp];
 }
 for(const enemy of ['rat','wolf'])assert.deepEqual(event(game,enemy),event(old,enemy));
 console.log('PASS ordinary farming without pilot gear is identical');
}
