'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {GAME,loadEngine,get}=require('./merge-pwa-fixture.cjs');
const base=process.env.RIFT_NAMED_LOOT_BASE||require('node:child_process').execFileSync('git',['log','--format=%H','--fixed-strings','--grep=Show when a named Rift stone can be claimed','-1'],{encoding:'utf8'}).trim();
const A=loadEngine(get(base));
const B=loadEngine(fs.readFileSync(GAME));
const rng=()=>.37,restore=(G,s)=>{const a=G.load(JSON.stringify(s));assert(a,'save rejected');return a};
const plain=v=>JSON.parse(JSON.stringify(v));
function state(G,kind,tier,lv,seed){
 const R=G.Rifts,s=G.fresh('Loot fixture '+seed,'shadow');
 s.lv=lv;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 s.rifts.legendActs=['forest','ice','fire'];const x=kind?R.claimLegend(s,kind):R.claimStarter(s);
 assert(x);x.seed=seed;
 assert.equal(R.entryReason(s,x,tier),'');
 const preview=R.lootPreview(s,x,tier);
 assert(R.enter(s,x.id,tier));return {s,preview};
}
function finish(G,s){
 const R=G.Rifts;
 for(let n=0;s.run&&n<14;n++){
  if(R.decision(s)){assert(R.resolveDecision(s,false));continue;}
  const row=R.current(s);assert(row);
  if(['trial','altar','cache'].includes(row.kind)){assert(R.choose(s,false));continue;}
  if(!s.fight)assert(R.begin(s));
  s.fight.hp=1;s.fight.heroNext=.25;s.fight.enemyNext=10;
  G.tick(s,rng,.25);
 }
 assert(!s.run&&s.rifts.wins===1&&s.rifts.last.status==='Победа');
 assert.equal(s.rewardMeta.wins,1);
 return s.rifts.last.loot;
}

const kinds=Object.keys(B.Rifts.legendary),levels=[1,12,30,50,80,110,135,150],band=[2,2,2,3,3,3,4,4];
for(const kind of kinds)for(const [tier,lv] of levels.entries()){
 const {s,preview}=state(B,kind,tier,lv,91+tier);
 assert.equal(preview.named.rarity,band[tier]);
 const reloaded=restore(B,s),loot=finish(B,reloaded);
 assert(loot.gear&&loot.gearRarity>=band[tier]&&loot.gearStatus==='kept',JSON.stringify({kind,tier,loot}));
 const replay=restore(B,reloaded);
 assert.equal(replay.rewardMeta.wins,1);
 assert.equal(replay.rifts.last.loot.gear,loot.gear);
 assert.equal(replay.owned.filter(id=>B.gearModel(id)===loot.gear).length,1);
 assert(replay.rewardMeta.history.at(-1).items.some(x=>x.type==='gear'&&x.id===loot.gear&&x.rarity===loot.gearRarity));
 // All ordinary outcomes match the preceding build exactly.
 const legacy=state(A,null,tier,lv,91+tier),regular=state(B,null,tier,lv,91+tier);
 assert.deepEqual(plain(finish(B,regular.s)),plain(finish(A,legacy.s)));
 // A named expedition already begun before the patch retains its full exact table.
 const prev=state(A,kind,tier,lv,160+tier).s,current=restore(B,prev);
 assert.deepEqual(plain(finish(B,current)),plain(finish(A,prev)));
}
for(const kind of kinds){
 const {s,preview}=state(B,kind,0,150,90);
 assert(preview.practice&&!preview.named);
 const a=finish(B,s);assert(!a.gear&&!a.legendMarks);
 const high=state(B,kind,7,1,39);
 assert(high.preview.named.level<=9);
 const result=finish(B,high.s);assert(result.gear&&B.gear[result.gear].lv<=9&&!result.legendMarks);
}
for(const tier of [6,7]){
 let fates=0,exactTier=0;
 for(let seed=1;seed<=160;seed++){
  const {s,preview}=state(B,'glass',tier,150,seed);
  assert(preview.named.late&&preview.named.level===levels[tier]);
  const loot=finish(B,s);
  const base=B.gear[loot.gear];assert(base&&loot.gearRarity>=4);
  if(base.fate)fates++;else{assert.equal(base.lv,levels[tier]);exactTier++;}
  assert.equal(loot.legendMarks,1);assert.equal(s.rifts.legendMarks,1);
 }
 assert(fates>1&&fates<36);
 console.log(JSON.stringify({tier:tier+1,guaranteed:exactTier+fates,exactTier,fates}));
}
// Full carried gear does not silently sell or discard the guaranteed item.
{
 const {s}=state(B,'glass',7,150,266);
 for(let i=0;i<999;i++)B.grantGear(s,'robe',rng,false);
 const loot=finish(B,s);
 assert.equal(loot.gearStatus,'pending');assert.equal(s.pendingLoot.model,loot.gear);
 assert.equal(restore(B,s).pendingLoot.item.rarity,loot.gearRarity);
 assert(!B.claimPendingLoot(s));
 assert(B.sellGear(s,s.owned.find(id=>B.gearModel(id)==='robe'&&!B.equipped(s).includes(id))));
 assert(B.claimPendingLoot(s));assert(!s.pendingLoot);
 assert(!B.claimPendingLoot(s));
}
console.log('PASS: all themes/tiers, ordinary and archive parity, capped-entry rewards, practice, journal and pending loot');
