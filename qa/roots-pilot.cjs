'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {execFileSync}=require('node:child_process');
const {GAME,loadEngine}=require('./merge-pwa-fixture.cjs');
const BASE='4b42abc7d4bf9bb5485070fa36d9c763650408bf', G=loadEngine(fs.readFileSync(GAME));
const old=loadEngine(execFileSync('git',['show',BASE+':'+GAME],{maxBuffer:10*1024*1024})),R=G.Roots;
const clone=x=>JSON.parse(JSON.stringify(x));
const save=s=>{const x=G.load(JSON.stringify(s));assert(x,'load persisted run');return x;};
const flat=()=>.5;
function hero(lv=10,race='shadow'){
 const s=G.fresh('Roots QA',race);Object.assign(s,{lv,gold:10000,jp:10000,potions:20});
 for(const k of ['drain','curse','ward','stun'])if(G.skillCanTrain(s,k))assert(G.learn(s,k));
 for(const k of lv>=20?['silver_staff','silver_armor','silver_belt']:['blade','robe','belt'])assert(G.buy(s,k));
 const pet=G.grantPet(s,'wolf');assert(pet&&G.assignPet(s,pet,'active'));
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);return s;
}
function begin(s,slot='weapon',tier=1){
 assert(R.select(s,'slot',slot));assert(R.select(s,'tier',tier));
 assert(G.enterDungeon(s,'roots'));assert.deepEqual(clone(s.run.roots),{tier,slot});
 assert(!R.select(s,'slot','armor')&&!R.select(s,'tier',tier===1?2:1));
 assert(G.nextRoom(s));return s;
}
function fight(s,rng){
 const before=s.kills;
 let time=0;
 while(s.fight&&time<180){
  if(s.hp<G.maxHp(s)*.58)G.potion(s);
  if(s.fight.telegraph>0)G.cast(s,'stun',rng)||G.cast(s,'ward',rng)||G.cast(s,'curse',rng);
  if(!s.fight.casting)G.cast(s,'bolt',rng);
  G.tick(s,rng,.25);time+=.25;
 }
 assert.equal(s.kills,before+1,'fight must win through actual tick');
}
function targeted(s){return s.rewardMeta.history.flatMap(h=>h.items).filter(x=>x.type==='gear'&&x.roots);}
const legacy=old.fresh('Old roots');
assert(old.enterDungeon(legacy,'roots')&&old.nextRoom(legacy));
const prior=old.load(JSON.stringify(legacy)),updated=save(legacy);
assert.deepEqual(clone(updated),clone(prior),'legacy run format changes nothing');
assert.equal(G.dungeons.roots.entryLv,old.dungeons.roots.entryLv);
for(const id of ['rootling','rootking','cryptlord'])assert.deepEqual(clone(G.enemies.find(e=>e.id===id)),clone(old.enemies.find(e=>e.id===id)));

const notYet=hero(10);
assert(!R.select(notYet,'tier',2));notYet.clears.roots=1;assert(R.select(notYet,'tier',2));notYet.lv=9;assert(!R.allowed(notYet,2));assert.equal(R.plan(notYet).tier,1);
for(const tier of [1,2])for(const slot of R.slots){
 const pool=R.models(tier,slot);
 assert(pool.length>1);
 assert.deepEqual(clone(R.levels(tier,slot)),tier===1?[1]:[6,10]);
 for(const k of pool){const g=G.gear[k];assert.equal(g.slot,slot);assert(g.lv<=R.tiers[tier].max&&!g.dropOnly&&!g.fate);}
}

let s=begin(hero(7,'wild'),'head');
assert.equal(s.fight.rootsLayers,3);
s.fight.heroNext=s.fight.enemyNext=s.fight.petNext=s.fight.petCd=30;
assert(G.cast(s,'curse',flat));
const before=s.fight.hp;G.tick(s,flat,2);assert(s.fight.hp<before,'poison tick lands');
assert.equal(s.fight.rootsLayers,3,'periodic damage consumes no bark');
const unarmored=save(s);unarmored.fight.rootsLayers=0;
const pair=[s,unarmored].map(x=>{
 const before=x.fight.hp;
 assert(G.cast(x,'bolt',flat));G.tick(x,flat,.75);
 return before-x.fight.hp;
});
assert(pair[0]<pair[1],'first actual hit has reduced damage');
assert.equal(s.fight.rootsLayers,2);s=save(s);assert.equal(s.fight.rootsLayers,2);
assert.deepEqual(clone(s.run.roots),{tier:1,slot:'head'});
const tamper=clone(s);tamper.fight.rootsLayers=4;assert.equal(G.load(JSON.stringify(tamper)),null);
const beforeExit=targeted(s).length;
assert(G.retreat(s));assert.equal(targeted(s).length,beforeExit);assert(!s.rootsPrize);
assert.deepEqual(clone(R.plan(save(s))),{tier:1,slot:'head'});
assert(G.enterDungeon(s,'roots')&&G.nextRoom(s));assert.equal(s.fight.rootsLayers,3);

let r=begin(hero(35),'feet');
fight(r,flat);assert(!targeted(r).length);
r=save(r);assert.equal(r.run.room,1);assert(!r.fight);assert(G.nextRoom(r));assert.equal(R.modifier(r),'rage');
const common={...r.fight,heroNext:20,enemyNext:.25,petNext:20,petCd:20};
const received=[.5,.34].map(part=>{
 const x=save(r);x.fight={...clone(common),hp:Math.ceil(common.maxHp*part)};
 const hp=x.hp;assert.equal(R.enraged(x),part<.35);
 G.tick(x,flat,.25);return hp-x.hp;
});
// At level 35 a weak enemy hits the one-point floor; use the ordinary intended tier.
const stage=begin(hero(7),'feet');
fight(stage,flat);assert(G.nextRoom(stage));
const rage=[.5,.34].map(part=>{
 const x=save(stage);Object.assign(x.fight,{hp:Math.ceil(x.fight.maxHp*part),heroNext:20,enemyNext:.25,petNext:20,petCd:20});
 const hp=x.hp;G.tick(x,flat,.25);return hp-x.hp;
});
assert(rage[1]>rage[0],'rage increases a real incoming basic hit');
fight(r,flat);assert(!targeted(r).length);
assert(G.nextRoom(r));assert.equal(r.fight.id,'rootking');assert(!R.modifier(r));
fight(r,flat);assert.equal(r.clears.roots,1);
assert.deepEqual(clone(targeted(r).map(x=>[x.roots.tier,x.roots.slot,G.gear[x.id].lv,x.status])),[[1,'feet',1,'kept']]);
assert(r.owned.some(k=>G.gearModel(k)===targeted(r)[0].id));
r=save(r);assert.deepEqual(clone(R.plan(r)),{tier:1,slot:'feet'});
assert.equal(targeted(r).length,1);assert(!R.claim(r));

for(const [rng,commonReserve] of [[()=>.00055,true],[()=>.1234,false]]){
 let p=hero(35);p.clears.roots=1;
 while(p.owned.length<G.ITEM_LIMIT)assert(G.grantGear(p,'robe'));
 begin(p,'ring',2);
 fight(p,rng);assert.equal(!!p.pendingLoot,commonReserve);assert(!p.rootsPrize&&!targeted(p).length);
 const prior=p.pendingLoot?clone(p.pendingLoot):null;
 p=save(p);assert(G.nextRoom(p),'ordinary reserve must not trap a full-bag pilot');
 fight(p,rng);assert(!targeted(p).length);assert(G.nextRoom(p));
 fight(p,rng);assert.equal(p.clears.roots,2);
 assert.equal(p.rootsPrize.slot,'ring');assert.equal(p.rootsPrize.tier,2);
 assert([6,10].includes(G.gear[p.rootsPrize.model].lv));assert.equal(targeted(p).at(0).status,'pending');
 assert.deepEqual(p.pendingLoot?clone(p.pendingLoot):null,prior,'ordinary pending loot is never overwritten');
 const prize=clone(p.rootsPrize);
 p=save(p);assert.deepEqual(clone(p.rootsPrize),prize);
 assert(!G.enterDungeon(p,'roots')&&!R.claim(p),'unclaimed bounty blocks only next Roots entry and waits for space');
 const spare=p.owned.find(k=>G.canSellGear(p,k));assert(spare&&G.sellGear(p,spare));
 const count=p.owned.length,id=R.claim(p);
 assert(id&&G.gearModel(id)===prize.model);
 assert.deepEqual(clone(p.items[id]),prize.item);
 assert.equal(p.owned.length,count+1);assert(!p.rootsPrize&&!R.claim(p));
 p=save(p);assert(!p.rootsPrize&&!R.claim(p));assert.equal(targeted(p).at(0).status,'kept');
}

console.log(JSON.stringify({pass:true,base:BASE,slots:R.slots.length,tiers:[1,2],barkDamage:pair,rageDamage:rage,overlevelControl:received,
 checks:['legacy parity','tier gates','fixed legal pools','direct vs poison','bark resumes','retreat forfeits','rage damage','real full clear','history','two independent full-bag paths','no reroll or duplicate']}));
