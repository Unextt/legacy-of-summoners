'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const s=G.fresh('Legend QA',Object.keys(G.races)[0]);
s.path='summoner';s.spec='soulbinder';s.lv=49;s.jlv=50;
assert(!G.Echo.dualAllowed(s));s.lv=50;assert(G.Echo.dualAllowed(s));
const a=G.grantPet(s,'wolf'),b=G.grantPet(s,'fairy');
assert(a&&b&&G.assignPet(s,a,'active'));
assert(!G.Echo.setSecond(s,a));assert(G.Echo.setSecond(s,b));assert.equal(G.Echo.secondaryPet(s),b);
const restored=G.load(JSON.stringify(s));assert(restored);assert.equal(G.Echo.secondaryPet(restored),b);
assert(G.Echo.setSecond(s,b));assert.equal(G.Echo.secondaryPet(s),null);
for(const spec of ['beast','spirit']){s.spec=spec;assert(G.Echo.dualAllowed(s));}
for(const spec of ['chaos','guardian','dragonmaster','wardenpet']){s.spec=spec;assert(!G.Echo.dualAllowed(s));}
const line=fs.readFileSync('src/ui/session.js','utf8').split('\n').find(x=>x.startsWith('function hasOfflineActivity('));
const meaningful=vm.runInNewContext(line+';hasOfflineActivity');
assert(!meaningful({elapsed:87,simulated:0,tradeSeconds:87,reason:'Автоохота не была запущена',kills:0,gold:0,jp:0,xp:0,farmMinutes:1,farmXpDelta:0}));
assert(!meaningful({elapsed:90,simulated:0,potions:-1}));
assert(meaningful({simulated:0,market:10}));assert(meaningful({simulated:0,farmXpDelta:5}));assert(meaningful({questsReady:['q1']}));assert(meaningful({simulated:5}));assert(meaningful({echo:{chest:1}}));
assert(fs.readFileSync('src/ui/map.js','utf8').includes("btn('Карта','infoOpen:worldmap'"));
console.log('PASS LEGEND.0: dual summon eligibility, save roundtrip, map action, report gate');

// LEGEND.1 — all 15 professions, rank cap, JP spending and save round-trip.
let count=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const hero=G.fresh('Mastery QA',Object.keys(G.races)[0]);hero.path=path;hero.spec=spec;hero.lv=50;hero.jlv=50;hero.jp=1e6;
 const key='legend_'+spec,d=G.PM.catalog[key];assert(d);assert(!G.PM.quote(hero,key).can);assert(!G.PM.train(hero,key));
 let spent=0;
 for(let level=51;level<=150;level++){
   hero.lv=level;const q=G.PM.quote(hero,key);assert.equal(q.rank,level-51);assert.equal(q.cap,level-50);assert(q.can);
   const before=hero.jp;assert(G.PM.train(hero,key));spent+=q.cost;assert.equal(before-hero.jp,q.cost);assert(!G.PM.train(hero,key));
 }
 assert.equal(spent,104500);assert.equal(G.PM.quote(hero,key).rank,100);assert.equal(G.PM.effects(hero)[d.stat],10);
 const restored=G.load(JSON.stringify(hero));assert(restored);assert.equal(G.PM.quote(restored,key).rank,100);
 hero.lv=100;assert.equal(G.PM.quote(hero,key).rank,0); // invalid imported over-cap rank is rejected by clean
 hero.professionMastery={};hero.jlv=49;assert(!G.PM.train(hero,key));hero.jlv=50;hero.jp=0;assert(!G.PM.train(hero,key));
 hero.jp=1e6;hero.run={};assert(!G.PM.train(hero,key));hero.run=null;hero.fight={};assert(!G.PM.train(hero,key));count++;
}
assert.equal(count,15);console.log('PASS LEGEND.1: 15 specializations, 1500 rank purchases, JP/caps/save guards');

// LEGEND.2 — direct deterministic mechanics and smoke checks.

const near=(a,b)=>Math.abs(a-b)<1e-8;
const identityChecks={
 chaos:(h,L)=>{for(let i=0;i<3;i++)L.hit(h,true,true,false,5,null);return near(L.raw(h,100,true,true,null),112);},
 oracle:(h,L)=>{h.mp=0;for(let i=0;i<3;i++)L.skill(h,'bolt');return h.mp>0;},
 pyro:(h,L)=>{for(let i=0;i<4;i++)L.hit(h,true,true,false,5,null);return h.fight.identityBurn===2;},
 frostseer:(h,L)=>{for(let i=0;i<3;i++)L.hit(h,true,true,false,5,null);return h.fight.identitySlow===3;},
 bloodsage:(h,L)=>{h.hp=100;for(let i=0;i<4;i++)L.hit(h,true,true,false,5,null);return h.hp>100;},
 guardian:(h,L)=>{for(let i=0;i<3;i++)L.guard(h,0,true,10);return near(L.raw(h,100,true,false,null),115);},
 ravager:(h,L)=>{for(let i=0;i<3;i++)L.guard(h,5,true,0);return near(L.raw(h,100,true,false,null),112);},
 assassin:(h,L)=>{h.fight.hp=100;h.fight.maxHp=1000;for(let i=0;i<2;i++)L.hit(h,true,false,true,5,null);return near(L.raw(h,100,true,false,null),118);},
 templar:(h,L)=>{for(let i=0;i<3;i++)L.guard(h,0,true,10);return h.fight.shield>0;},
 ranger:(h,L)=>{for(let i=0;i<4;i++)L.hit(h,true,false,false,5,null);return h.fight.effects.bleed===5;},
 beast:(h,L)=>{for(let i=0;i<4;i++)L.hit(h,false,false,false,5,h.activePet);return h.fight.petNext===.25;},
 spirit:(h,L)=>{h.hp=100;for(let i=0;i<3;i++)L.hit(h,false,false,false,5,h.activePet);return h.hp>100&&h.fight.shield>0;},
 dragonmaster:(h,L)=>{h.fight.effects.bond=5;for(let i=0;i<3;i++)L.hit(h,false,false,false,5,h.activePet);return near(L.raw(h,100,false,false,h.activePet),115);},
 wardenpet:(h,L)=>{for(let i=0;i<3;i++)L.guard(h,5,true,0);return h.fight.packWard>0;},
 soulbinder:(h,L)=>{h.mp=0;for(let i=0;i<5;i++)L.hit(h,i%2===0,false,false,5,i%2?h.activePet:null);return h.mp===Math.ceil(G.maxMp(h)*.04);}
};
let identityCount=0,smokeCount=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const hero=G.fresh('Identity QA',Object.keys(G.races)[0]);hero.path=path;hero.spec=spec;hero.lv=50;hero.jlv=50;hero.hp=G.maxHp(hero);hero.mp=G.maxMp(hero);
 const a=G.grantPet(hero,'wolf'),b=G.grantPet(hero,'fairy');G.assignPet(hero,a,'active');if(spec==='soulbinder')G.Echo.setSecond(hero,b);
 assert(G.start(hero,'rat'));hero.fight.hp=1000;hero.fight.maxHp=1000;hero.fight.petNext=2;
 assert(identityChecks[spec](hero,G.Legend),spec+' trigger');assert.equal(G.Legend.info(hero).n,0);
 for(let i=0;i<12;i++){G.Legend.hit(hero,true,true,true,5,null);G.Legend.guard(hero,5,true,5);G.Legend.skill(hero,'bolt');}
 assert.equal(G.Legend.info(hero).n,0,spec+' cooldown');hero.fight=null;assert.equal(G.Legend.info(hero).n,0);hero.lv=49;assert.equal(G.Legend.info(hero),null);identityCount++;
 hero.lv=50;hero.hp=G.maxHp(hero);hero.mp=G.maxMp(hero);hero.skill.bolt=5;
 assert(G.start(hero,'rat'),spec+' smoke start');hero.fight.hp=100000;hero.fight.maxHp=100000;
 for(let i=0;i<160&&hero.fight;i++){if(i%8===0)G.cast(hero,'bolt',()=>.5);G.tick(hero,()=>.5,.25);}
 assert(Number.isFinite(hero.hp)&&Number.isFinite(hero.mp),spec+' finite vitals');
 if(hero.fight)assert(Number.isFinite(hero.fight.hp),spec+' finite enemy HP');smokeCount++;
}
assert.equal(identityCount,15);assert.equal(smokeCount,15);
console.log('PASS LEGEND.2: 15 distinct class triggers, cooldown, reset, level gate and 15 synthetic battle smoke cases');
