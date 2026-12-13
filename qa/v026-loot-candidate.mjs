import assert from 'node:assert/strict';
import { Game } from '../src/core/game.mjs';
import { win } from '../src/combat/battle.mjs';
import { profile } from './rebirth/lab.cjs';
const types=Object.keys(Game.Echo.chest);
const target='eternalshade';
const snapshot=s=>({...s.echo.chests});
function check(s,before,report){
 for(const id of types){
  const count=report.items.filter(x=>x.type==='chest'&&x.id===id).reduce((n,x)=>n+x.count,0);
  assert.equal(count,s.echo.chests[id]-before[id],id+' item delta');
 }
 assert.equal(report.items.filter(x=>x.type==='chest').reduce((n,x)=>n+x.count,0),report.echo.chest,'total');
}
for(const [meeting,kind] of [['goblin','lost'],['mimic','magic'],['keeper','ancient']]){
 const s=Game.load(JSON.stringify(profile(150)));assert(s);
 s.fight=null;s.run=null;s.auto=false;s.hp=Game.maxHp(s);
 assert(Game.start(s,target),'target');
 s.fight.echoMeeting=meeting;
 const before=snapshot(s);win(s,()=>.9);
 const r=Game.rewardReport(s).last;
 check(s,before,r);assert(s.echo.chests[kind]>before[kind],kind);
 const h=Game.load(JSON.stringify(s));assert(h,'reload');
 assert(h.rewardMeta.history.some(x=>x.items.some(y=>y.type==='chest'&&y.id===kind)),kind+' history');
 console.log('PASS',kind,'delta and history');
}
function draws(n){const a=[];for(let i=0;i<3;i++){n^=n<<13;n^=n>>>17;n^=n<<5;n>>>=0;a.push(n/4294967296)}return a}
const seeds={};
for(let n=1;n<1000000&&Object.keys(seeds).length<3;n++){const [a,b,c]=draws(n);if(a<.5||b>=.006)continue;const k=c<.035?'ancient':c>=.05&&c<.25?'magic':c>.3?'lost':null;if(k&&!seeds[k])seeds[k]=n}
assert.equal(Object.keys(seeds).length,3);
const s=Game.load(JSON.stringify(profile(150)));assert(s);
const initial=snapshot(s);
for(const [kind,n] of Object.entries(seeds)){
 s.fight=null;s.run=null;s.hp=Game.maxHp(s);s.auto=true;s.echo.rng=n;
 assert(Game.start(s,target));
 const before=snapshot(s);win(s,()=>.9);
 const r=Game.rewardReport(s);assert(r.session);check(s,before,r.last);assert(s.echo.chests[kind]>before[kind],kind+' seeded');
}
const a=Game.rewardReport(s).session;
assert.equal(a.wins,3);
for(const id of types)assert.equal(a.items.filter(x=>x.type==='chest'&&x.id===id).reduce((n,x)=>n+x.count,0),s.echo.chests[id]-initial[id],id+' session');
console.log('PASS three auto wins: typed chest accumulation');

for(const [meeting,type] of [['golden','echoItem'],['awakened','echoCard']]){
 const s=Game.load(JSON.stringify(profile(150)));assert(s);s.fight=null;s.run=null;s.auto=false;s.hp=Game.maxHp(s);assert(Game.start(s,target));s.fight.echoMeeting=meeting;win(s,()=>.9);
 const items=Game.rewardReport(s).last.items;assert(items.some(x=>x.type===type),type);const saved=Game.load(JSON.stringify(s));assert(saved.rewardMeta.history.some(h=>h.items.some(x=>x.type===type)),type+' history');console.log('PASS',type,'and reload');
}
