'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const {GAME,get,loadEngine}=require('./merge-pwa-fixture.cjs');
const before=loadEngine(get(process.env.ELITE_UI_BASE||'d5feed0'));
const after=loadEngine(fs.readFileSync(GAME));
const plain=s=>JSON.parse(JSON.stringify(s));
function profile(g,enemy){
 const s=g.fresh('Elite preview QA','dawn');
 Object.assign(s,{lv:150,path:'warrior',spec:'guardian',jlv:50,bosses:g.enemies.filter(e=>e.boss).map(e=>e.id)});
 s.hp=g.maxHp(s);s.mp=g.maxMp(s);s.encounterMeta.pending={kind:'elite',enemy};return s;
}
let count=0;
for(const e of after.enemies.filter(e=>!e.boss&&!e.dungeonOnly)){
 const a=profile(before,e.id),b=profile(after,e.id);
 assert(before.encounterAccept(a),e.id);assert(after.encounterAccept(b),e.id);
 assert.equal(after.encounterEliteHp(e),b.fight.maxHp,e.id);
 assert.deepEqual(plain(a),plain(b),e.id+' save parity after opening');
 for(let i=0;i<8;i++){before.tick(a,()=>.5,.25);after.tick(b,()=>.5,.25);}
 assert.deepEqual(plain(a),plain(b),e.id+' battle parity after 2 seconds');
 count++;
}
console.log('PASS '+count+' actual elite encounters: pure preview matches live HP, exact serialised-state parity');
