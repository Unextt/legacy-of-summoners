'use strict';
// node qa/frost-balance.cjs baseline.html [candidate summoners-v010c-demo.html]
// QA_FROST_PETS=1 runs only the secondary summoner companion comparison.
// Real quarter-second tick, legal actions. All loadouts are disposable.
const fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const BASE='07736816dd9180a2e594fdac24b1c68465c4e697';
const DATE=1797900000000;
const seeds=[3,11,19,29,43,61,73,97,111,137,163,181];
const id='frostDungeon', enemyId='frostDungeonBoss', huntId='frostmage';
const quality=['entry','prepared'], paths=['warrior','mage','summoner'];
function load(path){
 const html=fs.readFileSync(path), c=vm.createContext({Date:class extends Date{static now(){return DATE}}});
 const script=html.toString().match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];
 vm.runInContext(script+'\nglobalThis.G=Game;globalThis.setRand=fn=>Math.random=fn;',c);
 return {G:c.G,setRand:c.setRand,sha:crypto.createHash('sha256').update(html).digest('hex')};
}
const rnd=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function build(G,q,path,seed,name,petSpecies='wolf'){
 const s=G.fresh(name??'Frost QA '+q+' '+path+' '+seed,path==='mage'?'shadow':path==='warrior'?'dawn':'wild');
 const strong=q==='prepared',lv=strong?40:37;
 Object.assign(s,{lv,xp:0,path,jlv:strong?32:22,jp:15000,gold:20000,potions:strong?8:6});
 s.bosses=['guard','warden','dragon','mistking','ironking'];
 s.zone=G.dungeons[id].zone;
 const set=strong?'frost_':'rune_';
 const models=[path==='mage'?'staff':'blade','armor','head','feet','ring','belt'].map(x=>set+x);
 for(const model of models){
  const k=G.grantGear(s,model);assert(k&&G.equip(s,k),model);
  s.items[k].plus=strong?6:3;
  if(strong)s.items[k].grade=2;
 }
 for(const k of Object.keys(G.skills))if(G.canLearn(s,k)){
  const cap=G.skillRankCap(s,G.skills[k]),n=Math.min(cap,strong?5:3);
  while(s.skill[k]<n)assert(G.learn(s,k),k);
 }
 const pet=G.grantPet(s,petSpecies);
 assert(pet&&G.assignPet(s,pet,'active'));
 Object.assign(s.pets[pet],{lv:strong?39:30,stage:1,plus:strong?3:0});
 if(strong && G.PM?.catalog){
  for(const [k,d] of Object.entries(G.PM.catalog))if(d.path===s.path)
    while(G.PM.quote(s,k).can&&G.PM.quote(s,k).rank<3)assert(G.PM.train(s,k));
 }
 s.hp=G.maxHp(s); s.mp=G.maxMp(s);
 assert(G.load(JSON.stringify(s)), 'fixture accepted by source loader');
 return s;
}
function combat(G,s,rng,care,maxTicks){
 const f=s.fight;assert(f);
 const kills=s.kills;
 let potions=0,minHp=s.hp/G.maxHp(s),heavy=0,stunned=0,barked=0,t=0;
 for(;t<maxTicks&&s.fight;t++){
  const b=s.fight;
  minHp=Math.min(minHp,s.hp/G.maxHp(s));
  if(s.hp<G.maxHp(s)*(care?.56:.4) && G.potion(s))potions++;
  if(t%2===0){
   if(b.telegraph>0&&care){
    heavy++;
    if(G.cast(s,'stun',rng))stunned++;
    else G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
   }else if(care&&s.hp<G.maxHp(s)*.7){
    G.cast(s,'ward',rng)||G.cast(s,'drain',rng)||G.cast(s,'curse',rng)||G.cast(s,'bolt',rng);
   }else{
    if(b.rootsLayers>0)barked++;
    const p=s.path;
    if(p==='mage')G.cast(s,'arcane',rng)||G.cast(s,'bolt',rng);
    else if(p==='warrior')G.cast(s,'cleave',rng)||G.cast(s,'bolt',rng);
    else G.cast(s,'bond',rng)||G.cast(s,'bolt',rng);
   }
  }
  G.tick(s,rng,.25);
 }
 return {win:s.kills>kills,time:t/4,timeout:!!s.fight,potions,minHp,heavy,stunned,barked,remainingHp:f.hp,initialHp:f.maxHp};
}
function outcome(G,s,mode,rng,care,budget=180){
 const before={gold:s.gold,xp:s.rewardMeta.values.xp,jp:s.jp,crystals:s.crystals};
 const items=[],battles=[];
 let recover=0;
 if(mode==='dungeon'){
  assert(G.dungeonOpen(s,id));
  if(G.Roots.supports(id))assert(G.Roots.select(s,'slot','ring',id));
  assert(G.enterDungeon(s,id));
 }
 for(let i=0,remaining=budget;remaining>0 && (mode==='hunt'||i<G.dungeons[id].rooms.length);i++){
  assert(mode==='hunt'?G.start(s,huntId):G.nextRoom(s),JSON.stringify({mode,i,run:s.run,echo:s.echo.reserve,pending:s.pendingLoot}));
  const row=combat(G,s,rng,care,Math.floor(remaining*4));battles.push(row);
  remaining-=row.time;
  if(!row.win)break;
  const report=G.rewardReport(s)?.last;
  items.push(...(report?.items??[]));
  if(mode==='hunt'){
   for(let j=0;j<20&&remaining>.25&&(s.hp<G.maxHp(s)*.8||s.mp<G.maxMp(s)*.55);j++){
    G.tick(s,rng,.25);recover+=.25;remaining-=.25;
   }
   if(s.pendingLoot||s.echo.reserve)break; // Player would have a legitimate treasure decision.
  }
 }
 const winnings={gold:s.gold-before.gold,xp:s.rewardMeta.values.xp-before.xp,jp:s.jp-before.jp,crystals:s.crystals-before.crystals};
 const kept=items.filter(x=>x.type==='gear'&&x.status==='kept'),
 ring=kept.some(x=>G.gear[x.id]?.slot==='ring'&&G.gear[x.id].lv>=30&&!G.gear[x.id].fate);
 return {mode,win:mode==='dungeon'?s.clears[id]===1:battles[0].win,completed:battles.filter(x=>x.win).length,
  combat:battles.reduce((n,x)=>n+x.time,0),recover,spent:battles.reduce((n,x)=>n+x.time,0)+recover,
  potions:battles.reduce((n,x)=>n+x.potions,0),stunned:battles.reduce((n,x)=>n+x.stunned,0),
  heavy:battles.reduce((n,x)=>n+x.heavy,0),ring,
  fate:kept.filter(x=>G.gear[x.id]?.fate).map(x=>x.id),target:kept.filter(x=>x.roots?.dungeon===id).map(x=>[x.id,G.gear[x.id].lv,x.roots.slot]),
  remainingHp:battles.at(-1)?.remainingHp,minHp:Math.min(...battles.map(x=>x.minHp)),timeout:battles.at(-1)?.timeout,battles,...winnings};
}
const med=xs=>{if(!xs.length)return null;xs=[...xs].sort((a,b)=>a-b);return (xs[Math.floor((xs.length-1)/2)]+xs[Math.ceil((xs.length-1)/2)])/2};
function timeToLoot(rows){return rows.filter(r=>r.ring).length}
function matrix(e){
 const {G}=e;
 const rows=[];
 for(const q of quality)for(const path of paths)for(const care of [false,true])for(const seed of seeds){
  const dr=rnd(seed);e.setRand(dr);
  const d=outcome(G,build(G,q,path,seed),'dungeon',dr,care,240);
  const hr=rnd(seed);e.setRand(hr);
  const h=outcome(G,build(G,q,path,seed),'hunt',hr,care,Math.max(d.spent,20));
  rows.push({q,path,care,seed,d,h});
 }
 return rows;
}
function groups(rows){
 return quality.flatMap(q=>[false,true].map(care=>{
  const xs=rows.filter(x=>x.q===q&&x.care===care),
    wins=xs.filter(x=>x.d.win), allD=xs.map(x=>x.d),allH=xs.map(x=>x.h);
  const row=r=>({spent:med(r.map(x=>x.spent)),combat:med(r.map(x=>x.combat)),pots:med(r.map(x=>x.potions)),xp:med(r.map(x=>x.xp)),gold:med(r.map(x=>x.gold)),jp:med(r.map(x=>x.jp)),crystals:med(r.map(x=>x.crystals)),ring:timeToLoot(r),fate:r.flatMap(x=>x.fate).length});
  return {q,care,n:xs.length,clears:wins.length,huntFirst:allH.filter(x=>x.win).length,
   dungClear:row(wins.map(x=>x.d)),huntSameBudgetAsClears:row(wins.map(x=>x.h)),allDungeonAttempts:row(allD),allHuntSameBudget:row(allH),
   byPath:Object.fromEntries(paths.map(p=>[p,{wins:wins.filter(x=>x.path===p).length,
   failuresByRoom:[0,1,2].map(n=>xs.filter(x=>x.path===p&&x.d.completed===n).length),
   medianFailedLastEnemyHpPct:med(xs.filter(x=>x.path===p&&!x.d.win).map(x=>100*x.d.battles.at(-1).remainingHp/x.d.battles.at(-1).initialHp))}]))};
 }));
}
// Opt-in check: no rare pet is needed. The 39th-level wolf has 38
// naturally earned pet job points; these upgrades cost 37 JP and 2520 gold.
if(process.env.QA_FROST_WOLF==='1'){
 const e=load(process.argv[2]),{G}=e;
 for(const plus of [0,2]){
  const rows=seeds.map(seed=>{
   const r=rnd(seed);e.setRand(r);
   const p=build(G,'prepared','summoner',seed),pet=p.activePet,before=p.gold;
   Object.assign(p.pets[pet],{jp:38,plus});
   for(const [k,n] of [['power',6],['skill',5],['unity',1]])
    for(let i=0;i<n;i++)assert(G.trainPet(p,pet,k),k);
   for(const [k,n] of [['weapon',5],['armor',3]])
    for(let i=0;i<n;i++)assert(G.improvePetGear(p,pet,k),k);
   assert.equal(p.pets[pet].jp,1);assert.equal(before-p.gold,2520);
   p.hp=G.maxHp(p);p.mp=G.maxMp(p);
   assert(G.load(JSON.stringify(p)));
   return outcome(G,p,'dungeon',r,true,240);
  }),wins=rows.filter(x=>x.win);
  if(plus===2)assert.equal(wins.length,seeds.length);
  console.log(JSON.stringify({sha:e.sha,pet:'wolf',level:39,plus,wins:wins.length,n:seeds.length,
   seconds:med(wins.map(x=>x.spent)),potions:med(wins.map(x=>x.potions)),trainingJP:37,gearGold:2520}));
 }
 process.exit(0);
}
const old=load(process.argv[2]),other=process.argv[3]&&load(process.argv[3]);
assert.equal(old.sha,'9a98b41d4bcb7464fa98121c8f63ba99b915349f3e9f10a67936dceb837df024');
const candidates=old.G.fateCandidates(old.G.FateCatalog,'dungeon',40,'hero').map(x=>x.id), criteria={};
assert.equal(candidates.length,4);
for(let n=0;n<20000&&Object.keys(criteria).length<5;n++){
 const s=old.G.fresh('Frost Fate '+n,'dawn');s.lv=40;
 const f=old.G.fateSelect(s,'dungeon',40,id,3,40,1);
 criteria[f?.id||'none']??=s.name;
}
assert.equal(Object.keys(criteria).length,5);
function proof(e){
 const G=e.G;
 return Object.entries(criteria).map(([expected,name])=>{
  const rr=rnd(71221);e.setRand(rr);
  const s=build(G,'prepared','warrior',71221,name);
  if(G.Roots.supports(id))assert(G.Roots.select(s,'slot','ring',id));
  assert(G.enterDungeon(s,id));
  for(let i=0;i<3;i++){
   assert(G.nextRoom(s));Object.assign(s.fight,{hp:1,heroNext:.25,enemyNext:250,bossNext:250,petCd:250,petNext:250});
   const kills=s.kills;G.tick(s,()=>.27,.25);assert.equal(s.kills,kills+1);assert(!s.fight);
  }
  assert.equal(s.clears[id],1);
  const items=G.rewardReport(s).last.items,
    f=items.filter(x=>x.type==='gear'&&G.gear[x.id]?.fate),
    exact=items.filter(x=>x.type==='gear'&&x.roots?.dungeon===id);
  assert.deepEqual(Array.from(f,x=>x.id),expected==='none'?[]:[expected]);
  if(G.Roots.supports(id)){
   assert.equal(exact.length,1);assert(G.gear[exact[0].id].slot==='ring');
   assert([30,35,40].includes(G.gear[exact[0].id].lv));
  }
  return {expected,name,ordinary:items.filter(x=>x.type==='gear'&&!G.gear[x.id]?.fate).map(x=>x.id),fate:Array.from(f,x=>x.id),tag:exact[0]?.roots??null,
   xp:s.rewardMeta.values.xp,gold:s.gold,jp:s.jp,crystals:s.crystals};
 });
}
let legacy=null;
if(other){
 const make=new Function(fs.readFileSync(require('node:path').join(__dirname,'../src/save/journal.mjs'),'utf8').replace('export function createJournal','function createJournal')+'\nreturn createJournal;')();
 const s=build(old.G,'entry','warrior',3);
 old.setRand(rnd(12));
 assert(old.G.enterDungeon(s,id)&&old.G.nextRoom(s));
 old.G.tick(s,()=>.27,.25);
 const raw=JSON.stringify(s), r=(e,txt)=>make(e.G,'test',()=>null).read(txt);
 const a=r(old,raw),b=r(other,raw);
 assert(a&&b&&b.run?.id===id&&!b.run[id]&&b.fight.id==='frostDungeonGuard');
 const visible=x=>JSON.stringify([x.name,x.lv,x.hp,x.mp,x.gold,x.jp,x.owned,x.items,x.pets,x.keys,x.run,x.fight]);
 assert.equal(visible(a),visible(b),'legacy equipped profile and in-flight Frost combat');
 assert(!other.G.Roots.modifier(b),'existing legacy run not retrofitted');
 const fin=(g,x)=>{
   for(let i=0;i<3;i++){
     if(!x.fight)assert(g.nextRoom(x));
     Object.assign(x.fight,{hp:1,heroNext:.25,enemyNext:250,bossNext:250,petCd:250,petNext:250});g.tick(x,()=>.27,.25);assert(!x.fight);
   }
   assert.equal(x.clears[id],1);
   return JSON.stringify(g.rewardReport(x).last.items);
 };
 assert.equal(fin(old.G,a),fin(other.G,b),'legacy final reward parity');
 legacy={resumed:true,modeUnaffected:true,finalLootIdentical:true};
}
if(process.env.QA_FROST_PETS==='1'){
 for(const e of [old,other].filter(Boolean)){
  const {G}=e;
  for(const pet of ['wolf','fairy','iceowl']){
   const rows=seeds.map(seed=>{const r=rnd(seed);e.setRand(r);return outcome(G,build(G,'prepared','summoner',seed,undefined,pet),'dungeon',r,true,240)});
   const wins=rows.filter(x=>x.win);
   console.log(JSON.stringify({sha:e.sha,pet,wins:wins.length,n:rows.length,seconds:med(wins.map(x=>x.spent)),potions:med(wins.map(x=>x.potions)),
    bossRemainingOnFailPct:med(rows.filter(x=>!x.win).map(x=>100*x.battles.at(-1).remainingHp/(x.battles.at(-1).initialHp||G.enemies.find(a=>a.id===enemyId).hp)))}));
  }
 }
}else{
const O=matrix(old),C=other&&matrix(other);
console.log(JSON.stringify({base:BASE,oldSha:old.sha,newSha:other?.sha,
builds:'Lv37 Rune +3 JLv22 rank3 skills Wolf Lv30 and 6 pots vs Lv40 Frost +6 grade2 JLv32 rank5 Wolf Lv39/+3 and 8 pots; paths warrior/mage/summoner at legal stages, no maximum gear',
policy:'Quarter-second engine ticks, no stat fudging for comparisons; only FATE witnesses use 1HP to enter real reward code. Hunt identical gear and policy with time budget of paired dungeon attempt, minimum 20s; includes simulated Hp/MP recovery, no UI/menu/network timing',
old:groups(O),candidate:C&&groups(C),legacy,witnesses:{old:proof(old),candidate:other&&proof(other)}},null,2));
}
