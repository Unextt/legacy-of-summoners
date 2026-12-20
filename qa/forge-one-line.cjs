'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),cp=require('node:child_process');
const {GAME,loadEngine,get}=require('./merge-pwa-fixture.cjs');
const head=process.env.FORGE_ONE_BASE||cp.execFileSync('git',['log','--format=%H','--fixed-strings','--grep=Guarantee stronger named Rift equipment and endgame drops','-1'],{encoding:'utf8'}).trim();
const A=loadEngine(get(head)),B=loadEngine(fs.readFileSync(GAME));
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
for(const [model,index,mode] of [['void_blade',2,'roll'],['void_ring',0,'swap'],['celestial_armor',3,'exact']]){
 const {s:old,id}=fixture(A,model);
 let s=restore(B,old);const L=B.Loot32,initial=plain(s.items[id]),firstKey=L.exactKeys(s,id,index)[0];
 assert.deepEqual(plain(s.items[id]),initial);
 assert(!L.quote(s,id,'all',index,[]));assert(!L.offer(s,id,'all',index,[]));
 const cmp=plain(s);s.gold=0;assert(!L.offer(s,id,'roll',index));assert.equal(s.items[id].reforgeLine,undefined);s.gold=cmp.gold;
 const q=mode==='exact'?L.exactQuote(s,id,index,firstKey):L.quote(s,id,mode,index);
 assert(q);
 const gold=s.gold,material=s[q.mat],marks=s.rifts.legendMarks;
 assert(mode==='exact'?L.exactOffer(s,id,index,firstKey):L.offer(s,id,mode,index));
 assert.equal(s.gold,gold-q.gold);assert.equal(s[q.mat],material-q.count);
 assert.equal(s.rifts.legendMarks,marks-(q.marks??0));
 assert.equal(s.items[id].reforgeLine,index);
 assert.deepEqual(omit(s.items[id].proposal,index),omit(initial.lines,index));
 assert.deepEqual(plain(s.items[id].lines),initial.lines);
 const tampered=plain(s),bad=tampered.items[id].proposal[index===0?1:0];bad.roll=bad.roll===100?99:100;
 assert(!B.load(JSON.stringify(tampered)),'invalid second line should not validate');
 s=restore(B,s);assert(L.decide(s,id,false));assert.deepEqual(plain(s.items[id].lines),initial.lines);
 assert.equal(s.items[id].reforgeLine,index);
 s=restore(B,s);
 for(const other of [0,1,2,3].filter(i=>i!==index)){
  const snapshot=JSON.stringify(s);
  for(const m of ['all','roll','swap'])assert(!L.offer(s,id,m,other));
  assert.equal(L.exactKeys(s,id,other).length,0);
  assert(!L.exactOffer(s,id,other,firstKey));
  assert.equal(JSON.stringify(s),snapshot);
 }
 assert(L.offer(s,id,'roll',index));
 assert(L.decide(s,id,true));assert(!L.decide(s,id,true));
 assert.deepEqual(omit(s.items[id].lines,index),omit(initial.lines,index));
 assert.deepEqual({...plain(s.items[id]),lines:initial.lines,temper:0,reforgeLine:undefined},{...initial,reforgeLine:undefined});
 assert.equal(restore(B,s).items[id].reforgeLine,index);
}
for(const legacy of [false,true])for(const accept of [false,true]){
 const {s,id}=fixture(A),L=A.Loot32;
 if(legacy){const a=s.items[id];delete a.lines;delete a.temper;a.affix='fierce';a.mastery={};}
 assert(L.offer(s,id,'all',0,[]));
 const offer=plain(s.items[id].proposal),before=s.items[id].lines&&plain(s.items[id].lines),paid=plain([s.gold,s.cubes,s.armorCubes]);
 const q=restore(B,s);assert.deepEqual(plain(q.items[id].proposal),offer);
 assert(B.Loot32.decide(q,id,accept));assert.deepEqual(plain([q.gold,q.cubes,q.armorCubes]),paid);
 assert.equal(q.items[id].reforgeLine,undefined);
 assert.deepEqual(q.items[id].lines&&plain(q.items[id].lines),accept?offer:before);
 assert(!B.Loot32.decide(q,id,accept));
}
console.log('PASS: shared lock across both ordinary modes and exact, repeat/decline/reload, no extra charges, paid bulk-save migration');
