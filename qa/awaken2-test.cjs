'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {buildAwaken2}=require('./awaken2-prototype.cjs'),{buildDev3d}=require('./dev3d-prototype.cjs'),A=require('./awaken1-model.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const G=load(buildAwaken2(source)),B=load(buildDev3d(source)),json=x=>JSON.stringify(x),checks=[];
function setup(slot,stat){const s=G.fresh('Awakening','wild');s.lv=150;s.path='warrior';s.spec='ravager';s.jlv=40;s.gold=1000000;const k=Object.keys(G.gear).find(id=>G.gear[id].slot===slot&&G.gear[id].rank===7&&!G.gear[id].dropOnly),id=G.grantGear(s,k);s.items[id].plus=10;assert(G.equip(s,id));s.hp=G.maxHp(s);s.mp=G.maxMp(s);return {s,id};}
for(const [slot,pool] of Object.entries(A.pools))for(const stat of pool){
 const {s,id}=setup(slot,stat);const before=G.load(json(s));assert(before);assert.equal(json(before),json(B.load(json(s))));s.items[id].awaken={lines:[{stat,quality:3,value:A.ranges[stat][3]}],spent:50000,pending:null};const z=G.load(json(s));assert(z);assert.equal(json(z.items[id].awaken),json(s.items[id].awaken));
 const get={attackSpeed:x=>G.combatTraits(x).attackSpeed,castSpeed:x=>G.combatTraits(x).castSpeed,critDamage:x=>G.stats(x).critMult,petPower:x=>G.petPower(x),hpRegen:x=>G.growthRegenRates(x).hp,mpRegen:x=>G.growthRegenRates(x).mp,maxHp:x=>G.maxHp(x),maxMp:x=>G.maxMp(x),accuracy:x=>G.combatTraits(x).accuracy,evasion:x=>G.combatTraits(x).evasion,resist:x=>G.stats(x).resist,lifesteal:x=>G.aw(x).lifesteal,guard:x=>G.aw(x).guard}[stat];
 const old=get(before),next=get(z);assert(next>old,stat+' '+old+' '+next);z.items[id].plus=9;assert.equal(G.aw(z)[stat],0);z.items[id].plus=10;z.items[id].broken=true;assert.equal(G.aw(z)[stat],0);z.items[id].broken=false;
 z.items[id].awaken.lines[0].value=99999;assert.equal(G.load(json(z)),null);
 checks.push({slot,stat,old,next});
}
// Preview/accept survives roundtrip; debit happens before the preview and cannot repeat while pending.
const {s,id}=setup('weapon','attackSpeed');assert(G.awTransact(s,id,'unlock',[],()=>.1,'M'));const gold=s.gold;assert(G.awTransact(s,id,'reroll',[],()=>.9,'M'));const pending=G.load(json(s));assert(pending);assert.equal(pending.gold,gold-30000);assert(!G.awTransact(pending,id,'reroll',[],()=>.1,'M'));assert(G.awDecide(pending,id,true));assert(!G.awDecide(pending,id,true));
console.log(JSON.stringify({scenarios:checks.length,checks,pendingRoundtrip:true}));fs.writeFileSync('awaken2-effects.json',JSON.stringify(checks));
