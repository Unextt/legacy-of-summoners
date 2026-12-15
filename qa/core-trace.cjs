'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const {GAME,loadEngine,get}=require('./merge-pwa-fixture.cjs');
const {builds,seed}=require('./rebirth/lab.cjs');
const {BASE,fixture}=require('./core-profile.cjs');
const A=loadEngine(get(BASE)),B=loadEngine(fs.readFileSync(GAME));
const json=JSON.stringify;
let ticks=0,rolls=0,wins=0,cases=0,minInterval=Infinity;
for(const i of builds.keys())for(const id of ['rat','eternalshade','eternalking']){
 const input=fixture(A,i);
 if(id==='eternalshade'){
  const model=Object.keys(A.gear).find(k=>A.gear[k].fate&&A.gear[k].slot==='ring');
  assert(A.equip(input,A.grantGear(input,model,seed(i+100),true,"elite")));
 }
 const raw=json(input),a=A.load(raw),b=B.load(raw);
 assert(a&&b&&json(a)===json(b),builds[i].spec);
 const label=builds[i].spec+'/'+id;
 for(const v of [0,13,20]){
  a.items[a.weapon].plus=b.items[b.weapon].plus=v;
  assert(json(A.stats(a))===json(B.stats(b)),label);
 }
 if(id==='eternalshade'){
  for(const [g,s] of [[A,a],[B,b]]){
   s.encounterMeta.pending={kind:'elite',enemy:id};assert(g.encounterAccept(s),label);
  }
 }else assert(A.start(a,id)&&B.start(b,id),label);
 if(id==='eternalking')a.fight.burstLeft=b.fight.burstLeft=8;
 const first=seed(i+42),second=seed(i+42);
 for(let t=0;t<720&&a.fight;t++){
  const draws=[];
  A.tick(a,()=>{const r=first();draws.push(r);return r},.25);
  let n=0;
  B.tick(b,()=>{const r=second();assert.equal(r,draws[n++],label);return r},.25);
  assert.equal(n,draws.length,label);rolls+=n;ticks++;
  assert(json([a.fight,a.hp,a.mp,a.kills])===json([b.fight,b.hp,b.mp,b.kills]),label+' tick '+t);
  if(t%12===0){
   const z=B.stats(b);minInterval=Math.min(minInterval,z.interval);
   assert(json(A.stats(a))===json(z),label);
  }
 }
 assert(json(a)===json(b),label+' final');cases++;wins+=a.kills>input.kills;
}
console.log('CORE traces',JSON.stringify({cases,ticks,rolls,wins,minInterval}));
