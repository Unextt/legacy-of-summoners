'use strict';
// Ordinary epic vs a named Fate item of the same model level/rank/base ATK,
// identical sharpening/grade, both options granted the BEST legal 100-quality
// offensive rolls. The unique weapon's extra line follows the unmodified rules.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
async function run(){
 const G=process.argv.includes('--source')?(await import('../src/core/game.mjs')).Game:loadEngine(fs.readFileSync(GAME));
 const bases=['art_a02_weapon_01','fate_hero_weapon_02'];
 const [common,unique]=bases.map(id=>G.gear[id]);assert.equal(common.atk,unique.atk);assert.equal(common.lv,unique.lv);assert.equal(common.rank,unique.rank);
 const save=(model)=>{
  const s=G.fresh('Fate comparison','shadow');Object.assign(s,{lv:65,path:'mage',spec:'pyro',jlv:15,jp:30000});
  s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  for(const slot of ['armor','head','feet','ring','belt']){const k=G.grantGear(s,'obsidian_'+slot);assert(G.equip(s,k));s.items[k].plus=5;}
  const g=G.gear[model],k=G.grantGear(s,model,()=>.5,true,{lv:25,boss:true}),a=s.items[k];
  Object.assign(a,{rarity:g.fate?4:3,plus:5,grade:2,temper:0,mastery:{},affix:'plain'});delete a.lines;G.Loot32.seedItem(a,g,7);
  const preferred=['crit','critMult','castSpeed','accuracy','petPct'];
  const keys=preferred.filter(x=>G.Loot32.pools[g.slot].includes(x)&&x!==g.profile);
  a.lines=a.lines.map((l,i)=>({key:keys[i],roll:100}));assert(G.Loot32.valid(a,g));assert(G.equip(s,k));
  for(const id of ['bolt','drain','ward','stun','sig_pyro','legend_pyro_1'])while(G.skillCanTrain(s,id))assert(G.learn(s,id));
  s.hp=G.maxHp(s);s.mp=G.maxMp(s);assert(G.load(JSON.stringify(s)));return s;
 };
 const cast=(s,k,rng)=>{assert(G.cast(s,k,rng));while(s.fight?.casting)G.tick(s,rng,.25);};
 function sample(s0,fire,critical){
  const s=G.load(JSON.stringify(s0));assert(G.start(s,'frostking'));
  const f=s.fight;Object.assign(f,{heroNext:20,enemyNext:20,bossNext:20,petNext:20});
  if(fire)G.Legend.burn(s,.4,3);
  const roll=()=>critical?0:.89;G.vfxObserve(s);cast(s,'bolt',roll);
  const hits=G.vfxDrain(s).filter(e=>e.type==='hit'&&e.target==='enemy'&&e.skillId==='bolt');
  assert.equal(hits.length,1,'one paid projectile');assert.equal(hits[0].crit,critical);
  const induced=!!f.fateProc?.dots.fire;
  const before=f.hp;
  G.tick(s,roll,3);
  assert.equal(s.fight,f,'boss should survive the sample');
  return {hit:hits[0].rolled,induced,periodic:before-f.hp};
 }
 const rows=bases.map(id=>{
  const s=save(id);
  return {id,crit:G.stats(s).crit,normal:sample(s,false,false),critical:sample(s,false,true),vBurn:sample(s,true,false)};
 });
 const [normal,special]=rows;
 assert(normal.crit>special.crit,'ordinary weapon retains its random-stat advantage');
 assert.equal(normal.normal.hit,normal.vBurn.hit,'ordinary item is not affected by target burning');
 assert.equal(special.normal.hit,special.vBurn.hit,'no old passive +12% kept under the new proc');
 assert(!normal.critical.induced&&!special.normal.induced,'control and noncritical Fate hit cannot ignite');
 assert(special.critical.induced,'Fate staff creates independent fire from the actual critical strike');
 assert(special.critical.periodic>0&&normal.critical.periodic===0,'Fate staff has a real damaging use case on cold targets');
 console.log('PASS equal-rank weapon sidegrade: random-stat advantage vs real critical ignition',JSON.stringify(rows));return rows;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
