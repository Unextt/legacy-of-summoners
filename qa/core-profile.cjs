'use strict';
const {GAME,loadEngine,get,T}=require('./merge-pwa-fixture.cjs');
const {make,builds,seed,stats}=require('./rebirth/lab.cjs');
const fs=require('node:fs'),assert=require('node:assert/strict');
const BASE='b75b21eb2501d7f6207c5243ed2ea47e7506571d';
function fixture(G,i=10){
 const s=make(G,150,builds[i],2,i);
 if(G.Echo.dualAllowed(s))assert(G.Echo.setSecond(s,G.grantPet(s,'wolf')));
 s.aura.owned=['fire','arena10'];s.aura.worn='fire';s.aura.arenaWorn='arena10';
 s.items[s.weapon].plus=20;
 G.checkpoint(s,T);
 return assert.ok(G.load(JSON.stringify(s)))||s;
}
function sample(html){
 const G=loadEngine(html),s=fixture(G),raw=JSON.stringify(s);
 const times={stats:[],load:[],battle:[]};
 for(let j=0;j<6;j++){
  const run=(k,f)=>{const t=performance.now();f();if(j)times[k].push(performance.now()-t)};
  run('stats',()=>{for(let k=0;k<200;k++)G.stats(s)});
  run('load',()=>{for(let k=0;k<12;k++)assert(G.load(raw))});
  const h=fixture(G),rng=seed(42);assert(G.start(h,'eternalking'));
  run('battle',()=>{for(let k=0;k<240&&h.fight;k++)G.tick(h,rng,.25)});
 }
 return Object.fromEntries(Object.entries(times).map(([k,v])=>[k,{...stats(v),ms:v}]));
}
if(require.main===module){
 for(const [name,html] of [['baseline',get(BASE)],['head',fs.readFileSync(GAME)]]){
  console.log('PROFILE',name,JSON.stringify(sample(html)));
 }
}
module.exports={BASE,fixture};
