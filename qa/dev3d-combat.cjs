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




const {buildDev3d}=require('./dev3d-prototype.cjs');const K=load(buildDev3d(source)),rows=[],dungeonRows=[];
function setupAuto(M,s){s.combatAuto={enabled:true,skills:['drain','ward','curse',...Object.keys(M.skills).filter(k=>!['bolt','drain','ward','curse','stun'].includes(k)&&s.skill[k]),'bolt']};s.petMode='auto';}
function fightReal(M,s,r,auto,limit=180){let time=0;for(;time<limit&&s.fight;time+=.25){if(auto){if(s.hp/M.maxHp(s)<.35)M.potion(s);}else policy(M,s,r);M.tick(s,r,.25);}return time;}
function run(M,race,path,spec,lv,tier,pet,e,seed,kind,auto){const s=make(M,race,path,spec,lv,tier,pet),r=rng(seed),hp0=s.hp;const jp0=s.jp;if(auto)setupAuto(M,s);else s.petMode='manual';if(kind==='elite'){s.encounterMeta.pending={kind:'elite',enemy:e.id};assert(M.encounterAccept(s));}else assert(M.start(s,e.id));const time=fightReal(M,s,r,auto);return {win:s.kills>0,timeout:!!s.fight,time,hp:s.hp/hp0,gold:s.gold-10000,jp:s.jp-jp0,potions:s.potions};}
let i=0;
for(const race of Object.keys(B.races))for(const [path,p] of Object.entries(B.paths))for(const spec of p.specs)for(const lv of [100,150])for(const kind of ['elite','boss'])for(const auto of [false,true]){const e=enemy(lv,kind==='boss'),seed=60117+i++,tier=2,pet=path==='summoner'?'mistlynx':'fairy';rows.push({race,path,spec,lv,kind,auto,base:run(B,race,path,spec,lv,tier,pet,e,seed,kind,auto),candidate:run(K,race,path,spec,lv,tier,pet,e,seed,kind,auto)});}
for(const [id,d] of Object.entries(B.dungeons))for(const race of Object.keys(B.races)){
 const path='warrior',spec='guardian',lv=Math.min(150,Math.max(50,d.lv)),seed=70000+i++;
 function dungeon(M){const s=make(M,race,path,spec,lv,2,'fairy'),r=rng(seed);if(d.requires){s.clears[d.requires]=1;s.keys[d.requires]=1;}if(!M.dungeonOpen(s,id))return {skipped:true};assert(M.enterDungeon(s,id));let seconds=0,rooms=0;while(s.run&&rooms<d.rooms.length){assert(M.nextRoom(s));seconds+=fightReal(M,s,r,false,180);rooms++;if(s.fight)break;}return {clear:!!s.clears[id],rooms,time:seconds,hp:s.hp/M.maxHp(s),timeout:!!s.fight};}
 dungeonRows.push({id,race,lv,base:dungeon(B),candidate:dungeon(K)});
}
function stats(a,k){const v=a.map(x=>x[k]),w=v.filter(x=>x.win),t=w.map(x=>x.time).sort((a,b)=>a-b);return {n:v.length,wins:w.length,medianWin:t[Math.floor(t.length/2)]??null,timeouts:v.filter(x=>x.timeout).length};}
const summary={pairs:rows.length,groups:['elite','boss'].flatMap(kind=>[false,true].map(auto=>{const a=rows.filter(x=>x.kind===kind&&x.auto===auto);return {kind,auto,base:stats(a,'base'),candidate:stats(a,'candidate')};})),races:Object.keys(B.races).map(race=>({race,base:stats(rows.filter(x=>x.race===race&&x.kind==='boss'),'base'),candidate:stats(rows.filter(x=>x.race===race&&x.kind==='boss'),'candidate')})),dungeons:{n:dungeonRows.length,base:dungeonRows.filter(x=>x.base.clear).length,candidate:dungeonRows.filter(x=>x.candidate.clear).length,skipped:dungeonRows.filter(x=>x.base.skipped||x.candidate.skipped).length}};
console.log(JSON.stringify(summary));fs.writeFileSync('dev3d-combat.json',JSON.stringify({summary,rows,dungeonRows}));
