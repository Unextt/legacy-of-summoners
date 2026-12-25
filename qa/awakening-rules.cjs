'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME)),rng=()=>.51;
function state(path,spec){
 const s=G.fresh('Boundaries');
 Object.assign(s,{lv:150,path,spec,jlv:50,jp:30000});
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 assert(G.assignPet(s,G.grantPet(s,'wolf'),'active'));
 if(G.Echo.dualAllowed(s))assert(G.Echo.setSecond(s,G.grantPet(s,'fairy')));
 for(const k of Object.keys(G.skills))if(G.canLearn(s,k))s.skill[k]=10;
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}
const checks=new Set();
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const s=state(path,spec);
 for(let branch=0;branch<3;branch++){
  const h=state(path,spec),a=G.skills['legend_'+spec+'_'+(branch+1)];
  const nodes=G.Talent.bySpec[spec].filter(n=>n.branch===branch);
  for(const node of nodes){
   assert(G.Talent.train(h,node.id));
   assert.equal(G.legendMastery(h,a,10).amount,a.technique[4]);
   assert(G.Talent.train(h,node.id));
  }
  const m=G.legendMastery(h,a,10);
  assert(m.active&&m.amount===m.preview&&m.amount>a.technique[4]);
  assert.equal(G.legendMastery(h,a,9).amount,a.technique[3]);
  const other=G.skills['legend_'+spec+'_'+((branch+1)%3+1)];
  assert(!G.legendMastery(h,other,10).active);
  assert(G.Talent.reset(h));assert(!G.legendMastery(h,a,10).active);
 }
 const signature=Object.keys(G.skills).find(k=>G.skills[k].spec===spec&&!G.skills[k].legend);
 for(const k of Object.keys(G.skills).filter(k=>s.skill[k]&&!G.skills[k].legend)){
  assert.equal(G.practiceChain(s,k,5),null);
  const a=G.practiceChain(s,k,6),b=G.practiceChain(s,k,8),c=G.practiceChain(s,k,10);
  assert(a&&b&&c&&b.value>a.value&&c.value>b.value,k);
  checks.add(k);
 }
 for(const i of [0,4,8]){
  const id=G.Talent.bySpec[spec][i].id;
  assert(G.Talent.train(s,id));assert(G.Talent.train(s,id));
 }
 assert.deepEqual([...G.practiceChain(s,signature,6).bonus],[]);
 assert.deepEqual([...G.practiceChain(s,signature,8).bonus],[0,1,2]);
 assert(G.start(s,'eternalking'));
 const f=s.fight;
 f.telegraph=2;
 assert(G.bossPhase(s,G.enemies.find(e=>e.id===f.id)).guard);
 f.hp=1000;
 assert(G.bossPhase(s,G.enemies.find(e=>e.id===f.id)).late);
 f.hp=G.enemies.find(e=>e.id===f.id).hp;
 Object.assign(f,{heroNext:20,enemyNext:20,petNext:20,petCd:20,bossNext:20,telegraph:0});
 f.cd[signature]=5;
 assert(!G.practiceReady(s,'stun'));
 f.telegraph=2;assert(G.practiceReady(s,'stun'));
 assert(G.cast(s,'stun',rng));while(f.casting&&f.elapsed<2)G.tick(s,rng,.25);assert.equal(f.telegraph,0);assert.equal(f.cd[signature],3-f.elapsed);
 assert(!G.cast(s,'stun',rng));assert.equal(f.cd[signature],3-f.elapsed);
}
assert.equal(checks.size,26);
for(const [species,style] of [['wolf','attack'],['skel','guard'],['fairy','heal']]){
 const s=state('summoner','beast');
 G.Echo.setSecond(s,s.echo.second);
 const id=G.grantPet(s,species);assert(id&&G.Echo.setSecond(s,id));
 const q=G.Echo.relay(s,id);assert.equal(q.style,style);s.pets[id].stage=3;
 const grown=G.Echo.relay(s,id);assert(grown.value>q.value);
 assert(G.start(s,'eternalking'));const f=s.fight;s.mp=0;f.petNext=8;f.petCd=10;
 assert(G.Echo.support(s,id,rng));assert(!G.Echo.support(s,id,rng));
 if(style==='attack')assert.equal(f.petNext,8-grown.value);
 if(style==='guard')assert.equal(f.petCd,10-grown.value);
 if(style==='heal')assert.equal(s.mp,grown.value);
}
const h=state('mage','pyro');assert(G.start(h,'eternalking'));
Object.assign(h.fight,{heroNext:90,enemyNext:90,bossNext:90,petNext:90});
h.fight.identityBurn=3;h.fight.identityBurnNext=2;h.fight.identityBurnDmg=10;
h.fight.cd.arcane=5;assert(G.cast(h,'sig_pyro',rng));G.tick(h,rng,2);
assert.equal(h.fight.cd.arcane,1);
console.log('PASS 26 chains, 15 interrupt combos, 45 starters and 45 final techniques, 3 relay styles, burn and boss phases');
