# R122.5b — independent progression and economy audit (09.12.2026)

Base game blob e3ac4f82eb79086e35088207747ab85fdf28b40e, baseline commit f777349e3afe4ad84993cf6d8c4a775e21eb65fe. Candidate C taken from qa/r122-5b1-matrix.cjs at 173df3815952a53191c374583af0162f25736696. All tests are in-memory; no game, PWA, save-format or main edits. This report does not approve any balance candidate.

## 1. Comparative lower-difficulty experiment (not selected)

Independent variant used the previously tested early HP multipliers (boss 3.6, rooms 1.65, rare 4), HP recovery 6% and MP max(4,ceil(maxMP×.04)) per second out of combat, and attack ×0.92 for glassDungeonBoss, moonlandDungeonBoss, eternalTrialBoss, ×0.88 for hiddenVoidBoss. This experiment is NOT a recommendation for implementation: concurrent R122.5b.1 checkpoint prioritizes meaningful difficulty and gear progression instead of universal victories.

Results: 15/15 to 150 without loss, 801–804 victories per hero, 149 save checks/profile, JP 284294–284937, gold 104611–211441; combat 7142.5–9843.25s, recovery 2289–2561s. Chaos 802 victories, 7380.25s combat + 2353s recovery vs 747, 6810.5 + 16160 baseline. 340/340 dungeons, 272/272 tactical world boss fights, 125/272 autoattack+potions; additional 360/360 across three seeds (12345, 8675309, 20261209) on four target dungeons. 162/162 rare encounters; early median basic 6.75s, developed 3.75s. 168 system and 583 additional assertions passed, 15 online simulations, 3 offline ×7200s; these results apply ONLY to the softer experiment. No claim that 100% success is desirable.

## 2. Candidate C — actual full progression (independent repeat)

Procedure: load Game core from base HTML; apply exported candidate(core,'C') from qa/r122-5b1-matrix.cjs; use qa/r122-5a-acceptance.cjs with ONLY rest-estimator replacement Math.ceil(max(s)*.04),(G.maxMp(s)-s.mp)/4 → Math.ceil(max(s)*.06),(G.maxMp(s)-s.mp)/Math.max(4,Math.ceil(G.maxMp(s)*.04)); run acceptance(candidate,'progression','all'). Same seeds and automated tactical route as baseline, no grant of XP/JP/gold/gear. One race per specialization. Rare fights skipped in progression; final world boss not part of this route. Reported time is simulated, excludes menus and human decisions.

| Spec | Level | Wins | Losses | Combat s | Recovery s | JP | Gold | Normal median s |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| chaos |150|802|0|7426.5|2343|284355|220419|9.25|
| oracle |150|802|0|9017.25|2444|284389|177854|11.25|
| pyro |150|801|0|7716.25|2451|284324|144447|9.25|
| frostseer |150|801|0|8651.5|2516|284359|121080|11|
| bloodsage |150|803|0|8749.75|2380|284973|193921|11|
| guardian |150|802|0|8821.5|2437|284361|139564|10.75|
| ravager |150|802|0|7191|2336|284401|161907|9.25|
| assassin |150|803|0|7623.5|2525|284868|182640|9.75|
| templar |150|802|0|8767.25|2450|284841|200979|11|
| ranger |150|802|0|7532.25|2441|284820|135686|9.5|
| beast |150|802|0|8479|2505|284672|144976|10.5|
| spirit |150|801|0|9932.75|2612|284391|159141|12.25|
| dragonmaster |150|801|0|8548|2579|284581|209620|10.25|
| wardenpet |150|803|0|9698|2504|284545|170743|12.25|
| soulbinder |150|801|0|9064.5|2566|284359|180018|11|

All 15 reached level 150, 0 losses, 149 level-transition load checks each, all 13 mandatory bosses on each route, no blocked progress. This establishes route feasibility with trained skills and purchased gear, NOT universal success with outdated equipment. More victories are required than baseline because shorter idle periods restore less stamina, lowering rested XP/JP frequency.

## 3. Economy and save invariant — candidate C

49 actual equality checks passed (enemy data excluding HP/ATK, gear, dungeons, quests, skills, premium, trade/storage goods, stones, professions, races, boss cards, pets, enemy rules, offline caps, mastery catalog; equality of parsed saves and player stats for each of 15 specs). Each synthetic V9 save contained gold 1,234,567, JP 987,654, crystals 3,456 and souls 789. Candidate and baseline loaded identical serialized states and stats. All 15 specializations have eight available skills at lv150/JLv50; going from rank 3 to rank 5 in all eight cost 1440 JP per hero in actual Game.learn tests (80+100 per skill). This is only about 0.5% of the ~284k unspent JP. Current costs, currency balances, reward tables and prices are preserved; no retroactive resource reduction. Faster recovery may indirectly change time-based earnings; successful progression gold balances vary. Do not equate higher gold per hour with unchanged economic flow. A new voluntary JP sink is a separate design decision; do not inflate existing prices or impose arbitrary conversion.

## 4. Decision and remaining work

Keep candidate C and stronger gear-tier matrix under review; do not merge the softer experiment, do not overwrite concurrent QA work. This independent report does not replace the other R122.5b.1 matrices. Candidate C full dungeon/boss/rare and extra-system regression beyond existing recorded matrices, real browser/PWA/physical Safari, actual save imports and meaningful playtest remain outside this report. All changes in this report are QA documentation only.

## 5. Subsequent full core regression of candidate C

Using the same pinned candidate C and R122.5a harness, independently executed all dungeon/world boss fixtures and all extra/system checks. In the extra harness only the expected elite HP formula was updated to 5/3.1; the rest estimator was updated as in section 2.

- Dungeons: 270/340 total, 100/170 basic, 170/170 developed. Medians of successful runs 101s basic and 63.75s developed. Per dungeon total wins/attempts: roots 2/2, crypt 1/2, ash 6/6, hiddenCrypt 6/6, hiddenAsh 6/6, mistDungeon 6/6, ironDungeon 6/6, frostDungeon 6/6, starDungeon 30/30, sunlandDungeon 28/30, glassDungeon 15/30, moonlandDungeon 18/30, celestialDungeon 19/30, abysslandDungeon 24/30, voidlandDungeon 27/30, eternalDungeon 29/30, hiddenVoid 19/30, eternalTrial 22/30. No developed losses. Crypt's basic fixture and glassDungeon's zero basic wins warrant review; the difference between basic and developed is substantial and not itself a defect.
- World bosses: 544 scenarios, 272/272 tactical (136/136 basic, 136/136 developed), 36/272 autoattack+potions. Candidate C therefore keeps the progression gates passable for prepared players and sharply reduces passive victories.
- Rare encounters: 162/162; early medians 8.25s basic, 5s developed.
- Systems: 168 assertions, 24 save cases (15 V9 profiles and 9 synthetic old versions), 15 short offline runs; 583 extra assertions, 15 online 300s runs (410 wins total), full offline 7200s each for chaos/guardian/beast, 464/441/544 wins, gold 560432/543008/672272, JP 268636/255434/314556, market cap 86400s and passive farm 120min. No changes to the game or PWA.
- Note: these are candidate C results, not the later isolated-factor tests. One deterministic seed per baseline fixture, not all builds/races. Actual browser/PWA/physical Safari and actual save imports remain outside this audit.

This section supersedes the pending core-regression items of section 4. Candidate C is not automatically approved or installed; parallel R122.5b.2 checkpoint remains authoritative for further calibration.
