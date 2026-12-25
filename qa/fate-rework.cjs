'use strict';
// Run from repository root after assembling the game:
//   node qa/fate-rework.cjs [candidate.html]
// Base and branch live in separate VM contexts. No real saves are used.
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const {GAME,T,loadEngine,get,hash}=require('./merge-pwa-fixture.cjs');
const base='62d02df015bf50cba630d001ff91b0fad452e9ab';
const journals=new Map();
function entry(html){
 const G=loadEngine(html);
 const src=html.toString().match(/function createJournal\(game,key,storage\)\{[\s\S]*?return \{read,write,candidate,recover,backup,get backupOk\(\)\{return backupOk\}\};\n\}/)?.[0];
 assert(src,'embedded save journal missing');
 journals.set(G,vm.runInNewContext(src+';createJournal')(
  G,'qa-fate-rework',()=>{throw Error('journal read must not touch disk');}
 ));
 return G;
}
const A=entry(get(base));
const html=fs.readFileSync(process.argv[2]||GAME);
const B=entry(html);
const plain=v=>JSON.parse(JSON.stringify(v));
const rng=()=>.37;
const restore=(G,s,label)=>{
 const loaded=journals.get(G).read(JSON.stringify(s));
 assert(loaded,label+' rejected save');
 return loaded;
};
function prep(G){
 let s=G.fresh('Fate rework QA','shadow');
 Object.assign(s,{lv:150,jlv:50,path:'mage',spec:'pyro'});
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 assert(G.equip(s,G.grantGear(s,'celestial_staff')));
 s=restore(G,s,'seed');
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 return s;
}
function wear(G,s,model){
 const g=G.gear[model];
 const id=G.grantGear(s,model,()=>.9,true,{lv:g.lv,boss:true,kind:'boss'});
 assert(id&&G.equip(s,id),model+' grant/equip');
 return id;
}
function putPet(G,s,model){
 const id=G.grantPet(s,'wolf');
 assert(id&&G.assignPet(s,id,'active'));
 Object.assign(s.pets[id],{lv:120,stage:3});
 if(model){
  s.companions??=G.Companions.blank();
  s.companions.bag[model]=1;
  assert(G.Companions.change(s,id,G.Companions.models[model].slot,model));
 }
 return id;
}
function open(G,s,mode){
 if(mode==='field')assert(G.start(s,'eternalknight'));
 if(mode==='boss')assert(G.start(s,'eternalking'));
 if(mode==='rift'){
  s.rifts.legendActs=['forest','ice','fire'];
  const x=G.Rifts.claimLegend(s,'glass');
  assert(x);x.seed=91073;
  assert(G.Rifts.enter(s,x.id,7)&&G.Rifts.begin(s));
  assert.equal(G.Rifts.scenarioStatus(s).key??s.run.stone.legend,'glass');
 }
 if(mode==='dungeon'){
  const id='mistDungeon';s.clears[id]=1;
  assert(G.Roots.select(s,'tier',2,id)&&G.Roots.select(s,'slot','armor',id));
  assert(G.enterDungeon(s,id)&&G.nextRoom(s));
  assert.equal(G.Roots.contract(s.run).tier,2);
 }
 assert(s.fight,mode+' no fight');
}
const quiet=s=>Object.assign(s.fight,{heroNext:250,enemyNext:250,petCd:250,petNext:250,bossNext:250});
const identity=x=>[x.id,x.owner,x.slot,x.name,x.level,x.rarity,x.source,x.form??null];
assert.equal(B.FateCatalog.length,A.FateCatalog.length);
assert.deepEqual(plain(B.FateCatalog.map(identity)),plain(A.FateCatalog.map(identity)),'model IDs, names, sources, slots, level, rarity and form');
assert.deepEqual(plain(B.FateChances),plain(A.FateChances),'unchanged authored drop rates');
for(const old of A.FateCatalog.filter(x=>x.owner==='hero')){
 const {fate:_a,...before}=plain(A.gear[old.id]),{fate:_b,...after}=plain(B.gear[old.id]);
 assert.deepEqual(after,before,old.id+' base stats');
}
// V0.36.23 added a fractional gold remainder. These old fixtures contain no
// auto-hunt earnings. Require exactly zero on migration and every quiet tick.
const migrated=old=>({farmGoldCarry:0,...plain(old)});
const snapshots=[];
for(const mode of ['field','boss','rift','dungeon']){
 const old=prep(A);open(A,old,mode);
 quiet(old);
 A.tick(old,rng,.75);
 let a=restore(A,old,mode+' baseline'),b=restore(B,old,mode+' baseline to candidate');
 assert.deepEqual(migrated(a),plain(b),mode+' unequipped migration state');
 let ac=0,bc=0;const ar=()=>{ac++;return .37;},br=()=>{bc++;return .37;};
 for(let i=0;i<8;i++){
  if(i===3){a.fight.heroNext=.25;b.fight.heroNext=.25;}
  A.tick(a,ar,.25);B.tick(b,br,.25);
  assert.deepEqual(migrated(a),plain(b),mode+' unequipped per-tick state at '+i);
 }
 assert.equal(ac,bc,mode+' unequipped RNG calls');
 snapshots.push({mode,unequippedRng:ac});
}
// Retain item metadata and modeled worn pieces while loading pre-rework
// active runs containing the existing legacy FateCombat journal fields.
for(const mode of ['rift','dungeon']){
 const old=prep(A),meta=wear(A,old,'fate_hero_ring_08');
 const pet=putPet(A,old,'fate_pet_amulet_12');
 old.items[meta].favorite=true;
 open(A,old,mode);quiet(old);
 old.fight.heroNext=.25;A.tick(old,rng,.25);
 assert(old.fight.fate,mode+' missing baseline Fate journal');
 const a=restore(A,old,mode+' geared legacy baseline'),b=restore(B,old,mode+' geared legacy candidate');
 for(const k of ['run','rifts','owned','items','weapon','extraGear','pets','activePet','companions','keys','gold','hp','mp','rewardMeta','clears']){
  assert.deepEqual(plain(b[k]),plain(a[k]),mode+' retained '+k);
 }
 assert.equal(b.fight.id,a.fight.id);assert.equal(b.fight.hp,a.fight.hp);assert.equal(b.fight.elapsed,a.fight.elapsed);
 assert.equal(b.companions.worn[pet].amulet,'fate_pet_amulet_12');
 const room=b.run.room,baselineWins=b.rewardMeta.wins;
 // Complete the resumed room through the real engine; a low HP fixture isolates
 // journal compatibility from balance. It must not duplicate a reward.
 b.fight.hp=1;b.fight.heroNext=.25;B.tick(b,rng,.25);
 assert(!b.fight||b.run.room!==room,mode+' resumed room cannot progress');
 const next=restore(B,b,mode+' completed room reload');
 assert.equal(next.rewardMeta.wins,b.rewardMeta.wins);
 assert(b.rewardMeta.wins<=baselineWins+1,mode+' duplicated room reward');
 snapshots.push({mode,legacyEquipped:true,roomResumed:true});
}
// Simulated duels preserve the existing Fate modifiers and frame sequences.
// New procs are PvE only; old profiles must also still accept replay state.
for(const equipped of [false,true]){
 const old=prep(A);
 if(equipped){wear(A,old,'fate_hero_ring_08');wear(A,old,'fate_hero_armor_05');}
 assert(A.checkpoint(old,T));
 const next=restore(B,old,'arena profile');
 const id=A.WorldArena.offers(old).choices[0].id;
 const u=A.WorldArena.play(old,id,'balanced',T,1),v=B.WorldArena.play(next,id,'balanced',T,1);
 assert(u&&v,'arena replay generation');
 assert.deepEqual(plain(u),plain(v),(equipped?'geared':'ungeared')+' arena replay changed');
 old.worldArena=u.arena;old.worldChat=u.chat;
 const resumed=restore(B,old,'legacy arena replay saved');
 assert.deepEqual(plain(resumed.worldArena),plain(restore(A,old,'baseline arena replay').worldArena));
 assert(v.replay.frames.every(row=>row.slice(5).every(n=>Number.isFinite(n)&&n>=0&&n<=100)));
 snapshots.push({mode:'arena',equipped,legacyReplay:true});
}
console.log(JSON.stringify({base,gameSHA256:hash(html),models:B.FateCatalog.length,snapshots}));
if(process.env.FATE_COMPAT_ONLY==='1')process.exit(0);
const crit=()=>0;
const combat=(model,{path='mage',spec='pyro',pet=null}={})=>{
 const s=prep(B);
 Object.assign(s,{path,spec,petMode:'manual'});
 if(model)wear(B,s,model);
 if(pet)putPet(B,s,pet);
 s.hp=B.maxHp(s);s.mp=B.maxMp(s);
 open(B,s,'boss');quiet(s);
 return s;
};
const hit=(s,roll=crit)=>{
 s.fight.heroNext=.25;
 B.tick(s,roll,.25);
 assert(s.fight,'boss unexpectedly killed by functional fixture');
 s.fight.heroNext=250;
};
const events=(s,effect)=>B.vfxDrain(s).filter(e=>e.skillId==='fate:'+effect&&e.target==='enemy');
const quietStart=s=>{B.vfxObserve(s);return s;};
assert.equal(new Set(B.FateCatalog.map(x=>x.effect)).size,42,'catalog effect-key compatibility');
for(const key of new Set(B.FateCatalog.map(x=>x.effect)))assert(B.FateCombat.effects[key],key+' missing new rule');
{
 const s=quietStart(combat('fate_hero_weapon_02'));
 hit(s);const p=s.fight.fateProc;
 assert(p?.dots.fire,'critical basic with the fire staff applies fire without a pre-existing burn');
 const before=plain(p.dots.fire),cd=p.cd.burnDamage;
 hit(s);
 assert.equal(p.cd.burnDamage,cd,'cooldown did not refresh on another immediate critical');
 assert.deepEqual(plain(p.dots.fire),before,'fire did not stack on immediate repeated critical');
 let restored=restore(B,s,'new fire proc mid-fight');
 assert.deepEqual(plain(restored.fight.fateProc),plain(s.fight.fateProc));
 const enemyHP=s.fight.hp;B.tick(s,crit,3);B.tick(restored,crit,3);
 assert.equal(restored.fight.hp,s.fight.hp,'periodic continuation changed after reload');
 const pulse=events(s,'burnDamage');
 assert.equal(pulse.length,3,'exactly three fire pulses; no proc recursion');
 assert(pulse.every(e=>e.amount>0&&!e.crit));
 assert.equal(enemyHP-s.fight.hp,pulse.reduce((sum,e)=>sum+e.amount,0),'no hidden bonus damage');
 assert.equal(s.fight.fateProc.dots.fire,undefined,'fire expires');
}
{
 const s=quietStart(combat('fate_hero_weapon_05',{path:'warrior',spec:'assassin'}));
 hit(s);
 assert(s.fight.fateProc?.dots.poison,'physical critical poisons');
 B.tick(s,crit,4);
 assert.equal(events(s,'bleedDamage').length,4,'poison ticks once each second and cannot open another proc');
 assert.equal(s.fight.fateProc.dots.poison,undefined,'poison expires');
}
{
 const s=quietStart(combat('fate_hero_ring_08'));
 s.skill.bolt=1;
 assert(B.cast(s,'bolt',crit));
 while(s.fight.casting)B.tick(s,crit,.25);
 assert.equal(events(s,'seriesEcho').length,0,'a paid skill is not a basic attack');
 for(let i=1;i<=3;i++){
  hit(s);
  assert.equal(events(s,'seriesEcho').length,i===3?1:0,'free spark only on third basic');
 }
 for(let i=0;i<3;i++){hit(s);assert.equal(events(s,'seriesEcho').length,0,'series cooldown caps repeated triggers');}
}
{
 const control=quietStart(combat(null,{pet:'fate_pet_amulet_08'}));
 control.fight.petNext=.25;B.tick(control,crit,.25);
 assert(!control.fight.fateProc?.dots.fire,'pet amulet does not ignite an unburning target');
 const s=quietStart(combat(null,{pet:'fate_pet_amulet_08'}));
 B.Legend.burn(s,.4,3);
 s.fight.petNext=.25;B.tick(s,crit,.25);
 assert(s.fight.fateProc.cd.petBurnDamage>0,'pet can exploit active class fire');
 assert(s.fight.fateProc.dots.fire,'fire stays active');
}
// A chance-based free spark does not consume mana, recurring hit RNG or paid
// skill cooldowns. Both outcomes are witnessed via actual engine attacks.
{
 let procs=0,misses=0;
 for(let i=0;i<32;i++){
  const s=quietStart(combat('fate_hero_weapon_04'));s.name='Fate chance sample '+i;s.mp=0;
  const z=restore(B,s,'chance path control'),f=s.fight;
  z.items[z.weapon].broken=true;
  const m=s.mp,cd=JSON.stringify(f.cd);
  let routes=0;hit(s,()=>{routes++;return 0;});
  let legacy=0;hit(z,()=>{legacy++;return 0;});
  assert.equal(routes,legacy,'chance uses own RNG, not the existing hit stream');
  assert(s.mp>=m,'free spark cannot spend mana');assert.equal(JSON.stringify(f.cd),cd,'free spark cannot start a real cooldown');
  assert.equal(f.fateProc.roll,1,'one deterministic proc roll per qualifying basic');
  const n=events(s,'lowMpDamage').length;
  assert(n===0||n===1);procs+=n;misses+=1-n;
 }
 assert(procs>0&&misses>0,'both chance paths witnessed');
}
// A periodic kill uses the normal win pipeline and remains a single victory on reload.
{
 const s=combat('fate_hero_weapon_02');hit(s);
 s.fight.hp=1;const wins=s.rewardMeta.wins;
 B.tick(s,crit,1);
 assert(!s.fight&&s.rewardMeta.wins===wins+1,'Fate periodic damage did not reach actual win pipeline');
 assert.equal(restore(B,s,'after proc kill').rewardMeta.wins,wins+1);
}
console.log('PASS: critical fire and poison, no recursive procs, echo attacks and cooldown, pet synergy, journal continuation and proc victory');
