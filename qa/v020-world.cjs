'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('summoners-v010c-demo.html','utf8');
const mod={exports:{}};new Function('module',src.match(/<script>([\s\S]*?)<\/script>/)[1])(mod);
const G=mod.exports,W=G.LivingWorld, t=1700000100000, slot=W.SLOT;
const copy=x=>JSON.parse(JSON.stringify(x));
const hero=s=>{const x=copy(s);delete x.livingWorld;delete x.worldChat;delete x.worldEconomy;delete x.offlineStamp;delete x.offlineTarget;return x;};
let cases=0;
function test(name,fn){fn();cases++;console.log('PASS '+name);}
test('500 permanent IDs, names and all 15 target specializations',()=>{const p=W.players(G.fresh('Тест').livingWorld);assert.equal(p.length,500);assert.equal(new Set(p.map(x=>x.id)).size,500);assert.equal(new Set(p.map(x=>x.name)).size,500);assert.equal(new Set(p.map(x=>x.targetSpec)).size,15);assert(p.every(x=>x.virtual&&x.level>=1&&x.level<=150));});
test('same seed and time, chunked and single catch-up match',()=>{const a=G.fresh('Тест'),b=G.fresh('Тест');G.checkpoint(a,t);G.checkpoint(b,t);for(let n=1;n<=96;n++)G.checkpoint(a,t+n*slot);G.checkpoint(b,t+96*slot);assert.deepEqual(a.livingWorld,b.livingWorld);});
test('legacy migration starts now without retroactive activity',()=>{const s=G.fresh('Тест');delete s.livingWorld;s.offlineStamp=t-1000*slot;const a=G.load(JSON.stringify(s));assert(a);assert.equal(a.livingWorld.cursor,null);G.checkpoint(a,t);assert(W.players(a.livingWorld).every(p=>p.hunts+p.dungeons+p.trades+p.training===0));});
test('round trip and stable identity',()=>{const s=G.fresh('Тест');G.checkpoint(s,t);const id=W.players(s.livingWorld).map(p=>[p.id,p.name,p.race,p.targetSpec,p.habit]);G.checkpoint(s,t+96*slot);const a=G.load(JSON.stringify(s));assert(a);assert.deepEqual(a.livingWorld,s.livingWorld);assert.deepEqual(W.players(a.livingWorld).map(p=>[p.id,p.name,p.race,p.targetSpec,p.habit]),id);});
test('same slot, invalid time and backwards clock are no-ops',()=>{let w=W.advance(W.blank('Тест','shadow'),t);for(const n of [t,t-1,t-slot,-1,NaN,Infinity,Number.MAX_SAFE_INTEGER+1])assert.equal(W.advance(w,n),w);});
test('long offline gap bounded and never replayed',()=>{const w=W.advance(W.blank('Тест','shadow'),t),end=t+slot*1000000;const a=W.advance(w,end);assert.equal(a.cursor,Math.floor(end/slot));assert(W.players(a).every(p=>p.hunts+p.dungeons+p.trades+p.training<=96));assert.equal(W.advance(a,end),a);});
test('simulation never modifies hero or original world',()=>{const s=G.fresh('Тест'),h=hero(s);G.checkpoint(s,t);const snapshot=copy(s.livingWorld);const old=s.livingWorld;G.checkpoint(s,t+slot*96);assert.deepEqual(hero(s),h);assert.deepEqual(old,snapshot);const p=W.players(s.livingWorld);assert(p.some(x=>x.hunts+x.dungeons+x.trades+x.training>0));assert(p.some(x=>x.online));assert(p.some(x=>!x.online));});
test('corrupt and unknown world schemas rejected without partial load',()=>{const s=G.fresh('Тест');G.checkpoint(s,t);for(const mutate of [x=>x.schema=3,x=>x.seed=-1,x=>x.rows.pop(),x=>x.rows[0][0]=-1,x=>x.rows[0][2]=x.cursor+1,x=>x.rows[0][1]=99]){const a=copy(s);mutate(a.livingWorld);assert.equal(G.load(JSON.stringify(a)),null);}});
test('save failure rollback and import hook retained',()=>{assert(src.includes('s.livingWorld=beforeWorld;s.worldChat=beforeChat;s.worldEconomy=beforeEconomy;storeOk=false;'));assert(src.includes('state.livingWorld=G.LivingWorld.advance(state.livingWorld,now)'));});
test('schema 1 migration preserves first 45 identities, counters and activity',()=>{
 const oldSrc=fs.readFileSync('qa-output/world-v1-fixture.json','utf8');
 const old=JSON.parse(oldSrc),migrated=W.restore(old.world,'Тест','shadow');
 assert(migrated);assert.equal(migrated.count,500);assert.deepEqual(migrated.rows.slice(0,45),old.world.rows);
 const fields=p=>[p.id,p.name,p.race,p.targetSpec,p.habit,p.level,p.progress,p.activity,p.lastActive,p.hunts,p.dungeons,p.trades,p.training];
 assert.deepEqual(W.players(migrated).slice(0,45).map(fields),old.players.map(fields));
 assert(W.players(migrated).slice(45).every(p=>!p.online&&p.hunts+p.dungeons+p.trades+p.training===0));
 const advanced=W.advance(migrated,(migrated.cursor+1)*slot);
 assert.deepEqual(advanced.rows.slice(0,45),old.next.rows);
});
test('all supported populations have unique names and valid round-trip',()=>{
 for(const n of [150,300,500,1000,2000]){
  const w=W.advance(W.blank('Тест','shadow',n),t),a=W.advance(w,t+96*slot),p=W.players(a);
  assert.equal(p.length,n);assert.equal(new Set(p.map(x=>x.name)).size,n);assert.equal(new Set(p.map(x=>x.id)).size,n);
  assert.equal(new Set(p.map(x=>x.personality)).size,8);assert.equal(new Set(p.map(x=>x.habit)).size,8);
  assert.deepEqual(W.restore(copy(a),'Тест','shadow',n),a);
 }
});
console.log(JSON.stringify({result:'PASS',cases,players:W.COUNT,maxCatchup:W.MAX_CATCHUP}));
