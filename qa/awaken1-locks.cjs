'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const A=require('./awaken1-model.cjs'),source=fs.readFileSync('summoners-v010c-demo.html','utf8');
const script=source.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);const G=c.G;
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
function item(slot,lv=150,plus=20){const s=G.fresh('QA','wild');s.lv=lv;s.gold=1000000000;const [k,g]=Object.entries(G.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv)[0];const id=G.grantGear(s,k);s.items[id].plus=plus;assert(G.equip(s,id));return {s,id,g};}

const checks=[];for(const slot of Object.keys(A.pools))for(const cand of ['L','M','H']){
 const {s,id}=item(slot,150,20),q=A.quote(s,G,id,'unlock',[],cand);assert.equal(q.cost,A.prices[cand][0]*3);const old=s.gold;assert(A.transact(s,G,id,'unlock',[],rng(1),cand));assert.equal(s.gold,old-q.cost);assert.equal(s.items[id].awaken.lines.length,3);checks.push({slot,cand,cost:q.cost});
}
const targets=['attackSpeed','critDamage','lifesteal'],monte=[];
for(const cand of ['L','M','H'])for(const count of [2,3]){
 const attempts=[];for(let i=0;i<1000;i++){
  const {s,id}=item('weapon',150,count===2?15:20),r=rng(321009+i*7919),gold=s.gold;
  assert(A.transact(s,G,id,'unlock',[],r,cand));let n=0;
  while(n<1500){const a=s.items[id].awaken,locks=a.lines.flatMap((x,j)=>targets.slice(0,count).includes(x.stat)&&x.quality>=2?[j]:[]);if(locks.length===count)break;if(!A.transact(s,G,id,'reroll',locks,r,cand))break;A.decide(s,G,id,true);n++;}
  const success=s.items[id].awaken.lines.filter(x=>targets.slice(0,count).includes(x.stat)&&x.quality>=2).length===count;
  attempts.push({n,cost:gold-s.gold,success});
 }
 const sorted=attempts.map(x=>x.cost).sort((a,b)=>a-b);monte.push({cand,count,n:attempts.length,success:attempts.filter(x=>x.success).length,median:sorted[500],p90:sorted[900],mean:Math.round(sorted.reduce((a,b)=>a+b,0)/sorted.length)});
}
// Verify independent per-character awakening caps in actual legal equipped item fixtures.
const {s}=item('weapon');for(const slot of ['armor','head','feet']){const k=Object.keys(G.gear).find(id=>G.gear[id].slot===slot&&G.gear[id].rank===7&&!G.gear[id].dropOnly);const id=G.grantGear(s,k);s.items[id].plus=20;assert(G.equip(s,id));}
for(const id of G.equipped(s)){const g=G.gearFor(id);if(!A.pools[g.slot])continue;s.items[id].awaken={spent:0,pending:null,lines:A.pools[g.slot].slice(0,3).map(stat=>({stat,quality:3,value:A.ranges[stat][3]}))};}
const cap=A.effects(s,G);for(const [k,v] of Object.entries(cap))assert(v<=A.cap[k]);
console.log(JSON.stringify({unlockChecks:checks.length,monte,cap}));fs.writeFileSync('awaken1-lock-results.json',JSON.stringify({checks,monte,cap}));
