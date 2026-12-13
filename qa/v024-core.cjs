'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,T,get,loadEngine,fixture,protectedState}=require('./merge-pwa-fixture.cjs');
const base='e0ca28b8b841ef8884a08c55ece7fb869a819df1';
const old=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME)),A=require('../r10e-assets.js');
const all=Object.keys(G.pets),ids=all.filter(id=>!old.pets[id]),json=JSON.stringify;
const run=process.argv[2]||'full',test=k=>run===k||run==='full';
assert.equal(ids.length,16);assert.equal(all.length,28);
if(test('art')){
 const {createHash}=require('node:crypto'),digest=p=>createHash('sha256').update(fs.readFileSync(p)).digest('hex');
 const full=new Set(),icons=new Set(),enemies=new Set();
 for(const id of all){
  for(const n of [1,2,3]){
   const p=A.pet(id,n),i=A.petIcon(id,n);assert(p&&i,id);
   full.add(digest(p));icons.add(digest(i));
  }
  if(ids.includes(id)){
   const source=A.identitySource(id),p=A.enemy(source),d=fs.readFileSync(p);
   assert.equal(p,'assets/enemy/'+source+'.png');
   assert.equal(d.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
   assert.equal(d.readUInt32BE(16),320);assert.equal(d.readUInt32BE(20),320);
   assert.equal(d[25],6);enemies.add(digest(p));
   assert.equal(A.petCard(id),A.pet(id,1));assert.equal(A.petBookCard(id),A.pet(id,1));
  }
 }
 assert.equal(full.size,84);assert.equal(icons.size,84);assert.equal(enemies.size,16);
 console.log('PET.24.2 distinct portrait/miniature hashes 84/84, E1 enemy PNG 16/16, species cards E1 PASS');
}
// The official portal extracts this exact token sequence in scripts/export-game.mjs.
assert.match(fs.readFileSync(GAME,'utf8'),/rng\(\)<\.22\|\|e\.boss\)\{s\.cubes/);
const max=E=>{
 const s=E.fresh('Призыватель','wild');s.lv=150;s.gold=1000000;s.bosses=E.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);s.hp=E.maxHp(s);s.mp=E.maxMp(s);return s;
};
if(test('migration')){
 let i=0;
 for(const [path,p] of Object.entries(old.paths))for(const spec of p.specs){
  const s=fixture(old,path,spec,Object.keys(old.races)[i%3],i++);
  const a=old.load(json(s)),b=G.load(json(s));assert(a&&b,spec);
  assert.equal(json(a.worldEconomy),json(b.worldEconomy));
  const next=protectedState(b);for(const id of ids){assert.equal(next.cards[id],0);delete next.cards[id]}
  assert.deepEqual(next,protectedState(a));
  assert.deepEqual(protectedState(G.load(json(b))),protectedState(b));
  assert(!G.load(json({...b,cards:{...b.cards,glyph:-1}})));
 }
 console.log('V9 migration, active market, 12 original pets, protected fields, invalid save rejection',i);
}
function strike(E,s,enemy,tame){
 assert(E.start(s,enemy,tame),enemy);const f=s.fight;f.hp=1;f.heroNext=.25;f.enemyNext=4;
 E.tick(s,()=>0,.25);assert(!s.fight,enemy);return s;
}
if(test('routes')){
 const pool=max(G);G.checkpoint(pool,T);
 for(const id of ids){
  const m=G.petMeta[id],e=G.enemies.find(e=>e.pet===id),k='summon_'+id;
  assert.equal(e.id,m.source);assert.equal(A.identitySource(id),e.id);
  for(const path of [A.petCard(id),A.petBookCard(id),...[1,2,3].flatMap(n=>[A.pet(id,n),A.petIcon(id,n)])])assert(fs.statSync(path).size>500);
  const a=strike(old,max(old),e.id,false),s=strike(G,max(G),e.id,false);assert.equal(s.cards[id],1);
  for(const field of ['gold','jp','crystals','owned','potions','cubes','armorCubes','skillCubes','bossCards'])assert.equal(json(s[field]),json(a[field]),field+id);
  s.pendingLoot=null;strike(G,s,e.id,true);assert.equal(s.pets[id].species,id);
  assert(!G.marketBuy(G.fresh('x'),k));const q=G.marketQuote(pool,k);assert.equal(q.stock,1,id);
  assert(G.marketBuy(pool,k),id);assert(!G.marketBuy(pool,k));assert.equal(pool.cards[id],1);
  assert(G.warehouseMove(pool,k,1,true));assert(G.warehouseMove(pool,k,1,false));
  assert(G.marketPost(pool,k,70));assert.equal(pool.cards[id],0);
  const x=G.grantPet(pool,id);assert.equal(x,id);const p=pool.pets[x];
  p.lv=50;p.jp=10;assert(G.evolvePet(pool,x));p.lv=100;assert(G.evolvePet(pool,x));
  for(const skill of ['power','skill','unity'])assert(G.trainPet(pool,x,skill));
  assert(G.improvePetGear(pool,x,'weapon'));assert(G.improvePetGear(pool,x,'armor'));
  assert(G.enchantPet(pool,x,G.grantPet(pool,id),()=>0));assert.equal(p.plus,1);
  assert(G.assignPet(pool,x,'belt'));assert.equal(G.petBonus(pool,m.unity),Math.floor((1+33+1+1)*.6*(m.unity==='hp'?5:1)));
  assert(G.assignPet(pool,x,'farm'));assert(G.assignPet(pool,x,'reserve'));
  if(id===ids[0])assert(G.load(json(pool)),'active listing');
  const prev=pool.marketIncome;G.tick(pool,()=>.5,31);assert(pool.marketIncome>prev);
 }
 G.checkpoint(pool,T+500000);const again=G.load(json(pool));assert(again,'new pet save');assert.deepEqual(protectedState(again),protectedState(pool));
 console.log('Sources, loot, taming, auction, storage, evolutions, training, gear, fusion, roles and reload',ids.length);
}
function duel(E,id,lv,manual){
 const s=max(E);s.lv=lv;const pet=E.grantPet(s,id),p=s.pets[pet];
 p.lv=lv;p.stage=lv>=100?3:lv>=50?2:1;
 const rank=({15:0,80:2,150:5})[lv];p.training={power:rank,skill:rank,unity:rank};
 E.assignPet(s,pet,'active');s.petMode=manual?'manual':'auto';s.hp=Math.ceil(E.maxHp(s)*.3);s.mp=1;
 assert(E.start(s,'rat'));const f=s.fight;f.hp=f.maxHp=1e7;f.heroNext=f.enemyNext=99;
 const rng=()=>.75;let shield=0,casts=0,heal=0;
 for(let i=0;i<120;i++){
  const before=s.hp;
  if(manual&&f.petCd<=0)assert(E.petCast(s,rng));
  E.tick(s,rng,.25);shield=Math.max(shield,f.shield);heal+=s.hp-before;
  if(f.petCd>0&&(!i||f.petCd>last))casts++;var last=f.petCd;
 }
 assert(casts&&Number.isFinite(f.hp)&&f.hp<f.maxHp,id);
 return {id,lv,manual,damage:f.maxHp-f.hp,shield,heal:Math.round(heal),casts};
}
if(test('balance')){
 const rows=[];
 for(const lv of [15,80,150])for(const manual of [false,true]){
  const group=all.map(id=>duel(G,id,lv,manual));
  for(const r of group)if(old.pets[r.id])assert.deepEqual(r,duel(old,r.id,lv,manual));
  rows.push(...group);
  const top=group.sort((a,b)=>b.damage-a.damage);
  console.log('30s',lv,manual?'manual':'auto',top.slice(0,4).map(r=>r.id+' '+r.damage).join(', '));
  assert.equal(top[0].id,'wyrm');
 }
 fs.mkdirSync('qa-output/v024',{recursive:true});fs.writeFileSync('qa-output/v024/balance.json',json(rows));
}
if(test('hunts')){
 for(const id of ids){
  const s=max(G);G.grantPet(s,id);s.pets[id].lv=45;G.assignPet(s,id,'active');s.petMode='auto';
  const farm=G.grantPet(s,'barkheart');G.assignPet(s,farm,'farm');
  const t=G.startOfflineHunt(s,'rat');assert(t.ok,t.reason);
  assert(G.checkpoint(s,T));const r=G.load(json(s));assert(r);
  const report=G.settleOffline(r,T+30000,()=>.81);
  assert(report&&r.kills>0,id);assert(G.load(json(r)));
 }
 console.log('Offline hunts after save/load',ids.length);
}
if(test('passives')){
 for(const id of ids){
  const m=G.petMeta[id],e=G.enemies.find(x=>x.pet===id),k='summon_'+id;
  assert(G.tradeGoods[k].base*G.pets[id].drop<=e.gold*.04);
  assert(G.guildContracts['card-'+id].gold/5<=G.tradeGoods[k].base);
  const a=max(G);a.lv=e.lv-1;assert(G.marketQuote(a,k).locked);
  if(e.boss){a.lv=e.lv;a.bosses=[];assert(G.marketQuote(a,k).locked)}
  const strike=on=>{
   const s=max(G);G.grantPet(s,id);s.pets[id].lv=150;s.pets[id].stage=3;G.assignPet(s,id,'active');s.petMode='manual';
   const enemy=G.enemies.find(e=>e.id===(id==='mirage'?'guard':'rat'));
   assert(G.start(s,enemy.id));
   const f=s.fight;f.maxHp=1e6;f.hp=3e5;f.heroNext=f.enemyNext=99;f.petNext=.25;
   f.elapsed=22;f.shield=50;f.effects.ward=3;f.effects.weak=3;f.effects.r13Frost=2;f.effects.bleed=2;f.bleedNext=1;
   f.telegraph=2;s.hp=Math.round(G.maxHp(s)*(id==='dawnblade'?.95:.3));s.mp=id==='glyph'?1:G.maxMp(s);
   if(id==='starweaver')f.casting={key:'bolt',left:3};
   assert(m.when(s,f,enemy),id);
   const when=m.when;
   try{if(!on)m.when=()=>false;G.tick(s,()=>.75,.25);return 3e5-f.hp}finally{m.when=when}
  };
  const full=strike(true),off=strike(false);
  assert(full>off,id+' '+full+' / '+off);
 }
 console.log('Conditional passives A/B, unlocks, sale and guild ceilings',ids.length);
}
