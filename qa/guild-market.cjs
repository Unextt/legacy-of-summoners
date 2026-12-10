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

check('wolf contract requires a new drop and pays once through a reload', () => {
  let s = G.fresh('QA');
  assert(G.guildAccept(s, 'wolfTrail'));
  assert(!G.guildAccept(s, 'wolfTrail'));
  assert(!G.guildClaim(s, 'wolfTrail'));
  assert(G.start(s, 'wolf'));
  win(s);
  assert.equal(s.guildBoard.wolfTrail, 'active');
  assert(G.start(s, 'wolf'));
  const cards = s.cards.wolf;
  win(s, () => 0);
  assert.equal(s.cards.wolf, cards + 1);
  assert.equal(s.guildBoard.wolfTrail, 'ready');
  s = reload(s);
  const gold = s.gold;
  assert(G.guildClaim(s, 'wolfTrail'));
  assert.equal(s.gold, gold + 30);
  assert(!G.guildClaim(reload(s), 'wolfTrail'));
});

check('interrupt is tied to the same guard fight and a real heavy attack', () => {
  const s = G.fresh('QA');
  s.lv = 9; s.skill.stun = 1; s.hp = G.maxHp(s); s.mp = G.maxMp(s);
  assert(G.guildAccept(s, 'guardWatch'));
  assert(G.start(s, 'guard'));
  win(s);
  assert.equal(s.guildBoard.guardWatch, 'active');
  assert(G.start(s, 'guard'));
  s.fight.bossNext = .25;
  G.tick(s, steady, .25);
  assert(s.fight.telegraph > 0);
  assert(G.cast(s, 'stun', steady));
  G.tick(s, steady, .5);
  assert.equal(s.fight.telegraph, 0);
  assert.equal(G.getBattleCues(s)[0][0], 'interrupt');
  G.retreat(s);
  assert.deepEqual(G.getBattleCues(s), []);
  assert(G.start(s, 'guard'));
  s.fight.bossNext = .25;
  G.tick(s, steady, .25);
  assert(G.cast(s, 'stun', steady));
  G.tick(s, steady, .5);
  win(s);
  assert.equal(s.guildBoard.guardWatch, 'ready');
});

check('crypt clears with potions are rejected; a clean run qualifies', () => {
  const s = G.fresh('QA');
  s.lv = 10; s.bosses = ['guard']; s.hp = G.maxHp(s); s.potions = 5;
  assert(G.guildAccept(s, 'cryptRun'));
  for (const usePotion of [true, false]) {
    assert(G.enterDungeon(s, 'crypt'));
    if (usePotion) {
      s.hp -= 1;
      assert(G.potion(s));
    }
    for (let room = 0; room < 3; room++) {
      assert(G.nextRoom(s));
      win(s);
      if (room < 2) assert.equal(s.guildBoard.cryptRun, 'active');
    }
    assert.equal(s.guildBoard.cryptRun, usePotion ? 'active' : 'ready');
  }
  assert(G.guildClaim(s, 'cryptRun'));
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

check('offline hunting credits an eligible wolf drop', () => {
  let s = G.fresh('QA');
  s.lv = 15; s.hp = G.maxHp(s);
  const pet = G.grantPet(s, 'wolf');
  s.pets[pet].lv = 15;
  G.assignPet(s, pet, 'active');
  assert(G.guildAccept(s, 'wolfTrail'));
  assert(G.configureFarm(s, 'enabled', true));
  assert(G.configureFarm(s, 'offline', true));
  assert(G.start(s, 'wolf'));
  s.auto = true;
  G.checkpoint(s, 100000);
  s = reload(s);
  assert.equal(s.offlineTarget, 'wolf');
  const result = G.settleOffline(s, 160000, () => .01);
  assert(result.simulated > 0);
  assert.equal(s.guildBoard.wolfTrail, 'ready');
  assert.deepEqual(G.getBattleCues(s), []);
});
