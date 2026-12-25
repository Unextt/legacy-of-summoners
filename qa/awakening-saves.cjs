'use strict';
const {GAME,loadEngine,fixture,protectedState,T,get}=require('./merge-pwa-fixture.cjs');
const assert=require('node:assert/strict'),fs=require('fs');
const A=loadEngine(get('ca6366098a64e29a288fdd70aa8c53680a6002aa')),B=loadEngine(fs.readFileSync(GAME));
const plain=x=>JSON.parse(JSON.stringify(x));
let count=0;
for(let lv=1;lv<=150;lv++){
 const s=A.fresh("Проверка "+lv,Object.keys(A.races)[lv%3]);s.lv=lv;
 const raw=JSON.stringify(s),a=A.load(raw),b=B.load(raw);assert(a&&b);assert.deepEqual(plain(a),plain(b));
}
for(const [path,p]of Object.entries(A.paths))for(const spec of p.specs){
 const s=fixture(A,path,spec,Object.keys(A.races)[count%3],count++,28);
 const raw=JSON.stringify(s),a=A.load(raw),b=B.load(raw);assert(a&&b);
 assert.deepEqual(plain(a),plain(b));assert.deepEqual(protectedState(B.load(JSON.stringify(b))),protectedState(a));
 for(const bad of [raw.slice(0,-10),JSON.stringify({...s,gold:-1})])assert.equal(B.load(bad),null);
 assert(B.startOfflineHunt(b,'eternalknight').ok);B.checkpoint(b,T);
 let seed=5;const rng=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 assert.equal(B.settleOffline(b,T+65000,rng).elapsed,65);
 const q=B.load(JSON.stringify(b));assert(q);const before=JSON.stringify(q);assert.equal(B.settleOffline(q,T+65000,rng),null);assert.equal(JSON.stringify(q),before);
}
assert.equal(count,15);
console.log("PASS 150 levels, rich saves",count,"28 pets each, 65 sec offline settle after restart once");
