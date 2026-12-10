'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildAwaken2}=require('./awaken2-prototype.cjs'),A=require('./awaken1-model.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
const script=buildAwaken2(source).match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1].replace('return {aw,awQuote','return {damageEnemy,damageHero,growthAsPet,aw,awQuote');
const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);const G=c.G;
function setup(race,slot,stat){const s=G.fresh('Awakening',race);s.lv=150;s.path='warrior';s.spec='guardian';s.jlv=40;const k=Object.keys(G.gear).find(id=>G.gear[id].slot===slot&&G.gear[id].rank===7&&!G.gear[id].dropOnly),id=G.grantGear(s,k);s.items[id].plus=10;assert(G.equip(s,id));s.hp=G.maxHp(s)*.4;return {s,id};}
const rows=[];
for(const race of Object.keys(G.races)){
 const a=setup(race,'weapon','lifesteal'),b=setup(race,'weapon','lifesteal');b.s.items[b.id].awaken={lines:[{stat:'lifesteal',quality:3,value:100}],spent:50000,pending:null};
 for(const x of [a,b]){assert(G.start(x.s,'rat'));x.s.fight.hp=1000000;x.s.fight.heroNext=x.s.fight.enemyNext=1000;}
 const hp=b.s.hp;G.damageEnemy(b.s,1000,true,()=>.99,'pet');assert.equal(b.s.hp,hp);G.growthAsPet(b.s,()=>G.damageEnemy(b.s,1000,true,()=>.99));assert.equal(b.s.hp,hp);
 G.damageEnemy(b.s,1000,true,()=>.99);assert(b.s.hp>hp);for(let i=0;i<20;i++)G.damageEnemy(b.s,1000,true,()=>.99);assert(b.s.hp-hp<=G.maxHp(b.s)*.003+1e-8);
 rows.push({race,lifesteal:b.s.hp-hp,cap:G.maxHp(b.s)*.003});
 const x=setup(race,'armor','guard'),y=setup(race,'armor','guard');y.s.items[y.id].awaken={lines:[{stat:'guard',quality:3,value:4}],spent:50000,pending:null};
 for(const t of [x,y]){t.s.hp=G.maxHp(t.s);assert(G.start(t.s,'rat'));}
 const ordinary=[G.damageHero(x.s,1000,false,true),G.damageHero(y.s,1000,false,true)],heavy=[G.damageHero(x.s,1000,false,false),G.damageHero(y.s,1000,false,false)];assert(ordinary[1]<ordinary[0]);assert.equal(heavy[0],heavy[1]);rows.push({race,ordinary,heavy});
}
console.log(JSON.stringify({scenarios:rows.length,rows}));fs.writeFileSync('awaken2-damage.json',JSON.stringify(rows));
