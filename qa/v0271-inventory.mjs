import assert from 'node:assert/strict';
import fs from 'node:fs';
import {Game} from '../src/core/game.mjs';
import {loadEngine} from './merge-pwa-fixture.cjs';
import {GAME,profile} from './rebirth/lab.cjs';
const compiled=loadEngine(fs.readFileSync(GAME));
function check(g){
 const s=g.load(JSON.stringify(profile(150,11))),E=g.Echo;
 assert(s);s.fight=null;s.run=null;s.echo=E.blank();
 for(let tier=0;tier<6;tier++){
  const item=E.createItem(s,'wing',tier,()=>0),dust=s.echo.dust;
  assert(E.put(s,item,'chest'));
  const id=Object.keys(s.echo.items).at(-1),count=E.count(s.echo,false);
  assert(E.equip(s,id));assert(E.put(s,{...item},'riftRun'));
  assert.equal(E.count(s.echo,false),count);assert.equal(s.echo.worn.wing,id);
  assert.equal(s.echo.dust-dust,[1,2,3,5,8,13][tier]);
  assert.equal(E.lastConverted(s).status,'dismantled');
 }
 const relic=E.createItem(s,'relic',2,()=>0);
 assert(E.put(s,relic,'hunt'));
 const count=E.count(s.echo,false),gold=s.gold;
 assert(E.put(s,{...relic,effects:relic.effects.slice()},'meeting'));
 assert.equal(s.gold-gold,9);assert.equal(E.count(s.echo,false),count);
 assert.equal(E.lastConverted(s).status,'sold');
 const group=E.effects[relic.effects[1]].group,fixed=E.effects[relic.effects[0]].group;
 const extra=Object.keys(E.effects).find(k=>![group,fixed].includes(E.effects[k].group)&&!k.startsWith('rift'));
 assert(E.put(s,{...relic,effects:[relic.effects[0],extra]},'hunt'));
 assert.equal(E.count(s.echo,false),count+1);
 // A duplicate stored in the warehouse still converts; old saved items remain.
 const wingId=Object.keys(s.echo.items).find(k=>s.echo.items[k].model==='w0-0');
 assert(E.store(s,wingId));const dust=s.echo.dust;
 assert(E.put(s,E.createItem(s,'wing',0,()=>0),'riftRun'));assert.equal(s.echo.dust,dust+1);
 // Chest RNG and pity stay intact, the second identical roll becomes dust.
 s.echo.chests.lost=2;s.echo.rng=1;
 const a=E.open(s,'lost',1);s.echo.rng=1;const d=s.echo.dust,b=E.open(s,'lost',1);
 assert.deepEqual(a,b);assert(s.echo.dust>d);assert.equal(s.echo.chests.lost,0);
 assert(E.grantRift(s,'riftSeal',()=>0));const rg=s.gold;
 assert(E.grantRift(s,'riftSeal',()=>0));assert.equal(s.gold-rg,15);
 // Duplicate handling runs before the capacity/reserve branch.
 const oldWing=E.createItem(s,'wing',0,()=>0);
 while(E.count(s.echo,false)<E.limit)s.echo.items['x'+s.echo.seq++]={...relic};
 const fullDust=s.echo.dust;assert(E.put(s,oldWing,'riftRun'));
 assert.equal(s.echo.reserve,null);assert.equal(s.echo.dust,fullDust+1);
 assert(g.load(JSON.stringify(s)),'compatible save including old duplicates');
 const conversions=E.takeConverted(s);assert(conversions.length>=9);assert.equal(E.takeConverted(s).length,0);
 return JSON.parse(JSON.stringify({dust:s.echo.dust,gold:s.gold,items:s.echo.items,history:s.echo.history,conversions}));
}
assert.deepEqual(check(Game),check(compiled));
console.log('PASS wing duplicates, identical relic effects, distinct relic variants, warehouse, equipped, full bag, chest, rift, save and bundle parity');

// Explicit card quality selection, invalid selection atomicity, and save compatibility.
function tameProfile(g){
 const s=g.load(JSON.stringify(profile(150,11)));assert(s);s.fight=null;s.run=null;s.auto=false;s.hp=g.maxHp(s);
 s.cards.wolf=5;s.echo.cards.wolf=[1,1,1];s.mirror=2;return s;
}
function cards(g){
 for(let q=0;q<4;q++){
  const s=tameProfile(g),E=g.Echo,enemy=g.enemies.find(e=>e.pet==='wolf'&&!e.dungeonOnly);
  assert.deepEqual(Array.from(E.cardCounts(s,'wolf')),[2,1,1,1]);
  const before=JSON.stringify(s);
  for(const bad of [-1,4,1.5,NaN]){assert.equal(g.start(s,enemy.id,true,false,bad),false);assert.equal(JSON.stringify(s),before);}
  assert(g.start(s,enemy.id,true,true,q));
  assert.equal(s.fight.echoTameRank||0,q);assert.equal(s.mirror,1);
  const expected=[2,1,1,1];expected[q]--;
  assert.deepEqual(Array.from(E.cardCounts(s,'wolf')),expected);
  // Ordinary combat is deliberately discarded by the existing loader. Card consumption must persist.
  const interrupted=g.load(JSON.stringify(s));assert(interrupted);assert.equal(interrupted.fight,null);
  assert.deepEqual(Array.from(E.cardCounts(interrupted,'wolf')),expected);
  assert.equal(interrupted.mirror,1);
  const pets=new Set(Object.keys(s.pets));s.fight.hp=1;g.tick(s,()=>0,1);
  assert(!s.fight);
  const id=Object.keys(s.pets).find(k=>!pets.has(k));assert(id,'successful tame '+q);
  assert.equal(E.petQuality(s,id).rank,q);const saved=g.load(JSON.stringify(s));assert(saved);assert.equal(E.petQuality(saved,id).rank,q);
 }
 const s=tameProfile(g),e=g.enemies.find(x=>x.pet==='wolf'&&!x.dungeonOnly),E=g.Echo;
 s.cards.wolf=3;s.echo.cards.wolf=[1,1,1];
 const before=JSON.stringify(s);assert.equal(g.start(s,e.id,true,false,0),false);assert.equal(JSON.stringify(s),before);
 assert(g.start(s,e.id,true));assert.equal(s.fight.echoTameRank,3); // legacy API
 assert.equal(E.cardCounts(s,'wolf')[3],0);
}
cards(Game);cards(compiled);
console.log('PASS explicit card grades, counts, unavailable/invalid requests, successful taming, legacy priority and reload');
