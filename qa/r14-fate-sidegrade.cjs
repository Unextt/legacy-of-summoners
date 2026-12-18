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
 function sample(s0,fire){
  let total=0;for(let i=0;i<64;i++){
   const s=G.load(JSON.stringify(s0));assert(G.start(s,'frostking'));
   const f=s.fight;Object.assign(f,{heroNext:20,enemyNext:20,bossNext:20,petNext:20});
   if(fire)G.Legend.burn(s,.4,3);
   const roll=()=>(i+.5)/64;G.vfxObserve(s);cast(s,'bolt',roll);
   const hits=G.vfxDrain(s).filter(e=>e.type==='hit'&&e.target==='enemy'&&e.source==='hero');assert.equal(hits.length,1);total+=hits[0].rolled;
  }return total/64;
 }
 const rows=bases.map(id=>{const s=save(id);return {id,name:G.gear[id].name,lv:G.gear[id].lv,rank:G.gear[id].rank,baseAtk:G.gear[id].atk,lines:s.items[s.weapon].lines,crit:G.stats(s).crit,rawHitCold:sample(s,false),rawHitBurning:sample(s,true)};});
 assert(rows[0].crit>rows[1].crit,'ordinary weapon retains its random-stat advantage');
 assert(rows[1].rawHitBurning>rows[0].rawHitBurning,'Fate needs a real winning use case');
 assert(rows[1].rawHitBurning>rows[1].rawHitCold*1.10,'not a decorative burn passive');
 assert(rows[0].rawHitCold===rows[0].rawHitBurning,'control weapon has no matching passive');
 console.log('PASS equal-rank weapon sidegrade, 64 matched critical/ordinary draws per condition:',JSON.stringify(rows));return rows;
}
run().catch(e=>{console.error(e);process.exitCode=1;});
