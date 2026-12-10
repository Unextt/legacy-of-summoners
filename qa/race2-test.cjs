'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {buildRacePrototype}=require('./race2-prototype.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const context=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',context);return context.G;}
const B=load(source),json=x=>JSON.stringify(x),rng=()=>.99,report=[];
for(const mode of ['A','B','C']){
 const G=load(buildRacePrototype(source,mode));assert.equal(json(Object.keys(G.skills)),json(Object.keys(B.skills)));
 const names=new Set();let profiles=0,casts=0;
 for(const race of Object.keys(G.races)){
  for(const [path,p] of Object.entries(G.paths))for(const spec of p.specs){
   const s=B.fresh('QA',race);s.lv=150;s.path=path;s.spec=spec;s.jlv=1;s.jp=12345;s.gold=98765;s.crystals=99;
   for(const k of G.raceSlots){s.skill[k]=3;s.skillCards[k]=[1,2,3,4,5];s.skillEquipped[k]=2;}
   s.farm.skills=['bolt','drain','curse'];s.combatAuto={enabled:true,skills:['ward','stun']};
   const old=B.load(json(s)),now=G.load(json(s));assert(old&&now,race+'/'+spec);assert.equal(json(now),json(old),'migration '+race+'/'+spec);assert.equal(json(B.load(json(now))),json(old),'rollback');profiles++;
  }
  for(const k of G.raceSlots){
   const s=G.fresh('QA',race);s.lv=150;s.skill[k]=3;s.hp=Math.floor(G.maxHp(s)*.45);s.mp=G.maxMp(s);
   assert(G.start(s,'rat'));const f=s.fight;f.hp=1e8;f.heroNext=f.enemyNext=f.bossNext=1000;
   const before=s.hp,mp=s.mp;names.add(G.racialSkill(s,k).name);
   assert(G.cast(s,k,rng));assert.equal(s.mp,mp-G.skillMp(s,k));assert(!G.cast(s,k,rng));
   for(let i=0;i<8&&f.casting;i++)G.tick(s,rng,.25);
   if(k==='bolt')assert(f.hp<1e8);
   if(k==='drain')assert(s.hp>before);
   if(k==='curse'){if(race==='wild'){assert(f.racial.poison>0);const h=f.hp;G.tick(s,rng,1);assert(f.hp<h);assert.equal(f.effects.bleed,0);}else assert(f.effects.weak>0);}
   if(k==='ward')assert(f.shield>0);
   if(k==='stun')assert(f.effects.stun>0);
   casts++;
  }
 }
 assert.equal(names.size,15);assert.equal(profiles,45);assert.equal(casts,15);
 report.push({candidate:mode,profiles,casts,uniqueNames:names.size});
}
console.log(JSON.stringify(report,null,2));fs.writeFileSync('race2-results.json',JSON.stringify(report,null,2));
