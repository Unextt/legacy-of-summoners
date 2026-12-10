# ECONOMY.2 / AWAKEN.1 — исследовательский кандидат M, V0.1
Статус: концепция +10/+15/+20, переброс и закрепление утверждены владельцем. Цены, значения, редкости и направленное пробуждение — исследовательские, не утвержденные. Не изменять опубликованную игру.
## Модель
Прототип qa/awaken1-model.cjs, коммит dc3bf756e763868960d06a999518b9576c861c23, исправление оплаты всех пропущенных ступеней 5ad2ed63b1b532d3bc50766cc6a5afdc369cdffd. Weapon/armor/head/feet; +10/15/20 =1/2/3 доступных строк. У предмета, уже имеющего +20, можно открыть сразу три за тройную стоимость; ранее открытые сохраняются. Никаких требований к новому дропу, старые экземпляры также подходят. Не менять существующую заточку, материал, редкость предмета, камни, grade, affix, mastery. Не дублировать один stat внутри экземпляра. При снижении plus только первые доступные строки действуют, сломанная вещь не даёт бонусов; перенос заточки не переносит awakening. Lock применяется к строкам выбранного ролла, не бесплатное постоянное сохранение. Оплата до появления результата, выбор оставить старое/принять новое, один pending. При отказе золото не возвращается. Запрет в бою/данже, без золота, на сломанном предмете, всех строках locked, недоступном слоте. 
## Пулы и значения
4 качества с весами 55/30/12/3, равномерный целочисленный roll внутри непересекающихся диапазонов от предыдущего max+1 до указанного max. Выбор свойства равномерный из оставшихся. 
| stat | допустимые слоты | max по качествам | cap awakening only |
|---|---|---|---|
| attackSpeed | weapon,feet | 4/7/11/18 п.п. |36|
| castSpeed | weapon,head |4/7/10/15 п.п.|30|
| critDamage |weapon|2/4/6/9 п.п.|18|
| lifesteal |weapon|.20/.40/.70/1.00 п.п.|2.00|
| petPower |weapon,armor|2/3/5/7%|14|
| hpRegen |armor,feet|.02/.04/.08/.12% H/s|.24|
| mpRegen |armor,head|.03/.06/.10/.16% M/s|.32|
| guard |armor,feet|1/2/3/4 п.п.|8|
| maxHp |armor,feet|1/2/3/5%|10|
| maxMp |head|1/2/3/5%|10|
| accuracy |head|1/2/3/4|8|
| resist |head|1/2/3/4|8|
| evasion |feet|1/2/3/4|8|
Values are separate capped model quantities; actual combat mapping (e.g. resistance points vs percentage), class-specific efficiency and combined caps must be tested. No multiplication of already multiplied speed, no free pet double scaling, no lifesteal from poison/pet, no unlimited regen/guard, no independent bypass of shared speed caps. Some caps exceed attainable slot count, intentionally conservative ceiling, not attainable claims. 
## Price candidates
Rank7 L [35000,21000,70000,175000], M [50000,30000,100000,250000], H [75000,45000,150000,375000] per unlocked slot / reroll0 / reroll1 / reroll2. Cost=max(500,round(base*(rank/7)^2/100)*100), unlock × number missing. Rank2 M 4100/2400/8200/20400, rank3 9200/5500/18400/45900, rank5 25500/15300/51000/127600. Cost based on rank, not wallet. 
CI48649368126/job149520232207 PASS, 48 fixtures 4 slots×4 levels×3 prices, exact debit, existing lines, preview accept/reject, lock preservation, no all-lock, broken/deactivated, no gold, no battle. 6000 attempts series (2000 per price), rank7 +10, target attackSpeed quality>=2: median L497000/M710000/H1065000; p90 L1673000/M2390000/H3585000; mean L731759/M1045370/H1568055. 
CI48649803206/job149521805083 PASS: 12 direct +20 price checks (all missing billed); 6000 series 1000 per price ×target2/3, adaptive locks (attackSpeed/critDamage/lifesteal quality>=2), all attained within budget/attempt cap in this sample. Medians 2 lines L1519000/M2170000/H3255000; 3 L2912000/M4160000/H6240000; p90 2 lines L4375000/M6250000/H9375000; 3 L8106000/M11580000/H17370000. Artificial unlimited-start wallet, does not measure player drop acquisition. Cap fixture verified. M is proposed base research direction, not final. Consider deterministic targeted property at fixed larger price / a bounded bad-luck alternative, price vs expected spend and locked lines, no mandatory fees; needs design and tests, not implemented. 
## Economy reference
DEV-3c 30 scheduled ten-minute sample profiles: baseline gold1009083/5 scheduled profile-hours=201817/h; W7 1403723/5=280745/h. DEV-3d F0 gold1466200/5=293240/h, F1 1408028/5=281606/h, F2 1309186/5=261837/h. These are aggregate fixture rates at levels100/150, not all players; no direct price inflation or loot nerf. M 4.16m median for 3 desired properties ≈14.2–20.6 scheduled sample hours, p90 11.58m ≈39.5–57.4; four-item investment much greater. Need level-specific quantiles, actual gold sinks, probability of attaining +10/+15/+20 given material/protection costs and old savings, repeat-roll budget, opportunity cost and income distribution. 
## Safety/compatibility gates before release
Standalone model only; actual combat effects not injected, not implemented in UI/save load. Pending persistence, strict schema validation (lock provenance, cost and sequence), atomic debit/result persistence, no free reroll after reload, reject duplicate import/invalid state, migration real old V9, rollback no loss of purchased upgrades, transfer/sell/salvage/favorite handling, pending loot / owned instance integrity, UI compact iPhone, preview actual combined effects, accessible locks. Do not claim compatibility solely because prototype holds data in object. Separate integration tests and boss/economy matrix including equipped +10/15/20, no mandatory awaken to play normal content. ECONOMY.2 includes AWAKEN.1, later separate NPC blessings and long-term sinks. 
