import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game as source} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
const m={exports:{}};
if(process.argv.includes('--bundle'))new Function('module',fs.readFileSync('summoners-v010c-demo.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1])(m);
const G=process.argv.includes('--bundle')?m.exports:source,W=G.WorldBoss;
const t0=Math.floor(1797930000000/W.period/5)*W.period*5;
let now=t0;
const time=Date.now;Date.now=()=>now;
const journal=createJournal(G,'test',()=>null),read=s=>journal.read(JSON.stringify(s)),copy=x=>JSON.parse(JSON.stringify(x));
const rng=()=>.27;
const fresh=(name='Испытатель')=>G.fresh(name);
let cases=0;function test(label,fn){now=t0;fn();console.log('PASS',label);cases++;}
const start=s=>{assert(W.start(s));assert.equal(W.status(s).phase,'fighting');};
const tick=(s,seconds)=>{for(let i=0;i<seconds*4;i++){G.tick(s,rng,.25);now+=250;}};
const currency=s=>[s.kills,s.gold,s.jp,s.xp,s.crystals,s.lv,copy(s.bosses),copy(s.clears),copy(s.questState),s.owned.length,copy(s.echo.chests),copy(s.keys)];
test('five public slots, current/next stale-button protection and clock rollback',()=>{
 const s=fresh();for(let i=0;i<6;i++){now=t0+W.period*i;assert.equal(W.status(s).index,i%5);assert(!W.start(s,now,W.status(s).slot-1));start(s);assert.equal(s.fight.id,W.ids[i%5]);assert.equal(s.fight.tame,false);assert(G.retreat(s));assert.equal(W.status(s).phase,'locked');assert(!W.start(s));assert(read(s));}
 now=t0;assert.equal(W.status(s).phase,'locked');assert.equal(W.status(fresh('Другой герой')).phase,'available');
});
test('all windows use a passive, unkillable target; 30s real core, correct damage, no extra kill rewards',()=>{
 for(let i=0;i<5;i++){
  now=t0+i*W.period;const s=fresh();const pre=currency(s),hp=s.hp,zone=s.zone;start(s);assert.equal(s.zone,zone);
  const old=s.fight.maxHp;G.vfxObserve(s,true);tick(s,15);const f=s.fight;
  assert.equal(W.status(s).damage,Math.floor(old-f.hp));assert(W.status(s).damage>0);assert.equal(f.telegraph,0);
  assert(!G.vfxDrain(s).some(e=>e.source==='enemy'||e.type==='bossWarn'));assert.equal(s.hp,hp);
  const saved=read(s);assert(saved?.fight?.worldBoss,'storage roundtrip '+i);assert.deepEqual(saved.fight.worldBoss,f.worldBoss);assert.equal(saved.fight.hp,f.hp);
  tick(saved,15);assert.equal(saved.fight,null);assert.equal(W.status(saved).phase,'ready');assert.deepEqual(currency(saved),pre);assert.equal(saved.hp,hp);
  assert(!W.start(saved));assert(W.claim(saved,rng));assert.equal(saved.worldBoss.last.status,'claimed');
  const settled=JSON.stringify(saved);assert(!W.claim(saved,rng));assert.equal(JSON.stringify(saved),settled);
  const reloaded=read(saved);assert(reloaded);assert.equal(W.status(reloaded).phase,'locked');assert(!W.claim(reloaded,rng));
 }
});
test('unfinished slot does not roll attempts forward; no currency awarded on abandonment/zero score',()=>{
 const s=fresh();now=t0+W.period-1000;start(s);const begin=s.fight.worldBoss.slot;
 tick(s,5);const other=W.status(s);assert.notEqual(other.slot,begin);assert.equal(s.fight.worldBoss.slot,begin);assert.equal(other.phase,'fighting');
 const earned=other.damage;assert(earned>0);now+=W.duration;assert(W.settle(s));assert.equal(W.status(s).pending.slot,begin);assert.equal(W.status(s).pending.damage,earned);
 assert(W.claim(s,rng));assert.equal(W.status(s).phase,'available');start(s);const orig=currency(s);assert(G.retreat(s));assert(!W.claim(s,rng));assert.deepEqual(currency(s),orig);
 now+=W.period;start(s);now+=W.duration;assert(W.settle(s));assert.equal(s.worldBoss.last.status,'empty');assert(!W.claim(s,rng));
});
test('no damage or automatic payout from overnight/offline simulation or a late skill',()=>{
 const s=fresh();s.farm.enabled=true;s.farm.offline=true;start(s);tick(s,5);const pre=currency(s),d=W.status(s).damage;
 G.checkpoint(s,now);assert.equal(s.offlineTarget,null);
 const loaded=read(s);now+=86400*1000;G.settleOffline(loaded,now,rng);assert.equal(W.status(loaded).damage,d);
 assert(!G.cast(loaded,'bolt',rng));assert.equal(W.status(loaded).phase,'ready');assert.deepEqual(currency(loaded),pre);
 assert.equal(loaded.worldBoss.pending.damage,d);assert.equal(loaded.worldBoss.last,null);
});
test('real pet and learned spell contribute actual damage, not synthetic attacks; old saves free by default',()=>{
 const s=read(fresh());assert(!s.worldBoss);G.grantPet(s,'wolf');assert(G.assignPet(s,'wolf','active'));start(s);G.vfxObserve(s,true);
 assert(G.petCast(s,rng));assert(W.status(s).damage>0);const skill=Object.keys(s.skill).find(k=>s.skill[k]&&G.skills[k]&&G.cast(s,k,rng));assert(skill);
 tick(s,10);const ev=G.vfxDrain(s);assert(ev.some(e=>e.type==='hit'&&e.source==='pet'));assert(ev.some(e=>e.type==='hit'&&e.source==='hero'));
 assert(W.status(s).damage>0);assert(read(s));
});
test('a FATE critical and all three fire ticks count their exact applied damage once',()=>{
 const s=fresh('Огонь');Object.assign(s,{lv:65,path:'mage',spec:'pyro',jlv:15,jp:30000});const slot=G.grantGear(s,'fate_hero_weapon_02',()=>.5,true,{lv:25,boss:true});
 assert(G.equip(s,slot));if(!s.skill.bolt)assert(G.learn(s,'bolt'));s.mp=G.maxMp(s);start(s);s.fight.heroNext=s.fight.petNext=20;
 G.vfxObserve(s,true);assert(G.cast(s,'bolt',()=>0));G.tick(s,()=>0,6);const events=G.vfxDrain(s).filter(e=>e.target==='enemy'&&['bleed','hit'].includes(e.type));
 assert.equal(events.filter(e=>e.type==='hit'&&e.skillId==='bolt'&&e.crit).length,1);assert.equal(events.filter(e=>e.type==='bleed'&&e.skillId==='fate:burnDamage').length,3);
 assert.equal(W.status(s).damage,events.reduce((a,e)=>a+e.amount,0));assert.equal(W.status(read(s)).damage,W.status(s).damage);
});
test('a saved pending slot reconstructs the same three actual gear objects on a claim retry',()=>{
 const s=fresh();start(s);tick(s,30);const a=read(s),b=read(s);assert(W.claim(a));assert(W.claim(b));assert.equal(a.worldBoss.last.items.length,3);
 assert.deepEqual(a.worldBoss.last,b.worldBoss.last);assert.deepEqual(a.items,b.items);
});
test('rejects mismatched encounter identity/pending state and does not clobber healthy saves',()=>{
 const s=fresh();start(s);for(const edit of [x=>x.fight.worldBoss.index++,x=>x.worldBoss.used--,x=>x.fight.worldBoss.endsAt++,x=>x.fight.worldBoss.banked=-1,x=>x.auto=true,x=>x.fight.dom={},x=>x.fight.worldBoss.lv=150,x=>x.fight.effects=null,x=>x.worldBoss.pending={slot:x.worldBoss.used,index:0,damage:100,lv:1}]){
  const c=copy(s);edit(c);assert.equal(read(c),null);
 }
 const clean=fresh();assert(G.start(clean,'rat'));assert(read(clean)?.fight&&!read(clean)?.fight.worldBoss);
});
Date.now=time;console.log(JSON.stringify({result:'PASS',cases,mode:process.argv.includes('--bundle')?'bundle':'ESM'}));
