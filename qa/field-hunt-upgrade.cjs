'use strict';
// Compare normalised saves with the exact current public release. No real profile used.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {get,loadEngine,GAME,T}=require('./merge-pwa-fixture.cjs');
const {make}=require('./v018-rifts-balance.cjs');
const BASE='2ba99cd4003d0a0950f94b601f86bfd4bc29023f';const A=loadEngine(get(BASE)),B=loadEngine(fs.readFileSync(GAME));
const plain=v=>v===undefined?null:JSON.parse(JSON.stringify(v));let cases=0;
function same(s,label){const encoded=JSON.stringify(s),a=A.load(encoded),b=B.load(encoded);assert(a&&b,label+' read');for(const k of ['name','lv','xp','gold','jp','crystals','souls','cubes','armorCubes','skillCubes','powder','petPowder','bosses','items','owned','weapon','skills','skill','professionMastery','pets','activePet','echo','companions','rifts','lastRiftResult','worldBoss','run','fight','auto','offlineTarget','offlineStamp','marketIncome','keys','listings'])assert.deepEqual(plain(b[k]),plain(a[k]),label+' '+k);assert(B.load(JSON.stringify(b)),label+' roundtrip');cases++;return b;}
for(const [path,v] of Object.entries(A.paths))for(const spec of v.specs){const s=make(A,150,{path,spec},2,cases);s.gold+=cases;for(const [k,d] of Object.entries(A.skills))if(A.canLearn(s,k)&&A.skillRankCap(s,d)>=10)s.skill[k]=10;same(s,spec);}
const start=A.fresh('Офлайн-регрессия');start.gold=9876543;same(start,'wallet');assert(A.startOfflineHunt(start,'rat').ok);A.checkpoint(start,T);same(start,'already farming');
const t=Math.ceil(T/1800000)*1800000;for(let i=0;i<5;i++){const s=A.fresh('Участник');s.gold=7654321;assert(A.WorldBoss.start(s,t+i*1800000));same(s,'boss '+i);for(let n=0;n<8;n++)A.tick(s,()=>.5,.25);assert(A.WorldBoss.settle(s,t+i*1800000+30001));assert(s.worldBoss.pending);let b=same(s,'reward owed '+i);assert(B.WorldBoss.claim(b,()=>.5));assert.equal(b.gold,s.gold);assert(!B.WorldBoss.claim(b,()=>.5));assert(A.WorldBoss.claim(s,()=>.5));assert.deepEqual(plain(s.worldBoss.last.items),plain(b.worldBoss.last.items));same(s,'reward claimed '+i);}
console.log(JSON.stringify({base:BASE,saves:cases,allSpecs:15,allWorldBosses:5,goldRetained:true,offlineTargetPreserved:true,oneTimeRewardParity:true}));
