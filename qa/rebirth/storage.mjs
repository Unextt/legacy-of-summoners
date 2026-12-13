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
