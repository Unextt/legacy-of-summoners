'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const BASE='9479006a6e51fdc5bf68637616642ab04cd9527c';
const G=loadEngine(fs.readFileSync(GAME)),R=G.Roots;
const old=loadEngine(execFileSync('git',['show',BASE+':'+GAME],{maxBuffer:10*1024*1024}));
const clone=x=>JSON.parse(JSON.stringify(x));
const rnd=()=>.79;
const load=s=>{const x=G.load(JSON.stringify(s));assert(x,'load compatible snapshot');return x;};
const target=s=>s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.type==='gear'&&x.roots);
function hero(g=G,lv=10,race='shadow',ready=true){
 const s=g.fresh('Crypt QA',race);Object.assign(s,{lv,bosses:['guard'],gold:15000,jp:3000,potions:ready?8:3});
 for(const id of ready?['blade2','robe2','helm2','boots2','ring2','belt2']:['blade','robe','belt']){
  if(g.gear[id].lv>lv)continue;
  const item=g.grantGear(s,id);assert(g.equip(s,item));
  if(ready)s.items[item].plus=2;
 }
 for(const k of ['drain','curse','ward','stun'])if(g.skillCanTrain(s,k))assert(g.learn(s,k));
 const pet=g.grantPet(s,'wolf'); assert(pet&&g.assignPet(s,pet,'active'));
 s.pets[pet].lv=ready?Math.floor(lv*.8):3;
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);return s;
}
function start(s,slot='weapon'){
 assert(R.select(s,'slot',slot,'crypt'));assert(G.enterDungeon(s,'crypt'));
 assert.deepEqual(clone(s.run.crypt),{tier:1,slot});
 assert(!R.select(s,'slot','armor','crypt')&&!R.select(s,'slot','armor','roots')&&!R.select(s,'tier',2,'crypt'));
 assert(G.nextRoom(s));
}
function fakeFastKill(s,rng=rnd){
 // Use the ordinary hit and reward path after synthetic combat preparation.
 Object.assign(s.fight,{hp:1,heroNext:.25,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 const kills=s.kills;G.tick(s,rng,.25);assert.equal(s.kills,kills+1);assert(!s.fight);
}
const e=id=>G.enemies.find(x=>x.id===id);
const gate=hero(G,4,'shadow',false);
assert(!G.dungeonOpen(gate,'crypt'));gate.lv=5;gate.bosses=[];assert(!G.dungeonOpen(gate,'crypt'));
gate.bosses=['guard'];assert(G.dungeonOpen(gate,'crypt'));
assert(!Object.hasOwn(gate,'cryptPlan'));assert(!R.supports('hiddenCrypt'));
for(const id of ['roots','crypt','hiddenCrypt'])assert.deepEqual(clone(G.dungeons[id]),clone(old.dungeons[id]));
for(const id of ['cryptguard','cryptwraith','cryptlord'])assert.deepEqual(clone(e(id)),clone(old.enemies.find(a=>a.id===id)));
assert(!G.FateCatalog.some(x=>x.owner==='hero'&&x.source==='dungeon'&&x.level<=e('cryptlord').lv),'targeted reward must not silently displace a valid Fate roll');
for(const slot of R.slots){
 const models=R.models(1,slot,'crypt');
 assert.deepEqual(clone(R.levels(1,slot,'crypt')),[6,10]);
 assert.deepEqual(clone(R.levels(2,slot,'crypt')),[10]);
 assert(models.every(id=>G.gear[id].slot===slot&&!G.gear[id].fate&&!G.gear[id].dropOnly));
}
const legacy=hero(old,10);assert(old.enterDungeon(legacy,'crypt')&&old.nextRoom(legacy));
assert.deepEqual(clone(load(legacy)),clone(old.load(JSON.stringify(legacy))));
let live=gate;start(live,'ring');assert.equal(live.zone,1);assert.equal(live.run.entryLevel,undefined);
assert.equal(live.fight.maxHp,e('cryptguard').hp);assert.equal(R.modifier(live),'bark');assert.equal(live.fight.rootsLayers,3);
live=load(live);
for(const value of [0,4,5,10,'5',{}]){
 const bad=clone(live);bad.run.entryLevel=value;assert.equal(G.load(JSON.stringify(bad)),null);
}
fakeFastKill(live);assert(!target(live).length&&live.run.room===1&&!live.keys.crypt);
assert(G.nextRoom(live));assert.equal(R.modifier(live),'recover');
Object.assign(live.fight,{hp:Math.floor(live.fight.maxHp*.55),heroNext:250,enemyNext:250,petNext:250,petCd:250});
G.tick(live,rnd,.25);assert.equal(live.fight.dungeonRecovery.phase,'casting');
const deadline=live.fight.dungeonRecovery.end;
G.tick(live,rnd,1);
live=load(live);assert.equal(live.fight.dungeonRecovery.end,deadline);
for(const recovery of [{phase:'other'},{phase:'casting',end:250},{phase:'ready',end:3},null]){
 const bad=clone(live);bad.fight.dungeonRecovery=recovery;assert.equal(G.load(JSON.stringify(bad)),null);
}
const allowed=load(live),ignored=load(live),interrupted=load(live);
const h=allowed.fight.hp;G.tick(allowed,rnd,2.25);
assert.equal(allowed.fight.hp-h,Math.ceil(allowed.fight.maxHp*.2));
assert.equal(allowed.fight.dungeonRecovery.phase,'healed');
allowed.fight.hp=100;G.tick(allowed,rnd,5);assert.equal(allowed.fight.hp,100,'one heal only');
ignored.fight.heroNext=.25;
G.tick(ignored,rnd,.25);assert(ignored.fight.hp<h,'normal attack hits');
assert.equal(ignored.fight.dungeonRecovery.phase,'casting','normal attack does not stop recovery');
ignored.fight.petCd=0;assert(G.petCast(ignored,rnd));assert.equal(ignored.fight.dungeonRecovery.phase,'casting','pet does not stop recovery');
assert(G.cast(interrupted,'bolt',rnd));G.tick(interrupted,rnd,1);
assert.equal(interrupted.fight.dungeonRecovery.phase,'stopped');
assert(interrupted.fight.hp<h,'skill hits');
assert.equal(load(interrupted).fight.dungeonRecovery.phase,'stopped');
const dot=hero(G,10,'wild');start(dot,'head');fakeFastKill(dot);assert(G.nextRoom(dot));
Object.assign(dot.fight,{hp:240,heroNext:250,enemyNext:250,petNext:250,petCd:250});
G.tick(dot,rnd,.25);assert.equal(dot.fight.dungeonRecovery.phase,'casting');
const dotHp=dot.fight.hp,half=()=>.5;assert(G.cast(dot,'curse',half));G.tick(dot,half,2);
assert(dot.fight.hp<dotHp,'periodic effect lands');
assert.equal(dot.fight.dungeonRecovery.phase,'casting','periodic effect does not stop recovery');
const abandoned=load(interrupted);assert(G.retreat(abandoned));assert(!target(abandoned).length);
assert.equal(R.plan(load(abandoned),'crypt').slot,'ring');assert.equal(R.plan(abandoned).slot,'weapon');

fakeFastKill(interrupted);assert(!target(interrupted).length);assert(G.nextRoom(interrupted));
assert.equal(interrupted.fight.maxHp,e('cryptlord').hp);
assert(!R.modifier(interrupted)&&!interrupted.fight.dungeonRecovery);
fakeFastKill(interrupted);assert.equal(interrupted.clears.crypt,1);assert.equal(interrupted.keys.crypt,1);
assert(!interrupted.run&&!interrupted.fight);
let rewards=target(interrupted);
assert.equal(rewards.length,1);assert.deepEqual(clone(rewards[0].roots),{tier:1,slot:'ring',dungeon:'crypt'});
assert.equal(rewards[0].status,'kept');
assert(R.models(1,'ring','crypt').includes(rewards[0].id));
const reloaded=load(interrupted);assert.deepEqual(clone(target(reloaded)),clone(rewards));assert(!R.claim(reloaded));

let crowded=hero(G,10);while(crowded.owned.length<G.ITEM_LIMIT)assert(G.grantGear(crowded,'robe'));
start(crowded,'belt');
// Preserve unrelated reserved loot if it arises from a first-room lucky drop.
const partialRng=()=>.00055;
fakeFastKill(crowded,partialRng);assert(crowded.pendingLoot);
const ordinary=clone(crowded.pendingLoot);
assert(G.nextRoom(crowded));fakeFastKill(crowded);assert(G.nextRoom(crowded));fakeFastKill(crowded);
assert.deepEqual(clone(crowded.pendingLoot),ordinary);
assert(crowded.rootsPrize?.dungeon==='crypt');assert.equal(crowded.keys.crypt,1);
assert(!R.claim(crowded)&&!G.enterDungeon(crowded,'roots')&&!G.enterDungeon(crowded,'crypt'));
const reserved=clone(crowded.rootsPrize);crowded=load(crowded);assert.deepEqual(clone(crowded.rootsPrize),reserved);
for(const id of crowded.owned)if(G.canSellGear(crowded,id)){assert(G.sellGear(crowded,id));break;}
const id=R.claim(crowded);
assert(G.gearModel(id)===reserved.model&&!crowded.rootsPrize&&!R.claim(crowded));
crowded=load(crowded);assert.equal(target(crowded).length,1);assert.equal(target(crowded)[0].status,'kept');
assert.deepEqual(clone(crowded.items[id].lines),reserved.item.lines);
assert.deepEqual(clone(crowded.pendingLoot),ordinary);

console.log('PASS Crypt: level/Guard/old saves; active armor + skill vs periodic/basic/pet recovery; same boss/key; slot range, full bag, two reserves and 1 claim.');
