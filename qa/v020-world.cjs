'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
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
 const fields=p=>[p.id,p.race,p.targetSpec,p.habit,p.level,p.progress,p.activity,p.lastActive,p.hunts,p.dungeons,p.trades,p.training];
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
test('WORLD.5: actual published engine and V0.19.3 saves migrate without changing legacy data',()=>{
 const baselines=['1845603568817715595aa3726cf7c377cd268df1','9c302a8b945fcf1c85b2edfeca505c02d448aa78'];
 let count=0;
 for(const sha of baselines){
  const html=require('node:child_process').execFileSync('git',['show',sha+':summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:8*1024*1024});
  const m={exports:{}};new Function('module',html.match(/<script>([\s\S]*?)<\/script>/)[1])(m);const B=m.exports;
  for(const [path,spec] of [[null,null],['mage','chaos'],['warrior','guardian'],['summoner','beast']]){
   const s=B.fresh('Миграция RC1','wild');s.gold=12345;s.crystals=77;s.jp=777;
   if(path){s.lv=100;s.path=path;s.spec=spec;s.jlv=B.jobCap(s);s.skill.bolt=5;s.owned.push('staff');s.items.staff=B.blankItem('plain',3);s.weapon='staff';s.pets.wolf=B.newPet('wolf',50,0);s.pets.wolf.plus=3;s.pets.wolf.training.power=3;s.pets.wolf.training.skill=2;s.activePet='wolf';if(spec==='beast'){s.pets.fairy=B.newPet('fairy',50,0);s.echo.second='fairy';}}
   s.hp=B.maxHp(s);s.mp=B.maxMp(s);B.checkpoint(s,t);
   const before=require('./awakening-legacy.cjs')(B.load(JSON.stringify(s))),after=G.load(JSON.stringify(s));assert(before&&after,sha+' '+path);
   for(const k of Object.keys(before))assert.deepEqual(after[k],before[k],sha+' '+path+' '+k);
   assert.equal(after.livingWorld.cursor,null);assert.deepEqual(after.worldArena,G.WorldArena.blank());
   G.checkpoint(after,t);assert.equal(W.players(after.livingWorld).length,500);assert(W.players(after.livingWorld).every(p=>p.hunts+p.dungeons+p.trades+p.training===0));
   const snapshot=JSON.stringify(after),loaded=G.load(snapshot);assert(loaded);assert.deepEqual(loaded,after);
   const oldGold=after.gold,oldPets=copy(after.pets);G.checkpoint(after,t+W.SLOT*96);assert.equal(after.gold,oldGold);assert.deepEqual(after.pets,oldPets);const advanced=JSON.stringify(after);G.checkpoint(after,t+W.SLOT*96);assert.equal(JSON.stringify(after),advanced);count++;
  }
 }console.log(JSON.stringify({legacyMigrationFixtures:count,baselines}));
});
test('CHAT.NICK.1 bilingual unique nicks, exact saved state and unchanged original simulation identities',()=>{const old=execFileSync('git',['show','fd42e3151ea7c0900a4e07ebe2a6a276650311f6:summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:8*1024*1024}),m={exports:{}};new Function('module',old.match(/<script>([\s\S]*?)<\/script>/)[1])(m);const B=m.exports,b=B.fresh('Тест ников');B.checkpoint(b,t);B.checkpoint(b,t+96*slot);const a=G.load(JSON.stringify(b));const expected=require('./awakening-legacy.cjs')(copy(b));expected.worldChat.schema=5;expected.worldChat.heroMemory=[];assert.deepEqual(a,expected);const omit=ps=>ps.map(({name,...p})=>p);assert.deepEqual(omit(W.players(a.livingWorld)),omit(B.LivingWorld.players(b.livingWorld)));assert.deepEqual(W.advance(a.livingWorld,t+97*slot),B.LivingWorld.advance(b.livingWorld,t+97*slot));for(const n of [45,150,300,500,1000,2000]){const w=W.advance(W.blank('Тест ников','shadow',n),t),p=W.players(w),names=p.map(x=>x.name);assert.equal(new Set(names.map(x=>x.toLowerCase())).size,n);assert(names.every(x=>x.length<=24));assert.equal(names.filter(x=>/[А-Яа-яЁё]/.test(x)).length,Math.floor(n/2));assert.equal(names.filter(x=>/^[A-Za-z0-9]+$/.test(x)).length,Math.ceil(n/2));assert.deepEqual(p,W.players(JSON.parse(JSON.stringify(w))));}console.log(JSON.stringify({nicks:500,ru:250,en:250,unchangedSave:true}));});
console.log(JSON.stringify({result:'PASS',cases,players:W.COUNT,maxCatchup:W.MAX_CATCHUP}));
