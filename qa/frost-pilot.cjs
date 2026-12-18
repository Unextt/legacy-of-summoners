'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const BASE='07736816dd9180a2e594fdac24b1c68465c4e697', ID='frostDungeon';
const G=loadEngine(fs.readFileSync(GAME)),R=G.Roots;
const old=loadEngine(execFileSync('git',['show',BASE+':'+GAME],{maxBuffer:10*1024*1024}));
const clone=x=>JSON.parse(JSON.stringify(x));
const rnd=()=>.79;
const load=s=>{const x=G.load(JSON.stringify(s));assert(x,'load compatible snapshot');return x;};
const reported=(s)=>G.rewardReport(s)?.last?.items||[];
const targeted=(s)=>s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.type==='gear'&&x.roots);
const named=(s)=>s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.type==='gear'&&G.gear[x.id]?.fate);
const prep=engine=>{const s=engine.fresh('Frost QA','shadow');Object.assign(s,
 {lv:40,bosses:['guard','warden','dragon','mistking','ironking'],gold:15000,jp:3000,potions:10});
 for(const key of ['frost_blade','frost_armor','frost_head','frost_feet','frost_ring','frost_belt']){
  const id=engine.grantGear(s,key);assert(id&&engine.equip(s,id));s.items[id].plus=3;
 }
 for(const k of ['drain','curse','ward','stun'])if(engine.skillCanTrain(s,k))assert(engine.learn(s,k));
 const pet=engine.grantPet(s,'wolf'); assert(pet&&engine.assignPet(s,pet,'active'));s.petMode='manual';
 s.hp=engine.maxHp(s);s.mp=engine.maxMp(s);
 return s;
};
const clear=engine=>s=>{
 const f=s.fight;
 Object.assign(f,{hp:1,heroNext:.25,enemyNext:250,petCd:250,petNext:250,bossNext:250});
 const kills=s.kills;engine.tick(s,rnd,.25);assert.equal(s.kills,kills+1);assert(!s.fight);
};
function open(s,slot='weapon'){
 assert(R.select(s,'slot',slot,ID)&&G.enterDungeon(s,ID));
 assert.deepEqual(clone(s.run[ID]),{tier:1,slot});assert(!R.select(s,'slot','armor',ID));assert(G.nextRoom(s));
}
const boss=G.enemies.find(e=>e.id===G.dungeons[ID].rooms.at(-1)),normal=G.enemies.find(e=>e.id===G.dungeons[ID].rooms[0]);
assert.deepEqual(clone(G.dungeons[ID]),clone(old.dungeons[ID]));
for(const e of [boss,normal])assert.deepEqual(clone(e),clone(old.enemies.find(a=>a.id===e.id)));
const gate=prep(G);gate.lv=36;assert(!G.dungeonOpen(gate,ID));gate.lv=37;
gate.bosses=gate.bosses.filter(k=>k!=='ironking');assert(!G.dungeonOpen(gate,ID));
gate.bosses.push('ironking');assert(G.dungeonOpen(gate,ID));
for(const slot of R.slots){
 const pool=R.models(1,slot,ID);
 assert.deepEqual(clone(R.levels(1,slot,ID)),[30,35,40]);assert.deepEqual(clone(R.levels(2,slot,ID)),[40]);
 assert(pool.every(k=>G.gear[k].slot===slot&&!G.gear[k].dropOnly&&!G.gear[k].fate));
}
assert.deepEqual(clone(G.FateChances),clone(old.FateChances));assert.equal(G.FateChances.dungeon,.03);
const legacy=prep(old);assert(old.enterDungeon(legacy,ID)&&old.nextRoom(legacy));
const before=clone(legacy);
assert.deepEqual(clone(load(before)),clone(old.load(JSON.stringify(before))),'engine legacy no-contract restore');
const fresh=prep(G);open(fresh,'ring');
assert.equal(R.modifier(fresh),'rage');assert.equal(fresh.fight.maxHp,normal.hp);
const compare=[.55,.34].map(part=>{
 const x=load(fresh),hp=x.hp;
 Object.assign(x.fight,{hp:Math.floor(x.fight.maxHp*part),heroNext:250,enemyNext:.25,petNext:250,petCd:250});
 G.tick(x,()=>.5,.25);return hp-x.hp;
});
assert(compare[1]>compare[0],JSON.stringify(compare));
clear(G)(fresh);assert(!targeted(fresh).length);assert(G.nextRoom(fresh));assert.equal(R.modifier(fresh),'heavy');
assert.equal(fresh.fight.dungeonHeavy,'ready');
Object.assign(fresh.fight,{hp:Math.floor(fresh.fight.maxHp*.55),heroNext:250,enemyNext:250,petNext:250,petCd:250});
G.tick(fresh,rnd,.25);assert.equal(fresh.fight.telegraph,2.5);
G.tick(fresh,rnd,.5);assert.equal(fresh.fight.telegraph,2);
const during=load(fresh);assert.equal(during.fight.telegraph,2);assert.equal(during.fight.dungeonHeavy,'spent');
for(const [field,value] of [['dungeonHeavy','ready'],['dungeonHeavy','unknown'],['telegraph',3]]){
 const bad=clone(during);bad.fight[field]=value;assert.equal(G.load(JSON.stringify(bad)),null);
}
const exposed=load(during),guarded=load(during),blocked=load(during);
const hp0=exposed.hp;G.tick(exposed,rnd,2.25);const impact=hp0-exposed.hp;
assert(impact>0&&!exposed.fight.telegraph);
assert(G.cast(guarded,'ward',rnd));
const hp1=guarded.hp;G.tick(guarded,rnd,2.25);
assert(hp1-guarded.hp<impact,'real ward guards the heavy attack');
assert(G.cast(blocked,'stun',rnd));G.tick(blocked,rnd,1);
assert(!blocked.fight.telegraph&&blocked.fight.dungeonHeavy==='spent');
G.tick(blocked,rnd,5);assert(!blocked.fight.telegraph,'interrupt or reload cannot re-arm');
const canceled=load(blocked);assert(G.retreat(canceled));assert(!targeted(canceled).length);
assert.equal(R.plan(load(canceled),ID).slot,'ring');assert.equal(R.plan(canceled).slot,'weapon');

function pickKill(s,engine,want){
 for(let i=100;i<10000;i++){const f=engine.fateSelect(s,'dungeon',boss.lv,ID,i+3,s.lv);if(!!f===want){s.kills=i;return f;}}
 throw Error('test seed search');
}
const noRare=prep(G);pickKill(noRare,G,false);open(noRare,'belt');
for(let i=0;i<3;i++){
 if(i)assert(G.nextRoom(noRare));
 if(i===2){assert.equal(noRare.fight.id,boss.id);assert.equal(noRare.fight.maxHp,boss.hp);assert(!R.modifier(noRare));}
 if(i<2)assert(!targeted(noRare).length);
 clear(G)(noRare);
}
assert.equal(targeted(noRare).length,1);assert.equal(named(noRare).length,0);
assert.deepEqual(clone(targeted(noRare)[0].roots),{tier:1,slot:'belt',dungeon:ID});assert.equal(noRare.clears[ID],1);
assert(R.models(1,'belt',ID).includes(targeted(noRare)[0].id));
const deep=prep(G),previous=prep(old);
const lucky=pickKill(deep,G,true);
previous.kills=deep.kills;
assert.notEqual(lucky.slot,'belt','select a different slot from the FATE item');
open(deep,'belt');assert(old.enterDungeon(previous,ID)&&old.nextRoom(previous));
for(let i=0;i<3;i++){
 if(i){assert(G.nextRoom(deep));assert(old.nextRoom(previous));}
 if(i===2){const a=clone(deep.fight),b=clone(previous.fight);assert.equal(a.maxHp,b.hp);delete a.maxHp;assert.deepEqual(a,b,'exact initial boss frame except explicit max HP');}
 clear(G)(deep);clear(old)(previous);
}
assert.equal(targeted(deep).length,1);assert.equal(named(deep).length,1);
assert.equal(old.rewardReport(previous).last.items.find(x=>x.type==='gear').id,lucky.id);
assert.equal(named(deep)[0].id,lucky.id);
assert.deepEqual(clone(G.rewardReport(deep).last.values),clone(old.rewardReport(previous).last.values),'untouched XP, currency and other materials');
assert.equal(deep.clears[ID],1);
assert.equal(load(deep).clears[ID],1);assert(!R.claim(deep));

let full=prep(G);while(full.owned.length<G.ITEM_LIMIT)assert(G.grantGear(full,'robe'));
const fullFate=pickKill(full,G,true);
open(full,'ring');
for(let i=0;i<3;i++){if(i)assert(G.nextRoom(full));clear(G)(full);}
assert.equal(full.clears[ID],1);
assert.equal(full.pendingLoot.model,fullFate.id);
assert(full.rootsPrize?.dungeon===ID&&full.rootsPrize.slot==='ring');
const normalReserve=clone(full.rootsPrize),uniqueReserve=clone(full.pendingLoot);
assert(!R.claim(full)&&!G.claimPendingLoot(full));
assert(!G.enterDungeon(full,'roots')&&!G.enterDungeon(full,ID));
full=load(full);
assert.deepEqual(clone(full.rootsPrize),normalReserve);assert.deepEqual(clone(full.pendingLoot),uniqueReserve);
const sell=()=>assert(G.sellGear(full,full.owned.find(k=>G.gearModel(k)==='robe')));
sell();const selected=R.claim(full);assert.equal(G.gearModel(selected),normalReserve.model);
assert(!R.claim(full)&&!full.rootsPrize);assert.equal(targeted(load(full))[0].status,'kept');
assert.deepEqual(clone(full.pendingLoot),uniqueReserve);
sell();const unique=G.claimPendingLoot(full);assert.equal(G.gearModel(unique),uniqueReserve.model);
assert(!G.claimPendingLoot(full)&&!full.pendingLoot);assert.equal(full.clears[ID],1);
assert.equal(load(full).clears[ID],1);

// The exact compiled engine runs inside both the old and new storage journal.
import('../src/save/journal.mjs').then(({createJournal})=>{
 const bytes=JSON.stringify(before),a=createJournal(old,'test',()=>null).read(bytes),b=createJournal(G,'test',()=>null).read(bytes);
 assert(a&&b&&b.fight?.id===normal.id&&!R.active(b));
 assert.deepEqual(clone(a),clone(b),'old active Frost run preserved without auto-enrolling');
 for(const profile of [during,blocked,full])assert(createJournal(G,'test',()=>null).read(JSON.stringify(profile)));
 console.log(JSON.stringify({pass:true,base:BASE,rageDamage:compare,heavyDamage:impact,wardDamage:hp1-guarded.hp,weaponLevels:[30,35,40],
  checks:['old active run','timings persist','interrupt no repeat','retreat no reward','fixed boss','ordinary targeted on full clear','same FATE model','full bag with two reserves','both claimed once']}));
}).catch(e=>{console.error(e);process.exitCode=1;});
