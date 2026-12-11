'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {fixture,protectedState,T}=require('./merge-pwa-fixture.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8'),html=fs.readFileSync('qa-output/v0131-rc0/summoners-v010c-demo.html','utf8');
function load(html,debug=false){let script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];if(debug)script=script.replace('return {awPools:', 'return {resolve,resolveCore,awPools:');const c=vm.createContext({Date:class extends Date{static now(){return T}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const B=load(source),G=load(html,true),plain=x=>JSON.parse(JSON.stringify(x));let i=0,migrations=0,previews=0,casts=0,paid=0;const covered=new Set(),raceChecks=[];
assert.equal(Object.keys(G.growthCatalog).length,36);assert.equal(Object.keys(G.skills).length,26);
assert.deepEqual(plain(G.enemies),plain(B.enemies));assert.deepEqual(plain(G.enemyRules),plain(B.enemyRules));assert.deepEqual(plain(G.dungeons),plain(B.dungeons));
for(const race of Object.keys(B.races))for(const [path,p] of Object.entries(B.paths))for(const spec of p.specs){
 const old=fixture(B,path,spec,race,i++),raw=JSON.stringify(old),s=G.load(raw),baseline=B.load(raw);assert(s&&baseline,spec);assert.deepEqual(protectedState(s),protectedState(baseline),race+'/'+spec);migrations++;
 s.jp=300000;s.gold=10000000;
 for(const [k,d] of Object.entries(G.growthCatalog))if(s[d.group]===d.id)assert(G.growthTrain(s,k),k);
 const weapon=s.weapon;s.items[weapon].plus=20;assert(G.awTransact(s,weapon,'unlock',[],()=>.1,'M'));assert(G.awTransact(s,weapon,'reroll',[0],()=>.7,'M'));
 const restored=G.load(JSON.stringify(s));assert(restored);assert.deepEqual(plain(restored.items[weapon].awaken),plain(s.items[weapon].awaken));assert.deepEqual(plain(restored.growthMastery),plain(s.growthMastery));assert.equal(restored.gold,s.gold);assert.equal(restored.jp,s.jp);assert(G.awDecide(restored,weapon,true));assert(!G.awDecide(restored,weapon,true));paid++;
 for(const k of Object.keys(G.skills).filter(k=>G.canLearn(restored,k))){
  covered.add(k);let labels=null;for(let rank=1;rank<=5;rank++)for(let card=0;card<=5;card++){
   const q=G.skillPreview(restored,k,rank,card);assert(q&&q.rows.length);assert.equal(q.mp,Math.max(1,G.skills[k].mp-card));assert.equal(q.cd,G.skills[k].cd);assert(q.rows.every(x=>typeof x.label==='string'&&(x.value===null||Number.isFinite(x.value)&&x.value>=0)),[race,spec,k,rank,card]);const now=q.rows.map(x=>x.label).join('|');if(labels===null)labels=now;assert.equal(now,labels);previews++;
  }
  const z=G.load(JSON.stringify(restored));z.skill[k]=3;z.skillEquipped[k]=0;z.hp=G.maxHp(z)*.4;z.mp=G.maxMp(z);z.petMode='manual';assert(G.start(z,'rat'));z.fight.hp=100000000;z.fight.maxHp=100000000;z.fight.heroNext=z.fight.petNext=z.fight.enemyNext=100000;const q=G.skillPreview(z,k,3,0);
  // Real resolve without ticking other actors: check R3 effects against the numerical tooltip.
  const row=label=>q.rows.find(x=>x.label===label)?.value;
  G.resolve(z,k,()=>.99);assert(z.fight&&z.hp>0&&z.hp<=G.maxHp(z)&&z.mp>=0&&z.mp<=G.maxMp(z));
  if(k==='curse'){if(race==='wild'){assert.equal(z.fight.racial.poison,row('Число тиков (раз в секунду)'));assert.equal(z.fight.racial.poisonDmg,row('Урон яда за тик'));}else{assert(Math.abs(z.fight.racial.weakPct*100-row('Снижение урона врага'))<1e-9);assert.equal(z.fight.effects.weak,row('Длительность'));}}
  if(k==='ward')assert.equal(z.fight.shield,row('Щит до'));
  if(k==='stun')assert.equal(z.fight.effects.stun,row('Оглушение обычной цели'));
  casts++;
 }
 assert.equal(B.load(JSON.stringify({format:'summoners-v0131-dev4',payload:restored})),null);
 const invalid=plain(restored);invalid.items[weapon].awaken.lines[0].value=999999;assert.equal(G.load(JSON.stringify(invalid)),null);
}
assert.equal(covered.size,26);assert.equal(migrations,45);assert.equal(paid,45);
// Positive control for bulk/salvage protections, including transferred +0 awakened donors.
const z=G.fresh('Disposal','shadow');z.lv=150;z.gold=10000000;const k=Object.keys(G.gear).find(id=>G.gear[id].slot==='weapon'&&G.gear[id].rank===7&&!G.gear[id].dropOnly),a=G.grantGear(z,k),c=G.grantGear(z,k);
assert(G.manualBulkEligible(z,a));assert(G.bulkEligible(z,a));assert(G.salvageQuote(z,a));z.items[a].plus=10;assert(G.awTransact(z,a,'unlock',[],()=>.1,'M'));assert(G.transfer(z,a,c));assert.equal(z.items[a].plus,0);assert(!G.manualBulkEligible(z,a));assert(!G.bulkEligible(z,a));assert(!G.salvageQuote(z,a));assert(!G.bulkSellGear(z,[a]));assert(z.owned.includes(a));assert(G.canSellGear(z,a)); // explicit single sale remains possible
const result={migrations,protectedFields:Object.keys(protectedState(B.load(JSON.stringify(fixture(B,'warrior','guardian','wild',0))))).length,paidRoundtrips:paid,previews,skillsCovered:covered.size,resolveChecks:casts,enemyDataIdentical:true,awakenedDonorProtected:true};
console.log(JSON.stringify(result));fs.writeFileSync('qa-output/integration1-core.json',JSON.stringify(result,null,2));
