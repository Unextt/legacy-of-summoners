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
 pyro:(h,L)=>{for(let i=0;i<4;i++)L.hit(h,true,true,false,5,null);return h.fight.identityBurn===3;},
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

// LEGEND.3 — all 45 skills, 450 purchases, real casts, UI previews and save roundtrips.
let legendCount=0,legendRanks=0,legendCasts=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const hero=G.fresh('Legend active QA',Object.keys(G.races)[0]);hero.path=path;hero.spec=spec;hero.jlv=50;hero.jp=1e6;
 const a=G.grantPet(hero,'wolf'),b=G.grantPet(hero,'fairy');G.assignPet(hero,a,'active');if(spec==='soulbinder'){hero.lv=50;G.Echo.setSecond(hero,b);}
 const keys=Object.keys(G.skills).filter(k=>G.skills[k].legend&&G.skills[k].spec===spec);assert.equal(keys.length,3);let spent=0;
 for(const k of keys){const skill=G.skills[k];legendCount++;assert.equal(G.skillMaxRank(skill),10);hero.lv=skill.unlock-1;assert(!G.learn(hero,k));hero.lv=150;
 for(let r=1;r<=10;r++){hero.lv=G.skillRankLevel(skill,r);assert(G.skillCanTrain(hero,k),k+' train '+r);const cost=G.skillLearnCost(hero,k),before=hero.jp;assert(G.learn(hero,k));assert.equal(before-hero.jp,cost);spent+=cost;legendRanks++;assert(!G.learn(hero,k),k+' rank gate '+r);}
 assert.equal(hero.skill[k],10);assert(G.skillPreview(hero,k,10,5),k+' preview');hero.hp=G.maxHp(hero);hero.mp=G.maxMp(hero);
 assert(G.start(hero,'rat'),k+' start');hero.fight.hp=100000;hero.fight.maxHp=100000;hero.fight.heroNext=100;hero.fight.enemyNext=100;hero.fight.petNext=100;hero.fight.effects.bond=2;
 assert(G.cast(hero,k,()=>.5),k+' cast');G.tick(hero,()=>.5,2);assert(hero.fight&&Number.isFinite(hero.fight.hp)&&Number.isFinite(hero.hp)&&Number.isFinite(hero.mp),k+' finite');assert(hero.fight.cd[k]>0);hero.fight=null;legendCasts++;
 }
 hero.lv=150;assert.equal(spent,44550);const restored=G.load(JSON.stringify(hero));assert(restored,spec+' load');for(const k of keys)assert.equal(restored.skill[k],10);assert(Object.keys(restored.skillCards).length===Object.keys(G.skills).length);
 const foreign=Object.keys(G.skills).find(k=>G.skills[k].legend&&G.skills[k].spec!==spec);assert(!G.learn(hero,foreign));hero.run={};assert(!G.skillCanTrain(hero,keys[0]));hero.run=null;
}
assert.equal(legendCount,45);assert.equal(legendRanks,450);assert.equal(legendCasts,45);
console.log('PASS LEGEND.3: 45 skills, 450 rank purchases, 45 real casts, previews and saves');

// LEGEND.4: validate all 180 nodes, budget, prerequisites, respec and persistence.
let treeCount=0,nodeCount=0,talentPurchases=0;
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
 const h=G.fresh('Talent QA',Object.keys(G.races)[0]);h.path=path;h.spec=spec;h.lv=49;h.jlv=50;h.jp=1e6;
 const T=G.Talent,list=T.bySpec[spec];assert.equal(list.length,12);assert.equal(T.points(h),0);assert(!T.train(h,list[0].id));h.lv=50;assert.equal(T.points(h),1);assert(!T.train(h,list[1].id));assert(T.train(h,list[0].id));assert(!T.train(h,list[0].id));assert(T.reset(h));assert.equal(h.jp,1e6);
 h.lv=150;h.hp=G.maxHp(h);h.mp=G.maxMp(h);assert.equal(T.points(h),20);
 for(const d of list){const old=h.jp;h.legendTalents={};if(d.requires)assert(!T.train(h,d.id));for(const earlier of list.filter(x=>x.branch===d.branch&&x.tier<d.tier)){assert(T.train(h,earlier.id));assert(T.train(h,earlier.id));}for(let i=0;i<3;i++){assert(T.train(h,d.id),d.id+' '+i);talentPurchases++;}assert(!T.train(h,d.id));assert(T.effect(h,d.effect)>=T.value(d,3));assert(T.reset(h));assert.equal(h.jp,old);nodeCount++;}
 const buy=(d,n)=>{for(let i=0;i<n;i++)assert(T.train(h,d.id));};
 for(const d of list.slice(0,4))buy(d,3);for(const d of list.slice(4,8))buy(d,2);
 assert.equal(T.spent(h),20);assert(!T.train(h,list[8].id));const old=h.jp,refund=T.refund(h);assert(refund>0);const back=G.load(JSON.stringify(h));assert(back);assert.equal(T.spent(back),20);assert.equal(T.refund(back),refund);
 const invalid={...h,legendTalents:{...h.legendTalents,[list[8].id]:1}};assert.equal(G.load(JSON.stringify(invalid)),null);
 const foreign=Object.keys(T.catalog).find(k=>T.catalog[k].spec!==spec);assert(!T.train(h,foreign));
 h.fight={};assert(!T.reset(h));h.fight=null;h.run={};assert(!T.reset(h));h.run=null;h.offlineTarget='rat';assert(!T.reset(h));h.offlineTarget=null;
 assert(T.reset(h));assert.equal(h.jp,old+refund);assert.equal(T.spent(h),0);assert(!T.reset(h));treeCount++;
}
assert.equal(treeCount,15);assert.equal(nodeCount,180);assert.equal(talentPurchases,540);
console.log('PASS LEGEND.4: 15 trees, 180 nodes, 540 rank checks, 20-point cap, respec, save validation');

const legendCardHtml=require('node:fs').readFileSync('summoners-v010c-demo.html','utf8');
const cardFns=legendCardHtml.match(/function skillCardOwner\([\s\S]*?(?=function skillCards\()/)[0];
const groupCards=new Function(cardFns+'return skillCardGroups')();
for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){const h=G.fresh('Card group QA');h.path=path;h.spec=spec;h.lv=50;h.jlv=1;for(const k of Object.keys(G.skills))h.skillCards[k][0]=1;const g=groupCards(h,G);assert.equal(g.spec.length,4);assert(g.path.every(([,a])=>a.path===path&&!a.spec));assert(g.common.every(([,a])=>!a.path&&!a.spec));assert(Object.values(g.foreign).flat().every(([,a])=>a.spec?a.spec!==spec:a.path!==path));assert.equal(g.spec.length+g.path.length+g.common.length+Object.values(g.foreign).flat().length,Object.keys(G.skills).length);}
console.log('PASS LEGEND.6: class card groups for all 15 specializations');

// LEGEND.5–6: validate semantic art assignments and shared UI.
const legendArtHtml=require('node:fs').readFileSync('summoners-v010c-demo.html','utf8');
const legendArtSource=legendArtHtml.match(/const legendActiveArt=[\s\S]*?function legendSprite/)[0].replace(/function legendSprite$/,'');
const artTables=new Function(legendArtSource+'return {legendActiveArt,legendOldArt,legendTalentArt,legendIdentityArt,legendStatArt}')();
const validRef=ref=>typeof ref==='string'&&/^[1-3]:([1-9]|[1-4][0-9]|50)$/.test(ref);
const activeRefs=Object.values(artTables.legendActiveArt).flat();
assert.equal(activeRefs.length,45);assert.equal(new Set(activeRefs).size,45);assert(activeRefs.every(validRef));
assert.equal(Object.values(artTables.legendTalentArt).flat().length,180);assert(Object.values(artTables.legendTalentArt).flat().every(validRef));
assert.equal(Object.keys(artTables.legendIdentityArt).length,15);assert(Object.values(artTables.legendIdentityArt).every(validRef));
assert(legendArtHtml.includes('legend-hero-skills')&&legendArtHtml.includes('legend-pet-skills'));
console.log('PASS LEGEND.5–6: 45 distinct active art refs, 180 talent refs, 15 identities, battle groups');

// LEGEND.7a — conditional auto-use and multi-component arena profile.
{
 const h=G.fresh('Auto policy QA');h.lv=150;h.jlv=50;h.path='mage';h.spec='oracle';h.hp=G.maxHp(h);h.mp=G.maxMp(h);
 assert(G.start(h,'rat'));assert(!G.legendAutoEligible(h,'legend_oracle_1'));assert(!G.legendAutoEligible(h,'legend_oracle_3'));
 h.mp=0;assert(G.legendAutoEligible(h,'legend_oracle_1'));h.mp=G.maxMp(h);h.hp=Math.floor(G.maxHp(h)*.5);assert(G.legendAutoEligible(h,'legend_oracle_3'));
 h.spec='bloodsage';h.hp=1;assert(!G.legendAutoEligible(h,'legend_bloodsage_2'));h.hp=G.maxHp(h);assert(G.legendAutoEligible(h,'legend_bloodsage_1'));
 h.spec='frostseer';h.fight.telegraph=1;assert.equal(G.legendAutoOrder(h,['bolt','legend_frostseer_2'])[0],'legend_frostseer_2');h.fight.telegraph=0;assert.equal(G.legendAutoOrder(h,['bolt','legend_frostseer_2'])[0],'bolt');
 h.fight=null;h.path='summoner';h.spec='soulbinder';h.skill.legend_soulbinder_3=10;const a=G.grantPet(h,'wolf'),b=G.grantPet(h,'fairy');G.assignPet(h,a,'active');G.Echo.setSecond(h,b);
 const prof=G.WorldArena.heroProfile(h).skills.find(k=>k.key==='legend_soulbinder_3');assert(prof);assert.equal(prof.legendHits.length,2);assert(prof.legendHits.some(x=>x.magic)&&prof.legendHits.some(x=>!x.magic));assert.equal(prof.damage,prof.legendHits.reduce((n,x)=>n+x.raw,0));
}
console.log('PASS LEGEND.7a: context-sensitive automation and mixed arena damage projection');
