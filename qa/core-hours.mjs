import {Game as G} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
import {createRuntime} from '../src/events/runtime.mjs';
import {T,key,seed} from './rebirth/lab.cjs';
import {fixture} from './core-profile.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const s=fixture(G),random=seed(42),store=new Map(),rows=[];
const journal=createJournal(G,key,()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}));
let tick=0,draws=0,events=0,saves=0,active=0;
const rng=()=>{draws++;return random()};
const game=createRuntime(G,{random:rng,now:()=>T+tick*250});
game.subscribe(()=>events++);
assert(G.startOfflineHunt(s,'eternalknight').ok);
const start=performance.now();
// Continuous active clock. Honour every automatic stop. Never reset a full bag.
for(const hours of [1,4,8,24]){
 while(tick<hours*14400){
  tick++;if(s.fight)active++;
  G.tick(s,rng,.25);game.observe(s);
  if(tick%240===0){
   G.checkpoint(s,T+tick*250);
   const raw=JSON.stringify(s);
   assert(journal.write(store.get(key)??null,raw)&&journal.backupOk);
   saves++;
  }
 }
 const raw=store.get(key),copy=journal.read(raw);
 assert(copy&&copy.kills===s.kills&&copy.gold===s.gold&&copy.owned.length===s.owned.length);
 const row={hours,tick,activeSeconds:active/4,events,draws,saves,kills:s.kills,items:s.owned.length,
  log:s.log.length,bytes:Buffer.byteLength(raw),stop:s.farmReason,elapsedMs:Math.round(performance.now()-start)};
 rows.push(row);console.log('STRESS',JSON.stringify(row));
}
fs.mkdirSync('qa-output/core',{recursive:true});
fs.writeFileSync('qa-output/core/hours.json',JSON.stringify(rows,null,2));
