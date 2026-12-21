'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const base='c36407ac537b6aebb6e54eb9df5b3394714bb307';
const A=loadEngine(get(base)),G=loadEngine(fs.readFileSync(GAME));
const asJson=x=>JSON.parse(JSON.stringify(x));
const hero=(g,path='warrior',spec='ravager')=>{
 const s=g.fresh('Skill card QA','wild');
 Object.assign(s,{lv:150,path,spec,jlv:15,souls:135});
 for(const k of Object.keys(g.skills))if(g.canLearn(s,k))s.skill[k]=1;
 return s;
};
for(const [path,p] of Object.entries(G.paths)){
 for(const spec of [null,...p.specs]){
  const h=hero(G,path,spec);
  for(const lv of [1,15,49,50,100,150]){
   const ids=G.skillCardDropKeys(h,lv);
   assert(ids.includes('bolt'));
   for(const [id,a] of Object.entries(G.skills))assert.equal(ids.includes(id),(!a.path||a.path===path)&&(!a.spec||(spec?a.spec===spec:p.specs.includes(a.spec)))&&(!a.legend||a.unlock<=lv&&a.spec===spec),[path,spec,id,lv].join('/'));
  }
 }
}
const open=G.fresh('Before career');
assert(G.skillCardDropKeys(open,1).includes('arcane'));
open.skillCards.arcane[0]=1;
assert.equal(G.skillCardExchangeQuote(open,'arcane',1),null);
const branched=hero(G,'warrior',null);
branched.skillCards.bastion[0]=1;
assert.equal(G.skillCardExchangeQuote(branched,'bastion',1),null);
const original=hero(A);
original.skillCards.arcane=[1,1,1,1,1];original.skillCards.bastion[0]=1;
original.skillCards.bolt[2]=2;assert(A.equipCard(original,'bolt',3));
const imported=G.load(JSON.stringify(original));
assert(imported);
assert.deepEqual(asJson(imported.skillCards),asJson(original.skillCards));
assert.deepEqual(asJson(imported.skillEquipped),asJson(original.skillEquipped));
let h=imported;
for(let r=1;r<=5;r++){
 h.souls=135;
 const before=asJson(h),q=G.skillCardExchangeQuote(h,'arcane',r);
 assert(q.ready&&q.keys.length>0);assert.equal(q.cost,15*(r+1));
 assert(q.keys.every(k=>h.skill[k]>0&&G.canLearn(h,k)));
 const k=G.skillCardExchange(h,'arcane',r,()=>.999999);
 assert(q.keys.includes(k));assert.equal(h.skillCards[k][r-1],before.skillCards[k][r-1]+1);
 before.skillCards[k][r-1]++;before.skillCards.arcane[r-1]--;before.souls-=q.cost;
 assert.deepEqual(asJson(h),before);
 assert(G.load(JSON.stringify(h)));
}
h.skillCards.arcane[0]=1;
for(const [props,id,rank,random] of [
 [{souls:29},'arcane',1,0],[{auto:true},'arcane',1,0],[{run:{}},'arcane',1,0],[{fight:{}},'arcane',1,0],
 [{offlineTarget:'wolf'},'arcane',1,0],[{},'bolt',3,0],[{},'__proto__',1,0],[{},'arcane',0,0],[{},'arcane',6,0],[{},'arcane',1,NaN],[{},'arcane',1,1],[{},'arcane',1,-1],
]){
 const x=Object.assign(asJson(h),props),before=asJson(x);
 assert.equal(G.skillCardExchange(x,id,rank,()=>random),null);assert.deepEqual(x,before);
}
const only=hero(G);for(const k of Object.keys(only.skill))only.skill[k]=0;only.skillCards.arcane[0]=1;
assert.equal(G.skillCardExchangeQuote(only,'arcane',1),null);
only.skill.bolt=1;only.skillCards.bolt[0]=Number.MAX_SAFE_INTEGER;
assert.equal(G.skillCardExchangeQuote(only,'arcane',1),null);
const total=s=>Object.values(s.skillCards).flat().reduce((n,r)=>n+r,0);
let rolls=0,changed=0;
for(let seed=1;seed<=160;seed++){
 function battle(g){
  let x=seed*719321,draws=0;
  const rng=()=>{draws++;return ((x=(Math.imul(x,1664525)+1013904223)>>>0)/4294967296)};
  const s=hero(g);
  assert(g.start(s,'wolf'));s.fight.hp=1;g.tick(s,rng,12);assert.equal(s.kills,1);
  return {s,draws};
 }
 const a=battle(A),b=battle(G);
 assert.equal(a.draws,b.draws);assert.equal(total(a.s),total(b.s));
 assert.deepEqual(asJson([b.s.souls,b.s.gold,b.s.xp,b.s.jp,b.s.items,b.s.cards]),asJson([a.s.souls,a.s.gold,a.s.xp,a.s.jp,a.s.items,a.s.cards]));
 if(total(b.s)){
  rolls++;
  const id=Object.keys(b.s.skillCards).find(k=>b.s.skillCards[k][0]);
  assert(G.skillCardDropKeys(b.s,1).includes(id));
  if(!a.s.skillCards[id][0])changed++;
 }
}
assert(rolls>0&&changed>0);
console.log(JSON.stringify({professionAndSpecialtyStates:18,ranks:5,pairedWins:160,cardDrops:rolls,changedCard:changed,savesPreserved:true}));
