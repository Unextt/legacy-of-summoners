'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildAwaken3}=require('./awaken3-prototype.cjs'),{buildDev3d}=require('./dev3d-prototype.cjs'),A=require('./awaken1-model.cjs'),D=require('./awaken2-directed.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8'),json=x=>JSON.stringify(x);
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const G=load(buildAwaken3(source)),B=load(source),rows=[];
for(const slot of Object.keys(A.pools))for(const plus of [10,15,20])for(const lv of [50,100,150]){
 const s=G.fresh('Transfer','wild');s.lv=lv;s.gold=10000000;
 const k=Object.keys(G.gear).filter(k=>G.gear[k].slot===slot&&G.gear[k].lv<=lv&&!G.gear[k].dropOnly).sort((a,b)=>G.gear[b].rank-G.gear[a].rank)[0];const from=G.grantGear(s,k),to=G.grantGear(s,k);assert(from&&to&&from!==to);const a=s.items[from],b=s.items[to];a.plus=plus;
 assert(G.awTransact(s,from,'unlock',[],()=>.1,'M'));const saved=json(a.awaken.lines),spent=a.awaken.spent;
 assert(G.awTransact(s,from,'reroll',[],()=>.8,'M'));assert(!G.transfer(s,from,to));assert(!G.canSellGear(s,from));assert(!G.salvageQuote(s,from));assert(!G.enchant(s,from,()=>0,true));assert(G.awDecide(s,from,false));
 assert(G.equip(s,to));const q=G.transferQuote(s,from,to);assert(q);const g0=s.gold;assert(G.transfer(s,from,to));assert.equal(s.gold,g0-q.gold);assert.equal(a.plus,0);assert.equal(b.plus,plus);assert.equal(json(a.awaken.lines),saved);assert.equal(b.awaken,undefined);
 const z=G.load(json(s));assert(z);assert.equal(json(z.items[from].awaken.lines),saved);assert.equal(z.items[to].awaken,undefined);assert(Object.values(G.aw(z)).every(x=>x===0));assert(G.equip(z,from));assert(Object.values(G.aw(z)).every(x=>x===0));
 // Restore the original item's enchantment by moving it back, keeping both items distinct.
 assert(G.transfer(z,to,from));assert.equal(z.items[from].plus,plus);assert.equal(json(z.items[from].awaken.lines),saved);assert(Object.values(G.aw(z)).some(x=>x>0));
 rows.push({slot,plus,lv,spent,transfer:q.gold});
}
 // Check old save normalization and pending result persists exactly once (old runtime is not an atomic rollback).
let legacy=0;for(let v=1;v<=9;v++)for(const race of Object.keys(G.races)){
 const s=B.fresh('Legacy',race);s.version=v;s.lv=v<8?10:v===8?50:150;s.gold=1234567;s.jp=7777;s.crystals=99;const old=B.load(json(s)),z=G.load(json(s));assert(old&&z);const copy=JSON.parse(json(z));delete copy.growthMastery;assert.equal(json(copy),json(old));legacy++;
}
console.log(JSON.stringify({transfers:rows.length,legacy,rows}));fs.writeFileSync('awaken3-transfer.json',json({rows,legacy}));
