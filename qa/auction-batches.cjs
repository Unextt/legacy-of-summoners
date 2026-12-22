'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict');
const src=fs.readFileSync('summoners-v010c-demo.html','utf8'),mod={exports:{}};
new Function('module',src.match(/<script>([\s\S]*?)<\/script>/)[1])(mod);
const G=mod.exports,t=1796900000000,make=()=>{const s=G.fresh('Аукцион');s.gold=100000;s.cubes=3000;G.checkpoint(s,t);return s;};
const load=s=>{const x=G.load(JSON.stringify(s));assert(x);return x},copy=x=>JSON.parse(JSON.stringify(x));
let s=make(),before=copy(s.worldEconomy.rows),gold=s.gold;
assert(G.marketPost(s,'cubes',100,171));const l=s.listings[0];assert.equal(l.qty,171);assert.equal(l.price,7695);assert.equal(l.due,180);assert.equal(s.cubes,2829);assert.equal(s.gold,gold-Math.ceil(l.price*.05));assert(s.worldEconomy.reservations.length>1);assert.equal(s.worldEconomy.reservations.reduce((n,a)=>n+(a[4]??1),0),171);
s=load(s);assert(G.marketCancel(s,l.id));assert.equal(s.cubes,3000);assert.deepEqual(s.worldEconomy.rows,before);assert(!G.marketCancel(s,l.id));load(s);
assert(G.marketPost(s,'cubes',100,171));s=load(s);const bad=copy(s);bad.worldEconomy.reservations.pop();assert.equal(G.load(JSON.stringify(bad)),null);
const r=G.settleOffline(s,t+179000,()=>.5);assert(r);assert.equal(s.listings.length,1);assert.equal(s.marketIncome,0);s=load(s);G.settleOffline(s,t+180000,()=>.5);assert.equal(s.listings.length,0);assert.equal(s.marketIncome,l.price-Math.ceil(l.price*.05));assert.equal(s.worldEconomy.rows.reduce((n,a,i)=>n+a[4]-before[i][4],0),171);assert.equal(s.worldEconomy.reservations.length,0);const income=s.marketIncome;assert(G.marketCollect(s));assert(!G.marketCollect(s));s=load(s);G.settleOffline(s,t+240000,()=>.5);assert.equal(s.marketIncome,0);assert.equal(s.gold,gold-2*Math.ceil(l.price*.05)+income);
s=make();for(let i=0;i<30;i++)assert(G.marketPost(s,'cubes',100,2));assert.equal(s.listings.length,30);const state=JSON.stringify(s);assert(!G.marketPost(s,'cubes',100,1));assert.equal(JSON.stringify(s),state);s=load(s);assert(G.marketCancel(s,s.listings[0].id));assert(G.marketPost(s,'cubes',100,1));load(s);
s=make();for(const n of [undefined,0,-1,1.5,NaN,Infinity,3001]){if(n===undefined)continue;const state=JSON.stringify(s);assert(!G.marketPost(s,'cubes',100,n));assert.equal(JSON.stringify(s),state);}
// Old serialized lots have no qty and preserve their original 30/75/180-second clock.
for(const [rate,seconds] of [[70,30],[85,75],[100,180]]){
 s=make();const price=Math.floor(G.tradeGoods.cubes.base*rate/100);
 assert(G.marketPost(s,'cubes',rate));assert.equal(s.listings[0].qty,1);assert.equal(s.listings[0].price,price);assert.equal(s.listings[0].due-s.marketTime,180);
 delete s.listings[0].qty;s.listings[0].due=seconds;s=load(s);
 G.settleOffline(s,t+(seconds-1)*1000,()=>.5);assert.equal(s.listings.length,1);assert.equal(s.marketIncome,0);s=load(s);
 G.settleOffline(s,t+seconds*1000,()=>.5);assert.equal(s.listings.length,0);assert.equal(s.marketIncome,price-Math.ceil(price*.05));
 const balance=s.gold;assert(G.marketCollect(s));assert.equal(s.gold,balance+price-Math.ceil(price*.05));assert(!G.marketCollect(s));
 s=load(s);G.settleOffline(s,t+(seconds+60)*1000,()=>.5);assert.equal(s.marketIncome,0);
}
s=make();assert(G.marketPost(s,'cubes'));assert.equal(s.listings[0].rate,100);assert.equal(s.listings[0].qty,1);assert.equal(s.listings[0].due-s.marketTime,180);
console.log('PASS batch escrow, restore, cancel, expiry exactly once, 30 cap, invalid qty, legacy 30/75/180s and direct rates');
