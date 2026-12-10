'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {buildGrowthDev2}=require('./growth-dev2.cjs');
const source=fs.readFileSync('summoners-v010c-demo.html','utf8');
assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b');
function load(html){const script=html.match(/<script>(\/\* Legacy of Summoners[\s\S]*?)<\/script>/)[1];const c=vm.createContext({Date:class extends Date{static now(){return 1796900000000}}});vm.runInContext(script+'\n globalThis.G=Game;',c);return c.G;}
const mode=process.argv[2]||'B',B=load(source),G=load(buildGrowthDev2(source,mode)),json=x=>JSON.stringify(x);
function rng(seed){let n=seed>>>0;return ()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/4294967296);}
const pools={weapon:['attackSpeed','castSpeed'],ring:['attackSpeed','castSpeed'],armor:[],head:['castSpeed'],feet:['attackSpeed'],belt:['castSpeed']};
function make(M,race,path,spec,lv,tier,pet){const s=M.fresh('QA',race);s.lv=lv;s.path=path;s.spec=spec;s.jlv=path?40:10;s.jp=30000;s.gold=10000;s.potions=3;s.bosses=M.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 const stat=path==='mage'?'castSpeed':'attackSpeed',q=[0,2,4][tier],plus=[0,4,8][tier];
 for(const slot of Object.keys(M.slots)){const choices=Object.entries(M.gear).filter(([id,g])=>g.slot===slot&&g.lv<=lv&&!g.dropOnly).sort((a,b)=>b[1].rank-a[1].rank||b[1].lv-a[1].lv||a[0].localeCompare(b[0]));if(!choices.length)continue;const [k,g]=choices[tier===0?Math.min(2,choices.length-1):0];const id=M.grantGear(s,k);assert(id);s.items[id].rarity=q;s.items[id].mastery=q&&pools[slot].includes(stat)?{[stat]:q}:{};if(['weapon','armor','head','feet'].includes(slot))s.items[id].plus=plus;assert(M.equip(s,id));}
 for(const k of Object.keys(M.skills))if(M.canLearn(s,k))s.skill[k]=[1,3,5][tier];
 if(pet){const id=M.grantPet(s,pet),p=s.pets[id];p.lv=Math.max(1,Math.floor(lv*[.6,.8,1][tier]));p.stage=p.lv>115?3:p.lv>60?2:1;p.plus=tier;p.training={power:tier,skill:tier,unity:tier};p.gear={weapon:tier,armor:tier};assert(M.assignPet(s,id,'active'));}
 if(M.growthCatalog){for(const k of Object.keys(M.growthCatalog))for(let i=0;i<tier+1;i++)if(tier>0)M.growthTrain(s,k);}
 s.hp=M.maxHp(s);s.mp=M.maxMp(s);assert(M.load(json(s)),'valid profile '+[race,path,spec,lv,tier,pet]);return s;}
function enemy(lv,boss){return B.enemies.filter(e=>!e.dungeonOnly&&!!e.boss===boss&&B.zones[e.zone].lv<=lv).sort((a,b)=>Math.abs(a.lv-lv)-Math.abs(b.lv-lv))[0];}
function policy(M,s,r){const f=s.fight;if(s.hp/M.maxHp(s)<.35)M.potion(s);if(s.activePet&&s.petMode==='manual'&&f.petCd<=0&&(f.telegraph>0||s.hp/M.maxHp(s)<.65))M.petCast(s,r);if(s.fight!==f||f.casting)return;const keys=[...(f.telegraph>0?['stun']:[]),...(s.hp/M.maxHp(s)<.6?['drain','renewal','spiritward']:[]),...(s.hp/M.maxHp(s)<.8?['ward','bastion']:[]),...(s.race==='wild'||!f.effects.weak?['curse']:[]),...Object.keys(M.skills).filter(k=>!['bolt','drain','curse','ward','stun','renewal','spiritward','bastion'].includes(k)&&s.skill[k]),'bolt'];for(const k of keys)if(M.cast(s,k,r))break;}
function fight(M,race,path,spec,lv,tier,pet,e,seed){const s=make(M,race,path,spec,lv,tier,pet);const r=rng(seed),hp0=s.hp,mp0=s.mp;let time=0;assert(M.start(s,e.id));s.petMode='manual';for(;time<150&&s.fight;time+=.25){policy(M,s,r);M.tick(s,r,.25);}return {win:s.kills>0,timeout:!!s.fight,time,hp:s.hp/hp0,mp:s.mp/mp0,gold:s.gold-10000,jp:s.jp,potions:s.potions};}




const {buildDev3c}=require('./dev3c-prototype.cjs');
const K=load(buildDev3c(source)),I=load(buildDev3c(source,{identity:true})),S=load(buildDev3c(source,{burst:true,scale:3})),N=load(buildDev3c(source,{scale:3}));
function run(M,race,path,spec,lv,tier,pet,e,seed,auto=false){const s=make(M,race,path,spec,lv,tier,pet);const r=rng(seed);let time=0,bursts=0,peak=0,active=false,hits=0,burstHits=0,burstTime=0;assert(M.start(s,e.id));s.petMode='manual';M.vfxObserve(s,true);for(;time<150&&s.fight;time+=.25){const f=s.fight,a=f.burstLeft>0;if(a&&!active)bursts++;active=a;if(a)burstTime+=.25;peak=Math.max(peak,M.combatTraits(s).attackSpeed);if(auto){if(s.hp/M.maxHp(s)<.35)M.potion(s);if(f.telegraph>0)M.cast(s,'stun',r);}else policy(M,s,r);M.tick(s,r,.25);const count=M.vfxDrain(s).filter(x=>x.type==='hit'&&x.source==='hero'&&!x.skillId).length;hits+=count;if(a)burstHits+=count;}return {win:s.kills>0,timeout:!!s.fight,time,hp:s.hp/M.maxHp(s),mp:s.mp/M.maxMp(s),gold:s.gold-10000,potions:s.potions,bursts,peak,hits,burstHits,burstTime};}
const rows=[],speed=[];
let i=0;
for(const race of Object.keys(B.races))for(const [path,p] of Object.entries(B.paths))for(const spec of p.specs)for(const lv of [100,150])for(const tier of [1,2]){const pet=tier===1?'wolf':path==='summoner'?'mistlynx':'fairy';const e=enemy(lv,true),seed=35119+i++;rows.push({race,path,spec,lv,tier,base:run(B,race,path,spec,lv,tier,pet,e,seed),W7:run(K,race,path,spec,lv,tier,pet,e,seed),I:run(I,race,path,spec,lv,tier,pet,e,seed)});}
for(const race of Object.keys(B.races))for(const spec of ['ravager','assassin','ranger'])for(const boss of [false,true])for(const auto of [false,true])for(const seed of [4141,4142]){const e=enemy(150,boss),pet='fairy';speed.push({race,spec,boss,auto,base:run(N,race,'warrior',spec,150,2,pet,e,seed,auto),burst:run(S,race,'warrior',spec,150,2,pet,e,seed,auto)});}
function stats(a,k){const v=a.map(x=>x[k]),w=v.filter(x=>x.win),t=w.map(x=>x.time).sort((a,b)=>a-b);return {n:v.length,wins:w.length,medianWin:t.length?t[Math.floor(t.length/2)]:null,hp:v.reduce((s,x)=>s+x.hp,0)/v.length,potions:v.reduce((s,x)=>s+x.potions,0)};}
const summary={identity:rows.length,races:Object.keys(B.races).map(race=>({race,...Object.fromEntries(['base','W7','I'].map(k=>[k,stats(rows.filter(x=>x.race===race),k)]))})),classes:Object.keys(B.specs).map(spec=>({spec,...Object.fromEntries(['base','W7','I'].map(k=>[k,stats(rows.filter(x=>x.spec===spec),k)]))})),speed:[false,true].flatMap(boss=>[false,true].map(auto=>{const a=speed.filter(x=>x.boss===boss&&x.auto===auto),v=a.map(x=>x.burst);return {boss,auto,base:stats(a,'base'),burst:stats(a,'burst'),activated:v.filter(x=>x.bursts>0).length,bursts:v.reduce((n,x)=>n+x.bursts,0),peak:Math.max(...v.map(x=>x.peak)),burstTime:v.reduce((n,x)=>n+x.burstTime,0),burstHits:v.reduce((n,x)=>n+x.burstHits,0)};}))};
console.log(JSON.stringify(summary));fs.writeFileSync('dev3c-combat.json',JSON.stringify({summary,rows,speed}));
