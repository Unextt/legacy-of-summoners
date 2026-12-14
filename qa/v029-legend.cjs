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
