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

// Deterministic essence + rift offer: compare actual inventory deltas and persisted history.
{
 const s=Game.load(JSON.stringify(profile(150)));assert(s);s.fight=null;s.run=null;s.auto=false;s.hp=Game.maxHp(s);
 let n=1;for(;n<1000000;n++){const [a,b,c]=draws(n);if(a>.5&&b>.5&&c<.002)break;}assert(n<1000000);s.echo.rng=n;
 const probe=Game.load(JSON.stringify(s));let entropy=1;
 for(;entropy<2000;entropy++){probe.rifts=Game.Rifts.blank();probe.rifts.entropy=entropy;if(Game.Rifts.offer(probe,'hunt',144))break;}assert(entropy<2000);s.rifts.entropy=entropy;
 const before={essence:s.echo.essence,stones:new Set(s.rifts.stones.map(x=>x.id))};assert(Game.start(s,target));win(s,()=>.9);
 const items=Game.rewardReport(s).last.items;
 assert.equal(s.echo.essence-before.essence,1);assert.equal(items.filter(x=>x.type==='echoEssence').reduce((n,x)=>n+x.count,0),1);
 const added=s.rifts.stones.filter(x=>!before.stones.has(x.id));assert(added.length>0);
 for(const x of added)assert(items.some(y=>y.type==='riftStone'&&y.id===x.theme+'~'+x.tier+'~'+x.rarity));
 const saved=Game.load(JSON.stringify(s));assert(saved);for(const type of ['echoEssence','riftStone'])assert(saved.rewardMeta.history.some(h=>h.items.some(x=>x.type===type)));
 console.log('PASS essence, typed rift stone and reload');
}
// Run genuine offline settlement, not a manually constructed reward report.
{
 const s=Game.load(JSON.stringify(profile(150)));assert(s);s.fight=null;s.run=null;s.auto=false;s.hp=Game.maxHp(s);s.mp=Game.maxMp(s);s.potions=1000;
 s.farm={...s.farm,stopHp:10,stopMp:0,potionAt:75};s.echo.rng=seeds.lost;
 const before=snapshot(s),essence=s.echo.essence;assert(Game.startOfflineHunt(s,'eternalknight').ok);
 const at=s.offlineStamp||Date.now();assert(Game.checkpoint(s,at));const r=Game.settleOffline(s,at+600000,()=>.12);
 assert(r.kills>0,'actual offline wins');const session=Game.rewardReport(s)?.session;assert(session&&session.wins===r.kills);
 for(const id of types)assert.equal(session.items.filter(x=>x.type==='chest'&&x.id===id).reduce((n,x)=>n+x.count,0),s.echo.chests[id]-before[id]);
 assert.equal(session.items.filter(x=>x.type==='echoEssence').reduce((n,x)=>n+x.count,0),s.echo.essence-essence);
 assert(Game.load(JSON.stringify(s)),'offline save reload');console.log('PASS offline settlement',r.kills,'wins and inventory deltas');
}
