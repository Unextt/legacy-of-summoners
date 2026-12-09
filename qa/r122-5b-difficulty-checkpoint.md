# R122.5b — checkpoint: meaningful difficulty (2026-12-09)
User approved R122.5a and clarified: enemies should be harder, gear progression must matter, first-attempt victories are not required. Do not equate 100% wins with healthy balance.
Base commit f777349e3afe4ad84993cf6d8c4a775e21eb65fe, game blob e3ac4f82eb79086e35088207747ab85fdf28b40e. All following tests used in-memory edits; no game/PWA/main changes.
## Candidate screening
Baseline R122.5a: 15/15 progression to 150, 11208/11208 wins; 329/340 dungeons, developed 170/170, basic 159/170. The 11 basic losses are not automatically defects. Earlier late-boss attack reduction experiments are NOT approved for implementation: preserve challenge pending weak/current/developed fixture matrix across seeds.
Candidate A: approved early HP factors 3.6 boss, 1.65 room, 4 rare (from pre-R122.3 basis for bosses/rooms; from ordinary HP for rare); early boss attack x1.35; elite normal hit multiplier 1.35 early, 1.25 late vs 1.15; outside-fight HP regen 6%/s vs 4%, MP max(4,ceil(4% max MP))/s vs 4, existing stone bonus preserved. 3 pilots 1–22, 0 losses; 9 early world bosses 10.25–16.25s; 22/22 early dungeon wins.
Candidate B (screened, not final): early boss HP x4.2, room x1.8, rare HP x4, early boss attack x1.75, elite multiplier 1.5 early / 1.25 late, same recovery. Late boss stats unchanged. Exact anchor changes to game core:
- e.lv<=15?(e.dungeonOnly?1.8:1.6) -> e.lv<=15?4.2
- e.lv<=15?1.3:1.45 -> e.lv<=15?1.8:1.45
- e.lv<=15?2:2.5 -> e.lv<=15?4:2.5
- e.hp=Math.ceil(e.hp*m);} -> e.hp=Math.ceil(e.hp*m);if(e.boss&&e.lv<=15)e.atk=Math.ceil(e.atk*1.75);}
- s.fight.elite?1.15:1 -> s.fight.elite?(e.lv<=15?1.5:1.25):1
- Math.ceil(maxHp(s)*.04)*dt -> Math.ceil(maxHp(s)*.06)*dt
- s.mp+4*dt*(1+stoneBonus(s,'regen')/100) -> s.mp+Math.max(4,Math.ceil(maxMp(s)*.04))*dt*(1+stoneBonus(s,'regen')/100)
QA r122-5a-acceptance.cjs rest estimator updated in-memory from Math.ceil(max(s)*.04),(G.maxMp(s)-s.mp)/4 to Math.ceil(max(s)*.06),(G.maxMp(s)-s.mp)/Math.max(4,Math.ceil(G.maxMp(s)*.04)). Existing estimator ignores regen stone bonus; validate actual readiness next.
Pilot chaos/guardian/beast (before spec unlock): all lv22, 0 losses, combat 140.75/144/172.25s, recovery 77/80/83s, vs baseline combat 115.25/121/136.25s and recovery 103/91/101s. Nine bosses 12.5–18.25s, minimum HP 38.6–65.0%, three potion uses; baseline 3.75–7s.
Early dungeons roots/crypt/ash/hiddenCrypt/hiddenAsh: 22/22 wins, basic 11/11, developed 11/11. Basic times 16.5–32.25s, min HP 21.9–57.0%, 8 potions across 6/11 attempts. Developed 8.25–22.75s, min HP 53.8–97.9%, no potions. Exact basic potion counts [1,2,0,0,0,0,0,1,1,1,2] = 8 across 6/11.
Candidate B still not proven sufficiently challenging for unprepared players; only one deterministic seed per profile/fixture. Rare changes not retested here. Next: same hero and RNG seeds, three gear tiers (outdated/basic/developed), current levels and multiple seeds, normal/rare/world/dungeon, monitor actual interrupts, potion expenditure, recovery time, expected gold/JP/hour, no forced loss quotas and no scaling with equipment. Preserve saved balances, reward rates and prices pending economy audit; no artificial drains or blanket nerfs. Repeat full regression in resumable shards; commit checkpoints before proceeding. No changes to game files or public release.
