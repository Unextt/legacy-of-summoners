'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const file = 'summoners-v010c-demo.html';
const engine = html => Function(html.match(/<script>([\s\S]*?)<\/script>/)[1] + ';return Game;')();
const G = engine(fs.readFileSync(file, 'utf8'));
const baseline = 'ad47aaff3d14412da2c1bfebd211195b988b5703';
const old = engine(execFileSync('git', ['show', baseline + ':' + file], { encoding: 'utf8' }));
const reload = s => G.load(JSON.stringify(s));
const steady = () => .99;
const win = (s, rng = steady) => {
  s.fight.hp = 1;
  s.fight.heroNext = 0;
  G.tick(s, rng, .25);
  assert.equal(s.fight, null);
};
function check(name, run) {
  run();
  console.log('PASS ' + name);
}

check('previous V9 saves and unrelated combat remain compatible', () => {
  const prior = old.fresh('QA');
  const current = reload(prior);
  assert.deepEqual(current.guildBoard, {});
  assert.deepEqual(current.buyerOrders, {});
  const a = old.load(JSON.stringify(prior)), b = reload(prior);
  for (const [game, state] of [[old, a], [G, b]]) {
    assert(game.start(state, 'rat'));
    game.tick(state, () => .5, 15);
  }
  delete b.guildBoard;
  delete b.buyerOrders;
  assert.deepEqual(b, a);
  const malformed = reload({ ...prior, guildBoard: { wolfTrail: false, other: 'ready' }, buyerOrders: { cubes: -1 } });
  assert.deepEqual(malformed.guildBoard, {});
  assert.deepEqual(malformed.buyerOrders, {});
});

check('the board covers every region, familiar and dungeon', () => {
  const contracts = Object.values(G.guildContracts);
  assert.equal(contracts.length, 44);
  assert.deepEqual(contracts.filter(q=>!q.pet&&!q.dungeon).map(q=>q.zone), G.zones.map((_,i)=>i));
  assert.deepEqual(contracts.filter(q=>q.pet).map(q=>q.pet), Object.keys(G.pets));
  assert.deepEqual(contracts.filter(q=>q.dungeon).map(q=>q.dungeon), Object.keys(G.dungeons));
  const s = G.fresh('QA');
  assert(!G.guildAccept(s, 'hunt-13'));
  assert(!G.guildAccept(s, 'card-wyrm'));
  assert(!G.guildAccept(s, 'dungeon-eternalTrial'));
  s.lv = 150; s.bosses = G.enemies.filter(e=>e.boss&&!e.dungeonOnly).map(e=>e.id);
  for (const id of Object.keys(G.dungeons)) s.clears[id] = 1;
  for (const id of Object.keys(G.guildContracts)) assert(G.guildAccept(s,id), id);
  const end = G.enemies.find(e=>e.zone===13&&!e.boss&&!e.dungeonOnly);
  assert(G.start(s,end.id));
  win(s);
  assert.equal(reload(s).guildBoard['hunt-13'],1);
  assert.equal(s.guildBoard.guardWatch,0);
});

check('older candidates preserve claimed and ready contracts without a second payout', () => {
  const prior = old.fresh('QA');
  prior.guildBoard = { wolfTrail:'ready', guardWatch:'claimed', cryptRun:'active' };
  const s = reload(prior), before = s.gold, cards=s.cards.wolf;
  assert.equal(s.guildBoard.cryptRun,0);
  assert.equal(G.guildStatus(s,'wolfTrail').gold,30);
  assert(G.guildClaim(s,'wolfTrail'));
  assert.equal(s.gold,before+30);
  assert.equal(s.cards.wolf,cards);
  assert(!G.guildClaim(reload(s),'wolfTrail'));
  assert(!G.guildAccept(s,'guardWatch'));
});

check('five specific cards are counted in the bag and consumed only on claim', () => {
  let s = G.fresh('QA');
  s.cards.wolf=4; s.cards.skel=20;
  assert(G.guildAccept(s,'wolfTrail'));
  assert.equal(G.guildStatus(s,'wolfTrail').progress,4);
  assert(!G.guildClaim(s,'wolfTrail'));
  assert(G.start(s,'wolf'));
  win(s,()=>0);
  assert.equal(s.cards.wolf,5);
  assert(G.warehouseMove(s,'cardWolf',1));
  assert(!G.guildClaim(s,'wolfTrail'));
  assert(G.warehouseMove(s,'cardWolf',1,false));
  s=reload(s);
  const gold=s.gold;
  assert(G.guildClaim(s,'wolfTrail'));
  assert.equal(s.cards.wolf,0);
  assert.equal(s.cards.skel,20);
  assert.equal(s.gold,gold+280);
  assert(!G.guildClaim(reload(s),'wolfTrail'));
});

check('regional victories count only after acceptance and cap across reloads', () => {
  let s = G.fresh('QA');
  assert(G.start(s,'rat')); win(s);
  assert(G.guildAccept(s,'guardWatch'));
  assert.equal(s.guildBoard.guardWatch,0);
  assert(G.start(s,'guard')); win(s,()=>.5);
  assert.equal(s.guildBoard.guardWatch,0);
  for(let i=0;i<16;i++){
    assert(G.start(s,'rat')); win(s);
    if(i===6)s=reload(s);
    assert.equal(s.guildBoard.guardWatch,Math.min(i+1,15));
  }
  assert(G.guildClaim(s,'guardWatch'));
});

check('dungeon progress counts three complete clears, even when potions are used', () => {
  let s = G.fresh('QA');
  s.lv=10;s.bosses=['guard'];s.hp=G.maxHp(s);
  assert(G.guildAccept(s,'cryptRun'));
  assert(G.enterDungeon(s,'crypt'));
  assert(G.nextRoom(s)); win(s); G.retreat(s);
  assert.equal(s.guildBoard.cryptRun,0);
  for(let clear=0;clear<3;clear++){
    assert(G.enterDungeon(s,'crypt'));
    s.hp=G.maxHp(s)-1; assert(G.potion(s));
    for(let i=0;i<G.dungeons.crypt.rooms.length;i++){
      assert(G.nextRoom(s)); win(s);
    }
    assert.equal(s.guildBoard.cryptRun,clear+1);
    s=reload(s);
  }
  assert(G.guildClaim(s,'cryptRun'));
});

check('buyers prevent repeated and stale sales; current order pays exact gold', () => {
  let s = G.fresh('QA');
  s.potions = 4;
  const { cycle, gold } = G.buyerOrder(s, 'potions'), before = s.gold;
  assert(!G.sellBuyerOrder(s, '__proto__', cycle));
  assert(!G.sellBuyerOrder(s, 'potions', cycle + 1));
  assert(G.sellBuyerOrder(s, 'potions', cycle));
  assert.equal(s.potions, 2);
  assert.equal(s.gold, before + gold);
  s = reload(s);
  assert(!G.sellBuyerOrder(s, 'potions', cycle));
  s.marketTime += 86400;
  assert(!G.sellBuyerOrder(s, 'potions', cycle));
  assert(G.start(s, 'rat'));
  assert(!G.sellBuyerOrder(s, 'potions', G.buyerOrder(s, 'potions').cycle));
  G.retreat(s);
  assert(G.sellBuyerOrder(s, 'potions', G.buyerOrder(s, 'potions').cycle));
  assert.equal(s.potions, 0);
});

check('pet cue follows a valid cast and expires in simulation time', () => {
  const s = G.fresh('QA');
  G.assignPet(s, G.grantPet(s, 'wolf'), 'active'); s.petMode = 'manual';
  assert(G.start(s, 'guard'));
  assert.deepEqual(G.getBattleCues(s), []);
  assert(G.petCast(s, steady));
  assert(!G.petCast(s, steady));
  assert.equal(G.getBattleCues(s)[0][1].text, G.petRules.wolf.skill);
  G.tick(s, steady, 2);
  assert.deepEqual(G.getBattleCues(s), []);
});

check('offline hunting credits regional victories and wolf drops', () => {
  let s = G.fresh('QA');
  s.lv = 15; s.hp = G.maxHp(s);
  const pet = G.grantPet(s, 'wolf');
  s.pets[pet].lv = 15;
  G.assignPet(s, pet, 'active');
  assert(G.guildAccept(s, 'wolfTrail'));
  assert(G.guildAccept(s, 'guardWatch'));
  assert(G.configureFarm(s, 'enabled', true));
  assert(G.configureFarm(s, 'offline', true));
  assert(G.start(s, 'wolf'));
  s.auto = true;
  G.checkpoint(s, 100000);
  s = reload(s);
  assert.equal(s.offlineTarget, 'wolf');
  const result = G.settleOffline(s, 160000, () => .01);
  assert(result.simulated > 0);
  assert(G.guildStatus(s,'wolfTrail').progress>0);
  assert(s.guildBoard.guardWatch>0);
  assert.deepEqual(G.getBattleCues(s), []);
});
