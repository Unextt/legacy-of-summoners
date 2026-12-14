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
