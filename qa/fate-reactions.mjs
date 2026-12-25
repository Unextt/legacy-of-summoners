import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {Game as G} from '../src/core/game.mjs';
import {createJournal} from '../src/save/journal.mjs';
import {damageHero} from '../src/combat/battle.mjs';

const base='62d02df015bf50cba630d001ff91b0fad452e9ab';
const html=execFileSync('git',['show',base+':summoners-v010c-demo.html'],{encoding:'utf8',maxBuffer:12e6});
const A=new Function(html.slice(html.indexOf('/* Legacy of Summoners'),html.indexOf("if(typeof module!=='undefined')module.exports=Game;"))+'\nreturn Game')();
const J=createJournal(G,'qa',()=>({}));
const copy=x=>JSON.parse(JSON.stringify(x));
const T=1797270000000;
const model=(effect,owner='hero')=>G.FateCatalog.find(x=>x.effect===effect&&x.owner===owner);
assert.deepEqual(Object.keys(G.FateCombat.effects).sort(),[...new Set(G.FateCatalog.map(x=>x.effect))].sort());
assert.equal(G.FateCatalog.length,108);
assert.deepEqual(G.FateCatalog,A.FateCatalog);

function hero(name,models=[]){
 const s=G.fresh(name,'shadow');
 Object.assign(s,{lv:150,jlv:50,path:'warrior',spec:'assassin',gold:100000,jp:300000});
 s.bosses=G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
 for(const a of models){const id=G.grantGear(s,a.id,()=>.9,true,{lv:a.level,boss:true});assert(id&&G.equip(s,id),a.id);}
 s.hp=G.maxHp(s);s.mp=G.maxMp(s);G.checkpoint(s,T);return s;
}
function fight(s){assert(G.start(s,'eternalknight'));s.fight.enemyNext=80;s.fight.bossNext=80;G.vfxObserve(s);return s;}
function basic(s,rng=()=>0){s.fight.heroNext=0;G.tick(s,rng,.25);return G.vfxDrain(s);}
function noBasics(s,sec){s.fight.heroNext=40;G.tick(s,()=>0,sec);return G.vfxDrain(s);}

// Sparks happen on the third *landed* hit, not a miss, and draw no RNG from combat.
{
 const s=fight(hero('Echo count',[model('seriesEcho')]));
 let draws=0;const rng=()=>{draws++;return 0;};
 const causes=[];
 for(let i=0;i<6;i++)causes.push(...basic(s,rng).filter(x=>x.skillId==='fate:seriesEcho'));
 assert.equal(causes.length,1);assert.equal(causes[0].crit,false);assert.equal(causes[0].magic,true);
 assert.equal(s.fight.fateProc.basic,0);assert.equal(draws,6);
 assert.deepEqual(G.getBattleCues(s).find(([kind])=>kind==='fate')?.[1].text,'seriesEcho');
}
// Fire ticks three times, physical poison four times. Import mid-effect retains the timer
// and keeps class/racial conditions clean. Auxiliary effects must never generate new action RNG.
for(const [effect,kind,count] of [['burnDamage','fire',3],['bleedDamage','poison',4]]){
 const s=fight(hero('Dot '+kind,[model(effect)]));
 const opener=basic(s);
 assert.equal(opener.filter(e=>e.skillId?.startsWith('fate:')).length,0);
 const d=s.fight.fateProc.dots[kind];assert(d);assert.equal(d.left,count);
 assert.equal(s.fight.identityBurn??0,0);assert.equal(s.fight.racial?.poison??0,0);
 assert.equal(noBasics(s,1).filter(e=>e.skillId==='fate:'+effect).length,1);
 const q=J.read(JSON.stringify(s));assert(q?.fight);G.vfxObserve(q);
 assert.deepEqual(q.fight.fateProc,s.fight.fateProc);
 const bad=copy(s);bad.fight.fateProc.dots[kind].left=count+1;assert.equal(J.read(JSON.stringify(bad)),null);
 const run=noBasics(q,count+.25).filter(e=>e.skillId==='fate:'+effect);
 assert.equal(run.length,count-1);assert(run.every(e=>e.amount===d.power&&!e.crit));
 assert.equal(q.fight.fateProc.dots[kind],undefined);
}
// A chance-based echo uses an independent, reproducible roll rather than
// stealing future normal crit / loot RNG draws.
{
 const s=fight(hero('Star chance',[model('highMpDamage')]));
 let draws=0,procs=0;const rng=()=>{draws++;return 0;};
 for(let i=0;i<32;i++){
   s.fight.hp=s.fight.maxHp;s.fight.enemyNext=80;s.fight.bossNext=80;
   procs+=basic(s,rng).filter(e=>e.skillId==='fate:highMpDamage').length;
   noBasics(s,4);
 }
 assert.equal(draws,32);assert.equal(s.fight.fateProc.roll,32);assert(procs>0&&procs<32);
}
// A pet with an equipped item inflicts its own real proc on a boss; without
// a worn item the same companion does not have a FATE damage event.
{
 const item=model('petBossDamage','pet');
 for(const equipped of [false,true]){
   const s=hero('Pet follow-up'),id=G.grantPet(s,'wolf');
   assert(id&&G.assignPet(s,id,'active'));
   s.pets[id].lv=150;s.pets[id].stage=3;
   if(equipped){s.companions=G.Companions.blank();s.companions.bag[item.id]=1;assert(G.Companions.change(s,id,item.slot,item.id));}
   assert(G.start(s,'eternalking'));s.fight.enemyNext=80;s.fight.bossNext=80;
   s.fight.heroNext=40;s.fight.petNext=0;s.petMode='manual';G.vfxObserve(s);
   G.tick(s,()=>0,.25);
   const v=G.vfxDrain(s).find(e=>e.skillId==='fate:petBossDamage');
   if(equipped){assert(v);assert.equal(v.source,'pet');assert(v.amount>0&&!v.crit);}else assert.equal(v,undefined);
 }
}
// Challenge using real hit resolution: projection preserves old arena exactly, even with equipped uniques.
{
 const s=hero('Arena legacy',[model('seriesEcho'),model('burnDamage'),model('emergencyWard')]);
 const s0=A.load(JSON.stringify(s));
 const s1=G.load(JSON.stringify(s));
 assert.deepEqual(G.WorldArena.offers(s1),A.WorldArena.offers(s0));
 const id=G.WorldArena.offers(s1).choices[0].id;
 for(const stance of ['balanced','aggressive','guard']){
   assert.deepEqual(G.WorldArena.play(s1,id,stance,T,1),A.WorldArena.play(s0,id,stance,T,1));
 }
}
// The first low-HP transition shields the hero only after a real hit; a later hit does not reopen it.
{
 const s=fight(hero('Bastion',[model('emergencyWard')])),H=G.maxHp(s);
 s.hp=H*.25+50;
 damageHero(s,G.def(s)+120,false,true,null,false,()=>.9);
 assert(s.hp>0&&s.hp<H*.25);
 assert(s.fight.fateProc.ward);
 assert.equal(s.fight.effects.ward,4);assert.equal(s.fight.shield,Math.ceil(H*.08));
 s.fight.shield=0;s.hp=H*.25+50;
 damageHero(s,G.def(s)+120,false,true,null,false,()=>.9);
 assert.equal(s.fight.shield,0);
}
// Compare a battle with no FATE at all byte-for-byte, including RNG and persisted state.
{
 const initial=hero('Non FATE parity');const s=G.load(JSON.stringify(initial));const p=A.load(JSON.stringify(initial));
 assert(G.start(s,'eternalknight'));assert(A.start(p,'eternalknight'));
 const rng=()=>{let seed=17;return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);};
 const a=rng(),b=rng();
 for(let i=0;i<60;i++){G.tick(s,a,.25);A.tick(p,b,.25);}
 // Fractional gold was introduced after this baseline. No farm income here.
 assert.equal(s.farmGoldCarry,0);assert.equal(p.farmGoldCarry,undefined);
 const {farmGoldCarry,...current}=s;
 assert.equal(JSON.stringify(current),JSON.stringify(p));assert.equal(a(),b());
 assert.equal(s.fight?.fateProc,undefined);
}
// A pre-update battle's legacy ward once flag is still respected.
{
 const s=fight(hero('Spent legacy ward',[model('emergencyWard')])),H=G.maxHp(s);
 s.fight.fate={ordinary:3,evade:false,interrupt:false,ward:true};
 assert(J.read(JSON.stringify(s)));
 s.hp=H*.25+50;
 damageHero(s,G.def(s)+120,false,true,null,false,()=>.9);
 assert(s.hp>0&&s.hp<H*.25);assert.equal(s.fight.shield,0);
}
console.log('PASS 108-model continuity, actual third-hit Spark, crit Fire and Poison, independent RNG, DoT reload, one-shot ward, equipped arena and unequipped PvE parity');
