import assert from 'node:assert/strict';
import {Game as G} from '../src/core/game.mjs';
const L=G.Loot32, copy=x=>JSON.parse(JSON.stringify(x));
const integrated=Object.hasOwn(G.Rifts.blank(),'legendMarks');
const costs=(s,id)=>[s.gold,s.cubes,s.armorCubes,s.rifts.legendMarks,s.items[id].temper];
function fixture(model='void_blade',marks=4){
 const s=G.fresh('Exact Rift QA');
 Object.assign(s,{lv:150,gold:10000,cubes:30,armorCubes:30});
 s.rifts.legendMarks=marks;
 const id=G.grantGear(s,model),a=s.items[id],g=G.gearFor(id);
 Object.assign(a,{rarity:4,favorite:true,plus:12,grade:4,stones:['ruby']});
 if(g.slot==='weapon')a.awaken={lines:[{stat:'critDamage',value:8,quality:3},{stat:'lifesteal',value:80,quality:3}],spent:120000,pending:null};
 assert(L.seedItem(a,g,'exact-'+model));
 if(!integrated){
  // The predecessor lacks the Rift agent's save field. The isolated suite
  // checks old offer-format restoration and the wallet test needs integration.
  assert(process.argv.includes('--isolated'),'rerun against merged Rift wallet after integration');
 }
 return [s,id];
}
function reload(s){
 const t=G.load(JSON.stringify(s));assert(t,'valid paid proposal survives decoder');
 if(!integrated)t.rifts.legendMarks=s.rifts.legendMarks; // fixture-only compatibility
 return t;
}
for(const model of ['void_blade','void_ring','celestial_armor']){
 let [s,id]=fixture(model);
 const index=2,initial=copy(s.items[id]),g=G.gearFor(id),keys=L.exactKeys(s,id,index),k=keys.at(-1);
 assert(keys.length&&keys.every(x=>!initial.lines.some(l=>l.key===x)&&x!==g.profile&&L.pools[g.slot].includes(x)));
 assert.deepEqual(L.exactQuote(s,id,index,k),{...L.quote(s,id,'swap',index),marks:2});
 assert.equal(L.exactQuote(s,id,index,initial.lines[index].key),null);
 assert.equal(L.exactQuote(s,id,index,'not_a_property'),null);
 for(const wrong of [-1,initial.lines.length,'2',undefined,NaN])assert(!L.exactOffer(s,id,wrong,k));
 const start=costs(s,id),q=L.exactQuote(s,id,index,k);
 assert(L.exactOffer(s,id,index,k));
 const paid=[start[0]-q.gold,start[1]-(q.mat==='cubes'?q.count:0),start[2]-(q.mat==='armorCubes'?q.count:0),2,start[4]+1];
 assert.deepEqual(costs(s,id),paid);
 const offer=copy(s.items[id].proposal);
 assert.equal(offer[index].key,k);assert(offer[index].roll>=60&&offer[index].roll<=100);
 assert.deepEqual(s.items[id].lines,initial.lines);
 for(const j of [0,1,3])assert.deepEqual(offer[j],initial.lines[j]);
 assert(!L.exactOffer(s,id,index,k));assert.deepEqual(costs(s,id),paid);
 s=reload(s);assert.deepEqual(costs(s,id),paid);assert.deepEqual(s.items[id].proposal,offer);
 assert(!L.exactOffer(s,id,index,k));assert(L.decide(s,id,false));
 assert(!s.items[id].proposal);assert.deepEqual(costs(s,id),paid);
 assert.deepEqual(s.items[id].lines,initial.lines);
 s=reload(s);assert.equal(s.rifts.legendMarks,2);
 const second=L.exactQuote(s,id,index,k);assert(L.exactOffer(s,id,index,k));const accepted=copy(s.items[id].proposal);
 const paidAgain=[paid[0]-second.gold,paid[1]-(second.mat==='cubes'?second.count:0),paid[2]-(second.mat==='armorCubes'?second.count:0),0,paid[4]+1];
 assert.deepEqual(costs(s,id),paidAgain);
 assert(L.decide(s,id,true));assert(!L.decide(s,id,true));assert(!L.exactOffer(s,id,index,k));
 assert.deepEqual(s.items[id],{...initial,lines:accepted,temper:2,replaceLine:index});
 assert.deepEqual(costs(reload(s),id),paidAgain);
}
for(const [what,edit] of [
 ['no marks',s=>s.rifts.legendMarks=1],['invalid marks',s=>s.rifts.legendMarks=5],['no gold',s=>s.gold=0],['no cubes',s=>s.cubes=0],
 ['broken',(s,id)=>s.items[id].broken=true],['fight',s=>s.fight={}],['run',s=>s.run={}],['unowned',(s,id)=>s.owned=s.owned.filter(v=>v!==id)],
 ['overlapping awakening',(s,id)=>s.items[id].awaken.pending={lines:copy(s.items[id].awaken.lines),cost:1}],
 ['old affix',(s,id)=>{delete s.items[id].lines;s.items[id].affix='fierce';delete s.items[id].temper;}]
]){
 const [s,id]=fixture(),k=L.exactKeys(s,id,0)[0];edit(s,id);const prior=copy(s);
 assert(!L.exactOffer(s,id,0,k),what);assert.deepEqual(s,prior,what);
}
{
 const [s,id]=fixture('abyss_blade');assert(G.gearFor(id).lv<135);
 assert.deepEqual(L.exactKeys(s,id,0),[]);assert(L.offer(s,id,'swap',0));assert.equal(s.rifts.legendMarks,4);assert(L.decide(s,id,true));
}
console.log('PASS exact forge: 3 slots, one line, two marks, old price/range/proposal, rejected attempts, no refunds/no duplicate payment, preserved upgrades, standard swap unaffected; Rift wallet restore='+integrated);
