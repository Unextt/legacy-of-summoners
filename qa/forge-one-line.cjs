'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const {GAME,loadEngine,get}=require('./merge-pwa-fixture.cjs');
const head=process.env.FORGE_ONE_BASE||cp.execFileSync('git',['log','--format=%H','--fixed-strings','--grep=Guarantee stronger named Rift equipment and endgame drops','-1'],{encoding:'utf8'}).trim();
const A=loadEngine(get(head)),B=loadEngine(fs.readFileSync(GAME));
const previous=process.env.FORGE_FIX_BASE||cp.execFileSync('git',['log','--format=%H','--fixed-strings','--grep=Limit all equipment reforging to one paid line','-1'],{encoding:'utf8'}).trim();
const P=loadEngine(get(previous));
const plain=x=>JSON.parse(JSON.stringify(x));
const restore=(G,s)=>{const a=G.load(JSON.stringify(s));assert(a,'save rejected');return a};
function fixture(G,model='void_blade'){
 const s=G.fresh('Single forge QA','shadow');Object.assign(s,{lv:150,gold:100000,cubes:100,armorCubes:100});
 s.rifts.legendMarks=4;
 const id=G.grantGear(s,model),a=s.items[id],g=G.gearFor(id);
 Object.assign(a,{rarity:4,favorite:true,plus:12,grade:4,stones:['ruby']});
 assert(G.Loot32.seedItem(a,g,'single-forge-'+model));
 return {s,id};
}
const omit=(list,index)=>plain(list.filter((_,i)=>i!==index));
for(const [model,index,mode] of [['void_blade',2,'swap'],['void_ring',0,'swap'],['celestial_armor',3,'exact']]){
 const {s:old,id}=fixture(A,model);
 let s=restore(B,old);const L=B.Loot32,initial=plain(s.items[id]),firstKey=L.exactKeys(s,id,index)[0];
 assert(!L.offer(s,id,'all',index,[]));
 const other=index===0?1:0;
 for(const i of [other,index]){
  assert(L.offer(s,id,'roll',i));assert.equal(s.items[id].replaceLine,undefined);
  assert.deepEqual(omit(s.items[id].proposal,i),omit(initial.lines,i));
  assert(L.decide(s,id,false));
 }
 const q=mode==='exact'?L.exactQuote(s,id,index,firstKey):L.quote(s,id,mode,index);
 assert(q);
 const gold=s.gold,material=s[q.mat],marks=s.rifts.legendMarks;
 assert(mode==='exact'?L.exactOffer(s,id,index,firstKey):L.offer(s,id,mode,index));
 assert.equal(s.gold,gold-q.gold);assert.equal(s[q.mat],material-q.count);
 assert.equal(s.rifts.legendMarks,marks-(q.marks??0));
 assert.equal(s.items[id].replaceLine,index);
 assert.deepEqual(omit(s.items[id].proposal,index),omit(initial.lines,index));
 assert.deepEqual(plain(s.items[id].lines),initial.lines);
 const tampered=plain(s),bad=tampered.items[id].proposal[other];bad.roll=bad.roll===100?99:100;
 assert(!B.load(JSON.stringify(tampered)),'new replacement cannot change two lines');
 s=restore(B,s);assert(L.decide(s,id,false));assert.deepEqual(plain(s.items[id].lines),initial.lines);
 assert.equal(s.items[id].replaceLine,index);
 s=restore(B,s);
 for(const i of [0,1,2,3].filter(i=>i!==index)){
  const snapshot=JSON.stringify(s);
  for(const m of ['all','swap'])assert(!L.offer(s,id,m,i));
  assert.equal(L.exactKeys(s,id,i).length,0);
  assert(!L.exactOffer(s,id,i,firstKey));
  assert.equal(JSON.stringify(s),snapshot);
  assert(L.offer(s,id,'roll',i));assert.equal(s.items[id].proposal[i].key,s.items[id].lines[i].key);
  s=restore(B,s);assert(L.decide(s,id,false));assert.equal(s.items[id].replaceLine,index);
 }
 assert(L.offer(s,id,'roll',other));assert(L.decide(s,id,true));assert(!L.decide(s,id,true));
 assert.deepEqual(omit(s.items[id].lines,other),omit(initial.lines,other));
 assert.equal(restore(B,s).items[id].replaceLine,index);
}
for(const mode of ['roll','swap','exact'])for(const keepPending of [true,false]){
 const {s,id}=fixture(P),index=2,LP=P.Loot32;
 assert(mode==='exact'?LP.exactOffer(s,id,index,LP.exactKeys(s,id,index)[0]):LP.offer(s,id,mode,index));
 assert.equal(s.items[id].reforgeLine,index);
 if(!keepPending)assert(LP.decide(s,id,true));
 const old=plain(s.items[id]),moved=restore(B,s);
 assert.equal(moved.items[id].reforgeLine,undefined);
 assert.equal(moved.items[id].replaceLine,keepPending&&mode!=='roll'?index:undefined);
 for(const key of ['lines','proposal','temper','plus','stones'])assert.deepEqual(moved.items[id][key]&&plain(moved.items[id][key]),old[key]);
 assert.equal(moved.gold,s.gold);assert.equal(moved.cubes,s.cubes);
 if(keepPending)assert(B.Loot32.decide(moved,id,true));
 assert(B.Loot32.quote(moved,id,'roll',0),'old lock must not block values');
}
for(const legacy of [false,true])for(const accept of [false,true]){
 const {s,id}=fixture(A),L=A.Loot32;
 if(legacy){const a=s.items[id];delete a.lines;delete a.temper;a.affix='fierce';a.mastery={};}
 assert(L.offer(s,id,'all',0,[]));
 const offer=plain(s.items[id].proposal),before=s.items[id].lines&&plain(s.items[id].lines),paid=plain([s.gold,s.cubes,s.armorCubes]);
 const q=restore(B,s);assert.deepEqual(plain(q.items[id].proposal),offer);
 assert(B.Loot32.decide(q,id,accept));assert.deepEqual(plain([q.gold,q.cubes,q.armorCubes]),paid);
 assert.equal(q.items[id].replaceLine,undefined);
 assert.deepEqual(q.items[id].lines&&plain(q.items[id].lines),accept?offer:before);
 assert(!B.Loot32.decide(q,id,accept));
}
console.log('PASS: type-only lock across swap and exact, free value retries, previous locks migrate, paid offers preserved');
