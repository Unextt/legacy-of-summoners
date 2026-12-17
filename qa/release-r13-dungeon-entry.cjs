'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const {loadEngine,GAME}=require('./merge-pwa-fixture.cjs');
const G=loadEngine(fs.readFileSync(GAME));
const old=loadEngine(require('./merge-pwa-fixture.cjs').get('ef9ea29a219a0747595e88384e4913fb5cee71d7'));
const createJournal=new Function(fs.readFileSync('src/save/journal.mjs','utf8').replace('export function','function')+'\nreturn createJournal;')();
const db=new Map(),storage={getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)};
const journal=createJournal(G,'qa-early-dungeon',()=>storage);
let count=0;
for(const [id,d] of Object.entries(G.dungeons)){
 const before=old.dungeons[id];
 assert.equal(d.entryLv,Math.max(1,before.lv-3),id);
 for(const key of ['lv','gold','jp','crystals','zone','key','requires'])assert.equal(d[key],before[key],id+' '+key);
 assert.equal(JSON.stringify(d.rooms),JSON.stringify(before.rooms),id+' rooms');
 const s=G.fresh('Dungeon access QA');
 s.lv=d.entryLv;s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}
 assert(G.dungeonOpen(s,id),id+' early entry');
 s.lv=d.entryLv-1;assert(!G.dungeonOpen(s,id),id+' below minimum');s.lv=d.entryLv;
 const gate=G.zones[d.zone].requires;
 if(gate){s.bosses=s.bosses.filter(x=>x!==gate);assert(!G.dungeonOpen(s,id),id+' boss gate');s.bosses.push(gate);}
 if(d.requires){s.keys[d.requires]=0;assert(!G.dungeonOpen(s,id),id+' key gate');s.keys[d.requires]=1;s.clears[d.requires]=0;assert(!G.dungeonOpen(s,id),id+' clear gate');s.clears[d.requires]=1;}
 assert(G.enterDungeon(s,id),id+' enter');assert.equal(s.run.id,id);assert(G.openZone(s,s.zone),id+' current zone valid');
 if(d.requires)assert.equal(s.keys[d.requires],0,id+' key consumed');
 assert(G.nextRoom(s),id+' first room');assert.equal(s.fight.id,d.rooms[0]);
 const raw=JSON.stringify(s);assert(journal.write(storage.getItem('qa-early-dungeon'),raw),id+' save');
 const restored=journal.read(raw);assert(restored,id+' restore');assert.equal(restored.run.id,id);assert.equal(restored.fight.id,d.rooms[0]);
 if(s.run.entryLevel!==undefined){
  assert.equal(s.run.entryLevel,d.entryLv);assert.notEqual(s.zone,d.zone);
  const raised=JSON.parse(raw);raised.lv=G.zones[d.zone].lv;assert(journal.read(JSON.stringify(raised)),id+' level gained in dungeon');
  const invalid=JSON.parse(raw);invalid.run.entryLevel=d.entryLv-1;assert.equal(journal.read(JSON.stringify(invalid)),null,id+' invalid early entry');
  if(gate){const locked=JSON.parse(raw);locked.bosses=locked.bosses.filter(x=>x!==gate);assert.equal(journal.read(JSON.stringify(locked)),null,id+' invalid boss gate');}
 }
 assert(G.retreat(restored),id+' retreat');
 count++;
}
console.log('PASS early dungeon entry, boss gates, hidden keys and unchanged rewards: '+count);
