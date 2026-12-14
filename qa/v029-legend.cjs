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
