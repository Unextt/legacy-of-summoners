import {Game as candidate} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
import {createRuntime} from '../src/events/runtime.mjs';
import {T,key,seed} from './rebirth/lab.cjs';
import {fixture} from './core-profile.cjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
const baseline=process.argv.includes('--baseline');
const {Game:G}=baseline?await import('../qa-output/v033/src/core/game.mjs'):{Game:candidate};
// Echo.changeQuality assigns talents inside make(), before fixture() returns.
// Freeze at creation, not after. Keep the actual game RNG and all its draws.
const clock=Date.now;
Date.now=()=>T;
const s=fixture(G),random=seed(42),store=new Map(),rows=[];
Date.now=clock;
assert.equal(s.last,T);
assert.equal(s.echo.rng,732557142,'unexpected initial Echo stream');
const digest=createHash('sha256');
digest.update(JSON.stringify(s));
const journal=createJournal(G,key,()=>({getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}));
const managed=process.argv.includes('--managed');
let restarts=0,sold=0;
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
  if(managed&&!s.fight&&(s.pendingLoot||s.echo.reserve)){
   // Model a player selling unequipped drops, collecting the reserve, and restarting.
   if(s.pendingLoot){
    for(const id of [...s.owned])if(G.canSellGear(s,id)){assert(G.sellGear(s,id));sold++}
    assert(G.claimPendingLoot(s));
   }
   if(s.echo.reserve){
    const id=Object.keys(s.echo.items).find(k=>G.Echo.disposeQuote(s,k));
    assert(id&&G.Echo.dispose(s,id)&&G.Echo.claim(s));
   }
   assert(G.startOfflineHunt(s,'eternalknight').ok);restarts++;
  }
  if(tick%240===0){
   G.checkpoint(s,T+tick*250);
   const raw=JSON.stringify(s);
   assert(journal.write(store.get(key)??null,raw)&&journal.backupOk);
   digest.update(raw);saves++;
  }
 }
 if(managed)assert.equal(active,tick,'managed hunt stopped');
 const raw=store.get(key),copy=journal.read(raw);
 assert(copy&&copy.kills===s.kills&&copy.gold===s.gold&&copy.owned.length===s.owned.length);
 const row={digest:digest.copy().digest('hex'),baseline,seed:42,last:s.last,managed,restarts,sold,hours,tick,activeSeconds:active/4,events,draws,saves,kills:s.kills,items:s.owned.length,
  log:s.log.length,bytes:Buffer.byteLength(raw),stop:s.farmReason,elapsedMs:Math.round(performance.now()-start)};
 rows.push(row);console.log('STRESS',JSON.stringify(row));
}
fs.mkdirSync('qa-output/core',{recursive:true});
const name=managed?'managed':'hours';
const file='qa-output/core/'+name;
if(!baseline&&process.argv.includes('--compare')){
 const strip=({elapsedMs,baseline,...metrics})=>{
  assert.match(metrics.digest,/^[0-9a-f]{64}$/);
  return metrics;
 };
 assert.deepEqual(rows.map(strip),JSON.parse(fs.readFileSync(file+'-base.json')).map(strip));
 console.log('MATCH',name,'all four checkpoints');
}
fs.writeFileSync(file+(baseline?'-base':'')+'.json',JSON.stringify(rows,null,2));
