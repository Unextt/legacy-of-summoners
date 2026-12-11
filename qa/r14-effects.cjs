'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { loadEngine, GAME } = require('./merge-pwa-fixture.cjs');
const { rich, add, seed } = require('./r14-core.cjs');
const G=loadEngine(fs.readFileSync(GAME)),E=G.Echo;
const boss=G.enemies.find(e=>e.id==='eternalking');
const seeded=x=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};
function profile(effect){
  const s=rich();
  const p=Object.keys(s.pets).find(k=>G.petRole(s,k)==='reserve');
  assert(E.setSecond(s,p));assert(G.start(s,boss.id));
  s.hp=Math.floor(G.maxHp(s)*(effect?.condition==='healthy'?.80:effect?.condition==='dire'?.10:.20));
  s.mp=Math.floor(G.maxMp(s)*(effect?.condition==='mana'?.60:.25));
  s.fight.hp=Math.floor(boss.hp*.20);s.fight.elite=true;
  if(effect){const id=add(s,'r5-0',[effect.id]);s.echo.worn.relic=id;}
  return s;
}
function chestTrial(s,bonus){
  const p=E.loot.boss.relic;
  let key=1;while(seeded(key)<p||seeded(key)>=p*(1+bonus/100))key++;
  const baseline=profile(),before=s.echo.received.relic;baseline.echo.rng=key;s.echo.rng=key;
  E.reward(baseline,boss,baseline.fight,false);E.reward(s,boss,s.fight,false);
  assert.equal(baseline.echo.received.relic,0);assert.equal(s.echo.received.relic,before+1);
}
const near=(x,y)=>assert(Math.abs(x-y)<1e-8,`${x} != ${y}`);
const relics=[];
for(const a of Object.values(E.effects)){
  const s=profile(a),f=s.fight,health=s.hp,mana=s.mp,n=a.value;
  switch(a.event){
    case 'out':near(E.raw(s,100,a.when==='magic',null,boss),100*(1+n/100));break;
    case 'pet':near(E.raw(s,100,false,s.activePet,boss),100*(1+n/100));break;
    case 'hit':assert.equal(E.hit(s,f,1000,true,null),10*n);assert.equal(E.hit(s,f,1000,true,null),0);break;
    case 'guard':assert.equal(E.guard(s,1000,a.when==='magic',true),1000-10*n);break;
    case 'heal':E.hit(s,f,1000,true,null);near(s.hp-health,Math.min(10*n,G.maxHp(s)*.012));E.hit(s,f,1000,true,null);near(s.hp-health,Math.min(10*n,G.maxHp(s)*.012));break;
    case 'mana':E.hit(s,f,1000,true,null);near(s.mp-mana,G.maxMp(s)*n/100);E.hit(s,f,1000,true,null);near(s.mp-mana,G.maxMp(s)*n/100);break;
    case 'cool':f.cd.bolt=10;E.cooldown(s,'bolt');near(f.cd.bolt,10*(1-n/100));E.cooldown(s,'bolt');near(f.cd.bolt,10*(1-n/100));break;
    case 'fatal':s.hp=10;assert(E.fatal(s,1000)<10);assert.equal(s.echo.fatalAt,a.cooldown);assert.equal(E.fatal(s,1000),1000);break;
    case 'win':E.reward(s,boss,f,false);near(s.hp-health,Math.floor(G.maxHp(s)*n/100));break;
    case 'loot':chestTrial(s,n);break;
    default:assert.fail(a.event);
  }
  relics.push(a.id);
}
const pet=[];
for(const [id,talent] of Object.entries(E.talents)){
  const s=profile(),f=s.fight,p=s.activePet,n=talent.value,hp=s.hp;
  s.echo.quality[p]={rank:1,talents:[id]};
  if(['bite','boss','finish','pair'].includes(talent.group))near(E.raw(s,100,false,p,boss),100*(1+n/100));
  else if(['crit','follow'].includes(talent.group))assert.equal(E.hit(s,f,1000,true,p),10*n);
  else if(talent.group==='heal'){E.hit(s,f,1000,false,p);near(s.hp-hp,Math.min(10*n,G.maxHp(s)*.012));}
  else if(talent.group==='ward')assert.equal(E.guard(s,1000,false,true),1000-10*n);
  else if(talent.group==='weaken'){const next=f.enemyNext;E.hit(s,f,100,false,p);near(f.enemyNext-next,n);E.hit(s,f,100,false,p);near(f.enemyNext-next,n);}
  else if(talent.group==='find')chestTrial(s,n);
  else assert.fail(talent.group);
  pet.push(id);
}
const encounters=[];
for(const [id,m] of Object.entries(E.meetings)){
  const s=rich(),e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&Math.abs(e.lv-s.lv)<14).at(-1);
  assert(e);s.encounterMeta.pending={kind:id,enemy:e.id};assert(G.encounterAccept(s));
  const wins=s.kills,rng=seed(2);
  for(let i=0;i<(m.waves||1);i++){
    s.fight.hp=1;s.fight.heroNext=0;
    G.tick(s,rng,.25);
    if(i===0&&m.waves)assert.equal(s.kills,wins);
  }
  assert(!s.fight);assert.equal(s.kills,wins+1);assert.equal(s.echo.received.meeting,1);
  if(E.chest[m.bonus])assert(s.echo.chests[m.bonus]>=1);
  if(m.bonus==='card')assert(s.echo.received.card>=1);
  if(m.bonus==='relic')assert(s.echo.received.relic>=1);
  encounters.push(id);
}
const escaping=rich(),e=G.enemies.filter(e=>!e.boss&&!e.dungeonOnly&&Math.abs(e.lv-escaping.lv)<14).at(-1);
escaping.encounterMeta.pending={kind:'goblin',enemy:e.id};assert(G.encounterAccept(escaping));
escaping.fight.elapsed=15.75;G.tick(escaping,seed(5),.25);assert(!escaping.fight);assert.equal(escaping.echo.received.meeting,0);
const output={status:'pass',relicEffects:relics,petTalents:pet,rareEncounters:encounters,goblinEscapeWithoutReward:true,method:'One declared effect at a time with the required condition active. Legacy integration and combined builds are tested separately.'};
const out=process.env.QA_OUT||'qa-output';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(out+'/r14-effects.json',JSON.stringify(output,null,2));
console.log(`PASS ${relics.length} relic effects, ${pet.length} pet talents and ${encounters.length} encounter wins`);
