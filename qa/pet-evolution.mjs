import assert from 'node:assert/strict';
import { Game as G } from '../src/core/game.mjs';
import { damageEnemy, damageHero } from '../src/combat/battle.mjs';
import { createJournal } from '../src/save/journal.mjs';
import { PetEvolution } from '../src/pets/evolution.mjs';

const rng=()=>.99, checks=[];
function team(k,stage=3,mode='manual'){
 const s=G.fresh('Evolution fixture');s.lv=150;s.jlv=10;s.hp=G.maxHp(s);s.mp=G.maxMp(s);
 const id=G.grantPet(s,k);s.pets[id].lv=100;s.pets[id].stage=stage;G.assignPet(s,id,'active');s.petMode=mode;
 assert(G.start(s,'rat'));s.fight.hp=s.fight.maxHp=100000;
 s.fight.heroNext=s.fight.petNext=s.fight.enemyNext=99;G.vfxObserve(s);return s;
}
function cast(s){s.fight.petCd=0;assert.equal(G.petCast(s,rng),true);assert.equal(G.petCast(s,rng),false);}
function at(s,t){s.fight.elapsed=t;}
function hurt(s,n=70,heavy=false){return damageHero(s,n+G.def(s),false,!heavy,null,heavy,rng);}
function events(s,key){return G.vfxDrain(s).filter(e=>e.type==='evolution'&&e.effect===key);}
function event(s,key){assert(events(s,key).length>0,key);}
function ordinary(s,dt=.25){s.fight.petNext=0;G.tick(s,rng,dt);}
function attack(s,n){damageEnemy(s,n,false,rng);}
function onAction(s,a){PetEvolution.onHeroAction(s,PetEvolution.read(s),a,rng);}
function row(key,f){try{f(team(key));checks.push(key);}catch(e){throw Error(key,{cause:e});}}

row('wolf',s=>{cast(s);at(s,6);cast(s);at(s,12);cast(s);event(s,'rend');assert.equal(s.fight.effects.bleed,4);});
row('skel',s=>{cast(s);const v=s.fight.shield;hurt(s,v+1);hurt(s,100);event(s,'bone');});
row('fairy',s=>{s.hp=G.maxHp(s)*.5;cast(s);const a=s.hp;hurt(s,10);event(s,'moon');assert(s.hp>=a-10);});
row('mistlynx',s=>{cast(s);at(s,1);s.fight.effects.r13Accuracy=3;onAction(s,{ordinary:true,hit:false,damage:0});assert.equal(s.fight.effects.r13Accuracy,5);onAction(s,{ordinary:true,hit:true,damage:10});ordinary(s);event(s,'ambush');});
row('ironboar',s=>{cast(s);hurt(s,s.fight.shield+10);hurt(s,100);event(s,'iron');});
row('iceowl',s=>{s.hp=G.maxHp(s)*.12;cast(s);hurt(s,20);event(s,'frost');});
row('starbat',s=>{cast(s);onAction(s,{ordinary:true,hit:true,damage:10});ordinary(s);event(s,'starlight');});
row('griffin',s=>{cast(s);onAction(s,{interrupt:true});at(s,6);cast(s);event(s,'dive');});
row('titan',s=>{cast(s);s.fight.telegraph=1;PetEvolution.telegraph(s,PetEvolution.read(s));hurt(s,1000,true);event(s,'rune-ward');});
row('seraph',s=>{cast(s);at(s,1);s.fight.telegraph=1;PetEvolution.telegraph(s,PetEvolution.read(s));hurt(s,120,true);event(s,'blessing');});
row('cerberus',s=>{cast(s);attack(s,10);onAction(s,{ordinary:true,hit:true,damage:4});G.tick(s,rng,.5);assert.equal(events(s,'bite').length,2);});
row('wyrm',s=>{cast(s);ordinary(s);ordinary(s);at(s,9);cast(s);event(s,'armor');});
row('barkheart',s=>{cast(s);hurt(s,s.fight.shield+12);event(s,'roots');});
row('geode',s=>{cast(s);hurt(s,100);event(s,'shard');});
row('cinderwing',s=>{cast(s);ordinary(s);event(s,'coal');s.fight.hp=70010;attack(s,200);at(s,7);cast(s);event(s,'ember');});
row('mirehex',s=>{s.hp=G.maxHp(s)*.4;cast(s);hurt(s,80);event(s,'mist');});
row('glyph',s=>{cast(s);const cost=G.skillMp(s,'bolt');s.mp=cost-1;assert(G.petEvolutionCanAfford(s,cost));assert(G.cast(s,'bolt',rng));event(s,'mana');assert(s.mp>=0);});
row('rimefang',s=>{cast(s);ordinary(s);event(s,'ice');});
row('starweaver',s=>{s.hp=G.maxHp(s)*.2;cast(s);assert(G.cast(s,'bolt',rng));G.tick(s,rng,1);event(s,'constellation');});
row('dawnblade',s=>{cast(s);onAction(s,{ordinary:true,hit:true,damage:10});hurt(s,35);event(s,'bastion');});
row('mirage',s=>{cast(s);assert(G.cast(s,'bolt',rng));G.tick(s,rng,1);event(s,'mirage');});
row('nightclaw',s=>{s.fight.hp=35200;cast(s);attack(s,300);s.fight.petCd=2;ordinary(s);event(s,'prey');});
row('lunaria',s=>{s.mp=0;cast(s);event(s,'convert');s.mp=G.maxMp(s);s.hp=10;cast(s);event(s,'convert');});
row('skyward',s=>{cast(s);hurt(s,50);hurt(s,1000);event(s,'feather');});
row('reaver',s=>{s.hp=G.maxHp(s)*.25;hurt(s,25);cast(s);event(s,'reap');ordinary(s);event(s,'reap');});
row('foresight',s=>{s.hp=G.maxHp(s)*.3;cast(s);hurt(s,20);hurt(s,600);event(s,'foresight');});
row('oathkeeper',s=>{s.hp=G.maxHp(s)*.45;cast(s);hurt(s,s.fight.shield+Math.floor(s.hp*.45) );event(s,'oath');});
row('dusk',s=>{cast(s);at(s,12);cast(s);event(s,'shadow');for(let i=0;i<4;i++)ordinary(s);at(s,20);cast(s);event(s,'shadow');});
assert.deepEqual(checks.slice().sort(),Object.keys(G.pets).sort());
const rootsII=team('barkheart',2);cast(rootsII);
hurt(rootsII,rootsII.fight.shield+10);event(rootsII,'roots');
hurt(rootsII,50);assert.equal(events(rootsII,'roots').length,0);
const pylon=team('cinderwing',2);cast(pylon);
const held=PetEvolution.read(pylon),full=held.skillHit;
assert.equal(pylon.fight.maxHp-pylon.fight.hp,full-Math.floor(full*.15));
assert.equal(held.coal.n,Math.floor(Math.floor(full*.15)*1.25));
for(const k of checks)for(const mode of ['auto','manual']){
 const s=team(k,1,mode);cast(s);G.tick(s,rng,.5);assert.equal(G.vfxDrain(s).filter(e=>e.type==='evolution').length,0,k);
 const a=team(k,2,mode);cast(a);G.tick(a,rng,.75);assert.equal(a.pets[a.activePet].stage,2,k);
}
const wolf=team('wolf');cast(wolf);at(wolf,6);cast(wolf);
const save=JSON.stringify(wolf);assert(JSON.parse(save).fight.petEvolution.wound);assert(!JSON.stringify(wolf.pets).includes('wound'));
const journal=createJournal(G,'fixture',()=>null),resumed=journal.read(save);
assert(resumed?.fight);at(resumed,12);G.vfxObserve(resumed);cast(resumed);event(resumed,'rend');
const broken=JSON.parse(save);broken.fight.petEvolution.wound.parts=100;
const safe=journal.read(JSON.stringify(broken));assert(safe?.fight);assert.equal(PetEvolution.read(safe),null);
const loaded=G.load(save);assert(loaded);assert.equal(loaded.pets.wolf.stage,3);
assert.deepEqual(loaded.pets.wolf,wolf.pets.wolf);
console.log(JSON.stringify({species:checks.length,stage1ModeChecks:checks.length*2,stage2ModeChecks:checks.length*2,saveRoundTrip:true}));
