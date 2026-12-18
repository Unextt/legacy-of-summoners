import {Game as G} from '../../src/core/game.mjs';
import {createJournal} from '../../src/save/journal.mjs';
import {createRuntime} from '../../src/events/runtime.mjs';
import {profile,T,key,seed} from './lab.cjs';
import assert from 'node:assert/strict';
const map=new Map(),storage={getItem:k=>map.get(k)??null,setItem(k,v){if(this.fail===k)throw Error('quota');map.set(k,v)}};
const j=createJournal(G,key,()=>storage),json=JSON.stringify;
for(const level of [1,75,150]){
 const s=profile(level),raw=json(s);assert(j.read(raw));assert(j.write(storage.getItem(key),raw));
 assert.equal(j.candidate(),raw);assert(G.load(raw));
}
const state=profile();assert(G.enterDungeon(state,'eternalDungeon'));assert(G.nextRoom(state));
G.tick(state,seed(11),1);const bytes=json(state),previous=storage.getItem(key);
assert.deepEqual(j.read(bytes).fight,JSON.parse(bytes).fight);
assert.deepEqual(j.read(bytes).run,JSON.parse(bytes).run);
storage.fail=key;assert.throws(()=>j.write(previous,bytes));assert.equal(storage.getItem(key),previous);
storage.fail=j.backup;assert(j.write(previous,bytes));assert.equal(j.backupOk,false);assert.equal(j.candidate(),previous);
storage.fail=null;assert.throws(()=>j.write(previous,bytes));assert.throws(()=>j.write(bytes,'{'));
assert.equal(j.candidate(),previous);assert(!j.recover(bytes,T));
map.set(key,'{');assert(j.recover('{',T+10000));assert(!j.recover('{',T+10000));assert.equal(G.settleOffline(j.read(map.get(key)),T+10000),null);
const battle=profile(),r=createRuntime(G,{random:seed(15),now:()=>T+1000}),events=[];
r.subscribe(()=>{throw Error('listener failure')});const stop=r.subscribe(e=>{assert(Object.isFrozen(e));events.push(e.type)});
r.observe(battle);assert(G.start(battle,'rat'));r.observe(battle);r.step(battle);assert.equal(battle.fight.elapsed,.25);
for(let i=0;i<80&&battle.fight;i++)r.step(battle);
r.observe(battle);const gold=battle.gold;r.observe(battle);stop();
assert.equal(gold,battle.gold);assert.equal(events.filter(x=>x==='battle.end').length,1);assert(events.includes('battle.start'));
console.log('PASS storage: V9, dungeon, quota, CAS, invalid bytes, manual recovery, replay, events');
const partial=profile();delete partial.gold;assert.equal(j.read(json(partial)),null);
const raw=profile(),valid=json(raw);assert.deepEqual(JSON.parse(json(j.read(valid))),JSON.parse(json(G.load(valid))));
const source=readFileSync('src/save/migration.js','utf8');
import {readFileSync} from 'node:fs';
const mig=new Function('createJournal',source+';return MIG')(createJournal);
const encoded=json({format:mig.FORMAT,payload:raw});
assert(!mig.decode(G,json({format:mig.FORMAT,payload:partial})).ok);
assert(mig.decode(G,encoded).ok);
map.set(key,valid);assert(mig.commit(G,storage,encoded,T+2000,{replace:true}).ok);
assert.equal(map.get(mig.BACKUP),valid);
map.set(key,'{');assert(mig.commit(G,storage,encoded,T+3000,{replace:true}).ok);
assert.equal(map.get(mig.BACKUP),valid);
console.log('PASS JSON import, truncated V9 rejected, pre-import snapshot preserved');

// Another tab commits during recovery validation. Its bytes must survive.
for(const changed of [key,j.backup]){
 const db=new Map([[key,'{'],[j.backup,valid]]);
 let reads=0;
 const race=createJournal(G,key,()=>({
  getItem(k){if(k===changed&&++reads===2)db.set(k,bytes);return db.get(k)??null},
  setItem(k,v){db.set(k,v)}
 }));
 assert.equal(race.recover('{',T+3000),false);
 assert.equal(db.get(changed),bytes);
 if(changed!==key)assert.equal(db.get(key),'{');
}
console.log('PASS conflicts during recovery of primary and backup');

// A confirmed backup is a byte-for-byte review, not permission to load whatever
// happens to be the newest verified profile when the dialog is accepted.
{
 const alternate=json({...raw,name:'Concurrent backup',gold:raw.gold+1});
 map.set(key,'{');map.set(j.backup,alternate);
 assert.equal(j.recover('{',T+3000,valid),false);
 assert.equal(map.get(key),'{');assert.equal(map.get(j.backup),alternate);
 map.set(j.backup,valid);map.set(key,alternate);
 assert.equal(j.recover('{',T+3000,valid),false);
 assert.equal(map.get(key),alternate);assert.equal(map.get(j.backup),valid);
 map.set(key,'{');storage.fail=key;
 assert.throws(()=>j.recover('{',T+3000,valid),/quota/);
 assert.equal(map.get(key),'{');assert.equal(map.get(j.backup),valid);
 storage.fail=null;
 const recovered=j.recover('{',T+3000,valid);
 assert.equal(typeof recovered,'string');assert.equal(map.get(key),recovered);
 assert.equal(map.get(j.backup),valid);assert.equal(j.read(recovered).name,raw.name);
 assert.equal(j.recover('{',T+3000,valid),false);
}
console.log('PASS reviewed backup identity, quota rollback and exact recovery receipt');
