import assert from 'node:assert/strict';
import { Aura } from '../src/items/aura.mjs';
let n=0;
const ok=x=>{assert.ok(x);n++};
const a=Aura.blank();
ok(Object.keys(Aura.catalog).length===22);
ok(Aura.restore(undefined).chests===0);
ok(Aura.restore({...a,owned:['fake']})===null);
for(const m of Object.values(Aura.catalog)){
 const z=Aura.blank();z.owned.push(m.id);
 if(m.source==='chest'){
  ok(Aura.equip(z,m.id));ok(Aura.factor(z,m.stat)===1+m.pct/100);
  ok(Aura.factor(z,m.stat==='xp'?'gold':'xp')===1);ok(!Aura.equip(z,m.id,true));
 }else{ok(Aura.equip(z,m.id,true));ok(!Aura.equip(z,m.id));ok(Aura.factor(z,'xp')===1);}
 ok(JSON.stringify(Aura.restore(z))===JSON.stringify(z));
}
for(const [k,v] of Object.entries(Aura.chest.drop)){
 const z=Aura.blank();ok(Aura.drop(z,k,50,50,false,v/2));ok(!Aura.drop(z,k,50,50,false,v));
 ok(!Aura.drop(z,k,50,50,true,0));ok(!Aura.drop(z,k,50,10,false,0));
}
for(let i=0;i<1000;i++){
 const z=Aura.blank();z.chests=1;z.pity=39;const r=Aura.open(z,i/1000,.5);
 ok(r.tier>=2&&z.pity===0&&z.chests===0&&!!Aura.restore(z));
}
a.chests=2;const first=Aura.open(a,0,0),second=Aura.open(a,0,0);
ok(!first.duplicate&&second.duplicate&&a.dust===1&&a.owned.length===1);
ok(!Aura.open(a,0,0));ok(!Aura.open(a,NaN,0));ok(Aura.restore({...a,worn:'arena1'})===null);
const tiers=[100,800,1000,1200,1400,1600,1800,2000,2300,2600].map((min,i)=>({min,id:i+1}));
ok(Aura.syncArena(a,{seq:1,rating:1000,history:[]},tiers).length===0);
ok(Aura.syncArena(a,{seq:2,rating:1000,history:[]},tiers).length===3);
ok(Aura.syncArena(a,{seq:4,rating:900,history:[[0,0,0,0,0,0,2600]]},tiers).length===7);
ok(Aura.syncArena(a,{seq:5,rating:800,history:[]},tiers).length===0);ok(a.owned.includes('arena10'));
console.log('AURA.1: '+n+' checks PASS');
