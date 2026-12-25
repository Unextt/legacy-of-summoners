/* RELEASE.1 — shared, offline locale service. No game state or save keys. */
(function(root){
  'use strict';
  const KEY='summoners-ui-language-v037';
  const PAIRS={
  "rift.ui.legend.relay.name": [
    "Смена караула",
    "Changing of the Guard"
  ],
  "rift.ui.legend.relay.scenario": [
    "Три разных элитных врага сменяют друг друга без передышки.",
    "Three different elites replace each other without a break."
  ],
  "rift.ui.legend.sanctuary.name": [
    "Тихая гавань",
    "Quiet Haven"
  ],
  "rift.ui.legend.sanctuary.scenario": [
    "После первого боя вернётся до 35% максимального здоровья. Затем бой с хранителем.",
    "After the first fight, recover up to 35% of max health, then face the guardian."
  ],
  "rift.ui.legend.glass.name": [
    "Хрупкий трон",
    "Fragile Throne"
  ],
  "rift.ui.legend.glass.scenario": [
    "Один хранитель с малым запасом здоровья: три быстрые атаки, затем пауза.",
    "One fragile guardian: three quick attacks, then a pause."
  ],
  "rift.ui.legend.flood.name": [
    "Прилив теней",
    "Shadow Tide"
  ],
  "rift.ui.legend.flood.scenario": [
    "Два боя до хранителя. Он чередует быстрые и медленные атаки каждые 4 секунды.",
    "Two fights before the guardian, who alternates fast and slow attacks every 4 seconds."
  ],
  "rift.ui.legendInStorage": [
    "На складе",
    "In storage"
  ],
  "rift.ui.legendInBag": [
    "В сумке",
    "In bag"
  ],
  "rift.ui.scenarioForm.relayFirst": [
    "Первый дозорный",
    "First sentinel"
  ],
  "rift.ui.scenarioForm.relaySecond": [
    "Второй дозорный",
    "Second sentinel"
  ],
  "rift.ui.scenarioForm.relayThird": [
    "Последний дозорный",
    "Final sentinel"
  ],
  "rift.ui.scenarioForm.sanctuaryWatch": [
    "Страж гавани",
    "Haven sentinel"
  ],
  "rift.ui.scenarioForm.sanctuaryKeeper": [
    "Хранитель гавани",
    "Haven guardian"
  ],
  "rift.ui.scenarioForm.glassKeeper": [
    "Хранитель трона",
    "Throne guardian"
  ],
  "rift.ui.scenarioForm.floodWave": [
    "Волна врагов",
    "Enemy wave"
  ],
  "rift.ui.scenarioForm.floodKeeper": [
    "Хранитель прилива",
    "Tide guardian"
  ],
  "rift.log.glassPause": [
    "Серия хранителя закончилась: передышка",
    "The guardian pauses after its attack burst"
  ],
  "rift.log.glassBurst": [
    "Хранитель начинает серию",
    "The guardian begins an attack burst"
  ],
  "rift.log.floodRush": [
    "Прилив: атаки хранителя учащаются",
    "High tide: the guardian attacks faster"
  ],
  "rift.log.floodEbb": [
    "Отлив: атаки хранителя замедляются",
    "Low tide: the guardian attacks slower"
  ],
  "rift.log.relayHandoff": [
    "Следующий дозорный сменяет поверженного",
    "The next sentinel replaces the defeated one"
  ],
  "rift.log.sanctuaryHeal": [
    "Тихая гавань восстанавливает часть здоровья",
    "Quiet Haven restores some health"
  ],
  "rift.log.relayMeter": [
    "Смена дозора",
    "Sentinel handoff"
  ],
  "rift.ui.scenarioForm.return": [
    "Возвращение хранителя",
    "Guardian returns"
  ],
  "rift.ui.scenarioForm.pursuit": [
    "Хранитель перед погоней",
    "Guardian before the chase"
  ],
  "rift.ui.scenarioForm.waveFinal": [
    "Последняя волна",
    "Final wave"
  ],
  "rift.ui.scenarioForm.wave": [
    "Волна врагов",
    "Enemy wave"
  ],
  "rift.ui.scenarioForm.keeperSecond": [
    "Второй хранитель",
    "Second guardian"
  ],
  "rift.ui.scenarioForm.keeperFirst": [
    "Первый хранитель",
    "First guardian"
  ],
  "rift.ui.scenarioForm.echo": [
    "Призрачное эхо",
    "Spectral echo"
  ],
  "rift.ui.scenarioForm.keeper": [
    "Хранитель",
    "Guardian"
  ],
  "rift.ui.scenarioFight": [
    "Следующий бой",
    "Next battle"
  ],
  "rift.ui.scenarioMarkWin": [
    "Победа вручную: +1 метка",
    "Manual victory: +1 mark"
  ],
  "rift.ui.scenarioMarkAuto": [
    "Метка только без автобоя и автонавыков",
    "Marks require no auto battle or auto-cast"
  ],
  "rift.ui.scenarioMarkTier": [
    "Метка: ур. 150 и ступень VII–VIII",
    "Mark: Lv. 150 and tier VII–VIII"
  ],
  "rift.ui.legend.reverse.scenario": [
    "На 55% здоровья хранитель отступает. Догони его для финального боя.",
    "At 55% health, the guardian retreats and returns after the chase."
  ],
  "rift.ui.legend.reverse.name": [
    "Охота наоборот",
    "Reverse Hunt"
  ],
  "rift.ui.legend.borrowed.scenario": [
    "Три быстрые волны. Между ними вернётся часть маны, таймера нет.",
    "Three fast waves. Recover some mana between them, with no time limit."
  ],
  "rift.ui.legend.duet.scenario": [
    "Два разных хранителя подряд, без обычных комнат.",
    "Face two different guardians in a row, with no regular rooms."
  ],
  "rift.ui.legend.echo.scenario": [
    "Хранитель, затем его призрачное эхо с быстрыми магическими атаками.",
    "Face the guardian, then its spectral echo with fast magic attacks."
  ],
  "rift.ui.legendManual": [
    "Выключить автобой и автонавыки",
    "Turn off auto battle and auto-cast"
  ],
  "rift.ui.browseStones": [
    "Другие камни",
    "Other stones"
  ],
  "rift.ui.pickStone": ["Камень разлома", "Rift stone"],
  "rift.ui.routeAndLoot": ["Маршрут и добыча", "Route and loot"],
  "rift.ui.manageStone": ["Управление камнем", "Manage stone"],
  "rift.ui.extrasShortcut": ["Настройки", "Settings"],
  "rift.ui.hallSections": ["Разделы разломов", "Rift sections"],
  "rift.ui.emptyQueue": ["Очередь пуста. Добавь камень из карточки выше.", "The queue is empty. Add a stone from the card above."],
  "rift.ui.compactLevel": ["Ориентир: ур. {level}", "Suggested: Lv. {level}"],
  "rift.ui.compactHard": ["Сложно · ур. {level}", "Hard · Lv. {level}"],
  "rift.ui.compactPractice": ["Тренировка · без кубов", "Practice · no cubes"],
  "rift.ui.compactLoot": ["Кубы ×{count} за победу", "Cubes ×{count} on victory"],
  "rift.ui.compactNamedLoot": ["Кубы ×{count} · без ставки", "Cubes ×{count} · no wager"],
  "rift.ui.glanceTitle": [
    "За победу",
    "On victory"
  ],
  "rift.ui.glanceCubes": [
    "Оружейные кубы ×{count} без риска",
    "Weapon cubes ×{count}, no wager"
  ],
  "rift.ui.glanceGear": [
    "3 шанса на снаряжение",
    "3 gear rolls"
  ],
  "rift.ui.glanceEcho": [
    "Шанс добычи Эха",
    "Chance at Echo loot"
  ],
  "rift.ui.glanceNewStone": [
    "Шанс нового камня",
    "Chance at a new stone"
  ],
  "rift.ui.glanceMark": [
    "Метка за особую цель",
    "Mark for the manual objective"
  ],
  "rift.ui.queueFull": [
    "Очередь заполнена: 3 из 3.",
    "The queue is full: 3 of 3."
  ],
  "rift.ui.routeDetails": [
    "Маршрут и модификаторы ({count})",
    "Route and modifiers ({count})"
  ],
  "rift.ui.queueShortcut": [
    "Очередь {count}/3",
    "Queue {count}/3"
  ],
  "rift.ui.legendShortcut": [
    "Именные",
    "Named"
  ],
  "rift.ui.namedGearFloor": ["Гарант: {rarity}+ · ещё 2 шанса", "Guaranteed: {rarity}+ · 2 extra rolls"],
  "rift.ui.legendShortcutReady": [
    "Камень готов к получению",
    "Stone ready to claim"
  ],
  "rift.ui.autoSettings": [
    "Автобой и офлайн",
    "Auto battle and offline"
  ],
  "rift.ui.namedStone": [
    "Именной камень",
    "Named stone"
  ],
  "rift.ui.namedStones": [
    "Именные камни",
    "Named stones"
  ],
  "rift.ui.namedRules": [
    "Можно хранить. Без очереди, продажи и перековки.",
    "Can be stored, but not queued, sold, or reforged."
  ],
  "rift.ui.legendCount": [
    "Победы в разных темах: {count} из {needed}",
    "Wins in different themes: {count} of {needed}"
  ],
  "rift.ui.markCount": [
    "Метки: {count}/{max}",
    "Marks: {count}/{max}"
  ],
  "rift.ui.legendEarn": [
    "Победи в разломах {needed} разных тем без режима тренировки, чтобы выбрать именной камень.",
    "Win in rifts of {needed} different themes outside practice mode to choose a named stone."
  ],
  "rift.ui.legendReady": [
    "Можно взять один именной камень. Выбери в списке.",
    "You can claim one named stone. Pick one below."
  ],
  "rift.ui.legendHeld": [
    "У тебя уже есть именной камень в сумке или на складе.",
    "You already have a named stone in your bag or storage."
  ],
  "rift.ui.legendActs": [
    "Пройдено: {acts}",
    "Completed: {acts}"
  ],
  "rift.ui.legendList": [
    "Сценарии именных камней",
    "Named stone scenarios"
  ],
  "rift.ui.legendClaim": [
    "Взять: {name}",
    "Claim: {name}"
  ],
  "rift.ui.markHelp": [
    "На 150-м уровне пройди именной разлом VII–VIII без автобоя, автонавыков и офлайна, чтобы получить метку. Две метки и обычные материалы дают точный выбор свойства в кузнице.",
    "At level 150, clear a tier VII–VIII named rift without auto battle, auto-cast, or offline play to earn a mark. Spend two marks and regular materials to select an affix in the forge."
  ],
  "rift.ui.legendChooseTitle": [
    "Выбор перед хранителем",
    "Choose before the guardian"
  ],
  "rift.ui.legendChooseHint": [
    "Выбор сохранится до боя. Автобой возьмёт безопасный вариант без метки.",
    "Your choice is saved before the fight. Auto battle takes the safe option without a mark."
  ],
  "rift.ui.legendChoiceEarn": [
    "Метка за цель и победу. На хранителе отключи автобой и автонавыки.",
    "Earn a mark for the objective and victory. Disable auto battle and auto-cast for the guardian."
  ],
  "rift.ui.legendChoicePractice": [
    "Метка доступна только при входе на 150-м уровне на VII–VIII.",
    "Earn marks only when entering tier VII–VIII at level 150."
  ],
  "rift.ui.legendObjective": [
    "{name}: {count}/{target}",
    "{name}: {count}/{target}"
  ],
  "rift.ui.markAward": [
    "Метка разлома ×{count}",
    "Rift mark ×{count}"
  ],
  "rift.ui.legend.echo.name": [
    "Расколотое эхо",
    "Shattered Echo"
  ],
  "rift.ui.legend.echo.hint": [
    "Выбери: разбить защиту или выдержать тяжёлый удар.",
    "Choose: break the protection or face a heavy attack."
  ],
  "rift.ui.legend.echo.armor.title": [
    "Расколоть защиту",
    "Break the protection"
  ],
  "rift.ui.legend.echo.armor.description": [
    "Четыре прямых попадания снимают защиту. Засчитывается не чаще одного удара за 0,4 с; пока защита держится, прямой урон вдвое ниже.",
    "Four direct hits break the protection. One hit counts every 0.4 s; direct damage is halved until it breaks."
  ],
  "rift.ui.legend.echo.heavy.title": [
    "Встретить тяжёлый удар",
    "Face the heavy attack"
  ],
  "rift.ui.legend.echo.heavy.description": [
    "Прерви ранний тяжёлый удар или переживи его. Урон этого удара выше на 10%.",
    "Interrupt the early heavy attack or survive it. This hit deals 10% more damage."
  ],
  "rift.ui.legend.duet.name": [
    "Два удара",
    "Two Strikes"
  ],
  "rift.ui.legend.duet.hint": [
    "Строй ритм обычных атак и навыков. Питомец не обязателен.",
    "Find a rhythm with attacks and skills. No companion required."
  ],
  "rift.ui.legend.duet.alternating.title": [
    "Чередование",
    "Alternation"
  ],
  "rift.ui.legend.duet.alternating.description": [
    "Дважды переключись между обычной атакой героя и атакующим навыком. До этого прямой урон снижен на 45%.",
    "Switch twice between a basic hero attack and a damaging skill. Direct damage is reduced by 45% until then."
  ],
  "rift.ui.legend.duet.cadence.title": [
    "Размеренный ритм",
    "Steady cadence"
  ],
  "rift.ui.legend.duet.cadence.description": [
    "Два навыка героя должны нанести урон с интервалом от 2 с. До этого прямой урон снижен на 45%.",
    "Land two damaging hero skills at least 2 seconds apart. Direct damage is reduced by 45% until then."
  ],
  "rift.ui.legend.borrowed.name": [
    "Заёмное время",
    "Borrowed Time"
  ],
  "rift.ui.legend.borrowed.hint": [
    "Возьми ману сейчас в обмен на более опасный ранний удар или откажись.",
    "Take mana now in exchange for a stronger early attack, or decline."
  ],
  "rift.ui.legend.borrowed.borrow.title": [
    "Взять ману взаймы",
    "Borrow mana"
  ],
  "rift.ui.legend.borrowed.borrow.description": [
    "В начале боя вернётся до 40% максимальной маны. Прерви ранний тяжёлый удар (+25% урона) или переживи его.",
    "Recover up to 40% of max mana when the fight begins. Interrupt or survive the early heavy attack (+25% damage)."
  ],
  "rift.ui.legend.borrowed.decline.title": [
    "Не брать в долг",
    "Decline the loan"
  ],
  "rift.ui.legend.borrowed.decline.description": [
    "Обычный бой, без маны в долг и без метки за этот выбор.",
    "Fight as usual: no borrowed mana and no mark for this choice."
  ],
  "rift.ui.legendBagFull": [
    "Освободи место в сумке и выбери именной камень.",
    "Free up space in your bag, then choose a named stone."
  ],
  "rift.ui.glanceNamedCubes": [
    "Оружейные кубы ×{count}",
    "Weapon cubes ×{count}"
  ],
  "forge.legend.mode": [
    "Точная замена",
    "Exact replacement"
  ],
  "forge.legend.property": [
    "Новое свойство",
    "New property"
  ],
  "forge.legend.placeholder": [
    "Выбери свойство",
    "Choose a property"
  ],
  "forge.legend.note": [
    "Для предметов от {level} уровня. Меняется одно свойство, его значение случайно.",
    "For gear level {level} and above. Replaces one property; its value is rolled."
  ],
  "forge.legend.balance": [
    "Метки разлома: {owned}. Нужно: {cost}.",
    "Rift marks: {owned}. Required: {cost}."
  ],
  "forge.legend.offer": [
    "{gold} зол. · {count} × {material} · метки разлома ×{marks}",
    "{gold} gold · {count} × {material} · {marks} Rift marks"
  ],
  "forge.legend.saved": [
    "Предложение сохранено",
    "Offer saved"
  ],
  "forge.ui.freeValues": ["Можно перебросить значение любой строки. Тип свойства не изменится.", "Reroll the value of any line without changing the property type."],
  "forge.ui.singleChoose": ["Выбери свойство для замены. После первой оплаты менять тип можно будет только в этой строке.", "Choose a property. After the first payment, only its line can change type."],
  "forge.ui.singleFixed": ["Тип можно менять только у свойства «{property}». Значения можно перебрасывать у всех.", "Only {property} can change type. Any property can have its value rerolled."],
  "forge.ui.singleLegacy": ["У старого предмета нет отдельных строк для перековки. Его свойства сохранены.", "This legacy item has no separate reforge lines. Its properties are preserved."],
  "forge.ui.singleUnavailable": ["Для этой строки и направления нет подходящей замены.", "No eligible replacement for this line and focus."],
  "forge.ui.singleSaved": ["Предложение сохранено.", "Proposal saved."],
  "confirm.safe.lootLine.title": ["Перековать строку?", "Reforge this line?"],
  "confirm.safe.lootLine.body": ["Свойство: {property}. Цена: {gold} золота и {material} ×{count}. Результат можно отклонить.", "Property: {property}. Cost: {gold} gold and {material} ×{count}. You can decline the result."],
  "confirm.safe.lootLine.lock": ["После оплаты менять тип можно будет только в этой строке, даже если отклонить результат.", "After payment, only this line can change type, even if you decline the result."],
  "confirm.safe.lootLine.accept": ["Оплатить попытку", "Pay for attempt"],
  "confirm.safe.riftExact.title": [
    "Точная замена свойства",
    "Exact property replacement"
  ],
  "confirm.safe.riftExact.body": [
    "Заменить «{oldProperty}» на «{property}»? Цена попытки: {gold} золота, {count} × {material}, метки разлома ×{marks}. Значение случайно. При отказе оплата не возвращается.",
    "Replace {oldProperty} with {property}? This attempt costs {gold} gold, {count} × {material}, and {marks} Rift marks. The value is rolled. Declining the offer does not refund the cost."
  ],
  "confirm.safe.riftExact.accept": [
    "Создать предложение",
    "Create offer"
  ],
  "roots.ui.options": [
    "Подготовка к походу",
    "Prepare the run"
  ],
  "roots.ui.difficulty": [
    "Сложность",
    "Difficulty"
  ],
  "roots.ui.slot": [
    "Слот награды",
    "Reward slot"
  ],
  "roots.ui.tier1": [
    "Обычная",
    "Standard"
  ],
  "roots.ui.tier2": [
    "Усиленная",
    "Hard"
  ],
  "roots.ui.unlock": [
    "Для усиленной: пройди подземелье, уровень героя — не ниже {level}.",
    "Hard unlock: clear the dungeon and reach hero level {level}."
  ],
  "roots.ui.hardUnlock": [
    "Усиленная доступна герою с ур. {level} после обычного прохождения.",
    "Hard requires hero level {level} and a Standard clear."
  ],
  "roots.ui.hardCombat": [
    "В усиленной опаснее приёмы стражей. Босс без изменений.",
    "On Hard, guards have tougher mechanics. The boss is unchanged."
  ],
  "roots.ui.hardRewardLevel": [
    "В усиленной уровень вещи — {level}. Слот тот же.",
    "On Hard, the item is level {level}, in the same slot."
  ],
  "roots.ui.hardChosen": [
    "Гарантированно: {slot}. Уровень вещи — {first}.",
    "Guaranteed: {slot}. Item level {first}."
  ],
  "roots.ui.hardHeavyDesc": [
    "При HP ≤{at}% враг готовит более сильный удар за {seconds} с. Прерви его или используй щит.",
    "At ≤{at}% HP, the enemy winds up a stronger attack in {seconds}s. Interrupt it or use a shield."
  ],
  "roots.ui.scaling": [
    "Усиленная: здоровье врагов +{hp}%, атака +{atk}%.",
    "Hard: enemies gain {hp}% health and {atk}% attack."
  ],
  "roots.ui.standard": [
    "Обычная: прежние здоровье и атака врагов.",
    "Standard: original enemy health and attack."
  ],
  "roots.ui.prep1": [
    "Совет: с ур. 5, с питомцем, бронёй и зельями.",
    "Recommended: Lv. 5+, with a pet, armor and potions."
  ],
  "roots.ui.prep2": [
    "Совет: возьми зелья и улучши экипировку перед входом.",
    "Bring potions and upgrade gear before entering."
  ],
  "roots.ui.chosen": [
    "Гарантированная награда: {slot} (ур. {first}).",
    "Guaranteed reward: {slot} (Lv. {first})."
  ],
  "roots.ui.chosenEither": [
    "Гарантированная награда: {slot} (ур. {first} или {second}).",
    "Guaranteed reward: {slot} (Lv. {first} or {second})."
  ],
  "roots.ui.random": [
    "Вещь, редкость и свойства случайны. Выбор сохраняется на следующие походы.",
    "The item, rarity and affixes are random. Your choice is remembered."
  ],
  "roots.ui.bark": [
    "Броня.",
    "Armor."
  ],
  "roots.ui.rage": [
    "Ярость.",
    "Rage."
  ],
  "roots.ui.barkDesc": [
    "Первые {hits} прямых попадания слабее на {cut}%. Тики не снимают слои.",
    "The first {hits} direct hits deal {cut}% less damage. Damage over time does not remove layers."
  ],
  "roots.ui.rageDesc": [
    "При HP ≤{at}% обычные удары сильнее на {bonus}%.",
    "At ≤{at}% HP, basic attacks deal {bonus}% more damage."
  ],
  "roots.ui.contract": [
    "{tier} · добыча: {slot}",
    "{tier} · reward: {slot}"
  ],
  "roots.ui.barkTip": [
    "Сбей броню быстрыми прямыми ударами.",
    "Break armor with quick direct hits."
  ],
  "roots.ui.rageTip": [
    "Прибереги щит, ослабление или сильный удар.",
    "Save a shield, a weaken effect or a burst hit."
  ],
  "roots.ui.layers": [
    "Слои брони: {left}/{max}",
    "Armor layers: {left}/{max}"
  ],
  "roots.ui.barkGone": [
    "Броня сбита",
    "Armor broken"
  ],
  "roots.ui.burstNow": [
    "Теперь удары наносят полный урон.",
    "Hits now deal full damage."
  ],
  "roots.ui.raging": [
    "Ярость · +{bonus}% к обычным ударам",
    "Rage · basic attacks +{bonus}%"
  ],
  "roots.ui.rageSoon": [
    "Ярость при HP врага ≤{at}%",
    "Rage at enemy HP ≤{at}%"
  ],
  "roots.ui.targetReward": [
    "Выбранная добыча",
    "Selected loot"
  ],
  "roots.ui.reserved": [
    "В сумке нет места. Освободи слот и забери вещь до следующего похода.",
    "Your bag is full. Free a slot and claim the item before your next run."
  ],
  "roots.ui.inBag": [
    "Получено в сумку.",
    "Collected to your bag."
  ],
  "roots.ui.claim": [
    "Забрать выбранную вещь",
    "Claim selected item"
  ],
  "roots.ui.claimed": [
    "Выбранная вещь добавлена в сумку.",
    "The selected item is in your bag."
  ],
  "roots.ui.saveError": [
    "Не удалось сохранить поход. Обнови страницу.",
    "Could not save your run. Reload the page."
  ],
  "roots.ui.prepCrypt": [
    "Совет: с ур. 10, с питомцем, улучшенной бронёй и зельями.",
    "Recommended: Lv. 10+, with a pet, upgraded armor and potions."
  ],
  "roots.ui.contractSlot": [
    "Добыча: {slot}",
    "Reward: {slot}"
  ],
  "roots.ui.recovery": [
    "Восстановление.",
    "Recovery."
  ],
  "roots.ui.recoverDesc": [
    "При здоровье ≤{at}% враг один раз готовится восстановить {hp}% макс. HP за {seconds} с.",
    "At ≤{at}% HP, the enemy spends {seconds}s preparing to heal {hp}% of max HP, once per fight."
  ],
  "roots.ui.recoverTip": [
    "Попади атакующим навыком, чтобы сорвать лечение.",
    "Land an attack skill to stop the heal."
  ],
  "roots.ui.recover.ready": [
    "Восстановление при HP врага ≤{at}%",
    "Recovery at enemy HP ≤{at}%"
  ],
  "roots.ui.recover.casting": [
    "Враг готовит лечение · {seconds} с",
    "Enemy is preparing to heal · {seconds}s"
  ],
  "roots.ui.recover.stopped": [
    "Лечение сорвано",
    "Heal interrupted"
  ],
  "roots.ui.recover.healed": [
    "Враг восстановил здоровье",
    "Enemy recovered health"
  ],
  "roots.ui.prepRegional": [
    "Совет: с ур. {level}, с улучшенной экипировкой, питомцем и зельями.",
    "Recommended: Lv. {level}+, with upgraded gear, a companion and potions."
  ],
  "roots.ui.prepFrost": [
    "Совет: с ур. 40, с улучшенной экипировкой, щитом и зельями.",
    "Recommended: Lv. 40+, with upgraded gear, a shield and potions."
  ],
  "roots.ui.chosenLevels": [
    "Гарантированная награда: {slot} (ур. {levels}).",
    "Guaranteed reward: {slot} (Lv. {levels})."
  ],
  "roots.ui.rareAlso": [
    "Уникальная вещь может выпасть дополнительно.",
    "A unique item can drop in addition to this reward."
  ],
  "roots.ui.heavy": [
    "Тяжёлая атака.",
    "Heavy attack."
  ],
  "roots.ui.heavyDesc": [
    "При здоровье ≤{at}% враг один раз готовит тяжёлый удар. Прерви его или используй щит.",
    "At ≤{at}% HP, the enemy winds up one heavy attack. Interrupt it or use a shield."
  ],
  "roots.ui.heavyTip": [
    "Прибереги прерывание или щит.",
    "Save an interrupt or a shield."
  ],
  "roots.ui.heavyReady": [
    "Тяжёлый удар при HP врага ≤{at}%",
    "Heavy attack at enemy HP ≤{at}%"
  ],
  "roots.ui.heavySpent": [
    "Повторного тяжёлого удара не будет.",
    "The heavy attack will not repeat."
  ],
  "log.extra.dungeonHeavy": [
    "Враг готовит тяжёлую атаку!",
    "The enemy is preparing a heavy attack!"
  ],
  "dungeonRetry.title": [
    "Перед следующим заходом",
    "Before the next run"
  ],
  "dungeonRetry.fact.heavy": [
    "Последний удар был тяжёлым. У врага осталось {hp}% здоровья.",
    "The final blow was a heavy attack. The enemy had {hp}% health left."
  ],
  "dungeonRetry.fact.healed": [
    "Враг успел восстановить здоровье. К концу боя у него осталось {hp}%.",
    "The enemy managed to heal and had {hp}% health left at the end."
  ],
  "dungeonRetry.fact.rage": [
    "Бой закончился, пока враг был в ярости. У него осталось {hp}% здоровья.",
    "The fight ended while the enemy was enraged. It had {hp}% health left."
  ],
  "dungeonRetry.fact.armor": [
    "Броня врага не была полностью сбита. У него осталось {hp}% здоровья.",
    "The enemy still had armor layers and {hp}% health left."
  ],
  "dungeonRetry.fact.boss": [
    "Ты дошёл до финального босса. У него осталось {hp}% здоровья.",
    "You reached the final boss. It had {hp}% health left."
  ],
  "dungeonRetry.fact.room": [
    "Ты проиграл в обычной комнате. У врага осталось {hp}% здоровья.",
    "You lost in a regular room. The enemy had {hp}% health left."
  ],
  "dungeonRetry.tip.heavy": [
    "Прибереги прерывание к предупреждению. Если его нет, используй щит до удара.",
    "Save your interrupt for the warning. If you have none, use a shield before the hit."
  ],
  "dungeonRetry.tip.healed": [
    "Попади атакующим навыком, пока враг готовит лечение. Обычный удар его не сорвёт.",
    "Land an attack skill while the enemy is preparing to heal. Basic attacks will not stop it."
  ],
  "dungeonRetry.tip.rage": [
    "Оставь щит или ослабление на конец комнаты, когда удары врага сильнее.",
    "Save a shield or weaken effect for the end of the room, when the enemy hits harder."
  ],
  "dungeonRetry.tip.armor": [
    "Сначала сними слои быстрыми прямыми ударами, потом используй сильный навык.",
    "Break the layers with quick direct hits before using a powerful skill."
  ],
  "dungeonRetry.tip.boss": [
    "Проверь броню и запас зелий. Прибереги прерывание или щит к тяжёлой атаке.",
    "Check your armor and potions. Save an interrupt or shield for the heavy attack."
  ],
  "dungeonRetry.tip.summoner": [
    "Проверь обучение и вещи питомца. Если не хватает защиты, возьми питомца со щитом или лечением.",
    "Check your companion’s training and gear. If you need more defense, bring one that shields or heals."
  ],
  "dungeonRetry.tip.room": [
    "Улучши броню, возьми зелья и проверь, готов ли защитный навык.",
    "Upgrade your armor, bring potions, and make sure your defensive skill is ready."
  ],
  "dungeonRetry.inventory": [
    "К экипировке",
    "Gear"
  ],
  "dungeonRetry.skills": [
    "К навыкам",
    "Skills"
  ],
  "dungeonRetry.close": [
    "Понятно",
    "Got it"
  ],
  "app.title": [
    "Наследие призывателей",
    "Legacy of Summoners"
  ],
  "chat.notice.awakening0": ["V0.37 «Пробуждение силы». На рангах 6, 8 и 10 у навыков появляются связки. Открой описание навыка, чтобы узнать условие.", "V0.37 Awakening of Power. Skills gain combo effects at ranks 6, 8 and 10. Open a skill to see its trigger."],
  "chat.notice.awakening1": ["В инвентаре можно записать три набора экипировки и талантов. Защити вещи звездой, чтобы случайно их не продать.", "Store up to three equipment and talent sets in your inventory. Star items to protect them from accidental sale."],
  "ui.awakening.0": ["☆ Избранное", "☆ Favorite"],
  "ui.awakening.1": ["★ Убрать", "★ Remove"],
  "ui.awakening.2": ["Открытые", "Unlocked"],
  "ui.awakening.3": ["Лавка", "Shop"],
  "ui.awakening.4": ["Аукцион", "Auction"],
  "ui.awakening.5": ["Деревня", "Village"],
  "ui.awakening.6": ["Как выбрать карту", "Choosing a card"],
  "ui.awakening.7": ["Активная карта", "Active card"],
  "ui.awakening.8": ["История", "History"],
  "ui.awakening.9": ["Соперники", "Rivals"],
  "ui.awakening.10": ["Дуэль", "Duel"],
  "ui.awakening.11": ["Реванш", "Rematch"],
  "app.gameTitle": [
    "Наследие призывателей — V0.37",
    "Legacy of Summoners — V0.37"
  ],
  "app.patch": [
    "V0.37 · Пробуждение силы",
    "V0.37 · Awakening of Power"
  ],
  "app.candidate": [
    "Одиночная игра · Офлайн",
    "Single player · Offline"
  ],
  "app.era": [
    "Новая эра",
    "New Era"
  ],
  "language.label": [
    "Язык",
    "Language"
  ],
  "language.preview": [
    "Английский перевод ещё не завершён.",
    "English preview: some content is still in Russian."
  ],
  "entry.subtitle": [
    "Выбери происхождение. Профессия откроется позже.",
    "Choose your origin. Your class unlocks later."
  ],
  "entry.name": [
    "Имя героя",
    "Hero name"
  ],
  "entry.begin": [
    "Начать путешествие",
    "Begin your journey"
  ],
  "entry.race": [
    "Происхождение героя",
    "Hero origin"
  ],
  "race.shadow.name": [
    "Ночные",
    "Nightborn"
  ],
  "race.shadow.short": [
    "Магия и мана",
    "Magic and mana"
  ],
  "race.shadow.detail": [
    "Мана +10%, сила атаки +4% до округления. Расовые умения наносят магический урон, похищают жизнь и ослабляют врага.",
    "Mana +10%, attack power +4% before rounding. Racial skills deal magic damage, drain life and weaken enemies."
  ],
  "race.dawn.name": [
    "Рождённые светом",
    "Lightborn"
  ],
  "race.dawn.short": [
    "Здоровье и защита",
    "Health and defense"
  ],
  "race.dawn.detail": [
    "Максимум HP +10%, физическая защита +1. Расовые умения лечат героя, ослабляют удары и создают усиленный щит.",
    "Max HP +10%, physical defense +1. Racial skills heal your hero, weaken incoming attacks and grant a stronger shield."
  ],
  "race.wild.name": [
    "Дети леса",
    "Forestkin"
  ],
  "race.wild.short": [
    "Атаки и питомцы",
    "Attacks and pets"
  ],
  "race.wild.detail": [
    "Базовый интервал обычных атак 1,125 вместо 1,25 сек. (кроме особых правил профессий), сила питомца +10%. Расовые умения дают яд, лечение и ускорение.",
    "Base normal attack interval: 1.125 instead of 1.25 seconds (except for special class rules), pet power +10%. Racial skills grant poison, healing and haste."
  ],
  "nav.label": [
    "Основная навигация",
    "Main navigation"
  ],
  "nav.hunt": [
    "Мир",
    "World"
  ],
  "nav.inventory": [
    "Вещи",
    "Gear"
  ],
  "nav.pets": [
    "Питомцы",
    "Pets"
  ],
  "nav.skills": [
    "Навыки",
    "Skills"
  ],
  "nav.shop": [
    "Лавка",
    "Shop"
  ],
  "nav.settings": [
    "Ещё",
    "More"
  ],
  "common.back": [
    "‹ Назад",
    "‹ Back"
  ],
  "common.help": [
    "Справка",
    "Help"
  ],
  "common.on": [
    "ВКЛ",
    "ON"
  ],
  "common.off": [
    "ВЫКЛ",
    "OFF"
  ],
  "battle.paused": [
    "Бой на паузе",
    "Battle paused"
  ],
  "battle.running": [
    "Бой продолжается",
    "Battle in progress"
  ],
  "battle.run": [
    "Забег в процессе",
    "Run in progress"
  ],
  "battle.return": [
    "К бою",
    "Return to battle"
  ],
  "launch.enter": [
    "Войти в игру",
    "Play"
  ],
  "launch.help": [
    "Установка и сохранения",
    "Installation and saves"
  ],
  "launch.install": [
    "При первом запуске подключитесь к интернету и дождитесь загрузки всех файлов. На iPhone добавьте эту страницу в Safari через «Поделиться» → «На экран Домой». Затем откройте приложение с экрана «Домой» при включённом интернете и дождитесь готовности кэша также в нём.",
    "Connect to the internet on your first launch and wait for all files to download. On iPhone, use Safari: Share → Add to Home Screen. Open the installed app while online and wait for the offline cache to finish there too."
  ],
  "launch.backup": [
    "Перед обновлением или переустановкой экспортируй сохранение из игры.",
    "Export your game save before updating or reinstalling."
  ],
  "launch.credits": [
    "Авторы и лицензии графики",
    "Artwork credits and licenses"
  ],
  "launch.noscript": [
    "Для игры необходим JavaScript.",
    "JavaScript is required to play."
  ],
  "pwa.checking": [
    "Проверяем офлайн-кэш…",
    "Checking offline cache…"
  ],
  "pwa.retry": [
    "Повторить загрузку / проверку",
    "Retry download / check"
  ],
  "pwa.installing": [
    "Загружаем файлы для офлайн-режима (около 86 МБ). Не закрывайте страницу.",
    "Downloading files for offline play (about 86 MB). Keep this page open."
  ],
  "pwa.waiting": [
    "Обновление готово. Закройте все открытые окна игры и откройте снова.",
    "Update ready. Close all open game windows, then reopen the game."
  ],
  "pwa.notReady": [
    "Офлайн-кэш пока не готов. Проверьте подключение.",
    "Offline cache is not ready yet. Check your connection."
  ],
  "pwa.repair": [
    "Проверяем и восстанавливаем файлы…",
    "Checking and repairing files…"
  ],
  "pwa.ready": [
    "Офлайн-кэш готов: {count}/{total} файлов. Можно играть без интернета.",
    "Offline cache ready: {count}/{total} files. You can play without internet."
  ],
  "pwa.old": [
    "Обновление ещё не активировано. Закройте все окна игры и откройте снова.",
    "Update not active yet. Close all game windows, then reopen the game."
  ],
  "pwa.incomplete": [
    "Офлайн-кэш неполный. Откройте страницу с интернетом и повторите проверку.",
    "Offline cache is incomplete. Go online and retry the check."
  ],
  "pwa.checkFail": [
    "Не удалось подтвердить офлайн-кэш. Проверьте подключение и повторите.",
    "Could not verify offline cache. Check your connection and retry."
  ],
  "pwa.https": [
    "Офлайн-установка недоступна: нужен HTTPS (для локального теста — localhost).",
    "Offline installation unavailable: HTTPS is required (localhost works for testing)."
  ],
  "pwa.redundant": [
    "Загрузка не завершена. Проверьте интернет и свободное место.",
    "Download incomplete. Check your connection and free storage."
  ],
  "pwa.installFail": [
    "Не удалось установить офлайн-кэш. Проверьте HTTPS и интернет.",
    "Could not install offline cache. Check HTTPS and your connection."
  ],
  "settings.heading": [
    "Игра и настройки",
    "Game and settings"
  ],
  "settings.back": [
    "‹ Ещё",
    "‹ More"
  ],
  "settings.farm": [
    "Автоохота",
    "Auto hunt"
  ],
  "settings.save": [
    "Сохранения",
    "Saves"
  ],
  "settings.history": [
    "Добыча",
    "Loot"
  ],
  "settings.meter": [
    "Статистика боя",
    "Battle stats"
  ],
  "settings.display": [
    "Графика",
    "Graphics"
  ],
  "settings.log": [
    "Журнал",
    "Log"
  ],
  "settings.about": [
    "Об игре",
    "About"
  ],
  "settings.sound": [
    "Звук: {state}",
    "Sound: {state}"
  ],
  "settings.volume": [
    "Громкость",
    "Volume"
  ],
  "settings.effects": [
    "Графика и эффекты",
    "Graphics and effects"
  ],
  "settings.background": [
    "Эффекты фона",
    "Background effects"
  ],
  "settings.auto": [
    "Автоматические",
    "Automatic"
  ],
  "settings.high": [
    "Высокие",
    "High"
  ],
  "settings.medium": [
    "Средние",
    "Medium"
  ],
  "settings.low": [
    "Низкие",
    "Low"
  ],
  "settings.off": [
    "Выключены",
    "Off"
  ],
  "settings.battleFx": [
    "Боевые эффекты: {state}",
    "Battle effects: {state}"
  ],
  "settings.skillFx": [
    "Анимации навыков",
    "Skill animations"
  ],
  "settings.collectionFx": [
    "Эффекты коллекций: {state}",
    "Collection effects: {state}"
  ],
  "settings.theme": [
    "Цветовая тема",
    "Color theme"
  ],
  "settings.themeHint": [
    "Оформление меняется сразу. Цвета редкости и боевых эффектов сохраняются.",
    "Themes apply instantly. Rarity and battle effect colors stay the same."
  ],
  "theme.legacy": [
    "Наследие",
    "Legacy"
  ],
  "theme.abyss": [
    "Бездна",
    "Abyss"
  ],
  "theme.crimson": [
    "Багровый закат",
    "Crimson Sunset"
  ],
  "theme.emerald": [
    "Изумрудный лес",
    "Emerald Forest"
  ],
  "theme.frost": [
    "Ледяная вечность",
    "Frozen Eternity"
  ],
  "theme.obsidian": [
    "Обсидиан",
    "Obsidian"
  ],
  "theme.phoenix": [
    "Пепел феникса",
    "Phoenix Ash"
  ],
  "world.heading": [
    "Живой мир",
    "Living World"
  ],
  "world.simulated": [
    "500 виртуальных игроков · локальная симуляция",
    "500 simulated players · offline simulation"
  ],
  "world.chat": [
    "Мировой чат",
    "World chat"
  ],
  "world.arena": [
    "Арена",
    "Arena"
  ],
  "world.market": [
    "Биржа мира",
    "World market"
  ],
  "world.rank": [
    "Рейтинги",
    "Rankings"
  ],
  "world.relations": [
    "Знакомства",
    "Relationships"
  ],
  "world.stories": [
    "Истории",
    "Stories"
  ],
  "about.solo": [
    "Новая эра · одиночная офлайн-RPG",
    "New Era · single-player offline RPG"
  ],
  "about.simulated": [
    "Чат, арена и торговля с виртуальными игроками работают на устройстве. Покупок за реальные деньги нет.",
    "Chat, arena and trading with simulated players run on your device. There are no real-money purchases."
  ],
  "about.credits": [
    "Звук по умолчанию выключен. Иконки: Font Awesome Free 5 (CC BY 4.0), адаптированы; дополнительные векторные символы и звуки — оригинальные.",
    "Sound is off by default. Icons: Font Awesome Free 5 (CC BY 4.0), adapted; additional vector symbols and sounds are original."
  ],
  "about.license": [
    "Лицензия",
    "License"
  ],
  "save.heading": [
    "Сохранение",
    "Save"
  ],
  "save.summary": [
    "Побед: {wins} · Боссов: {bosses}/{total}",
    "Victories: {wins} · Bosses: {bosses}/{total}"
  ],
  "save.info": [
    "Автосохранение после действий. Разлом сохраняется при перезапуске, обычный бой отменяется. Перед обновлением или переустановкой экспортируй сохранение. Импорт не начисляет прошлое отсутствие.",
    "Progress saves after actions. Rifts persist after restart; regular battles are cancelled. Export your save before updating or reinstalling. Importing does not grant previous offline rewards."
  ],
  "save.export": [
    "Экспорт",
    "Export"
  ],
  "save.import": [
    "Импорт",
    "Import"
  ],
  "save.restart": [
    "Начать заново",
    "Start over"
  ],
  "save.deleteWarning": [
    "Текущий герой будет удалён. Сначала экспортируй сохранение.",
    "Your current hero will be deleted. Export your save first."
  ],
  "save.newGame": [
    "Новая игра",
    "New game"
  ],
  "migration.heading": [
    "Перенос сохранения",
    "Transfer a save"
  ],
  "migration.recover": [
    "Восстановить проверенную копию",
    "Restore verified backup"
  ],
  "migration.damaged": [
    "Новый профиль не удалось прочитать. Не создавай героя поверх него; импортируй резервную копию.",
    "Your current profile could not be read. Do not overwrite it; import a backup."
  ],
  "migration.detected": [
    "{name} · ур. {level} · прежний профиль найден. Будет создана копия.",
    "{name} · Lv. {level} · previous profile detected. A copy will be created."
  ],
  "migration.transfer": [
    "Перенести профиль V0.13 / V0.13.1",
    "Transfer V0.13 / V0.13.1 profile"
  ],
  "migration.noFile": [
    "Можно импортировать ранее экспортированный файл.",
    "You can import a previously exported save."
  ],
  "migration.importFile": [
    "Импорт из файла",
    "Import from file"
  ],
  "migration.invalid": [
    "Файл несовместим или повреждён.",
    "The file is incompatible or corrupted."
  ],
  "migration.active": [
    "Сначала открой прежнюю версию, получи офлайн-награды и заверши бой или подземелье.",
    "Open the previous version, claim offline rewards and finish any battle or dungeon first."
  ],
  "migration.unwrapped": [
    "Для новых улучшений нужен файл экспорта новой версии.",
    "New upgrades require a save exported by the newer version."
  ],
  "migration.exists": [
    "Новый профиль уже существует. Используй явный импорт через настройки.",
    "A new profile already exists. Import explicitly through settings."
  ],
  "migration.sourceChanged": [
    "Старое сохранение изменилось. Повтори выбор.",
    "The old save changed. Select it again."
  ],
  "migration.clock": [
    "Проверь время устройства.",
    "Check your device clock."
  ],
  "migration.storage": [
    "Не удалось записать сохранение. Прежний профиль оставлен без изменений.",
    "Could not write the save. Your previous profile is unchanged."
  ],
  "migration.failed": [
    "Импорт не выполнен.",
    "Import failed."
  ],
  "migration.confirmRecover": [
    "Восстановить проверенную копию? Время после неё не будет засчитано повторно.",
    "Restore the verified backup? Time after the backup will not be counted again."
  ],
  "migration.confirmCopy": [
    "Создать отдельную копию старого профиля? Старая версия останется без изменений.",
    "Create a separate copy of the old profile? The previous version will remain unchanged."
  ],
  "migration.confirmImport": [
    "Импортировать профиль? Сохранения прежних версий остаются на устройстве. Если новый профиль уже есть, будет сохранена его резервная копия.",
    "Import this profile? Older saves remain on the device. If a current profile exists, a backup will be kept."
  ],
  "migration.recoverChanged": [
    "Профиль или резервная копия изменились. Обнови игру, прежде чем продолжать.",
    "The profile or backup changed. Reload the game before continuing."
  ],
  "migration.recoverSuccess": [
    "Профиль восстановлен из проверенной копии.",
    "The profile was restored from the verified backup."
  ],
  "migration.recoverFail": [
    "Нет доступа к копии. Проверь место или импортируй файл.",
    "Cannot access the backup. Check free space or import a file."
  ],
  "migration.success": [
    "Сохранение перенесено. Исходная версия не изменена.",
    "Save transferred. The original is unchanged."
  ],
  "migration.cancel": [
    "Импорт отменён.",
    "Import cancelled."
  ],
  "entry.existing": [
    "Найдено существующее сохранение. Импортируй копию, не перезаписывай его.",
    "An existing save was found. Import a copy instead of overwriting it."
  ],
  "entry.storage": [
    "Хранилище недоступно.",
    "Storage unavailable."
  ],
  "path.mage.name": [
    "Маг",
    "Mage"
  ],
  "path.warrior.name": [
    "Воин",
    "Warrior"
  ],
  "path.summoner.name": [
    "Призыватель",
    "Summoner"
  ],
  "spec.chaos.name": [
    "Маг хаоса",
    "Chaos Mage"
  ],
  "spec.oracle.name": [
    "Оракул",
    "Oracle"
  ],
  "spec.guardian.name": [
    "Страж",
    "Guardian"
  ],
  "spec.ravager.name": [
    "Разрушитель",
    "Ravager"
  ],
  "spec.beast.name": [
    "Зверовод",
    "Beastmaster"
  ],
  "spec.spirit.name": [
    "Хранитель духов",
    "Spiritkeeper"
  ],
  "spec.pyro.name": [
    "Пиромант",
    "Pyromancer"
  ],
  "spec.frostseer.name": [
    "Ледяной пророк",
    "Frostseer"
  ],
  "spec.bloodsage.name": [
    "Кровавый мудрец",
    "Blood Sage"
  ],
  "spec.assassin.name": [
    "Ассасин",
    "Assassin"
  ],
  "spec.templar.name": [
    "Храмовник",
    "Templar"
  ],
  "spec.ranger.name": [
    "Следопыт",
    "Ranger"
  ],
  "spec.dragonmaster.name": [
    "Драконий владыка",
    "Dragonmaster"
  ],
  "spec.wardenpet.name": [
    "Хранитель стаи",
    "Packwarden"
  ],
  "spec.soulbinder.name": [
    "Связующий души",
    "Soulbinder"
  ],
  "skill.bolt.name": [
    "Теневой импульс",
    "Shadow Pulse"
  ],
  "skill.drain.name": [
    "Похищение жизни",
    "Life Drain"
  ],
  "skill.curse.name": [
    "Печать слабости",
    "Seal of Weakness"
  ],
  "skill.ward.name": [
    "Теневой покров",
    "Shadow Veil"
  ],
  "skill.stun.name": [
    "Разрыв воли",
    "Will Break"
  ],
  "skill.arcane.name": [
    "Рунный всплеск",
    "Runic Burst"
  ],
  "skill.cleave.name": [
    "Рассекающий удар",
    "Cleave"
  ],
  "skill.bond.name": [
    "Зов крови",
    "Blood Call"
  ],
  "skill.calamity.name": [
    "Разлом",
    "Rift"
  ],
  "skill.renewal.name": [
    "Обновление",
    "Renewal"
  ],
  "skill.bastion.name": [
    "Бастион",
    "Bastion"
  ],
  "skill.frenzy.name": [
    "Ярость",
    "Frenzy"
  ],
  "skill.huntcall.name": [
    "Дикий натиск",
    "Wild Assault"
  ],
  "skill.spiritward.name": [
    "Духовный оберег",
    "Spirit Ward"
  ],
  "skill.sig_pyro.name": [
    "Метеор",
    "Meteor"
  ],
  "skill.sig_frostseer.name": [
    "Ледяная печать",
    "Ice Seal"
  ],
  "skill.sig_bloodsage.name": [
    "Кровавый вихрь",
    "Blood Vortex"
  ],
  "skill.sig_assassin.name": [
    "Точный разрез",
    "Precision Cut"
  ],
  "skill.sig_templar.name": [
    "Световая крепость",
    "Fortress of Light"
  ],
  "skill.sig_ranger.name": [
    "Залп",
    "Volley"
  ],
  "skill.sig_dragonmaster.name": [
    "Зов древних",
    "Call of the Ancients"
  ],
  "skill.sig_wardenpet.name": [
    "Общее дыхание",
    "Shared Breath"
  ],
  "skill.sig_soulbinder.name": [
    "Печать единства",
    "Seal of Unity"
  ],
  "skill.astral.name": [
    "Астральный разряд",
    "Astral Discharge"
  ],
  "skill.onslaught.name": [
    "Неудержимый натиск",
    "Relentless Assault"
  ],
  "skill.pack.name": [
    "Зов стаи",
    "Pack Call"
  ],
  "skill.legend_chaos_1.name": [
    "Метка распада",
    "Mark of Decay"
  ],
  "skill.legend_chaos_2.name": [
    "Разрыв ткани",
    "Fabric Tear"
  ],
  "skill.legend_chaos_3.name": [
    "Коллапс",
    "Collapse"
  ],
  "skill.legend_oracle_1.name": [
    "Предвидение",
    "Foresight"
  ],
  "skill.legend_oracle_2.name": [
    "Поток маны",
    "Mana Flow"
  ],
  "skill.legend_oracle_3.name": [
    "Второе дыхание",
    "Second Wind"
  ],
  "skill.legend_pyro_1.name": [
    "Тлеющая печать",
    "Smoldering Seal"
  ],
  "skill.legend_pyro_2.name": [
    "Огненный вихрь",
    "Fire Vortex"
  ],
  "skill.legend_pyro_3.name": [
    "Пепельное солнце",
    "Ashen Sun"
  ],
  "skill.legend_frostseer_1.name": [
    "Морозный осколок",
    "Frost Shard"
  ],
  "skill.legend_frostseer_2.name": [
    "Ледяная тюрьма",
    "Ice Prison"
  ],
  "skill.legend_frostseer_3.name": [
    "Абсолютный ноль",
    "Absolute Zero"
  ],
  "skill.legend_bloodsage_1.name": [
    "Кровавая метка",
    "Blood Mark"
  ],
  "skill.legend_bloodsage_2.name": [
    "Жертвенный обряд",
    "Sacrificial Rite"
  ],
  "skill.legend_bloodsage_3.name": [
    "Пир крови",
    "Blood Feast"
  ],
  "skill.legend_guardian_1.name": [
    "Ответный удар",
    "Retaliation"
  ],
  "skill.legend_guardian_2.name": [
    "Несгибаемость",
    "Unyielding"
  ],
  "skill.legend_guardian_3.name": [
    "Последний бастион",
    "Last Bastion"
  ],
  "skill.legend_ravager_1.name": [
    "Натиск ярости",
    "Raging Assault"
  ],
  "skill.legend_ravager_2.name": [
    "Кровавое безумие",
    "Blood Madness"
  ],
  "skill.legend_ravager_3.name": [
    "Сокрушение",
    "Crush"
  ],
  "skill.legend_assassin_1.name": [
    "Теневой шаг",
    "Shadowstep"
  ],
  "skill.legend_assassin_2.name": [
    "Смертельный яд",
    "Deadly Poison"
  ],
  "skill.legend_assassin_3.name": [
    "Казнь",
    "Execution"
  ],
  "skill.legend_templar_1.name": [
    "Священный обет",
    "Sacred Oath"
  ],
  "skill.legend_templar_2.name": [
    "Отражающий свет",
    "Reflecting Light"
  ],
  "skill.legend_templar_3.name": [
    "Суд света",
    "Judgment of Light"
  ],
  "skill.legend_ranger_1.name": [
    "Прицельный выстрел",
    "Aimed Shot"
  ],
  "skill.legend_ranger_2.name": [
    "Ловушка охотника",
    "Hunter's Trap"
  ],
  "skill.legend_ranger_3.name": [
    "Град стрел",
    "Hail of Arrows"
  ],
  "skill.legend_beast_1.name": [
    "Охотничий клич",
    "Hunter's Cry"
  ],
  "skill.legend_beast_2.name": [
    "Свирепая стая",
    "Fierce Pack"
  ],
  "skill.legend_beast_3.name": [
    "Звериное безумие",
    "Bestial Madness"
  ],
  "skill.legend_spirit_1.name": [
    "Духовное исцеление",
    "Spirit Heal"
  ],
  "skill.legend_spirit_2.name": [
    "Завеса духов",
    "Spirit Veil"
  ],
  "skill.legend_spirit_3.name": [
    "Возрождение духа",
    "Spirit Revival"
  ],
  "skill.legend_dragonmaster_1.name": [
    "Драконье клеймо",
    "Dragon Brand"
  ],
  "skill.legend_dragonmaster_2.name": [
    "Дыхание древних",
    "Ancient Breath"
  ],
  "skill.legend_dragonmaster_3.name": [
    "Воля дракона",
    "Dragon's Will"
  ],
  "skill.legend_wardenpet_1.name": [
    "Знак стаи",
    "Pack Mark"
  ],
  "skill.legend_wardenpet_2.name": [
    "Общая стойкость",
    "Shared Resolve"
  ],
  "skill.legend_wardenpet_3.name": [
    "Великая стая",
    "Great Pack"
  ],
  "skill.legend_soulbinder_1.name": [
    "Резонанс душ",
    "Soul Resonance"
  ],
  "skill.legend_soulbinder_2.name": [
    "Нерушимая связь",
    "Unbreakable Bond"
  ],
  "skill.legend_soulbinder_3.name": [
    "Триединство",
    "Trinity"
  ],
  "pet.wolf.name": [
    "Серый волк",
    "Gray Wolf"
  ],
  "pet.skel.name": [
    "Скелет",
    "Skeleton"
  ],
  "pet.fairy.name": [
    "Теневая фея",
    "Shadow Fairy"
  ],
  "pet.mistlynx.name": [
    "Туманный хищник",
    "Mist Stalker"
  ],
  "pet.ironboar.name": [
    "Железный зверь",
    "Iron Beast"
  ],
  "pet.iceowl.name": [
    "Ледяной призрак",
    "Ice Wraith"
  ],
  "pet.starbat.name": [
    "Пожиратель света",
    "Light Eater"
  ],
  "pet.griffin.name": [
    "Грифон рассвета",
    "Dawn Griffin"
  ],
  "pet.titan.name": [
    "Рунный титан",
    "Rune Titan"
  ],
  "pet.seraph.name": [
    "Серафим",
    "Seraph"
  ],
  "pet.cerberus.name": [
    "Цербер бездны",
    "Abyss Cerberus"
  ],
  "pet.wyrm.name": [
    "Древний вирм",
    "Ancient Wyrm"
  ],
  "pet.barkheart.name": [
    "Страж корней",
    "Root Guardian"
  ],
  "pet.geode.name": [
    "Кристальный голем",
    "Crystal Golem"
  ],
  "pet.cinderwing.name": [
    "Крыло пепла",
    "Ashwing"
  ],
  "pet.mirehex.name": [
    "Болотная ведунья",
    "Marsh Witch"
  ],
  "pet.glyph.name": [
    "Рунописец",
    "Runescribe"
  ],
  "pet.rimefang.name": [
    "Снежный клык",
    "Frostfang"
  ],
  "pet.starweaver.name": [
    "Ткач звёзд",
    "Starweaver"
  ],
  "pet.dawnblade.name": [
    "Клинок рассвета",
    "Dawnblade"
  ],
  "pet.mirage.name": [
    "Дева миражей",
    "Mirage Maiden"
  ],
  "pet.nightclaw.name": [
    "Лунный ловчий",
    "Moon Hunter"
  ],
  "pet.lunaria.name": [
    "Жрица прилива",
    "Tide Priestess"
  ],
  "pet.skyward.name": [
    "Хранитель зенита",
    "Zenith Guardian"
  ],
  "pet.reaver.name": [
    "Жнец глубин",
    "Deep Reaver"
  ],
  "pet.foresight.name": [
    "Провидец пустоты",
    "Void Seer"
  ],
  "pet.oathkeeper.name": [
    "Рыцарь клятвы",
    "Oath Knight"
  ],
  "pet.dusk.name": [
    "Тень эпох",
    "Shadow of Ages"
  ],
  "zone.0.name": [
    "Лес пробуждения",
    "Awakening Forest"
  ],
  "zone.1.name": [
    "Забытые катакомбы",
    "Forgotten Catacombs"
  ],
  "zone.2.name": [
    "Пепельные руины",
    "Ashen Ruins"
  ],
  "zone.3.name": [
    "Туманные земли",
    "Mistlands"
  ],
  "zone.4.name": [
    "Железные пустоши",
    "Iron Wastes"
  ],
  "zone.5.name": [
    "Северный предел",
    "Northern Reach"
  ],
  "zone.6.name": [
    "Край угасших звёзд",
    "Land of Fading Stars"
  ],
  "zone.7.name": [
    "Земли рассвета",
    "Dawnlands"
  ],
  "zone.8.name": [
    "Стеклянная пустыня",
    "Glass Desert"
  ],
  "zone.9.name": [
    "Лунные топи",
    "Moon Marshes"
  ],
  "zone.10.name": [
    "Небесный разлом",
    "Sky Rift"
  ],
  "zone.11.name": [
    "Бездонный каньон",
    "Bottomless Canyon"
  ],
  "zone.12.name": [
    "Предел пустоты",
    "Void's Edge"
  ],
  "zone.13.name": [
    "Вечный престол",
    "Eternal Throne"
  ],
  "racial.shadow.bolt.name": [
    "Теневой импульс",
    "Shadow Pulse"
  ],
  "racial.shadow.drain.name": [
    "Похищение жизни",
    "Life Drain"
  ],
  "racial.shadow.curse.name": [
    "Проклятие уязвимости",
    "Curse of Vulnerability"
  ],
  "racial.shadow.ward.name": [
    "Плащ теней",
    "Shadow Cloak"
  ],
  "racial.shadow.stun.name": [
    "Разрыв воли",
    "Will Break"
  ],
  "racial.dawn.bolt.name": [
    "Кара света",
    "Light's Wrath"
  ],
  "racial.dawn.drain.name": [
    "Исцеляющее сияние",
    "Healing Radiance"
  ],
  "racial.dawn.curse.name": [
    "Печать правосудия",
    "Seal of Justice"
  ],
  "racial.dawn.ward.name": [
    "Божественный барьер",
    "Divine Barrier"
  ],
  "racial.dawn.stun.name": [
    "Ослепляющая вспышка",
    "Blinding Flash"
  ],
  "racial.wild.bolt.name": [
    "Удар дикого зверя",
    "Wild Beast Strike"
  ],
  "racial.wild.drain.name": [
    "Дыхание природы",
    "Nature's Breath"
  ],
  "racial.wild.curse.name": [
    "Ядовитые шипы",
    "Venom Thorns"
  ],
  "racial.wild.ward.name": [
    "Звериные инстинкты",
    "Beast Instincts"
  ],
  "racial.wild.stun.name": [
    "Оплетающие корни",
    "Entangling Roots"
  ],
  "profession.novice.name": [
    "Искатель",
    "Seeker"
  ],
  "skill.owner.common": [
    "Общие",
    "Common"
  ],
  "zone.0.short": [
    "Лес",
    "Forest"
  ],
  "zone.1.short": [
    "Катакомбы",
    "Catacombs"
  ],
  "zone.2.short": [
    "Руины",
    "Ruins"
  ],
  "zone.3.short": [
    "Туманы",
    "Mistlands"
  ],
  "zone.4.short": [
    "Пустоши",
    "Wastes"
  ],
  "zone.5.short": [
    "Север",
    "North"
  ],
  "zone.6.short": [
    "Край звёзд",
    "Stars"
  ],
  "zone.7.short": [
    "Рассвет",
    "Dawn"
  ],
  "zone.8.short": [
    "Пустыня",
    "Desert"
  ],
  "zone.9.short": [
    "Лунные топи",
    "Marshes"
  ],
  "zone.10.short": [
    "Небеса",
    "Sky"
  ],
  "zone.11.short": [
    "Каньон",
    "Canyon"
  ],
  "zone.12.short": [
    "Пустота",
    "Void"
  ],
  "zone.13.short": [
    "Престол",
    "Throne"
  ],
  "enemy.rat.name": [
    "Пещерная крыса",
    "Cave Rat"
  ],
  "enemy.wolf.name": [
    "Серый волк",
    "Gray Wolf"
  ],
  "enemy.guard.name": [
    "Лесной страж",
    "Forest Guardian"
  ],
  "enemy.skel.name": [
    "Скелет-разведчик",
    "Skeleton Scout"
  ],
  "enemy.shade.name": [
    "Теневая фея",
    "Shadow Fairy"
  ],
  "enemy.warden.name": [
    "Хранитель склепа",
    "Crypt Keeper"
  ],
  "enemy.golem.name": [
    "Каменный голем",
    "Stone Golem"
  ],
  "enemy.dragon.name": [
    "Дракон пепла",
    "Ash Dragon"
  ],
  "enemy.rootling.name": [
    "Корневой ползун",
    "Root Crawler"
  ],
  "enemy.rootking.name": [
    "Сердце корней",
    "Heart of Roots"
  ],
  "enemy.cryptguard.name": [
    "Страж гробницы",
    "Tomb Guardian"
  ],
  "enemy.cryptwraith.name": [
    "Призрак склепа",
    "Crypt Wraith"
  ],
  "enemy.cryptlord.name": [
    "Владыка склепа",
    "Crypt Lord"
  ],
  "enemy.ashguard.name": [
    "Пепельный рыцарь",
    "Ash Knight"
  ],
  "enemy.ashlord.name": [
    "Владыка пепла",
    "Lord of Ash"
  ],
  "enemy.nightguard.name": [
    "Страж бездны",
    "Abyss Guardian"
  ],
  "enemy.nightlord.name": [
    "Безымянный король",
    "Nameless King"
  ],
  "enemy.voidlord.name": [
    "Вестник пустоты",
    "Void Herald"
  ],
  "enemy.mistwolf.name": [
    "Туманный хищник",
    "Mist Stalker"
  ],
  "enemy.mistwitch.name": [
    "Болотная ведьма",
    "Marsh Witch"
  ],
  "enemy.mistking.name": [
    "Князь тумана",
    "Prince of Mist"
  ],
  "enemy.mistDungeonGuard.name": [
    "Страж: Затонувшая крепость",
    "Guard: Sunken Fortress"
  ],
  "enemy.mistDungeonBoss.name": [
    "Хранитель: Затонувшая крепость",
    "Keeper: Sunken Fortress"
  ],
  "enemy.ironbeast.name": [
    "Железный зверь",
    "Iron Beast"
  ],
  "enemy.ironmage.name": [
    "Рунный колдун",
    "Rune Warlock"
  ],
  "enemy.ironking.name": [
    "Титан пустоши",
    "Wasteland Titan"
  ],
  "enemy.ironDungeonGuard.name": [
    "Страж: Рунная шахта",
    "Guard: Rune Mine"
  ],
  "enemy.ironDungeonBoss.name": [
    "Хранитель: Рунная шахта",
    "Keeper: Rune Mine"
  ],
  "enemy.frostwolf.name": [
    "Морозный волк",
    "Frost Wolf"
  ],
  "enemy.frostmage.name": [
    "Ледяной призрак",
    "Ice Wraith"
  ],
  "enemy.frostking.name": [
    "Владыка зимы",
    "Lord of Winter"
  ],
  "enemy.frostDungeonGuard.name": [
    "Страж: Ледяная обитель",
    "Guard: Ice Sanctum"
  ],
  "enemy.frostDungeonBoss.name": [
    "Хранитель: Ледяная обитель",
    "Keeper: Ice Sanctum"
  ],
  "enemy.starbeast.name": [
    "Пожиратель света",
    "Light Eater"
  ],
  "enemy.starmage.name": [
    "Проводник пустоты",
    "Void Conduit"
  ],
  "enemy.starking.name": [
    "Архонт звёзд",
    "Star Archon"
  ],
  "enemy.starDungeonGuard.name": [
    "Страж: Чертог Архонта",
    "Guard: Archon's Hall"
  ],
  "enemy.starDungeonBoss.name": [
    "Хранитель: Чертог Архонта",
    "Keeper: Archon's Hall"
  ],
  "enemy.sungriffin.name": [
    "Грифон рассвета",
    "Dawn Griffin"
  ],
  "enemy.sunknight.name": [
    "Солнечный рыцарь",
    "Solar Knight"
  ],
  "enemy.sunking.name": [
    "Владыка рассвета",
    "Lord of Dawn"
  ],
  "enemy.sunlandDungeonGuard.name": [
    "Страж: Золотой храм",
    "Guard: Golden Temple"
  ],
  "enemy.sunlandDungeonBoss.name": [
    "Хранитель: Золотой храм",
    "Keeper: Golden Temple"
  ],
  "enemy.glassguard.name": [
    "Рунный титан",
    "Rune Titan"
  ],
  "enemy.glasswitch.name": [
    "Песчаная ведьма",
    "Sand Witch"
  ],
  "enemy.glassking.name": [
    "Стеклянный император",
    "Glass Emperor"
  ],
  "enemy.glassDungeonGuard.name": [
    "Страж: Хрустальный лабиринт",
    "Guard: Crystal Labyrinth"
  ],
  "enemy.glassDungeonBoss.name": [
    "Хранитель: Хрустальный лабиринт",
    "Keeper: Crystal Labyrinth"
  ],
  "enemy.moonbeast.name": [
    "Лунный зверь",
    "Moon Beast"
  ],
  "enemy.moonmage.name": [
    "Лунная жрица",
    "Moon Priestess"
  ],
  "enemy.moonking.name": [
    "Король полнолуния",
    "Full Moon King"
  ],
  "enemy.moonlandDungeonGuard.name": [
    "Страж: Затонувшая луна",
    "Guard: Sunken Moon"
  ],
  "enemy.moonlandDungeonBoss.name": [
    "Хранитель: Затонувшая луна",
    "Keeper: Sunken Moon"
  ],
  "enemy.celestialseraph.name": [
    "Серафим",
    "Seraph"
  ],
  "enemy.celestialguard.name": [
    "Небесный страж",
    "Celestial Guard"
  ],
  "enemy.celestialking.name": [
    "Владыка небес",
    "Lord of the Skies"
  ],
  "enemy.celestialDungeonGuard.name": [
    "Страж: Врата небес",
    "Guard: Heaven's Gate"
  ],
  "enemy.celestialDungeonBoss.name": [
    "Хранитель: Врата небес",
    "Keeper: Heaven's Gate"
  ],
  "enemy.abysshound.name": [
    "Цербер бездны",
    "Abyss Cerberus"
  ],
  "enemy.abysswitch.name": [
    "Жнец бездны",
    "Abyss Reaver"
  ],
  "enemy.abyssking.name": [
    "Архонт бездны",
    "Abyss Archon"
  ],
  "enemy.abysslandDungeonGuard.name": [
    "Страж: Чертог глубин",
    "Guard: Hall of Depths"
  ],
  "enemy.abysslandDungeonBoss.name": [
    "Хранитель: Чертог глубин",
    "Keeper: Hall of Depths"
  ],
  "enemy.voidwyrm.name": [
    "Древний вирм",
    "Ancient Wyrm"
  ],
  "enemy.voidseer.name": [
    "Оракул пустоты",
    "Void Oracle"
  ],
  "enemy.voidking.name": [
    "Повелитель пустоты",
    "Void Overlord"
  ],
  "enemy.voidlandDungeonGuard.name": [
    "Страж: Печать пустоты",
    "Guard: Void Seal"
  ],
  "enemy.voidlandDungeonBoss.name": [
    "Хранитель: Печать пустоты",
    "Keeper: Void Seal"
  ],
  "enemy.eternalknight.name": [
    "Вечный рыцарь",
    "Eternal Knight"
  ],
  "enemy.eternalshade.name": [
    "Пожиратель эпох",
    "Age Devourer"
  ],
  "enemy.eternalking.name": [
    "Владыка вечности",
    "Lord of Eternity"
  ],
  "enemy.eternalDungeonGuard.name": [
    "Страж: Престол вечности",
    "Guard: Eternal Throne"
  ],
  "enemy.eternalDungeonBoss.name": [
    "Хранитель: Престол вечности",
    "Keeper: Eternal Throne"
  ],
  "enemy.hiddenVoidGuard.name": [
    "Страж: Скрытая печать пустоты",
    "Guard: Hidden Void Seal"
  ],
  "enemy.hiddenVoidBoss.name": [
    "Владыка: Скрытая печать пустоты",
    "Lord: Hidden Void Seal"
  ],
  "enemy.eternalTrialGuard.name": [
    "Страж: Испытание вечности",
    "Guard: Trial of Eternity"
  ],
  "enemy.eternalTrialBoss.name": [
    "Владыка: Испытание вечности",
    "Lord: Trial of Eternity"
  ],
  "enemy.lord0.name": [
    "Пожиратель душ",
    "Soul Devourer"
  ],
  "enemy.lord1.name": [
    "Владыка хаоса",
    "Lord of Chaos"
  ],
  "enemy.lord2.name": [
    "Король проклятых",
    "King of the Damned"
  ],
  "enemy.lord3.name": [
    "Хранитель бездны",
    "Abyss Keeper"
  ],
  "enemy.lord4.name": [
    "Повелитель времени",
    "Time Overlord"
  ],
  "enemy.lord5.name": [
    "Первородный призыватель",
    "Primordial Summoner"
  ],
  "enemy.awakened.name": [
    "Пробуждённый · {name}",
    "Awakened · {name}"
  ],
  "enemy.awakenedElite.name": [
    "Пробуждённая элита · {name}",
    "Awakened Elite · {name}"
  ],
  "enemy.deep.name": [
    "Бездна {floor} · {name}",
    "Abyss {floor} · {name}"
  ],
  "enemy.deepElite.name": [
    "Бездна {floor} · Элита · {name}",
    "Abyss {floor} · Elite · {name}"
  ],
  "gear.twig.name": [
    "Посох ученика",
    "Apprentice's Staff"
  ],
  "gear.staff.name": [
    "Посох сумерек",
    "Twilight Staff"
  ],
  "gear.staff2.name": [
    "Рунный жезл",
    "Rune Wand"
  ],
  "gear.robe.name": [
    "Походная мантия",
    "Traveling Robe"
  ],
  "gear.robe2.name": [
    "Мантия хранителя",
    "Keeper's Robe"
  ],
  "gear.hood.name": [
    "Капюшон странника",
    "Wanderer's Hood"
  ],
  "gear.boots.name": [
    "Сапоги следопыта",
    "Ranger's Boots"
  ],
  "gear.ring.name": [
    "Кольцо искры",
    "Spark Ring"
  ],
  "gear.belt.name": [
    "Пояс охотника",
    "Hunter's Belt"
  ],
  "gear.helm2.name": [
    "Шлем хранителя",
    "Keeper's Helm"
  ],
  "gear.boots2.name": [
    "Сапоги пепла",
    "Ash Boots"
  ],
  "gear.ring2.name": [
    "Кольцо сумерек",
    "Twilight Ring"
  ],
  "gear.belt2.name": [
    "Пояс древних",
    "Belt of the Ancients"
  ],
  "gear.blade.name": [
    "Клинок охотника",
    "Hunter's Blade"
  ],
  "gear.blade2.name": [
    "Клинок руин",
    "Blade of Ruins"
  ],
  "gear.relic.name": [
    "Жезл пепельного дракона",
    "Ash Dragon Wand"
  ],
  "gear.silver_staff.name": [
    "Серебряный жезл",
    "Silver Wand"
  ],
  "gear.silver_blade.name": [
    "Серебряный клинок",
    "Silver Blade"
  ],
  "gear.silver_armor.name": [
    "Серебряный доспех",
    "Silver Armor"
  ],
  "gear.silver_head.name": [
    "Серебряный шлем",
    "Silver Helm"
  ],
  "gear.silver_feet.name": [
    "Серебряный сапоги",
    "Silver Boots"
  ],
  "gear.silver_ring.name": [
    "Серебряный перстень",
    "Silver Signet"
  ],
  "gear.silver_belt.name": [
    "Серебряный пояс",
    "Silver Belt"
  ],
  "gear.rune_staff.name": [
    "Рунный жезл",
    "Rune Wand"
  ],
  "gear.rune_blade.name": [
    "Рунный клинок",
    "Rune Blade"
  ],
  "gear.rune_armor.name": [
    "Рунный доспех",
    "Rune Armor"
  ],
  "gear.rune_head.name": [
    "Рунный шлем",
    "Rune Helm"
  ],
  "gear.rune_feet.name": [
    "Рунный сапоги",
    "Rune Boots"
  ],
  "gear.rune_ring.name": [
    "Рунный перстень",
    "Rune Signet"
  ],
  "gear.rune_belt.name": [
    "Рунный пояс",
    "Rune Belt"
  ],
  "gear.frost_staff.name": [
    "Северный жезл",
    "Northern Wand"
  ],
  "gear.frost_blade.name": [
    "Северный клинок",
    "Northern Blade"
  ],
  "gear.frost_armor.name": [
    "Северный доспех",
    "Northern Armor"
  ],
  "gear.frost_head.name": [
    "Северный шлем",
    "Northern Helm"
  ],
  "gear.frost_feet.name": [
    "Северный сапоги",
    "Northern Boots"
  ],
  "gear.frost_ring.name": [
    "Северный перстень",
    "Northern Signet"
  ],
  "gear.frost_belt.name": [
    "Северный пояс",
    "Northern Belt"
  ],
  "gear.ember_staff.name": [
    "Огненный жезл",
    "Flame Wand"
  ],
  "gear.ember_blade.name": [
    "Огненный клинок",
    "Flame Blade"
  ],
  "gear.ember_armor.name": [
    "Огненный доспех",
    "Flame Armor"
  ],
  "gear.ember_head.name": [
    "Огненный шлем",
    "Flame Helm"
  ],
  "gear.ember_feet.name": [
    "Огненный сапоги",
    "Flame Boots"
  ],
  "gear.ember_ring.name": [
    "Огненный перстень",
    "Flame Signet"
  ],
  "gear.ember_belt.name": [
    "Огненный пояс",
    "Flame Belt"
  ],
  "gear.obsidian_staff.name": [
    "Обсидиановый жезл",
    "Obsidian Wand"
  ],
  "gear.obsidian_blade.name": [
    "Обсидиановый клинок",
    "Obsidian Blade"
  ],
  "gear.obsidian_armor.name": [
    "Обсидиановый доспех",
    "Obsidian Armor"
  ],
  "gear.obsidian_head.name": [
    "Обсидиановый шлем",
    "Obsidian Helm"
  ],
  "gear.obsidian_feet.name": [
    "Обсидиановый сапоги",
    "Obsidian Boots"
  ],
  "gear.obsidian_ring.name": [
    "Обсидиановый перстень",
    "Obsidian Signet"
  ],
  "gear.obsidian_belt.name": [
    "Обсидиановый пояс",
    "Obsidian Belt"
  ],
  "gear.storm_staff.name": [
    "Грозовой жезл",
    "Storm Wand"
  ],
  "gear.storm_blade.name": [
    "Грозовой клинок",
    "Storm Blade"
  ],
  "gear.storm_armor.name": [
    "Грозовой доспех",
    "Storm Armor"
  ],
  "gear.storm_head.name": [
    "Грозовой шлем",
    "Storm Helm"
  ],
  "gear.storm_feet.name": [
    "Грозовой сапоги",
    "Storm Boots"
  ],
  "gear.storm_ring.name": [
    "Грозовой перстень",
    "Storm Signet"
  ],
  "gear.storm_belt.name": [
    "Грозовой пояс",
    "Storm Belt"
  ],
  "gear.moon_staff.name": [
    "Лунный жезл",
    "Lunar Wand"
  ],
  "gear.moon_blade.name": [
    "Лунный клинок",
    "Lunar Blade"
  ],
  "gear.moon_armor.name": [
    "Лунный доспех",
    "Lunar Armor"
  ],
  "gear.moon_head.name": [
    "Лунный шлем",
    "Lunar Helm"
  ],
  "gear.moon_feet.name": [
    "Лунный сапоги",
    "Lunar Boots"
  ],
  "gear.moon_ring.name": [
    "Лунный перстень",
    "Lunar Signet"
  ],
  "gear.moon_belt.name": [
    "Лунный пояс",
    "Lunar Belt"
  ],
  "gear.ancient_staff.name": [
    "Древний жезл",
    "Ancient Wand"
  ],
  "gear.ancient_blade.name": [
    "Древний клинок",
    "Ancient Blade"
  ],
  "gear.ancient_armor.name": [
    "Древний доспех",
    "Ancient Armor"
  ],
  "gear.ancient_head.name": [
    "Древний шлем",
    "Ancient Helm"
  ],
  "gear.ancient_feet.name": [
    "Древний сапоги",
    "Ancient Boots"
  ],
  "gear.ancient_ring.name": [
    "Древний перстень",
    "Ancient Signet"
  ],
  "gear.ancient_belt.name": [
    "Древний пояс",
    "Ancient Belt"
  ],
  "gear.sun_staff.name": [
    "Солнечный жезл",
    "Solar Wand"
  ],
  "gear.sun_blade.name": [
    "Солнечный клинок",
    "Solar Blade"
  ],
  "gear.sun_armor.name": [
    "Солнечный доспех",
    "Solar Armor"
  ],
  "gear.sun_head.name": [
    "Солнечный шлем",
    "Solar Helm"
  ],
  "gear.sun_feet.name": [
    "Солнечный сапоги",
    "Solar Boots"
  ],
  "gear.sun_ring.name": [
    "Солнечный перстень",
    "Solar Signet"
  ],
  "gear.sun_belt.name": [
    "Солнечный пояс",
    "Solar Belt"
  ],
  "gear.abyss_staff.name": [
    "Бездонный жезл",
    "Abyssal Wand"
  ],
  "gear.abyss_blade.name": [
    "Бездонный клинок",
    "Abyssal Blade"
  ],
  "gear.abyss_armor.name": [
    "Бездонный доспех",
    "Abyssal Armor"
  ],
  "gear.abyss_head.name": [
    "Бездонный шлем",
    "Abyssal Helm"
  ],
  "gear.abyss_feet.name": [
    "Бездонный сапоги",
    "Abyssal Boots"
  ],
  "gear.abyss_ring.name": [
    "Бездонный перстень",
    "Abyssal Signet"
  ],
  "gear.abyss_belt.name": [
    "Бездонный пояс",
    "Abyssal Belt"
  ],
  "gear.void_staff.name": [
    "Пустотный жезл",
    "Void Wand"
  ],
  "gear.void_blade.name": [
    "Пустотный клинок",
    "Void Blade"
  ],
  "gear.void_armor.name": [
    "Пустотный доспех",
    "Void Armor"
  ],
  "gear.void_head.name": [
    "Пустотный шлем",
    "Void Helm"
  ],
  "gear.void_feet.name": [
    "Пустотный сапоги",
    "Void Boots"
  ],
  "gear.void_ring.name": [
    "Пустотный перстень",
    "Void Signet"
  ],
  "gear.void_belt.name": [
    "Пустотный пояс",
    "Void Belt"
  ],
  "gear.celestial_staff.name": [
    "Небесный жезл",
    "Celestial Wand"
  ],
  "gear.celestial_blade.name": [
    "Небесный клинок",
    "Celestial Blade"
  ],
  "gear.celestial_armor.name": [
    "Небесный доспех",
    "Celestial Armor"
  ],
  "gear.celestial_head.name": [
    "Небесный шлем",
    "Celestial Helm"
  ],
  "gear.celestial_feet.name": [
    "Небесный сапоги",
    "Celestial Boots"
  ],
  "gear.celestial_ring.name": [
    "Небесный перстень",
    "Celestial Signet"
  ],
  "gear.celestial_belt.name": [
    "Небесный пояс",
    "Celestial Belt"
  ],
  "gear.rift_watch_belt.name": [
    "Пояс последнего дозора",
    "Belt of the Last Watch"
  ],
  "gear.fate_hero_weapon_01.name": [
    "Клинок последней крови",
    "Blade of the Last Blood"
  ],
  "gear.fate_hero_weapon_02.name": [
    "Посох тлеющего знамения",
    "Staff of the Smoldering Omen"
  ],
  "gear.fate_hero_weapon_03.name": [
    "Клинок ледяной клятвы",
    "Blade of the Frost Oath"
  ],
  "gear.fate_hero_weapon_04.name": [
    "Посох нестабильности",
    "Staff of Instability"
  ],
  "gear.fate_hero_weapon_05.name": [
    "Клинок глухого яда",
    "Blade of Silent Venom"
  ],
  "gear.fate_hero_weapon_06.name": [
    "Жезл прерванного часа",
    "Wand of the Interrupted Hour"
  ],
  "gear.fate_hero_weapon_07.name": [
    "Клинок палача",
    "Executioner's Blade"
  ],
  "gear.fate_hero_weapon_08.name": [
    "Посох расколотых душ",
    "Staff of Shattered Souls"
  ],
  "gear.fate_hero_weapon_09.name": [
    "Клинок багрового затмения",
    "Blade of the Crimson Eclipse"
  ],
  "gear.fate_hero_weapon_10.name": [
    "Жезл небесного разлома",
    "Wand of the Celestial Rift"
  ],
  "gear.fate_hero_weapon_11.name": [
    "Клинок безымянной войны",
    "Blade of the Nameless War"
  ],
  "gear.fate_hero_weapon_12.name": [
    "Посох последней звезды",
    "Staff of the Last Star"
  ],
  "gear.fate_hero_armor_01.name": [
    "Панцирь угасшего стража",
    "Carapace of the Faded Guardian"
  ],
  "gear.fate_hero_armor_02.name": [
    "Одеяние тихого света",
    "Vestment of Quiet Light"
  ],
  "gear.fate_hero_armor_03.name": [
    "Доспех стеклянного рыцаря",
    "Armor of the Glass Knight"
  ],
  "gear.fate_hero_armor_04.name": [
    "Мантия лунной росы",
    "Robe of Moon Dew"
  ],
  "gear.fate_hero_armor_05.name": [
    "Доспех последнего бастиона",
    "Armor of the Last Bastion"
  ],
  "gear.fate_hero_armor_06.name": [
    "Одеяние пустых небес",
    "Vestment of the Empty Skies"
  ],
  "gear.fate_hero_armor_07.name": [
    "Латы непокорённого",
    "Plate of the Unconquered"
  ],
  "gear.fate_hero_armor_08.name": [
    "Мантия золотой печати",
    "Robe of the Golden Seal"
  ],
  "gear.fate_hero_armor_09.name": [
    "Панцирь вечного дозора",
    "Carapace of the Eternal Watch"
  ],
  "gear.fate_hero_armor_10.name": [
    "Одеяние безмолвия",
    "Vestment of Silence"
  ],
  "gear.fate_hero_armor_11.name": [
    "Латы разбитой короны",
    "Plate of the Broken Crown"
  ],
  "gear.fate_hero_armor_12.name": [
    "Мантия ночного солнца",
    "Robe of the Night Sun"
  ],
  "gear.fate_hero_head_01.name": [
    "Венец ранней зари",
    "Circlet of Early Dawn"
  ],
  "gear.fate_hero_head_02.name": [
    "Капюшон заклинателя искр",
    "Sparksong Hood"
  ],
  "gear.fate_hero_head_03.name": [
    "Шлем дремлющей грозы",
    "Helm of the Sleeping Storm"
  ],
  "gear.fate_hero_head_04.name": [
    "Маска охотника на призраков",
    "Ghost Hunter's Mask"
  ],
  "gear.fate_hero_head_05.name": [
    "Капюшон туманного шёпота",
    "Hood of the Mist Whisper"
  ],
  "gear.fate_hero_head_06.name": [
    "Венец пламенного пророка",
    "Circlet of the Flame Prophet"
  ],
  "gear.fate_hero_head_07.name": [
    "Шлем хрустальной стражи",
    "Helm of the Crystal Guard"
  ],
  "gear.fate_hero_head_08.name": [
    "Маска багрового провидца",
    "Mask of the Crimson Seer"
  ],
  "gear.fate_hero_head_09.name": [
    "Венец бездны",
    "Circlet of the Abyss"
  ],
  "gear.fate_hero_head_10.name": [
    "Капюшон седьмой тени",
    "Hood of the Seventh Shadow"
  ],
  "gear.fate_hero_head_11.name": [
    "Шлем последнего судьи",
    "Helm of the Last Judge"
  ],
  "gear.fate_hero_head_12.name": [
    "Корона расколотых звёзд",
    "Crown of Shattered Stars"
  ],
  "gear.fate_hero_feet_01.name": [
    "Сапоги пыльной тропы",
    "Boots of the Dusty Trail"
  ],
  "gear.fate_hero_feet_02.name": [
    "Поступь морозного ветра",
    "Steps of the Frost Wind"
  ],
  "gear.fate_hero_feet_03.name": [
    "Сапоги пепельного следа",
    "Boots of the Ashen Trail"
  ],
  "gear.fate_hero_feet_04.name": [
    "Поступь невидимого охотника",
    "Steps of the Unseen Hunter"
  ],
  "gear.fate_hero_feet_05.name": [
    "Сапоги стального маршала",
    "Boots of the Steel Marshal"
  ],
  "gear.fate_hero_feet_06.name": [
    "Поступь кровавой зари",
    "Steps of the Blood Dawn"
  ],
  "gear.fate_hero_feet_07.name": [
    "Сапоги теневого странника",
    "Boots of the Shadow Wanderer"
  ],
  "gear.fate_hero_feet_08.name": [
    "Поступь грозовой вершины",
    "Steps of the Storm Peak"
  ],
  "gear.fate_hero_feet_09.name": [
    "Сапоги лунного скитальца",
    "Boots of the Lunar Drifter"
  ],
  "gear.fate_hero_feet_10.name": [
    "Поступь сквозь пустоту",
    "Steps Through the Void"
  ],
  "gear.fate_hero_feet_11.name": [
    "Сапоги заката империй",
    "Boots of Fallen Empires"
  ],
  "gear.fate_hero_feet_12.name": [
    "Поступь неугасимого",
    "Steps of the Undying"
  ],
  "gear.fate_hero_ring_01.name": [
    "Перстень искры надежды",
    "Signet of Hope's Spark"
  ],
  "gear.fate_hero_ring_02.name": [
    "Кольцо тихого грома",
    "Ring of Quiet Thunder"
  ],
  "gear.fate_hero_ring_03.name": [
    "Перстень голодного духа",
    "Signet of the Hungry Spirit"
  ],
  "gear.fate_hero_ring_04.name": [
    "Кольцо белого пламени",
    "Ring of White Flame"
  ],
  "gear.fate_hero_ring_05.name": [
    "Перстень застывших слёз",
    "Signet of Frozen Tears"
  ],
  "gear.fate_hero_ring_06.name": [
    "Кольцо узника бездны",
    "Ring of the Abyss Prisoner"
  ],
  "gear.fate_hero_ring_07.name": [
    "Перстень алой охоты",
    "Signet of the Scarlet Hunt"
  ],
  "gear.fate_hero_ring_08.name": [
    "Кольцо эха",
    "Echo Ring"
  ],
  "gear.fate_hero_ring_09.name": [
    "Перстень двойной луны",
    "Signet of the Twin Moons"
  ],
  "gear.fate_hero_ring_10.name": [
    "Кольцо разбитой вечности",
    "Ring of Shattered Eternity"
  ],
  "gear.fate_hero_ring_11.name": [
    "Перстень судного часа",
    "Signet of Judgment's Hour"
  ],
  "gear.fate_hero_ring_12.name": [
    "Кольцо последнего созвездия",
    "Ring of the Last Constellation"
  ],
  "gear.fate_hero_belt_01.name": [
    "Пояс странствующего целителя",
    "Belt of the Wandering Healer"
  ],
  "gear.fate_hero_belt_02.name": [
    "Ремень стылого камня",
    "Strap of the Chilled Stone"
  ],
  "gear.fate_hero_belt_03.name": [
    "Пояс искателя теней",
    "Belt of the Shadow Seeker"
  ],
  "gear.fate_hero_belt_04.name": [
    "Ремень хранителя искры",
    "Strap of the Spark Keeper"
  ],
  "gear.fate_hero_belt_05.name": [
    "Пояс звериного завета",
    "Belt of the Beast Covenant"
  ],
  "gear.fate_hero_belt_06.name": [
    "Ремень кровавого обета",
    "Strap of the Blood Vow"
  ],
  "gear.fate_hero_belt_07.name": [
    "Пояс золотой цитадели",
    "Belt of the Golden Citadel"
  ],
  "gear.fate_hero_belt_08.name": [
    "Ремень незримого щита",
    "Strap of the Unseen Shield"
  ],
  "gear.fate_hero_belt_09.name": [
    "Пояс охотника на титанов",
    "Titan Hunter's Belt"
  ],
  "gear.fate_hero_belt_10.name": [
    "Ремень последней надежды",
    "Strap of Last Hope"
  ],
  "gear.fate_hero_belt_11.name": [
    "Пояс покорителя разломов",
    "Belt of the Rift Conqueror"
  ],
  "gear.fate_hero_belt_12.name": [
    "Ремень двух судеб",
    "Strap of Two Fates"
  ],
  "gear.art_a01_weapon_01.name": [
    "Клинок пилигрима",
    "Blade of the Pilgrim"
  ],
  "gear.art_a01_weapon_02.name": [
    "Меч дозорного",
    "Sword of the Watchman"
  ],
  "gear.art_a01_weapon_03.name": [
    "Клинок полуночи",
    "Blade of Midnight"
  ],
  "gear.art_a01_weapon_04.name": [
    "Сабля пепла",
    "Saber of Ash"
  ],
  "gear.art_a01_weapon_05.name": [
    "Секира звездопада",
    "Battleaxe of Starfall"
  ],
  "gear.art_a01_weapon_06.name": [
    "Жезл ордена",
    "Wand of the Order"
  ],
  "gear.art_a01_weapon_07.name": [
    "Посох заката",
    "Staff of Sunset"
  ],
  "gear.art_a01_weapon_08.name": [
    "Серп белого пера",
    "Sickle of the White Feather"
  ],
  "gear.art_a02_weapon_01.name": [
    "Клинок изгнанника",
    "Blade of the Exile"
  ],
  "gear.art_a02_weapon_02.name": [
    "Меч зимней охоты",
    "Sword of the Winter Hunt"
  ],
  "gear.art_a02_weapon_03.name": [
    "Клинок ледяной стражи",
    "Blade of the Frost Guard"
  ],
  "gear.art_a02_weapon_04.name": [
    "Сабля пожара",
    "Saber of Wildfire"
  ],
  "gear.art_a02_weapon_05.name": [
    "Секира затмения",
    "Battleaxe of the Eclipse"
  ],
  "gear.art_a02_weapon_06.name": [
    "Жезл капитана",
    "Wand of the Captain"
  ],
  "gear.art_a02_weapon_07.name": [
    "Посох алой печати",
    "Staff of the Scarlet Seal"
  ],
  "gear.art_a02_weapon_08.name": [
    "Серп рассвета",
    "Sickle of Dawn"
  ],
  "gear.art_a03_weapon_01.name": [
    "Клинок чащи",
    "Blade of the Thicket"
  ],
  "gear.art_a03_weapon_02.name": [
    "Меч вепря",
    "Sword of the Boar"
  ],
  "gear.art_a03_weapon_03.name": [
    "Клинок грозового перевала",
    "Blade of Storm Pass"
  ],
  "gear.art_a03_weapon_04.name": [
    "Сабля ворона",
    "Saber of the Raven"
  ],
  "gear.art_a03_weapon_05.name": [
    "Секира бездонной ночи",
    "Battleaxe of the Endless Night"
  ],
  "gear.art_a03_weapon_06.name": [
    "Жезл солнечного диска",
    "Wand of the Sun Disk"
  ],
  "gear.art_a03_weapon_07.name": [
    "Посох кровавой клятвы",
    "Staff of the Blood Oath"
  ],
  "gear.art_a03_weapon_08.name": [
    "Серп ветерана",
    "Sickle of the Veteran"
  ],
  "gear.art_a04_weapon_01.name": [
    "Клинок разведчика",
    "Blade of the Scout"
  ],
  "gear.art_a04_weapon_02.name": [
    "Меч медной крепости",
    "Sword of the Copper Fortress"
  ],
  "gear.art_a04_weapon_03.name": [
    "Клинок северной звезды",
    "Blade of the North Star"
  ],
  "gear.art_a04_weapon_04.name": [
    "Сабля седого ветра",
    "Saber of the Gray Wind"
  ],
  "gear.art_a04_weapon_05.name": [
    "Секира забвения",
    "Battleaxe of Oblivion"
  ],
  "gear.art_a04_weapon_06.name": [
    "Жезл дальнего бастиона",
    "Wand of the Far Bastion"
  ],
  "gear.art_a04_weapon_07.name": [
    "Посох раскола",
    "Staff of the Sundering"
  ],
  "gear.art_a04_weapon_08.name": [
    "Серп серафима",
    "Sickle of the Seraph"
  ],
  "gear.art_a05_weapon_01.name": [
    "Клинок прилива",
    "Blade of the Tide"
  ],
  "gear.art_a05_weapon_02.name": [
    "Кинжал зенита",
    "Dagger of the Zenith"
  ],
  "gear.art_a05_weapon_03.name": [
    "Меч багряной зари",
    "Sword of Crimson Dawn"
  ],
  "gear.art_a05_weapon_04.name": [
    "Клеймор стужи",
    "Claymore of the Bitter Cold"
  ],
  "gear.art_a05_weapon_05.name": [
    "Сабля змея",
    "Saber of the Serpent"
  ],
  "gear.art_a05_weapon_06.name": [
    "Молот чёрной луны",
    "Hammer of the Black Moon"
  ],
  "gear.art_a05_weapon_07.name": [
    "Жезл каменного стража",
    "Wand of the Stone Guardian"
  ],
  "gear.art_a06_weapon_01.name": [
    "Клинок мирового древа",
    "Blade of the World Tree"
  ],
  "gear.art_a06_weapon_02.name": [
    "Меч первого огня",
    "Sword of the First Flame"
  ],
  "gear.art_a06_weapon_03.name": [
    "Клинок созвездий",
    "Blade of Constellations"
  ],
  "gear.art_a06_weapon_04.name": [
    "Сабля вечного пламени",
    "Saber of the Eternal Flame"
  ],
  "gear.art_a06_weapon_05.name": [
    "Секира пустоты",
    "Battleaxe of the Void"
  ],
  "gear.art_a06_weapon_06.name": [
    "Жезл небесного трона",
    "Wand of the Celestial Throne"
  ],
  "gear.art_a06_weapon_07.name": [
    "Посох чёрного солнца",
    "Staff of the Black Sun"
  ],
  "gear.art_a06_weapon_08.name": [
    "Серп золотого крыла",
    "Sickle of the Golden Wing"
  ],
  "gear.art_a01_armor_01.name": [
    "Доспех пилигрима",
    "Armor of the Pilgrim"
  ],
  "gear.art_a01_armor_02.name": [
    "Кираса дозорного",
    "Cuirass of the Watchman"
  ],
  "gear.art_a01_armor_03.name": [
    "Латы полуночи",
    "Plate Armor of Midnight"
  ],
  "gear.art_a01_armor_04.name": [
    "Панцирь пепла",
    "Carapace of Ash"
  ],
  "gear.art_a01_armor_05.name": [
    "Броня звездопада",
    "Armor of Starfall"
  ],
  "gear.art_a01_armor_06.name": [
    "Доспех ордена",
    "Armor of the Order"
  ],
  "gear.art_a01_armor_07.name": [
    "Кираса заката",
    "Cuirass of Sunset"
  ],
  "gear.art_a01_armor_08.name": [
    "Латы белого пера",
    "Plate Armor of the White Feather"
  ],
  "gear.art_a01_armor_09.name": [
    "Панцирь оккультиста",
    "Carapace of the Occultist"
  ],
  "gear.art_a01_armor_10.name": [
    "Броня следопыта",
    "Armor of the Ranger"
  ],
  "gear.art_a02_armor_01.name": [
    "Доспех изгнанника",
    "Armor of the Exile"
  ],
  "gear.art_a02_armor_02.name": [
    "Кираса зимней охоты",
    "Cuirass of the Winter Hunt"
  ],
  "gear.art_a02_armor_03.name": [
    "Латы ледяной стражи",
    "Plate Armor of the Frost Guard"
  ],
  "gear.art_a02_armor_04.name": [
    "Панцирь пожара",
    "Carapace of Wildfire"
  ],
  "gear.art_a02_armor_05.name": [
    "Броня затмения",
    "Armor of the Eclipse"
  ],
  "gear.art_a02_armor_06.name": [
    "Доспех капитана",
    "Armor of the Captain"
  ],
  "gear.art_a02_armor_07.name": [
    "Кираса алой печати",
    "Cuirass of the Scarlet Seal"
  ],
  "gear.art_a02_armor_08.name": [
    "Латы рассвета",
    "Plate Armor of Dawn"
  ],
  "gear.art_a02_armor_09.name": [
    "Панцирь чародея",
    "Carapace of the Sorcerer"
  ],
  "gear.art_a02_armor_10.name": [
    "Броня рощи",
    "Armor of the Grove"
  ],
  "gear.art_a03_armor_01.name": [
    "Доспех чащи",
    "Armor of the Thicket"
  ],
  "gear.art_a03_armor_02.name": [
    "Кираса вепря",
    "Cuirass of the Boar"
  ],
  "gear.art_a03_armor_03.name": [
    "Латы грозового перевала",
    "Plate Armor of Storm Pass"
  ],
  "gear.art_a03_armor_04.name": [
    "Панцирь ворона",
    "Carapace of the Raven"
  ],
  "gear.art_a03_armor_05.name": [
    "Броня бездонной ночи",
    "Armor of the Endless Night"
  ],
  "gear.art_a03_armor_06.name": [
    "Доспех солнечного диска",
    "Armor of the Sun Disk"
  ],
  "gear.art_a03_armor_07.name": [
    "Кираса кровавой клятвы",
    "Cuirass of the Blood Oath"
  ],
  "gear.art_a03_armor_08.name": [
    "Латы ветерана",
    "Plate Armor of the Veteran"
  ],
  "gear.art_a03_armor_09.name": [
    "Панцирь тумана",
    "Carapace of Mist"
  ],
  "gear.art_a03_armor_10.name": [
    "Броня небосклона",
    "Armor of the Firmament"
  ],
  "gear.art_a04_armor_01.name": [
    "Доспех разведчика",
    "Armor of the Scout"
  ],
  "gear.art_a04_armor_02.name": [
    "Кираса медной крепости",
    "Cuirass of the Copper Fortress"
  ],
  "gear.art_a04_armor_03.name": [
    "Латы северной звезды",
    "Plate Armor of the North Star"
  ],
  "gear.art_a04_armor_04.name": [
    "Панцирь седого ветра",
    "Carapace of the Gray Wind"
  ],
  "gear.art_a04_armor_05.name": [
    "Броня забвения",
    "Armor of Oblivion"
  ],
  "gear.art_a04_armor_06.name": [
    "Доспех дальнего бастиона",
    "Armor of the Far Bastion"
  ],
  "gear.art_a04_armor_07.name": [
    "Кираса раскола",
    "Cuirass of the Sundering"
  ],
  "gear.art_a04_armor_08.name": [
    "Латы серафима",
    "Plate Armor of the Seraph"
  ],
  "gear.art_a04_armor_09.name": [
    "Панцирь архонта",
    "Carapace of the Archon"
  ],
  "gear.art_a04_armor_10.name": [
    "Броня короны",
    "Armor of the Crown"
  ],
  "gear.art_a05_armor_01.name": [
    "Доспех прилива",
    "Armor of the Tide"
  ],
  "gear.art_a05_armor_02.name": [
    "Кираса зенита",
    "Cuirass of the Zenith"
  ],
  "gear.art_a05_armor_03.name": [
    "Латы багряной зари",
    "Plate Armor of Crimson Dawn"
  ],
  "gear.art_a05_armor_04.name": [
    "Панцирь стужи",
    "Carapace of the Bitter Cold"
  ],
  "gear.art_a05_armor_05.name": [
    "Броня змея",
    "Armor of the Serpent"
  ],
  "gear.art_a05_armor_06.name": [
    "Доспех чёрной луны",
    "Armor of the Black Moon"
  ],
  "gear.art_a05_armor_07.name": [
    "Кираса каменного стража",
    "Cuirass of the Stone Guardian"
  ],
  "gear.art_a05_armor_08.name": [
    "Латы метели",
    "Plate Armor of the Blizzard"
  ],
  "gear.art_a05_armor_09.name": [
    "Панцирь белого волка",
    "Carapace of the White Wolf"
  ],
  "gear.art_a05_armor_10.name": [
    "Броня углей",
    "Armor of Embers"
  ],
  "gear.art_a06_armor_01.name": [
    "Доспех мирового древа",
    "Armor of the World Tree"
  ],
  "gear.art_a06_armor_02.name": [
    "Кираса первого огня",
    "Cuirass of the First Flame"
  ],
  "gear.art_a06_armor_03.name": [
    "Латы созвездий",
    "Plate Armor of Constellations"
  ],
  "gear.art_a06_armor_04.name": [
    "Панцирь вечного пламени",
    "Carapace of the Eternal Flame"
  ],
  "gear.art_a06_armor_05.name": [
    "Броня пустоты",
    "Armor of the Void"
  ],
  "gear.art_a06_armor_06.name": [
    "Доспех небесного трона",
    "Armor of the Celestial Throne"
  ],
  "gear.art_a06_armor_07.name": [
    "Кираса чёрного солнца",
    "Cuirass of the Black Sun"
  ],
  "gear.art_a06_armor_08.name": [
    "Латы золотого крыла",
    "Plate Armor of the Golden Wing"
  ],
  "gear.art_a06_armor_09.name": [
    "Панцирь времени",
    "Carapace of Time"
  ],
  "gear.art_a06_armor_10.name": [
    "Броня бессмертия",
    "Armor of Immortality"
  ],
  "gear.art_a01_head_01.name": [
    "Капюшон пилигрима",
    "Hood of the Pilgrim"
  ],
  "gear.art_a01_head_02.name": [
    "Клобук дозорного",
    "Cowl of the Watchman"
  ],
  "gear.art_a01_head_03.name": [
    "Шлем полуночи",
    "Helm of Midnight"
  ],
  "gear.art_a01_head_04.name": [
    "Венец пепла",
    "Circlet of Ash"
  ],
  "gear.art_a01_head_05.name": [
    "Шлем звездопада",
    "Helm of Starfall"
  ],
  "gear.art_a01_head_06.name": [
    "Шлем ордена",
    "Helm of the Order"
  ],
  "gear.art_a01_head_07.name": [
    "Корона заката",
    "Crown of Sunset"
  ],
  "gear.art_a01_head_08.name": [
    "Забрало белого пера",
    "Visor of the White Feather"
  ],
  "gear.art_a01_head_09.name": [
    "Капюшон оккультиста",
    "Hood of the Occultist"
  ],
  "gear.art_a01_head_10.name": [
    "Венец следопыта",
    "Circlet of the Ranger"
  ],
  "gear.art_a02_head_01.name": [
    "Капюшон изгнанника",
    "Hood of the Exile"
  ],
  "gear.art_a02_head_02.name": [
    "Клобук зимней охоты",
    "Cowl of the Winter Hunt"
  ],
  "gear.art_a02_head_03.name": [
    "Шлем ледяной стражи",
    "Helm of the Frost Guard"
  ],
  "gear.art_a02_head_04.name": [
    "Венец пожара",
    "Circlet of Wildfire"
  ],
  "gear.art_a02_head_05.name": [
    "Шлем затмения",
    "Helm of the Eclipse"
  ],
  "gear.art_a02_head_06.name": [
    "Шлем капитана",
    "Helm of the Captain"
  ],
  "gear.art_a02_head_07.name": [
    "Корона алой печати",
    "Crown of the Scarlet Seal"
  ],
  "gear.art_a02_head_08.name": [
    "Забрало рассвета",
    "Visor of Dawn"
  ],
  "gear.art_a02_head_09.name": [
    "Капюшон чародея",
    "Hood of the Sorcerer"
  ],
  "gear.art_a02_head_10.name": [
    "Венец рощи",
    "Circlet of the Grove"
  ],
  "gear.art_a03_head_01.name": [
    "Капюшон чащи",
    "Hood of the Thicket"
  ],
  "gear.art_a03_head_02.name": [
    "Клобук вепря",
    "Cowl of the Boar"
  ],
  "gear.art_a03_head_03.name": [
    "Шлем грозового перевала",
    "Helm of Storm Pass"
  ],
  "gear.art_a03_head_04.name": [
    "Венец ворона",
    "Circlet of the Raven"
  ],
  "gear.art_a03_head_05.name": [
    "Шлем бездонной ночи",
    "Helm of the Endless Night"
  ],
  "gear.art_a03_head_06.name": [
    "Шлем солнечного диска",
    "Helm of the Sun Disk"
  ],
  "gear.art_a03_head_07.name": [
    "Корона кровавой клятвы",
    "Crown of the Blood Oath"
  ],
  "gear.art_a03_head_08.name": [
    "Забрало ветерана",
    "Visor of the Veteran"
  ],
  "gear.art_a03_head_09.name": [
    "Капюшон тумана",
    "Hood of Mist"
  ],
  "gear.art_a03_head_10.name": [
    "Венец небосклона",
    "Circlet of the Firmament"
  ],
  "gear.art_a04_head_01.name": [
    "Капюшон разведчика",
    "Hood of the Scout"
  ],
  "gear.art_a04_head_02.name": [
    "Клобук медной крепости",
    "Cowl of the Copper Fortress"
  ],
  "gear.art_a04_head_03.name": [
    "Шлем северной звезды",
    "Helm of the North Star"
  ],
  "gear.art_a04_head_04.name": [
    "Венец седого ветра",
    "Circlet of the Gray Wind"
  ],
  "gear.art_a04_head_05.name": [
    "Шлем забвения",
    "Helm of Oblivion"
  ],
  "gear.art_a04_head_06.name": [
    "Шлем дальнего бастиона",
    "Helm of the Far Bastion"
  ],
  "gear.art_a04_head_07.name": [
    "Корона раскола",
    "Crown of the Sundering"
  ],
  "gear.art_a04_head_08.name": [
    "Забрало серафима",
    "Visor of the Seraph"
  ],
  "gear.art_a04_head_09.name": [
    "Капюшон архонта",
    "Hood of the Archon"
  ],
  "gear.art_a04_head_10.name": [
    "Венец короны",
    "Circlet of the Crown"
  ],
  "gear.art_a05_head_01.name": [
    "Капюшон прилива",
    "Hood of the Tide"
  ],
  "gear.art_a05_head_02.name": [
    "Капюшон зенита",
    "Hood of the Zenith"
  ],
  "gear.art_a05_head_03.name": [
    "Шлем багряной зари",
    "Helm of Crimson Dawn"
  ],
  "gear.art_a05_head_04.name": [
    "Венец стужи",
    "Circlet of the Bitter Cold"
  ],
  "gear.art_a05_head_05.name": [
    "Шлем змея",
    "Helm of the Serpent"
  ],
  "gear.art_a05_head_06.name": [
    "Шлем чёрной луны",
    "Helm of the Black Moon"
  ],
  "gear.art_a05_head_07.name": [
    "Корона каменного стража",
    "Crown of the Stone Guardian"
  ],
  "gear.art_a05_head_08.name": [
    "Забрало метели",
    "Visor of the Blizzard"
  ],
  "gear.art_a05_head_09.name": [
    "Личина белого волка",
    "Mask of the White Wolf"
  ],
  "gear.art_a05_head_10.name": [
    "Венец углей",
    "Circlet of Embers"
  ],
  "gear.art_a06_head_01.name": [
    "Капюшон мирового древа",
    "Hood of the World Tree"
  ],
  "gear.art_a06_head_02.name": [
    "Клобук первого огня",
    "Cowl of the First Flame"
  ],
  "gear.art_a06_head_03.name": [
    "Шлем созвездий",
    "Helm of Constellations"
  ],
  "gear.art_a06_head_04.name": [
    "Венец вечного пламени",
    "Circlet of the Eternal Flame"
  ],
  "gear.art_a06_head_05.name": [
    "Шлем пустоты",
    "Helm of the Void"
  ],
  "gear.art_a06_head_06.name": [
    "Шлем небесного трона",
    "Helm of the Celestial Throne"
  ],
  "gear.art_a06_head_07.name": [
    "Корона чёрного солнца",
    "Crown of the Black Sun"
  ],
  "gear.art_a06_head_08.name": [
    "Забрало золотого крыла",
    "Visor of the Golden Wing"
  ],
  "gear.art_a06_head_09.name": [
    "Капюшон времени",
    "Hood of Time"
  ],
  "gear.art_a06_head_10.name": [
    "Венец бессмертия",
    "Circlet of Immortality"
  ],
  "gear.art_a01_feet_01.name": [
    "Сапоги пилигрима",
    "Boots of the Pilgrim"
  ],
  "gear.art_a01_feet_02.name": [
    "Ботфорты дозорного",
    "High Boots of the Watchman"
  ],
  "gear.art_a01_feet_03.name": [
    "Сабатоны полуночи",
    "Sabatons of Midnight"
  ],
  "gear.art_a01_feet_04.name": [
    "Башмаки пепла",
    "Shoes of Ash"
  ],
  "gear.art_a01_feet_05.name": [
    "Поножи звездопада",
    "Greaves of Starfall"
  ],
  "gear.art_a01_feet_06.name": [
    "Сапоги ордена",
    "Boots of the Order"
  ],
  "gear.art_a01_feet_07.name": [
    "Ботфорты заката",
    "High Boots of Sunset"
  ],
  "gear.art_a01_feet_08.name": [
    "Сабатоны белого пера",
    "Sabatons of the White Feather"
  ],
  "gear.art_a01_feet_09.name": [
    "Башмаки оккультиста",
    "Shoes of the Occultist"
  ],
  "gear.art_a01_feet_10.name": [
    "Поножи следопыта",
    "Greaves of the Ranger"
  ],
  "gear.art_a02_feet_01.name": [
    "Сапоги изгнанника",
    "Boots of the Exile"
  ],
  "gear.art_a02_feet_02.name": [
    "Ботфорты зимней охоты",
    "High Boots of the Winter Hunt"
  ],
  "gear.art_a02_feet_03.name": [
    "Сабатоны ледяной стражи",
    "Sabatons of the Frost Guard"
  ],
  "gear.art_a02_feet_04.name": [
    "Башмаки пожара",
    "Shoes of Wildfire"
  ],
  "gear.art_a02_feet_05.name": [
    "Поножи затмения",
    "Greaves of the Eclipse"
  ],
  "gear.art_a02_feet_06.name": [
    "Сапоги капитана",
    "Boots of the Captain"
  ],
  "gear.art_a02_feet_07.name": [
    "Ботфорты алой печати",
    "High Boots of the Scarlet Seal"
  ],
  "gear.art_a02_feet_08.name": [
    "Сабатоны рассвета",
    "Sabatons of Dawn"
  ],
  "gear.art_a02_feet_09.name": [
    "Башмаки чародея",
    "Shoes of the Sorcerer"
  ],
  "gear.art_a02_feet_10.name": [
    "Поножи рощи",
    "Greaves of the Grove"
  ],
  "gear.art_a03_feet_01.name": [
    "Сапоги чащи",
    "Boots of the Thicket"
  ],
  "gear.art_a03_feet_02.name": [
    "Ботфорты вепря",
    "High Boots of the Boar"
  ],
  "gear.art_a03_feet_03.name": [
    "Сабатоны грозового перевала",
    "Sabatons of Storm Pass"
  ],
  "gear.art_a03_feet_04.name": [
    "Башмаки ворона",
    "Shoes of the Raven"
  ],
  "gear.art_a03_feet_05.name": [
    "Поножи бездонной ночи",
    "Greaves of the Endless Night"
  ],
  "gear.art_a03_feet_06.name": [
    "Сапоги солнечного диска",
    "Boots of the Sun Disk"
  ],
  "gear.art_a03_feet_07.name": [
    "Ботфорты кровавой клятвы",
    "High Boots of the Blood Oath"
  ],
  "gear.art_a03_feet_08.name": [
    "Сабатоны ветерана",
    "Sabatons of the Veteran"
  ],
  "gear.art_a03_feet_09.name": [
    "Башмаки тумана",
    "Shoes of Mist"
  ],
  "gear.art_a03_feet_10.name": [
    "Поножи небосклона",
    "Greaves of the Firmament"
  ],
  "gear.art_a04_feet_01.name": [
    "Сапоги разведчика",
    "Boots of the Scout"
  ],
  "gear.art_a04_feet_02.name": [
    "Ботфорты медной крепости",
    "High Boots of the Copper Fortress"
  ],
  "gear.art_a04_feet_03.name": [
    "Сабатоны северной звезды",
    "Sabatons of the North Star"
  ],
  "gear.art_a04_feet_04.name": [
    "Башмаки седого ветра",
    "Shoes of the Gray Wind"
  ],
  "gear.art_a04_feet_05.name": [
    "Поножи забвения",
    "Greaves of Oblivion"
  ],
  "gear.art_a04_feet_06.name": [
    "Сапоги дальнего бастиона",
    "Boots of the Far Bastion"
  ],
  "gear.art_a04_feet_07.name": [
    "Ботфорты раскола",
    "High Boots of the Sundering"
  ],
  "gear.art_a04_feet_08.name": [
    "Сабатоны серафима",
    "Sabatons of the Seraph"
  ],
  "gear.art_a04_feet_09.name": [
    "Башмаки архонта",
    "Shoes of the Archon"
  ],
  "gear.art_a04_feet_10.name": [
    "Поножи короны",
    "Greaves of the Crown"
  ],
  "gear.art_a05_feet_01.name": [
    "Сапоги прилива",
    "Boots of the Tide"
  ],
  "gear.art_a05_feet_02.name": [
    "Ботфорты зенита",
    "High Boots of the Zenith"
  ],
  "gear.art_a05_feet_03.name": [
    "Сабатоны багряной зари",
    "Sabatons of Crimson Dawn"
  ],
  "gear.art_a05_feet_04.name": [
    "Башмаки стужи",
    "Shoes of the Bitter Cold"
  ],
  "gear.art_a05_feet_05.name": [
    "Поножи змея",
    "Greaves of the Serpent"
  ],
  "gear.art_a05_feet_06.name": [
    "Сапоги чёрной луны",
    "Boots of the Black Moon"
  ],
  "gear.art_a05_feet_07.name": [
    "Ботфорты каменного стража",
    "High Boots of the Stone Guardian"
  ],
  "gear.art_a05_feet_08.name": [
    "Сабатоны метели",
    "Sabatons of the Blizzard"
  ],
  "gear.art_a05_feet_09.name": [
    "Башмаки белого волка",
    "Shoes of the White Wolf"
  ],
  "gear.art_a05_feet_10.name": [
    "Поножи углей",
    "Greaves of Embers"
  ],
  "gear.art_a06_feet_01.name": [
    "Сапоги мирового древа",
    "Boots of the World Tree"
  ],
  "gear.art_a06_feet_02.name": [
    "Ботфорты первого огня",
    "High Boots of the First Flame"
  ],
  "gear.art_a06_feet_03.name": [
    "Сабатоны созвездий",
    "Sabatons of Constellations"
  ],
  "gear.art_a06_feet_04.name": [
    "Башмаки вечного пламени",
    "Shoes of the Eternal Flame"
  ],
  "gear.art_a06_feet_05.name": [
    "Поножи пустоты",
    "Greaves of the Void"
  ],
  "gear.art_a06_feet_06.name": [
    "Сапоги небесного трона",
    "Boots of the Celestial Throne"
  ],
  "gear.art_a06_feet_07.name": [
    "Ботфорты чёрного солнца",
    "High Boots of the Black Sun"
  ],
  "gear.art_a06_feet_08.name": [
    "Сабатоны золотого крыла",
    "Sabatons of the Golden Wing"
  ],
  "gear.art_a06_feet_09.name": [
    "Башмаки времени",
    "Shoes of Time"
  ],
  "gear.art_a06_feet_10.name": [
    "Поножи бессмертия",
    "Greaves of Immortality"
  ],
  "gear.art_a01_ring_01.name": [
    "Перстень пилигрима",
    "Signet of the Pilgrim"
  ],
  "gear.art_a01_ring_02.name": [
    "Кольцо дозорного",
    "Ring of the Watchman"
  ],
  "gear.art_a01_ring_03.name": [
    "Печать полуночи",
    "Seal of Midnight"
  ],
  "gear.art_a01_ring_04.name": [
    "Перстень пепла",
    "Signet of Ash"
  ],
  "gear.art_a01_ring_05.name": [
    "Кольцо звездопада",
    "Ring of Starfall"
  ],
  "gear.art_a02_ring_01.name": [
    "Перстень изгнанника",
    "Signet of the Exile"
  ],
  "gear.art_a02_ring_02.name": [
    "Кольцо зимней охоты",
    "Ring of the Winter Hunt"
  ],
  "gear.art_a02_ring_03.name": [
    "Печать ледяной стражи",
    "Seal of the Frost Guard"
  ],
  "gear.art_a02_ring_04.name": [
    "Перстень пожара",
    "Signet of Wildfire"
  ],
  "gear.art_a02_ring_05.name": [
    "Кольцо затмения",
    "Ring of the Eclipse"
  ],
  "gear.art_a03_ring_01.name": [
    "Перстень чащи",
    "Signet of the Thicket"
  ],
  "gear.art_a03_ring_02.name": [
    "Кольцо вепря",
    "Ring of the Boar"
  ],
  "gear.art_a03_ring_03.name": [
    "Печать грозового перевала",
    "Seal of Storm Pass"
  ],
  "gear.art_a03_ring_04.name": [
    "Перстень ворона",
    "Signet of the Raven"
  ],
  "gear.art_a03_ring_05.name": [
    "Кольцо бездонной ночи",
    "Ring of the Endless Night"
  ],
  "gear.art_a04_ring_01.name": [
    "Перстень разведчика",
    "Signet of the Scout"
  ],
  "gear.art_a04_ring_02.name": [
    "Кольцо медной крепости",
    "Ring of the Copper Fortress"
  ],
  "gear.art_a04_ring_03.name": [
    "Печать северной звезды",
    "Seal of the North Star"
  ],
  "gear.art_a04_ring_04.name": [
    "Перстень седого ветра",
    "Signet of the Gray Wind"
  ],
  "gear.art_a04_ring_05.name": [
    "Кольцо забвения",
    "Ring of Oblivion"
  ],
  "gear.art_a05_ring_01.name": [
    "Перстень прилива",
    "Signet of the Tide"
  ],
  "gear.art_a05_ring_02.name": [
    "Кольцо зенита",
    "Ring of the Zenith"
  ],
  "gear.art_a05_ring_03.name": [
    "Печать багряной зари",
    "Seal of Crimson Dawn"
  ],
  "gear.art_a05_ring_04.name": [
    "Перстень стужи",
    "Signet of the Bitter Cold"
  ],
  "gear.art_a05_ring_05.name": [
    "Кольцо змея",
    "Ring of the Serpent"
  ],
  "gear.art_a06_ring_01.name": [
    "Перстень мирового древа",
    "Signet of the World Tree"
  ],
  "gear.art_a06_ring_02.name": [
    "Кольцо первого огня",
    "Ring of the First Flame"
  ],
  "gear.art_a06_ring_03.name": [
    "Печать созвездий",
    "Seal of Constellations"
  ],
  "gear.art_a06_ring_04.name": [
    "Перстень вечного пламени",
    "Signet of the Eternal Flame"
  ],
  "gear.art_a06_ring_05.name": [
    "Кольцо пустоты",
    "Ring of the Void"
  ],
  "gear.art_a01_belt_01.name": [
    "Ремень пилигрима",
    "Strap of the Pilgrim"
  ],
  "gear.art_a01_belt_02.name": [
    "Пояс дозорного",
    "Belt of the Watchman"
  ],
  "gear.art_a01_belt_03.name": [
    "Кушак полуночи",
    "Sash of Midnight"
  ],
  "gear.art_a01_belt_04.name": [
    "Пояс пепла",
    "Belt of Ash"
  ],
  "gear.art_a01_belt_05.name": [
    "Ремень звездопада",
    "Strap of Starfall"
  ],
  "gear.art_a02_belt_01.name": [
    "Ремень изгнанника",
    "Strap of the Exile"
  ],
  "gear.art_a02_belt_02.name": [
    "Пояс зимней охоты",
    "Belt of the Winter Hunt"
  ],
  "gear.art_a02_belt_03.name": [
    "Кушак ледяной стражи",
    "Sash of the Frost Guard"
  ],
  "gear.art_a02_belt_04.name": [
    "Пояс пожара",
    "Belt of Wildfire"
  ],
  "gear.art_a02_belt_05.name": [
    "Ремень затмения",
    "Strap of the Eclipse"
  ],
  "gear.art_a03_belt_01.name": [
    "Ремень чащи",
    "Strap of the Thicket"
  ],
  "gear.art_a03_belt_02.name": [
    "Пояс вепря",
    "Belt of the Boar"
  ],
  "gear.art_a03_belt_03.name": [
    "Кушак грозового перевала",
    "Sash of Storm Pass"
  ],
  "gear.art_a03_belt_04.name": [
    "Пояс ворона",
    "Belt of the Raven"
  ],
  "gear.art_a03_belt_05.name": [
    "Ремень бездонной ночи",
    "Strap of the Endless Night"
  ],
  "gear.art_a04_belt_01.name": [
    "Ремень разведчика",
    "Strap of the Scout"
  ],
  "gear.art_a04_belt_02.name": [
    "Пояс медной крепости",
    "Belt of the Copper Fortress"
  ],
  "gear.art_a04_belt_03.name": [
    "Кушак северной звезды",
    "Sash of the North Star"
  ],
  "gear.art_a04_belt_04.name": [
    "Пояс седого ветра",
    "Belt of the Gray Wind"
  ],
  "gear.art_a04_belt_05.name": [
    "Ремень забвения",
    "Strap of Oblivion"
  ],
  "gear.art_a05_belt_01.name": [
    "Ремень прилива",
    "Strap of the Tide"
  ],
  "gear.art_a05_belt_02.name": [
    "Пояс зенита",
    "Belt of the Zenith"
  ],
  "gear.art_a05_belt_03.name": [
    "Кушак багряной зари",
    "Sash of Crimson Dawn"
  ],
  "gear.art_a05_belt_04.name": [
    "Пояс стужи",
    "Belt of the Bitter Cold"
  ],
  "gear.art_a05_belt_05.name": [
    "Ремень змея",
    "Strap of the Serpent"
  ],
  "gear.art_a06_belt_01.name": [
    "Ремень мирового древа",
    "Strap of the World Tree"
  ],
  "gear.art_a06_belt_02.name": [
    "Пояс первого огня",
    "Belt of the First Flame"
  ],
  "gear.art_a06_belt_03.name": [
    "Кушак созвездий",
    "Sash of Constellations"
  ],
  "gear.art_a06_belt_04.name": [
    "Пояс вечного пламени",
    "Belt of the Eternal Flame"
  ],
  "gear.art_a06_belt_05.name": [
    "Ремень пустоты",
    "Strap of the Void"
  ],
  "gear.eternal_relic.name": [
    "Реликвия Вечности",
    "Relic of Eternity"
  ],
  "companion.fate_pet_weapon_01.name": [
    "Клыки серебряной ночи",
    "Fangs of the Silver Night"
  ],
  "companion.fate_pet_weapon_02.name": [
    "Когти снежного следа",
    "Claws of the Snow Trail"
  ],
  "companion.fate_pet_weapon_03.name": [
    "Жезл малого духа",
    "Wand of the Lesser Spirit"
  ],
  "companion.fate_pet_weapon_04.name": [
    "Клыки кровавой луны",
    "Fangs of the Blood Moon"
  ],
  "companion.fate_pet_weapon_05.name": [
    "Когти лунного охотника",
    "Claws of the Lunar Hunter"
  ],
  "companion.fate_pet_weapon_06.name": [
    "Жезл болотной грозы",
    "Wand of the Marsh Storm"
  ],
  "companion.fate_pet_weapon_07.name": [
    "Клыки пепельного зверя",
    "Fangs of the Ashen Beast"
  ],
  "companion.fate_pet_weapon_08.name": [
    "Когти стража пустоты",
    "Claws of the Void Guardian"
  ],
  "companion.fate_pet_weapon_09.name": [
    "Жезл звёздного спутника",
    "Wand of the Star Companion"
  ],
  "companion.fate_pet_weapon_10.name": [
    "Клыки древней охоты",
    "Fangs of the Ancient Hunt"
  ],
  "companion.fate_pet_weapon_11.name": [
    "Когти несмертной стаи",
    "Claws of the Undying Pack"
  ],
  "companion.fate_pet_weapon_12.name": [
    "Жезл последнего призыва",
    "Wand of the Last Summons"
  ],
  "companion.fate_pet_armor_01.name": [
    "Сбруя лесного стража",
    "Harness of the Forest Guardian"
  ],
  "companion.fate_pet_armor_02.name": [
    "Покров тихой росы",
    "Mantle of Quiet Dew"
  ],
  "companion.fate_pet_armor_03.name": [
    "Панцирь синего камня",
    "Carapace of the Blue Stone"
  ],
  "companion.fate_pet_armor_04.name": [
    "Сбруя пепельного хранителя",
    "Harness of the Ashen Keeper"
  ],
  "companion.fate_pet_armor_05.name": [
    "Покров серебряной луны",
    "Mantle of the Silver Moon"
  ],
  "companion.fate_pet_armor_06.name": [
    "Панцирь древнего титана",
    "Carapace of the Ancient Titan"
  ],
  "companion.fate_pet_armor_07.name": [
    "Сбруя ночного дозора",
    "Harness of the Night Watch"
  ],
  "companion.fate_pet_armor_08.name": [
    "Покров золотого рассвета",
    "Mantle of Golden Dawn"
  ],
  "companion.fate_pet_armor_09.name": [
    "Панцирь безмолвного бастиона",
    "Carapace of the Silent Bastion"
  ],
  "companion.fate_pet_armor_10.name": [
    "Сбруя расколотого мира",
    "Harness of the Shattered World"
  ],
  "companion.fate_pet_armor_11.name": [
    "Покров светлого завета",
    "Mantle of the Bright Covenant"
  ],
  "companion.fate_pet_armor_12.name": [
    "Панцирь вечной клятвы",
    "Carapace of the Eternal Oath"
  ],
  "companion.fate_pet_amulet_01.name": [
    "Амулет лесной песни",
    "Amulet of the Forest Song"
  ],
  "companion.fate_pet_amulet_02.name": [
    "Оберег голубого огня",
    "Charm of Blue Flame"
  ],
  "companion.fate_pet_amulet_03.name": [
    "Амулет верного клыка",
    "Amulet of the Faithful Fang"
  ],
  "companion.fate_pet_amulet_04.name": [
    "Оберег туманного духа",
    "Charm of the Mist Spirit"
  ],
  "companion.fate_pet_amulet_05.name": [
    "Амулет живительного света",
    "Amulet of Lifegiving Light"
  ],
  "companion.fate_pet_amulet_06.name": [
    "Сердце хранителя",
    "Keeper's Heart"
  ],
  "companion.fate_pet_amulet_07.name": [
    "Оберег небесной охоты",
    "Charm of the Celestial Hunt"
  ],
  "companion.fate_pet_amulet_08.name": [
    "Амулет горящей печати",
    "Amulet of the Burning Seal"
  ],
  "companion.fate_pet_amulet_09.name": [
    "Ошейник двух душ",
    "Collar of Two Souls"
  ],
  "companion.fate_pet_amulet_10.name": [
    "Сердце ночного прилива",
    "Heart of the Night Tide"
  ],
  "companion.fate_pet_amulet_11.name": [
    "Оберег последней защиты",
    "Charm of the Last Defense"
  ],
  "companion.fate_pet_amulet_12.name": [
    "Амулет неразлучных звёзд",
    "Amulet of Inseparable Stars"
  ],
  "echo.r0-0.name": [
    "Печать дозора",
    "Seal of the Watch"
  ],
  "echo.r0-1.name": [
    "Осколок дозора",
    "Shard of the Watch"
  ],
  "echo.r0-2.name": [
    "Талисман дозора",
    "Talisman of the Watch"
  ],
  "echo.r0-3.name": [
    "Сфера дозора",
    "Orb of the Watch"
  ],
  "echo.r0-4.name": [
    "Перо дозора",
    "Feather of the Watch"
  ],
  "echo.r0-5.name": [
    "Камень дозора",
    "Stone of the Watch"
  ],
  "echo.r0-6.name": [
    "Клык дозора",
    "Fang of the Watch"
  ],
  "echo.r0-7.name": [
    "Сигил дозора",
    "Sigil of the Watch"
  ],
  "echo.r0-8.name": [
    "Знак дозора",
    "Mark of the Watch"
  ],
  "echo.r0-9.name": [
    "Сердце дозора",
    "Heart of the Watch"
  ],
  "echo.w0-0.name": [
    "Льняные крылья Стража",
    "Linen Wings of the Guardian"
  ],
  "echo.w0-1.name": [
    "Льняные крылья Странника",
    "Linen Wings of the Wanderer"
  ],
  "echo.w0-2.name": [
    "Льняные крылья Грозы",
    "Linen Wings of the Storm"
  ],
  "echo.w0-3.name": [
    "Льняные крылья Зари",
    "Linen Wings of Dawn"
  ],
  "echo.w0-4.name": [
    "Льняные крылья Охотника",
    "Linen Wings of the Hunter"
  ],
  "echo.w0-5.name": [
    "Льняные крылья Целителя",
    "Linen Wings of the Healer"
  ],
  "echo.w0-6.name": [
    "Льняные крылья Сумерек",
    "Linen Wings of Twilight"
  ],
  "echo.w0-7.name": [
    "Льняные крылья Призывателя",
    "Linen Wings of the Summoner"
  ],
  "echo.r1-0.name": [
    "Печать тумана",
    "Seal of Mist"
  ],
  "echo.r1-1.name": [
    "Осколок тумана",
    "Shard of Mist"
  ],
  "echo.r1-2.name": [
    "Талисман тумана",
    "Talisman of Mist"
  ],
  "echo.r1-3.name": [
    "Сфера тумана",
    "Orb of Mist"
  ],
  "echo.r1-4.name": [
    "Перо тумана",
    "Feather of Mist"
  ],
  "echo.r1-5.name": [
    "Камень тумана",
    "Stone of Mist"
  ],
  "echo.r1-6.name": [
    "Клык тумана",
    "Fang of Mist"
  ],
  "echo.r1-7.name": [
    "Сигил тумана",
    "Sigil of Mist"
  ],
  "echo.r1-8.name": [
    "Знак тумана",
    "Mark of Mist"
  ],
  "echo.r1-9.name": [
    "Сердце тумана",
    "Heart of Mist"
  ],
  "echo.w1-0.name": [
    "Туманные крылья Стража",
    "Misty Wings of the Guardian"
  ],
  "echo.w1-1.name": [
    "Туманные крылья Странника",
    "Misty Wings of the Wanderer"
  ],
  "echo.w1-2.name": [
    "Туманные крылья Грозы",
    "Misty Wings of the Storm"
  ],
  "echo.w1-3.name": [
    "Туманные крылья Зари",
    "Misty Wings of Dawn"
  ],
  "echo.w1-4.name": [
    "Туманные крылья Охотника",
    "Misty Wings of the Hunter"
  ],
  "echo.w1-5.name": [
    "Туманные крылья Целителя",
    "Misty Wings of the Healer"
  ],
  "echo.w1-6.name": [
    "Туманные крылья Сумерек",
    "Misty Wings of Twilight"
  ],
  "echo.w1-7.name": [
    "Туманные крылья Призывателя",
    "Misty Wings of the Summoner"
  ],
  "echo.r2-0.name": [
    "Печать созвездия",
    "Seal of the Constellation"
  ],
  "echo.r2-1.name": [
    "Осколок созвездия",
    "Shard of the Constellation"
  ],
  "echo.r2-2.name": [
    "Талисман созвездия",
    "Talisman of the Constellation"
  ],
  "echo.r2-3.name": [
    "Сфера созвездия",
    "Orb of the Constellation"
  ],
  "echo.r2-4.name": [
    "Перо созвездия",
    "Feather of the Constellation"
  ],
  "echo.r2-5.name": [
    "Камень созвездия",
    "Stone of the Constellation"
  ],
  "echo.r2-6.name": [
    "Клык созвездия",
    "Fang of the Constellation"
  ],
  "echo.r2-7.name": [
    "Сигил созвездия",
    "Sigil of the Constellation"
  ],
  "echo.r2-8.name": [
    "Знак созвездия",
    "Mark of the Constellation"
  ],
  "echo.r2-9.name": [
    "Сердце созвездия",
    "Heart of the Constellation"
  ],
  "echo.w2-0.name": [
    "Лазурные крылья Стража",
    "Azure Wings of the Guardian"
  ],
  "echo.w2-1.name": [
    "Лазурные крылья Странника",
    "Azure Wings of the Wanderer"
  ],
  "echo.w2-2.name": [
    "Лазурные крылья Грозы",
    "Azure Wings of the Storm"
  ],
  "echo.w2-3.name": [
    "Лазурные крылья Зари",
    "Azure Wings of Dawn"
  ],
  "echo.w2-4.name": [
    "Лазурные крылья Охотника",
    "Azure Wings of the Hunter"
  ],
  "echo.w2-5.name": [
    "Лазурные крылья Целителя",
    "Azure Wings of the Healer"
  ],
  "echo.w2-6.name": [
    "Лазурные крылья Сумерек",
    "Azure Wings of Twilight"
  ],
  "echo.w2-7.name": [
    "Лазурные крылья Призывателя",
    "Azure Wings of the Summoner"
  ],
  "echo.r3-0.name": [
    "Печать пепла",
    "Seal of Ash"
  ],
  "echo.r3-1.name": [
    "Осколок пепла",
    "Shard of Ash"
  ],
  "echo.r3-2.name": [
    "Талисман пепла",
    "Talisman of Ash"
  ],
  "echo.r3-3.name": [
    "Сфера пепла",
    "Orb of Ash"
  ],
  "echo.r3-4.name": [
    "Перо пепла",
    "Feather of Ash"
  ],
  "echo.r3-5.name": [
    "Камень пепла",
    "Stone of Ash"
  ],
  "echo.r3-6.name": [
    "Клык пепла",
    "Fang of Ash"
  ],
  "echo.r3-7.name": [
    "Сигил пепла",
    "Sigil of Ash"
  ],
  "echo.r3-8.name": [
    "Знак пепла",
    "Mark of Ash"
  ],
  "echo.r3-9.name": [
    "Сердце пепла",
    "Heart of Ash"
  ],
  "echo.w3-0.name": [
    "Аметистовые крылья Стража",
    "Amethyst Wings of the Guardian"
  ],
  "echo.w3-1.name": [
    "Аметистовые крылья Странника",
    "Amethyst Wings of the Wanderer"
  ],
  "echo.w3-2.name": [
    "Аметистовые крылья Грозы",
    "Amethyst Wings of the Storm"
  ],
  "echo.w3-3.name": [
    "Аметистовые крылья Зари",
    "Amethyst Wings of Dawn"
  ],
  "echo.w3-4.name": [
    "Аметистовые крылья Охотника",
    "Amethyst Wings of the Hunter"
  ],
  "echo.w3-5.name": [
    "Аметистовые крылья Целителя",
    "Amethyst Wings of the Healer"
  ],
  "echo.w3-6.name": [
    "Аметистовые крылья Сумерек",
    "Amethyst Wings of Twilight"
  ],
  "echo.w3-7.name": [
    "Аметистовые крылья Призывателя",
    "Amethyst Wings of the Summoner"
  ],
  "echo.r4-0.name": [
    "Печать бури",
    "Seal of the Storm"
  ],
  "echo.r4-1.name": [
    "Осколок бури",
    "Shard of the Storm"
  ],
  "echo.r4-2.name": [
    "Талисман бури",
    "Talisman of the Storm"
  ],
  "echo.r4-3.name": [
    "Сфера бури",
    "Orb of the Storm"
  ],
  "echo.r4-4.name": [
    "Перо бури",
    "Feather of the Storm"
  ],
  "echo.r4-5.name": [
    "Камень бури",
    "Stone of the Storm"
  ],
  "echo.r4-6.name": [
    "Клык бури",
    "Fang of the Storm"
  ],
  "echo.r4-7.name": [
    "Сигил бури",
    "Sigil of the Storm"
  ],
  "echo.r4-8.name": [
    "Знак бури",
    "Mark of the Storm"
  ],
  "echo.r4-9.name": [
    "Сердце бури",
    "Heart of the Storm"
  ],
  "echo.w4-0.name": [
    "Золотые крылья Стража",
    "Golden Wings of the Guardian"
  ],
  "echo.w4-1.name": [
    "Золотые крылья Странника",
    "Golden Wings of the Wanderer"
  ],
  "echo.w4-2.name": [
    "Золотые крылья Грозы",
    "Golden Wings of the Storm"
  ],
  "echo.w4-3.name": [
    "Золотые крылья Зари",
    "Golden Wings of Dawn"
  ],
  "echo.w4-4.name": [
    "Золотые крылья Охотника",
    "Golden Wings of the Hunter"
  ],
  "echo.w4-5.name": [
    "Золотые крылья Целителя",
    "Golden Wings of the Healer"
  ],
  "echo.w4-6.name": [
    "Золотые крылья Сумерек",
    "Golden Wings of Twilight"
  ],
  "echo.w4-7.name": [
    "Золотые крылья Призывателя",
    "Golden Wings of the Summoner"
  ],
  "echo.r5-0.name": [
    "Печать рассвета",
    "Seal of Dawn"
  ],
  "echo.r5-1.name": [
    "Осколок рассвета",
    "Shard of Dawn"
  ],
  "echo.r5-2.name": [
    "Талисман рассвета",
    "Talisman of Dawn"
  ],
  "echo.r5-3.name": [
    "Сфера рассвета",
    "Orb of Dawn"
  ],
  "echo.r5-4.name": [
    "Перо рассвета",
    "Feather of Dawn"
  ],
  "echo.r5-5.name": [
    "Камень рассвета",
    "Stone of Dawn"
  ],
  "echo.r5-6.name": [
    "Клык рассвета",
    "Fang of Dawn"
  ],
  "echo.r5-7.name": [
    "Сигил рассвета",
    "Sigil of Dawn"
  ],
  "echo.r5-8.name": [
    "Знак рассвета",
    "Mark of Dawn"
  ],
  "echo.r5-9.name": [
    "Сердце рассвета",
    "Heart of Dawn"
  ],
  "echo.w5-0.name": [
    "Звёздные крылья Стража",
    "Starborn Wings of the Guardian"
  ],
  "echo.w5-1.name": [
    "Звёздные крылья Странника",
    "Starborn Wings of the Wanderer"
  ],
  "echo.w5-2.name": [
    "Звёздные крылья Грозы",
    "Starborn Wings of the Storm"
  ],
  "echo.w5-3.name": [
    "Звёздные крылья Зари",
    "Starborn Wings of Dawn"
  ],
  "echo.w5-4.name": [
    "Звёздные крылья Охотника",
    "Starborn Wings of the Hunter"
  ],
  "echo.w5-5.name": [
    "Звёздные крылья Целителя",
    "Starborn Wings of the Healer"
  ],
  "echo.w5-6.name": [
    "Звёздные крылья Сумерек",
    "Starborn Wings of Twilight"
  ],
  "echo.w5-7.name": [
    "Звёздные крылья Призывателя",
    "Starborn Wings of the Summoner"
  ],
  "echo.riftSeal.name": [
    "Печать расколотого щита",
    "Seal of the Shattered Shield"
  ],
  "echo.riftHeart.name": [
    "Сердце разлома",
    "Heart of the Rift"
  ],
  "echo.riftHourglass.name": [
    "Часы Вечности",
    "Hourglass of Eternity"
  ],
  "aura.light.name": [
    "Божественный свет",
    "Divine Light"
  ],
  "aura.nature.name": [
    "Древняя природа",
    "Ancient Nature"
  ],
  "aura.frost.name": [
    "Ледяное величие",
    "Frost Majesty"
  ],
  "aura.blood.name": [
    "Кровавая луна",
    "Blood Moon"
  ],
  "aura.storm.name": [
    "Сердце бури",
    "Heart of the Storm"
  ],
  "aura.souls.name": [
    "Парад душ",
    "Parade of Souls"
  ],
  "aura.fire.name": [
    "Пламя преисподней",
    "Infernal Flame"
  ],
  "aura.abyss.name": [
    "Бездна",
    "Abyss"
  ],
  "aura.death.name": [
    "Владыка смерти",
    "Lord of Death"
  ],
  "aura.dragon.name": [
    "Дыхание дракона",
    "Dragon's Breath"
  ],
  "aura.astral.name": [
    "Астральная вечность",
    "Astral Eternity"
  ],
  "aura.fracture.name": [
    "Разлом реальности",
    "Reality Rift"
  ],
  "aura.arena1.name": [
    "Искра новобранца",
    "Recruit's Spark"
  ],
  "aura.arena2.name": [
    "Бронзовый страж",
    "Bronze Guardian"
  ],
  "aura.arena3.name": [
    "Серебряный клинок",
    "Silver Blade"
  ],
  "aura.arena4.name": [
    "Золотой триумф",
    "Golden Triumph"
  ],
  "aura.arena5.name": [
    "Платиновый ореол",
    "Platinum Halo"
  ],
  "aura.arena6.name": [
    "Алмазная буря",
    "Diamond Storm"
  ],
  "aura.arena7.name": [
    "Клинки мастера",
    "Master's Blades"
  ],
  "aura.arena8.name": [
    "Венец грандмастера",
    "Grandmaster's Circlet"
  ],
  "aura.arena9.name": [
    "Пламя чемпиона",
    "Champion's Flame"
  ],
  "aura.arena10.name": [
    "Сияние легенды",
    "Legend's Radiance"
  ],
  "set.silver.name": [
    "Серебряный комплект",
    "Silver Set"
  ],
  "set.rune.name": [
    "Рунный комплект",
    "Rune Set"
  ],
  "set.frost.name": [
    "Северный комплект",
    "Northern Set"
  ],
  "set.ember.name": [
    "Огненный комплект",
    "Flame Set"
  ],
  "set.obsidian.name": [
    "Обсидиановый комплект",
    "Obsidian Set"
  ],
  "set.storm.name": [
    "Грозовой комплект",
    "Storm Set"
  ],
  "set.moon.name": [
    "Лунный комплект",
    "Lunar Set"
  ],
  "set.ancient.name": [
    "Древний комплект",
    "Ancient Set"
  ],
  "set.sun.name": [
    "Солнечный комплект",
    "Solar Set"
  ],
  "set.abyss.name": [
    "Бездонный комплект",
    "Abyssal Set"
  ],
  "set.void.name": [
    "Пустотный комплект",
    "Void Set"
  ],
  "set.celestial.name": [
    "Небесный комплект",
    "Celestial Set"
  ],
  "set.hunter.name": [
    "Кровавый охотник",
    "Blood Hunter"
  ],
  "set.bastion.name": [
    "Несокрушимый",
    "Unbreakable"
  ],
  "set.moonlit.name": [
    "Пожиратель душ",
    "Soul Devourer"
  ],
  "set.packlord.name": [
    "Владыка зверей",
    "Beastlord"
  ],
  "set.veil.name": [
    "Танцующий с тенью",
    "Shadow Dancer"
  ],
  "set.reaper.name": [
    "Вестник смерти",
    "Herald of Death"
  ],
  "named.relic.name": [
    "Пепельная печать",
    "Ashen Seal"
  ],
  "named.eternal_relic.name": [
    "Эхо Вечности",
    "Echo of Eternity"
  ],
  "named.rift_watch_belt.name": [
    "Последний дозор",
    "Last Watch"
  ],
  "chest.lost.name": [
    "Потерянный сундук",
    "Lost Chest"
  ],
  "chest.magic.name": [
    "Зачарованный сундук",
    "Enchanted Chest"
  ],
  "chest.ancient.name": [
    "Древний сундук",
    "Ancient Chest"
  ],
  "auraChest.elemental.name": [
    "Сундук стихий",
    "Elemental Chest"
  ],
  "stoneFamily.ruby.name": [
    "Сила",
    "Strength"
  ],
  "stoneFamily.sapphire.name": [
    "Защита",
    "Defense"
  ],
  "stoneFamily.amber.name": [
    "Жизнь",
    "Life"
  ],
  "stoneFamily.healstone.name": [
    "Исцеление",
    "Healing"
  ],
  "stoneFamily.wingstone.name": [
    "Поток",
    "Flow"
  ],
  "stoneFamily.manastone.name": [
    "Мана",
    "Mana"
  ],
  "stoneFamily.aimstone.name": [
    "Критический шанс",
    "Critical Chance"
  ],
  "stoneFamily.pawstone.name": [
    "Связь",
    "Bond"
  ],
  "stoneFamily.luckstone.name": [
    "Удача",
    "Luck"
  ],
  "stoneFamily.flamestone.name": [
    "Пламя",
    "Flame"
  ],
  "stoneQuality.0.name": [
    "Обычный",
    "Common"
  ],
  "stoneQuality.1.name": [
    "Необычный",
    "Uncommon"
  ],
  "stoneQuality.2.name": [
    "Редкий",
    "Rare"
  ],
  "stoneQuality.3.name": [
    "Эпический",
    "Epic"
  ],
  "stoneQuality.4.name": [
    "Легендарный",
    "Legendary"
  ],
  "stoneQuality.5.name": [
    "Мифический",
    "Mythic"
  ],
  "material.cubes.name": [
    "Куб атаки",
    "Attack Cube"
  ],
  "material.armorCubes.name": [
    "Куб защиты",
    "Defense Cube"
  ],
  "material.ancient.name": [
    "Древний куб",
    "Ancient Cube"
  ],
  "material.powder.name": [
    "Защитный порошок",
    "Protection Powder"
  ],
  "material.restore.name": [
    "Порошок восстановления",
    "Restoration Powder"
  ],
  "material.skillCubes.name": [
    "Куб навыков",
    "Skill Cube"
  ],
  "material.ruby.name": [
    "Камень силы",
    "Stone of Strength"
  ],
  "material.sapphire.name": [
    "Камень защиты",
    "Stone of Defense"
  ],
  "material.amber.name": [
    "Камень жизни",
    "Stone of Life"
  ],
  "material.healstone.name": [
    "Камень: Исцеление · Обычный",
    "Stone: Healing · Common"
  ],
  "material.wingstone.name": [
    "Камень: Поток · Обычный",
    "Stone: Flow · Common"
  ],
  "material.manastone.name": [
    "Камень: Мана · Обычный",
    "Stone: Mana · Common"
  ],
  "material.aimstone.name": [
    "Камень: Критический шанс · Обычный",
    "Stone: Critical Chance · Common"
  ],
  "material.pawstone.name": [
    "Камень: Связь · Обычный",
    "Stone: Bond · Common"
  ],
  "material.luckstone.name": [
    "Камень: Удача · Обычный",
    "Stone: Luck · Common"
  ],
  "material.flamestone.name": [
    "Камень: Пламя · Обычный",
    "Stone: Flame · Common"
  ],
  "material.ruby_q1.name": [
    "Камень: Сила · Необычный",
    "Stone: Strength · Uncommon"
  ],
  "material.sapphire_q1.name": [
    "Камень: Защита · Необычный",
    "Stone: Defense · Uncommon"
  ],
  "material.amber_q1.name": [
    "Камень: Жизнь · Необычный",
    "Stone: Life · Uncommon"
  ],
  "material.healstone_q1.name": [
    "Камень: Исцеление · Необычный",
    "Stone: Healing · Uncommon"
  ],
  "material.wingstone_q1.name": [
    "Камень: Поток · Необычный",
    "Stone: Flow · Uncommon"
  ],
  "material.manastone_q1.name": [
    "Камень: Мана · Необычный",
    "Stone: Mana · Uncommon"
  ],
  "material.aimstone_q1.name": [
    "Камень: Критический шанс · Необычный",
    "Stone: Critical Chance · Uncommon"
  ],
  "material.pawstone_q1.name": [
    "Камень: Связь · Необычный",
    "Stone: Bond · Uncommon"
  ],
  "material.luckstone_q1.name": [
    "Камень: Удача · Необычный",
    "Stone: Luck · Uncommon"
  ],
  "material.flamestone_q1.name": [
    "Камень: Пламя · Необычный",
    "Stone: Flame · Uncommon"
  ],
  "material.ruby_q2.name": [
    "Камень: Сила · Редкий",
    "Stone: Strength · Rare"
  ],
  "material.sapphire_q2.name": [
    "Камень: Защита · Редкий",
    "Stone: Defense · Rare"
  ],
  "material.amber_q2.name": [
    "Камень: Жизнь · Редкий",
    "Stone: Life · Rare"
  ],
  "material.healstone_q2.name": [
    "Камень: Исцеление · Редкий",
    "Stone: Healing · Rare"
  ],
  "material.wingstone_q2.name": [
    "Камень: Поток · Редкий",
    "Stone: Flow · Rare"
  ],
  "material.manastone_q2.name": [
    "Камень: Мана · Редкий",
    "Stone: Mana · Rare"
  ],
  "material.aimstone_q2.name": [
    "Камень: Критический шанс · Редкий",
    "Stone: Critical Chance · Rare"
  ],
  "material.pawstone_q2.name": [
    "Камень: Связь · Редкий",
    "Stone: Bond · Rare"
  ],
  "material.luckstone_q2.name": [
    "Камень: Удача · Редкий",
    "Stone: Luck · Rare"
  ],
  "material.flamestone_q2.name": [
    "Камень: Пламя · Редкий",
    "Stone: Flame · Rare"
  ],
  "material.ruby_q3.name": [
    "Камень: Сила · Эпический",
    "Stone: Strength · Epic"
  ],
  "material.sapphire_q3.name": [
    "Камень: Защита · Эпический",
    "Stone: Defense · Epic"
  ],
  "material.amber_q3.name": [
    "Камень: Жизнь · Эпический",
    "Stone: Life · Epic"
  ],
  "material.healstone_q3.name": [
    "Камень: Исцеление · Эпический",
    "Stone: Healing · Epic"
  ],
  "material.wingstone_q3.name": [
    "Камень: Поток · Эпический",
    "Stone: Flow · Epic"
  ],
  "material.manastone_q3.name": [
    "Камень: Мана · Эпический",
    "Stone: Mana · Epic"
  ],
  "material.aimstone_q3.name": [
    "Камень: Критический шанс · Эпический",
    "Stone: Critical Chance · Epic"
  ],
  "material.pawstone_q3.name": [
    "Камень: Связь · Эпический",
    "Stone: Bond · Epic"
  ],
  "material.luckstone_q3.name": [
    "Камень: Удача · Эпический",
    "Stone: Luck · Epic"
  ],
  "material.flamestone_q3.name": [
    "Камень: Пламя · Эпический",
    "Stone: Flame · Epic"
  ],
  "material.ruby_q4.name": [
    "Камень: Сила · Легендарный",
    "Stone: Strength · Legendary"
  ],
  "material.sapphire_q4.name": [
    "Камень: Защита · Легендарный",
    "Stone: Defense · Legendary"
  ],
  "material.amber_q4.name": [
    "Камень: Жизнь · Легендарный",
    "Stone: Life · Legendary"
  ],
  "material.healstone_q4.name": [
    "Камень: Исцеление · Легендарный",
    "Stone: Healing · Legendary"
  ],
  "material.wingstone_q4.name": [
    "Камень: Поток · Легендарный",
    "Stone: Flow · Legendary"
  ],
  "material.manastone_q4.name": [
    "Камень: Мана · Легендарный",
    "Stone: Mana · Legendary"
  ],
  "material.aimstone_q4.name": [
    "Камень: Критический шанс · Легендарный",
    "Stone: Critical Chance · Legendary"
  ],
  "material.pawstone_q4.name": [
    "Камень: Связь · Легендарный",
    "Stone: Bond · Legendary"
  ],
  "material.luckstone_q4.name": [
    "Камень: Удача · Легендарный",
    "Stone: Luck · Legendary"
  ],
  "material.flamestone_q4.name": [
    "Камень: Пламя · Легендарный",
    "Stone: Flame · Legendary"
  ],
  "material.ruby_q5.name": [
    "Камень: Сила · Мифический",
    "Stone: Strength · Mythic"
  ],
  "material.sapphire_q5.name": [
    "Камень: Защита · Мифический",
    "Stone: Defense · Mythic"
  ],
  "material.amber_q5.name": [
    "Камень: Жизнь · Мифический",
    "Stone: Life · Mythic"
  ],
  "material.healstone_q5.name": [
    "Камень: Исцеление · Мифический",
    "Stone: Healing · Mythic"
  ],
  "material.wingstone_q5.name": [
    "Камень: Поток · Мифический",
    "Stone: Flow · Mythic"
  ],
  "material.manastone_q5.name": [
    "Камень: Мана · Мифический",
    "Stone: Mana · Mythic"
  ],
  "material.aimstone_q5.name": [
    "Камень: Критический шанс · Мифический",
    "Stone: Critical Chance · Mythic"
  ],
  "material.pawstone_q5.name": [
    "Камень: Связь · Мифический",
    "Stone: Bond · Mythic"
  ],
  "material.luckstone_q5.name": [
    "Камень: Удача · Мифический",
    "Stone: Luck · Mythic"
  ],
  "material.flamestone_q5.name": [
    "Камень: Пламя · Мифический",
    "Stone: Flame · Mythic"
  ],
  "goods.potions.name": [
    "Зелье лечения",
    "Healing Potion"
  ],
  "goods.cubes.name": [
    "Куб атаки",
    "Attack Cube"
  ],
  "goods.armorCubes.name": [
    "Куб защиты",
    "Defense Cube"
  ],
  "goods.skillCubes.name": [
    "Куб навыков",
    "Skill Cube"
  ],
  "goods.ruby.name": [
    "Камень силы",
    "Stone of Strength"
  ],
  "goods.sapphire.name": [
    "Камень защиты",
    "Stone of Defense"
  ],
  "goods.amber.name": [
    "Камень жизни",
    "Stone of Life"
  ],
  "goods.cardWolf.name": [
    "Карта волка",
    "Card: Gray Wolf"
  ],
  "goods.cardSkel.name": [
    "Карта скелета",
    "Card: Skeleton"
  ],
  "goods.cardFairy.name": [
    "Карта феи",
    "Card: Shadow Fairy"
  ],
  "goods.summon_barkheart.name": [
    "Карта · Страж корней",
    "Card: Root Guardian"
  ],
  "goods.summon_geode.name": [
    "Карта · Кристальный голем",
    "Card: Crystal Golem"
  ],
  "goods.summon_cinderwing.name": [
    "Карта · Крыло пепла",
    "Card: Ashwing"
  ],
  "goods.summon_mirehex.name": [
    "Карта · Болотная ведунья",
    "Card: Marsh Witch"
  ],
  "goods.summon_glyph.name": [
    "Карта · Рунописец",
    "Card: Runescribe"
  ],
  "goods.summon_rimefang.name": [
    "Карта · Снежный клык",
    "Card: Frostfang"
  ],
  "goods.summon_starweaver.name": [
    "Карта · Ткач звёзд",
    "Card: Starweaver"
  ],
  "goods.summon_dawnblade.name": [
    "Карта · Клинок рассвета",
    "Card: Dawnblade"
  ],
  "goods.summon_mirage.name": [
    "Карта · Дева миражей",
    "Card: Mirage Maiden"
  ],
  "goods.summon_nightclaw.name": [
    "Карта · Лунный ловчий",
    "Card: Moon Hunter"
  ],
  "goods.summon_lunaria.name": [
    "Карта · Жрица прилива",
    "Card: Tide Priestess"
  ],
  "goods.summon_skyward.name": [
    "Карта · Хранитель зенита",
    "Card: Zenith Guardian"
  ],
  "goods.summon_reaver.name": [
    "Карта · Жнец глубин",
    "Card: Deep Reaver"
  ],
  "goods.summon_foresight.name": [
    "Карта · Провидец пустоты",
    "Card: Void Seer"
  ],
  "goods.summon_oathkeeper.name": [
    "Карта · Рыцарь клятвы",
    "Card: Oath Knight"
  ],
  "goods.summon_dusk.name": [
    "Карта · Тень эпох",
    "Card: Shadow of Ages"
  ],
  "goods.ancient.name": [
    "Древний куб",
    "Ancient Cube"
  ],
  "goods.powder.name": [
    "Защитный порошок",
    "Protection Powder"
  ],
  "goods.restore.name": [
    "Порошок восстановления",
    "Restoration Powder"
  ],
  "goods.mirror.name": [
    "Зеркальная карта",
    "Mirror Card"
  ],
  "goods.petPowder.name": [
    "Порошок существ",
    "Creature Powder"
  ],
  "dungeon.roots.name": [
    "Подземелье старых корней",
    "Dungeon of Old Roots"
  ],
  "dungeon.crypt.name": [
    "Глубокий склеп",
    "Deep Crypt"
  ],
  "dungeon.ash.name": [
    "Храм пепла",
    "Ash Temple"
  ],
  "dungeon.hiddenCrypt.name": [
    "Скрытый склеп",
    "Hidden Crypt"
  ],
  "dungeon.hiddenAsh.name": [
    "Скрытое святилище",
    "Hidden Sanctuary"
  ],
  "dungeon.mistDungeon.name": [
    "Затонувшая крепость",
    "Sunken Fortress"
  ],
  "dungeon.ironDungeon.name": [
    "Рунная шахта",
    "Rune Mine"
  ],
  "dungeon.frostDungeon.name": [
    "Ледяная обитель",
    "Ice Sanctuary"
  ],
  "dungeon.starDungeon.name": [
    "Чертог Архонта",
    "Archon's Hall"
  ],
  "dungeon.sunlandDungeon.name": [
    "Золотой храм",
    "Golden Temple"
  ],
  "dungeon.glassDungeon.name": [
    "Хрустальный лабиринт",
    "Crystal Labyrinth"
  ],
  "dungeon.moonlandDungeon.name": [
    "Затонувшая луна",
    "Sunken Moon"
  ],
  "dungeon.celestialDungeon.name": [
    "Врата небес",
    "Heaven's Gate"
  ],
  "dungeon.abysslandDungeon.name": [
    "Чертог глубин",
    "Hall of the Depths"
  ],
  "dungeon.voidlandDungeon.name": [
    "Печать пустоты",
    "Seal of the Void"
  ],
  "dungeon.eternalDungeon.name": [
    "Престол вечности",
    "Throne of Eternity"
  ],
  "dungeon.hiddenVoid.name": [
    "Скрытая печать пустоты",
    "Hidden Seal of the Void"
  ],
  "dungeon.eternalTrial.name": [
    "Испытание вечности",
    "Trial of Eternity"
  ],
  "city.0.name": [
    "Приют Искателей",
    "Seekers' Refuge"
  ],
  "city.1.name": [
    "Крепость Ворон",
    "Raven Fortress"
  ],
  "city.2.name": [
    "Пепельная цитадель",
    "Ashen Citadel"
  ],
  "city.3.name": [
    "Гавань Туманов",
    "Mist Harbor"
  ],
  "city.4.name": [
    "Железный бастион",
    "Iron Bastion"
  ],
  "city.5.name": [
    "Северный дозор",
    "Northern Watch"
  ],
  "city.6.name": [
    "Последний маяк",
    "Last Beacon"
  ],
  "city.7.name": [
    "Солнечный форт",
    "Sun Fort"
  ],
  "city.8.name": [
    "Оазис стекла",
    "Glass Oasis"
  ],
  "city.9.name": [
    "Лунный дозор",
    "Moon Watch"
  ],
  "city.10.name": [
    "Небесная гавань",
    "Sky Harbor"
  ],
  "city.11.name": [
    "Форт бездны",
    "Abyss Fort"
  ],
  "city.12.name": [
    "Последний оплот",
    "Last Stronghold"
  ],
  "city.13.name": [
    "Вечная цитадель",
    "Eternal Citadel"
  ],
  "rift.forest.name": [
    "Проклятый лес",
    "Cursed Forest"
  ],
  "rift.crypt.name": [
    "Затерянные катакомбы",
    "Lost Catacombs"
  ],
  "rift.ice.name": [
    "Ледяная бездна",
    "Frozen Abyss"
  ],
  "rift.fire.name": [
    "Огненные недра",
    "Fiery Depths"
  ],
  "rift.ruins.name": [
    "Древние руины",
    "Ancient Ruins"
  ],
  "rift.sunken.name": [
    "Затонувшее святилище",
    "Sunken Sanctuary"
  ],
  "rift.swamp.name": [
    "Ядовитые болота",
    "Venomous Marshes"
  ],
  "rift.titans.name": [
    "Пустоши титанов",
    "Titan Wastes"
  ],
  "rift.necro.name": [
    "Некрополь забвения",
    "Necropolis of Oblivion"
  ],
  "rift.sky.name": [
    "Небесная цитадель",
    "Sky Citadel"
  ],
  "rift.chaos.name": [
    "Владения хаоса",
    "Domain of Chaos"
  ],
  "rift.eternity.name": [
    "Разлом Вечности",
    "Rift of Eternity"
  ],
  "quest.q1.name": [
    "Первые шаги",
    "First Steps"
  ],
  "quest.q2.name": [
    "Зов леса",
    "Call of the Forest"
  ],
  "quest.q3.name": [
    "Печать леса",
    "Seal of the Forest"
  ],
  "quest.q4.name": [
    "Под старыми корнями",
    "Beneath the Old Roots"
  ],
  "quest.q5.name": [
    "Беспокойные мертвецы",
    "Restless Dead"
  ],
  "quest.q6.name": [
    "Глубокий склеп",
    "Deep Crypt"
  ],
  "quest.q7.name": [
    "За тайной дверью",
    "Beyond the Secret Door"
  ],
  "quest.q8.name": [
    "Пепельная печать",
    "Ashen Seal"
  ],
  "quest.q9.name": [
    "Древний храм",
    "Ancient Temple"
  ],
  "quest.q10.name": [
    "По ту сторону",
    "The Other Side"
  ],
  "quest.mistHunt.name": [
    "Разведка: Туманные земли",
    "Scout: Mistlands"
  ],
  "quest.mistClear.name": [
    "Печать: Затонувшая крепость",
    "Seal: Sunken Fortress"
  ],
  "quest.ironHunt.name": [
    "Разведка: Железные пустоши",
    "Scout: Iron Wastes"
  ],
  "quest.ironClear.name": [
    "Печать: Рунная шахта",
    "Seal: Rune Mine"
  ],
  "quest.frostHunt.name": [
    "Разведка: Северный предел",
    "Scout: Northern Reach"
  ],
  "quest.frostClear.name": [
    "Печать: Ледяная обитель",
    "Seal: Ice Sanctuary"
  ],
  "quest.starHunt.name": [
    "Разведка: Край угасших звёзд",
    "Scout: Land of Fading Stars"
  ],
  "quest.starClear.name": [
    "Печать: Чертог Архонта",
    "Seal: Archon's Hall"
  ],
  "quest.sunlandHunt.name": [
    "Разведка: Земли рассвета",
    "Scout: Dawnlands"
  ],
  "quest.sunlandClear.name": [
    "Печать: Золотой храм",
    "Seal: Golden Temple"
  ],
  "quest.glassHunt.name": [
    "Разведка: Стеклянная пустыня",
    "Scout: Glass Desert"
  ],
  "quest.glassClear.name": [
    "Печать: Хрустальный лабиринт",
    "Seal: Crystal Labyrinth"
  ],
  "quest.moonlandHunt.name": [
    "Разведка: Лунные топи",
    "Scout: Moon Marshes"
  ],
  "quest.moonlandClear.name": [
    "Печать: Затонувшая луна",
    "Seal: Sunken Moon"
  ],
  "quest.celestialHunt.name": [
    "Разведка: Небесный разлом",
    "Scout: Sky Rift"
  ],
  "quest.celestialClear.name": [
    "Печать: Врата небес",
    "Seal: Heaven's Gate"
  ],
  "quest.abysslandHunt.name": [
    "Разведка: Бездонный каньон",
    "Scout: Bottomless Canyon"
  ],
  "quest.abysslandClear.name": [
    "Печать: Чертог глубин",
    "Seal: Hall of the Depths"
  ],
  "quest.voidlandHunt.name": [
    "Разведка: Предел пустоты",
    "Scout: Void's Edge"
  ],
  "quest.voidlandClear.name": [
    "Печать: Печать пустоты",
    "Seal: Seal of the Void"
  ],
  "quest.eternalHunt.name": [
    "Разведка: Вечный престол",
    "Scout: Eternal Throne"
  ],
  "quest.eternalClear.name": [
    "Печать: Престол вечности",
    "Seal: Throne of Eternity"
  ],
  "quest.endgameVoid.name": [
    "Скрытая печать",
    "Hidden Seal"
  ],
  "quest.endgameEternal.name": [
    "Наследие вечности",
    "Legacy of Eternity"
  ],
  "quest.city-route-0.name": [
    "За пределами приюта",
    "Beyond the Refuge"
  ],
  "quest.city-trial-0.name": [
    "Подготовка искателя",
    "Seeker's Preparation"
  ],
  "quest.city-craft-0.name": [
    "Поручение: Элира",
    "Errand: Elira"
  ],
  "quest.city-route-1.name": [
    "Ночной дозор крепости",
    "Night Watch of the Fortress"
  ],
  "quest.city-trial-1.name": [
    "Донесение хранителю",
    "Report to the Keeper"
  ],
  "quest.city-boss-1.name": [
    "Хранитель склепа",
    "Crypt Keeper"
  ],
  "quest.city-craft-1.name": [
    "Поручение: Бран",
    "Errand: Bran"
  ],
  "quest.city-route-2.name": [
    "Угли под пеплом",
    "Embers Beneath the Ash"
  ],
  "quest.city-trial-2.name": [
    "Клятва цитадели",
    "Oath of the Citadel"
  ],
  "quest.city-craft-2.name": [
    "Поручение: Сайра",
    "Errand: Saira"
  ],
  "quest.city-route-3.name": [
    "Берег в тумане",
    "Shore in the Mist"
  ],
  "quest.city-trial-3.name": [
    "Тропой приручителя",
    "The Tamer's Path"
  ],
  "quest.city-boss-3.name": [
    "Князь тумана",
    "Prince of Mist"
  ],
  "quest.city-craft-3.name": [
    "Поручение: Лира",
    "Errand: Lyra"
  ],
  "quest.city-route-4.name": [
    "Вдоль железной стены",
    "Along the Iron Wall"
  ],
  "quest.city-trial-4.name": [
    "Дело мастера",
    "A Master's Task"
  ],
  "quest.city-boss-4.name": [
    "Титан пустоши",
    "Wasteland Titan"
  ],
  "quest.city-craft-4.name": [
    "Поручение: Дорн",
    "Errand: Dorn"
  ],
  "quest.city-route-5.name": [
    "Следы на снегу",
    "Tracks in the Snow"
  ],
  "quest.city-trial-5.name": [
    "Зимняя вахта",
    "Winter Watch"
  ],
  "quest.city-boss-5.name": [
    "Владыка зимы",
    "Lord of Winter"
  ],
  "quest.city-craft-5.name": [
    "Поручение: Ингрид",
    "Errand: Ingrid"
  ],
  "quest.city-route-6.name": [
    "Свет последнего маяка",
    "Light of the Last Beacon"
  ],
  "quest.city-trial-6.name": [
    "Небесные знаки",
    "Signs of Heaven"
  ],
  "quest.city-boss-6.name": [
    "Архонт звёзд",
    "Star Archon"
  ],
  "quest.city-craft-6.name": [
    "Поручение: Эйдан",
    "Errand: Aidan"
  ],
  "quest.city-route-7.name": [
    "Полдень у форта",
    "Noon at the Fort"
  ],
  "quest.city-trial-7.name": [
    "Дозор рассвета",
    "Dawn Watch"
  ],
  "quest.city-boss-7.name": [
    "Владыка рассвета",
    "Lord of Dawn"
  ],
  "quest.city-craft-7.name": [
    "Поручение: Астра",
    "Errand: Astra"
  ],
  "quest.city-route-8.name": [
    "Осколки среди дюн",
    "Shards Among the Dunes"
  ],
  "quest.city-trial-8.name": [
    "Грани оазиса",
    "Facets of the Oasis"
  ],
  "quest.city-boss-8.name": [
    "Стеклянный император",
    "Glass Emperor"
  ],
  "quest.city-craft-8.name": [
    "Поручение: Салир",
    "Errand: Salir"
  ],
  "quest.city-route-9.name": [
    "Тени лунной тропы",
    "Shadows of the Moonlit Trail"
  ],
  "quest.city-trial-9.name": [
    "Тихий час дозора",
    "Quiet Hour of the Watch"
  ],
  "quest.city-boss-9.name": [
    "Король полнолуния",
    "Full Moon King"
  ],
  "quest.city-craft-9.name": [
    "Поручение: Луна",
    "Errand: Luna"
  ],
  "quest.city-route-10.name": [
    "Дорога над облаками",
    "Road Above the Clouds"
  ],
  "quest.city-trial-10.name": [
    "Путь ветров",
    "Path of the Winds"
  ],
  "quest.city-boss-10.name": [
    "Владыка небес",
    "Lord of the Skies"
  ],
  "quest.city-craft-10.name": [
    "Поручение: Аурел",
    "Errand: Aurel"
  ],
  "quest.city-route-11.name": [
    "На краю бездны",
    "At the Edge of the Abyss"
  ],
  "quest.city-trial-11.name": [
    "Замкнуть печать",
    "Close the Seal"
  ],
  "quest.city-boss-11.name": [
    "Архонт бездны",
    "Abyss Archon"
  ],
  "quest.city-craft-11.name": [
    "Поручение: Варн",
    "Errand: Varn"
  ],
  "quest.city-route-12.name": [
    "За Последним оплотом",
    "Beyond the Last Stronghold"
  ],
  "quest.city-trial-12.name": [
    "Знаки пустоты",
    "Signs of the Void"
  ],
  "quest.city-boss-12.name": [
    "Повелитель пустоты",
    "Void Overlord"
  ],
  "quest.city-craft-12.name": [
    "Поручение: Нокс",
    "Errand: Nox"
  ],
  "quest.city-route-13.name": [
    "У врат Вечности",
    "At the Gates of Eternity"
  ],
  "quest.city-trial-13.name": [
    "Испытание легенды",
    "Trial of Legend"
  ],
  "quest.city-boss-13.name": [
    "Владыка вечности",
    "Lord of Eternity"
  ],
  "quest.city-craft-13.name": [
    "Поручение: Ирион",
    "Errand: Irion"
  ],
  "skill.bolt.desc": [
    "Магический удар.",
    "Magic hit."
  ],
  "skill.drain.desc": [
    "Магический удар лечит героя.",
    "A magic hit heals you."
  ],
  "skill.curse.desc": [
    "Враг наносит меньше урона.",
    "The enemy deals less damage."
  ],
  "skill.ward.desc": [
    "Щит поглощает урон.",
    "A shield absorbs damage."
  ],
  "skill.stun.desc": [
    "Оглушает и сбивает тяжёлую атаку.",
    "Stuns and interrupts heavy attacks."
  ],
  "skill.arcane.desc": [
    "Магический удар.",
    "Magic hit."
  ],
  "skill.cleave.desc": [
    "Физический удар.",
    "Physical hit."
  ],
  "skill.bond.desc": [
    "Урон питомцев +40% на время связи.",
    "Bond boosts pet damage by 40%."
  ],
  "skill.calamity.desc": [
    "Магический удар. Часть сопротивления врага добавляется к урону.",
    "Magic hit. Part of the enemy’s resistance adds to its damage."
  ],
  "skill.renewal.desc": [
    "Восстанавливает здоровье и часть маны.",
    "Restores health and some mana."
  ],
  "skill.bastion.desc": [
    "Щит на 8 с. Новый, более сильный щит получает +6% прочности.",
    "8s shield. A new, stronger shield absorbs 6% more."
  ],
  "skill.frenzy.desc": [
    "Физический удар.",
    "Physical hit."
  ],
  "skill.huntcall.desc": [
    "Удар питомца, затем связь на 10 с. Боевой питомец также защищает от обычных ударов.",
    "Pet strike, then 10s of bond. An offensive pet also guards against basic attacks."
  ],
  "skill.spiritward.desc": [
    "Лечит героя и даёт щит на 6 с.",
    "Heals you and shields you for 6s."
  ],
  "skill.sig_pyro.desc": [
    "Магический удар и 3 тика горения. Не сбивает более сильное горение.",
    "Magic hit and 3 burn ticks. Keeps a stronger burn."
  ],
  "skill.sig_frostseer.desc": [
    "Магический удар, оглушение и сбивание тяжёлой атаки. Обычный враг затем замедлен.",
    "Magic hit, stun and heavy attack interrupt. Also slows regular enemies."
  ],
  "skill.sig_bloodsage.desc": [
    "Магический удар лечит героя. Дополнительное лечение зависит от фактического урона.",
    "Magic hit heals you. Extra healing is based on damage actually dealt."
  ],
  "skill.sig_assassin.desc": [
    "Физический удар. На 8% сильнее, если у цели меньше 35% здоровья.",
    "Physical hit. 8% more raw damage if the target has less than 35% health."
  ],
  "skill.sig_templar.desc": [
    "Щит на 8 с. Новый, более сильный щит получает +5% прочности.",
    "8s shield. A new, stronger shield absorbs 5% more."
  ],
  "skill.sig_ranger.desc": [
    "Физический удар и кровотечение. По уже кровоточащей цели удар на 5% сильнее.",
    "Physical hit and bleed. Deals 5% more raw damage to a bleeding target."
  ],
  "skill.sig_dragonmaster.desc": [
    "Удар питомца, затем связь на 4 с. Боевой питомец также даёт щит.",
    "Pet strike, then 4s of bond. An offensive pet also grants a shield."
  ],
  "skill.sig_wardenpet.desc": [
    "Лечит героя. Если здоровье восстановилось, питомец поглощает часть обычных ударов.",
    "Heals you. If health was restored, your pet absorbs part of incoming basic hits."
  ],
  "skill.sig_soulbinder.desc": [
    "Усиливает питомца и возвращает ману. Боевой питомец усиливает следующий прямой удар и лечит им.",
    "Buffs your pet and restores mana. An offensive pet’s next direct hit is stronger and heals you."
  ],
  "skill.astral.desc": [
    "Магический удар.",
    "Magic hit."
  ],
  "skill.onslaught.desc": [
    "Физический удар.",
    "Physical hit."
  ],
  "skill.pack.desc": [
    "Удар питомца.",
    "Pet strike."
  ],
  "skill.legend_chaos_1.desc": [
    "Магический удар. Враг наносит меньше урона.",
    "Magic hit. The enemy deals less damage."
  ],
  "skill.legend_chaos_2.desc": [
    "Магический удар и возврат маны.",
    "Magic hit and mana restored."
  ],
  "skill.legend_chaos_3.desc": [
    "Магический удар и горение.",
    "Magic hit and burn."
  ],
  "skill.legend_oracle_1.desc": [
    "Даёт щит и возвращает ману.",
    "Shields you and restores mana."
  ],
  "skill.legend_oracle_2.desc": [
    "Магический удар и возврат маны.",
    "Magic hit and mana restored."
  ],
  "skill.legend_oracle_3.desc": [
    "Лечит, даёт щит и возвращает ману.",
    "Heals, shields and restores mana."
  ],
  "skill.legend_pyro_1.desc": [
    "Магический удар. Поджигает цель.",
    "Magic hit. Sets the target on fire."
  ],
  "skill.legend_pyro_2.desc": [
    "Магический удар. Снимает горение и сразу наносит 90% его оставшегося урона до защиты.",
    "Magic hit. Consumes the burn for 90% of its remaining damage before mitigation."
  ],
  "skill.legend_pyro_3.desc": [
    "Магический удар и горение.",
    "Magic hit and burn."
  ],
  "skill.legend_frostseer_1.desc": [
    "Магический удар и замедление атак врага.",
    "Magic hit and slower enemy attacks."
  ],
  "skill.legend_frostseer_2.desc": [
    "Магический удар, оглушение и замедление. Сбивает тяжёлую атаку.",
    "Magic hit, stun and slow. Interrupts heavy attacks."
  ],
  "skill.legend_frostseer_3.desc": [
    "Магический удар. Наносит дополнительный урон уже замедленной цели, затем замедляет врага.",
    "Magic hit. Deals extra damage to an already slowed target, then slows it."
  ],
  "skill.legend_bloodsage_1.desc": [
    "Магический удар. Лечит на долю нанесённого урона.",
    "Magic hit. Heals for part of the damage dealt."
  ],
  "skill.legend_bloodsage_2.desc": [
    "Тратит здоровье, не убивая героя. Магический удар поджигает цель.",
    "Spends health without killing you. The magic hit burns the target."
  ],
  "skill.legend_bloodsage_3.desc": [
    "Магический удар. Лечит на долю урона и дополнительно восстанавливает здоровье.",
    "Magic hit. Heals for part of the damage, then restores extra health."
  ],
  "skill.legend_guardian_1.desc": [
    "Физический удар и щит.",
    "Physical hit and shield."
  ],
  "skill.legend_guardian_2.desc": [
    "Даёт щит и снижает урон врага.",
    "Shields you and lowers enemy damage."
  ],
  "skill.legend_guardian_3.desc": [
    "Даёт щит, наносит физический урон и лечит героя.",
    "Shields you, deals physical damage and heals you."
  ],
  "skill.legend_ravager_1.desc": [
    "Физический удар и ускорение следующей автоатаки.",
    "Physical hit and a faster next basic attack."
  ],
  "skill.legend_ravager_2.desc": [
    "Тратит здоровье, не убивая героя. Часть урона от удара возвращает здоровье.",
    "Spends health without killing you. Heals for part of the hit’s damage."
  ],
  "skill.legend_ravager_3.desc": [
    "Физический удар. При здоровье цели не выше 40% наносит второй удар.",
    "Physical hit. Hits again if the target has 40% health or less."
  ],
  "skill.legend_assassin_1.desc": [
    "Физический удар и ускорение следующей автоатаки.",
    "Physical hit and a faster next basic attack."
  ],
  "skill.legend_assassin_2.desc": [
    "Физический удар и кровотечение.",
    "Physical hit and bleed."
  ],
  "skill.legend_assassin_3.desc": [
    "Физический удар. При здоровье цели не выше 40% наносит второй удар.",
    "Physical hit. Hits again if the target has 40% health or less."
  ],
  "skill.legend_templar_1.desc": [
    "Даёт щит и лечит героя.",
    "Shields and heals you."
  ],
  "skill.legend_templar_2.desc": [
    "Физический удар. Второй удар, если у героя есть щит.",
    "Physical hit. Hits again if you have a shield."
  ],
  "skill.legend_templar_3.desc": [
    "Физический удар, щит и снижение урона врага.",
    "Physical hit, shield and lower enemy damage."
  ],
  "skill.legend_ranger_1.desc": [
    "Физический удар.",
    "Physical hit."
  ],
  "skill.legend_ranger_2.desc": [
    "Физический удар, кровотечение и замедление атак врага.",
    "Physical hit, bleed and slower enemy attacks."
  ],
  "skill.legend_ranger_3.desc": [
    "Физический удар и кровотечение.",
    "Physical hit and bleed."
  ],
  "skill.legend_beast_1.desc": [
    "Повышает урон питомцев. Приближает автоатаку основного питомца.",
    "Boosts pet damage and advances the primary pet’s next basic attack."
  ],
  "skill.legend_beast_2.desc": [
    "Приказывает питомцу нанести удар, затем приближает его автоатаку.",
    "Orders a pet strike, then advances its next basic attack."
  ],
  "skill.legend_beast_3.desc": [
    "Приказывает питомцу атаковать, усиливает питомцев и приближает его автоатаку.",
    "Orders a pet strike, boosts pets and advances its next basic attack."
  ],
  "skill.legend_spirit_1.desc": [
    "Лечит героя и возвращает ману.",
    "Heals you and restores mana."
  ],
  "skill.legend_spirit_2.desc": [
    "Даёт щит и снижает урон врага.",
    "Shields you and lowers enemy damage."
  ],
  "skill.legend_spirit_3.desc": [
    "Лечит героя, даёт щит и приближает автоатаку основного питомца.",
    "Heals and shields the hero; advances the primary pet’s next basic attack."
  ],
  "skill.legend_dragonmaster_1.desc": [
    "Питомец наносит удар и поджигает цель.",
    "Pet strikes and burns the target."
  ],
  "skill.legend_dragonmaster_2.desc": [
    "Питомец наносит удар и поджигает цель.",
    "Pet strikes and burns the target."
  ],
  "skill.legend_dragonmaster_3.desc": [
    "Удар питомца, усиление питомцев и щит героя.",
    "Pet strike, a pet buff and a shield for you."
  ],
  "skill.legend_wardenpet_1.desc": [
    "Удар питомца. Защита стаи поглощает часть обычных ударов по герою.",
    "Pet strike. Pack guard absorbs part of basic hits against you."
  ],
  "skill.legend_wardenpet_2.desc": [
    "Щит и защита стаи от обычных ударов.",
    "Shield and pack guard against basic attacks."
  ],
  "skill.legend_wardenpet_3.desc": [
    "Лечит героя, даёт защиту от обычных ударов и приказывает питомцу атаковать.",
    "Heals you, guards against basic attacks and orders your pet to strike."
  ],
  "skill.legend_soulbinder_1.desc": [
    "Усиливает питомцев, возвращает ману и приближает автоатаку основного питомца.",
    "Buffs your pets, restores mana and speeds up your primary pet’s next basic attack."
  ],
  "skill.legend_soulbinder_2.desc": [
    "Щит, защита от обычных ударов и лечение.",
    "Shield, guard against basic attacks and healing."
  ],
  "skill.legend_soulbinder_3.desc": [
    "Магический удар, затем удары призванных питомцев. Второй бьёт на 60% своей силы для этого навыка.",
    "Magic hit, then your pets strike. Your second pet uses 60% of its power for this skill."
  ],
  "racial.shadow.bolt.desc": [
    "Магический удар.",
    "Magic hit."
  ],
  "racial.shadow.drain.desc": [
    "Магический удар лечит на 65% от нанесённого цели урона.",
    "A magic hit heals you for 65% of damage dealt."
  ],
  "racial.shadow.curse.desc": [
    "Враг наносит на 28% меньше урона. Следующий прямой удар героя на 5% сильнее до защиты.",
    "Enemy deals 28% less damage. Your next direct hit gains 5% raw damage."
  ],
  "racial.shadow.ward.desc": [
    "Щит на 6 с, если он сильнее текущего.",
    "6s shield if stronger than your current shield."
  ],
  "racial.shadow.stun.desc": [
    "Оглушает и сбивает тяжёлую атаку.",
    "Stuns and interrupts heavy attacks."
  ],
  "racial.dawn.bolt.desc": [
    "Магический удар. В течение 3 с следующая обычная атака врага слабее на 8%.",
    "Magic hit. The enemy’s next basic hit within 3s is 8% weaker."
  ],
  "racial.dawn.drain.desc": [
    "Магический удар и лечение героя.",
    "Magic hit and healing for you."
  ],
  "racial.dawn.curse.desc": [
    "Враг наносит на 26% меньше урона.",
    "Enemy deals 26% less damage."
  ],
  "racial.dawn.ward.desc": [
    "Щит на 6 с, если он сильнее текущего.",
    "6s shield if stronger than your current shield."
  ],
  "racial.dawn.stun.desc": [
    "Сбивает тяжёлую атаку, оглушает врага. Его следующий обычный удар слабее на 10%.",
    "Interrupts heavy attacks and stuns the enemy. Its next basic hit is 10% weaker."
  ],
  "racial.wild.bolt.desc": [
    "Физический удар.",
    "Physical hit."
  ],
  "racial.wild.drain.desc": [
    "Физический удар. Лечит героя сразу и ещё 3 раза, раз в секунду.",
    "Physical hit. Heals you now and three more times, once per second."
  ],
  "racial.wild.curse.desc": [
    "Яд наносит урон раз в секунду. Пока цель отравлена, её урон на 28% ниже без другого ослабления.",
    "Poison hits once per second; a poisoned enemy without another weaken effect deals 28% less damage."
  ],
  "racial.wild.ward.desc": [
    "Щит на 6 с и ускорение обычных атак на 5 с.",
    "6s shield and 5s of faster basic attacks."
  ],
  "racial.wild.stun.desc": [
    "Оглушает и сбивает тяжёлую атаку. После оглушения замедляет обычного врага на 3 с.",
    "Stuns and interrupts heavy attacks. Regular enemies stay slowed for 3s after the stun."
  ],
  "path.mage.desc": [
    "Магическая атака и мана",
    "Magic attack and mana"
  ],
  "path.warrior.desc": [
    "Физическая атака и защита",
    "Physical attack and defense"
  ],
  "path.summoner.desc": [
    "Усиление питомца",
    "Pet empowerment"
  ],
  "spec.chaos.desc": [
    "Магическая атака +10%",
    "Magic attack +10%"
  ],
  "spec.oracle.desc": [
    "Мана +20%, сопротивление +4",
    "Mana +20%, resistance +4"
  ],
  "spec.guardian.desc": [
    "HP +15%, защита +4",
    "HP +15%, defense +4"
  ],
  "spec.ravager.desc": [
    "Повышает шанс крита (например, 10% → 18%, максимум базового шанса 35%), быстрее атаки",
    "Increased critical chance (e.g. 10% → 18%, base chance capped at 35%) and faster attacks"
  ],
  "spec.beast.desc": [
    "Урон питомца +25%",
    "Pet damage +25%"
  ],
  "spec.spirit.desc": [
    "HP +10%, лечение питомца усилено",
    "HP +10%, enhanced pet healing"
  ],
  "spec.pyro.desc": [
    "Особый навык: Метеор",
    "Signature skill: Meteor"
  ],
  "spec.frostseer.desc": [
    "Особый навык: Ледяная печать",
    "Signature skill: Ice Seal"
  ],
  "spec.bloodsage.desc": [
    "Особый навык: Кровавый вихрь",
    "Signature skill: Blood Vortex"
  ],
  "spec.assassin.desc": [
    "Особый навык: Точный разрез",
    "Signature skill: Precision Cut"
  ],
  "spec.templar.desc": [
    "Особый навык: Световая крепость",
    "Signature skill: Fortress of Light"
  ],
  "spec.ranger.desc": [
    "Особый навык: Залп",
    "Signature skill: Volley"
  ],
  "spec.dragonmaster.desc": [
    "Особый навык: Зов древних",
    "Signature skill: Call of the Ancients"
  ],
  "spec.wardenpet.desc": [
    "Особый навык: Общее дыхание",
    "Signature skill: Shared Breath"
  ],
  "spec.soulbinder.desc": [
    "Особый навык: Печать единства",
    "Signature skill: Seal of Unity"
  ],
  "identity.chaos.name": [
    "Нестабильность",
    "Instability"
  ],
  "identity.chaos.desc": [
    "После 3 магических попаданий героя: +12% урона следующему магическому удару. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 3 hero magic hits: +12% damage to your next magic hit. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.oracle.name": [
    "Предвидение",
    "Foresight"
  ],
  "identity.oracle.desc": [
    "Каждые 3 навыка возвращают 3% макс. маны. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "Every 3 skill uses restore 3% max mana. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.pyro.name": [
    "Жар",
    "Heat"
  ],
  "identity.pyro.desc": [
    "3 тика горения после 4 магических попаданий героя. Более сильное горение остаётся. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "3 burn ticks after 4 hero magic hits. A stronger burn stays active. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.frostseer.name": [
    "Иней",
    "Frost"
  ],
  "identity.frostseer.desc": [
    "После 3 магических попаданий героя: замедление на 3 с (босс: 1 с). После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 3 hero magic hits: slow for 3s (boss: 1s). After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.bloodsage.name": [
    "Кровавый долг",
    "Blood Debt"
  ],
  "identity.bloodsage.desc": [
    "После 4 попаданий героя при HP <75%: восстановить 3% макс. HP. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 4 hero hits while below 75% HP: heal for 3% max HP. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.guardian.name": [
    "Контратака",
    "Counterattack"
  ],
  "identity.guardian.desc": [
    "После 3 обычных ударов, поглощённых защитой: +15% урона следующему физ. удару. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After absorbing 3 basic hits: +15% damage to your next physical hit. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.ravager.name": [
    "Ярость",
    "Rage"
  ],
  "identity.ravager.desc": [
    "3 обычных удара врага, снявших HP героя, заряжают Ярость: +12% урона следующего физического удара. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "3 enemy basic hits that remove hero HP charge Rage: +12% damage to your next physical hit. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.assassin.name": [
    "Метка смерти",
    "Death Mark"
  ],
  "identity.assassin.desc": [
    "2 физических крита дают метку: +18% урона следующему физ. удару по цели с HP ≤40%. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "2 physical crits mark the target: +18% damage to the next physical hit at ≤40% target HP. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.templar.name": [
    "Свет воздаяния",
    "Retributive Light"
  ],
  "identity.templar.desc": [
    "После 3 обычных ударов, поглощённых защитой: щит на 5% макс. HP (4 с, если сильнее). После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After absorbing 3 basic hits: shield for 5% max HP (4s, if stronger). After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.ranger.name": [
    "След добычи",
    "Trail of Prey"
  ],
  "identity.ranger.desc": [
    "После 4 физических попаданий героя: кровотечение на 5 с. Текущее не сокращается. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 4 hero physical hits: bleed for 5s without shortening an existing bleed. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.beast.name": [
    "Инстинкт стаи",
    "Pack Instinct"
  ],
  "identity.beast.desc": [
    "После 4 попаданий питомцев: автоатака основного питомца не позже чем через 0,25 с. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 4 pet hits: the primary pet’s next basic attack is due within 0.25s. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.spirit.name": [
    "Свет духа",
    "Spirit Light"
  ],
  "identity.spirit.desc": [
    "После 3 попаданий питомцев: лечение на 2% и щит на 3% макс. HP (4 с, если сильнее). После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 3 pet hits: heal for 2% and shield for 3% max HP (4s, if stronger). After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.dragonmaster.name": [
    "Драконье пламя",
    "Dragon Flame"
  ],
  "identity.dragonmaster.desc": [
    "После 3 попаданий питомцев под связью: +15% урона следующему удару питомца. После расхода зарядов — пауза 6 с (таланты сокращают).",
    "After 3 pet hits under Bond: +15% damage to the next pet hit. After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.wardenpet.name": [
    "Сплочённость",
    "Unity"
  ],
  "identity.wardenpet.desc": [
    "С питомцем после 3 обычных ударов врага с уроном или поглощением: защита стаи на 5% макс. HP (4 с). После расхода зарядов — пауза 6 с (таланты сокращают).",
    "With a pet, after 3 damaging or absorbed enemy basic hits: pack guard for 5% max HP (4s). After spending charges: 6s before charging again (talents shorten this)."
  ],
  "identity.soulbinder.name": [
    "Резонанс душ",
    "Soul Resonance"
  ],
  "identity.soulbinder.desc": [
    "4 смены между попаданиями героя и питомцев возвращают 2% макс. маны (4% с двумя питомцами). После расхода зарядов — пауза 6 с (таланты сокращают).",
    "4 switches between hero and pet hits restore 2% max mana (4% with two pets). After spending charges: 6s before charging again (talents shorten this)."
  ],
  "skill.effect.magicDamage": [
    "Магический урон до защиты и крита",
    "Raw magic damage"
  ],
  "skill.effect.physicalDamage": [
    "Физический урон до защиты и крита",
    "Raw physical damage"
  ],
  "skill.effect.actualLeech": [
    "Лечение: от нанесённого урона",
    "Healing: damage dealt"
  ],
  "skill.effect.baseHealCap": [
    "Макс. базовое лечение",
    "Base healing cap"
  ],
  "skill.effect.selfHeal": [
    "Усиление собственного лечения",
    "Self-healing boost"
  ],
  "skill.effect.enemyWeak": [
    "Снижение урона врага",
    "Enemy damage reduced"
  ],
  "skill.effect.duration": [
    "Длительность",
    "Duration"
  ],
  "skill.effect.nextDirect": [
    "Урон следующего прямого удара героя",
    "Hero’s next direct hit damage"
  ],
  "skill.effect.shieldUpTo": [
    "Щит до",
    "Shield up to"
  ],
  "skill.effect.strongerShieldDuration": [
    "Новый щит: длительность",
    "New shield duration"
  ],
  "skill.effect.regularStun": [
    "Оглушение обычной цели",
    "Stun (regular target)"
  ],
  "skill.effect.bossStun": [
    "Оглушение босса",
    "Boss stun"
  ],
  "skill.effect.heavyInterrupt": [
    "Прерывает тяжёлую атаку",
    "Interrupts heavy attack"
  ],
  "skill.effect.resistPassive": [
    "Доп. урон от сопротивления врага (пассив)",
    "Extra damage from enemy resistance (passive)"
  ],
  "skill.effect.petAttackBoost": [
    "Бонус урона питомца",
    "Pet damage bonus"
  ],
  "skill.effect.resistDamage": [
    "Доп. урон: от сопротивления врага",
    "Extra damage: % of enemy resistance"
  ],
  "skill.effect.healUpTo": [
    "Лечение до",
    "Healing up to"
  ],
  "skill.effect.shieldDuration": [
    "Длительность щита",
    "Shield duration"
  ],
  "skill.effect.stun": [
    "Оглушение",
    "Stun"
  ],
  "skill.effect.calculatedLeech": [
    "Лечение от урона до ограничения здоровьем цели",
    "Heal from damage before target health cap"
  ],
  "skill.effect.bleed": [
    "Кровотечение",
    "Bleeding"
  ],
  "skill.effect.bleedTick": [
    "Урон кровотечения за тик",
    "Bleed damage per tick"
  ],
  "skill.effect.fullCharge": [
    "Усиление при максимуме зарядов",
    "Bonus at full class charges"
  ],
  "skill.effect.manaRestore": [
    "Восстанавливает MP",
    "Restores MP"
  ],
  "skill.effect.burnTick": [
    "Горение за 1 с",
    "Burn damage per second"
  ],
  "skill.effect.igniteMax": [
    "Остаток горения в прямой урон",
    "Remaining burn converted to direct damage"
  ],
  "skill.effect.regularSlow": [
    "Замедление обычных атак врага",
    "Enemy basic attacks slowed"
  ],
  "skill.effect.slowedDamage": [
    "Урон по уже замедленной цели",
    "Extra damage if already slowed"
  ],
  "skill.effect.lastHitHeal": [
    "Лечение от урона последнего удара",
    "Healing from last hit’s damage"
  ],
  "skill.effect.healCap": [
    "Предел лечения",
    "Healing cap"
  ],
  "skill.effect.hpCost": [
    "Расход HP",
    "HP cost"
  ],
  "skill.effect.nextHeroAttack": [
    "Автоатака героя не позже чем через",
    "Next hero basic attack within"
  ],
  "skill.effect.execute": [
    "Доп. удар при HP цели ≤40%",
    "Extra hit at target HP ≤40%"
  ],
  "skill.effect.shieldDamage": [
    "Доп. удар при щите героя",
    "Extra hit while hero is shielded"
  ],
  "skill.effect.petDamage": [
    "Бонус урона питомца",
    "Pet damage bonus"
  ],
  "skill.effect.bondDuration": [
    "Длительность связи",
    "Bond duration"
  ],
  "skill.effect.nextPetAttack": [
    "Следующая автоатака питомца не позже чем через",
    "Next pet basic attack within"
  ],
  "skill.effect.packGuard": [
    "Запас защиты стаи",
    "Pack guard pool"
  ],
  "skill.effect.guardDuration": [
    "Защита стаи: длительность",
    "Pack guard duration"
  ],
  "skill.effect.manaRefundCap": [
    "Возврат MP (не выше 50% расхода)",
    "MP refund (up to 50% of cost)"
  ],
  "skill.effect.newStrongShield": [
    "Новый усиленный щит",
    "New enhanced shield"
  ],
  "skill.effect.preMitigationBonus": [
    "Бонус урона до защиты цели",
    "Pre-mitigation damage bonus"
  ],
  "skill.effect.bondedPetDamage": [
    "Доп. урон питомца под усилением",
    "Extra pet damage while buffed"
  ],
  "skill.effect.ordinaryGuardReserve": [
    "Запас щита от обычных ударов",
    "Guard pool vs basic hits"
  ],
  "skill.effect.oneHitAbsorb": [
    "Поглощает урон обычного удара до",
    "Basic-hit damage absorbed up to"
  ],
  "skill.effect.guard": [
    "Защита",
    "Guard"
  ],
  "skill.effect.actualHealBonus": [
    "Доп. лечение: от восстановленных HP",
    "Extra healing: from HP restored"
  ],
  "skill.effect.tickCount": [
    "Число тиков",
    "Number of ticks"
  ],
  "skill.effect.extraSlowDuration": [
    "Длительность дополнительного замедления",
    "Additional slow duration"
  ],
  "skill.effect.actualDamageExtraHeal": [
    "Доп. лечение: от нанесённого урона",
    "Extra healing: damage dealt"
  ],
  "skill.effect.extraHealCap": [
    "Предел дополнительного лечения",
    "Bonus healing cap"
  ],
  "skill.effect.lowHpDamage": [
    "Бонус урона при HP врага <35%",
    "Damage bonus at enemy HP <35%"
  ],
  "skill.effect.bleedingDamage": [
    "Бонус урона по кровоточащему врагу",
    "Damage bonus vs bleeding enemy"
  ],
  "skill.effect.petEmpowerDuration": [
    "Усиление питомца после его удара",
    "Pet buff after pet hit"
  ],
  "skill.effect.specialPetDamage": [
    "Бонус к урону особой атаки питомца до защиты цели",
    "Pre-mitigation pet special attack damage bonus"
  ],
  "skill.effect.replaceShield": [
    "Новый щит, если сильнее текущего",
    "New shield if stronger than current"
  ],
  "skill.effect.shield": [
    "Щит",
    "Shield"
  ],
  "skill.effect.healGuard": [
    "Запас защиты, если вылечился",
    "Guard pool after effective healing"
  ],
  "skill.effect.basicAbsorb": [
    "Обычный удар: поглощение до",
    "Basic hit absorbed up to"
  ],
  "skill.effect.nextPetDirect": [
    "Бонус урона следующего удара питомца",
    "Next pet hit damage bonus"
  ],
  "skill.effect.thisHitHeal": [
    "Лечение героя: от урона этого удара",
    "Hero healing: damage dealt by that hit"
  ],
  "skill.effect.echoWindow": [
    "Время на усиленный удар",
    "Time to land the boosted hit"
  ],
  "skill.effect.nextEnemyBasic": [
    "Обычная атака врага: снижение",
    "Enemy’s next basic hit reduced"
  ],
  "skill.effect.lightMark": [
    "Метка света: срок действия",
    "Light mark duration"
  ],
  "skill.effect.healTick": [
    "Доп. лечение за 1 с",
    "Extra healing per second"
  ],
  "skill.effect.secondTicks": [
    "Срабатываний (1 раз в секунду)",
    "Ticks (once per second)"
  ],
  "skill.effect.poisonTick": [
    "Яд за 1 с",
    "Poison damage per second"
  ],
  "skill.effect.poisonWeak": [
    "Урон отравленного врага ниже (если нет ослабления)",
    "Poisoned enemy deals less damage unless weakened"
  ],
  "skill.effect.attackSpeedBonus": [
    "Бонус скорости атаки",
    "Attack speed bonus"
  ],
  "skill.effect.haste": [
    "Ускорение",
    "Haste"
  ],
  "skill.effect.postStun": [
    "Замедление после оглушения",
    "Slow after stun"
  ],
  "skill.effect.requiresPet": [
    "Требуется призванный питомец",
    "Requires a summoned pet"
  ],
  "skill.effect.dealtDamageHeal": [
    "Лечение от нанесённого урона",
    "Healing from damage dealt"
  ],
  "skill.effect.finisherBonus": [
    "Бонус удара при HP цели ≤40%",
    "Hit bonus at target HP ≤40%"
  ],
  "skill.ui.slowDuration": [
    "Замедление: обычный враг / босс",
    "Slow: regular enemy / boss"
  ],
  "skill.ui.stunDuration": [
    "Оглушение: обычный враг / босс",
    "Stun: regular enemy / boss"
  ],
  "skill.ui.noChange": [
    "Не меняется",
    "Unchanged"
  ],
  "skill.ui.linkTrigger": [
    "Примени навык другой группы, затем этот (с картой) за 6 с.",
    "Use a skill from a different group, then this carded skill within 6s."
  ],
  "skill.ui.linkCooldown": [
    "Откат всех связок: 10 с.",
    "Shared link cooldown: 10s."
  ],
  "skill.ui.cardSame": [
    "Прочие эффекты не меняются.",
    "Other effects are unchanged."
  ],
  "skill.ui.rank": [
    "Ранг {rank}/{max}",
    "Rank {rank}/{max}"
  ],
  "skill.ui.cd": [
    "{n} с откат",
    "{n}s cooldown"
  ],
  "skill.ui.cast": [
    "~{n} с подготовка",
    "~{n}s cast"
  ],
  "skill.ui.instant": [
    "Мгновенно",
    "Instant"
  ],
  "skill.ui.req": [
    "С ур. {lv}",
    "From Lv. {lv}"
  ],
  "skill.ui.jobReq": [
    " · JLv {lv}",
    " · JLv {lv}"
  ],
  "skill.ui.petReq": [
    " · призванный питомец",
    " · summoned pet"
  ],
  "skill.ui.calc": [
    "Без временных усилений. Лечение — не выше недостающих HP.",
    "No temporary boosts. Healing is capped by missing HP."
  ],
  "skill.ui.preview": [
    "Первый ранг (предпросмотр)",
    "First rank (preview)"
  ],
  "skill.ui.effect": [
    "Эффект текущего ранга",
    "Current rank effects"
  ],
  "skill.ui.parameter": [
    "Параметр",
    "Effect"
  ],
  "skill.ui.current": [
    "Сейчас",
    "Current"
  ],
  "skill.ui.next": [
    "След.",
    "Next"
  ],
  "skill.ui.max": [
    "Максимальный ранг",
    "Maximum rank"
  ],
  "skill.ui.nextLv": [
    "Следующий ранг на ур. {lv}",
    "Next rank at Lv. {lv}"
  ],
  "skill.ui.upgrade": [
    "Улучшить до {rank}",
    "Upgrade to {rank}"
  ],
  "skill.ui.learn": [
    "Изучить",
    "Learn"
  ],
  "skill.ui.cards": [
    "Карты навыка",
    "Skill cards"
  ],
  "skill.ui.equipped": [
    "· надета +{rank}",
    "· equipped +{rank}"
  ],
  "skill.ui.notEquipped": [
    "· не надета",
    "· not equipped"
  ],
  "skill.ui.cardBonus": [
    "За +1 карты: расход −1 MP, сила как от ¼ ранга. Приёмы изучаются за JP.",
    "Each card +1: −1 MP cost, power equal to ¼ skill rank. Techniques require JP."
  ],
  "skill.ui.compare": [
    "Эффект карты +{rank}",
    "Card +{rank} effects"
  ],
  "skill.ui.without": [
    "Без",
    "Without"
  ],
  "skill.ui.with": [
    "С картой",
    "With card"
  ],
  "skill.ui.mpCost": [
    "Расход MP",
    "MP cost"
  ],
  "skill.ui.remove": [
    "Снять карту",
    "Remove card"
  ],
  "skill.ui.equip": [
    "Надеть +{rank}",
    "Equip +{rank}"
  ],
  "skill.ui.combine": [
    "Объединить · {chance}%",
    "Combine · {chance}%"
  ],
  "skill.ui.combineRule": [
    "Нужны 2 свободные карты и 1 куб навыков. При неудаче всё расходуется.",
    "Uses 2 spare cards and 1 skill cube. On failure, both cards and the cube are lost."
  ],
  "skill.ui.seconds": [
    " с",
    "s"
  ],
  "skill.ui.active": [
    "Активные навыки",
    "Active skills"
  ],
  "skill.ui.learned": [
    "Изучено",
    "Learned"
  ],
  "skill.ui.available": [
    "Доступно",
    "Available"
  ],
  "skill.ui.learnedGroup": [
    "Изученные",
    "Learned"
  ],
  "skill.ui.readyGroup": [
    "Можно изучить",
    "Ready to learn"
  ],
  "skill.ui.lockedGroup": [
    "Закрытые навыки",
    "Locked skills"
  ],
  "skill.ui.lockedRequirements": [
    "Требования",
    "Requirements"
  ],
  "skill.ui.skills": [
    "Навыки",
    "Skills"
  ],
  "skill.ui.job": [
    "Профессия",
    "Profession"
  ],
  "skill.ui.passive": [
    "Пассивные",
    "Passive"
  ],
  "skill.ui.cardTab": [
    "Карты",
    "Cards"
  ],
  "skill.ui.details": [
    "Детали",
    "Details"
  ],
  "skill.ui.free": [
    "Свободных: {n}",
    "Spare: {n}"
  ],
  "skill.ui.foreign": [
    " · Чужая",
    " · Other class"
  ],
  "skill.ui.cardRank": [
    " · карта +{rank}",
    " · card +{rank}"
  ],
  "skill.ui.level": [
    " · ур. {lv}",
    " · Lv. {lv}"
  ],
  "skill.ui.off": [
    "выкл.",
    "off"
  ],
  "skill.ui.auto": [
    "Автонавыки · {n}",
    "Auto skills · {n}"
  ],
  "quest.q1.desc": [
    "Победи 3 пещерных крыс.",
    "Defeat 3 cave rats."
  ],
  "quest.q2.desc": [
    "Победи 3 серых волков.",
    "Defeat 3 gray wolves."
  ],
  "quest.q3.desc": [
    "Одолей Лесного стража.",
    "Defeat Forest Guardian."
  ],
  "quest.q4.desc": [
    "Пройди подземелье старых корней.",
    "Clear Dungeon of Old Roots."
  ],
  "quest.q5.desc": [
    "Победи 4 скелетов-разведчиков.",
    "Defeat 4 skeleton scouts."
  ],
  "quest.q6.desc": [
    "Пройди Глубокий склеп.",
    "Clear Deep Crypt."
  ],
  "quest.q7.desc": [
    "Пройди Скрытый склеп.",
    "Clear Hidden Crypt."
  ],
  "quest.q8.desc": [
    "Одолей Дракона пепла.",
    "Defeat Ash Dragon."
  ],
  "quest.q9.desc": [
    "Пройди Храм пепла.",
    "Clear Ash Temple."
  ],
  "quest.q10.desc": [
    "Пройди Скрытое святилище.",
    "Clear Hidden Sanctuary."
  ],
  "quest.mistHunt.desc": [
    "Победи 5: Туманный хищник",
    "Defeat 5: Mist Stalker."
  ],
  "quest.mistClear.desc": [
    "Пройди Затонувшая крепость",
    "Clear Sunken Fortress."
  ],
  "quest.ironHunt.desc": [
    "Победи 5: Железный зверь",
    "Defeat 5: Iron Beast."
  ],
  "quest.ironClear.desc": [
    "Пройди Рунная шахта",
    "Clear Rune Mine."
  ],
  "quest.frostHunt.desc": [
    "Победи 5: Морозный волк",
    "Defeat 5: Frost Wolf."
  ],
  "quest.frostClear.desc": [
    "Пройди Ледяная обитель",
    "Clear Ice Sanctuary."
  ],
  "quest.starHunt.desc": [
    "Победи 5: Пожиратель света",
    "Defeat 5: Light Eater."
  ],
  "quest.starClear.desc": [
    "Пройди Чертог Архонта",
    "Clear Archon's Hall."
  ],
  "quest.sunlandHunt.desc": [
    "Победи 5: Грифон рассвета",
    "Defeat 5: Dawn Griffin."
  ],
  "quest.sunlandClear.desc": [
    "Пройди Золотой храм",
    "Clear Golden Temple."
  ],
  "quest.glassHunt.desc": [
    "Победи 5: Рунный титан",
    "Defeat 5: Rune Titan."
  ],
  "quest.glassClear.desc": [
    "Пройди Хрустальный лабиринт",
    "Clear Crystal Labyrinth."
  ],
  "quest.moonlandHunt.desc": [
    "Победи 5: Лунный зверь",
    "Defeat 5: Moon Beast."
  ],
  "quest.moonlandClear.desc": [
    "Пройди Затонувшая луна",
    "Clear Sunken Moon."
  ],
  "quest.celestialHunt.desc": [
    "Победи 5: Серафим",
    "Defeat 5: Seraph."
  ],
  "quest.celestialClear.desc": [
    "Пройди Врата небес",
    "Clear Heaven's Gate."
  ],
  "quest.abysslandHunt.desc": [
    "Победи 5: Цербер бездны",
    "Defeat 5: Abyss Cerberus."
  ],
  "quest.abysslandClear.desc": [
    "Пройди Чертог глубин",
    "Clear Hall of the Depths."
  ],
  "quest.voidlandHunt.desc": [
    "Победи 5: Древний вирм",
    "Defeat 5: Ancient Wyrm."
  ],
  "quest.voidlandClear.desc": [
    "Пройди Печать пустоты",
    "Clear Seal of the Void."
  ],
  "quest.eternalHunt.desc": [
    "Победи 5: Вечный рыцарь",
    "Defeat 5: Eternal Knight."
  ],
  "quest.eternalClear.desc": [
    "Пройди Престол вечности",
    "Clear Throne of Eternity."
  ],
  "quest.endgameVoid.desc": [
    "Пройди Скрытую печать пустоты.",
    "Clear Hidden Seal of the Void."
  ],
  "quest.endgameEternal.desc": [
    "Пройди Испытание вечности.",
    "Clear the Trial of Eternity."
  ],
  "quest.city-route-0.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-0.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-craft-0.desc": [
    "Вставь самоцвет в экипировку.",
    "Socket a soul stone into equipment."
  ],
  "quest.city-route-1.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-1.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-1.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-1.desc": [
    "Дважды успешно улучши экипировку.",
    "Successfully upgrade equipment twice."
  ],
  "quest.city-route-2.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-2.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-craft-2.desc": [
    "Получи ценную добычу в регионе.",
    "Obtain valuable loot in the region."
  ],
  "quest.city-route-3.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-3.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-3.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-3.desc": [
    "Приручи существо в регионе.",
    "Tame a creature in the region."
  ],
  "quest.city-route-4.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-4.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-4.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-4.desc": [
    "Вставь два самоцвета в экипировку.",
    "Socket two soul stones into equipment."
  ],
  "quest.city-route-5.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-5.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-5.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-5.desc": [
    "Повысь уровень питомца дважды.",
    "Level up a pet twice."
  ],
  "quest.city-route-6.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-6.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-6.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-6.desc": [
    "Получи ценную добычу дважды.",
    "Obtain valuable loot twice."
  ],
  "quest.city-route-7.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-7.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-7.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-7.desc": [
    "Трижды успешно улучши экипировку.",
    "Successfully upgrade equipment three times."
  ],
  "quest.city-route-8.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-8.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-8.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-8.desc": [
    "Вставь три самоцвета в экипировку.",
    "Socket three soul stones into equipment."
  ],
  "quest.city-route-9.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-9.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-9.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-9.desc": [
    "Доведи питомца до следующей стадии эволюции.",
    "Evolve a pet to its next stage."
  ],
  "quest.city-route-10.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-10.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-10.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-10.desc": [
    "Получи ценную добычу дважды.",
    "Obtain valuable loot twice."
  ],
  "quest.city-route-11.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-11.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-11.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-11.desc": [
    "Победи двух элитных противников региона.",
    "Defeat two elite enemies in the region."
  ],
  "quest.city-route-12.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-12.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-12.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-12.desc": [
    "Получи ценную добычу трижды.",
    "Obtain valuable loot three times."
  ],
  "quest.city-route-13.desc": [
    "Победи обычных противников в этой области.",
    "Defeat regular enemies in this region."
  ],
  "quest.city-trial-13.desc": [
    "Победи элитных противников в этой области.",
    "Defeat elite enemies in this region."
  ],
  "quest.city-boss-13.desc": [
    "Победи регионального босса.",
    "Defeat the regional boss."
  ],
  "quest.city-craft-13.desc": [
    "Пройди Испытание вечности.",
    "Clear the Trial of Eternity."
  ],
  "petSkill.wolf.name": [
    "Кровавый укус",
    "Blood Bite"
  ],
  "petSkill.wolf.auto": [
    "Наносит удар и вызывает кровотечение на 4 с.",
    "Strike and inflict bleeding for 4s."
  ],
  "petSkill.wolf.manual": [
    "Наносит удар и вызывает кровотечение на 4 с.",
    "Strike and inflict bleeding for 4s."
  ],
  "petSkill.skel.name": [
    "Костяной заслон",
    "Bone Guard"
  ],
  "petSkill.skel.auto": [
    "Создаёт щит на 5 с, когда здоровье героя ниже 70%.",
    "Create a shield for 5s when the hero is below 70% HP."
  ],
  "petSkill.skel.manual": [
    "Создаёт щит на 5 с.",
    "Create a shield for 5s."
  ],
  "petSkill.fairy.name": [
    "Лунное исцеление",
    "Moon Healing"
  ],
  "petSkill.fairy.auto": [
    "Восстанавливает здоровье героя, если оно ниже 70%.",
    "Heal the hero when below 70% HP."
  ],
  "petSkill.fairy.manual": [
    "Восстанавливает здоровье героя.",
    "Heal the hero."
  ],
  "petSkill.mistlynx.name": [
    "Засада",
    "Ambush"
  ],
  "petSkill.mistlynx.auto": [
    "Удар и кровотечение на 4 с. На 4 с повышает шанс попадания героя: например, 90% → 98%, не выше 100% и общего лимита точности.",
    "Strike and inflict bleeding for 4s. Increases hero hit chance for 4s (e.g. 90% → 98%), within the 100% and accuracy caps."
  ],
  "petSkill.mistlynx.manual": [
    "Удар и кровотечение на 4 с. На 4 с повышает шанс попадания героя: например, 90% → 98%, не выше 100% и общего лимита точности. Не сокращает действующее кровотечение.",
    "Strike and inflict bleeding for 4s. Increases hero hit chance for 4s (e.g. 90% → 98%), within the 100% and accuracy caps. Does not shorten existing bleeding."
  ],
  "petSkill.ironboar.name": [
    "Железный покров",
    "Iron Shroud"
  ],
  "petSkill.ironboar.auto": [
    "При здоровье ниже 70% создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов.",
    "Below 70% HP, creates a shield for 5s. A reserve equal to 10% of shield strength absorbs up to 35% of remaining damage from regular enemies."
  ],
  "petSkill.ironboar.manual": [
    "Создаёт щит на 5 с. Резерв в 10% прочности щита поглощает до 35% оставшегося урона обычных врагов. Не действует вместе с ослаблением врага.",
    "Creates a shield for 5s. A reserve equal to 10% of shield strength absorbs up to 35% of remaining damage from regular enemies. Does not work with enemy weaken."
  ],
  "petSkill.iceowl.name": [
    "Морозный покров",
    "Frost Shroud"
  ],
  "petSkill.iceowl.auto": [
    "При здоровье ниже 70% лечит героя и замедляет обычные атаки врага на 15% на 3 с.",
    "Below 70% HP, heals the hero and slows enemy basic attacks by 15% for 3s."
  ],
  "petSkill.iceowl.manual": [
    "Лечит героя и замедляет обычные атаки врага на 15% на 3 с. Не влияет на тяжёлые атаки босса и не складывается с ослаблением.",
    "Heals the hero and slows enemy basic attacks by 15% for 3s. Does not affect boss heavy attacks or stack with weaken."
  ],
  "petSkill.starbat.name": [
    "Звёздный импульс",
    "Star Pulse"
  ],
  "petSkill.starbat.auto": [
    "Удар и кровотечение на 4 с. На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы.",
    "Strike and inflict bleeding for 4s. For 4s: boosts mage cast speed (e.g. +10% → +18%) or other classes' hit chance (e.g. 90% → 94%). Shared caps apply."
  ],
  "petSkill.starbat.manual": [
    "Удар и кровотечение на 4 с. На 4 с: магам увеличивает бонус скорости колдовства (например, +10% → +18%), остальным — шанс попадания (например, 90% → 94%). Действуют общие пределы.",
    "Strike and inflict bleeding for 4s. For 4s: boosts mage cast speed (e.g. +10% → +18%) or other classes' hit chance (e.g. 90% → 94%). Shared caps apply."
  ],
  "petSkill.griffin.name": [
    "Пикирование",
    "Dive"
  ],
  "petSkill.griffin.auto": [
    "Наносит удар и вызывает кровотечение на 4 с.",
    "Strike and inflict bleeding for 4s."
  ],
  "petSkill.griffin.manual": [
    "Мощный мгновенный удар вместо собственного кровотечения. Не сбрасывает кровотечение героя.",
    "Powerful instant strike instead of its own bleeding. Does not reset hero bleeding."
  ],
  "petSkill.titan.name": [
    "Рунный барьер",
    "Rune Barrier"
  ],
  "petSkill.titan.auto": [
    "При здоровье ниже 70% создаёт щит на 5 с.",
    "Create a shield for 5s when the hero is below 70% HP."
  ],
  "petSkill.titan.manual": [
    "Создаёт щит на 5 с. Если босс готовит тяжёлую атаку, щит на 10% прочнее. Не прерывает атаку.",
    "Create a shield for 5s. If a boss is preparing a heavy attack, shield strength increases by 10%. Does not interrupt the attack."
  ],
  "petSkill.seraph.name": [
    "Благословение",
    "Blessing"
  ],
  "petSkill.seraph.auto": [
    "Восстанавливает здоровье героя, если оно ниже 70%.",
    "Heal the hero when below 70% HP."
  ],
  "petSkill.seraph.manual": [
    "Лечит героя. Если босс готовит тяжёлую атаку, остаток лечения сохраняется на 3,25 с и может восстановить здоровье после удара.",
    "Heal the hero. If a boss is preparing a heavy attack, unused healing is stored for 3.25s and may restore HP after the hit."
  ],
  "petSkill.cerberus.name": [
    "Тройной укус",
    "Triple Bite"
  ],
  "petSkill.cerberus.auto": [
    "Наносит удар и вызывает кровотечение на 4 с.",
    "Strike and inflict bleeding for 4s."
  ],
  "petSkill.cerberus.manual": [
    "Три попадания за 0,5 с (50/30/20% урона), один критический бросок на серию. Кровотечение на 2 с; не сокращает действующее.",
    "Three hits over 0.5s (50/30/20% damage), one crit roll for the series. Bleeding for 2s; does not shorten existing bleeding."
  ],
  "petSkill.wyrm.name": [
    "Дыхание древних",
    "Ancient Breath"
  ],
  "petSkill.wyrm.auto": [
    "Наносит удар и вызывает кровотечение на 4 с.",
    "Strike and inflict bleeding for 4s."
  ],
  "petSkill.wyrm.manual": [
    "Мощный одиночный удар вместо собственного кровотечения. Перезарядка 9 с.",
    "Powerful single strike instead of its own bleeding. 9s cooldown."
  ],
  "petSkill.barkheart.name": [
    "Живые корни",
    "Living Roots"
  ],
  "petSkill.barkheart.auto": [
    "Щит 13% HP на 5 с, лечение 4% HP. Авто при HP ниже 70%.",
    "Shield for 13% HP for 5s, heal 4% HP. Auto-casts below 70% HP."
  ],
  "petSkill.barkheart.manual": [
    "Щит 13% HP на 5 с, лечение 4% HP.",
    "Shield for 13% HP for 5s, heal 4% HP."
  ],
  "petSkill.geode.name": [
    "Осколочный щит",
    "Shard Shield"
  ],
  "petSkill.geode.auto": [
    "Щит 12% HP на 5 с и магический удар 65%. Авто при HP ниже 70%.",
    "Shield for 12% HP for 5s and a 65% magic strike. Auto-casts below 70% HP."
  ],
  "petSkill.geode.manual": [
    "Щит 12% HP на 5 с и магический удар 65%.",
    "Shield for 12% HP for 5s and a 65% magic strike."
  ],
  "petSkill.cinderwing.name": [
    "Пепельный шквал",
    "Ash Barrage"
  ],
  "petSkill.cinderwing.auto": [
    "Магический удар 115%, при HP цели выше 70% — 145%.",
    "115% magic strike, or 145% if target HP is above 70%."
  ],
  "petSkill.cinderwing.manual": [
    "Магический удар 115%, при HP цели выше 70% — 145%.",
    "115% magic strike, or 145% if target HP is above 70%."
  ],
  "petSkill.mirehex.name": [
    "Топкая мгла",
    "Bog Mist"
  ],
  "petSkill.mirehex.auto": [
    "Лечение 11% HP и слабость врага на 2 с. Авто при HP ниже 70%.",
    "Heal 11% HP and weaken the enemy for 2s. Auto-casts below 70% HP."
  ],
  "petSkill.mirehex.manual": [
    "Лечение 11% HP и слабость врага на 2 с.",
    "Heal 11% HP and weaken the enemy for 2s."
  ],
  "petSkill.glyph.name": [
    "Рунный ток",
    "Rune Current"
  ],
  "petSkill.glyph.auto": [
    "Магический удар 95% и восстановление 5% MP.",
    "95% magic strike and restore 5% MP."
  ],
  "petSkill.glyph.manual": [
    "Магический удар 95% и восстановление 5% MP.",
    "95% magic strike and restore 5% MP."
  ],
  "petSkill.rimefang.name": [
    "Ледяная хватка",
    "Frost Grip"
  ],
  "petSkill.rimefang.auto": [
    "Удар 90% и замедление обычных атак на 15% на 3 с без слабости.",
    "90% strike and slow basic attacks by 15% for 3s without weaken."
  ],
  "petSkill.rimefang.manual": [
    "Удар 90% и замедление обычных атак на 15% на 3 с без слабости.",
    "90% strike and slow basic attacks by 15% for 3s without weaken."
  ],
  "petSkill.starweaver.name": [
    "Созвездие",
    "Constellation"
  ],
  "petSkill.starweaver.auto": [
    "Лечение 10% HP, на 5 с магу +8 к скорости чтения, другим +4 к точности. Авто при HP ниже 70%.",
    "Heal 10% HP; for 5s, +8 cast speed for mages or +4 accuracy for others. Auto-casts below 70% HP."
  ],
  "petSkill.starweaver.manual": [
    "Лечение 10% HP, на 5 с магу +8 к скорости чтения, другим +4 к точности.",
    "Heal 10% HP; for 5s, +8 cast speed for mages or +4 accuracy for others."
  ],
  "petSkill.dawnblade.name": [
    "Солнечный бастион",
    "Solar Bastion"
  ],
  "petSkill.dawnblade.auto": [
    "Щит 14% HP на 5 с и +8 к точности на 4 с. Авто при HP ниже 70%.",
    "Shield for 14% HP for 5s and +8 accuracy for 4s. Auto-casts below 70% HP."
  ],
  "petSkill.dawnblade.manual": [
    "Щит 14% HP на 5 с и +8 к точности на 4 с.",
    "Shield for 14% HP for 5s and +8 accuracy for 4s."
  ],
  "petSkill.mirage.name": [
    "Песчаная завеса",
    "Sand Veil"
  ],
  "petSkill.mirage.auto": [
    "Магический удар 80% и слабость на 1,75 с.",
    "80% magic strike and weaken for 1.75s."
  ],
  "petSkill.mirage.manual": [
    "Магический удар 80% и слабость на 1,75 с.",
    "80% magic strike and weaken for 1.75s."
  ],
  "petSkill.nightclaw.name": [
    "Ночная охота",
    "Night Hunt"
  ],
  "petSkill.nightclaw.auto": [
    "Удар 90%, при HP цели ниже 35% — 155%.",
    "90% strike, or 155% below 35% target HP."
  ],
  "petSkill.nightclaw.manual": [
    "Удар 90%, при HP цели ниже 35% — 155%.",
    "90% strike, or 155% below 35% target HP."
  ],
  "petSkill.lunaria.name": [
    "Прилив",
    "Tide"
  ],
  "petSkill.lunaria.auto": [
    "Лечение 13% HP и восстановление 4% MP. Авто при HP ниже 70%.",
    "Heal 13% HP and restore 4% MP. Auto-casts below 70% HP."
  ],
  "petSkill.lunaria.manual": [
    "Лечение 13% HP и восстановление 4% MP.",
    "Heal 13% HP and restore 4% MP."
  ],
  "petSkill.skyward.name": [
    "Небесный свод",
    "Heavenly Vault"
  ],
  "petSkill.skyward.auto": [
    "Щит 10% HP на 6 с и замедление обычных атак на 15% на 4 с без слабости. Авто при HP ниже 70%.",
    "Shield for 10% HP for 6s and slow basic attacks by 15% for 4s without weaken. Auto-casts below 70% HP."
  ],
  "petSkill.skyward.manual": [
    "Щит 10% HP на 6 с и замедление обычных атак на 15% на 4 с без слабости.",
    "Shield for 10% HP for 6s and slow basic attacks by 15% for 4s without weaken."
  ],
  "petSkill.reaver.name": [
    "Жатва",
    "Harvest"
  ],
  "petSkill.reaver.auto": [
    "Магический удар 95% и лечение 5% HP, при HP ниже 35% — 8%.",
    "95% magic strike and heal 5% HP, or 8% when below 35% HP."
  ],
  "petSkill.reaver.manual": [
    "Магический удар 95% и лечение 5% HP, при HP ниже 35% — 8%.",
    "95% magic strike and heal 5% HP, or 8% when below 35% HP."
  ],
  "petSkill.foresight.name": [
    "Предвидение",
    "Foresight"
  ],
  "petSkill.foresight.auto": [
    "Лечение 9% HP и щит 7% HP на 4 с. Авто при HP ниже 70%.",
    "Heal 9% HP and shield for 7% HP for 4s. Auto-casts below 70% HP."
  ],
  "petSkill.foresight.manual": [
    "Лечение 9% HP и щит 7% HP на 4 с.",
    "Heal 9% HP and shield for 7% HP for 4s."
  ],
  "petSkill.oathkeeper.name": [
    "Несломленная клятва",
    "Unbroken Oath"
  ],
  "petSkill.oathkeeper.auto": [
    "Щит 12% HP на 5 с, при HP ниже 40% — 20%. Слабость на 1 с. Авто при HP ниже 70%.",
    "Shield for 12% HP for 5s, or 20% below 40% HP. Weaken for 1s. Auto-casts below 70% HP."
  ],
  "petSkill.oathkeeper.manual": [
    "Щит 12% HP на 5 с, при HP ниже 40% — 20%. Слабость на 1 с.",
    "Shield for 12% HP for 5s, or 20% below 40% HP. Weaken for 1s."
  ],
  "petSkill.dusk.name": [
    "Закат эпохи",
    "End of Ages"
  ],
  "petSkill.dusk.auto": [
    "Удар 100%, с 12-й секунды — 138% магией.",
    "100% strike, changing to 138% magic damage from second 12."
  ],
  "petSkill.dusk.manual": [
    "Удар 100%, с 12-й секунды — 138% магией.",
    "100% strike, changing to 138% magic damage from second 12."
  ],
  "petMeta.wolf.tier": [
    "Обычный",
    "Common"
  ],
  "petMeta.skel.tier": [
    "Необычный",
    "Uncommon"
  ],
  "petMeta.fairy.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.mistlynx.tier": [
    "Необычный",
    "Uncommon"
  ],
  "petMeta.ironboar.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.iceowl.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.starbat.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.griffin.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.titan.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.seraph.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.cerberus.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.wyrm.tier": [
    "Мифический",
    "Mythic"
  ],
  "petMeta.barkheart.tier": [
    "Необычный",
    "Uncommon"
  ],
  "petMeta.barkheart.role": [
    "Защитник",
    "Defender"
  ],
  "petMeta.barkheart.instinct": [
    "Кора · +9% урона под щитом",
    "Bark · +9% damage while shielded"
  ],
  "petMeta.geode.tier": [
    "Необычный",
    "Uncommon"
  ],
  "petMeta.geode.role": [
    "Страж-маг",
    "Guardian Mage"
  ],
  "petMeta.geode.instinct": [
    "Грань · +7% урона при HP ниже 70%",
    "Facet · +7% damage below 70% HP"
  ],
  "petMeta.cinderwing.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.cinderwing.role": [
    "Штурмовик",
    "Assault"
  ],
  "petMeta.cinderwing.instinct": [
    "Уголь · +7% урона кровоточащей цели",
    "Ember · +7% damage to bleeding targets"
  ],
  "petMeta.mirehex.tier": [
    "Необычный",
    "Uncommon"
  ],
  "petMeta.mirehex.role": [
    "Целительница",
    "Healer"
  ],
  "petMeta.mirehex.instinct": [
    "Трясина · +10% урона ослабленной цели",
    "Quagmire · +10% damage to weakened targets"
  ],
  "petMeta.glyph.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.glyph.role": [
    "Боевой маг",
    "Battle Mage"
  ],
  "petMeta.glyph.instinct": [
    "Резонанс · +6% урона при MP ниже 50%",
    "Resonance · +6% damage below 50% MP"
  ],
  "petMeta.rimefang.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.rimefang.role": [
    "Контроль",
    "Control"
  ],
  "petMeta.rimefang.instinct": [
    "Наст · +9% урона при морозе",
    "Crust · +9% damage while frosted"
  ],
  "petMeta.starweaver.tier": [
    "Редкий",
    "Rare"
  ],
  "petMeta.starweaver.role": [
    "Маг поддержки",
    "Support Mage"
  ],
  "petMeta.starweaver.instinct": [
    "Орбита · +8% урона во время чтения заклинаний",
    "Orbit · +8% damage while casting"
  ],
  "petMeta.dawnblade.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.dawnblade.role": [
    "Паладин",
    "Paladin"
  ],
  "petMeta.dawnblade.instinct": [
    "Свет · +6% урона при HP выше 80%",
    "Light · +6% damage above 80% HP"
  ],
  "petMeta.mirage.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.mirage.role": [
    "Маг проклятий",
    "Curse Mage"
  ],
  "petMeta.mirage.instinct": [
    "Мираж · +5% урона боссам",
    "Mirage · +5% damage to bosses"
  ],
  "petMeta.nightclaw.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.nightclaw.role": [
    "Охотник",
    "Hunter"
  ],
  "petMeta.nightclaw.instinct": [
    "След · +6% урона при HP цели ниже половины",
    "Trail · +6% damage below half target HP"
  ],
  "petMeta.lunaria.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.lunaria.role": [
    "Целительница",
    "Healer"
  ],
  "petMeta.lunaria.instinct": [
    "Отлив · +8% урона при HP ниже 40%",
    "Ebb · +8% damage below 40% HP"
  ],
  "petMeta.skyward.tier": [
    "Исключительный",
    "Exceptional"
  ],
  "petMeta.skyward.role": [
    "Телохранитель",
    "Bodyguard"
  ],
  "petMeta.skyward.instinct": [
    "Высота · +9% урона при подготовке атаки врага",
    "Altitude · +9% damage while enemy prepares an attack"
  ],
  "petMeta.reaver.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.reaver.role": [
    "Вампир",
    "Vampire"
  ],
  "petMeta.reaver.instinct": [
    "Голод · +5% урона при HP ниже половины",
    "Hunger · +5% damage below half HP"
  ],
  "petMeta.foresight.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.foresight.role": [
    "Оракул",
    "Oracle"
  ],
  "petMeta.foresight.instinct": [
    "Знамение · +7% урона при MP выше 75%",
    "Omen · +7% damage above 75% MP"
  ],
  "petMeta.oathkeeper.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.oathkeeper.role": [
    "Страж",
    "Guardian"
  ],
  "petMeta.oathkeeper.instinct": [
    "Клятва · +6% урона с 12-й секунды боя",
    "Oath · +6% damage from second 12 of battle"
  ],
  "petMeta.dusk.tier": [
    "Легендарный",
    "Legendary"
  ],
  "petMeta.dusk.role": [
    "Дуэлянт",
    "Duelist"
  ],
  "petMeta.dusk.instinct": [
    "Сумерки · +5% урона с 20-й секунды боя",
    "Twilight · +5% damage from second 20 of battle"
  ],
  "petTalent.bite0.name": [
    "Крепкие клыки I",
    "Strong Fangs I"
  ],
  "petTalent.bite0.desc": [
    "Урон питомца до защиты цели",
    "Pet damage before target mitigation"
  ],
  "petTalent.bite1.name": [
    "Крепкие клыки II",
    "Strong Fangs II"
  ],
  "petTalent.bite1.desc": [
    "Урон питомца до защиты цели",
    "Pet damage before target mitigation"
  ],
  "petTalent.bite2.name": [
    "Крепкие клыки III",
    "Strong Fangs III"
  ],
  "petTalent.bite2.desc": [
    "Урон питомца до защиты цели",
    "Pet damage before target mitigation"
  ],
  "petTalent.bite3.name": [
    "Крепкие клыки IV",
    "Strong Fangs IV"
  ],
  "petTalent.bite3.desc": [
    "Урон питомца до защиты цели",
    "Pet damage before target mitigation"
  ],
  "petTalent.boss0.name": [
    "Враг исполинов I",
    "Giant Slayer I"
  ],
  "petTalent.boss0.desc": [
    "Урон питомца до защиты босса",
    "Pet damage before boss mitigation"
  ],
  "petTalent.boss1.name": [
    "Враг исполинов II",
    "Giant Slayer II"
  ],
  "petTalent.boss1.desc": [
    "Урон питомца до защиты босса",
    "Pet damage before boss mitigation"
  ],
  "petTalent.boss2.name": [
    "Враг исполинов III",
    "Giant Slayer III"
  ],
  "petTalent.boss2.desc": [
    "Урон питомца до защиты босса",
    "Pet damage before boss mitigation"
  ],
  "petTalent.boss3.name": [
    "Враг исполинов IV",
    "Giant Slayer IV"
  ],
  "petTalent.boss3.desc": [
    "Урон питомца до защиты босса",
    "Pet damage before boss mitigation"
  ],
  "petTalent.finish0.name": [
    "Верный прыжок I",
    "True Leap I"
  ],
  "petTalent.finish0.desc": [
    "Урон питомца до защиты цели с 30% здоровья или меньше",
    "Pet damage before mitigation against targets at 30% HP or less"
  ],
  "petTalent.finish1.name": [
    "Верный прыжок II",
    "True Leap II"
  ],
  "petTalent.finish1.desc": [
    "Урон питомца до защиты цели с 30% здоровья или меньше",
    "Pet damage before mitigation against targets at 30% HP or less"
  ],
  "petTalent.finish2.name": [
    "Верный прыжок III",
    "True Leap III"
  ],
  "petTalent.finish2.desc": [
    "Урон питомца до защиты цели с 30% здоровья или меньше",
    "Pet damage before mitigation against targets at 30% HP or less"
  ],
  "petTalent.finish3.name": [
    "Верный прыжок IV",
    "True Leap IV"
  ],
  "petTalent.finish3.desc": [
    "Урон питомца до защиты цели с 30% здоровья или меньше",
    "Pet damage before mitigation against targets at 30% HP or less"
  ],
  "petTalent.pair0.name": [
    "Вместе в бою I",
    "Together in Battle I"
  ],
  "petTalent.pair0.desc": [
    "Урон питомца до защиты цели в паре",
    "Pet damage before mitigation while paired"
  ],
  "petTalent.pair1.name": [
    "Вместе в бою II",
    "Together in Battle II"
  ],
  "petTalent.pair1.desc": [
    "Урон питомца до защиты цели в паре",
    "Pet damage before mitigation while paired"
  ],
  "petTalent.pair2.name": [
    "Вместе в бою III",
    "Together in Battle III"
  ],
  "petTalent.pair2.desc": [
    "Урон питомца до защиты цели в паре",
    "Pet damage before mitigation while paired"
  ],
  "petTalent.pair3.name": [
    "Вместе в бою IV",
    "Together in Battle IV"
  ],
  "petTalent.pair3.desc": [
    "Урон питомца до защиты цели в паре",
    "Pet damage before mitigation while paired"
  ],
  "petTalent.crit0.name": [
    "Острые когти I",
    "Sharp Claws I"
  ],
  "petTalent.crit0.desc": [
    "Добавочный урон критического попадания",
    "Additional critical hit damage"
  ],
  "petTalent.crit1.name": [
    "Острые когти II",
    "Sharp Claws II"
  ],
  "petTalent.crit1.desc": [
    "Добавочный урон критического попадания",
    "Additional critical hit damage"
  ],
  "petTalent.crit2.name": [
    "Острые когти III",
    "Sharp Claws III"
  ],
  "petTalent.crit2.desc": [
    "Добавочный урон критического попадания",
    "Additional critical hit damage"
  ],
  "petTalent.crit3.name": [
    "Острые когти IV",
    "Sharp Claws IV"
  ],
  "petTalent.crit3.desc": [
    "Добавочный урон критического попадания",
    "Additional critical hit damage"
  ],
  "petTalent.heal0.name": [
    "Лечебный след I",
    "Healing Trail I"
  ],
  "petTalent.heal0.desc": [
    "Доля нанесённого питомцем урона возвращается герою здоровьем раз в 5 с",
    "A share of pet damage restores hero HP every 5s"
  ],
  "petTalent.heal1.name": [
    "Лечебный след II",
    "Healing Trail II"
  ],
  "petTalent.heal1.desc": [
    "Доля нанесённого питомцем урона возвращается герою здоровьем раз в 5 с",
    "A share of pet damage restores hero HP every 5s"
  ],
  "petTalent.heal2.name": [
    "Лечебный след III",
    "Healing Trail III"
  ],
  "petTalent.heal2.desc": [
    "Доля нанесённого питомцем урона возвращается герою здоровьем раз в 5 с",
    "A share of pet damage restores hero HP every 5s"
  ],
  "petTalent.heal3.name": [
    "Лечебный след IV",
    "Healing Trail IV"
  ],
  "petTalent.heal3.desc": [
    "Доля нанесённого питомцем урона возвращается герою здоровьем раз в 5 с",
    "A share of pet damage restores hero HP every 5s"
  ],
  "petTalent.ward0.name": [
    "Прикрытие I",
    "Cover I"
  ],
  "petTalent.ward0.desc": [
    "Снижение обычного урона герою после щитов",
    "Reduces basic damage to hero after shields"
  ],
  "petTalent.ward1.name": [
    "Прикрытие II",
    "Cover II"
  ],
  "petTalent.ward1.desc": [
    "Снижение обычного урона герою после щитов",
    "Reduces basic damage to hero after shields"
  ],
  "petTalent.ward2.name": [
    "Прикрытие III",
    "Cover III"
  ],
  "petTalent.ward2.desc": [
    "Снижение обычного урона герою после щитов",
    "Reduces basic damage to hero after shields"
  ],
  "petTalent.ward3.name": [
    "Прикрытие IV",
    "Cover IV"
  ],
  "petTalent.ward3.desc": [
    "Снижение обычного урона герою после щитов",
    "Reduces basic damage to hero after shields"
  ],
  "petTalent.find0.name": [
    "Чутьё на редкости I",
    "Treasure Sense I"
  ],
  "petTalent.find0.desc": [
    "Относительный прирост шанса новой редкой добычи",
    "Relative increase to the chance of new rare loot"
  ],
  "petTalent.find1.name": [
    "Чутьё на редкости II",
    "Treasure Sense II"
  ],
  "petTalent.find1.desc": [
    "Относительный прирост шанса новой редкой добычи",
    "Relative increase to the chance of new rare loot"
  ],
  "petTalent.find2.name": [
    "Чутьё на редкости III",
    "Treasure Sense III"
  ],
  "petTalent.find2.desc": [
    "Относительный прирост шанса новой редкой добычи",
    "Relative increase to the chance of new rare loot"
  ],
  "petTalent.find3.name": [
    "Чутьё на редкости IV",
    "Treasure Sense IV"
  ],
  "petTalent.find3.desc": [
    "Относительный прирост шанса новой редкой добычи",
    "Relative increase to the chance of new rare loot"
  ],
  "petTalent.follow0.name": [
    "Второй выпад I",
    "Second Lunge I"
  ],
  "petTalent.follow0.desc": [
    "Добавочный урон от попадания питомца раз в 5 с",
    "Additional damage from pet hit every 5s"
  ],
  "petTalent.follow1.name": [
    "Второй выпад II",
    "Second Lunge II"
  ],
  "petTalent.follow1.desc": [
    "Добавочный урон от попадания питомца раз в 5 с",
    "Additional damage from pet hit every 5s"
  ],
  "petTalent.follow2.name": [
    "Второй выпад III",
    "Second Lunge III"
  ],
  "petTalent.follow2.desc": [
    "Добавочный урон от попадания питомца раз в 5 с",
    "Additional damage from pet hit every 5s"
  ],
  "petTalent.follow3.name": [
    "Второй выпад IV",
    "Second Lunge IV"
  ],
  "petTalent.follow3.desc": [
    "Добавочный урон от попадания питомца раз в 5 с",
    "Additional damage from pet hit every 5s"
  ],
  "petTalent.weaken0.name": [
    "Сбивающий удар I",
    "Disrupting Strike I"
  ],
  "petTalent.weaken0.desc": [
    "Замедление следующей атаки противника в секундах раз в 8 с",
    "Delays the enemy's next attack in seconds every 8s"
  ],
  "petTalent.weaken1.name": [
    "Сбивающий удар II",
    "Disrupting Strike II"
  ],
  "petTalent.weaken1.desc": [
    "Замедление следующей атаки противника в секундах раз в 8 с",
    "Delays the enemy's next attack in seconds every 8s"
  ],
  "petTalent.weaken2.name": [
    "Сбивающий удар III",
    "Disrupting Strike III"
  ],
  "petTalent.weaken2.desc": [
    "Замедление следующей атаки противника в секундах раз в 8 с",
    "Delays the enemy's next attack in seconds every 8s"
  ],
  "petTalent.weaken3.name": [
    "Сбивающий удар IV",
    "Disrupting Strike IV"
  ],
  "petTalent.weaken3.desc": [
    "Замедление следующей атаки противника в секундах раз в 8 с",
    "Delays the enemy's next attack in seconds every 8s"
  ],
  "talent.tal_chaos_1.name": [
    "Сила распада",
    "Power of Decay"
  ],
  "talent.tal_chaos_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.chaos.0.name": [
    "Разрушение",
    "Destruction"
  ],
  "talent.tal_chaos_2.name": [
    "Глубина разлома",
    "Depth of the Rift"
  ],
  "talent.tal_chaos_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_chaos_3.name": [
    "Грань гибели",
    "Edge of Ruin"
  ],
  "talent.tal_chaos_3.label": [
    "Прямой урон новых навыков при HP врага ≤ 40%",
    "Direct advanced skill damage at enemy HP ≤ 40%"
  ],
  "talent.tal_chaos_4.name": [
    "Эхо коллапса",
    "Echo of Collapse"
  ],
  "talent.tal_chaos_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_chaos_5.name": [
    "Крепость пустоты",
    "Fortress of the Void"
  ],
  "talent.tal_chaos_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.chaos.1.name": [
    "Устойчивость хаоса",
    "Chaos Resilience"
  ],
  "talent.tal_chaos_6.name": [
    "Поглощение хаоса",
    "Chaos Absorption"
  ],
  "talent.tal_chaos_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_chaos_7.name": [
    "Кожа бездны",
    "Abyssal Skin"
  ],
  "talent.tal_chaos_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_chaos_8.name": [
    "Покров разлома",
    "Rift Shroud"
  ],
  "talent.tal_chaos_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_chaos_9.name": [
    "Запас хаоса",
    "Chaos Reserve"
  ],
  "talent.tal_chaos_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.chaos.2.name": [
    "Повеление бездной",
    "Abyssal Mastery"
  ],
  "talent.tal_chaos_10.name": [
    "Экономия рун",
    "Rune Economy"
  ],
  "talent.tal_chaos_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_chaos_11.name": [
    "Стабилизация",
    "Stabilization"
  ],
  "talent.tal_chaos_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_chaos_12.name": [
    "Владыка нестабильности",
    "Lord of Instability"
  ],
  "talent.tal_chaos_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_oracle_1.name": [
    "Свет пророчества",
    "Light of Prophecy"
  ],
  "talent.tal_oracle_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.oracle.0.name": [
    "Возмездие",
    "Retribution"
  ],
  "talent.tal_oracle_2.name": [
    "Сила видения",
    "Power of Vision"
  ],
  "talent.tal_oracle_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_oracle_3.name": [
    "Благословение",
    "Blessing"
  ],
  "talent.tal_oracle_3.label": [
    "Лечение и щиты новых навыков",
    "Advanced skill healing and shields"
  ],
  "talent.tal_oracle_4.name": [
    "Вспышка знания",
    "Flash of Knowledge"
  ],
  "talent.tal_oracle_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_oracle_5.name": [
    "Жизненный источник",
    "Life Source"
  ],
  "talent.tal_oracle_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.oracle.1.name": [
    "Покровительство",
    "Protection"
  ],
  "talent.tal_oracle_6.name": [
    "Чистый свет",
    "Pure Light"
  ],
  "talent.tal_oracle_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_oracle_7.name": [
    "Оберег судьбы",
    "Ward of Fate"
  ],
  "talent.tal_oracle_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_oracle_8.name": [
    "Небесный щит",
    "Celestial Shield"
  ],
  "talent.tal_oracle_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_oracle_9.name": [
    "Вечная мана",
    "Eternal Mana"
  ],
  "talent.tal_oracle_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.oracle.2.name": [
    "Предвидение",
    "Foresight"
  ],
  "talent.tal_oracle_10.name": [
    "Мудрость оракула",
    "Oracle's Wisdom"
  ],
  "talent.tal_oracle_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_oracle_11.name": [
    "Ясность мысли",
    "Clarity of Thought"
  ],
  "talent.tal_oracle_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_oracle_12.name": [
    "Глас судьбы",
    "Voice of Fate"
  ],
  "talent.tal_oracle_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_pyro_1.name": [
    "Искра",
    "Spark"
  ],
  "talent.tal_pyro_1.label": [
    "Метеор по горящей цели продлевает горение на один тик (до пяти) и возвращает ману",
    "Meteor on a burning target adds one burn tick (up to five) and restores mana"
  ],
  "talentBranch.pyro.0.name": [
    "Пламя",
    "Flame"
  ],
  "talent.tal_pyro_2.name": [
    "Сила пожара",
    "Wildfire"
  ],
  "talent.tal_pyro_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_pyro_3.name": [
    "Пепельная рана",
    "Ashen Wound"
  ],
  "talent.tal_pyro_3.label": [
    "Урон нового горения и кровотечения",
    "Advanced burn and bleed damage"
  ],
  "talent.tal_pyro_4.name": [
    "Солнечная вспышка",
    "Solar Flash"
  ],
  "talent.tal_pyro_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_pyro_5.name": [
    "Сердце печи",
    "Furnace Heart"
  ],
  "talent.tal_pyro_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.pyro.1.name": [
    "Жаростойкость",
    "Heat Resistance"
  ],
  "talent.tal_pyro_6.name": [
    "Тёплый пепел",
    "Warm Ash"
  ],
  "talent.tal_pyro_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_pyro_7.name": [
    "Огнеупорность",
    "Fireproof"
  ],
  "talent.tal_pyro_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_pyro_8.name": [
    "Пламенный покров",
    "Flame Shroud"
  ],
  "talent.tal_pyro_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_pyro_9.name": [
    "Жар маны",
    "Mana Heat"
  ],
  "talent.tal_pyro_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.pyro.2.name": [
    "Горнило",
    "Crucible"
  ],
  "talent.tal_pyro_10.name": [
    "Искусство пламени",
    "Art of Flame"
  ],
  "talent.tal_pyro_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_pyro_11.name": [
    "Раздувание углей",
    "Stoke the Embers"
  ],
  "talent.tal_pyro_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_pyro_12.name": [
    "Вечный огонь",
    "Eternal Fire"
  ],
  "talent.tal_pyro_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_frostseer_1.name": [
    "Осколок льда",
    "Ice Shard"
  ],
  "talent.tal_frostseer_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.frostseer.0.name": [
    "Мороз",
    "Frost"
  ],
  "talent.tal_frostseer_2.name": [
    "Ледяной удар",
    "Ice Strike"
  ],
  "talent.tal_frostseer_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_frostseer_3.name": [
    "Холодный приговор",
    "Cold Verdict"
  ],
  "talent.tal_frostseer_3.label": [
    "Прямой урон новых навыков при HP врага ≤ 40%",
    "Direct advanced skill damage at enemy HP ≤ 40%"
  ],
  "talent.tal_frostseer_4.name": [
    "Разлом ледника",
    "Glacial Rift"
  ],
  "talent.tal_frostseer_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_frostseer_5.name": [
    "Сердце зимы",
    "Heart of Winter"
  ],
  "talent.tal_frostseer_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.frostseer.1.name": [
    "Ледяная защита",
    "Ice Guard"
  ],
  "talent.tal_frostseer_6.name": [
    "Ледяное восстановление",
    "Frost Recovery"
  ],
  "talent.tal_frostseer_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_frostseer_7.name": [
    "Морозная броня",
    "Frost Armor"
  ],
  "talent.tal_frostseer_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_frostseer_8.name": [
    "Стена льда",
    "Wall of Ice"
  ],
  "talent.tal_frostseer_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_frostseer_9.name": [
    "Глубины холода",
    "Depths of Cold"
  ],
  "talent.tal_frostseer_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.frostseer.2.name": [
    "Зимняя воля",
    "Winter Will"
  ],
  "talent.tal_frostseer_10.name": [
    "Чистый иней",
    "Pure Frost"
  ],
  "talent.tal_frostseer_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_frostseer_11.name": [
    "Зимний ритм",
    "Winter Rhythm"
  ],
  "talent.tal_frostseer_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_frostseer_12.name": [
    "Вечная мерзлота",
    "Permafrost"
  ],
  "talent.tal_frostseer_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_bloodsage_1.name": [
    "Кровавая сила",
    "Blood Power"
  ],
  "talent.tal_bloodsage_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.bloodsage.0.name": [
    "Кровавая жатва",
    "Blood Harvest"
  ],
  "talent.tal_bloodsage_2.name": [
    "Алый разряд",
    "Scarlet Discharge"
  ],
  "talent.tal_bloodsage_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_bloodsage_3.name": [
    "Долгая рана",
    "Lingering Wound"
  ],
  "talent.tal_bloodsage_3.label": [
    "Урон нового горения и кровотечения",
    "Advanced burn and bleed damage"
  ],
  "talent.tal_bloodsage_4.name": [
    "Кровавый экстаз",
    "Blood Ecstasy"
  ],
  "talent.tal_bloodsage_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_bloodsage_5.name": [
    "Жизнь в крови",
    "Life in Blood"
  ],
  "talent.tal_bloodsage_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.bloodsage.1.name": [
    "Живучесть",
    "Vitality"
  ],
  "talent.tal_bloodsage_6.name": [
    "Вампирический дар",
    "Vampiric Gift"
  ],
  "talent.tal_bloodsage_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_bloodsage_7.name": [
    "Плоть мудреца",
    "Sage's Flesh"
  ],
  "talent.tal_bloodsage_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_bloodsage_8.name": [
    "Кровяная печать",
    "Blood Seal"
  ],
  "talent.tal_bloodsage_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_bloodsage_9.name": [
    "Резерв крови",
    "Blood Reserve"
  ],
  "talent.tal_bloodsage_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.bloodsage.2.name": [
    "Алый ритуал",
    "Scarlet Ritual"
  ],
  "talent.tal_bloodsage_10.name": [
    "Цена ритуала",
    "Ritual Price"
  ],
  "talent.tal_bloodsage_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_bloodsage_11.name": [
    "Пульс",
    "Pulse"
  ],
  "talent.tal_bloodsage_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_bloodsage_12.name": [
    "Алый завет",
    "Scarlet Covenant"
  ],
  "talent.tal_bloodsage_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_guardian_1.name": [
    "Сила щита",
    "Shield Power"
  ],
  "talent.tal_guardian_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.guardian.0.name": [
    "Контратака",
    "Counterattack"
  ],
  "talent.tal_guardian_2.name": [
    "Боевой ответ",
    "Combat Response"
  ],
  "talent.tal_guardian_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_guardian_3.name": [
    "Кара поверженных",
    "Punish the Fallen"
  ],
  "talent.tal_guardian_3.label": [
    "Прямой урон новых навыков при HP врага ≤ 40%",
    "Direct advanced skill damage at enemy HP ≤ 40%"
  ],
  "talent.tal_guardian_4.name": [
    "Неотвратимость",
    "Inevitability"
  ],
  "talent.tal_guardian_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_guardian_5.name": [
    "Стальная воля",
    "Steel Will"
  ],
  "talent.tal_guardian_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.guardian.1.name": [
    "Бастион",
    "Bastion"
  ],
  "talent.tal_guardian_6.name": [
    "Второй рубеж",
    "Second Line"
  ],
  "talent.tal_guardian_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_guardian_7.name": [
    "Несокрушимая сталь",
    "Unbreakable Steel"
  ],
  "talent.tal_guardian_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_guardian_8.name": [
    "Крепость",
    "Fortress"
  ],
  "talent.tal_guardian_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_guardian_9.name": [
    "Резерв защитника",
    "Defender's Reserve"
  ],
  "talent.tal_guardian_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.guardian.2.name": [
    "Дисциплина",
    "Discipline"
  ],
  "talent.tal_guardian_10.name": [
    "Отточенный приём",
    "Honed Technique"
  ],
  "talent.tal_guardian_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_guardian_11.name": [
    "Боевая выдержка",
    "Combat Composure"
  ],
  "talent.tal_guardian_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_guardian_12.name": [
    "Ветеран",
    "Veteran"
  ],
  "talent.tal_guardian_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_ravager_1.name": [
    "Мощь удара",
    "Striking Power"
  ],
  "talent.tal_ravager_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.ravager.0.name": [
    "Разрушение",
    "Destruction"
  ],
  "talent.tal_ravager_2.name": [
    "Ломатель",
    "Breaker"
  ],
  "talent.tal_ravager_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_ravager_3.name": [
    "Добивающий натиск",
    "Finishing Assault"
  ],
  "talent.tal_ravager_3.label": [
    "Прямой урон новых навыков при HP врага ≤ 40%",
    "Direct advanced skill damage at enemy HP ≤ 40%"
  ],
  "talent.tal_ravager_4.name": [
    "Взрыв ярости",
    "Rage Burst"
  ],
  "talent.tal_ravager_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_ravager_5.name": [
    "Грубая сила",
    "Brute Force"
  ],
  "talent.tal_ravager_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.ravager.1.name": [
    "Выносливость",
    "Endurance"
  ],
  "talent.tal_ravager_6.name": [
    "Жажда жизни",
    "Lust for Life"
  ],
  "talent.tal_ravager_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_ravager_7.name": [
    "Закалка",
    "Hardening"
  ],
  "talent.tal_ravager_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_ravager_8.name": [
    "Костяной заслон",
    "Bone Guard"
  ],
  "talent.tal_ravager_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_ravager_9.name": [
    "Боевой запас",
    "Combat Reserve"
  ],
  "talent.tal_ravager_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.ravager.2.name": [
    "Ярость",
    "Rage"
  ],
  "talent.tal_ravager_10.name": [
    "Экономный удар",
    "Efficient Strike"
  ],
  "talent.tal_ravager_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_ravager_11.name": [
    "Неукротимость",
    "Indomitable"
  ],
  "talent.tal_ravager_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_ravager_12.name": [
    "Безудержная ярость",
    "Unbridled Rage"
  ],
  "talent.tal_ravager_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_assassin_1.name": [
    "Острый клинок",
    "Sharp Blade"
  ],
  "talent.tal_assassin_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.assassin.0.name": [
    "Убийство",
    "Assassination"
  ],
  "talent.tal_assassin_2.name": [
    "Тайный удар",
    "Secret Strike"
  ],
  "talent.tal_assassin_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_assassin_3.name": [
    "Ядовитая сталь",
    "Poisoned Steel"
  ],
  "talent.tal_assassin_3.label": [
    "Урон нового горения и кровотечения",
    "Advanced burn and bleed damage"
  ],
  "talent.tal_assassin_4.name": [
    "Смертный час",
    "Mortal Hour"
  ],
  "talent.tal_assassin_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_assassin_5.name": [
    "Тело тени",
    "Shadow Body"
  ],
  "talent.tal_assassin_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.assassin.1.name": [
    "Тень",
    "Shadow"
  ],
  "talent.tal_assassin_6.name": [
    "Теневая живучесть",
    "Shadow Vitality"
  ],
  "talent.tal_assassin_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_assassin_7.name": [
    "Ускользание",
    "Evasion"
  ],
  "talent.tal_assassin_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_assassin_8.name": [
    "Плащ ночи",
    "Cloak of Night"
  ],
  "talent.tal_assassin_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_assassin_9.name": [
    "Тайный резерв",
    "Hidden Reserve"
  ],
  "talent.tal_assassin_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.assassin.2.name": [
    "Метка смерти",
    "Death Mark"
  ],
  "talent.tal_assassin_10.name": [
    "Лёгкость клинка",
    "Light Blade"
  ],
  "talent.tal_assassin_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_assassin_11.name": [
    "Охота в тени",
    "Shadow Hunt"
  ],
  "talent.tal_assassin_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_assassin_12.name": [
    "Безмолвная казнь",
    "Silent Execution"
  ],
  "talent.tal_assassin_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_templar_1.name": [
    "Меч света",
    "Sword of Light"
  ],
  "talent.tal_templar_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.templar.0.name": [
    "Правосудие",
    "Justice"
  ],
  "talent.tal_templar_2.name": [
    "Священный удар",
    "Sacred Strike"
  ],
  "talent.tal_templar_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_templar_3.name": [
    "Приговор",
    "Verdict"
  ],
  "talent.tal_templar_3.label": [
    "Прямой урон новых навыков при HP врага ≤ 40%",
    "Direct advanced skill damage at enemy HP ≤ 40%"
  ],
  "talent.tal_templar_4.name": [
    "Свет суда",
    "Light of Judgment"
  ],
  "talent.tal_templar_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_templar_5.name": [
    "Обет стойкости",
    "Oath of Endurance"
  ],
  "talent.tal_templar_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.templar.1.name": [
    "Священная броня",
    "Sacred Armor"
  ],
  "talent.tal_templar_6.name": [
    "Благодать",
    "Grace"
  ],
  "talent.tal_templar_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_templar_7.name": [
    "Броня веры",
    "Armor of Faith"
  ],
  "talent.tal_templar_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_templar_8.name": [
    "Святой барьер",
    "Holy Barrier"
  ],
  "talent.tal_templar_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_templar_9.name": [
    "Источник веры",
    "Wellspring of Faith"
  ],
  "talent.tal_templar_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.templar.2.name": [
    "Воздаяние",
    "Retribution"
  ],
  "talent.tal_templar_10.name": [
    "Чистый обряд",
    "Pure Rite"
  ],
  "talent.tal_templar_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_templar_11.name": [
    "Верность обету",
    "Oathkeeper"
  ],
  "talent.tal_templar_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_templar_12.name": [
    "Высшее воздаяние",
    "Supreme Retribution"
  ],
  "talent.tal_templar_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_ranger_1.name": [
    "Меткий выстрел",
    "Accurate Shot"
  ],
  "talent.tal_ranger_1.label": [
    "Атака",
    "Attack"
  ],
  "talentBranch.ranger.0.name": [
    "Охота",
    "Hunt"
  ],
  "talent.tal_ranger_2.name": [
    "Сила стрелы",
    "Arrow Power"
  ],
  "talent.tal_ranger_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_ranger_3.name": [
    "Глубокая рана",
    "Deep Wound"
  ],
  "talent.tal_ranger_3.label": [
    "Урон нового горения и кровотечения",
    "Advanced burn and bleed damage"
  ],
  "talent.tal_ranger_4.name": [
    "Звериный приговор",
    "Beast Verdict"
  ],
  "talent.tal_ranger_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_ranger_5.name": [
    "Жизнь следопыта",
    "Ranger's Life"
  ],
  "talent.tal_ranger_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.ranger.1.name": [
    "Выживание",
    "Survival"
  ],
  "talent.tal_ranger_6.name": [
    "Лесное лечение",
    "Forest Healing"
  ],
  "talent.tal_ranger_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_ranger_7.name": [
    "Походная закалка",
    "Trail Hardening"
  ],
  "talent.tal_ranger_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_ranger_8.name": [
    "Укрытие",
    "Shelter"
  ],
  "talent.tal_ranger_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_ranger_9.name": [
    "Запас охотника",
    "Hunter's Reserve"
  ],
  "talent.tal_ranger_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.ranger.2.name": [
    "След добычи",
    "Trail of Prey"
  ],
  "talent.tal_ranger_10.name": [
    "Лёгкое натяжение",
    "Light Draw"
  ],
  "talent.tal_ranger_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_ranger_11.name": [
    "Чтение следов",
    "Track Reading"
  ],
  "talent.tal_ranger_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_ranger_12.name": [
    "Неотступная охота",
    "Relentless Hunt"
  ],
  "talent.tal_ranger_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_beast_1.name": [
    "Мощь зверя",
    "Beast Power"
  ],
  "talent.tal_beast_1.label": [
    "Атака питомца",
    "Pet attack"
  ],
  "talentBranch.beast.0.name": [
    "Клыки",
    "Fangs"
  ],
  "talent.tal_beast_2.name": [
    "Зов охоты",
    "Call of the Hunt"
  ],
  "talent.tal_beast_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_beast_3.name": [
    "Хищный бросок",
    "Predatory Leap"
  ],
  "talent.tal_beast_3.label": [
    "Прямой урон новых навыков питомца",
    "Direct advanced pet skill damage"
  ],
  "talent.tal_beast_4.name": [
    "Свирепость",
    "Ferocity"
  ],
  "talent.tal_beast_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_beast_5.name": [
    "Жизнь вожака",
    "Leader's Life"
  ],
  "talent.tal_beast_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.beast.1.name": [
    "Защита стаи",
    "Pack Guard"
  ],
  "talent.tal_beast_6.name": [
    "Звериная живучесть",
    "Beast Vitality"
  ],
  "talent.tal_beast_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_beast_7.name": [
    "Шкура вепря",
    "Boar Hide"
  ],
  "talent.tal_beast_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_beast_8.name": [
    "Защита вожака",
    "Leader's Guard"
  ],
  "talent.tal_beast_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_beast_9.name": [
    "Дух стаи",
    "Pack Spirit"
  ],
  "talent.tal_beast_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.beast.2.name": [
    "Инстинкт",
    "Instinct"
  ],
  "talent.tal_beast_10.name": [
    "Послушание",
    "Obedience"
  ],
  "talent.tal_beast_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_beast_11.name": [
    "Ритм охоты",
    "Hunt Rhythm"
  ],
  "talent.tal_beast_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_beast_12.name": [
    "Первобытный инстинкт",
    "Primal Instinct"
  ],
  "talent.tal_beast_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_spirit_1.name": [
    "Сила призыва",
    "Summoning Power"
  ],
  "talent.tal_spirit_1.label": [
    "Атака питомца",
    "Pet attack"
  ],
  "talentBranch.spirit.0.name": [
    "Сила духов",
    "Spirit Power"
  ],
  "talent.tal_spirit_2.name": [
    "Эхо духов",
    "Spirit Echo"
  ],
  "talent.tal_spirit_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_spirit_3.name": [
    "Милость духов",
    "Spirit Mercy"
  ],
  "talent.tal_spirit_3.label": [
    "Лечение и щиты новых навыков",
    "Advanced skill healing and shields"
  ],
  "talent.tal_spirit_4.name": [
    "Сияние",
    "Radiance"
  ],
  "talent.tal_spirit_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_spirit_5.name": [
    "Духовная жизнь",
    "Spirit Life"
  ],
  "talent.tal_spirit_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.spirit.1.name": [
    "Хранение",
    "Protection"
  ],
  "talent.tal_spirit_6.name": [
    "Тихое исцеление",
    "Quiet Healing"
  ],
  "talent.tal_spirit_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_spirit_7.name": [
    "Духовный оберег",
    "Spirit Ward"
  ],
  "talent.tal_spirit_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_spirit_8.name": [
    "Незримая стена",
    "Invisible Wall"
  ],
  "talent.tal_spirit_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_spirit_9.name": [
    "Душевный резерв",
    "Soul Reserve"
  ],
  "talent.tal_spirit_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.spirit.2.name": [
    "Свет духа",
    "Spirit Light"
  ],
  "talent.tal_spirit_10.name": [
    "Спокойствие",
    "Serenity"
  ],
  "talent.tal_spirit_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_spirit_11.name": [
    "Созвучие",
    "Harmony"
  ],
  "talent.tal_spirit_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_spirit_12.name": [
    "Хранитель света",
    "Keeper of Light"
  ],
  "talent.tal_spirit_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_dragonmaster_1.name": [
    "Коготь дракона",
    "Dragon Claw"
  ],
  "talent.tal_dragonmaster_1.label": [
    "Атака питомца",
    "Pet attack"
  ],
  "talentBranch.dragonmaster.0.name": [
    "Драконья мощь",
    "Dragon Might"
  ],
  "talent.tal_dragonmaster_2.name": [
    "Древняя мощь",
    "Ancient Power"
  ],
  "talent.tal_dragonmaster_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_dragonmaster_3.name": [
    "Дыхание пламени",
    "Flame Breath"
  ],
  "talent.tal_dragonmaster_3.label": [
    "Урон нового горения и кровотечения",
    "Advanced burn and bleed damage"
  ],
  "talent.tal_dragonmaster_4.name": [
    "Воля древних",
    "Ancient Will"
  ],
  "talent.tal_dragonmaster_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_dragonmaster_5.name": [
    "Драконье сердце",
    "Dragon Heart"
  ],
  "talent.tal_dragonmaster_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.dragonmaster.1.name": [
    "Чешуя",
    "Scales"
  ],
  "talent.tal_dragonmaster_6.name": [
    "Живучая чешуя",
    "Resilient Scales"
  ],
  "talent.tal_dragonmaster_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_dragonmaster_7.name": [
    "Панцирь",
    "Carapace"
  ],
  "talent.tal_dragonmaster_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_dragonmaster_8.name": [
    "Крыло-защитник",
    "Guardian Wing"
  ],
  "talent.tal_dragonmaster_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_dragonmaster_9.name": [
    "Драконья мана",
    "Dragon Mana"
  ],
  "talent.tal_dragonmaster_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.dragonmaster.2.name": [
    "Пламя дракона",
    "Dragon Flame"
  ],
  "talent.tal_dragonmaster_10.name": [
    "Узы дракона",
    "Dragon Bond"
  ],
  "talent.tal_dragonmaster_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_dragonmaster_11.name": [
    "Ритм крыльев",
    "Wing Rhythm"
  ],
  "talent.tal_dragonmaster_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_dragonmaster_12.name": [
    "Наследие вирма",
    "Wyrm Legacy"
  ],
  "talent.tal_dragonmaster_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_wardenpet_1.name": [
    "Удар вожака",
    "Leader's Strike"
  ],
  "talent.tal_wardenpet_1.label": [
    "Атака питомца",
    "Pet attack"
  ],
  "talentBranch.wardenpet.0.name": [
    "Сила стаи",
    "Pack Power"
  ],
  "talent.tal_wardenpet_2.name": [
    "Сила единства",
    "Power of Unity"
  ],
  "talent.tal_wardenpet_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_wardenpet_3.name": [
    "Общая помощь",
    "Shared Aid"
  ],
  "talent.tal_wardenpet_3.label": [
    "Лечение и щиты новых навыков",
    "Advanced skill healing and shields"
  ],
  "talent.tal_wardenpet_4.name": [
    "Зов стаи",
    "Call of the Pack"
  ],
  "talent.tal_wardenpet_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_wardenpet_5.name": [
    "Жизнь вожака",
    "Leader's Life"
  ],
  "talent.tal_wardenpet_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.wardenpet.1.name": [
    "Оплот",
    "Bastion"
  ],
  "talent.tal_wardenpet_6.name": [
    "Уход за стаей",
    "Pack Care"
  ],
  "talent.tal_wardenpet_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_wardenpet_7.name": [
    "Оплот стаи",
    "Pack Bastion"
  ],
  "talent.tal_wardenpet_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_wardenpet_8.name": [
    "Круг защиты",
    "Circle of Guard"
  ],
  "talent.tal_wardenpet_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_wardenpet_9.name": [
    "Резерв вожака",
    "Leader's Reserve"
  ],
  "talent.tal_wardenpet_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.wardenpet.2.name": [
    "Сплочённость",
    "Unity"
  ],
  "talent.tal_wardenpet_10.name": [
    "Согласие",
    "Accord"
  ],
  "talent.tal_wardenpet_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_wardenpet_11.name": [
    "Ритм стаи",
    "Pack Rhythm"
  ],
  "talent.tal_wardenpet_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_wardenpet_12.name": [
    "Нерушимый круг",
    "Unbroken Circle"
  ],
  "talent.tal_wardenpet_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "talent.tal_soulbinder_1.name": [
    "Сила душ",
    "Soul Power"
  ],
  "talent.tal_soulbinder_1.label": [
    "Атака питомца",
    "Pet attack"
  ],
  "talentBranch.soulbinder.0.name": [
    "Слияние",
    "Fusion"
  ],
  "talent.tal_soulbinder_2.name": [
    "Сплетение душ",
    "Soul Weave"
  ],
  "talent.tal_soulbinder_2.label": [
    "Прямой урон новых навыков",
    "Direct damage of advanced skills"
  ],
  "talent.tal_soulbinder_3.name": [
    "Совместный удар",
    "Joint Strike"
  ],
  "talent.tal_soulbinder_3.label": [
    "Прямой урон новых навыков питомца",
    "Direct advanced pet skill damage"
  ],
  "talent.tal_soulbinder_4.name": [
    "Триединая сила",
    "Triune Power"
  ],
  "talent.tal_soulbinder_4.label": [
    "Дополнительный бонус новых навыков при полных зарядах",
    "Additional advanced skill bonus at full charges"
  ],
  "talent.tal_soulbinder_5.name": [
    "Сердце связи",
    "Heart of the Bond"
  ],
  "talent.tal_soulbinder_5.label": [
    "Максимальное HP",
    "Maximum HP"
  ],
  "talentBranch.soulbinder.1.name": [
    "Нерушимая связь",
    "Unbroken Bond"
  ],
  "talent.tal_soulbinder_6.name": [
    "Обмен жизнью",
    "Life Exchange"
  ],
  "talent.tal_soulbinder_6.label": [
    "Собственное лечение",
    "Self-healing"
  ],
  "talent.tal_soulbinder_7.name": [
    "Защита душ",
    "Soul Guard"
  ],
  "talent.tal_soulbinder_7.label": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "talent.tal_soulbinder_8.name": [
    "Завеса связи",
    "Bond Veil"
  ],
  "talent.tal_soulbinder_8.label": [
    "Щиты и защита стаи новых навыков",
    "Advanced skill shields and pack guard"
  ],
  "talent.tal_soulbinder_9.name": [
    "Резерв душ",
    "Soul Reserve"
  ],
  "talent.tal_soulbinder_9.label": [
    "Максимальное MP",
    "Maximum MP"
  ],
  "talentBranch.soulbinder.2.name": [
    "Резонанс",
    "Resonance"
  ],
  "talent.tal_soulbinder_10.name": [
    "Экономия резонанса",
    "Resonance Economy"
  ],
  "talent.tal_soulbinder_10.label": [
    "Снижение расхода MP новых навыков",
    "Advanced skill MP cost reduction"
  ],
  "talent.tal_soulbinder_11.name": [
    "Согласование",
    "Attunement"
  ],
  "talent.tal_soulbinder_11.label": [
    "Сокращение восстановления классового ресурса",
    "Class resource recovery time reduction"
  ],
  "talent.tal_soulbinder_12.name": [
    "Вечный резонанс",
    "Eternal Resonance"
  ],
  "talent.tal_soulbinder_12.label": [
    "Сила эффекта классового ресурса",
    "Class resource effect strength"
  ],
  "pm.path_mage_reservoir.name": [
    "Резерв маны",
    "Mana Reserve"
  ],
  "pm.path_mage_focus.name": [
    "Концентрация",
    "Concentration"
  ],
  "pm.path_warrior_constitution.name": [
    "Закалка",
    "Hardening"
  ],
  "pm.path_warrior_precision.name": [
    "Владение оружием",
    "Weapon Proficiency"
  ],
  "pm.path_summoner_bond.name": [
    "Связь с питомцем",
    "Pet Bond"
  ],
  "pm.path_summoner_vitality.name": [
    "Стойкость призывателя",
    "Summoner's Resilience"
  ],
  "pm.spec_chaos.name": [
    "Сила хаоса",
    "Chaos Power"
  ],
  "pm.spec_oracle.name": [
    "Источник маны",
    "Mana Source"
  ],
  "pm.spec_pyro.name": [
    "Пламенный ритм",
    "Flame Rhythm"
  ],
  "pm.spec_frostseer.name": [
    "Ледяное спокойствие",
    "Icy Calm"
  ],
  "pm.spec_bloodsage.name": [
    "Крепость крови",
    "Blood Fortress"
  ],
  "pm.spec_guardian.name": [
    "Несокрушимость",
    "Invincibility"
  ],
  "pm.spec_ravager.name": [
    "Боевой ритм",
    "Combat Rhythm"
  ],
  "pm.spec_assassin.name": [
    "Точный клинок",
    "Precise Blade"
  ],
  "pm.spec_templar.name": [
    "Священная броня",
    "Sacred Armor"
  ],
  "pm.spec_ranger.name": [
    "Безошибочный выстрел",
    "Flawless Shot"
  ],
  "pm.spec_beast.name": [
    "Звериная мощь",
    "Beast Power"
  ],
  "pm.spec_spirit.name": [
    "Живая душа",
    "Living Soul"
  ],
  "pm.spec_dragonmaster.name": [
    "Драконья связь",
    "Dragon Bond"
  ],
  "pm.spec_wardenpet.name": [
    "Защита стаи",
    "Pack Guard"
  ],
  "pm.spec_soulbinder.name": [
    "Резерв душ",
    "Soul Reserve"
  ],
  "pm.legend_chaos.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_oracle.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_pyro.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_frostseer.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_bloodsage.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_guardian.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_ravager.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_assassin.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_templar.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_ranger.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_beast.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_spirit.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_dragonmaster.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_wardenpet.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "pm.legend_soulbinder.name": [
    "Мастерство специализации",
    "Specialization Mastery"
  ],
  "growth.race_shadow_0.name": [
    "Темная концентрация",
    "Dark Focus"
  ],
  "growth.race_shadow_1.name": [
    "Поток бездны",
    "Abyssal Flow"
  ],
  "growth.race_shadow_2.name": [
    "Кровавый обмен",
    "Blood Exchange"
  ],
  "growth.race_shadow_3.name": [
    "Сумеречный рефлекс",
    "Twilight Reflex"
  ],
  "growth.race_dawn_0.name": [
    "Светлая кровь",
    "Bright Blood"
  ],
  "growth.race_dawn_1.name": [
    "Источник света",
    "Source of Light"
  ],
  "growth.race_dawn_2.name": [
    "Священная стойкость",
    "Sacred Resilience"
  ],
  "growth.race_dawn_3.name": [
    "Внутреннее сияние",
    "Inner Radiance"
  ],
  "growth.race_wild_0.name": [
    "Проворство",
    "Agility"
  ],
  "growth.race_wild_1.name": [
    "Живительная роса",
    "Life Dew"
  ],
  "growth.race_wild_2.name": [
    "Дыхание леса",
    "Forest Breath"
  ],
  "growth.race_wild_3.name": [
    "Единение",
    "Unity"
  ],
  "growth.path_mage_0.name": [
    "Восстановление маны",
    "Mana Recovery"
  ],
  "growth.path_mage_1.name": [
    "Быстрое колдовство",
    "Quick Casting"
  ],
  "growth.path_mage_2.name": [
    "Магическое проникновение",
    "Magic Penetration"
  ],
  "growth.path_warrior_0.name": [
    "Боевой темп",
    "Combat Rhythm"
  ],
  "growth.path_warrior_1.name": [
    "Выносливость",
    "Endurance"
  ],
  "growth.path_warrior_2.name": [
    "Мастерство оружия",
    "Weapon Mastery"
  ],
  "growth.path_summoner_0.name": [
    "Общий ритм",
    "Shared Rhythm"
  ],
  "growth.path_summoner_1.name": [
    "Связь жизни",
    "Life Bond"
  ],
  "growth.path_summoner_2.name": [
    "Поток единства",
    "Unity Flow"
  ],
  "growth.spec_chaos_0.name": [
    "Разрушение защиты",
    "Break Defense"
  ],
  "growth.spec_oracle_0.name": [
    "Вечный источник",
    "Eternal Source"
  ],
  "growth.spec_pyro_0.name": [
    "Огненный ритм",
    "Fire Rhythm"
  ],
  "growth.spec_frostseer_0.name": [
    "Ледяная концентрация",
    "Frost Focus"
  ],
  "growth.spec_bloodsage_0.name": [
    "Кровавый круг",
    "Blood Circle"
  ],
  "growth.spec_guardian_0.name": [
    "Каменная кровь",
    "Stone Blood"
  ],
  "growth.spec_ravager_0.name": [
    "Бешеный темп",
    "Frenzied Tempo"
  ],
  "growth.spec_assassin_0.name": [
    "Танец клинков",
    "Blade Dance"
  ],
  "growth.spec_templar_0.name": [
    "Светлая стойкость",
    "Light's Resilience"
  ],
  "growth.spec_ranger_0.name": [
    "Быстрая тетива",
    "Quick Draw"
  ],
  "growth.spec_beast_0.name": [
    "Ритм охоты",
    "Hunt Rhythm"
  ],
  "growth.spec_spirit_0.name": [
    "Исцеляющая связь",
    "Healing Bond"
  ],
  "growth.spec_dragonmaster_0.name": [
    "Дыхание дракона",
    "Dragon Breath"
  ],
  "growth.spec_wardenpet_0.name": [
    "Жизнь стаи",
    "Pack Life"
  ],
  "growth.spec_soulbinder_0.name": [
    "Поток душ",
    "Soul Flow"
  ],
  "ui.label.0": [
    "DPS · Отчёт",
    "DPS · Report"
  ],
  "ui.label.1": [
    "Авто · ",
    "Auto · "
  ],
  "ui.label.2": [
    "Автобой: ",
    "Auto battle: "
  ],
  "ui.label.3": [
    "Автонавыки · ",
    "Auto skills · "
  ],
  "ui.label.4": [
    "Автоохота",
    "Auto hunt"
  ],
  "ui.label.5": [
    "Ауры арены · ",
    "Arena auras · "
  ],
  "ui.label.6": [
    "Бестиарий",
    "Bestiary"
  ],
  "ui.label.7": [
    "Биржа",
    "Exchange"
  ],
  "ui.label.8": [
    "В бой ›",
    "To battle ›"
  ],
  "ui.label.9": [
    "Вещи",
    "Gear"
  ],
  "ui.label.10": [
    "Виды",
    "Species"
  ],
  "ui.label.11": [
    "Войти",
    "Enter"
  ],
  "ui.label.12": [
    "Восстановить · 1 порошок",
    "Repair · 1 powder"
  ],
  "ui.label.13": [
    "Все 12 комплектов",
    "All 12 sets"
  ],
  "ui.label.14": [
    "Все комплекты",
    "All sets"
  ],
  "ui.label.15": [
    "Вставить",
    "Socket"
  ],
  "ui.label.16": [
    "Вся игровая справка",
    "Game guide"
  ],
  "ui.label.17": [
    "Выбрать",
    "Select"
  ],
  "ui.label.18": [
    "Выбрать для охоты",
    "Select for hunting"
  ],
  "ui.label.19": [
    "Выбрать обычные",
    "Select common"
  ],
  "ui.label.20": [
    "Где искать",
    "Where to find"
  ],
  "ui.label.21": [
    "Герой ›",
    "Hero ›"
  ],
  "ui.label.22": [
    "Далее",
    "Next"
  ],
  "ui.label.23": [
    "Дерево талантов",
    "Talent tree"
  ],
  "ui.label.24": [
    "Древний куб + защита",
    "Ancient cube + protection"
  ],
  "ui.label.25": [
    "Древний куб · ",
    "Ancient cube · "
  ],
  "ui.label.26": [
    "Журнал",
    "Journal"
  ],
  "ui.label.27": [
    "Журнал боя",
    "Combat log"
  ],
  "ui.label.28": [
    "Журнал событий",
    "Event log"
  ],
  "ui.label.29": [
    "Забрать",
    "Claim"
  ],
  "ui.label.30": [
    "Забрать 1",
    "Claim 1"
  ],
  "ui.label.31": [
    "Забрать 10",
    "Claim 10"
  ],
  "ui.label.32": [
    "Забрать все награды",
    "Claim all rewards"
  ],
  "ui.label.33": [
    "Забрать награду",
    "Claim reward"
  ],
  "ui.label.34": [
    "Закрыть",
    "Close"
  ],
  "ui.label.35": [
    "Закрыть ×",
    "Close ×"
  ],
  "ui.label.36": [
    "Зачаровать",
    "Enchant"
  ],
  "ui.label.37": [
    "Зеркало · ",
    "Mirror · "
  ],
  "ui.label.38": [
    "Знакомства · ",
    "Contacts · "
  ],
  "ui.label.39": [
    "Избранное",
    "Favorites"
  ],
  "ui.label.40": [
    "Извлечь",
    "Remove"
  ],
  "ui.label.41": [
    "Истории · ",
    "Stories · "
  ],
  "ui.label.42": [
    "Источники бонусов",
    "Bonus sources"
  ],
  "ui.label.43": [
    "К арене",
    "To arena"
  ],
  "ui.label.44": [
    "К вещам",
    "To gear"
  ],
  "ui.label.45": [
    "К герою",
    "To hero"
  ],
  "ui.label.46": [
    "К заданиям",
    "To quests"
  ],
  "ui.label.47": [
    "К книге",
    "To book"
  ],
  "ui.label.48": [
    "К моему месту",
    "To my rank"
  ],
  "ui.label.49": [
    "К охоте",
    "To hunting"
  ],
  "ui.label.50": [
    "К подземелью",
    "To dungeon"
  ],
  "ui.label.51": [
    "К разломам",
    "To rifts"
  ],
  "ui.label.52": [
    "Как работает пояс?",
    "How does the belt work?"
  ],
  "ui.label.53": [
    "Карта",
    "Map"
  ],
  "ui.label.54": [
    "Карта мира",
    "World map"
  ],
  "ui.label.55": [
    "Карты",
    "Cards"
  ],
  "ui.label.56": [
    "Книга · ",
    "Book · "
  ],
  "ui.label.57": [
    "Книга призывателя",
    "Summoner's book"
  ],
  "ui.label.58": [
    "Комплекты ",
    "Sets "
  ],
  "ui.label.59": [
    "Комплекты и именные свойства",
    "Sets and named effects"
  ],
  "ui.label.60": [
    "Кузница",
    "Forge"
  ],
  "ui.label.61": [
    "Купить · ",
    "Buy · "
  ],
  "ui.label.62": [
    "Купить за ",
    "Buy for "
  ],
  "ui.label.63": [
    "Материалы",
    "Materials"
  ],
  "ui.label.64": [
    "Мировой чат",
    "World chat"
  ],
  "ui.label.65": [
    "Мои карты",
    "My cards"
  ],
  "ui.label.66": [
    "Мои места · ",
    "My ranks · "
  ],
  "ui.label.67": [
    "Мои питомцы",
    "My pets"
  ],
  "ui.label.68": [
    "На охоту",
    "Hunt"
  ],
  "ui.label.69": [
    "На склад",
    "To storage"
  ],
  "ui.label.70": [
    "Назад",
    "Back"
  ],
  "ui.label.71": [
    "Начать офлайн-охоту",
    "Start offline hunt"
  ],
  "ui.label.72": [
    "Обменять",
    "Exchange"
  ],
  "ui.label.73": [
    "Обменять ",
    "Exchange "
  ],
  "ui.label.74": [
    "Обменять на зачарованный сундук · 24 пыли",
    "Exchange for enchanted chest · 24 dust"
  ],
  "ui.label.75": [
    "Объединить",
    "Combine"
  ],
  "ui.label.76": [
    "Оставить прежнее",
    "Keep original"
  ],
  "ui.label.77": [
    "Остановить офлайн-охоту",
    "Stop offline hunt"
  ],
  "ui.label.78": [
    "Открыть",
    "Open"
  ],
  "ui.label.79": [
    "Открыть ×",
    "Open ×"
  ],
  "ui.label.80": [
    "Открыть разлом",
    "Open rift"
  ],
  "ui.label.81": [
    "Открыть сравнение",
    "Open comparison"
  ],
  "ui.label.82": [
    "Открыть сундук",
    "Open chest"
  ],
  "ui.label.83": [
    "Отпустить",
    "Release"
  ],
  "ui.label.84": [
    "Отступить",
    "Retreat"
  ],
  "ui.label.85": [
    "Офлайн: ",
    "Offline: "
  ],
  "ui.label.86": [
    "Перенести",
    "Transfer"
  ],
  "ui.label.87": [
    "Питомцы: ",
    "Pets: "
  ],
  "ui.label.88": [
    "Повтор",
    "Repeat"
  ],
  "ui.label.89": [
    "Повтор: ",
    "Repeat: "
  ],
  "ui.label.90": [
    "Повысить качество",
    "Improve quality"
  ],
  "ui.label.91": [
    "Подробнее о механике",
    "About this mechanic"
  ],
  "ui.label.92": [
    "Подтвердить перековку",
    "Confirm reforging"
  ],
  "ui.label.93": [
    "Покинуть",
    "Leave"
  ],
  "ui.label.94": [
    "Покинуть разлом",
    "Leave rift"
  ],
  "ui.label.95": [
    "Положить 1",
    "Deposit 1"
  ],
  "ui.label.96": [
    "Положить 10",
    "Deposit 10"
  ],
  "ui.label.97": [
    "Последние сделки",
    "Recent trades"
  ],
  "ui.label.98": [
    "Последний бой · DPS ",
    "Last fight · DPS "
  ],
  "ui.label.99": [
    "Пояс",
    "Belt"
  ],
  "ui.label.100": [
    "Пояс ",
    "Belt "
  ],
  "ui.label.101": [
    "Пояс питомцев",
    "Pet belt"
  ],
  "ui.label.102": [
    "Предложения",
    "Offers"
  ],
  "ui.label.103": [
    "Принять",
    "Accept"
  ],
  "ui.label.104": [
    "Принять снова",
    "Accept again"
  ],
  "ui.label.105": [
    "Приручить",
    "Tame"
  ],
  "ui.label.106": [
    "Пробуждение",
    "Awakening"
  ],
  "ui.label.107": [
    "Продать · ",
    "Sell · "
  ],
  "ui.label.108": [
    "Продать за ",
    "Sell for "
  ],
  "ui.label.109": [
    "Продолжить",
    "Continue"
  ],
  "ui.label.110": [
    "Пропустить",
    "Skip"
  ],
  "ui.label.111": [
    "Разломы",
    "Rifts"
  ],
  "ui.label.112": [
    "Разобрать",
    "Salvage"
  ],
  "ui.label.113": [
    "С защитой",
    "With protection"
  ],
  "ui.label.114": [
    "С защитой · 1 порошок",
    "Protected · 1 powder"
  ],
  "ui.label.115": [
    "Сброс",
    "Reset"
  ],
  "ui.label.116": [
    "Сброс талантов · вернуть ",
    "Reset talents · refund "
  ],
  "ui.label.117": [
    "Сбросить",
    "Reset"
  ],
  "ui.label.118": [
    "Сбросить серию",
    "Reset series"
  ],
  "ui.label.119": [
    "Сведения",
    "Details"
  ],
  "ui.label.120": [
    "Сведения о боссе",
    "Boss details"
  ],
  "ui.label.121": [
    "Снять",
    "Unequip"
  ],
  "ui.label.122": [
    "Снять ауру",
    "Unequip aura"
  ],
  "ui.label.123": [
    "Снять выбор",
    "Clear selection"
  ],
  "ui.label.124": [
    "Создать",
    "Create"
  ],
  "ui.label.125": [
    "Сравнение · ",
    "Comparison · "
  ],
  "ui.label.126": [
    "Сравнение моих питомцев",
    "Compare my pets"
  ],
  "ui.label.127": [
    "Сразиться",
    "Fight"
  ],
  "ui.label.128": [
    "Статистика боя",
    "Combat statistics"
  ],
  "ui.label.129": [
    "Строка ",
    "Line "
  ],
  "ui.label.130": [
    "Сумка ↓",
    "Bag ↓"
  ],
  "ui.label.131": [
    "Топ",
    "Top"
  ],
  "ui.label.132": [
    "Торговец",
    "Merchant"
  ],
  "ui.label.133": [
    "Улучшить · ",
    "Upgrade · "
  ],
  "ui.label.134": [
    "Улучшить до ",
    "Upgrade to "
  ],
  "ui.label.135": [
    "Что значат параметры?",
    "What do the stats mean?"
  ],
  "ui.label.136": [
    "Эволюционировать",
    "Evolve"
  ],
  "ui.label.137": [
    "Эволюция / заточка",
    "Evolution / enhancement"
  ],
  "ui.label.138": [
    "Эхо",
    "Echo"
  ],
  "ui.label.139": [
    "‹ Назад",
    "‹ Back"
  ],
  "ui.label.140": [
    "‹ Предмет",
    "‹ Item"
  ],
  "ui.label.141": [
    "EXP / JP / золото",
    "EXP / JP / gold"
  ],
  "ui.label.142": [
    "Активный бонус карты",
    "Active card bonus"
  ],
  "ui.label.143": [
    "Атака вида",
    "Species attack"
  ],
  "ui.label.144": [
    "Атака питомца до защиты и крита",
    "Pet attack before mitigation and crit"
  ],
  "ui.label.145": [
    "Атака с усилением героя",
    "Attack with hero bonus"
  ],
  "ui.label.146": [
    "Аукцион NPC",
    "NPC auction"
  ],
  "ui.label.147": [
    "Базовая атака",
    "Base attack"
  ],
  "ui.label.148": [
    "Базовая атака питомца",
    "Base pet attack"
  ],
  "ui.label.149": [
    "Бонус · ",
    "Bonus · "
  ],
  "ui.label.150": [
    "Броня при призыве",
    "Armor when summoned"
  ],
  "ui.label.151": [
    "В поясе (60%)",
    "In belt (60%)"
  ],
  "ui.label.152": [
    "В сумке",
    "In bag"
  ],
  "ui.label.153": [
    "Единство · ",
    "Unity · "
  ],
  "ui.label.154": [
    "Единство в поясе",
    "Belt unity"
  ],
  "ui.label.155": [
    "Единство при призыве",
    "Summoned unity"
  ],
  "ui.label.156": [
    "Золото",
    "Gold"
  ],
  "ui.label.157": [
    "Интервал",
    "Interval"
  ],
  "ui.label.158": [
    "Интервал обычных атак",
    "Basic attack interval"
  ],
  "ui.label.159": [
    "Камень души",
    "Soul stone"
  ],
  "ui.label.160": [
    "Карта босса",
    "Boss card"
  ],
  "ui.label.161": [
    "Ключ за прохождение",
    "Key on clear"
  ],
  "ui.label.162": [
    "Ключ: ",
    "Key: "
  ],
  "ui.label.163": [
    "Комнат",
    "Rooms"
  ],
  "ui.label.164": [
    "Кристаллы",
    "Crystals"
  ],
  "ui.label.165": [
    "Куб атаки",
    "Attack cube"
  ],
  "ui.label.166": [
    "Куб защиты / зелье",
    "Defense cube / potion"
  ],
  "ui.label.167": [
    "Куб навыков / карта навыка",
    "Skill cube / skill card"
  ],
  "ui.label.168": [
    "Множитель силы навыка",
    "Skill power multiplier"
  ],
  "ui.label.169": [
    "Навык",
    "Skill"
  ],
  "ui.label.170": [
    "Опыт",
    "Experience"
  ],
  "ui.label.171": [
    "Опыт до следующего уровня",
    "XP until next level"
  ],
  "ui.label.172": [
    "Оружие / броня",
    "Weapon / armor"
  ],
  "ui.label.173": [
    "Осталось у торговца",
    "Merchant stock"
  ],
  "ui.label.174": [
    "Перезарядка",
    "Cooldown"
  ],
  "ui.label.175": [
    "Постоянный бонус карты",
    "Permanent card bonus"
  ],
  "ui.label.176": [
    "Предел стадии / героя",
    "Stage / hero level cap"
  ],
  "ui.label.177": [
    "Призван (100%)",
    "Summoned (100%)"
  ],
  "ui.label.178": [
    "Приручение · базовое",
    "Taming · base"
  ],
  "ui.label.179": [
    "Приручение после победы",
    "Taming after victory"
  ],
  "ui.label.180": [
    "Пройдено",
    "Cleared"
  ],
  "ui.label.181": [
    "Пустая карта питомца",
    "Empty pet card"
  ],
  "ui.label.182": [
    "С твоим мастерством ",
    "With your mastery "
  ],
  "ui.label.183": [
    "Сила / навык / единство",
    "Power / skill / unity"
  ],
  "ui.label.184": [
    "Следующая эволюция",
    "Next evolution"
  ],
  "ui.label.185": [
    "Следующий постоянный бонус",
    "Next permanent bonus"
  ],
  "ui.label.186": [
    "Условия покупки",
    "Purchase requirements"
  ],
  "ui.label.187": [
    "Шанс выпадения",
    "Drop chance"
  ],
  "ui.label.188": [
    "Шанс карты за победу",
    "Card drop chance per victory"
  ],
  "ui.label.189": [
    "Экипировка",
    "Equipment"
  ],
  "ui.label.190": [
    "Атака",
    "Attack"
  ],
  "ui.label.191": [
    "Защита",
    "Defense"
  ],
  "ui.label.192": [
    "Лечение",
    "Healing"
  ],
  "ui.label.193": [
    "Обычный",
    "Common"
  ],
  "ui.label.194": [
    "Одарённый",
    "Gifted"
  ],
  "ui.label.195": [
    "Пробуждённый",
    "Awakened"
  ],
  "ui.label.196": [
    "Совершенный",
    "Perfect"
  ],
  "ui.label.197": [
    "Предыдущая страница",
    "Previous page"
  ],
  "ui.label.198": [
    "Следующая страница",
    "Next page"
  ],
  "ui.label.199": [
    "Бонус точности",
    "Accuracy bonus"
  ],
  "ui.label.200": [
    "Макс. HP",
    "Max HP"
  ],
  "ui.label.201": [
    "Макс. MP",
    "Max MP"
  ],
  "ui.label.202": [
    "Урон питомца",
    "Pet damage"
  ],
  "ui.label.203": [
    "Точность",
    "Accuracy"
  ],
  "ui.label.204": [
    "Скорость колдовства",
    "Cast speed"
  ],
  "ui.label.205": [
    "Скорость атаки",
    "Attack speed"
  ],
  "ui.label.206": [
    "Сопротивление",
    "Resistance"
  ],
  "ui.label.207": [
    "Восстановление HP",
    "HP regeneration"
  ],
  "ui.label.208": [
    "Восстановление MP",
    "MP regeneration"
  ],
  "ui.label.209": [
    "Снижение обычного урона",
    "Basic damage reduction"
  ],
  "ui.label.210": [
    "Вампиризм",
    "Life steal"
  ],
  "ui.label.211": [
    "Усиление лечения",
    "Healing boost"
  ],
  "ui.label.212": [
    "Магическое проникновение",
    "Magic penetration"
  ],
  "ui.label.213": [
    "Прямой урон",
    "Direct damage"
  ],
  "ui.label.214": [
    "Авто: ",
    "Auto: "
  ],
  "ui.label.215": [
    "Ручной: ",
    "Manual: "
  ],
  "ui.label.216": [
    "Базовый эффект (авто): ",
    "Base effect (auto): "
  ],
  "ui.label.217": [
    "Инстинкт",
    "Instinct"
  ],
  "ui.label.218": [
    "Пассивный",
    "Passive"
  ],
  "ui.label.219": [
    "Только в основном призыве.",
    "Primary summon only."
  ],
  "ui.label.220": [
    "Цель: ",
    "Target: "
  ],
  "ui.label.221": [
    " · побед: ",
    " · victories: "
  ],
  "ui.label.222": [
    "Вид",
    "Species"
  ],
  "ui.label.223": [
    "Качество",
    "Quality"
  ],
  "ui.label.224": [
    "На складе",
    "In storage"
  ],
  "ui.label.225": [
    "Пояс и резерв не атакуют. Значения урона до защиты врага и крита.",
    "Belt and reserve pets do not attack. Damage shown before enemy mitigation and crit."
  ],
  "pet.ui.cd": [
    "{n} с",
    "{n}s"
  ],
  "pet.ui.autoCd": [
    "{n} с (авто)",
    "{n}s (auto)"
  ],
  "pet.ui.manualCd": [
    "{n} с (ручной)",
    "{n}s (manual)"
  ],
  "pet.ui.strike": [
    "Удар {n} до защиты и крита; кровотечение 4 с, {dot} урона за каждую секунду кровотечения.",
    "Strike for {n} before mitigation and crit; bleed for 4s, {dot} damage each second."
  ],
  "pet.ui.shield": [
    "Щит до {n} ед. прочности на 5 с. Обновляет, но не суммирует щит.",
    "Shield up to {n} strength for 5s. Refreshes, but does not stack."
  ],
  "pet.ui.heal": [
    "Лечит до {n} здоровья, не выше максимума.",
    "Heals up to {n} HP, capped by maximum HP."
  ],
  "ui.label.226": [
    "HP от максимума в секунду",
    "Max HP per second"
  ],
  "ui.label.227": [
    "MP от максимума в секунду",
    "Max MP per second"
  ],
  "ui.label.228": [
    "HP от максимума в секунду с питомцем",
    "Max HP per second with pet"
  ],
  "ui.label.229": [
    "Возврат здоровья за прямые попадания героя",
    "Healing from hero direct hits"
  ],
  "ui.label.230": [
    "Защита от обычных ударов",
    "Basic hit guard"
  ],
  "ui.label.231": [
    "Сила собственного лечения",
    "Self-healing power"
  ],
  "ui.label.232": [
    "Сила питомца",
    "Pet power"
  ],
  "ui.label.233": [
    "Игнорирование сопротивления",
    "Resistance penetration"
  ],
  "ui.label.234": [
    "Сила прямых атак героя",
    "Hero direct attack power"
  ],
  "ui.label.235": [
    "Улучшить ",
    "Upgrade "
  ],
  "ui.label.236": [
    "Шансы и гарантия",
    "Chances and guarantee"
  ],
  "ui.label.237": [
    "Сундук выпадает за победы над подходящими по уровню врагами, элитой, боссами, в подземельях, редких событиях и разломах.",
    "Chests drop from level-appropriate enemies, elites, bosses, dungeons, rare encounters and rifts."
  ],
  "ui.label.238": [
    "Бой на паузе · время боя остановлено.",
    "Battle paused · combat time stopped."
  ],
  "ui.label.239": [
    "Питомцы",
    "Pets"
  ],
  "ui.label.240": [
    "Попадание",
    "Hit"
  ],
  "ui.label.241": [
    "Уклонение",
    "Dodge"
  ],
  "ui.label.242": [
    "Активная",
    "Active"
  ],
  "ui.label.243": [
    "Активный бонус",
    "Active bonus"
  ],
  "ui.label.244": [
    "Бонусы коллекции",
    "Collection bonuses"
  ],
  "ui.label.245": [
    "Нет карт в этой категории.",
    "No cards in this category."
  ],
  "ui.label.246": [
    "Постоянный бонус",
    "Permanent bonus"
  ],
  "ui.label.247": [
    "Развитие карты",
    "Card progression"
  ],
  "ui.label.248": [
    "Сначала получи карту. Для ранга V потребуется ещё 18 копий.",
    "Obtain the card first. Rank V requires 18 additional copies."
  ],
  "ui.label.249": [
    "Получение",
    "Acquisition"
  ],
  "ui.label.250": [
    "Гарантия отключена на максимальном ранге.",
    "Guarantee is disabled at maximum rank."
  ],
  "ui.label.251": [
    "Комплект",
    "Set"
  ],
  "ui.label.252": [
    "Выбери одну награду",
    "Choose one reward"
  ],
  "ui.label.253": [
    "Готовы к сдаче",
    "Ready to claim"
  ],
  "ui.label.254": [
    "Останови охоту, чтобы забрать награды.",
    "Stop hunting to claim rewards."
  ],
  "ui.label.255": [
    "Открой задание и выбери награду.",
    "Open the quest and choose a reward."
  ],
  "ui.label.256": [
    "Готовых заданий пока нет.",
    "No quests ready to claim."
  ],
  "ui.label.257": [
    "Текущих заданий нет.",
    "No active quests."
  ],
  "ui.label.258": [
    "Награды за репутацию",
    "Reputation rewards"
  ],
  "ui.label.259": [
    "Репутацию дают задания, первые победы над боссами, первые прохождения и первые сдачи каждого контракта.",
    "Reputation comes from quests, first boss victories, first clears and first completion of each contract."
  ],
  "ui.label.260": [
    "У торговца откроется региональный товар.",
    "A regional item unlocks at the merchant."
  ],
  "ui.label.261": [
    "Коллекция титулов",
    "Title collection"
  ],
  "ui.label.262": [
    "Выбери один титул вне боя и автоохоты.",
    "Choose one title outside combat and auto hunting."
  ],
  "ui.label.263": [
    "Активен",
    "Active"
  ],
  "ui.label.264": [
    "Нет титулов с такими фильтрами.",
    "No titles match these filters."
  ],
  "ui.label.265": [
    "Заданий к сдаче",
    "Quests ready"
  ],
  "ui.label.266": [
    "Наград ранга",
    "Rank rewards"
  ],
  "ui.label.267": [
    "Контрактов города",
    "City contracts"
  ],
  "ui.label.268": [
    "Городские награды",
    "City rewards"
  ],
  "ui.label.269": [
    "История ценных городских наград",
    "Valuable city reward history"
  ],
  "ui.label.270": [
    "Нет противников.",
    "No enemies."
  ],
  "ui.label.271": [
    "А",
    "A"
  ],
  "ui.label.272": [
    "Первым сработает верхний доступный навык. В Разломах действует этот профиль. У офлайн-охоты свой список. Для арены выбери PvP и включи авто.",
    "The first available skill in the list triggers first. Rifts use this profile. Offline hunting has its own list. For the arena, select PvP and enable auto."
  ],
  "ui.label.273": [
    "Общие ограничения эффектов",
    "Shared effect limits"
  ],
  "ui.label.274": [
    "Суммарные пределы: до +12% урона героя до защиты, до +16% урона питомца до защиты, до −12% входящего урона после щита. Добавочные попадания учитываются отдельно и повторно навыки не запускают.",
    "Combined limits: up to +12% hero damage before mitigation, +16% pet damage before mitigation, and −12% incoming damage after shields. Extra hits are counted separately and cannot trigger skills again."
  ],
  "ui.label.275": [
    "Сравнение с надетым",
    "Compare with equipped"
  ],
  "ui.label.276": [
    "Защищено",
    "Protected"
  ],
  "ui.label.277": [
    "Надето",
    "Equipped"
  ],
  "ui.label.278": [
    "Предметов нет.",
    "No items."
  ],
  "ui.label.279": [
    "Шансы крыльев",
    "Wing drop chances"
  ],
  "ui.label.280": [
    "История редкой добычи",
    "Rare loot history"
  ],
  "ui.label.281": [
    "Эхо древних",
    "Echo of the Ancients"
  ],
  "ui.label.282": [
    "Второй питомец",
    "Second pet"
  ],
  "ui.label.283": [
    "Особое умение · восстановление 18 с.",
    "Special skill · 18s cooldown."
  ],
  "ui.label.284": [
    "Качество определяет дополнительные навыки. Стадия эволюции и редкость вида учитываются отдельно.",
    "Quality determines extra skills. Evolution stage and species rarity are separate."
  ],
  "ui.label.285": [
    "Особая добыча",
    "Special loot"
  ],
  "ui.label.286": [
    "Карты повышенного качества",
    "Higher-quality cards"
  ],
  "ui.label.287": [
    "Качество карты можно выбрать перед приручением.",
    "Card quality can be selected before taming."
  ],
  "ui.label.288": [
    "Сохранение недоступно. Экспортируй прогресс.",
    "Saving unavailable. Export your progress."
  ],
  "ui.label.289": [
    "✓ Офлайн-охота сохранена · до 2 ч",
    "✓ Offline hunt saved · up to 2h"
  ],
  "ui.label.290": [
    "После подтверждения игру можно закрыть.",
    "You can close the game after confirming."
  ],
  "ui.label.291": [
    "Цена",
    "Price"
  ],
  "ui.label.292": [
    "Твой баланс",
    "Your balance"
  ],
  "ui.label.293": [
    "Этот товар нельзя купить.",
    "This item cannot be purchased."
  ],
  "ui.label.294": [
    "Покупка недоступна во время боя или подземелья.",
    "Purchases are unavailable during combat or dungeons."
  ],
  "ui.label.295": [
    "Недостаточно валюты.",
    "Insufficient currency."
  ],
  "ui.label.296": [
    "Засчитываются разные надетые исправные слоты одного семейства. Бонусы 2/4/6 складываются. Атака и HP до общих множителей; защита учитывается и в сопротивлении.",
    "Different equipped, intact slots of the same family count. Bonuses at 2/4/6 stack. Attack and HP are before global multipliers; defense also contributes to resistance."
  ],
  "ui.label.297": [
    "Нет надетых частей комплекта.",
    "No equipped set pieces."
  ],
  "ui.label.298": [
    "Только пока вещь надета и исправна.",
    "Only while equipped and intact."
  ],
  "ui.label.299": [
    "Комплекты и особые эффекты",
    "Sets and special effects"
  ],
  "ui.label.300": [
    "Вклад каждого источника рассчитан последовательно через игровые формулы. Множители и округления уже учтены; порядок показан ниже.",
    "Each source's contribution is computed sequentially with the game formulas, including multipliers and rounding. Order shown below."
  ],
  "ui.label.301": [
    "Питомец больше недоступен.",
    "Pet no longer available."
  ],
  "ui.label.302": [
    "Если поместить в пояс",
    "If placed in belt"
  ],
  "ui.label.303": [
    "Предпросмотр, не меняет роль. Для замены сначала освободи слот.",
    "Preview only; role remains unchanged. Free a slot before replacing."
  ],
  "ui.label.304": [
    "Пояс пока закрыт.",
    "Belt is locked."
  ],
  "ui.label.305": [
    "Развитие",
    "Progression"
  ],
  "ui.label.306": [
    "Единство",
    "Unity"
  ],
  "ui.label.307": [
    "Откроется на 3-м уровне.",
    "Unlocks at level 3."
  ],
  "ui.label.308": [
    "Боевые параметры при призыве",
    "Combat stats when summoned"
  ],
  "ui.label.309": [
    "Добровольный бой, обычная добыча и бонус.",
    "Optional fight, normal loot and bonus."
  ],
  "ui.label.310": [
    "500 виртуальных игроков · офлайн",
    "500 virtual players · offline"
  ],
  "ui.label.311": [
    "500 виртуальных персонажей + GM · офлайн",
    "500 virtual characters + GM · offline"
  ],
  "ui.label.312": [
    "Настройки чата и правила",
    "Chat settings and rules"
  ],
  "ui.label.313": [
    "Виртуальные собеседники. Сообщения остаются на устройстве. История до 144 сообщений. Для ответа нажми на ник или введи @ник. Диалог длится до 10 минут. ГМ иногда даёт советы.",
    "Virtual conversation partners. Messages stay on your device. History up to 144 messages. Tap a nickname or type @name to reply. Conversations last up to 10 minutes. The GM sometimes gives advice."
  ],
  "ui.label.314": [
    "@ник · интервал 15 секунд",
    "@name · 15-second interval"
  ],
  "ui.label.315": [
    "Чат выключен. Новые реплики не создаются.",
    "Chat disabled. No new messages are generated."
  ],
  "ui.label.316": [
    "Пока нет сообщений.",
    "No messages yet."
  ],
  "ui.label.317": [
    "Победи шесть Владык предыдущей ступени.",
    "Defeat all six Lords of the previous tier."
  ],
  "ui.label.318": [
    "По порядку",
    "In order"
  ],
  "ui.label.319": [
    "Модификатор боя",
    "Battle modifier"
  ],
  "ui.label.320": [
    "Добыча",
    "Loot"
  ],
  "ui.label.321": [
    "При первой победе — предмет; при повторной охоте возможна добыча этого слота.",
    "First victory grants an item; repeat hunts may drop gear for this slot."
  ],
  "ui.label.322": [
    "Коллекция Владык",
    "Lords collection"
  ],
  "ui.label.323": [
    "Особенность Владыки",
    "Lord's trait"
  ],
  "ui.label.324": [
    "Награды",
    "Rewards"
  ],
  "ui.label.325": [
    "Победи всех Владык первой ступени, чтобы открыть Бездну.",
    "Defeat all first-tier Lords to unlock the Abyss."
  ],
  "ui.label.326": [
    "Следующий этаж",
    "Next floor"
  ],
  "ui.label.327": [
    "Личный рекорд",
    "Personal best"
  ],
  "ui.label.328": [
    "Действует в этом бою. Награды за этажи: кристаллы, золото и JP.",
    "Applies during this battle. Floor rewards: crystals, gold and JP."
  ],
  "ui.label.329": [
    "Надень легендарную или мифическую вещь.",
    "Equip a legendary or mythic item."
  ],
  "ui.label.330": [
    "Нет экипированных предметов питомцев.",
    "No equipped pet gear."
  ],
  "ui.label.331": [
    "Древние кубы",
    "Ancient cubes"
  ],
  "ui.label.332": [
    "5 за свойство",
    "5 per property"
  ],
  "ui.label.333": [
    "Герой",
    "Hero"
  ],
  "ui.label.334": [
    "Как работает пробуждение",
    "How awakening works"
  ],
  "ui.label.335": [
    "Эффекты действуют в боях Вечности. До трёх каждого вида на владельца. Одинаковые предметы питомцев делят свойство. Защита питомца работает у основного спутника.",
    "Effects apply in Eternity battles. Up to three of each type per owner. Identical pet items share the property. Pet protection works for the primary companion."
  ],
  "ui.label.336": [
    "Не хватает древних кубов.",
    "Not enough ancient cubes."
  ],
  "ui.label.337": [
    "Стоимость: 5",
    "Cost: 5"
  ],
  "ui.label.338": [
    "Выбрать свойство",
    "Choose property"
  ],
  "ui.label.339": [
    "Достигни 150 уровня и пройди «Испытание вечности».",
    "Reach level 150 and clear the Trial of Eternity."
  ],
  "ui.label.340": [
    "Испытания продолжаются только в игре. Победы и бои сохраняются.",
    "Trials continue only while playing. Victories and battles are saved."
  ],
  "ui.label.341": [
    "Останови автоматическую охоту.",
    "Stop auto hunting."
  ],
  "ui.label.342": [
    "Владыки Вечности",
    "Lords of Eternity"
  ],
  "ui.label.343": [
    "Карты существ",
    "Creature cards"
  ],
  "ui.label.344": [
    "Нет пустых карт.",
    "No empty cards."
  ],
  "ui.label.345": [
    "Качество карты влияет на таланты. Редкость относится к виду.",
    "Card quality affects talents. Rarity refers to the species."
  ],
  "ui.label.346": [
    "Карты навыков",
    "Skill cards"
  ],
  "ui.label.347": [
    "В этой категории пока нет карт.",
    "No cards in this category yet."
  ],
  "ui.label.348": [
    "С",
    "B"
  ],
  "ui.label.349": [
    "Камни душ",
    "Soul stones"
  ],
  "ui.label.350": [
    "Шанс камня за победу — 12%. Все типы с ур. 10 врага; качества открываются по уровню врага.",
    "Stone drop chance per victory — 12%. All types unlock at enemy level 10; qualities unlock by enemy level."
  ],
  "ui.label.351": [
    "Перенос заточки на этот предмет",
    "Transfer enhancement to this item"
  ],
  "ui.label.352": [
    "Нет подходящего донора. Нужен запасной исправный предмет той же группы кузницы и слота с заточкой.",
    "No suitable donor. Requires a spare intact enhanced item of the same forge group and slot."
  ],
  "ui.label.353": [
    "Разбор экипировки",
    "Salvage equipment"
  ],
  "ui.label.354": [
    "Только обычные запасные предметы без заточки, камней, улучшений, свойств и защиты. Вещь уничтожается, золото не начисляется.",
    "Only spare normal gear without enhancement, stones, upgrades, properties or protection. The item is destroyed and grants no gold."
  ],
  "ui.label.355": [
    "Этот предмет защищён от разбора или не подходит.",
    "This item is protected from salvage or unsuitable."
  ],
  "ui.label.356": [
    "Предмет повреждён, бонусы не действуют.",
    "Item damaged; bonuses do not apply."
  ],
  "ui.label.357": [
    "Риск повреждения предмета",
    "Risk of item damage"
  ],
  "ui.label.358": [
    "Шанс заточки",
    "Enhancement chance"
  ],
  "ui.label.359": [
    "Стоимость",
    "Cost"
  ],
  "ui.label.360": [
    "Подробный расчёт",
    "Detailed calculation"
  ],
  "ui.label.361": [
    "Бонусы новых свойств и новых комплектов складываются до общего предела каждой характеристики.",
    "Bonuses from new properties and sets stack up to each stat's shared cap."
  ],
  "ui.label.362": [
    "Дополнительные свойства экипировки",
    "Additional equipment properties"
  ],
  "ui.label.363": [
    "Показан вклад до расовых и классовых множителей и общего округления.",
    "Contribution before racial and class multipliers and overall rounding."
  ],
  "ui.label.364": [
    "Боевые параметры",
    "Combat stats"
  ],
  "ui.label.365": [
    "Точность не повышает попадание выше 100%. Скорости не влияют на питомца и откат навыков.",
    "Accuracy cannot increase hit chance above 100%. Speed does not affect pets or skill cooldowns."
  ],
  "ui.label.366": [
    "Свойства",
    "Properties"
  ],
  "ui.label.367": [
    "Дополнительные свойства",
    "Additional properties"
  ],
  "ui.label.368": [
    "Нет дополнительных свойств",
    "No additional properties"
  ],
  "ui.label.369": [
    "Предмет повреждён: бонусы отключены.",
    "Item damaged: bonuses disabled."
  ],
  "ui.label.370": [
    "Влияние на героя",
    "Effect on hero"
  ],
  "ui.label.371": [
    "Этот предмет уже надет.",
    "This item is already equipped."
  ],
  "ui.label.372": [
    "Сравнение полного эффекта недоступно: предмет повреждён или не подходит по уровню.",
    "Full comparison unavailable: item damaged or level requirement not met."
  ],
  "ui.label.373": [
    "Если надеть · итог героя",
    "If equipped · hero totals"
  ],
  "ui.label.374": [
    "Характеристики героя не изменятся.",
    "Hero stats will not change."
  ],
  "ui.label.375": [
    "Итог с лимитами. Условные эффекты показаны отдельно.",
    "Totals with caps. Conditional effects are shown separately."
  ],
  "ui.label.376": [
    "Пробуждение открывается с заточки +10.",
    "Awakening unlocks at enhancement +10."
  ],
  "ui.label.377": [
    "Восстанови предмет.",
    "Repair the item."
  ],
  "ui.label.378": [
    "Выбрать нужное свойство",
    "Choose a desired property"
  ],
  "ui.label.379": [
    "Высокое качество, минимальное значение диапазона.",
    "High quality, minimum roll in range."
  ],
  "ui.label.380": [
    "Уникальный эффект",
    "Unique effect"
  ],
  "ui.label.381": [
    "Сравнение условных эффектов",
    "Compare conditional effects"
  ],
  "ui.label.382": [
    "Эти эффекты зависят от боя и не входят в постоянные характеристики.",
    "These effects depend on combat and are excluded from permanent stats."
  ],
  "ui.label.383": [
    "Предложение кузнеца",
    "Forge offer"
  ],
  "ui.label.384": [
    "Цена уже уплачена. Отказ сохранит старые свойства.",
    "Cost already paid. Declining retains the old properties."
  ],
  "ui.label.385": [
    "Сейчас",
    "Current"
  ],
  "ui.label.386": [
    "Сначала заверши пробуждение в кузнице.",
    "Finish awakening at the forge first."
  ],
  "ui.label.387": [
    "У предмета нет случайных свойств. Заточка и улучшение доступны отдельно.",
    "This item has no random properties. Enhancement and upgrades are available separately."
  ],
  "ui.label.388": [
    "Прежние свойства останутся до принятия нового набора.",
    "Old properties remain until the new set is accepted."
  ],
  "ui.label.389": [
    "Направление",
    "Direction"
  ],
  "ui.label.390": [
    "72% попыток направлены в выбранную группу, пока есть подходящие свойства.",
    "72% of attempts target the selected group while eligible properties remain."
  ],
  "ui.label.391": [
    "Оплата за попытку. Результат можно отклонить. Камни, заточка, пробуждение и особые эффекты сохраняются.",
    "Pay per attempt. Result can be declined. Stones, enhancement, awakening and unique effects are preserved."
  ],
  "ui.label.392": [
    "Сейчас недоступно. Проверь закрепления и направление.",
    "Unavailable now. Check locks and direction."
  ],
  "ui.label.393": [
    "открыто",
    "unlocked"
  ],
  "ui.label.394": [
    "● Герой · ✓ Босс · 🔒 Закрыто · от 180% — входы",
    "● Hero · ✓ Boss · 🔒 Locked · zoom to 180%+ for entrances"
  ],
  "ui.label.395": [
    "Охота",
    "Hunt"
  ],
  "ui.label.396": [
    "Монстры региона",
    "Region monsters"
  ],
  "ui.label.397": [
    "Город",
    "City"
  ],
  "ui.label.398": [
    "Сундуки · базовый шанс",
    "Chests · base chance"
  ],
  "ui.label.399": [
    "Нет пустых карт этого существа.",
    "No empty cards for this creature."
  ],
  "ui.label.400": [
    "Будет израсходована:",
    "Will consume:"
  ],
  "ui.label.401": [
    "АТК",
    "ATK"
  ],
  "ui.label.402": [
    "Ур.",
    "Lv."
  ],
  "ui.label.403": [
    "Добыча и шансы",
    "Loot and chances"
  ],
  "ui.label.404": [
    "В работе",
    "In progress"
  ],
  "ui.label.405": [
    "Задания откроются вместе с регионом.",
    "Quests unlock with the region."
  ],
  "ui.label.406": [
    "Выбери контракт. Награду можно забрать здесь после выполнения.",
    "Choose a contract. Claim your reward here when it is complete."
  ],
  "ui.label.407": [
    "Продано",
    "Sold"
  ],
  "ui.label.408": [
    "Заказы покупателей",
    "Buyer orders"
  ],
  "ui.label.409": [
    "Оплата сразу · 1 продажа на заказ за цикл",
    "Instant payment · 1 sale per order per cycle"
  ],
  "ui.label.410": [
    "Пока нет завершённых боёв.",
    "No completed battles yet."
  ],
  "ui.label.411": [
    "Завершённые автобои за сеанс с последнего сброса.",
    "Auto-battles completed in this session since the last reset."
  ],
  "ui.label.412": [
    "Источники урона",
    "Damage sources"
  ],
  "ui.label.413": [
    "Показаны только существа, которыми ты владеешь сейчас, а не история приручений.",
    "Only creatures you currently own are shown, not your taming history."
  ],
  "ui.label.414": [
    "В этой категории пока нет существ.",
    "No creatures in this category yet."
  ],
  "ui.label.415": [
    "Выбери два вида для равных условий. Для сравнения своих экземпляров открой характеристики питомца.",
    "Choose two species to compare under equal conditions. To compare your own creatures, open pet stats."
  ],
  "ui.label.416": [
    "Вид недоступен.",
    "Species unavailable."
  ],
  "ui.label.417": [
    "Получение карты",
    "Obtaining the card"
  ],
  "ui.label.418": [
    "Приручение требует победы над источником и пустую карту. Зеркало защищает карту при неудаче после победы.",
    "Taming requires defeating the source and an empty card. A mirror protects the card if taming fails after victory."
  ],
  "ui.label.419": [
    "Характеристики · расчётный образец",
    "Stats · calculated example"
  ],
  "ui.label.420": [
    "Это образец, не создаёт питомца и не тратит ресурсы.",
    "This is an example; it creates no pet and consumes no resources."
  ],
  "ui.label.421": [
    "Выбор участников",
    "Select participants"
  ],
  "ui.label.422": [
    "Нет приручённых питомцев.",
    "No tamed pets."
  ],
  "ui.label.423": [
    "Параметр",
    "Stat"
  ],
  "ui.label.424": [
    "*Расчётная обычная атака / интервал, без защиты, крита, навыка и времени боя. Фактический урон отличается.",
    "*Estimated basic attack / interval, excluding defense, critical hits, skills and battle duration. Actual damage differs."
  ],
  "ui.label.425": [
    "Каждый уровень добавляет 8% к базовой силе атаки, 6% к базовой силе навыка и 1 единицу к основе единства (5 здоровья, если единство повышает здоровье). Бонусы складываются с эволюцией и обучением.",
    "Each level adds 8% to base attack power, 6% to base skill power and 1 to base unity (5 health if unity increases health). Bonuses stack with evolution and training."
  ],
  "ui.label.426": [
    "Единство открывается на 3-м уровне питомца.",
    "Unity unlocks at pet level 3."
  ],
  "ui.label.427": [
    "Сила навыка — множитель его основной формулы; итог зависит от самого навыка. Зачарование не повышает здоровье или броню самого питомца напрямую.",
    "Skill power multiplies its main formula; the result depends on the skill itself. Enchanting does not directly increase the pet's health or armor."
  ],
  "ui.label.428": [
    "Первый спутник",
    "First companion"
  ],
  "ui.label.429": [
    "Приручение",
    "Taming"
  ],
  "ui.label.430": [
    "На охоте выбери монстра и нажми «Приручить» или «Зеркало».",
    "Choose a monster in Hunt and tap Tame or Mirror."
  ],
  "ui.label.431": [
    "Выберите второго питомца для сравнения",
    "Select a second pet to compare"
  ],
  "ui.label.432": [
    "Нет совпадений",
    "No matches"
  ],
  "ui.label.433": [
    "Максимальная эволюция.",
    "Maximum evolution."
  ],
  "ui.label.434": [
    "Экипировка существа",
    "Creature equipment"
  ],
  "ui.label.435": [
    "Нет подходящих доноров.",
    "No suitable donors."
  ],
  "ui.label.436": [
    "Призыв I",
    "Summon I"
  ],
  "ui.label.437": [
    "Призыв II",
    "Summon II"
  ],
  "ui.label.438": [
    "Добыча с элит, боссов, в подземельях и разломах.",
    "Loot from elites, bosses, dungeons and rifts."
  ],
  "ui.label.439": [
    "Улучшения",
    "Upgrades"
  ],
  "ui.label.440": [
    "Без модификаторов.",
    "No modifiers."
  ],
  "ui.label.441": [
    "Редкость",
    "Rarity"
  ],
  "ui.label.442": [
    "Все",
    "All"
  ],
  "ui.label.443": [
    "Сортировка",
    "Sort"
  ],
  "ui.label.444": [
    "По ступени",
    "By tier"
  ],
  "ui.label.445": [
    "По редкости",
    "By rarity"
  ],
  "ui.label.446": [
    "Высокая сложность. Проверь экипировку и запас зелий.",
    "High difficulty. Check your equipment and potion supply."
  ],
  "ui.label.447": [
    "Перековка",
    "Reforge"
  ],
  "ui.label.448": [
    "Разломы Вечности",
    "Rifts of Eternity"
  ],
  "ui.label.449": [
    "Испытания · хранители · камни разломов",
    "Trials · guardians · rift stones"
  ],
  "ui.label.450": [
    "Доступная ступень",
    "Available tier"
  ],
  "ui.label.451": [
    "Очередь",
    "Queue"
  ],
  "ui.label.452": [
    "Побед",
    "Victories"
  ],
  "ui.label.453": [
    "Освоение",
    "Progress"
  ],
  "ui.label.454": [
    "Первое прохождение ступени даёт древний куб и камень следующей ступени.",
    "The first clear of a tier grants an ancient cube and a stone for the next tier."
  ],
  "ui.label.455": [
    "Как работают разломы",
    "How rifts work"
  ],
  "ui.label.456": [
    "Камень расходуется при входе. Основные награды выдаются после победы над хранителем. Опасные свойства повышают бонус добычи. Перековка использует золото и кубы.",
    "The stone is consumed on entry. Main rewards are granted after defeating the guardian. Dangerous modifiers increase loot bonuses. Reforging uses gold and cubes."
  ],
  "ui.label.457": [
    "Автобой использует выбранные навыки и зелья. Офлайн — до 2 ч: текущий разлом и очередь до 3 камней.",
    "Auto-battle uses selected skills and potions. Offline: up to 2 hours, current rift and a queue of up to 3 stones."
  ],
  "ui.label.458": [
    "Между комнатами нет пассивного лечения. Можно использовать зелье и подготовить экипировку.",
    "No passive healing between rooms. You can use a potion and prepare equipment."
  ],
  "ui.label.459": [
    "Добыча эпохи · последний бой",
    "Era loot · last battle"
  ],
  "ui.label.460": [
    "Реликвии и сундуки автоматически поступают во вкладку «Вещи → Эхо древних».",
    "Relics and chests automatically go to Items → Echo of the Ancients."
  ],
  "ui.label.461": [
    "В последнем бою нет предметной добычи.",
    "No item loot in the last battle."
  ],
  "ui.label.462": [
    "Нет других предметов",
    "No other items"
  ],
  "ui.label.463": [
    "В этом бою нет обычной предметной добычи.",
    "No normal item loot in this battle."
  ],
  "ui.label.464": [
    "Победа!",
    "Victory!"
  ],
  "ui.label.465": [
    "Полученные награды",
    "Rewards received"
  ],
  "ui.label.466": [
    "Награды уже начислены. EXP — фактически зачисленный опыт.",
    "Rewards have already been granted. EXP is the actual experience earned."
  ],
  "ui.label.467": [
    "Расовые способности",
    "Racial abilities"
  ],
  "ui.label.468": [
    "Недостаточный уровень",
    "Level too low"
  ],
  "ui.label.469": [
    "Повреждён: бонусы не действуют.",
    "Damaged: bonuses are inactive."
  ],
  "ui.label.470": [
    "Защищён от продажи. Чтобы продать, сними защиту.",
    "Protected from sale. Remove protection to sell."
  ],
  "ui.label.471": [
    "Сравнить базу",
    "Compare base stats"
  ],
  "ui.label.472": [
    "Новый",
    "New"
  ],
  "ui.label.473": [
    "Разница",
    "Difference"
  ],
  "ui.label.474": [
    "База с улучшениями. Итог героя с лимитами ниже.",
    "Base stats with upgrades. Final hero stats with caps are below."
  ],
  "ui.label.475": [
    "Локальное сохранение недоступно. Экспортируй прогресс.",
    "Local saving is unavailable. Export your progress."
  ],
  "ui.label.476": [
    "Выбери ненужные вещи. Надетые, защищённые, улучшенные, повреждённые и особые вещи исключены.",
    "Select unwanted items. Equipped, protected, upgraded, damaged and special items are excluded."
  ],
  "ui.label.477": [
    "ЗАЩ",
    "DEF"
  ],
  "ui.label.478": [
    "Крит.",
    "Crit."
  ],
  "ui.label.479": [
    "Инвентарь",
    "Inventory"
  ],
  "ui.label.480": [
    "Все типы",
    "All types"
  ],
  "ui.label.481": [
    "Новые",
    "New"
  ],
  "ui.label.482": [
    "По рангу",
    "By rank"
  ],
  "ui.label.483": [
    "По уровню",
    "By level"
  ],
  "ui.label.484": [
    "По имени",
    "By name"
  ],
  "ui.label.485": [
    "Избранное хранится на этом устройстве отдельно от сохранения. Переход доступен только в открытые области.",
    "Favorites are stored on this device separately from the save. Travel is available only to unlocked areas."
  ],
  "ui.label.486": [
    "Пока пусто. Добавь область на карте мира.",
    "Nothing here yet. Add an area on the world map."
  ],
  "ui.label.487": [
    "Сюжетные истории виртуальных игроков. Новые эпизоды появляются постепенно; здесь можно перечитать последние четыре истории с начала. События не дают наград герою.",
    "Stories of virtual players. New episodes appear gradually; reread the last four stories from the beginning here. Events grant no hero rewards."
  ],
  "ui.label.488": [
    "Пока нет историй. Первые эпизоды появятся в мировом чате.",
    "No stories yet. The first episodes will appear in world chat."
  ],
  "ui.label.489": [
    "Последние 12 контактов. Отношения не влияют на награды.",
    "Last 12 contacts. Relationships do not affect rewards."
  ],
  "ui.label.490": [
    "Напиши в мировой чат, чтобы познакомиться.",
    "Write in world chat to meet someone."
  ],
  "ui.label.491": [
    "Пока нет знакомств. Они появятся после завершённых разговоров.",
    "No acquaintances yet. They appear after completed conversations."
  ],
  "ui.label.492": [
    "Биржа и рейтинги",
    "Exchange and rankings"
  ],
  "ui.label.493": [
    "Виртуальная экономика мира",
    "Virtual world economy"
  ],
  "ui.label.494": [
    "Симуляция торговли между виртуальными игроками. Цены биржи влияют на цену покупки героя с весом 25%. Ставки, сроки и комиссии продажи сохранены.",
    "Simulated trading between virtual players. Exchange prices contribute 25% to the hero's purchase price. Bids, deadlines and sales fees are unchanged."
  ],
  "ui.label.495": [
    "Сделок всего",
    "Total trades"
  ],
  "ui.label.496": [
    "Активных игроков",
    "Active players"
  ],
  "ui.label.497": [
    "Пока нет сделок. Биржа обновляется каждые 15 минут.",
    "No trades yet. The exchange updates every 15 minutes."
  ],
  "ui.label.498": [
    "500 виртуальных персонажей и твой герой. Индекс развития — условная оценка прогресса, не боевая мощь.",
    "500 virtual characters and your hero. The progression index is an estimate of advancement, not combat power."
  ],
  "ui.label.499": [
    "Авто",
    "Auto"
  ],
  "ui.label.500": [
    "Поединок",
    "Duel"
  ],
  "ui.label.501": [
    "Автоматические навыки героя",
    "Automatic hero skills"
  ],
  "ui.label.502": [
    "Обычные атаки",
    "Basic attacks"
  ],
  "ui.label.503": [
    "Рейтинговые поединки",
    "Ranked duels"
  ],
  "ui.label.504": [
    "Десять рангов · подбор по силе · реванши",
    "Ten ranks · power-based matchmaking · rematches"
  ],
  "ui.label.505": [
    "Соперники виртуальные. Дуэль проходит по раундам без расхода золота, предметов, HP и MP.",
    "Opponents are virtual. Duels are turn-based and consume no gold, items, HP or MP."
  ],
  "ui.label.506": [
    "Рейтинг",
    "Rating"
  ],
  "ui.label.507": [
    "Место",
    "Place"
  ],
  "ui.label.508": [
    "П / Пор / Н",
    "W / L / D"
  ],
  "ui.label.509": [
    "Проведи первую дуэль.",
    "Complete your first duel."
  ],
  "ui.label.510": [
    "Пока нет поединков.",
    "No duels yet."
  ],
  "ui.label.511": [
    "Выбери тактику: натиск — больше урона и риска; защита — меньше входящего и исходящего урона.",
    "Choose tactics: assault means more damage and risk; defense reduces incoming and outgoing damage."
  ],
  "ui.label.512": [
    "Один реванш подряд; затем выбери другого соперника. Награда — рейтинг и коллекционные ауры за новые ранги.",
    "One consecutive rematch; then choose another opponent. Rewards: rating and collectible auras for new ranks."
  ],
  "ui.label.513": [
    "Пока нет событий.",
    "No events yet."
  ],
  "ui.label.514": [
    "Таланты",
    "Talents"
  ],
  "ui.label.515": [
    "Всего 20 очков из 36 возможных рангов. Для следующего узла нужно 2 ранга предыдущего.",
    "20 points across 36 possible ranks. The next node requires 2 ranks in the previous one."
  ],
  "ui.label.516": [
    "Сброс вне боя возвращает вложенные JP и очки. Мастерство и навыки сохраняются.",
    "Reset outside battle refunds invested JP and points. Mastery and skills are preserved."
  ],
  "ui.label.517": [
    "Пассивные навыки",
    "Passive skills"
  ],
  "ui.label.518": [
    "Постоянные бонусы. Обучение вне боя и подземелья. Общие лимиты характеристик сохраняются.",
    "Permanent bonuses. Train outside combat and dungeons. Global stat caps still apply."
  ],
  "ui.label.519": [
    "Вклад в итог с учётом общих лимитов. Бонус питомца не относится к поясу.",
    "Contribution to final stats, subject to global caps. The pet bonus excludes the belt."
  ],
  "ui.label.520": [
    "Навыки профессии откроются после её выбора.",
    "Profession skills unlock after choosing a profession."
  ],
  "ui.label.521": [
    "Бонусы профессии",
    "Profession bonuses"
  ],
  "ui.label.522": [
    "Дополнительные уровни профессии перед сменой дают постоянные бонусы: +3 HP, +2 MP, +1 атака за уровень. После смены JLv начинается с 1.",
    "Extra job levels before changing profession grant permanent bonuses: +3 HP, +2 MP, +1 attack per level. JLv restarts at 1 after changing."
  ],
  "ui.label.523": [
    "Профессия",
    "Profession"
  ],
  "ui.label.524": [
    "Магазин недоступен",
    "Shop unavailable"
  ],
  "ui.label.525": [
    "Завершите или покиньте подземелье.",
    "Complete or leave the dungeon."
  ],
  "ui.label.526": [
    "За кристаллы",
    "For crystals"
  ],
  "ui.label.527": [
    "Только игровая валюта",
    "In-game currency only"
  ],
  "ui.label.528": [
    "Где взять кристаллы",
    "Where to get crystals"
  ],
  "ui.label.529": [
    "Кристаллы за первые победы над боссами, подходящие по уровню повторные победы и каждую 10-ю победу над подходящим врагом (не ниже уровня героя более чем на 15).",
    "Crystals are awarded for first boss victories, repeat victories against level-appropriate bosses and every 10th victory against a suitable enemy (no more than 15 levels below the hero)."
  ],
  "ui.label.530": [
    "Расходники",
    "Consumables"
  ],
  "ui.label.531": [
    "Новые карты открываются по мере развития. Все виды и условия получения — в Книге призывателя.",
    "New cards unlock as you progress. See all species and how to obtain them in the Summoner's Book."
  ],
  "ui.label.532": [
    "Мои лоты",
    "My listings"
  ],
  "ui.label.533": [
    "Выручка",
    "Revenue"
  ],
  "ui.label.534": [
    "Обновление",
    "Refresh"
  ],
  "ui.label.535": [
    "Нет активных лотов",
    "No active listings"
  ],
  "ui.label.536": [
    "Мои предложения",
    "My offers"
  ],
  "ui.label.537": [
    "До 30 лотов. Продажа за 180 с. Сбор при выставлении 5% (минимум 1), налог при продаже 5%, округление вверх. Отмена возвращает все предметы, но не сбор.",
    "Up to 30 listings. Sales in 180s. Listing fee 5% (minimum 1), sales tax 5%, rounded up. Cancellation returns all items but not the fee."
  ],
  "ui.label.538": [
    "Нет товаров для продажи",
    "No items to sell"
  ],
  "ui.label.539": [
    "Выставить добычу",
    "List loot"
  ],
  "ui.label.540": [
    "Размещение 5% (мин. 1), налог 5%. Сбор не возвращается.",
    "Listing fee 5% (min. 1), sales tax 5%. The fee is non-refundable."
  ],
  "ui.label.541": [
    "Нет доступных лотов",
    "No available listings"
  ],
  "ui.label.542": [
    "Живой аукцион",
    "Live auction"
  ],
  "ui.label.543": [
    "Виртуальные продавцы · цены биржи",
    "Virtual sellers · exchange prices"
  ],
  "ui.label.544": [
    "Сумка",
    "Bag"
  ],
  "ui.label.545": [
    "Склад",
    "Storage"
  ],
  "ui.label.546": [
    "Нет ресурсов",
    "No resources"
  ],
  "ui.label.547": [
    "Занято",
    "Occupied"
  ],
  "ui.label.548": [
    "Свободно",
    "Free"
  ],
  "ui.label.549": [
    "Вместимость",
    "Capacity"
  ],
  "ui.label.550": [
    "Хранятся расходники, материалы и пустые карты. Склад не участвует в бою и кузнице.",
    "Stores consumables, materials and empty cards. Storage is unavailable to combat and the forge."
  ],
  "ui.label.551": [
    "Скрытая деревня",
    "Hidden Village"
  ],
  "ui.label.552": [
    "Пропуск на 30 минут активной игры. Восстановление выносливости вне боя в 4 раза быстрее.",
    "Pass for 30 minutes of active play. Stamina regenerates 4 times faster outside combat."
  ],
  "ui.label.553": [
    "Выбери обычного врага и нажми «Начать офлайн-охоту». Для разломов — отдельный режим.",
    "Choose a normal enemy and tap Start offline hunt. Rifts have a separate mode."
  ],
  "ui.label.554": [
    "Офлайн — до 2 ч, аукцион — до 24 ч. При возвращении обычная охота останавливается.",
    "Offline: up to 2 hours; auction: up to 24 hours. Normal hunting stops on return."
  ],
  "ui.label.555": [
    "Зелья при HP ниже",
    "Use potions when HP is below"
  ],
  "ui.label.556": [
    "Остановка при HP",
    "Stop at HP"
  ],
  "ui.label.557": [
    "Остановка при MP",
    "Stop at MP"
  ],
  "ui.label.558": [
    "Что продаёт фильтр",
    "What the filter sells"
  ],
  "ui.label.559": [
    "Фильтр продаёт только новые обычные вещи без свойств, строго ниже надетой вещи по группе кузницы и уровню. Старые вещи и реликвии не затрагиваются.",
    "The filter only sells newly acquired common items without affixes, strictly below the equipped item in forge group and level. Old items and relics are unaffected."
  ],
  "ui.label.560": [
    "Навыки по приоритету",
    "Skill priority"
  ],
  "ui.label.561": [
    "Порядок выбора задаёт приоритет. Лечение и защита учитывают HP; усиления не обновляются раньше срока.",
    "Selection order sets priority. Healing and protection consider HP; buffs are not refreshed early."
  ],
  "ui.label.562": [
    "Пока нет записанных находок.",
    "No recorded finds yet."
  ],
  "ui.label.563": [
    "Уведомления о победе",
    "Victory notifications"
  ],
  "ui.label.564": [
    "Ценные: редкие карты существ, карты боссов, сундуки, реликвии, улучшенные карты и камни разломов. При автоохоте — сводка, не всплывающие окна.",
    "Valuables: rare creature cards, boss cards, chests, relics, upgraded cards and rift stones. Auto-hunting shows a summary instead of pop-ups."
  ],
  "ui.label.565": [
    "Пока тебя не было",
    "While you were away"
  ],
  "ui.label.566": [
    "Нет предметной добычи.",
    "No item loot."
  ],
  "ui.label.567": [
    "Подземелья",
    "Dungeons"
  ],
  "ui.label.568": [
    "Доступно",
    "Available"
  ],
  "ui.label.569": [
    "Ключей всего",
    "Total keys"
  ],
  "ui.label.570": [
    "Нет подземелий в этом разделе. Выбери другую область или фильтр «Все».",
    "No dungeons in this section. Choose another area or the All filter."
  ],
  "ui.label.571": [
    "Награда за завершение",
    "Completion reward"
  ],
  "ui.label.572": [
    "Противники близкого уровня могут оставить реликвию, сундук с крыльями или искру пробуждения. Крылья находятся только в сундуках.",
    "Level-appropriate opponents may drop a relic, a wing chest or an awakening spark. Wings are found only in chests."
  ],
  "ui.label.573": [
    "Базовые награды",
    "Base rewards"
  ],
  "ui.label.574": [
    "Базовые значения до действующих усилителей, выносливости и поправки на уровень. Вероятности отдельных бросков, не суммируются.",
    "Base values before active boosts, stamina and level adjustment. Individual roll probabilities do not add together."
  ],
  "guide.city.name": [
    "Города и гильдия",
    "Cities and guild"
  ],
  "guide.city.desc": [
    "Доступные задания принимаются автоматически. Прогресс учитывается и в офлайн-охоте. Награду забери после остановки охоты. У каждого города свой ранг репутации. Одновременно действует один выбранный титул.",
    "Available quests are accepted automatically. Offline hunting also counts toward progress. Claim rewards after stopping your hunt. Each city has its own reputation rank. Only one selected title is active at a time."
  ],
  "guide.autoSkills.name": [
    "Автоматические навыки",
    "Automatic skills"
  ],
  "guide.autoSkills.desc": [
    "Навыки применяются по готовности и при достаточной мане, в порядке выбора. Лечение и щиты тоже применяются по готовности. Список действует онлайн и в разломах, в том числе офлайн. Обычная офлайн-охота использует свой список. Отключение режима не сбрасывает выбор.",
    "Skills activate when ready and mana is sufficient, in selection order. Healing and shields also activate when ready. This list applies online and in rifts, including offline. Normal offline hunting uses a separate list. Disabling the mode preserves your selection."
  ],
  "guide.encounters.name": [
    "Случайные встречи",
    "Random encounters"
  ],
  "guide.encounters.desc": [
    "Каждые 10 подходящих побед: 15% — редкий противник, 10% — сокровищница, 5% — святилище, 70% — без события. Герой от ур. 5, враг от −5 до +3 уровней относительно героя. Только обычная активная охота без приручения. При повторе герой сам сражается с особым врагом или забирает бесплатный дар и возвращается к цели. В ручной охоте выбор за тобой. Сокровищница и святилище не считаются победами.",
    "Every 10 eligible victories: 15% rare enemy, 10% treasure vault, 5% shrine, 70% no event. Hero level 5 or higher; enemy level −5 to +3 relative to hero. Normal active hunts only, without taming. Repeat hunts automatically fight the special enemy or collect the free gift and return to the same target. In manual hunts, accept or skip the encounter yourself. Vaults and shrines do not count as victories."
  ],
  "guide.forgeExtra.name": [
    "Расширенная кузница",
    "Advanced forge"
  ],
  "guide.forgeExtra.desc": [
    "Разбор подходящей запасной вещи даёт 1–3 материала. Перековка меняет свойство за 75 золота × ранг и 1 куб. Перенос заточки оружия, брони, шлема или обуви на исправную вещь +0 того же слота и ранга: 50 золота × ранг × заточка. Донор остаётся с +0. Избранные, надетые и именные доноры запрещены. Обмен: 2 камня одного типа на 1 другого того же качества за 40–240 золота (40 × номер качества). Операции вне боя и забега.",
    "Salvage eligible spare gear for 1–3 materials. Reforging changes an affix for 75 gold × rank and 1 cube. Transfer enchantment from a weapon, armor, helmet or boots to undamaged +0 gear of the same slot and rank: 50 gold × rank × enchantment level. The donor remains at +0. Favorites, equipped and named donors are excluded. Exchange 2 stones of one type for 1 of another at the same quality for 40–240 gold (40 × quality tier). Operations are outside battle and runs."
  ],
  "guide.sets.name": [
    "Комплекты и именные вещи",
    "Sets and named items"
  ],
  "guide.sets.desc": [
    "Бонусы за 2, 4 и 6 разных исправных надетых вещей одного комплекта складываются. Всего 12 семейств. Именные реликвии имеют собственные свойства и не входят в комплект. Предпросмотр вещи показывает изменение бонусов.",
    "Bonuses for 2, 4 and 6 different, undamaged equipped items of the same set stack. There are 12 families. Named relics have their own effects and are not part of sets. Item previews show changes to bonuses."
  ],
  "guide.hero.name": [
    "Характеристики",
    "Stats"
  ],
  "guide.hero.desc": [
    "Защита снижает физический урон, сопротивление — магический. HP — здоровье, MP — мана. Базовый шанс крита до 35%, общий до 75%. Камни и вещи прибавляют шанс: например, камень с +3% даёт 35% → 38%. Базовый критический урон ×1,65, общий до ×2,8. Точность помогает обычным атакам попадать по сильным врагам. От тяжёлых атак босса не уклониться. Скорость атаки сокращает интервал ударов, скорость колдовства — подготовку. Откат считается отдельно. Навыки и питомцы не используют проверку попадания обычной атаки. В разломах есть свои модификаторы.",
    "Defense reduces physical damage; resistance reduces magic damage. HP is health; MP is mana. Base crit chance caps at 35%; total crit chance caps at 75%. Stones and gear add directly to that chance: a stone with +3% takes 35% to 38%. Critical damage starts at ×1.65 and caps at ×2.8. Accuracy helps basic attacks hit stronger enemies. Heavy boss attacks cannot be dodged. Attack speed shortens time between basic attacks; cast speed shortens preparation. Cooldowns are separate. Skills and pets do not use the basic attack hit check. Rifts have their own modifiers."
  ],
  "guide.belt.name": [
    "Пояс и единство",
    "Belt and unity"
  ],
  "guide.belt.desc": [
    "Призванный питомец даёт 100% единства, питомец в поясе — 60% с округлением вниз, но не атакует. Единство с ур. 3 растёт каждые 3 уровня, от обучения и заточки. Для здоровья бонус ×5 до округления. Слоты открываются на ур. 5, 10, 25, 40, 80, 120; бонусы складываются. Роли не совмещаются. Броня основного питомца добавляет защиту хозяину.",
    "A summoned pet grants 100% unity; a belt pet grants 60%, rounded down, but does not attack. Unity unlocks at level 3 and grows every 3 levels, through training and enchantment. Health bonuses are multiplied by 5 before rounding. Slots unlock at levels 5, 10, 25, 40, 80 and 120; bonuses stack. Roles are mutually exclusive. The primary pet's armor increases the owner's defense."
  ],
  "guide.pets.name": [
    "Питомцы и ферма",
    "Pets and farm"
  ],
  "guide.pets.desc": [
    "В обычной охоте основной питомец получает базовый опыт врага, ферма — 40%. Репутация может усилить опыт. В разломах распределение отдельное. При включённой офлайн-охоте ферма получает пассивный опыт за свободные полные минуты в пределах 2 ч. Предел — уровень героя и стадия эволюции. Пояс и обычный резерв не получают боевой опыт. Сила повышает атаку, навык — его эффект, единство — бонус героя.",
    "In normal hunting, the primary pet receives the enemy's base experience and the farm receives 40%. Reputation can increase experience. Rifts use separate distribution. With offline hunting enabled, the farm receives passive experience for unused full minutes within the 2-hour limit. Progress is limited by hero level and evolution stage. Belt pets and ordinary reserve pets earn no combat experience. Power improves attack, skill improves its effect, and unity improves the hero's bonus."
  ],
  "guide.taming.name": [
    "Приручение",
    "Taming"
  ],
  "guide.taming.desc": [
    "Выбери нужного врага и нажми «Приручить». Пустая карта расходуется при начале боя. Шанс проверяется после победы. Зеркальная карта возвращает пустую карту при неудаче после победы, но не при поражении. Мастерство умножает шанс на 1 + 0,04 × ранг (до 5). Редкие карты выпадают с соответствующих врагов.",
    "Choose an enemy and tap Tame. An empty card is consumed at the start of battle. Success is rolled after victory. A mirror card restores the empty card if taming fails after victory, but not after defeat. Mastery multiplies the chance by 1 + 0.04 × rank (up to 5). Rare cards drop from their corresponding enemies."
  ],
  "guide.evolution.name": [
    "Эволюция и овербридинг питомца",
    "Pet evolution and overbreeding"
  ],
  "guide.evolution.desc": [
    "Эволюция новых питомцев с ур. 50 и 100; пределы стадий: 60, 115, 150. Каждый уровень сверх требования даёт 1 дополнительный JP. У мигрированных питомцев пороги могут отличаться — смотри карточку. Зачарование до +5 требует резервного донора того же вида без заточки и экипировки. При успехе донор исчезает; при неудаче сохраняется только с защитой.",
    "New pets evolve at levels 50 and 100; stage caps are 60, 115 and 150. Every level beyond the requirement grants 1 extra JP. Migrated pets may have different thresholds; check their card. Enchanting up to +5 requires an unenchanted reserve donor of the same species without equipment. On success the donor disappears; on failure it survives only with protection."
  ],
  "guide.jobs.name": [
    "JP, JLv и профессии",
    "JP, JLv and professions"
  ],
  "guide.jobs.desc": [
    "JP — очки профессии за победы и задания. Тратятся на JLv, навыки и приручение. JLv — уровень профессии; при её смене сбрасывается до 1. Уровни сверх требования дают овербридинг: +3 базовых HP, +2 базовых MP, +1 к базовой атаке за уровень. У питомца собственные JP. Выбор профессии и специализации необратим.",
    "JP are profession points earned from victories and quests. Spend them on JLv, skills and taming. JLv is profession level; it resets to 1 after changing profession. Levels beyond the requirement grant overbreeding: +3 base HP, +2 base MP and +1 base attack per level. Pets have their own JP. Profession and specialization choices are irreversible."
  ],
  "guide.gear.name": [
    "Ранг и редкость",
    "Rank and rarity"
  ],
  "guide.gear.desc": [
    "Ранг R1–R7 и требуемый уровень определяют базовые характеристики. Редкость независима: обычная, необычная, редкая, эпическая, легендарная, мифическая. Чем выше редкость, тем сильнее бонусы ненулевых базовых характеристик. Величина зависит от ранга и характеристики; точные бонусы указаны в карточке вещи. Источник добычи ограничивает редкость. Избранное защищает от продажи.",
    "Rank R1–R7 and required level determine base stats. Rarity is independent: common, uncommon, rare, epic, legendary and mythic. Higher rarity increases nonzero base stats more. The amount depends on rank and stat; exact bonuses are displayed on the item card. Loot sources limit rarity. Favorites are protected from sale."
  ],
  "guide.forge.name": [
    "Заточка и улучшение",
    "Enchanting and upgrading"
  ],
  "guide.forge.desc": [
    "Оружие, броня, шлем и обувь затачиваются до +20 за куб и золото. С текущей заточки +4 есть риск поломки. Защитный порошок предотвращает поломку, древний куб повышает шанс. Повреждённая вещь не даёт бонусов; порошок восстановления чинит её. Улучшение до 10 повышает базовые характеристики отдельно. Шанс и цена — в кузнице.",
    "Weapons, armor, helmets and boots can be enchanted to +20 using cubes and gold. From +4 there is a risk of breaking. Protection powder prevents breakage; ancient cubes increase the chance. Broken gear grants no bonuses; restoration powder repairs it. Upgrading to 10 improves base stats separately. See the forge for chances and prices."
  ],
  "guide.stones.name": [
    "Камни душ",
    "Soul stones"
  ],
  "guide.stones.desc": [
    "10 типов, 6 качеств. Синтез: 3 одинаковых камня предыдущего качества и золото. Обмен: 2 камня на 1 другого типа того же качества за 40–240 золота. Требования по качеству: R1/2/3/4/5/7, ур. 1/20/30/80/100/150. Оружие и броня: 2 гнезда; остальные вещи: 1. Извлечение за 15 золота уничтожает камень. Бонус к шансу крита прибавляется напрямую (например, +3%: 35% → 38%). Общий предел шанса крита — 75%. Повреждённая вещь не даёт бонусов.",
    "10 types, 6 qualities. Synthesize using 3 identical stones of the previous quality and gold. Exchange 2 stones for 1 of another type at the same quality for 40–240 gold. Quality requirements: R1/2/3/4/5/7, levels 1/20/30/80/100/150. Weapons and armor have 2 sockets; other gear has 1. Extraction costs 15 gold and destroys the stone. Crit chance bonuses add directly (for example, +3% takes 35% to 38%). Total crit chance caps at 75%. Broken gear grants no bonuses."
  ],
  "guide.cards.name": [
    "Карты навыков",
    "Skill cards"
  ],
  "guide.cards.desc": [
    "Карта снижает расход маны и усиливает навык, но не открывает приёмы за JP. Примени навык другой группы, затем в течение 6 с — навык с картой: сработает связка. Общий откат связок — 10 с. В окне навыка видно, что даёт каждый +1…+5. Объединение: 2 свободные одинаковые карты и 1 куб. Шансы: 85% / 65% / 45% / 30%. При неудаче всё расходуется.",
    "Cards lower mana cost and boost skill power, but cannot unlock JP techniques. Use a skill from a different group, then a carded skill within 6s to trigger a link. Links share a 10s cooldown. Open a skill to compare cards +1 to +5. Combine 2 identical spare cards and 1 cube: 85% / 65% / 45% / 30% success. Failure consumes all materials."
  ],
  "guide.boss.name": [
    "Карты боссов",
    "Boss cards"
  ],
  "guide.boss.desc": [
    "Каждая найденная карта даёт постоянный бонус. Активированная карта даёт ещё один параметр и эффект раз за бой, кроме приручения. Полный комплект постоянно усиливает свой параметр на 2,5–3,5%. Ранги I–V: 0/2/5/10/18 дубликатов. После V лишние копии продаются, гарантия выпадения отключается.",
    "Each collected card grants a permanent bonus. Equip one for an extra stat and a once-per-fight effect, except when taming. A complete set permanently boosts its stat by 2.5–3.5%. Ranks I–V need 0/2/5/10/18 duplicates. At rank V, extra copies sell automatically and drop protection ends."
  ],
  "guide.hunt.name": [
    "Охота и бой",
    "Hunting and combat"
  ],
  "guide.hunt.desc": [
    "Обычные атаки автоматические. Навыки — вручную или в авторежиме. Зелье: базово 45% максимальных HP, откат 5 с. Камни усиливают лечение, модификаторы разлома могут менять лечение и откат. Боссы предупреждают о тяжёлой атаке. Обычное поражение отнимает 5% золота с округлением вниз; в разломе этого штрафа нет. Вне боя здоровье и мана восстанавливаются, кроме незавершённых забегов.",
    "Basic attacks are automatic. Skills are manual or automatic. Potions restore 45% of maximum HP by default, with a 5-second cooldown. Stones improve healing; rift modifiers may alter healing and cooldown. Bosses telegraph heavy attacks. Normal defeat costs 5% of gold, rounded down; rifts have no such penalty. Health and mana regenerate outside combat except during unfinished runs."
  ],
  "guide.farm.name": [
    "Автоохота и офлайн",
    "Auto-hunt and offline play"
  ],
  "guide.farm.desc": [
    "На обычной охоте нажми «Начать офлайн-охоту». Боссы, приручение и подземелья исключены. Для разломов есть собственные переключатели автобоя и офлайн-режима. Лимит офлайн — 2 ч, аукцион — 24 ч. Обычная охота прекращается при возвращении; разлом сохраняет маршрут. Награды за завершённые бои уже начислены. Резерв ценной добычи останавливает обычную охоту. За повторяемую автоохоту начисляется 8–12% золота ручной охоты, за слишком слабых врагов ещё меньше. Автоприменение навыков в одиночном ручном бою не снижает награду.",
    "Tap Start offline hunt in normal hunting. Bosses, taming and dungeons are excluded. Rifts have separate auto-battle and offline switches. Offline limit: 2 hours; auction: 24 hours. Normal hunting stops on return; rifts preserve the route. Completed battle rewards have already been granted. Pending valuable loot stops normal hunting. Repeated auto-hunts pay 8–12% of the manual gold bounty; much weaker enemies pay less. Auto-casting in a single manual fight pays the full bounty."
  ],
  "guide.loot.name": [
    "Добыча и резерв",
    "Loot and reserve"
  ],
  "guide.loot.desc": [
    "Награды уже начислены. При полной сумке ценная вещь может попасть в резерв: освободи место и забери её. До этого новые бои приостановлены. История хранит последние 50 боёв с предметной добычей. Уведомления — в разделе «Ещё».",
    "Rewards have already been granted. If the bag is full, a valuable item may enter the reserve: make room and claim it. New battles pause until then. History stores the last 50 battles with item loot. Notifications are in More."
  ],
  "guide.dungeon.name": [
    "Подземелья и задания",
    "Dungeons and quests"
  ],
  "guide.dungeon.desc": [
    "В подземелье комнаты проходят по очереди, без автоматического восстановления здоровья и маны между ними. Скрытые подземелья требуют прохождения предшественника и ключа. Поражение или выход завершает забег, полученная добыча остаётся. Задания и награды — в городах.",
    "Clear dungeon rooms in order, without automatic health or mana regeneration between rooms. Hidden dungeons require clearing the predecessor and a key. Defeat or leaving ends the run; collected loot is kept. Quests and rewards are in cities."
  ],
  "guide.economy.name": [
    "Выносливость и валюты",
    "Stamina and currencies"
  ],
  "guide.economy.desc": [
    "При выносливости от 5 победа даёт +20% опыта и JP, расходуя 5 выносливости, если нет стабилизатора. 20 энергии душ обмениваются на 40 золота. Кристаллы добываются в игре. Скрытая деревня ускоряет восстановление выносливости вне боя.",
    "With at least 5 stamina, victory grants +20% EXP and JP, consuming 5 stamina unless a stabilizer is active. Exchange 20 soul energy for 40 gold. Crystals are earned in-game. Hidden Village accelerates stamina regeneration outside combat."
  ],
  "guide.market.name": [
    "Аукцион и склад",
    "Auction and storage"
  ],
  "guide.market.desc": [
    "На аукционе торгуют NPC. Цены и запасы меняются каждые 120 с активной игры. До 30 лотов. Продажа за 180 с. Сбор при выставлении — 5% (минимум 1), налог продажи — 5%, округление вверх. Склад: до 500 единиц расходников, материалов и пустых карт. Для использования забери их со склада.",
    "NPCs trade at the auction. Prices and stocks change every 120 seconds of active play. Up to 30 listings. Sales in 180s. Listing fee 5% (minimum 1), sales tax 5%, rounded up. Storage holds up to 500 consumables, materials and empty cards. Withdraw them before use."
  ],
  "guide.save.name": [
    "Сохранения и обновления",
    "Saves and updates"
  ],
  "guide.save.desc": [
    "Прогресс хранится на устройстве. Экспорт создаёт JSON-копию, импорт заменяет прогресс после подтверждения и не начисляет прошлое отсутствие. Обычный незавершённый бой при перезапуске отменяется; разлом сохраняет маршрут и бой. Перед удалением данных Safari или переустановкой обязательно экспортируй сохранение. Для обновления открой игру с интернетом.",
    "Progress is stored on the device. Export creates a JSON backup; import replaces progress after confirmation and does not award past offline time. Unfinished normal battles cancel on restart; rifts preserve the route and fight. Always export your save before clearing Safari data or reinstalling. Open the game while connected to update."
  ],
  "lootStat.crit.name": [
    "Шанс крита",
    "Critical chance"
  ],
  "lootStat.critMult.name": [
    "Критический урон",
    "Critical damage"
  ],
  "lootStat.leech.name": [
    "Вампиризм",
    "Life steal"
  ],
  "lootStat.hpPct.name": [
    "Макс. HP",
    "Max HP"
  ],
  "lootStat.mpPct.name": [
    "Макс. MP",
    "Max MP"
  ],
  "lootStat.accuracy.name": [
    "Точность",
    "Accuracy"
  ],
  "lootStat.evasion.name": [
    "Уклонение",
    "Evasion"
  ],
  "lootStat.attackSpeed.name": [
    "Скорость атаки",
    "Attack speed"
  ],
  "lootStat.castSpeed.name": [
    "Скорость чар",
    "Cast speed"
  ],
  "lootStat.petPct.name": [
    "Урон питомцев",
    "Pet damage"
  ],
  "lootStat.regen.name": [
    "Восстановление MP",
    "MP regeneration"
  ],
  "lootStat.heal.name": [
    "Лечение навыками",
    "Skill healing"
  ],
  "fate.trigger.hit.lowHealth": ["Удар героя при HP ниже 35%", "Hero hit below 35% HP"],
  "fate.trigger.hit.crit": ["Крит героя", "Hero critical hit"],
  "fate.trigger.hit.slow": ["Удар героя по замедленному врагу", "Hero hit against a slowed enemy"],
  "fate.trigger.hit.basicLowMana": ["Автоатака героя при MP ниже 35%", "Hero basic hit below 35% MP"],
  "fate.trigger.hit.physicalCrit": ["Физический крит героя", "Hero physical critical hit"],
  "fate.trigger.interrupt.always": ["Прерывание тяжёлой атаки врага", "Interrupting an enemy heavy attack"],
  "fate.trigger.hit.execute": ["Удар героя по врагу с HP ниже 30%", "Hero hit against an enemy below 30% HP"],
  "fate.trigger.petHit.skill": ["Атакующий навык питомца", "Pet skill hit"],
  "fate.trigger.hit.bossSkill": ["Урон навыка героя по боссу", "Hero skill hit against a boss"],
  "fate.trigger.hit.long": ["Удар героя с 20-й секунды боя", "Hero hit from 20 s into battle"],
  "fate.trigger.hit.basicHighMana": ["Автоатака героя при MP выше 80%", "Hero basic hit above 80% MP"],
  "fate.trigger.guard.lowHealth": ["Получение урона при HP героя ниже 35%", "Hero takes damage and remains below 35% HP"],
  "fate.trigger.heal.always": ["Восстановление HP героя активным лечением", "Hero HP restored by active healing"],
  "fate.trigger.shield.always": ["Получение героем нового щита", "Hero receives a new shield"],
  "fate.trigger.cast.lowMana": ["Навык оставляет герою меньше 35% MP", "A mana-cost skill leaves the hero below 35% MP"],
  "fate.trigger.wound.cross25": ["Удар врага снижает HP героя с 25% и выше до менее 25%", "Enemy hit drops hero HP from at least 25% to below 25%"],
  "fate.trigger.guard.magic": ["Получение магического урона героем", "Hero takes magic damage"],
  "fate.trigger.guard.heavy": ["Получение урона от тяжёлой атаки", "Hero takes damage from a heavy attack"],
  "fate.trigger.guard.long": ["Получение урона с 20-й секунды боя", "Hero takes damage from 20 s into battle"],
  "fate.trigger.guard.boss": ["Получение урона от босса", "Hero takes damage from a boss"],
  "fate.trigger.hit.highHealth": ["Удар героя при HP выше 80%", "Hero hit above 80% HP"],
  "fate.trigger.evade.always": ["Уклонение героя от атаки", "Hero dodges an attack"],
  "fate.trigger.hit.thirdBasic": ["Каждая третья успешная автоатака героя", "Every third landed hero basic attack"],
  "fate.trigger.petHit.second": ["Удар второго питомца при двух призванных", "Second pet hit while both are summoned"],
  "fate.trigger.petHit.highHealth": ["Удар питомца при HP героя выше 80%", "Pet hit while hero HP is above 80%"],
  "fate.trigger.petHit.slow": ["Удар питомца по замедленному врагу", "Pet hit against a slowed enemy"],
  "fate.trigger.petHeal.always": ["Восстановление HP героя навыком питомца", "Pet skill restores hero HP"],
  "fate.trigger.petHit.bleed": ["Удар питомца по кровоточащему врагу", "Pet hit against a bleeding enemy"],
  "fate.trigger.petHit.execute": ["Удар питомца по врагу с HP ниже 30%", "Pet hit against an enemy below 30% HP"],
  "fate.trigger.petHit.weak": ["Удар питомца по ослабленному врагу", "Pet hit against a weakened enemy"],
  "fate.trigger.petHit.burn": ["Удар питомца по горящему врагу", "Pet hit against a burning enemy"],
  "fate.trigger.petHit.telegraph": ["Удар питомца, пока враг готовит тяжёлую атаку", "Pet hit during enemy heavy attack windup"],
  "fate.trigger.petHit.boss": ["Удар питомца по боссу", "Pet hit against a boss"],
  "fate.trigger.petHit.long": ["Удар питомца с 20-й секунды боя", "Pet hit from 20 s into battle"],
  "fate.trigger.petShield.always": ["Питомец создаёт герою новый щит", "Pet grants hero a new shield"],
  "fate.trigger.petHit.dual": ["Удар питомца при двух призванных", "Pet hit while both are summoned"],
  "fate.result.leech": ["восстанавливает герою {magnitude}% нанесённого урона в HP (до 3% макс. HP).", "restores hero HP equal to {magnitude}% of damage dealt (up to 3% max HP)."],
  "fate.result.fire": ["поджог на {ticks} с, всего {magnitude}% урона этого удара.", "burn for {ticks} s, totaling {magnitude}% of that hit’s damage."],
  "fate.result.poison": ["яд на {ticks} с, всего {magnitude}% урона этого удара.", "poison for {ticks} s, totaling {magnitude}% of that hit’s damage."],
  "fate.result.frost": ["доп. ледяной удар: {magnitude}% урона этого удара; задержка автоатаки врага на 0,75 с (босса — 0,35 с).", "extra ice hit: {magnitude}% of that hit’s damage; delays enemy basic attack by 0.75 s (boss: 0.35 s)."],
  "fate.result.spark": ["доп. магический удар «Искра»: {magnitude}% урона этого удара.", "extra magic hit (Spark): {magnitude}% of that hit’s damage."],
  "fate.result.sparkChance": ["шанс {chancePct}% на доп. магический удар «Искра»: {magnitude}% урона этого удара.", "{chancePct}% chance of an extra magic hit (Spark): {magnitude}% of that hit’s damage."],
  "fate.result.strike": ["доп. физический удар на {magnitude}% урона основного удара.", "extra physical hit for {magnitude}% of the triggering hit’s damage."],
  "fate.result.ward": ["щит герою на {magnitude}% макс. HP на {duration} с (только если сильнее текущего).", "hero shield for {magnitude}% max HP for {duration} s (only if stronger than current shield)."],
  "fate.result.mana": ["сразу восстанавливает герою {magnitude}% макс. MP.", "instantly restores {magnitude}% of hero max MP."],
  "fate.result.tempo": ["следующая автоатака героя на {magnitude} с раньше.", "hero’s next basic attack comes {magnitude} s sooner."],
  "fate.result.pair": ["следующая автоатака другого питомца на {magnitude} с раньше.", "other pet’s next basic attack comes {magnitude} s sooner."],
  "fate.ui.cooldown": ["Не чаще раза в {cooldown} с.", "At most once every {cooldown} s."],
  "fate.ui.onceFight": ["Один раз за бой.", "Once per battle."],
  "fate.ui.pveOnly": ["Эффекты действуют вне арены и приручения. Промахи их не запускают. На арене — прежние бонусы.", "Effects work outside the Arena and taming. Misses do not trigger them. The Arena keeps the previous bonuses."],
  "fate.ui.equippedPve": ["Новый эффект работает вне арены и приручения. Заточка не усиливает эффект.", "The new effect works outside the Arena and taming. Enhancement does not increase the effect."],
  "fate.ui.itemBudget": ["Случайные свойства вдвое слабее тех же бросков обычной вещи.", "Random affixes have half the value of the same rolls on standard gear."],
  "fate.ui.compare": ["Сравнение уникальных эффектов", "Compare unique effects"],
  "fate.ui.drop": ["В любой подходящей активности. Шанс выше в подземельях и разломах, особенно именных.", "Can drop in any eligible activity. More common in dungeons and rifts, especially named rifts."],
  "fate.ui.available": ["Свободно: {n}", "Available: {n}"],
  "fate.ui.proc": ["Сработало: {name}", "Triggered: {name}"],
  "fate.procName.lowHpLeech": ["Жажда крови", "Bloodthirst"],
  "fate.procName.burnDamage": ["Критическое пламя", "Critical Flame"],
  "fate.procName.frostDamage": ["Ледяной осколок", "Ice Shard"],
  "fate.procName.lowMpDamage": ["Искра из пустоты", "Void Spark"],
  "fate.procName.bleedDamage": ["Критический яд", "Critical Venom"],
  "fate.procName.interruptDamage": ["Похищение маны", "Mana Theft"],
  "fate.procName.executeDamage": ["Добивающий выпад", "Execution Strike"],
  "fate.procName.petSkillDamage": ["Боевой отклик", "Battle Echo"],
  "fate.procName.lowHpDamage": ["Отчаянный выпад", "Desperate Strike"],
  "fate.procName.bossSkillDamage": ["Искра великанов", "Giant Spark"],
  "fate.procName.longFightDamage": ["Удар затяжного боя", "Attrition Strike"],
  "fate.procName.highMpDamage": ["Переполнение", "Overflow"],
  "fate.procName.lowHpGuard": ["Защита на краю", "Last-Edge Ward"],
  "fate.procName.healReceived": ["Щит исцеления", "Healing Ward"],
  "fate.procName.shieldReceived": ["Мана из щита", "Mana from Wards"],
  "fate.procName.lowMpRegen": ["Последний резерв", "Last Reserve"],
  "fate.procName.emergencyWard": ["Последний бастион", "Last Bastion"],
  "fate.procName.magicGuard": ["Ответ на магию", "Spell Ward"],
  "fate.procName.telegraphGuard": ["Ответ на тяжёлый удар", "Heavy-Hit Ward"],
  "fate.procName.longFightGuard": ["Щит затяжного боя", "Attrition Ward"],
  "fate.procName.bossGuard": ["Ответ боссу", "Boss Ward"],
  "fate.procName.highHpDamage": ["Удар на подъёме", "Vigorous Strike"],
  "fate.procName.evadeDamage": ["Быстрый ответ", "Quick Reply"],
  "fate.procName.seriesEcho": ["Искра эха", "Echo Spark"],
  "fate.procName.dualPetDamage": ["Удар второго призыва", "Second Summon Strike"],
  "fate.procName.petHighHpDamage": ["Удар за хозяина", "Master’s Vigor"],
  "fate.procName.petFrostDamage": ["Ледяной клык", "Ice Fang"],
  "fate.procName.petHeal": ["Оберег целителя", "Healer’s Ward"],
  "fate.procName.petBleedDamage": ["Яд по ране", "Poisoned Wound"],
  "fate.procName.petExecute": ["Удар по слабому", "Culling Strike"],
  "fate.procName.petWeakDamage": ["Охота на слабого", "Hunt the Weak"],
  "fate.procName.petBurnDamage": ["Раздувание пламени", "Fan the Flame"],
  "fate.procName.petTelegraphDamage": ["Удар на замахе", "Windup Strike"],
  "fate.procName.petBossDamage": ["Охотник на великанов", "Giant Hunter"],
  "fate.procName.petLongFightDamage": ["Упорная охота", "Relentless Hunt"],
  "fate.procName.petShield": ["Мана из оберега", "Ward to Mana"],
  "fate.procName.petLowHpGuard": ["Оберег на краю", "Last-Edge Guard"],
  "fate.procName.petMagicGuard": ["Покров против магии", "Spellguard"],
  "fate.procName.petTelegraphGuard": ["Оберег от мощных ударов", "Heavy-Hit Guard"],
  "fate.procName.petBossGuard": ["Оберег от босса", "Boss Guard"],
  "fate.procName.petLongFightGuard": ["Оберег затяжного боя", "Attrition Guard"],
  "fate.procName.petDualDamage": ["Темп стаи", "Pack Tempo"],
  "fateEffect.lowHpLeech.name": [
    "Вампиризм при HP героя ниже 35%; ограничение лечения от фактического урона",
    "Life steal below 35% hero HP; healing capped by actual damage"
  ],
  "fateEffect.burnDamage.name": [
    "Урон героя по горящей цели",
    "Hero damage against burning targets"
  ],
  "fateEffect.frostDamage.name": [
    "Урон героя по замедленной цели",
    "Hero damage against slowed targets"
  ],
  "fateEffect.lowMpDamage.name": [
    "Урон навыков героя при MP ниже 35%",
    "Hero skill damage below 35% MP"
  ],
  "fateEffect.bleedDamage.name": [
    "Урон героя по кровоточащей цели",
    "Hero damage against bleeding targets"
  ],
  "fateEffect.interruptDamage.name": [
    "Урон следующего собственного атакующего навыка после успешного прерывания тяжёлой атаки",
    "Damage of the next offensive hero skill after successfully interrupting a heavy attack"
  ],
  "fateEffect.executeDamage.name": [
    "Урон героя по цели ниже 30% HP",
    "Hero damage against targets below 30% HP"
  ],
  "fateEffect.petSkillDamage.name": [
    "Урон активного навыка питомца",
    "Pet active skill damage"
  ],
  "fateEffect.lowHpDamage.name": [
    "Урон героя при HP ниже 35%",
    "Hero damage below 35% HP"
  ],
  "fateEffect.bossSkillDamage.name": [
    "Урон навыков героя боссу",
    "Hero skill damage against bosses"
  ],
  "fateEffect.longFightDamage.name": [
    "Урон героя после 20 секунд боя",
    "Hero damage after 20 seconds of combat"
  ],
  "fateEffect.highMpDamage.name": [
    "Урон навыков героя при MP выше 80%",
    "Hero skill damage above 80% MP"
  ],
  "fateEffect.lowHpGuard.name": [
    "Снижение входящего урона при HP ниже 35%",
    "Incoming damage reduction below 35% HP"
  ],
  "fateEffect.healReceived.name": [
    "Полученное героем активное лечение от навыков и зелья, кроме Поглощения, без перелечения",
    "Active healing received by the hero from skills and potions, excluding Absorption and overhealing"
  ],
  "fateEffect.shieldReceived.name": [
    "Размер нового щита, без умножения существующего",
    "Size of a new shield; existing shields are not multiplied"
  ],
  "fateEffect.lowMpRegen.name": [
    "Восстановление MP при MP ниже 35%",
    "MP regeneration below 35% MP"
  ],
  "fateEffect.emergencyWard.name": [
    "Щит от максимального HP при первом пересечении 25% HP за бой",
    "Shield based on maximum HP when first crossing below 25% HP per battle"
  ],
  "fateEffect.magicGuard.name": [
    "Снижение входящего магического урона",
    "Incoming magical damage reduction"
  ],
  "fateEffect.telegraphGuard.name": [
    "Снижение урона подготовленной атаки",
    "Telegraphed attack damage reduction"
  ],
  "fateEffect.longFightGuard.name": [
    "Снижение входящего урона после 20 секунд боя",
    "Incoming damage reduction after 20 seconds of combat"
  ],
  "fateEffect.bossGuard.name": [
    "Снижение входящего урона босса",
    "Incoming boss damage reduction"
  ],
  "fateEffect.highHpDamage.name": [
    "Урон героя при HP выше 80%",
    "Hero damage above 80% HP"
  ],
  "fateEffect.evadeDamage.name": [
    "Урон следующего собственного попадания после уклонения",
    "Damage of the next hero hit after evasion"
  ],
  "fateEffect.seriesEcho.name": [
    "Каждый третий успешный обычный удар героя усилен, без дополнительного срабатывания навыков",
    "Every third successful hero basic attack is empowered, without additional skill triggers"
  ],
  "fateEffect.dualPetDamage.name": [
    "Урон второго призванного питомца при двух активных призывах",
    "Damage of the second summoned pet when two are active"
  ],
  "fateEffect.petHighHpDamage.name": [
    "Урон экипированного активного питомца при HP героя выше 80%",
    "Equipped active pet damage above 80% hero HP"
  ],
  "fateEffect.petFrostDamage.name": [
    "Урон питомца по замедленной морозом цели",
    "Pet damage against frost-slowed targets"
  ],
  "fateEffect.petHeal.name": [
    "Размер лечения, совершённого экипированным питомцем",
    "Healing from the equipped pet"
  ],
  "fateEffect.petBleedDamage.name": [
    "Урон питомца по кровоточащей цели",
    "Pet damage against bleeding targets"
  ],
  "fateEffect.petExecute.name": [
    "Урон питомца по цели ниже 30% HP",
    "Pet damage against targets below 30% HP"
  ],
  "fateEffect.petWeakDamage.name": [
    "Урон питомца по ослабленной цели",
    "Pet damage against weakened targets"
  ],
  "fateEffect.petBurnDamage.name": [
    "Урон питомца по горящей цели",
    "Pet damage against burning targets"
  ],
  "fateEffect.petTelegraphDamage.name": [
    "Урон питомца при подготовке атаки противником",
    "Pet damage while the enemy prepares an attack"
  ],
  "fateEffect.petBossDamage.name": [
    "Урон питомца боссу",
    "Pet damage against bosses"
  ],
  "fateEffect.petLongFightDamage.name": [
    "Урон питомца после 20 секунд боя",
    "Pet damage after 20 seconds of combat"
  ],
  "fateEffect.petShield.name": [
    "Размер нового щита от экипированного питомца",
    "Size of a new shield from the equipped pet"
  ],
  "fateEffect.petLowHpGuard.name": [
    "Снижение урона герою при HP ниже 35%, пока питомец активен",
    "Hero damage reduction below 35% HP while the pet is active"
  ],
  "fateEffect.petMagicGuard.name": [
    "Снижение магического урона герою, пока питомец активен",
    "Hero magical damage reduction while the pet is active"
  ],
  "fateEffect.petTelegraphGuard.name": [
    "Снижение подготовленного удара герою, пока питомец активен",
    "Hero telegraphed attack damage reduction while the pet is active"
  ],
  "fateEffect.petBossGuard.name": [
    "Снижение урона босса герою, пока питомец активен",
    "Hero boss damage reduction while the pet is active"
  ],
  "fateEffect.petLongFightGuard.name": [
    "Снижение урона герою после 20 секунд, пока питомец активен",
    "Hero damage reduction after 20 seconds while the pet is active"
  ],
  "fateEffect.petDualDamage.name": [
    "Урон экипированного питомца при двух активных призывах",
    "Equipped pet damage while two summons are active"
  ],

  "encounter.goblin.name": [
    "Сокровищный гоблин",
    "Treasure Goblin"
  ],
  "encounter.mimic.name": [
    "Мимик",
    "Mimic"
  ],
  "encounter.golden.name": [
    "Золотой монстр",
    "Golden Monster"
  ],
  "encounter.awakened.name": [
    "Пробуждённый зверь",
    "Awakened Beast"
  ],
  "encounter.rift.name": [
    "Пространственный разлом",
    "Spatial Rift"
  ],
  "encounter.keeper.name": [
    "Древний хранитель",
    "Ancient Keeper"
  ],
  "encounter.elite.name": [
    "Редкий противник",
    "Rare Enemy"
  ],
  "encounter.chest.name": [
    "Забытая сокровищница",
    "Forgotten Vault"
  ],
  "encounter.shrine.name": [
    "Тайное святилище",
    "Secret Shrine"
  ],
  "slot.weapon.name": [
    "Оружие",
    "Weapon"
  ],
  "slot.armor.name": [
    "Броня",
    "Armor"
  ],
  "slot.head.name": [
    "Голова",
    "Head"
  ],
  "slot.feet.name": [
    "Обувь",
    "Footwear"
  ],
  "slot.ring.name": [
    "Кольцо",
    "Ring"
  ],
  "slot.belt.name": [
    "Пояс",
    "Belt"
  ],
  "fate.ui.echo": [
    "Каждый третий успешный обычный удар героя: +{pct}% урона до защиты. Без дополнительной атаки.",
    "Every third successful hero basic attack: +{pct}% damage before defense. No additional attack."
  ],
  "affix.plain.name": [
    "Обычный",
    "Common"
  ],
  "affix.fierce.name": [
    "Яростный",
    "Fierce"
  ],
  "affix.sturdy.name": [
    "Прочный",
    "Sturdy"
  ],
  "affix.vital.name": [
    "Живучий",
    "Vital"
  ],
  "rarity.0.name": [
    "Обычный",
    "Common"
  ],
  "rarity.1.name": [
    "Необычный",
    "Uncommon"
  ],
  "rarity.2.name": [
    "Редкий",
    "Rare"
  ],
  "rarity.3.name": [
    "Эпический",
    "Epic"
  ],
  "rarity.4.name": [
    "Легендарный",
    "Legendary"
  ],
  "rarity.5.name": [
    "Мифический",
    "Mythic"
  ],
  "fate.ui.shield": [
    "Добавляемая прочность щита +{pct}%. Предмет сам щит не создаёт.",
    "Additional shield strength +{pct}%. The item does not create a shield on its own."
  ],
  "gear.ui.signature": [
    "основа",
    "base"
  ],
  "gear.ui.max": [
    "Макс. для вещи: ",
    "Item maximum: "
  ],
  "guide.ui.aria": [
    "Справка: {name}",
    "Help: {name}"
  ],
  "ui.fragment.0": [
    "Ауры",
    "Auras"
  ],
  "ui.fragment.1": [
    "Пыль стихий: ",
    "Elemental dust: "
  ],
  "ui.fragment.2": [
    " · дубликаты автоматически превращаются в пыль.",
    " · duplicates are automatically converted to dust."
  ],
  "ui.fragment.3": [
    "Редкая или выше гарантирована к ",
    "Rare or higher guaranteed by "
  ],
  "ui.fragment.4": [
    "Активная аура: ",
    "Active aura: "
  ],
  "ui.fragment.5": [
    "Открыто ",
    "Unlocked "
  ],
  "ui.fragment.6": [
    "Атака ",
    "Attack "
  ],
  "ui.fragment.7": [
    " с",
    " s"
  ],
  "ui.fragment.8": [
    "Тяжёлая атака · ",
    "Heavy attack · "
  ],
  "ui.fragment.9": [
    "Опыт ",
    "EXP "
  ],
  "ui.fragment.10": [
    "Выносл. ",
    "Stamina "
  ],
  "ui.fragment.11": [
    "Ур. ",
    "Lv. "
  ],
  "ui.fragment.12": [
    "Карты боссов",
    "Boss cards"
  ],
  "ui.fragment.13": [
    "Коллекция ",
    "Collection "
  ],
  "ui.fragment.14": [
    " комплектов собрано",
    " sets completed"
  ],
  "ui.fragment.15": [
    " карт",
    " cards"
  ],
  "ui.fragment.16": [
    " Один раз за бой, не при приручении.",
    " Once per battle, except taming."
  ],
  "ui.fragment.17": [
    "Копий ",
    "Copies "
  ],
  "ui.fragment.18": [
    "Максимальный ранг. Лишние копии продаются за ",
    "Maximum rank. Extra copies sell for "
  ],
  "ui.fragment.19": [
    " золота.",
    " gold."
  ],
  "ui.fragment.20": [
    "Гарантия: ",
    "Guarantee: "
  ],
  "ui.fragment.21": [
    "Выполни «",
    "Complete “"
  ],
  "ui.fragment.22": [
    "Завершённые · ",
    "Completed · "
  ],
  "ui.fragment.23": [
    "Комната ",
    "Room "
  ],
  "ui.fragment.24": [
    "Бонусы доступны с ",
    "Bonuses unlock at level "
  ],
  "ui.fragment.25": [
    "-го уровня.",
    "."
  ],
  "ui.fragment.26": [
    "Возможные источники: ",
    "Possible sources: "
  ],
  "ui.fragment.27": [
    "Пыль небес: ",
    "Celestial dust: "
  ],
  "ui.fragment.28": [
    "/24 · повторные крылья разбираются автоматически",
    "/24 · duplicate wings are automatically salvaged"
  ],
  "ui.fragment.29": [
    "Дубликаты разобраны · +",
    "Duplicates salvaged · +"
  ],
  "ui.fragment.30": [
    " пыли небес",
    " celestial dust"
  ],
  "ui.fragment.31": [
    "Добыча из сундуков · ",
    "Chest loot · "
  ],
  "ui.fragment.32": [
    "Если не выпала редкость «",
    "If no “"
  ],
  "ui.fragment.33": [
    "Найдено ",
    "Found "
  ],
  "ui.fragment.34": [
    "Добыча в резерве · ",
    "Reserved loot · "
  ],
  "ui.fragment.35": [
    "Следующее качество с ",
    "Next quality at "
  ],
  "ui.fragment.36": [
    "Качество · ",
    "Quality · "
  ],
  "ui.fragment.37": [
    "П",
    "P"
  ],
  "ui.fragment.38": [
    " шт.",
    " pcs"
  ],
  "ui.fragment.39": [
    "Уровень ",
    "Level "
  ],
  "ui.fragment.40": [
    "Суммарное единство пояса · ",
    "Total belt unity · "
  ],
  "ui.fragment.41": [
    " слотов. Активный питомец не включён в эти суммы.",
    " slots. The active pet is excluded from these totals."
  ],
  "ui.fragment.42": [
    "Пояс: ",
    "Belt: "
  ],
  "ui.fragment.43": [
    "Герой: ",
    "Hero: "
  ],
  "ui.fragment.44": [
    " · АТК +15%",
    " · ATK +15%"
  ],
  "ui.fragment.45": [
    "Мировой канал · ",
    "World channel · "
  ],
  "ui.fragment.46": [
    "Ступень ",
    "Tier "
  ],
  "ui.fragment.47": [
    " из 5",
    " of 5"
  ],
  "ui.fragment.48": [
    "Пройдено ",
    "Cleared "
  ],
  "ui.fragment.49": [
    " ур. 135–150",
    " Lv. 135–150"
  ],
  "ui.fragment.50": [
    "Победы ",
    "Victories "
  ],
  "ui.fragment.51": [
    " Древние кубы",
    " Ancient cubes"
  ],
  "ui.fragment.52": [
    " Золото · JP",
    " Gold · JP"
  ],
  "ui.fragment.53": [
    " этаж",
    " floor"
  ],
  "ui.fragment.54": [
    "Модификатор · ",
    "Modifier · "
  ],
  "ui.fragment.55": [
    "До трёх каждого вида на владельца.",
    "Up to three of each type per owner."
  ],
  "ui.fragment.56": [
    "Вид: ",
    "Species: "
  ],
  "ui.fragment.57": [
    "Другие классы · ",
    "Other classes · "
  ],
  "ui.fragment.58": [
    "Камни · ",
    "Stones · "
  ],
  "ui.fragment.59": [
    "Синтез: 3× ",
    "Synthesis: 3× "
  ],
  "ui.fragment.60": [
    "Синтез с уровня ",
    "Synthesis from level "
  ],
  "ui.fragment.61": [
    " золота",
    " gold"
  ],
  "ui.fragment.62": [
    "Только одинаковые группа кузницы и слот, цель +0. Группа этого предмета: ",
    "Requires the same forge group and slot, target +0. This item's group: "
  ],
  "ui.fragment.63": [
    ". Донор остаётся, но становится +0. Избранные, надетые и именные доноры запрещены. Без риска поломки.",
    ". The donor remains but becomes +0. Favorite, equipped and named donors are excluded. No breakage risk."
  ],
  "ui.fragment.64": [
    "В сумке: ",
    "In bag: "
  ],
  "ui.fragment.65": [
    " в сумке",
    " in bag"
  ],
  "ui.fragment.66": [
    "Группа кузницы ",
    "Forge group "
  ],
  "ui.fragment.67": [
    "Улучшение ",
    "Upgrade "
  ],
  "ui.fragment.68": [
    "Заточка +",
    "Enchant +"
  ],
  "ui.fragment.69": [
    "До ограничения: ",
    "Until cap: "
  ],
  "ui.fragment.70": [
    "Пробуждение · ",
    "Awakening · "
  ],
  "ui.fragment.71": [
    "Новый: ",
    "New: "
  ],
  "ui.fragment.72": [
    "Золото: ",
    "Gold: "
  ],
  "ui.fragment.73": [
    " свойств",
    " affixes"
  ],
  "ui.fragment.74": [
    "Оплачено ",
    "Paid "
  ],
  "ui.fragment.75": [
    " золота. Выбор сохраняется после перезагрузки.",
    " gold. The selection persists after reload."
  ],
  "ui.fragment.76": [
    "Закреплено: ",
    "Locked: "
  ],
  "ui.fragment.77": [
    " · фиксированный эффект",
    " · fixed effect"
  ],
  "ui.fragment.78": [
    "Сейчас: ",
    "Current: "
  ],
  "ui.fragment.79": [
    "После замены: ",
    "After replacement: "
  ],
  "ui.fragment.80": [
    "Перековка · ",
    "Reforge · "
  ],
  "ui.fragment.81": [
    " ур.",
    " Lv."
  ],
  "ui.fragment.82": [
    "Подземелья · ",
    "Dungeons · "
  ],
  "ui.fragment.83": [
    " доступно",
    " available"
  ],
  "ui.fragment.84": [
    "Открыть карту мира · ",
    "Open world map · "
  ],
  "ui.fragment.85": [
    "Элитный: ",
    "Elite: "
  ],
  "ui.fragment.86": [
    ". При успехе: ",
    ". On success: "
  ],
  "ui.fragment.87": [
    "Попадание автоатак: ",
    "Basic attack hit chance: "
  ],
  "ui.fragment.88": [
    "Экип. ",
    "Gear "
  ],
  "ui.fragment.89": [
    "Приручение: ",
    "Taming: "
  ],
  "ui.fragment.90": [
    "Карта босса: ",
    "Boss card: "
  ],
  "ui.fragment.91": [
    "Карта мира › ",
    "World map › "
  ],
  "ui.fragment.92": [
    "Только снятые HP. Периодический урон входит в урон навыков. Точность и криты учитывают прямые атаки всей группы. Лечение включает регенерацию.",
    "Only actual HP removed. Damage over time is counted as skill damage. Accuracy and critical hits include all direct party attacks. Healing includes regeneration."
  ],
  "ui.fragment.93": [
    " видов в коллекции",
    " species in collection"
  ],
  "ui.fragment.94": [
    "Карт: ",
    "Cards: "
  ],
  "ui.fragment.95": [
    " видов",
    " species"
  ],
  "ui.fragment.96": [
    "В коллекции ",
    "Collected "
  ],
  "ui.fragment.97": [
    " · без обучения, заточки и экипировки. Учитывает постоянные усиления твоего героя, без временных боевых эффектов.",
    " · no training, enchantment or equipment. Includes your hero's permanent bonuses, excluding temporary combat effects."
  ],
  "ui.fragment.98": [
    " Без боевых эффектов и условных бонусов.",
    " Excludes combat effects and conditional bonuses."
  ],
  "ui.fragment.99": [
    "Выбрано ",
    "Selected "
  ],
  "ui.fragment.100": [
    "/2 · при выборе третьего заменяется первый",
    "/2 · selecting a third replaces the first"
  ],
  "ui.fragment.101": [
    "Выбери два ",
    "Choose two "
  ],
  "ui.fragment.102": [
    "Пустые карты волка · ",
    "Empty wolf cards · "
  ],
  "ui.fragment.103": [
    "Мастерство ",
    "Mastery "
  ],
  "ui.fragment.104": [
    "Зеркальные карты: ",
    "Mirror cards: "
  ],
  "ui.fragment.105": [
    " · защита карты при неудаче после победы.",
    " · card protection on failure after victory."
  ],
  "ui.fragment.106": [
    "Вид · ",
    "Species · "
  ],
  "ui.fragment.107": [
    " · Качество ",
    " · Quality "
  ],
  "ui.fragment.108": [
    "Э",
    "E"
  ],
  "ui.fragment.109": [
    "С ур. ",
    "From Lv. "
  ],
  "ui.fragment.110": [
    " — дополнительные JP.",
    " — extra JP."
  ],
  "ui.fragment.111": [
    "Эволюция ",
    "Evolution "
  ],
  "ui.fragment.112": [
    "Донор ",
    "Donor "
  ],
  "ui.fragment.113": [
    "Зачарование +",
    "Enchant +"
  ],
  "ui.fragment.114": [
    "Шанс ",
    "Chance "
  ],
  "ui.fragment.115": [
    ". Донор расходуется при успехе и при незащищённой неудаче. Только резервные незачарованные существа без экипировки.",
    ". The donor is consumed on success and unprotected failure. Only unenchanted reserve creatures without equipment qualify."
  ],
  "ui.fragment.116": [
    " · Только у призванного существа. Защита хозяина до 6%, урон спутника до 12%.",
    " · Active creatures only. Owner defense up to 6%, companion damage up to 12%."
  ],
  "ui.fragment.117": [
    "Редкая находка: ",
    "Rare find: "
  ],
  "ui.fragment.118": [
    "Модификаторы (",
    "Modifiers ("
  ],
  "ui.fragment.119": [
    "Активность откроется на ",
    "Activity unlocks at level "
  ],
  "ui.fragment.120": [
    " уровне.",
    "."
  ],
  "ui.fragment.121": [
    "Свойства камня (",
    "Stone modifiers ("
  ],
  "ui.fragment.122": [
    " комнат",
    " rooms"
  ],
  "ui.fragment.123": [
    " побед",
    " victories"
  ],
  "ui.fragment.124": [
    " · получено за сеанс (до перезапуска)",
    " · earned this session (until restart)"
  ],
  "ui.fragment.125": [
    "Арена ",
    "Arena "
  ],
  "ui.fragment.126": [
    "Ранг ",
    "Rank "
  ],
  "ui.fragment.127": [
    "Бонус качества: ",
    "Quality bonus: "
  ],
  "ui.fragment.128": [
    "Камни душ · ",
    "Soul stones · "
  ],
  "ui.fragment.129": [
    " · сравнение ступени, не итоговой силы",
    " · tier comparison, not final power"
  ],
  "ui.fragment.130": [
    "Камни ",
    "Stones "
  ],
  "ui.fragment.131": [
    "Основные параметры · ",
    "Core stats · "
  ],
  "ui.fragment.132": [
    "Выбрано: ",
    "Selected: "
  ],
  "ui.fragment.133": [
    "R — ступень по уровню; ▲/▼ — выше/ниже надетой (не итоговая сила). Цвет — редкость, ★ — защита, С — доп. свойство, ",
    "R — level tier; ▲/▼ — higher/lower than equipped (not final power). Color — rarity, ★ — protection, C — extra affix, "
  ],
  "ui.fragment.134": [
    " — уникальный эффект.",
    " — unique effect."
  ],
  "ui.fragment.135": [
    " вещ.",
    " items"
  ],
  "ui.fragment.136": [
    "Глава ",
    "Chapter "
  ],
  "ui.fragment.137": [
    "Твои знакомства · ",
    "Your contacts · "
  ],
  "ui.fragment.138": [
    "Разговор о ",
    "Conversation about "
  ],
  "ui.fragment.139": [
    " встреч",
    " encounters"
  ],
  "ui.fragment.140": [
    "Виртуальные игроки помнят общие разговоры, споры и приключения. Здесь показаны 20 последних связей из ",
    "Virtual players remember conversations, disagreements and adventures. Showing 20 recent connections out of "
  ],
  "ui.fragment.141": [
    ". Отношения влияют на общение, но не на бой и награды.",
    ". Relationships affect conversations, but not combat or rewards."
  ],
  "ui.fragment.142": [
    " сделок",
    " trades"
  ],
  "ui.fragment.143": [
    "Моё место: #",
    "My place: #"
  ],
  "ui.fragment.144": [
    " участников",
    " participants"
  ],
  "ui.fragment.145": [
    "Рейтинг: ",
    "Rating: "
  ],
  "ui.fragment.146": [
    " оч.",
    " pts"
  ],
  "ui.fragment.147": [
    "Дуэли · ",
    "Duels · "
  ],
  "ui.fragment.148": [
    "Арена",
    "Arena"
  ],
  "ui.fragment.149": [
    "Ты ",
    "You "
  ],
  "ui.fragment.150": [
    "Враг ",
    "Enemy "
  ],
  "ui.fragment.151": [
    "Постоянные соперники · ",
    "Recurring opponents · "
  ],
  "ui.fragment.152": [
    " · по числу встреч",
    " · by number of encounters"
  ],
  "ui.fragment.153": [
    " боёв",
    " battles"
  ],
  "ui.fragment.154": [
    " всего",
    " total"
  ],
  "ui.fragment.155": [
    " Путь легенды",
    " Legend's Path"
  ],
  "ui.fragment.156": [
    "Свободно ",
    "Free "
  ],
  "ui.fragment.157": [
    " JP · +1 очко каждые 5 ур. после 50",
    " JP · +1 point every 5 levels after 50"
  ],
  "ui.fragment.158": [
    "До общего лимита: +",
    "Until global cap: +"
  ],
  "ui.fragment.159": [
    "Нет товаров до ур. ",
    "No goods below Lv. "
  ],
  "ui.fragment.160": [
    "с",
    "s"
  ],
  "ui.fragment.161": [
    "Пропуск активен: ",
    "Pass active: "
  ],
  "ui.fragment.162": [
    "Обмен энергии душ",
    "Exchange soul energy"
  ],
  "ui.fragment.163": [
    "Товар для союзников · ",
    "Ally goods · "
  ],
  "ui.fragment.164": [
    "Причина остановки: ",
    "Stop reason: "
  ],
  "ui.fragment.165": [
    "Автоохота",
    "Auto-hunt"
  ],
  "ui.fragment.166": [
    "Добыча и статистика",
    "Loot and statistics"
  ],
  "ui.fragment.167": [
    "С момента обновления · побед ",
    "Since update · victories "
  ],
  "ui.fragment.168": [
    "Отсутствие ",
    "Away for "
  ],
  "ui.fragment.169": [
    "Заданий готово: ",
    "Quests ready: "
  ],
  "ui.fragment.170": [
    "Рынок: ",
    "Market: "
  ],
  "ui.fragment.171": [
    "Побед: ",
    "Victories: "
  ],
  "ui.fragment.172": [
    "Подземелий: ",
    "Dungeons: "
  ],
  "ui.fragment.173": [
    "HP и MP между боями не восстанавливаются автоматически. При выходе или поражении забег теряется, добыча остаётся.",
    "HP and MP do not regenerate automatically between battles. Leaving or defeat ends the run; collected loot is kept."
  ],
  "ui.fragment.174": [
    "Каталог ",
    "Catalog "
  ],
  "ui.fragment.175": [
    " существ. Победы над обычными врагами ранее отдельно не учитывались; для боссов показываем подтверждённый статус.",
    " creatures. Normal enemy victories were not tracked separately before; confirmed status is shown for bosses."
  ],
  "message.0": [
    "Сохранение недоступно. Обнови страницу.",
    "Saving is unavailable. Reload the page."
  ],
  "message.1": [
    "Покупка или продажа недоступна.",
    "Buying or selling is unavailable."
  ],
  "message.2": [
    "Не удалось сохранить сделку. Изменения отменены.",
    "Could not save the transaction. Changes were undone."
  ],
  "message.3": [
    "Офлайн-охота остановлена",
    "Offline hunt stopped"
  ],
  "message.4": [
    "Не удалось сохранить остановку. Не закрывай игру.",
    "Could not save the stop. Do not close the game."
  ],
  "message.5": [
    "Свойство пробуждено",
    "Affix awakened"
  ],
  "message.6": [
    "Пробуждение недоступно",
    "Awakening unavailable"
  ],
  "message.7": [
    "Проверь здоровье, добычу и условия входа",
    "Check your health, loot and entry requirements"
  ],
  "message.8": [
    "Встреча принята",
    "Encounter accepted"
  ],
  "message.9": [
    "Встреча пропущена",
    "Encounter skipped"
  ],
  "message.10": [
    "Освободи ячейку инвентаря.",
    "Free a bag slot."
  ],
  "message.11": [
    "Продано предметов: ",
    "Items sold: "
  ],
  "message.12": [
    "Разобрано предметов: ",
    "Items salvaged: "
  ],
  "message.13": [
    "Предложение изменилось. Проверь цену.",
    "The offer changed. Check the price."
  ],
  "message.14": [
    "Товар куплен",
    "Item purchased"
  ],
  "message.15": [
    "Лот выставлен",
    "Listing created"
  ],
  "message.16": [
    "Лот возвращён",
    "Listing returned"
  ],
  "message.17": [
    "Выручка получена",
    "Revenue collected"
  ],
  "message.18": [
    "Ресурсы перемещены",
    "Resources moved"
  ],
  "message.19": [
    "Обмен выполнен",
    "Exchange completed"
  ],
  "message.20": [
    "Герой восстановлен",
    "Hero restored"
  ],
  "message.21": [
    "Выбранная карта или приручение недоступны.",
    "The selected card or taming is unavailable."
  ],
  "message.22": [
    "Контракт принят",
    "Contract accepted"
  ],
  "message.23": [
    "Награда получена",
    "Reward claimed"
  ],
  "message.24": [
    "Оплата получена",
    "Payment received"
  ],
  "message.25": [
    "Покупка совершена",
    "Purchase completed"
  ],
  "message.26": [
    "Покупка недоступна.",
    "Purchase unavailable."
  ],
  "message.27": [
    "Предмет продан",
    "Item sold"
  ],
  "message.28": [
    "Предмет разобран",
    "Item salvaged"
  ],
  "message.29": [
    "Свойство изменено",
    "Affix changed"
  ],
  "message.30": [
    "Заточка перенесена",
    "Enchantment transferred"
  ],
  "message.31": [
    "Камень создан",
    "Stone created"
  ],
  "message.32": [
    "Камни обменяны",
    "Stones exchanged"
  ],
  "message.33": [
    "Предмет улучшен",
    "Item upgraded"
  ],
  "message.34": [
    "Предмет восстановлен",
    "Item repaired"
  ],
  "message.35": [
    "Камень установлен",
    "Stone socketed"
  ],
  "message.36": [
    "Уровень профессии повышен",
    "Profession level increased"
  ],
  "message.37": [
    "Пассивный навык улучшен",
    "Passive skill improved"
  ],
  "message.38": [
    "Талант улучшен",
    "Talent improved"
  ],
  "message.39": [
    "Таланты сброшены",
    "Talents reset"
  ],
  "message.40": [
    "Навык улучшен",
    "Skill upgraded"
  ],
  "message.41": [
    "Сначала заверши бой или останови офлайн-охоту.",
    "Finish the battle or stop offline hunting first."
  ],
  "message.42": [
    "Аура изменена",
    "Aura changed"
  ],
  "message.43": [
    "Получен сундук стихий",
    "Elemental chest obtained"
  ],
  "message.44": [
    "Защита питомца изменена",
    "Pet protection changed"
  ],
  "message.45": [
    "Питомец отпущен",
    "Pet released"
  ],
  "message.46": [
    "Профиль обновлён в другом окне. Открой игру заново.",
    "Profile updated in another window. Reopen the game."
  ],
  "message.47": [
    "Изменение не сохранено. Ресурсы возвращены.",
    "Change could not be saved. Resources returned."
  ],
  "message.48": [
    "Не удалось подтвердить сохранение.",
    "Could not verify the save."
  ],
  "message.49": [
    "Награда недоступна. Проверь условия и место в сумке.",
    "Reward unavailable. Check requirements and bag space."
  ],
  "message.50": [
    "Сохранение занято. Повтори попытку.",
    "Save is busy. Try again."
  ],
  "message.51": [
    "Не удалось сохранить. Золото и свойства не изменены.",
    "Could not save. Gold and affixes are unchanged."
  ],
  "message.52": [
    "Результат сохранён",
    "Result saved"
  ],
  "message.53": [
    "Сохранение разлома недоступно. Обнови страницу.",
    "Rift save unavailable. Reload the page."
  ],
  "message.54": [
    "Не удалось проверить сохранение. Освободи место и открой игру снова.",
    "Could not verify the save. Free some space and reopen the game."
  ],
  "message.55": [
    "Не удалось сохранить чат.",
    "Could not save chat."
  ],
  "message.56": [
    "Сохранение недоступно.",
    "Saving unavailable."
  ],
  "message.57": [
    "Не удалось сохранить поединок.",
    "Could not save the duel."
  ],
  "message.58": [
    "Получено наград: ",
    "Rewards claimed: "
  ],
  "message.59": [
    "Титул изменён",
    "Title changed"
  ],
  "log.0": [
    "Инвентарь заполнен: добыча продана.",
    "Bag full: loot sold."
  ],
  "log.1": [
    "Ценная добыча сохранена отдельно. Освободи место в сумке.",
    "Valuable loot reserved. Free space in your bag."
  ],
  "log.2": [
    "Неудача. Предмет сохранён.",
    "Failure. Item preserved."
  ],
  "log.3": [
    "Объединение карт не удалось.",
    "Card combination failed."
  ],
  "log.4": [
    "Тяжёлая атака прервана!",
    "Heavy attack interrupted!"
  ],
  "log.5": [
    "Боевой разгон",
    "Combat momentum"
  ],
  "log.6": [
    "Неудача. Донор сохранён.",
    "Failure. Donor preserved."
  ],
  "log.7": [
    "Неудача. Донор израсходован.",
    "Failure. Donor consumed."
  ],
  "log.8": [
    "Дубликат карты максимального ранга продан.",
    "Maximum-rank card duplicate sold."
  ],
  "log.9": [
    "Ты отступил в лагерь.",
    "You retreated to camp."
  ],
  "log.10": [
    "Комната очищена. Можно перейти дальше.",
    "Room cleared. You can proceed."
  ],
  "log.11": [
    "Найден ключ скрытого подземелья.",
    "Hidden dungeon key found."
  ],
  "log.12": [
    "Промах героя",
    "Hero missed"
  ],
  "log.13": [
    "Уклонение от атаки",
    "Attack evaded"
  ],
  "log.14": [
    "Вторая жизнь: реликвия спасла от смертельного удара",
    "Second life: a relic prevented a fatal blow"
  ],
  "log.15": [
    "Сокровищница добавлена к итоговой добыче",
    "Treasure vault added to final loot"
  ],
  "log.16": [
    "Из разлома выходит второй противник",
    "A second enemy emerges from the rift"
  ],
  "log.17": [
    "Добыча: зелье",
    "Loot: potion"
  ],
  "log.18": [
    "Добыча: куб заточки",
    "Loot: enchantment cube"
  ],
  "log.19": [
    "Получены кристаллы",
    "Crystals received"
  ],
  "log.20": [
    "Приручение не удалось. Карта сохранена.",
    "Taming failed. Card preserved."
  ],
  "log.21": [
    "Приручение не удалось. Карта израсходована.",
    "Taming failed. Card consumed."
  ],
  "log.22": [
    "Добыча: куб защиты",
    "Loot: armor cube"
  ],
  "log.23": [
    "Добыча: куб навыков",
    "Loot: skill cube"
  ],
  "log.24": [
    "Усилитель добычи: дополнительный куб атаки",
    "Loot booster: additional attack cube"
  ],
  "log.25": [
    "Редкая добыча: бонус золота и куб навыков",
    "Rare loot: bonus gold and skill cube"
  ],
  "log.26": [
    "Босс готовит тяжёлую атаку!",
    "Boss is preparing a heavy attack!"
  ],
  "log.27": [
    "Забери ценную добычу",
    "Claim valuable loot"
  ],
  "log.28": [
    "Низкое здоровье",
    "Low health"
  ],
  "log.29": [
    "Мало маны",
    "Low mana"
  ],
  "log.30": [
    "Зелья закончились",
    "Out of potions"
  ],
  "log.31": [
    "Инвентарь заполнен",
    "Bag full"
  ],
  "log.32": [
    "Обнаружена случайная встреча",
    "Random encounter found"
  ],
  "log.33": [
    "Не удалось начать бой",
    "Could not start battle"
  ],
  "log.34": [
    "Поражение",
    "Defeat"
  ],
  "log.35": [
    "Добыча получена: ",
    "Loot claimed: "
  ],
  "log.36": [
    "Предмет повреждён: ",
    "Item damaged: "
  ],
  "log.37": [
    "Карта ",
    "Card "
  ],
  "log.38": [
    "Уровень профессии: ",
    "Profession level: "
  ],
  "log.39": [
    "Новая профессия: ",
    "New profession: "
  ],
  "log.40": [
    "Специализация: ",
    "Specialization: "
  ],
  "log.41": [
    "Питомец отпущен: ",
    "Pet released: "
  ],
  "log.42": [
    "Зачарование питомца: ",
    "Pet enchantment: "
  ],
  "log.43": [
    "Получен титул: ",
    "Title obtained: "
  ],
  "log.44": [
    "Задание выполнено: ",
    "Quest completed: "
  ],
  "log.45": [
    "Награда за задание: ",
    "Quest reward: "
  ],
  "log.46": [
    "Добыча: ",
    "Loot: "
  ],
  "log.47": [
    "Дубликат: ",
    "Duplicate: "
  ],
  "log.48": [
    "Карта босса: ",
    "Boss card: "
  ],
  "log.49": [
    "Вход: ",
    "Entered: "
  ],
  "log.50": [
    "Подземелье пройдено: ",
    "Dungeon cleared: "
  ],
  "log.51": [
    "Автоохота остановлена: ",
    "Auto-hunt stopped: "
  ],
  "log.52": [
    "Фильтр добычи: продано ",
    "Loot filter: sold "
  ],
  "log.53": [
    "Добыча: камень разлома «",
    "Loot: rift stone “"
  ],
  "log.54": [
    "Открыт разлом «",
    "Rift opened: “"
  ],
  "log.55": [
    "Порча разлома: ",
    "Rift corruption: "
  ],
  "log.56": [
    "Спутники · ",
    "Companions · "
  ],
  "log.57": [
    "Разлом закрыт: ",
    "Rift closed: "
  ],
  "log.58": [
    "Новый уровень: ",
    "New level: "
  ],
  "log.59": [
    "Случайная встреча: ",
    "Random encounter: "
  ],
  "log.60": [
    "Редкий противник: ",
    "Rare enemy: "
  ],
  "log.61": [
    "Приручение: ",
    "Taming: "
  ],
  "log.62": [
    "Бой: ",
    "Battle: "
  ],
  "log.63": [
    "Пустая карта: ",
    "Empty card: "
  ],
  "log.64": [
    "Приручение успешно: ",
    "Tamed: "
  ],
  "log.65": [
    "Карта навыка: ",
    "Skill card: "
  ],
  "log.66": [
    "Критический удар: ",
    "Critical hit: "
  ],
  "log.67": [
    "Тяжёлая атака: ",
    "Heavy attack: "
  ],
  "log.68": [
    "Подготовка: ",
    "Casting: "
  ],
  "log.69": [
    "Тройной укус ",
    "Triple bite "
  ],
  "log.70": [
    "Аукцион: продано ",
    "Auction: sold "
  ],
  "log.71": [
    "Засада",
    "Ambush"
  ],
  "log.72": [
    "Железный покров",
    "Iron veil"
  ],
  "log.73": [
    "Морозный покров",
    "Frost veil"
  ],
  "log.74": [
    "Звёздный импульс",
    "Star pulse"
  ],
  "log.75": [
    "Пикирование",
    "Dive"
  ],
  "log.76": [
    "Рунный барьер",
    "Rune barrier"
  ],
  "log.77": [
    "Благословение",
    "Blessing"
  ],
  "log.78": [
    "Дыхание древних",
    "Breath of the ancients"
  ],
  "log.template.victory": [
    "Победа: +{xp} EXP, +{jp} JP, +{gold} золота",
    "Victory: +{xp} EXP, +{jp} JP, +{gold} gold"
  ],
  "log.template.defeat": [
    "Поражение. Возвращение в лагерь. Потеря: {gold} золота.",
    "Defeat. Returned to camp. Lost {gold} gold."
  ],
  "log.template.petLevel": [
    "{name}: уровень {level}",
    "{name}: level {level}"
  ],
  "log.template.petEvolution": [
    "{name}: эволюция {stage}, бонус JP +{jp}",
    "{name}: evolution {stage}, bonus JP +{jp}"
  ],
  "log.template.damage": [
    "{name}: {damage} урона",
    "{name}: {damage} damage"
  ],
  "log.template.auction": [
    "Аукцион: продано {name} за {gold} золота после налога.",
    "Auction: sold {name} for {gold} gold after tax."
  ],
  "log.template.duplicate": [
    "{name} · дубликат разобран: +{n} пыли",
    "{name} · duplicate salvaged: +{n} dust"
  ],
  "log.template.soldDuplicate": [
    "{name} · дубликат продан: +{n} золота",
    "{name} · duplicate sold: +{n} gold"
  ],
  "log.template.reward": [
    "{name}: награда получена",
    "{name}: reward claimed"
  ],
  "log.template.escaped": [
    "{name} скрылся",
    "{name} escaped"
  ],
  "log.template.riftResult": [
    "{status} в разломе",
    "{status} in rift"
  ],
  "log.template.phase": [
    "{name}: фаза {n}",
    "{name}: phase {n}"
  ],
  "log.template.rank": [
    "{name} · ранг {n}",
    "{name} · rank {n}"
  ],
  "log.extra.0": [
    "Выбери доступного обычного противника",
    "Choose an available normal enemy"
  ],
  "log.extra.1": [
    "Сначала выйди из подземелья",
    "Leave the dungeon first"
  ],
  "log.extra.2": [
    "Сначала заверши текущий бой",
    "Finish the current battle first"
  ],
  "log.extra.3": [
    "Восстанови здоровье",
    "Restore your health"
  ],
  "log.extra.4": [
    "Получены кристаллы шопа",
    "Shop crystals received"
  ],
  "confirm.bulkSell": [
    "Продать {count} предметов за {gold} золота? Действие необратимо.",
    "Sell {count} items for {gold} gold? This cannot be undone."
  ],
  "confirm.bulkSalvage": [
    "Разобрать {count} предметов? Получишь: {loot}. Предметы исчезнут.",
    "Salvage {count} items for {loot}? The items will be destroyed."
  ],
  "confirm.list": [
    "Выставить «{item}» за {price} золота? Сбор сейчас {fee}, налог с продажи {tax}. При отмене сбор не вернётся.",
    "List “{item}” for {price} gold? Listing fee: {fee}. Sales tax: {tax}. The fee is nonrefundable."
  ],
  "confirm.cancel": [
    "Снять лот? Все предметы вернутся, сбор за размещение останется у аукциона.",
    "Cancel the listing? All items will be returned. The listing fee is nonrefundable."
  ],
  "confirm.safe.cancel": ["Отмена", "Cancel"],
  "confirm.safe.leaveDungeon.title": ["Покинуть подземелье?", "Leave the dungeon?"],
  "confirm.safe.leaveDungeon.body": ["Прогресс этого похода сбросится. Уже полученная добыча останется.", "This run’s progress will be lost. Loot you already earned stays with you."],
  "confirm.safe.leaveDungeon.key": ["Потраченный ключ не вернётся.", "The spent key will not be refunded."],
  "confirm.safe.leaveDungeon.accept": ["Покинуть", "Leave dungeon"],
  "confirm.safe.import.title": ["Загрузить сохранение?", "Load this save?"],
  "confirm.safe.import.body": ["Этот профиль откроется на устройстве. Старые сохранения других версий не изменятся.", "This profile will open on this device. Saves from earlier game versions will not change."],
  "confirm.safe.import.replace": ["Профиль на этом устройстве будет заменён. Если прежний профиль читается, игра оставит его копию.", "The save on this device will be replaced. A backup of your current profile will be kept if it passes validation."],
  "confirm.safe.import.profile": ["{name} · уровень {level}", "{name} · level {level}"],
  "confirm.safe.import.accept": ["Загрузить", "Load save"],
  "confirm.safe.import.replaceAccept": ["Заменить профиль", "Replace profile"],
  "migration.currentActive": ["Заверши текущий бой, выйди из подземелья или останови офлайн-охоту перед импортом.", "Finish the current fight, leave the dungeon, or stop offline hunting before importing."],
  "migration.currentChanged": ["Сохранение изменилось в другом окне. Обнови игру, затем повтори импорт.", "The save changed in another window. Reload the game before importing again."],
  "migration.fileSuccess": ["Сохранение загружено.", "Save loaded."],
  "confirm.safe.recover.title": ["Восстановить проверенную копию?", "Restore this verified backup?"],
  "confirm.safe.recover.body": ["Вернётся прогресс из копии. Опыт и добыча за время после неё не будут начислены повторно.", "The backup’s progress will be restored. Time since then won’t earn XP or loot again."],
  "confirm.safe.recover.accept": ["Восстановить профиль", "Restore profile"],
  "confirm.safe.reset.title": ["Начать игру заново?", "Start a new game?"],
  "confirm.safe.reset.body": ["Текущий герой и его прогресс будут удалены с этого устройства. Отмени, если хочешь сначала сохранить копию.", "This hero and its progress will be deleted from this device. Cancel to export a backup first."],
  "confirm.safe.reset.accept": ["Удалить героя", "Delete hero"],
  "confirm.safe.reset.stale": ["В другом окне уже изменилось сохранение. Обнови игру, прежде чем начинать заново.", "The save changed in another window. Reload the game before starting over."],
  "confirm.safe.reset.failed": ["Не удалось удалить сохранение. Текущий герой остался открыт.", "The save could not be deleted. Your current hero is still open."],
  "confirm.leaveDungeon": [
    "Покинуть подземелье? Ключ и прогресс забега будут потеряны.",
    "Leave the dungeon? The key and run progress will be lost."
  ],
  "confirm.sell": [
    "Продать «{item}» за {gold} золота? Улучшения, камни и пробуждение будут потеряны.",
    "Sell “{item}” for {gold} gold? Upgrades, stones and awakening will be lost."
  ],
  "confirm.salvage": [
    "Разобрать {item}? Получишь {material} ×{count}. Предмет исчезнет.",
    "Salvage {item} for {material} ×{count}? The item will be destroyed."
  ],
  "confirm.reforge": [
    "Перековать за {gold} золота и 1 куб?",
    "Reforge for {gold} gold and 1 cube?"
  ],
  "confirm.transfer": [
    "Перенести +{rank} за {gold} золота? Донор станет +0. Его пробуждение останется на исходной вещи и станет неактивным.",
    "Transfer +{rank} for {gold} gold? The donor resets to +0. Its awakening stays on the donor and becomes inactive."
  ],
  "confirm.craftStone": [
    "Создать {stone} за 3× {base} и {gold} золота?",
    "Create {stone} for 3× {base} and {gold} gold?"
  ],
  "confirm.exchangeStone": [
    "Обменять 2× {from} на {to}?",
    "Exchange 2× {from} for {to}?"
  ],
  "confirm.enchant": [
    "Заточить «{item}» за {gold} золота и 1 куб? Шанс {chance}%. Без защиты предмет может сломаться.",
    "Enchant “{item}” for {gold} gold and 1 cube? Success chance: {chance}%. The item may break without protection."
  ],
  "confirm.unsocket": [
    "Извлечь {stone} за 15 золота? Камень будет уничтожен.",
    "Remove {stone} for 15 gold? The stone will be destroyed."
  ],
  "confirm.evolve": [
    "Эволюционировать сейчас? Поздняя эволюция даёт дополнительные JP.",
    "Evolve now? Evolving later grants extra JP."
  ],
  "confirm.safe.career.title": ["Подтвердить выбор?", "Confirm your choice?"],
  "confirm.safe.career.failed": ["Не удалось сохранить выбор. Обнови игру и попробуй снова.", "The choice wasn’t saved. Reload the game and try again."],
  "confirm.safe.career.accept": ["Подтвердить", "Confirm"],
  "confirm.path": [
    "Выбрать профессию {name}? В этой версии смена необратима.",
    "Choose {name} as your profession? This choice is permanent in this version."
  ],
  "confirm.spec": [
    "Выбрать специализацию {name}? В этой версии смена необратима.",
    "Choose {name} as your specialization? This choice is permanent in this version."
  ],
  "confirm.talents": [
    "Сбросить все таланты и вернуть {jp} JP?",
    "Reset all talents and refund {jp} JP?"
  ],
  "confirm.reset": [
    "Начать заново? Текущий прогресс будет удалён.",
    "Start over? Your current progress will be deleted."
  ],
  "confirm.dispose": [
    "Израсходовать предмет?",
    "Consume this item?"
  ],
  "confirm.awaken": [
    "Потратить {gold} золота и {material} ×{count} за попытку? При отказе оплата не возвращается.",
    "Spend {gold} gold and {material} ×{count} for one attempt? Declining the result does not refund the cost."
  ],
  "confirm.sellRift": [
    "Продать камень за {gold} золота?",
    "Sell the rift stone for {gold} gold?"
  ],
  "confirm.safe.sell.title": ["Продажа предмета", "Sell item"],
  "confirm.safe.sell.accept": ["Продать", "Sell"],
  "confirm.safe.bulkSell.title": ["Продажа предметов", "Sell items"],
  "confirm.safe.bulkSell.accept": ["Продать", "Sell"],
  "confirm.safe.bulkSalvage.title": ["Разбор предметов", "Salvage items"],
  "confirm.safe.bulkSalvage.accept": ["Разобрать", "Salvage"],
  "confirm.safe.sellRift.title": ["Продажа камня разлома", "Sell rift stone"],
  "confirm.safe.sellRift.accept": ["Продать", "Sell"],
  "confirm.leaveRiftSurge": ["Покинуть усиленный бой? Основная добыча сохранится, но ставка на оружейные кубы сгорит.", "Leave the empowered fight? You keep the main loot, but forfeit the weapon cubes."],
  "confirm.safe.leaveRift.title": ["Выход из разлома", "Leave the rift"],
  "confirm.safe.leaveRift.accept": ["Покинуть разлом", "Leave the rift"],
  "confirm.safe.transaction.changed": ["Предметы или условия изменились. Проверь выбор и попробуй снова.", "The items or terms have changed. Check your selection and try again."],
  "confirm.safe.transaction.failed": ["Не удалось сохранить действие. Обнови игру, затем попробуй снова.", "The action wasn’t saved. Reload the game and try again."],
  "confirm.leaveRift": [
    "Покинуть разлом? Потраченный камень и награда за прохождение будут потеряны.",
    "Leave the rift? The consumed stone and completion reward will be lost."
  ],
  "confirm.petEnchantProtected": [
    "Зачаровать за {gold} золота и 1 порошок? При успехе донор исчезнет. Шанс {chance}%.",
    "Enchant for {gold} gold and 1 powder? The donor disappears on success. Success chance: {chance}%."
  ],
  "confirm.petEnchant": [
    "Зачаровать за {gold} золота? Донор исчезнет при любом исходе. Шанс {chance}%.",
    "Enchant for {gold} gold? The donor disappears regardless of outcome. Success chance: {chance}%."
  ],
  "confirm.releasePet": ["Отпустить {name} (ур. {level}) навсегда? Уровень, развитие и зачарование будут потеряны. Предметы спутника вернутся в сумку спутников.","Permanently release {name} (Lv. {level})? Its level, training and enchantment will be lost. Companion equipment will return to the companion bag."],
  "chat.story.0.title": [
    "Упрямый вирм",
    "The Stubborn Wyrm"
  ],
  "chat.story.0.line.0": [
    "Сегодня начинаю охоту за картой вирма. Если пропаду — ищите меня среди монстров.",
    "I'm hunting for a wyrm card today. If I disappear, look for me among the monsters."
  ],
  "chat.story.0.line.1": [
    "Запомнил. Давай только без обещаний продать всю экипировку ради приручения.",
    "Got it. Just don't promise to sell all your gear for a taming attempt."
  ],
  "chat.story.0.line.2": [
    "Первый отчёт: нужной карты нет, зато сумка забита до отказа.",
    "First report: no card, but my bag is bursting at the seams."
  ],
  "chat.story.0.line.3": [
    "Сделай передышку. Вчера у тебя и так был марафон.",
    "Take a break. Yesterday was already a marathon for you."
  ],
  "chat.story.0.line.4": [
    "Карта наконец-то появилась. Я теперь боюсь нажимать приручение.",
    "The card finally dropped. Now I'm scared to hit Tame."
  ],
  "chat.story.0.line.5": [
    "Не спеши. Подготовься, а там как повезёт.",
    "No rush. Get ready, and see how it goes."
  ],
  "chat.story.0.line.6": [
    "Не получилось с первого раза. Зато понял, что не стоит ставить всё на одну попытку.",
    "Didn't work on the first try. At least I learned not to stake everything on one attempt."
  ],
  "chat.story.0.line.7": [
    "Вот это правильный вывод. Вирм никуда не денется, продолжишь в другой день.",
    "That's the lesson. The wyrm isn't going anywhere. Try again another day."
  ],
  "chat.story.1.title": [
    "Долгий путь к реваншу",
    "The Long Road to a Rematch"
  ],
  "chat.story.1.line.0": [
    "Проиграл на арене. Хочу сегодня разобраться, где ошибся.",
    "I lost in the arena. I want to figure out where I went wrong today."
  ],
  "chat.story.1.line.1": [
    "Сначала посмотри историю боя. Реванш на эмоциях редко помогает.",
    "Look at the battle log first. An angry rematch seldom helps."
  ],
  "chat.story.1.line.2": [
    "Разобрался: слишком рано рассчитывал на победу, а защита провалилась.",
    "I've figured it out. I counted on winning too soon, and my defense fell apart."
  ],
  "chat.story.1.line.3": [
    "Попробуй другую тактику, потом сравним результаты.",
    "Try a different tactic and we'll compare the results."
  ],
  "chat.story.1.line.4": [
    "Проверил новую тактику. Пока результат нестабильный, но бой уже выглядит иначе.",
    "I tried the new tactic. Results are mixed, but the fights already feel different."
  ],
  "chat.story.1.line.5": [
    "Значит, есть прогресс. Не суди о сборке по одной победе.",
    "That's progress. Don't judge a build by a single win."
  ],
  "chat.story.1.line.6": [
    "Реванш состоялся! На этот раз получилось выстоять до конца.",
    "I got my rematch! This time I held out to the end."
  ],
  "chat.story.1.line.7": [
    "Поздравляю. Теперь у тебя есть опыт, а не только красивый счёт.",
    "Congratulations. You've gained experience as well as a better score."
  ],
  "chat.story.2.title": [
    "Сундук с сюрпризом",
    "A Chest with a Surprise"
  ],
  "chat.story.2.line.0": [
    "Собираю добычу на маленький праздник. Хочу сегодня открыть сундук и отдохнуть.",
    "I'm gathering loot for a little celebration. I'd like to open a chest and unwind today."
  ],
  "chat.story.2.line.1": [
    "Договорились, только не трать на праздник запас на экипировку.",
    "Deal. Just leave your gear fund alone."
  ],
  "chat.story.2.line.2": [
    "Пока собирал ресурсы, отвлёкся на охоту и чуть не забыл про сундук.",
    "I got sidetracked hunting for resources and almost forgot the chest."
  ],
  "chat.story.2.line.3": [
    "Вот почему у меня всегда записан список целей на вечер.",
    "That's why I always write down my goals for the evening."
  ],
  "chat.story.2.line.4": [
    "Всё готово. Никаких обещаний легендарного дропа, просто любопытно.",
    "All set. I'm not expecting a legendary drop. I'm just curious."
  ],
  "chat.story.2.line.5": [
    "Так даже интереснее. Расскажешь, что получилось?",
    "That's what makes it fun. Will you tell me what you got?"
  ],
  "chat.story.2.line.6": [
    "Обычная добыча, ничего легендарного. Зато хватило на полезное улучшение.",
    "Regular loot, nothing legendary. It paid for a useful upgrade, though."
  ],
  "chat.story.2.line.7": [
    "Считай, праздник состоялся: ожидания не разорились, герой стал сильнее.",
    "I'd call that a celebration. You stayed within budget and your hero got stronger."
  ],
  "chat.story.3.title": [
    "Цена терпения",
    "The Price of Patience"
  ],
  "chat.story.3.line.0": [
    "Выставил накопленную добычу на продажу. Попробую сегодня не обновлять рынок каждые пять секунд.",
    "I've listed the loot I've been saving. I'll try not to refresh the market every five seconds."
  ],
  "chat.story.3.line.1": [
    "Пять секунд? Ты не торговец, ты смотритель аукциона.",
    "Five seconds? You're practically the auctioneer."
  ],
  "chat.story.3.line.2": [
    "Продаж пока мало. Уже хотел изменить план, но решил проверить спрос.",
    "Sales are slow. I nearly changed plans, but I decided to watch demand first."
  ],
  "chat.story.3.line.3": [
    "Не торопись. Важнее понять цену и не мешать себе фармить.",
    "Take your time. Learn what it's worth and get back to farming."
  ],
  "chat.story.3.line.4": [
    "Часть добычи ушла. Остальное пока оставлю, не хочу продавать всё подряд.",
    "Some loot sold. I'll hold on to the rest for now. I don't want to sell everything."
  ],
  "chat.story.3.line.5": [
    "Хороший подход. Рынок не обязан слушаться твоих ожиданий.",
    "Good call. The market doesn't owe you the prices you expect."
  ],
  "chat.story.3.line.6": [
    "Подвёл итог дня: заработал на нужное улучшение и сохранил резерв.",
    "End of day: I earned enough for the upgrade and kept my reserve."
  ],
  "chat.story.3.line.7": [
    "Отлично. Сегодня ты победил самого опасного торгового противника — собственную спешку.",
    "Well done. You beat the toughest opponent on the market: your own impatience."
  ],
  "chat.story.4.title": [
    "Босс, который не сдавался",
    "The Boss That Wouldn't Quit"
  ],
  "chat.story.4.line.0": [
    "Нашёл противника, который оказался крепче моего оптимизма. Попробую победить его сегодня.",
    "Found an enemy tougher than my optimism. I'm going to try to beat it today."
  ],
  "chat.story.4.line.1": [
    "Проверь снаряжение и напарника. Самоуверенность здоровье не восстанавливает.",
    "Check your gear and your companion. Confidence doesn't restore health."
  ],
  "chat.story.4.line.2": [
    "Первый заход неудачный. Зато теперь знаю, в какой момент начинаются проблемы.",
    "First run failed. At least I know where things start to go wrong."
  ],
  "chat.story.4.line.3": [
    "Тогда меняй подход, а не просто повторяй тот же бой.",
    "Change your approach before you repeat the same fight."
  ],
  "chat.story.4.line.4": [
    "Подготовил навыки и попробовал выживать дольше. Уже близко к победе.",
    "I adjusted my skills and tried to survive longer. I'm already close to winning."
  ],
  "chat.story.4.line.5": [
    "Не забудь отдохнуть перед следующей попыткой, ошибки от спешки тоже считаются.",
    "Take a break before the next try. Rushing can cost you the fight too."
  ],
  "chat.story.4.line.6": [
    "Наконец справился! Добыча скромная, но победа стоила усилий.",
    "Finally got it! The loot was modest, but the win was worth it."
  ],
  "chat.story.4.line.7": [
    "Вот ради таких моментов и хочется возвращаться в подземелья.",
    "That's the kind of fight that keeps me coming back to dungeons."
  ],
  "chat.story.5.title": [
    "Новый мастер",
    "A New Master"
  ],
  "chat.story.5.line.0": [
    "Взялся разобрать свою профессию как следует. Не хочу больше выбирать навыки наугад.",
    "I'm finally learning my profession properly. I'm tired of picking skills at random."
  ],
  "chat.story.5.line.1": [
    "Начни с того, какие способности помогают именно в твоих обычных боях.",
    "Start with the abilities that help in the fights you do most often."
  ],
  "chat.story.5.line.2": [
    "Составил список полезных навыков. Оказалось, я раньше недооценивал несколько из них.",
    "I made a list of useful skills. Turns out I'd overlooked a few."
  ],
  "chat.story.5.line.3": [
    "Отлично. Теперь проверяй изменения по одному, так проще понять эффект.",
    "Great. Try one change at a time so you can see what it does."
  ],
  "chat.story.5.line.4": [
    "На тренировке новая комбинация показала себя лучше, хотя не во всех ситуациях.",
    "The new combination worked better in training, though it still has weak spots."
  ],
  "chat.story.5.line.5": [
    "Это нормально. Универсального ответа на каждого противника нет.",
    "That's normal. No tactic works against every opponent."
  ],
  "chat.story.5.line.6": [
    "Оставил две разные тактики и теперь понимаю, когда какую выбирать.",
    "I've kept two tactics and know when to use each one now."
  ],
  "chat.story.5.line.7": [
    "Поздравляю с маленьким открытием. Мастерство начинается с таких наблюдений.",
    "Nice discovery. That's how you get to know your profession."
  ],
  "chat.story.6.title": [
    "Подарок новичку",
    "A Gift for a Newcomer"
  ],
  "chat.story.6.line.0": [
    "Вспоминаю свои первые уровни. Кажется, я тогда путался буквально во всех меню.",
    "I remember my first few levels. I think I got lost in every single menu."
  ],
  "chat.story.6.line.1": [
    "Ты ещё спрашивал, зачем вообще сравнивать характеристики предметов.",
    "You even asked why anyone would compare item stats."
  ],
  "chat.story.6.line.2": [
    "Решил собрать несколько простых советов для новичков. Без огромной энциклопедии.",
    "I'm putting together a few simple tips for newcomers. Nothing encyclopedic."
  ],
  "chat.story.6.line.3": [
    "Начни с экипировки и питомца, а остальное добавляй постепенно.",
    "Start with gear and a pet, then add the rest gradually."
  ],
  "chat.story.6.line.4": [
    "Черновик готов. Главное — объяснить, что не надо покупать всё подряд.",
    "The draft is ready. The main thing is telling people they don't need to buy everything."
  ],
  "chat.story.6.line.5": [
    "И что поражение от сильного противника не означает плохую профессию.",
    "And losing to a strong opponent doesn't mean they picked the wrong profession."
  ],
  "chat.story.6.line.6": [
    "Закончил заметки. Сам вспомнил пару полезных вещей, пока писал.",
    "Finished the notes. I remembered a couple of useful things while writing them."
  ],
  "chat.story.6.line.7": [
    "Так всегда бывает: когда объясняешь другому, начинаешь лучше понимать сам.",
    "That's how it goes. Explaining something to someone else helps you understand it better."
  ],
  "chat.story.7.title": [
    "Вечер без гонки",
    "An Evening at Your Own Pace"
  ],
  "chat.story.7.line.0": [
    "Сегодня эксперимент: играю спокойно, никаких планов по рекордам.",
    "Today's experiment: take it easy and forget about setting records."
  ],
  "chat.story.7.line.1": [
    "Поддерживаю. Иногда мир интереснее, если не смотреть на счётчики.",
    "I'm with you. Sometimes the world's more interesting when you stop watching the numbers."
  ],
  "chat.story.7.line.2": [
    "Первый час прошёл неожиданно приятно. Зашёл в старую область и вспомнил начало приключений.",
    "The first hour was surprisingly nice. I revisited an old area and remembered my first adventures."
  ],
  "chat.story.7.line.3": [
    "Вот видишь. Даже знакомые места иногда дают повод улыбнуться.",
    "See? Even familiar places can give you a reason to smile."
  ],
  "chat.story.7.line.4": [
    "Потом всё-таки захотелось проверить экипировку, но без бесконечных сравнений.",
    "I did end up checking my gear, but I skipped the endless comparisons."
  ],
  "chat.story.7.line.5": [
    "Главное, что ты сам выбираешь темп, а не список дел.",
    "What matters is that you set the pace yourself."
  ],
  "chat.story.7.line.6": [
    "Ухожу отдыхать с хорошим настроением. Сегодня не было рекордов, зато было удовольствие.",
    "I'm logging off in a good mood. No records today, just a good time."
  ],
  "chat.story.7.line.7": [
    "Хороший вечер. Увидимся в мире, когда захочется вернуться.",
    "Sounds like a good evening. See you in the world whenever you feel like coming back."
  ],
  "chat.story.completed": [
    "Завершена",
    "Complete"
  ],
  "chat.story.chapter": [
    "Глава {chapter} из {total}",
    "Chapter {chapter} of {total}"
  ],
  "chat.ambient.hello.0": [
    "Всем доброго вечера!",
    "Good evening, everyone!"
  ],
  "chat.ambient.hello.1": [
    "Привет всем, кто сейчас в мире.",
    "Hello to everyone in the world right now."
  ],
  "chat.ambient.hello.2": [
    "Сегодня снова в строю.",
    "Back in action today."
  ],
  "chat.ambient.hello.3": [
    "Удачной охоты всем!",
    "Happy hunting, everyone!"
  ],
  "chat.ambient.hello.4": [
    "Наконец-то нашлось время поиграть.",
    "I finally found time to play."
  ],
  "chat.ambient.hello.5": [
    "Кто тоже сегодня ненадолго?",
    "Anyone else only on for a bit today?"
  ],
  "chat.ambient.hunt.0": [
    "Пойду ещё немного поохочусь.",
    "I'm going to hunt a little longer."
  ],
  "chat.ambient.hunt.1": [
    "На охоте сегодня не скучно.",
    "Hunting's lively today."
  ],
  "chat.ambient.hunt.2": [
    "Проверяю новый маршрут охоты.",
    "I'm testing a new hunting route."
  ],
  "chat.ambient.hunt.3": [
    "Ещё несколько боёв и передышка.",
    "A few more battles, then a break."
  ],
  "chat.ambient.hunt.4": [
    "Люблю охоту без спешки.",
    "I like taking my time on a hunt."
  ],
  "chat.ambient.hunt.5": [
    "Сначала охота, потом отдых.",
    "Hunt first, rest later."
  ],
  "chat.ambient.dungeon.0": [
    "Продолжаю исследовать подземелья.",
    "I'm still exploring the dungeons."
  ],
  "chat.ambient.dungeon.1": [
    "В подземельях важнее не спешить.",
    "It pays to take your time in a dungeon."
  ],
  "chat.ambient.dungeon.2": [
    "Перед следующим заходом проверю снаряжение.",
    "I'll check my gear before the next run."
  ],
  "chat.ambient.dungeon.3": [
    "Интересно, что ждёт за следующим поворотом.",
    "I wonder what's around the next corner."
  ],
  "chat.ambient.dungeon.4": [
    "Подземелья — моё любимое занятие.",
    "Dungeons are my favorite part."
  ],
  "chat.ambient.dungeon.5": [
    "Надо подготовиться к следующему боссу.",
    "I need to get ready for the next boss."
  ],
  "chat.ambient.market.0": [
    "Загляну на рынок, присматриваю экипировку.",
    "I'll check the market for gear."
  ],
  "chat.ambient.market.1": [
    "Сравниваю предложения на аукционе.",
    "I'm comparing auction listings."
  ],
  "chat.ambient.market.2": [
    "Пока придержу свои ресурсы.",
    "I'll hold on to my resources for now."
  ],
  "chat.ambient.market.3": [
    "Сначала проверю цены, потом решу.",
    "I'll check prices before deciding."
  ],
  "chat.ambient.market.4": [
    "На рынке тоже нужно терпение.",
    "Trading takes patience too."
  ],
  "chat.ambient.market.5": [
    "Смотрю, что пригодится для улучшений.",
    "I'm looking for materials for upgrades."
  ],
  "chat.ambient.training.0": [
    "Сегодня уделю время тренировкам.",
    "I'll spend some time training today."
  ],
  "chat.ambient.training.1": [
    "Хочу разобраться с новой комбинацией навыков.",
    "I want to work out a new skill combination."
  ],
  "chat.ambient.training.2": [
    "Постепенно улучшаю свою сборку.",
    "I'm improving my build bit by bit."
  ],
  "chat.ambient.training.3": [
    "Тренировки полезнее, чем кажется.",
    "Training helps more than you'd think."
  ],
  "chat.ambient.training.4": [
    "Проверяю, какой навык развивать дальше.",
    "I'm deciding which skill to level next."
  ],
  "chat.ambient.training.5": [
    "Сначала мастерство, потом сложные противники.",
    "Master the basics before taking on tougher enemies."
  ],
  "chat.ambient.pets.0": [
    "Люблю развивать питомцев.",
    "I love raising pets."
  ],
  "chat.ambient.pets.1": [
    "Думаю, кого из питомцев тренировать дальше.",
    "I'm deciding which pet to train next."
  ],
  "chat.ambient.pets.2": [
    "Хороший питомец меняет стиль игры.",
    "A good pet changes how you play."
  ],
  "chat.ambient.pets.3": [
    "Не забывайте про пояс питомцев.",
    "Don't forget about the pet belt."
  ],
  "chat.ambient.pets.4": [
    "Коллекция питомцев — отдельное приключение.",
    "Collecting pets is an adventure of its own."
  ],
  "chat.ambient.pets.5": [
    "С питомцем на охоте веселее.",
    "Hunting is more fun with a pet."
  ],
  "chat.ambient.rest.0": [
    "Устрою небольшую передышку.",
    "I'll take a quick break."
  ],
  "chat.ambient.rest.1": [
    "Пока отдохну в городе.",
    "I'll rest in town for a bit."
  ],
  "chat.ambient.rest.2": [
    "Не обязательно всё делать за один заход.",
    "You don't have to do everything in one session."
  ],
  "chat.ambient.rest.3": [
    "Сегодня играю в спокойном темпе.",
    "I'm taking it easy today."
  ],
  "chat.ambient.rest.4": [
    "Немного передохну и продолжу.",
    "I'll rest a bit, then keep going."
  ],
  "chat.ambient.rest.5": [
    "Всем хорошего отдыха!",
    "Enjoy your break, everyone!"
  ],
  "chat.ambient.help.0": [
    "Если сложно, попробуй улучшить экипировку и навыки.",
    "If you're struggling, try improving your gear and skills."
  ],
  "chat.ambient.help.1": [
    "Стоит проверить требования к уровню и профессии.",
    "Check the level and profession requirements."
  ],
  "chat.ambient.help.2": [
    "Не забывай про зелья и питомцев.",
    "Don't forget your potions and pets."
  ],
  "chat.ambient.help.3": [
    "Лучше подготовиться, чем торопиться.",
    "It pays to prepare before rushing in."
  ],
  "chat.ambient.help.4": [
    "Сравнивай характеристики, а не только редкость.",
    "Compare the stats as well as the rarity."
  ],
  "chat.ambient.help.5": [
    "Можно начать с более лёгкой охоты.",
    "You can start with an easier hunt."
  ],
  "chat.reply.hello.0": [
    "Привет! Удачных приключений.",
    "Hi! Good luck on your adventures."
  ],
  "chat.reply.hello.1": [
    "Рад видеть тебя в мире.",
    "Good to see you in the world."
  ],
  "chat.reply.hello.2": [
    "И тебе хорошей игры!",
    "Have a good game too!"
  ],
  "chat.reply.hunt.0": [
    "Да, охота — хороший способ развиваться.",
    "Yeah, hunting's a good way to progress."
  ],
  "chat.reply.hunt.1": [
    "Попробуй подобрать противника под свою экипировку.",
    "Try picking an enemy that suits your gear."
  ],
  "chat.reply.hunt.2": [
    "Я тоже сейчас занимаюсь охотой.",
    "I'm out hunting right now too."
  ],
  "chat.reply.dungeon.0": [
    "Для подземелья лучше подготовиться заранее.",
    "It's worth preparing before entering a dungeon."
  ],
  "chat.reply.dungeon.1": [
    "Сложные боссы требуют терпения.",
    "Tough bosses take patience."
  ],
  "chat.reply.dungeon.2": [
    "Интересно, как пройдёт следующий заход.",
    "I wonder how the next run will go."
  ],
  "chat.reply.market.0": [
    "Сравни цены перед покупкой.",
    "Compare prices before you buy."
  ],
  "chat.reply.market.1": [
    "Я бы не спешил тратить все ресурсы.",
    "I wouldn't rush to spend all your resources."
  ],
  "chat.reply.market.2": [
    "Рынок стоит проверять время от времени.",
    "It's worth checking the market now and then."
  ],
  "chat.reply.training.0": [
    "Мне тоже нравится постепенно улучшать навыки.",
    "I like improving my skills bit by bit too."
  ],
  "chat.reply.training.1": [
    "Попробуй развивать то, что подходит твоей профессии.",
    "Try developing skills that fit your profession."
  ],
  "chat.reply.training.2": [
    "Хорошая сборка важнее спешки.",
    "Take your time and put together a good build."
  ],
  "chat.reply.pets.0": [
    "Питомцы — моя любимая часть игры.",
    "Pets are my favorite part of the game."
  ],
  "chat.reply.pets.1": [
    "Попробуй сравнить способности питомцев.",
    "Try comparing your pets' abilities."
  ],
  "chat.reply.pets.2": [
    "Развивать питомца всегда интересно.",
    "Raising a pet is always fun."
  ],
  "chat.reply.rest.0": [
    "Иногда передышка не помешает.",
    "A little break won't hurt."
  ],
  "chat.reply.rest.1": [
    "Согласен, можно играть в своём темпе.",
    "Agreed, you can go at your own pace."
  ],
  "chat.reply.rest.2": [
    "Увидимся в мире!",
    "See you in the world!"
  ],
  "chat.reply.help.0": [
    "Попробуй посмотреть игровую справку.",
    "Try checking the in-game guide."
  ],
  "chat.reply.help.1": [
    "Лучше начать с характеристик и экипировки.",
    "Start with your stats and gear."
  ],
  "chat.reply.help.2": [
    "Если не получается, выбери противника попроще.",
    "If you're having trouble, choose an easier enemy."
  ],
  "chat.reply.other.0": [
    "Не обязательно соглашаться, у каждого своя сборка.",
    "We don't have to agree. Everyone has their own build."
  ],
  "chat.reply.other.1": [
    "Давай сравним результаты, а не будем спорить.",
    "Let's compare results."
  ],
  "chat.reply.other.2": [
    "У каждого подхода есть преимущества.",
    "Each approach has its strengths."
  ],
  "chat.style.0": [
    " Надо стать сильнее.",
    " I need to get stronger."
  ],
  "chat.style.1": [
    " Интересно.",
    " Interesting."
  ],
  "chat.style.2": [
    " Без лишних затрат.",
    " No need to overspend."
  ],
  "chat.style.3": [
    " Всему своё время.",
    " All in good time."
  ],
  "chat.style.4": [
    " Вперёд!",
    " Let's go!"
  ],
  "chat.ui.enabled": [
    "включён",
    "on"
  ],
  "chat.ui.disabled": [
    "выключен",
    "off"
  ],
  "chat.ui.history": [
    "История мирового чата",
    "World chat history"
  ],
  "chat.ui.placeholder": [
    "Написать в мировой чат",
    "Write in world chat"
  ],
  "chat.ui.message": [
    "Сообщение",
    "Message"
  ],
  "chat.ui.send": [
    "Отправить сообщение",
    "Send message"
  ],
  "chat.script.hello.0.0": [
    "Всем привет, кто сегодня надолго?",
    "Hi, everyone! Who's on for a while today?"
  ],
  "chat.script.hello.0.1": [
    "Я на пару часов.",
    "I've got a couple of hours."
  ],
  "chat.script.hello.0.2": [
    "Что планируешь?",
    "What's the plan?"
  ],
  "chat.script.hello.0.3": [
    "Сначала разберу сумку, потом охота.",
    "Sort my bag first, then hunt."
  ],
  "chat.script.hello.0.4": [
    "У меня тоже гора вещей.",
    "I've got a pile of gear too."
  ],
  "chat.script.hello.0.5": [
    "Удачи с добычей!",
    "Good luck with the drops!"
  ],
  "chat.script.hello.1.0": [
    "Кто недавно начинал нового героя?",
    "Anyone start a new hero recently?"
  ],
  "chat.script.hello.1.1": [
    "Я пробовал другую профессию.",
    "I tried another profession."
  ],
  "chat.script.hello.1.2": [
    "Как ощущения?",
    "How's it going?"
  ],
  "chat.script.hello.1.3": [
    "Непривычно, зато интересно открывать умения.",
    "It's different. Discovering the skills is fun."
  ],
  "chat.script.hello.1.4": [
    "Тоже хочется попробовать.",
    "I'd like to try it too."
  ],
  "chat.script.hello.1.5": [
    "У каждой профессии свой стиль.",
    "Every profession has its own style."
  ],
  "chat.script.hello.2.0": [
    "Как настроение у народа?",
    "How's everybody doing?"
  ],
  "chat.script.hello.2.1": [
    "Наконец добрался до города.",
    "I finally made it to town."
  ],
  "chat.script.hello.2.2": [
    "Я ещё в дороге.",
    "I'm still on the road."
  ],
  "chat.script.hello.2.3": [
    "Тут удобно проверить снаряжение.",
    "This is a good place to check your gear."
  ],
  "chat.script.hello.2.4": [
    "Тогда тоже загляну.",
    "I'll drop by too."
  ],
  "chat.script.hello.2.5": [
    "Хорошей игры!",
    "Have fun!"
  ],
  "chat.script.hello.3.0": [
    "Сегодня играю без спешки.",
    "I'm taking my time today."
  ],
  "chat.script.hello.3.1": [
    "Поддерживаю, можно спокойно развиваться.",
    "Same here. There's no rush to level up."
  ],
  "chat.script.hello.3.2": [
    "Иногда хочется побродить по миру.",
    "Sometimes it's nice just to roam."
  ],
  "chat.script.hello.3.3": [
    "Мне нравятся старые области.",
    "I like revisiting the older areas."
  ],
  "chat.script.hello.3.4": [
    "Приятно видеть, как вырос герой.",
    "It's nice to see how far your hero has come."
  ],
  "chat.script.hello.3.5": [
    "Ради этого и играю.",
    "That's why I play."
  ],
  "chat.script.hello.4.0": [
    "Кто ещё разбирается в игре?",
    "Anyone else still figuring the game out?"
  ],
  "chat.script.hello.4.1": [
    "Я пока осваиваю меню.",
    "I'm still learning the menus."
  ],
  "chat.script.hello.4.2": [
    "С чего начал?",
    "Where did you start?"
  ],
  "chat.script.hello.4.3": [
    "С охоты и улучшения оружия.",
    "Hunting and upgrading my weapon."
  ],
  "chat.script.hello.4.4": [
    "Питомцев тоже стоит попробовать.",
    "Pets are worth trying too."
  ],
  "chat.script.hello.4.5": [
    "Следующими займусь ими.",
    "I'll look at them next."
  ],
  "chat.script.hello.5.0": [
    "Опять спорят о лучшей профессии.",
    "People are arguing about the best profession again."
  ],
  "chat.script.hello.5.1": [
    "Твоя любимая совсем не универсальна.",
    "Your favorite isn't good at everything."
  ],
  "chat.script.hello.5.2": [
    "Я и не говорил, что подходит всем.",
    "I never said it was for everyone."
  ],
  "chat.script.hello.5.3": [
    "Тогда не называй остальные бесполезными.",
    "Then stop calling the others useless."
  ],
  "chat.script.hello.5.4": [
    "Ладно, немного перегнул.",
    "All right, I went a little far."
  ],
  "chat.script.hello.5.5": [
    "Вот и договорились.",
    "Glad we settled that."
  ],
  "chat.script.hunt.0.0": [
    "Кто как выбирает место фарма?",
    "How do you pick a farming spot?"
  ],
  "chat.script.hunt.0.1": [
    "Я смотрю на стабильность боёв.",
    "I look for consistent fights."
  ],
  "chat.script.hunt.0.2": [
    "А если награда за сильного выше?",
    "What if stronger enemies pay better?"
  ],
  "chat.script.hunt.0.3": [
    "Не всегда выгодно тратить много зелий.",
    "Using a lot of potions can wipe out the gain."
  ],
  "chat.script.hunt.0.4": [
    "Значит, сравнить маршруты?",
    "So compare routes?"
  ],
  "chat.script.hunt.0.5": [
    "Да, стабильная охота удобнее.",
    "Yeah, consistency makes hunting easier."
  ],
  "chat.script.hunt.1.0": [
    "В новой области враги крепче.",
    "Enemies are tougher in the new area."
  ],
  "chat.script.hunt.1.1": [
    "Проверь защиту и точность.",
    "Check your defense and accuracy."
  ],
  "chat.script.hunt.1.2": [
    "Урон есть, но часто промахиваюсь.",
    "My damage is fine, but I miss a lot."
  ],
  "chat.script.hunt.1.3": [
    "Начни с характеристик попадания.",
    "Start with your hit rate."
  ],
  "chat.script.hunt.1.4": [
    "Проверю экипировку.",
    "I'll check my gear."
  ],
  "chat.script.hunt.1.5": [
    "После улучшения сравни бои.",
    "Compare your fights after upgrading."
  ],
  "chat.script.hunt.2.0": [
    "На охоте постоянно пью зелья.",
    "I keep drinking potions while hunting."
  ],
  "chat.script.hunt.2.1": [
    "Может, враги пока слишком сильные?",
    "Maybe the enemies are too strong for now?"
  ],
  "chat.script.hunt.2.2": [
    "В старой области опыт медленнее.",
    "EXP comes slower in the old area."
  ],
  "chat.script.hunt.2.3": [
    "Зато меньше затрат и риска.",
    "You'll spend less and take fewer risks."
  ],
  "chat.script.hunt.2.4": [
    "Вернусь туда до улучшения брони.",
    "I'll go back there until my armor improves."
  ],
  "chat.script.hunt.2.5": [
    "Потом снова попробуешь новую область.",
    "Then try the new area again."
  ],
  "chat.script.hunt.3.0": [
    "Мне нравятся автонавыки.",
    "I like automatic skills."
  ],
  "chat.script.hunt.3.1": [
    "Я некоторые оставляю ручными.",
    "I leave some on manual."
  ],
  "chat.script.hunt.3.2": [
    "Чтобы экономить ману?",
    "To save mana?"
  ],
  "chat.script.hunt.3.3": [
    "Да, особенно на простых врагах.",
    "Yeah, especially against easy enemies."
  ],
  "chat.script.hunt.3.4": [
    "Попробую изменить настройки.",
    "I'll try changing the settings."
  ],
  "chat.script.hunt.3.5": [
    "Следи и за расходом зелий.",
    "Keep an eye on potion use too."
  ],
  "chat.script.hunt.4.0": [
    "Когда пора менять маршрут?",
    "When is it time to change routes?"
  ],
  "chat.script.hunt.4.1": [
    "Когда обычные враги уже простые.",
    "When normal enemies are easy."
  ],
  "chat.script.hunt.4.2": [
    "А элитных проверять сразу?",
    "Should I test the elites right away?"
  ],
  "chat.script.hunt.4.3": [
    "Сначала подготовь экипировку.",
    "Get your gear ready first."
  ],
  "chat.script.hunt.4.4": [
    "Начну с соседней области.",
    "I'll start in the next area."
  ],
  "chat.script.hunt.4.5": [
    "Элитные никуда не денутся.",
    "The elites aren't going anywhere."
  ],
  "chat.script.hunt.5.0": [
    "Фармить слабых мобов — пустая трата времени.",
    "Farming weak mobs is a waste of time."
  ],
  "chat.script.hunt.5.1": [
    "Не согласен, я считаю прибыль, не только опыт.",
    "I disagree. I count profit as well as EXP."
  ],
  "chat.script.hunt.5.2": [
    "Да ты просто боишься элитных.",
    "You're just afraid of elites."
  ],
  "chat.script.hunt.5.3": [
    "Не хочу сжигать зелья ради цифр.",
    "I don't want to burn through potions to raise a number."
  ],
  "chat.script.hunt.5.4": [
    "Хорошо, сравним результат за час.",
    "Fine, let's compare an hour of farming."
  ],
  "chat.script.hunt.5.5": [
    "Вот это нормальный аргумент.",
    "Now that's a fair comparison."
  ],
  "chat.script.dungeon.0.0": [
    "Что проверяете перед подземельем?",
    "What do you check before a dungeon?"
  ],
  "chat.script.dungeon.0.1": [
    "Зелья и состояние экипировки.",
    "Potions and gear condition."
  ],
  "chat.script.dungeon.0.2": [
    "Питомец на урон или поддержку?",
    "Damage pet or support pet?"
  ],
  "chat.script.dungeon.0.3": [
    "Зависит от нужд героя.",
    "Depends on what your hero needs."
  ],
  "chat.script.dungeon.0.4": [
    "У меня слабая выживаемость.",
    "I have trouble staying alive."
  ],
  "chat.script.dungeon.0.5": [
    "Тогда поддержка пригодится.",
    "Support would help, then."
  ],
  "chat.script.dungeon.1.0": [
    "На боссе не хватает урона.",
    "I don't deal enough damage to the boss."
  ],
  "chat.script.dungeon.1.1": [
    "Посмотри используемые навыки.",
    "Check the skills you're using."
  ],
  "chat.script.dungeon.1.2": [
    "Часто всё на откате.",
    "They're often all on cooldown."
  ],
  "chat.script.dungeon.1.3": [
    "Измени порядок применения.",
    "Change the order you use them in."
  ],
  "chat.script.dungeon.1.4": [
    "Проверю на обычных врагах.",
    "I'll test it on normal enemies."
  ],
  "chat.script.dungeon.1.5": [
    "Так проще заметить разницу.",
    "That makes the difference easier to see."
  ],
  "chat.script.dungeon.2.0": [
    "Разломы пока сложноваты.",
    "Rifts are a bit tough for me right now."
  ],
  "chat.script.dungeon.2.1": [
    "Внимательно читай модификаторы.",
    "Read the modifiers carefully."
  ],
  "chat.script.dungeon.2.2": [
    "Раньше выбирал только по награде.",
    "I used to pick them by reward."
  ],
  "chat.script.dungeon.2.3": [
    "Награда не поможет, если не завершишь забег.",
    "The reward won't help if you can't finish the run."
  ],
  "chat.script.dungeon.2.4": [
    "Теперь сравню условия.",
    "I'll compare the conditions next time."
  ],
  "chat.script.dungeon.2.5": [
    "Не рискуй всеми ресурсами сразу.",
    "Don't risk all your resources at once."
  ],
  "chat.script.dungeon.3.0": [
    "Хочу собрать карты всех боссов.",
    "I want every boss card."
  ],
  "chat.script.dungeon.3.1": [
    "Тоже пополняю коллекцию.",
    "I'm working on my collection too."
  ],
  "chat.script.dungeon.3.2": [
    "Выбираешь только полезные классу?",
    "Do you only pick cards for your class?"
  ],
  "chat.script.dungeon.3.3": [
    "Сначала их, потом остальные для комплектов.",
    "Those first, then the others for set bonuses."
  ],
  "chat.script.dungeon.3.4": [
    "Так прогресс заметнее.",
    "That makes progress easier to see."
  ],
  "chat.script.dungeon.3.5": [
    "Коллекция вырастет со временем.",
    "The collection will grow in time."
  ],
  "chat.script.dungeon.4.0": [
    "Застрял в подземелье, что делать?",
    "I'm stuck in a dungeon. Any tips?"
  ],
  "chat.script.dungeon.4.1": [
    "Не нужно проходить с первой попытки.",
    "You don't have to clear it on your first try."
  ],
  "chat.script.dungeon.4.2": [
    "Жаль уходить после подготовки.",
    "It feels bad leaving after all that preparation."
  ],
  "chat.script.dungeon.4.3": [
    "Зато поймёшь, где не хватает силы.",
    "You'll know where your build needs work."
  ],
  "chat.script.dungeon.4.4": [
    "Проверю защиту и лечение.",
    "I'll check defense and healing."
  ],
  "chat.script.dungeon.4.5": [
    "Следующая попытка будет лучше.",
    "You'll be better prepared next time."
  ],
  "chat.script.dungeon.5.0": [
    "Этого босса пора ослабить!",
    "This boss needs a nerf!"
  ],
  "chat.script.dungeon.5.1": [
    "Нет, сложные боссы нужны.",
    "Tough bosses are part of the game."
  ],
  "chat.script.dungeon.5.2": [
    "Не у всех такая экипировка, как у тебя.",
    "Not everyone has your gear."
  ],
  "chat.script.dungeon.5.3": [
    "А зачем тогда улучшать героя?",
    "Then what are upgrades for?"
  ],
  "chat.script.dungeon.5.4": [
    "Ладно, попробую другую сборку.",
    "All right, I'll try another build."
  ],
  "chat.script.dungeon.5.5": [
    "После этого обсудим сложность.",
    "Then we can talk about the difficulty."
  ],
  "chat.script.market.0.0": [
    "На аукционе легко спустить золото.",
    "It's easy to blow your gold at the auction."
  ],
  "chat.script.market.0.1": [
    "Я заранее выбираю нужное.",
    "I decide what I need before looking."
  ],
  "chat.script.market.0.2": [
    "Редкие вещи выглядят заманчиво.",
    "Rare items are tempting."
  ],
  "chat.script.market.0.3": [
    "Сравни свойства с надетыми.",
    "Compare their affixes with what you're wearing."
  ],
  "chat.script.market.0.4": [
    "Цвет рамки не всегда решает.",
    "The border color isn't everything."
  ],
  "chat.script.market.0.5": [
    "Оставь запас на улучшения.",
    "Keep some gold for upgrades."
  ],
  "chat.script.market.1.0": [
    "Кубы копить или тратить?",
    "Save cubes or spend them?"
  ],
  "chat.script.market.1.1": [
    "Часть оставляю на будущие вещи.",
    "I keep some for future gear."
  ],
  "chat.script.market.1.2": [
    "Даже если оружие ещё полезно?",
    "Even if your weapon is still good?"
  ],
  "chat.script.market.1.3": [
    "Немного улучшить можно.",
    "A small upgrade can be worthwhile."
  ],
  "chat.script.market.1.4": [
    "Распределю запас разумнее.",
    "I'll plan my spending better."
  ],
  "chat.script.market.1.5": [
    "Главное, польза в бою.",
    "What matters is how it helps in battle."
  ],
  "chat.script.market.2.0": [
    "В сумке много лишних вещей.",
    "My bag is full of spare gear."
  ],
  "chat.script.market.2.1": [
    "Часть продай, часть разбери.",
    "Sell some and salvage the rest."
  ],
  "chat.script.market.2.2": [
    "Боюсь потерять нужный предмет.",
    "I'm afraid I'll lose something useful."
  ],
  "chat.script.market.2.3": [
    "Отметь его избранным.",
    "Mark it as a favorite."
  ],
  "chat.script.market.2.4": [
    "Это упростит сортировку.",
    "That'll make sorting easier."
  ],
  "chat.script.market.2.5": [
    "Потом решишь, куда деть остальное.",
    "Then decide what to do with the rest."
  ],
  "chat.script.market.3.0": [
    "Как выбираешь камни?",
    "How do you pick stones?"
  ],
  "chat.script.market.3.1": [
    "Смотрю, чего не хватает герою.",
    "I look at what my hero lacks."
  ],
  "chat.script.market.3.2": [
    "Раньше ставил только атаку.",
    "I always used attack stones before."
  ],
  "chat.script.market.3.3": [
    "Иногда полезнее выживаемость.",
    "Sometimes staying alive is more useful."
  ],
  "chat.script.market.3.4": [
    "Проверю остальные варианты.",
    "I'll check the other options."
  ],
  "chat.script.market.3.5": [
    "Сравни итоговые показатели.",
    "Compare your final stats."
  ],
  "chat.script.market.4.0": [
    "Коплю на хорошее оружие.",
    "I'm saving for a good weapon."
  ],
  "chat.script.market.4.1": [
    "Планируй мелкие покупки.",
    "Plan your small purchases too."
  ],
  "chat.script.market.4.2": [
    "Иногда вещь попадается неожиданно.",
    "Sometimes a good item turns up unexpectedly."
  ],
  "chat.script.market.4.3": [
    "Оставь резерв на такие случаи.",
    "Keep a reserve for when that happens."
  ],
  "chat.script.market.4.4": [
    "Так и сделаю.",
    "I will."
  ],
  "chat.script.market.4.5": [
    "Удачи с поисками.",
    "Good luck finding one."
  ],
  "chat.script.market.5.0": [
    "Опять ценники космические.",
    "These prices are ridiculous again."
  ],
  "chat.script.market.5.1": [
    "Не нравится — не покупай.",
    "You don't have to buy at those prices."
  ],
  "chat.script.market.5.2": [
    "С такими ценами рынок встанет.",
    "The market will grind to a halt."
  ],
  "chat.script.market.5.3": [
    "Редкость тоже чего-то стоит.",
    "Rarity is worth something."
  ],
  "chat.script.market.5.4": [
    "Посмотрим, кто согласится переплатить.",
    "Let's see who'll pay that much."
  ],
  "chat.script.market.5.5": [
    "Спорить о ценах можно бесконечно.",
    "We could argue about prices all day."
  ],
  "chat.script.training.0.0": [
    "Как распределяете очки навыков?",
    "How do you spend skill points?"
  ],
  "chat.script.training.0.1": [
    "Развиваю основные для профессии.",
    "I level the core skills for my profession."
  ],
  "chat.script.training.0.2": [
    "Пассивные брать сразу?",
    "Take passives right away?"
  ],
  "chat.script.training.0.3": [
    "Зависит от пользы сейчас.",
    "Depends on what helps you now."
  ],
  "chat.script.training.0.4": [
    "Я слишком много раскидал.",
    "I spread mine too thin."
  ],
  "chat.script.training.0.5": [
    "Попробуй выбрать приоритет.",
    "Try picking a priority."
  ],
  "chat.script.training.1.0": [
    "Урон вырос, а бои почти такие же.",
    "My damage went up, but fights feel almost the same."
  ],
  "chat.script.training.1.1": [
    "Проверь скорость атаки и попадания.",
    "Check attack speed and accuracy."
  ],
  "chat.script.training.1.2": [
    "Одних цифр атаки мало.",
    "Attack alone doesn't tell the whole story."
  ],
  "chat.script.training.1.3": [
    "Учитывай и срабатывание навыков.",
    "Check how often your skills trigger, too."
  ],
  "chat.script.training.1.4": [
    "Сравню варианты.",
    "I'll compare a few options."
  ],
  "chat.script.training.1.5": [
    "Хороший способ проверить билд.",
    "Good way to test a build."
  ],
  "chat.script.training.2.0": [
    "Магу нужна скорость колдовства?",
    "Does a mage need cast speed?"
  ],
  "chat.script.training.2.1": [
    "Смотря какие умения.",
    "Depends on the skills."
  ],
  "chat.script.training.2.2": [
    "Я часто жду подготовки.",
    "I spend a lot of time waiting for casts."
  ],
  "chat.script.training.2.3": [
    "Тогда она может быть полезна.",
    "It could help, then."
  ],
  "chat.script.training.2.4": [
    "Проверю новые вещи.",
    "I'll check some new gear."
  ],
  "chat.script.training.2.5": [
    "Сравни с текущим комплектом.",
    "Compare it with what you're wearing."
  ],
  "chat.script.training.3.0": [
    "Менять весь комплект ради бонуса?",
    "Should I swap my whole set for the bonus?"
  ],
  "chat.script.training.3.1": [
    "Посмотри, что потеряешь.",
    "See what you'd give up."
  ],
  "chat.script.training.3.2": [
    "Бонус выглядит заманчиво.",
    "The bonus looks tempting."
  ],
  "chat.script.training.3.3": [
    "Экипировка должна работать вместе.",
    "Your gear needs to work together."
  ],
  "chat.script.training.3.4": [
    "Сравню общие характеристики.",
    "I'll compare the overall stats."
  ],
  "chat.script.training.3.5": [
    "Тогда решение проще.",
    "That makes the decision easier."
  ],
  "chat.script.training.4.0": [
    "Тренирую профессию постепенно.",
    "I'm training my profession gradually."
  ],
  "chat.script.training.4.1": [
    "Так проще понять каждое умение.",
    "That gives you time to understand each skill."
  ],
  "chat.script.training.4.2": [
    "Хочется открыть всё сразу.",
    "I want to unlock them all at once."
  ],
  "chat.script.training.4.3": [
    "Потом всё равно выбирать навыки.",
    "You'll still have to choose which to use."
  ],
  "chat.script.training.4.4": [
    "Разберусь сначала с основой.",
    "I'll learn the basics first."
  ],
  "chat.script.training.4.5": [
    "У каждого свой темп.",
    "Everyone has their own pace."
  ],
  "chat.script.training.5.0": [
    "Маги явно сильнее воинов.",
    "Mages are clearly stronger than warriors."
  ],
  "chat.script.training.5.1": [
    "Сравнивал одинаковую экипировку?",
    "Did you compare them with equivalent gear?"
  ],
  "chat.script.training.5.2": [
    "У мага больше возможностей наносить урон.",
    "A mage has more ways to deal damage."
  ],
  "chat.script.training.5.3": [
    "А кто переживёт затяжной бой?",
    "Who's going to survive a long fight?"
  ],
  "chat.script.training.5.4": [
    "Ладно, у воина свои плюсы.",
    "Okay, warriors have their strengths too."
  ],
  "chat.script.training.5.5": [
    "Нет одной идеальной сборки.",
    "There's no single perfect build."
  ],
  "chat.script.pets.0.0": [
    "Какого питомца развивать первым?",
    "Which pet should I raise first?"
  ],
  "chat.script.pets.0.1": [
    "Того, чьи умения подходят билду.",
    "The one whose skills suit your build."
  ],
  "chat.script.pets.0.2": [
    "А редкость?",
    "What about rarity?"
  ],
  "chat.script.pets.0.3": [
    "Роль питомца тоже важна.",
    "The pet's role matters too."
  ],
  "chat.script.pets.0.4": [
    "Сравню поддержку и урон.",
    "I'll compare support and damage."
  ],
  "chat.script.pets.0.5": [
    "Отличная идея.",
    "Good idea."
  ],
  "chat.script.pets.1.0": [
    "Держу одного основного питомца.",
    "I keep one main pet."
  ],
  "chat.script.pets.1.1": [
    "У меня несколько под разные задачи.",
    "I've got a few for different jobs."
  ],
  "chat.script.pets.1.2": [
    "Не слишком дорого их развивать?",
    "Isn't it expensive to raise them?"
  ],
  "chat.script.pets.1.3": [
    "Не нужно улучшать всех одновременно.",
    "You don't have to upgrade them all at once."
  ],
  "chat.script.pets.1.4": [
    "Сначала доведу своего до ума.",
    "I'll focus on mine first."
  ],
  "chat.script.pets.1.5": [
    "Другие подождут.",
    "The others can wait."
  ],
  "chat.script.pets.2.0": [
    "Кто пользуется ручными навыками пета?",
    "Anyone use pet skills manually?"
  ],
  "chat.script.pets.2.1": [
    "Иногда удобнее выбирать момент.",
    "Sometimes it's easier to pick the right moment."
  ],
  "chat.script.pets.2.2": [
    "Особенно на опасных врагах?",
    "Especially on dangerous enemies?"
  ],
  "chat.script.pets.2.3": [
    "Да, оставляю способность на нужный момент.",
    "Yeah, I save the ability for when I need it."
  ],
  "chat.script.pets.2.4": [
    "Попробую на боссе.",
    "I'll try it on a boss."
  ],
  "chat.script.pets.2.5": [
    "Сравни с автоматикой.",
    "Compare it with auto-use."
  ],
  "chat.script.pets.3.0": [
    "Пояс питомцев интереснее, чем думал.",
    "The pet belt is more interesting than I thought."
  ],
  "chat.script.pets.3.1": [
    "Это ещё один способ собрать героя.",
    "It's another way to build your hero."
  ],
  "chat.script.pets.3.2": [
    "Раньше смотрел только на активного.",
    "I only looked at my active pet before."
  ],
  "chat.script.pets.3.3": [
    "Проверь суммарные бонусы.",
    "Check the combined bonuses."
  ],
  "chat.script.pets.3.4": [
    "Может, найду лучший набор.",
    "Maybe I'll find a better setup."
  ],
  "chat.script.pets.3.5": [
    "Вполне возможно.",
    "You might."
  ],
  "chat.script.pets.4.0": [
    "Долго выбирал между двумя петами.",
    "I spent ages choosing between two pets."
  ],
  "chat.script.pets.4.1": [
    "Сравнивал характеристики?",
    "Did you compare their stats?"
  ],
  "chat.script.pets.4.2": [
    "Да, способности разные.",
    "Yeah, they have different abilities."
  ],
  "chat.script.pets.4.3": [
    "Учитывай типы боёв.",
    "Think about the fights you use them in."
  ],
  "chat.script.pets.4.4": [
    "Один для охоты, другой для боссов.",
    "One for hunting and one for bosses."
  ],
  "chat.script.pets.4.5": [
    "Так разнообразнее.",
    "That gives you more variety."
  ],
  "chat.script.pets.5.0": [
    "С редким питомцем обычные не нужны.",
    "Once you have a rare pet, you don't need common ones."
  ],
  "chat.script.pets.5.1": [
    "Не всё решает редкость.",
    "Rarity isn't everything."
  ],
  "chat.script.pets.5.2": [
    "Зачем вкладываться в слабого?",
    "Why invest in a weaker pet?"
  ],
  "chat.script.pets.5.3": [
    "Полезный навык важнее рамки.",
    "A useful skill beats a fancy border."
  ],
  "chat.script.pets.5.4": [
    "Спорно, покажи результаты.",
    "I'm skeptical. Show me the results."
  ],
  "chat.script.pets.5.5": [
    "Сравню на одинаковых врагах.",
    "I'll test them on the same enemies."
  ],
  "chat.script.rest.0.0": [
    "Сегодня устал от фарма.",
    "I'm worn out from farming today."
  ],
  "chat.script.rest.0.1": [
    "Устрой перерыв.",
    "Take a break."
  ],
  "chat.script.rest.0.2": [
    "Хочется ещё один бой напоследок.",
    "I want one last fight."
  ],
  "chat.script.rest.0.3": [
    "Знакомо, потом внезапно ещё десять.",
    "I know that feeling. Suddenly it's ten more."
  ],
  "chat.script.rest.0.4": [
    "Сначала разберу добычу.",
    "I'll sort my loot first."
  ],
  "chat.script.rest.0.5": [
    "И можно закончить на сегодня.",
    "Then call it a day."
  ],
  "chat.script.rest.1.0": [
    "Люблю возвращаться в город.",
    "I like coming back to town."
  ],
  "chat.script.rest.1.1": [
    "Там удобно проверить вещи.",
    "It's a good place to check your gear."
  ],
  "chat.script.rest.1.2": [
    "Обычно целый список дел.",
    "I usually have a whole list of things to do."
  ],
  "chat.script.rest.1.3": [
    "Я начинаю с восстановления.",
    "I start by recovering."
  ],
  "chat.script.rest.1.4": [
    "Потом проверю снаряжение.",
    "Then I'll check my gear."
  ],
  "chat.script.rest.1.5": [
    "Удобный порядок.",
    "Good order to do it in."
  ],
  "chat.script.rest.2.0": [
    "Интересно просто изучать коллекции.",
    "It's fun just looking through the collections."
  ],
  "chat.script.rest.2.1": [
    "Не обязательно гнаться за уровнем.",
    "You don't always have to chase levels."
  ],
  "chat.script.rest.2.2": [
    "Заметил недостающие карты.",
    "I spotted a few missing cards."
  ],
  "chat.script.rest.2.3": [
    "Сделай их целью на следующие дни.",
    "Make those your goal for the next few days."
  ],
  "chat.script.rest.2.4": [
    "Так охота становится интереснее.",
    "That makes hunting more interesting."
  ],
  "chat.script.rest.2.5": [
    "Небольшие цели помогают.",
    "Small goals help."
  ],
  "chat.script.rest.3.0": [
    "Сегодня играю короткими заходами.",
    "I'm playing in short sessions today."
  ],
  "chat.script.rest.3.1": [
    "Я тоже захожу ненадолго.",
    "I'm only on for a bit too."
  ],
  "chat.script.rest.3.2": [
    "Что успеваешь?",
    "What do you fit in?"
  ],
  "chat.script.rest.3.3": [
    "Проверяю развитие и делаю пару боёв.",
    "Check my progress and do a couple of fights."
  ],
  "chat.script.rest.3.4": [
    "Удобно без спешки.",
    "Nice to take your time."
  ],
  "chat.script.rest.3.5": [
    "Именно так.",
    "Exactly."
  ],
  "chat.script.rest.4.0": [
    "Какие планы после охоты?",
    "What are you doing after the hunt?"
  ],
  "chat.script.rest.4.1": [
    "Разобрать экипировку.",
    "Sorting my gear."
  ],
  "chat.script.rest.4.2": [
    "Я займусь навыками.",
    "I'll work on my skills."
  ],
  "chat.script.rest.4.3": [
    "Мне надо проверить питомца.",
    "I need to check my pet."
  ],
  "chat.script.rest.4.4": [
    "Дел хватает и без боёв.",
    "There's plenty to do between fights."
  ],
  "chat.script.rest.4.5": [
    "Всегда есть занятие.",
    "Always."
  ],
  "chat.script.rest.5.0": [
    "Куда все пропали, тихо сегодня.",
    "Where did everyone go? It's quiet today."
  ],
  "chat.script.rest.5.1": [
    "Не все обязаны фармить сутки.",
    "Nobody has to farm all day."
  ],
  "chat.script.rest.5.2": [
    "Раньше чат шумел.",
    "Chat used to be busier."
  ],
  "chat.script.rest.5.3": [
    "Кто-то играет молча, кто-то отдыхает.",
    "Some people play quietly and some are taking a break."
  ],
  "chat.script.rest.5.4": [
    "Ладно, займусь своими делами.",
    "All right, I'll do my own thing."
  ],
  "chat.script.rest.5.5": [
    "Вот и хорошо.",
    "Sounds good."
  ],
  "chat.script.help.0.0": [
    "Почему герой постоянно проигрывает?",
    "Why does my hero keep losing?"
  ],
  "chat.script.help.0.1": [
    "Начни с характеристик.",
    "Start with your stats."
  ],
  "chat.script.help.0.2": [
    "Что особенно важно?",
    "Which are the important ones?"
  ],
  "chat.script.help.0.3": [
    "Урон, защита, точность, здоровье.",
    "Damage, defense, accuracy and health."
  ],
  "chat.script.help.0.4": [
    "Буду смотреть по ситуации.",
    "I'll see what I'm lacking."
  ],
  "chat.script.help.0.5": [
    "Потом попробуй слабого врага.",
    "Then try a weaker enemy."
  ],
  "chat.script.help.1.0": [
    "Где разобраться в профессиях?",
    "Where can I learn about professions?"
  ],
  "chat.script.help.1.1": [
    "Загляни в справку.",
    "Check the guide."
  ],
  "chat.script.help.1.2": [
    "Есть описание специализаций?",
    "Does it describe specializations?"
  ],
  "chat.script.help.1.3": [
    "Изучи доступные умения в меню.",
    "Look through the available skills in the menu."
  ],
  "chat.script.help.1.4": [
    "Спасибо, начну оттуда.",
    "Thanks, I'll start there."
  ],
  "chat.script.help.1.5": [
    "Не спеши с необратимым выбором.",
    "Take your time with a permanent choice."
  ],
  "chat.script.help.2.0": [
    "Что даёт редкость вещи?",
    "What does item rarity do?"
  ],
  "chat.script.help.2.1": [
    "Смотри и отдельные свойства.",
    "Look at the individual affixes too."
  ],
  "chat.script.help.2.2": [
    "Предметы одного типа отличаются?",
    "Can items of the same type differ?"
  ],
  "chat.script.help.2.3": [
    "Да, сравнение полезно.",
    "Yes, comparisons help."
  ],
  "chat.script.help.2.4": [
    "Понял, почему старый предмет лучше.",
    "Now I see why my old item is better."
  ],
  "chat.script.help.2.5": [
    "В этом и смысл.",
    "That's the idea."
  ],
  "chat.script.help.3.0": [
    "Почему навык медленно применяется?",
    "Why does my skill take so long to go off?"
  ],
  "chat.script.help.3.1": [
    "Проверь ману и откат.",
    "Check your mana and cooldown."
  ],
  "chat.script.help.3.2": [
    "А если нужна подготовка?",
    "What if it has a preparation phase?"
  ],
  "chat.script.help.3.3": [
    "Учитывай время колдовства.",
    "Factor in cast time."
  ],
  "chat.script.help.3.4": [
    "Выберу подходящий момент.",
    "I'll pick a better moment to use it."
  ],
  "chat.script.help.3.5": [
    "Потренируйся на простых врагах.",
    "Practice on easier enemies."
  ],
  "chat.script.help.4.0": [
    "Что важнее перед боссом?",
    "What matters most before a boss?"
  ],
  "chat.script.help.4.1": [
    "Убедись, что герой переживает бой.",
    "Make sure your hero can survive the fight."
  ],
  "chat.script.help.4.2": [
    "Потом наращивать урон?",
    "Then raise my damage?"
  ],
  "chat.script.help.4.3": [
    "Если хватает выживаемости, да.",
    "Yes, once you can stay alive."
  ],
  "chat.script.help.4.4": [
    "Буду менять по одной вещи.",
    "I'll swap one piece at a time."
  ],
  "chat.script.help.4.5": [
    "Так легче понять причину.",
    "That makes it easier to tell what helped."
  ],
  "chat.script.help.5.0": [
    "Зачем советовать новичкам дорогую заточку?",
    "Why tell beginners to spend so much on enchanting?"
  ],
  "chat.script.help.5.1": [
    "Я советовал улучшить оружие, а не тратить всё.",
    "I said to improve their weapon, not spend everything."
  ],
  "chat.script.help.5.2": [
    "Так легко остаться без золота.",
    "It's easy to run out of gold that way."
  ],
  "chat.script.help.5.3": [
    "Уточню: начни с доступных улучшений.",
    "Let me clarify: start with upgrades you can afford."
  ],
  "chat.script.help.5.4": [
    "Вот так понятнее.",
    "That's clearer."
  ],
  "chat.script.help.5.5": [
    "Согласен, объяснять надо точнее.",
    "Agreed, I should be more precise."
  ],
  "chat.script.rivalry.0.0": [
    "Снова кто-то хвалит непобедимую сборку.",
    "Someone's showing off an unbeatable build again."
  ],
  "chat.script.rivalry.0.1": [
    "Я говорил про охоту, не про все бои.",
    "I was talking about hunting, not every fight."
  ],
  "chat.script.rivalry.0.2": [
    "Тогда не хвастайся так громко.",
    "Then don't brag so loudly."
  ],
  "chat.script.rivalry.0.3": [
    "Просто доволен результатом.",
    "I'm just happy with how it went."
  ],
  "chat.script.rivalry.0.4": [
    "Посмотрим, как пойдут боссы.",
    "Let's see how it handles bosses."
  ],
  "chat.script.rivalry.0.5": [
    "Договорились, сравним подходы.",
    "Deal. We'll compare approaches."
  ],
  "chat.script.rivalry.1.0": [
    "Слишком много внимания рейтингу.",
    "People care too much about ratings."
  ],
  "chat.script.rivalry.1.1": [
    "Что плохого в желании стать сильнее?",
    "What's wrong with wanting to get stronger?"
  ],
  "chat.script.rivalry.1.2": [
    "Ради цифр забываешь удовольствие.",
    "Chasing numbers can spoil the fun."
  ],
  "chat.script.rivalry.1.3": [
    "Мне соревнование и нравится.",
    "I enjoy the competition."
  ],
  "chat.script.rivalry.1.4": [
    "У каждого свои цели.",
    "Everyone has their own goals."
  ],
  "chat.script.rivalry.1.5": [
    "Вот и не мешаем друг другу.",
    "Then let's stay out of each other's way."
  ],
  "chat.script.rivalry.2.0": [
    "Заточка без резерва — плохая идея.",
    "Enchanting without a reserve is a bad idea."
  ],
  "chat.script.rivalry.2.1": [
    "Без риска не будет быстрого роста.",
    "You have to take risks to improve quickly."
  ],
  "chat.script.rivalry.2.2": [
    "А если ресурсы кончатся?",
    "What if you run out of resources?"
  ],
  "chat.script.rivalry.2.3": [
    "Вернусь к охоте, ничего нового.",
    "I'll go back to hunting, same as always."
  ],
  "chat.script.rivalry.2.4": [
    "Я улучшаюсь постепенно.",
    "I upgrade gradually."
  ],
  "chat.script.rivalry.2.5": [
    "Проверим, чей подход удобнее.",
    "Let's see whose approach works better."
  ],
  "chat.script.rivalry.3.0": [
    "Тактика на боссе слишком осторожная.",
    "You're playing that boss too cautiously."
  ],
  "chat.script.rivalry.3.1": [
    "Зато не трачу все зелья за попытку.",
    "At least I don't use every potion in one attempt."
  ],
  "chat.script.rivalry.3.2": [
    "Так долго стоять на месте.",
    "You'll be stuck there for ages."
  ],
  "chat.script.rivalry.3.3": [
    "Спешка не гарантирует победу.",
    "Rushing won't guarantee a win."
  ],
  "chat.script.rivalry.3.4": [
    "Оба подхода имеют смысл.",
    "Both approaches can work."
  ],
  "chat.script.rivalry.3.5": [
    "Наконец разумная мысль.",
    "Finally, something we agree on."
  ],
  "chat.script.rivalry.4.0": [
    "Зачем собирать слабые карты?",
    "Why collect weak cards?"
  ],
  "chat.script.rivalry.4.1": [
    "Не всё сводится к урону.",
    "There's more to the game than damage."
  ],
  "chat.script.rivalry.4.2": [
    "Ресурсы же ограничены.",
    "Resources are limited, though."
  ],
  "chat.script.rivalry.4.3": [
    "Собираю коллекцию постепенно.",
    "I build my collection gradually."
  ],
  "chat.script.rivalry.4.4": [
    "Только не называй это лучшим билдом.",
    "Just don't call it the best build."
  ],
  "chat.script.rivalry.4.5": [
    "Мне просто нравится коллекция.",
    "I just like collecting."
  ],
  "chat.script.rivalry.5.0": [
    "Опять спор магов и воинов.",
    "Mages and warriors are at it again."
  ],
  "chat.script.rivalry.5.1": [
    "Некоторые считают свой класс единственным нормальным.",
    "Some people think only their class is worth playing."
  ],
  "chat.script.rivalry.5.2": [
    "У профессий разные задачи.",
    "Professions do different things."
  ],
  "chat.script.rivalry.5.3": [
    "Сравнивать их без условий бессмысленно.",
    "Comparing them without context is pointless."
  ],
  "chat.script.rivalry.5.4": [
    "Закончим спор и вернёмся к игре.",
    "Let's drop the argument and get back to playing."
  ],
  "chat.script.rivalry.5.5": [
    "Увидимся на охоте.",
    "See you on the hunt."
  ],
  "chat.script.extra.0.0": [
    "Вчера обещал лечь пораньше. Опять зашёл.",
    "I said I'd go to bed early yesterday. Here I am again."
  ],
  "chat.script.extra.0.1": [
    "Знакомая болезнь: ещё один бой.",
    "Classic case of one more battle."
  ],
  "chat.script.extra.0.2": [
    "У меня этот бой длится до полуночи.",
    "My one battle lasts until midnight."
  ],
  "chat.script.extra.0.3": [
    "А потом ещё разобрать сумку.",
    "And then there's a bag to sort."
  ],
  "chat.script.extra.0.4": [
    "И проверить аукцион на всякий случай.",
    "And an auction to check just in case."
  ],
  "chat.script.extra.0.5": [
    "Главный босс игры — кнопка выхода.",
    "The real final boss is the quit button."
  ],
  "chat.script.extra.1.0": [
    "Кто придумал правило не есть над клавиатурой?",
    "Who made the rule about not eating over your keyboard?"
  ],
  "chat.script.extra.1.1": [
    "Тот, кто никогда не фармил вечером.",
    "Someone who's never farmed in the evening."
  ],
  "chat.script.extra.1.2": [
    "Я вчера уронил печенье во время боя.",
    "I dropped a cookie mid-fight yesterday."
  ],
  "chat.script.extra.1.3": [
    "Считай, новый расходник на удачу.",
    "Consider it a new luck consumable."
  ],
  "chat.script.extra.1.4": [
    "Не помогло. Зато вкусно.",
    "Didn't help. Tasted good, though."
  ],
  "chat.script.extra.1.5": [
    "Легендарный бафф печеньки!",
    "Legendary Cookie Buff!"
  ],
  "chat.script.extra.2.0": [
    "Сегодня у меня план: десять боёв и домой.",
    "Today's plan: ten fights and home."
  ],
  "chat.script.extra.2.1": [
    "Сколько уже?",
    "How many so far?"
  ],
  "chat.script.extra.2.2": [
    "Сорок два.",
    "Forty-two."
  ],
  "chat.script.extra.2.3": [
    "План успешно перевыполнен.",
    "You exceeded the target."
  ],
  "chat.script.extra.2.4": [
    "А нужная вещь всё ещё не выпала.",
    "The item I need still hasn't dropped."
  ],
  "chat.script.extra.2.5": [
    "Классика. Удачи на сорок третьем!",
    "Classic. Good luck on forty-three!"
  ],
  "chat.script.extra.3.0": [
    "Нашёл идеальное место для фарма.",
    "I found the perfect farming spot."
  ],
  "chat.script.extra.3.1": [
    "И где же?",
    "Where?"
  ],
  "chat.script.extra.3.2": [
    "Если скажу, оно перестанет быть идеальным.",
    "If I tell you, it won't be perfect anymore."
  ],
  "chat.script.extra.3.3": [
    "Так здесь же никто не отберёт твоих монстров.",
    "Nobody here can steal your mobs."
  ],
  "chat.script.extra.3.4": [
    "Привычка со старых игр осталась.",
    "Old habits from other games."
  ],
  "chat.script.extra.3.5": [
    "Вот это я понимаю, ветеран.",
    "Spoken like a veteran."
  ],
  "chat.script.extra.4.0": [
    "Пошёл к боссу с видом победителя.",
    "I went to the boss looking like a winner."
  ],
  "chat.script.extra.4.1": [
    "И как победитель?",
    "And how did that go?"
  ],
  "chat.script.extra.4.2": [
    "Вернулся с видом опытного пациента.",
    "I came back looking like a very experienced patient."
  ],
  "chat.script.extra.4.3": [
    "Пора менять тактику?",
    "Time to change tactics?"
  ],
  "chat.script.extra.4.4": [
    "Пора перестать считать зелья лишним грузом.",
    "Time to stop treating potions as dead weight."
  ],
  "chat.script.extra.4.5": [
    "Главное, что урок бесплатный для остальных.",
    "At least the lesson is free for the rest of us."
  ],
  "chat.script.extra.5.0": [
    "У меня новый ритуал перед подземельем.",
    "I've got a new pre-dungeon ritual."
  ],
  "chat.script.extra.5.1": [
    "Только не говори, что снова считаешь до десяти.",
    "Don't tell me you're counting to ten again."
  ],
  "chat.script.extra.5.2": [
    "Проверяю навыки, питомца и экипировку.",
    "I check my skills, pet and gear."
  ],
  "chat.script.extra.5.3": [
    "Это не ритуал, а здравый смысл.",
    "That's common sense, not a ritual."
  ],
  "chat.script.extra.5.4": [
    "Вот именно. Не так страшно звучит.",
    "Exactly. It sounds less scary that way."
  ],
  "chat.script.extra.5.5": [
    "Удачного захода, профессор!",
    "Good luck on the run, professor!"
  ],
  "chat.script.extra.6.0": [
    "На аукционе я сегодня был очень дисциплинирован.",
    "I was very disciplined at the auction today."
  ],
  "chat.script.extra.6.1": [
    "Ничего не купил?",
    "You bought nothing?"
  ],
  "chat.script.extra.6.2": [
    "Купил то, что не планировал, но со скидкой.",
    "I bought something I hadn't planned on, at a discount."
  ],
  "chat.script.extra.6.3": [
    "Это называется экономия наоборот.",
    "That's saving money in reverse."
  ],
  "chat.script.extra.6.4": [
    "Зато красиво выглядит в сумке.",
    "It looks nice in my bag, though."
  ],
  "chat.script.extra.6.5": [
    "Сумка — лучший музей ненужных покупок.",
    "Your bag is a museum of unnecessary purchases."
  ],
  "chat.script.extra.7.0": [
    "Поставил предмет на продажу и уже проверил три раза.",
    "I listed an item and I've already checked three times."
  ],
  "chat.script.extra.7.1": [
    "Сколько прошло времени?",
    "How long has it been?"
  ],
  "chat.script.extra.7.2": [
    "Две минуты.",
    "Two minutes."
  ],
  "chat.script.extra.7.3": [
    "У торговцев нервы крепче, чем у танков.",
    "Traders have stronger nerves than tanks."
  ],
  "chat.script.extra.7.4": [
    "Мне кажется, я выбрал не ту профессию.",
    "I might've picked the wrong profession."
  ],
  "chat.script.extra.7.5": [
    "Пойди поохоться, пока ждёшь.",
    "Go hunting while you wait."
  ],
  "chat.script.extra.8.0": [
    "Решил наконец прочитать описания навыков.",
    "I finally decided to read the skill descriptions."
  ],
  "chat.script.extra.8.1": [
    "И какие новости?",
    "And what did you learn?"
  ],
  "chat.script.extra.8.2": [
    "Оказывается, половину времени я делал всё наоборот.",
    "Turns out I was doing it backwards half the time."
  ],
  "chat.script.extra.8.3": [
    "Зато теперь есть простор для развития.",
    "Plenty of room for improvement, then."
  ],
  "chat.script.extra.8.4": [
    "Буду называть это экспериментальной сборкой.",
    "I'll call it an experimental build."
  ],
  "chat.script.extra.8.5": [
    "Экспериментальная — звучит солидно.",
    "Experimental. That sounds impressive."
  ],
  "chat.script.extra.9.0": [
    "У меня великолепная сборка на бумаге.",
    "My build looks magnificent on paper."
  ],
  "chat.script.extra.9.1": [
    "А в бою?",
    "And in combat?"
  ],
  "chat.script.extra.9.2": [
    "На бумаге босс не сопротивлялся.",
    "On paper the boss didn't fight back."
  ],
  "chat.script.extra.9.3": [
    "Может, добавить выживаемости?",
    "Maybe build in some more survivability?"
  ],
  "chat.script.extra.9.4": [
    "Попробую, цифры и правда не всё решают.",
    "I'll try. The numbers really aren't everything."
  ],
  "chat.script.extra.9.5": [
    "Потом расскажи, как получилось.",
    "Let me know how it goes."
  ],
  "chat.script.extra.10.0": [
    "Кажется, питомец сегодня работает лучше меня.",
    "I think my pet is doing a better job than me today."
  ],
  "chat.script.extra.10.1": [
    "Он хотя бы не жалуется на добычу.",
    "At least it doesn't complain about the drops."
  ],
  "chat.script.extra.10.2": [
    "Я бы тоже не жаловался, если бы меня носили в коллекции.",
    "I wouldn't complain either if I got carried around in a collection."
  ],
  "chat.script.extra.10.3": [
    "Зато ему приходится идти с тобой к боссам.",
    "It still has to face bosses with you."
  ],
  "chat.script.extra.10.4": [
    "Тогда мы оба герои.",
    "Then we're both heroes."
  ],
  "chat.script.extra.10.5": [
    "Обнимите питомца, он заслужил.",
    "Give your pet a hug. It's earned it."
  ],
  "chat.script.extra.11.0": [
    "Смотрю на коллекцию и опять хочу нового питомца.",
    "I looked at my collection and now I want another pet."
  ],
  "chat.script.extra.11.1": [
    "У тебя же есть хороший напарник.",
    "You've already got a good companion."
  ],
  "chat.script.extra.11.2": [
    "Есть. Но этот такой красивый.",
    "I do. This one's just so pretty."
  ],
  "chat.script.extra.11.3": [
    "Коллекционер — состояние души.",
    "Collecting is a state of mind."
  ],
  "chat.script.extra.11.4": [
    "Мой кошелёк с тобой не согласен.",
    "My wallet disagrees."
  ],
  "chat.script.extra.11.5": [
    "Пусть пока отдохнёт.",
    "Give it a rest for a while."
  ],
  "chat.script.extra.12.0": [
    "Зашёл просто почитать чат.",
    "I only came in to read chat."
  ],
  "chat.script.extra.12.1": [
    "Лучший способ потратить пять минут.",
    "The best way to spend five minutes."
  ],
  "chat.script.extra.12.2": [
    "Прошло уже полчаса.",
    "It's been half an hour already."
  ],
  "chat.script.extra.12.3": [
    "Время здесь измеряется заходами, а не минутами.",
    "Time here is measured in sessions."
  ],
  "chat.script.extra.12.4": [
    "Тогда я официально на отдыхе.",
    "Then I'm officially on a break."
  ],
  "chat.script.extra.12.5": [
    "Добро пожаловать в клуб ленивых героев.",
    "Welcome to the Lazy Heroes Club."
  ],
  "chat.script.extra.13.0": [
    "Сегодня ни одного серьёзного дела.",
    "I haven't done a single serious thing today."
  ],
  "chat.script.extra.13.1": [
    "Иногда это тоже достижение.",
    "Sometimes that's an achievement too."
  ],
  "chat.script.extra.13.2": [
    "Даже сумку не разобрал.",
    "I didn't even sort my bag."
  ],
  "chat.script.extra.13.3": [
    "Вот она, настоящая свобода.",
    "Now that's freedom."
  ],
  "chat.script.extra.13.4": [
    "Завтра буду жалеть.",
    "I'll regret it tomorrow."
  ],
  "chat.script.extra.13.5": [
    "Завтрашний ты как-нибудь справится.",
    "Tomorrow-you will manage."
  ],
  "chat.script.extra.14.0": [
    "Можно вопрос, который наверняка все уже задавали?",
    "Can I ask something everyone's probably asked already?"
  ],
  "chat.script.extra.14.1": [
    "Конечно. Все когда-то начинали.",
    "Of course. We were all new once."
  ],
  "chat.script.extra.14.2": [
    "Что важнее: редкость предмета или характеристики?",
    "Which matters more, item rarity or stats?"
  ],
  "chat.script.extra.14.3": [
    "Смотри, что именно нужно твоей сборке.",
    "Look at what your build actually needs."
  ],
  "chat.script.extra.14.4": [
    "А я привык выбирать по красивой рамке.",
    "I always pick the prettier border."
  ],
  "chat.script.extra.14.5": [
    "Красота хороша, но сравнение всё-таки полезнее.",
    "Pretty is nice, but the comparison will help more."
  ],
  "chat.script.extra.15.0": [
    "Я постоянно забываю, зачем пришёл в город.",
    "I keep forgetting why I went to town."
  ],
  "chat.script.extra.15.1": [
    "Запиши себе цель перед выходом с охоты.",
    "Write down a goal before you leave the hunt."
  ],
  "chat.script.extra.15.2": [
    "Открываю лавку и забываю даже запись.",
    "I open the shop and forget I wrote it down."
  ],
  "chat.script.extra.15.3": [
    "Тогда сначала экипировка, потом остальные дела.",
    "Try gear first and everything else after."
  ],
  "chat.script.extra.15.4": [
    "Хороший совет. Начну с малого.",
    "Good advice. I'll start small."
  ],
  "chat.script.extra.15.5": [
    "Не стесняйся спрашивать, если запутаешься.",
    "Ask if you get lost."
  ],
  "chat.script.extra.16.0": [
    "Сегодня я намерен доказать, что мой билд лучший.",
    "Today I intend to prove my build is the best."
  ],
  "chat.script.extra.16.1": [
    "Ты вчера доказывал то же самое.",
    "You tried proving that yesterday."
  ],
  "chat.script.extra.16.2": [
    "Вчера был предварительный эксперимент.",
    "Yesterday was a preliminary experiment."
  ],
  "chat.script.extra.16.3": [
    "А позавчера?",
    "And the day before?"
  ],
  "chat.script.extra.16.4": [
    "Разведка боем. Не мешай научному процессу.",
    "Reconnaissance. Don't interfere with science."
  ],
  "chat.script.extra.16.5": [
    "Ладно, жду научный отчёт с арены.",
    "All right, I expect a scientific report from the arena."
  ],
  "chat.script.extra.17.0": [
    "У кого самый красивый питомец?",
    "Who has the prettiest pet?"
  ],
  "chat.script.extra.17.1": [
    "Красота не выигрывает бои.",
    "Beauty doesn't win battles."
  ],
  "chat.script.extra.17.2": [
    "Но выигрывает конкурс моего сердца.",
    "It wins first place in my heart."
  ],
  "chat.script.extra.17.3": [
    "У тебя все конкурсы ты же и судишь.",
    "You judge all your own competitions."
  ],
  "chat.script.extra.17.4": [
    "Зато судья принципиальный.",
    "I'm a judge with principles."
  ],
  "chat.script.extra.17.5": [
    "И совершенно беспристрастный, конечно.",
    "And completely impartial, of course."
  ],
  "chat.script.casual.0.0": [
    "ку народ, я на пять минут",
    "hey folks, I'm on for five minutes"
  ],
  "chat.script.casual.0.1": [
    "ага, это ты вчера тоже говорил",
    "yeah, you said that yesterday"
  ],
  "chat.script.casual.0.2": [
    "вчера были другие пять минут",
    "those were different five minutes"
  ],
  "chat.script.casual.0.3": [
    "ахах",
    "haha"
  ],
  "chat.script.casual.0.4": [
    "сегодня хотя бы чай успел сделать",
    "at least I made tea this time"
  ],
  "chat.script.casual.0.5": [
    "ну всё, вечер удался",
    "well, evening's a success"
  ],
  "chat.script.casual.1.0": [
    "у кого ещё ник с древних времён?",
    "anyone else using an ancient username?"
  ],
  "chat.script.casual.1.1": [
    "мой пережил три игры и два компьютера",
    "mine's survived three games and two computers"
  ],
  "chat.script.casual.1.2": [
    "а я просто первое попавшееся слово взял",
    "I just picked the first word I saw"
  ],
  "chat.script.casual.1.3": [
    "и теперь оно на всю жизнь",
    "and now you're stuck with it forever"
  ],
  "chat.script.casual.1.4": [
    "да уж, поздно менять привычки",
    "yeah, too late to change habits"
  ],
  "chat.script.casual.1.5": [
    "зато узнаваемо :)",
    "at least we recognize you :)"
  ],
  "chat.script.casual.2.0": [
    "мобы сегодня сговорились чтоли",
    "did the mobs get together and plan this today"
  ],
  "chat.script.casual.2.1": [
    "что такое",
    "what happened"
  ],
  "chat.script.casual.2.2": [
    "нужная шмотка не падает, остальное девать некуда",
    "my item won't drop and I've got nowhere to put the rest"
  ],
  "chat.script.casual.2.3": [
    "типичный фарм",
    "classic farming"
  ],
  "chat.script.casual.2.4": [
    "пойду чай наливать",
    "gonna get some tea"
  ],
  "chat.script.casual.2.5": [
    "вот чай точно дропнется",
    "at least the tea is a guaranteed drop"
  ],
  "chat.script.casual.3.0": [
    "всё, последний моб",
    "okay, last mob"
  ],
  "chat.script.casual.3.1": [
    "не верю",
    "don't believe you"
  ],
  "chat.script.casual.3.2": [
    "ну ладно ещё один",
    "fine, one more"
  ],
  "chat.script.casual.3.3": [
    "вот теперь похоже на правду",
    "now that sounds right"
  ],
  "chat.script.casual.3.4": [
    "я вообще сюда зашёл чат почитать",
    "I only logged in to read chat"
  ],
  "chat.script.casual.3.5": [
    "мы все так начинали",
    "we all started that way"
  ],
  "chat.script.casual.4.0": [
    "боссу походу надоело меня видеть",
    "I think the boss is sick of seeing me"
  ],
  "chat.script.casual.4.1": [
    "опять к нему пошёл?",
    "you went back again?"
  ],
  "chat.script.casual.4.2": [
    "угу, третий заход",
    "yup, third run"
  ],
  "chat.script.casual.4.3": [
    "может он тебе уже скидку даст",
    "maybe he'll give you a discount"
  ],
  "chat.script.casual.4.4": [
    "на ремонт бы скидку",
    "could use one on repairs"
  ],
  "chat.script.casual.4.5": [
    "вот это реально нужная механика xD",
    "now that's a feature we need xD"
  ],
  "chat.script.casual.5.0": [
    "урон важнее всего, остальное лишнее",
    "damage is all that matters"
  ],
  "chat.script.casual.5.1": [
    "пока не упадёшь от первой тычки",
    "until the first hit drops you"
  ],
  "chat.script.casual.5.2": [
    "если быстро убить, не упадёшь",
    "kill fast enough and it won't"
  ],
  "chat.script.casual.5.3": [
    "ну да, расскажи это боссу",
    "yeah, tell the boss that"
  ],
  "chat.script.casual.5.4": [
    "ладно, защиту тоже посмотрю",
    "fine, I'll check my defense too"
  ],
  "chat.script.casual.5.5": [
    "во, уже ближе к истине",
    "now you're getting somewhere"
  ],
  "chat.script.casual.6.0": [
    "я богатый",
    "I'm rich"
  ],
  "chat.script.casual.6.1": [
    "сколько золота?",
    "how much gold?"
  ],
  "chat.script.casual.6.2": [
    "не спрашивай",
    "don't ask"
  ],
  "chat.script.casual.6.3": [
    "а в чём богатство тогда",
    "what are you rich in then"
  ],
  "chat.script.casual.6.4": [
    "в сумке 20 ненужных шмоток",
    "20 useless items in my bag"
  ],
  "chat.script.casual.6.5": [
    "тоже своего рода инвестиции",
    "an investment of sorts"
  ],
  "chat.script.casual.7.0": [
    "вечно на ауке хотят продать как будто это артефакт века",
    "everyone on the auction lists things like they're relics of the century"
  ],
  "chat.script.casual.7.1": [
    "ну выставь дешевле сам",
    "then put yours up cheaper"
  ],
  "chat.script.casual.7.2": [
    "я про цены говорю, не про свой лот",
    "I'm talking about prices, not my listing"
  ],
  "chat.script.casual.7.3": [
    "удобная позиция конечно",
    "convenient, isn't it"
  ],
  "chat.script.casual.7.4": [
    "ладно, убедил, посмотрю рынок",
    "alright, you got me, I'll check prices"
  ],
  "chat.script.casual.7.5": [
    "вот и договорились",
    "there we go"
  ],
  "chat.script.casual.8.0": [
    "поменял билд и теперь ничего не понимаю",
    "changed my build and now nothing makes sense"
  ],
  "chat.script.casual.8.1": [
    "зато новый опыт",
    "think of it as learning"
  ],
  "chat.script.casual.8.2": [
    "да я старый опыт только освоил",
    "I only just learned the old one"
  ],
  "chat.script.casual.8.3": [
    "классика респека",
    "classic respec"
  ],
  "chat.script.casual.8.4": [
    "пойду на слабых мобах проверю",
    "gonna test on weak mobs"
  ],
  "chat.script.casual.8.5": [
    "норм, отпишись потом",
    "sounds good, report back"
  ],
  "chat.script.casual.9.0": [
    "маги топ, даже спорить не буду",
    "mages are top, end of discussion"
  ],
  "chat.script.casual.9.1": [
    "а я на танке и мне норм",
    "I play a tank and I'm doing fine"
  ],
  "chat.script.casual.9.2": [
    "пока мобы маленькие",
    "sure, while the mobs are small"
  ],
  "chat.script.casual.9.3": [
    "зато я живой стою",
    "yeah, and I'm still standing"
  ],
  "chat.script.casual.9.4": [
    "ну ок, каждому своё",
    "ok, to each their own"
  ],
  "chat.script.casual.9.5": [
    "вот и славно, без войны классов",
    "good, no class war today"
  ],
  "chat.script.casual.10.0": [
    "пет красивый, а толку пока мало",
    "cute pet, doesn't do much yet"
  ],
  "chat.script.casual.10.1": [
    "зато красивый :)",
    "but it's cute :)"
  ],
  "chat.script.casual.10.2": [
    "вот из-за таких аргументов я коллекцию и собираю",
    "that's exactly how I ended up collecting pets"
  ],
  "chat.script.casual.10.3": [
    "знакомо, сам такой",
    "same here"
  ],
  "chat.script.casual.10.4": [
    "у меня полсумки под хотелки",
    "half my bag is stuff I just wanted"
  ],
  "chat.script.casual.10.5": [
    "коллекционеры поймут",
    "collectors understand"
  ],
  "chat.script.casual.11.0": [
    "кто придумал такие милые иконки петов",
    "who made these pet icons so cute"
  ],
  "chat.script.casual.11.1": [
    "ты опять залипаешь на коллекцию?",
    "staring at the collection again?"
  ],
  "chat.script.casual.11.2": [
    "да там рысь такая",
    "yeah, that lynx though"
  ],
  "chat.script.casual.11.3": [
    "ну всё, пропал человек",
    "well, we've lost them"
  ],
  "chat.script.casual.11.4": [
    "не мешайте, важное дело",
    "don't interrupt, this is important"
  ],
  "chat.script.casual.11.5": [
    "ладно ладно, любуйся",
    "alright, enjoy"
  ],
  "chat.script.casual.12.0": [
    "афк за чаем",
    "afk getting tea"
  ],
  "chat.script.casual.12.1": [
    "принеси и мне",
    "bring me some too"
  ],
  "chat.script.casual.12.2": [
    "виртуально держи кружку",
    "here's a virtual mug"
  ],
  "chat.script.casual.12.3": [
    "спс, наконец-то полезный дроп",
    "thx, finally a useful drop"
  ],
  "chat.script.casual.12.4": [
    "ещё печеньку бы",
    "could use a cookie too"
  ],
  "chat.script.casual.12.5": [
    "это уже премиальный набор",
    "that's the premium bundle"
  ],
  "chat.script.casual.13.0": [
    "чёт сегодня просто в городе сижу",
    "just hanging out in town today"
  ],
  "chat.script.casual.13.1": [
    "я тоже, музыка играет, чат читаю",
    "same, music on and reading chat"
  ],
  "chat.script.casual.13.2": [
    "и ни одного моба?",
    "not a single mob?"
  ],
  "chat.script.casual.13.3": [
    "пока нет",
    "not yet"
  ],
  "chat.script.casual.13.4": [
    "вот он настоящий эндгейм",
    "now this is endgame"
  ],
  "chat.script.casual.13.5": [
    "главное чтоб нравилось",
    "as long as you're having fun"
  ],
  "chat.script.casual.14.0": [
    "народ, я походу не туда очки вкинул",
    "guys I think I spent my points wrong"
  ],
  "chat.script.casual.14.1": [
    "а что хотел получить?",
    "what were you trying to get?"
  ],
  "chat.script.casual.14.2": [
    "урон, а теперь пытаюсь понять цифры",
    "damage, now I'm trying to make sense of the numbers"
  ],
  "chat.script.casual.14.3": [
    "смотри описание навыка, там понятнее",
    "read the skill description, it's clearer"
  ],
  "chat.script.casual.14.4": [
    "блин, точно, спасибо",
    "oh, right, thanks"
  ],
  "chat.script.casual.14.5": [
    "бывает, не переживай",
    "happens, don't worry"
  ],
  "chat.script.casual.15.0": [
    "почему я вечно открываю инвентарь не вовремя",
    "why do I always open my bag at the wrong time"
  ],
  "chat.script.casual.15.1": [
    "рефлекс проверять дроп",
    "loot-checking reflex"
  ],
  "chat.script.casual.15.2": [
    "вот да, ещё до конца боя",
    "yeah, before the fight's even done"
  ],
  "chat.script.casual.15.3": [
    "сначала выживи, потом любуйся",
    "survive first, admire later"
  ],
  "chat.script.casual.15.4": [
    "звучит разумно, но сложно",
    "good advice, hard to follow"
  ],
  "chat.script.casual.15.5": [
    "ахах, держись",
    "haha hang in there"
  ],
  "chat.script.casual.16.0": [
    "ну кто тут чемпион арены",
    "so who's the arena champ here"
  ],
  "chat.script.casual.16.1": [
    "смотря какой день",
    "depends on the day"
  ],
  "chat.script.casual.16.2": [
    "сегодня мой день",
    "today's my day"
  ],
  "chat.script.casual.16.3": [
    "сначала сыграй, потом объявляй",
    "play first, announce it after"
  ],
  "chat.script.casual.16.4": [
    "ок, без громких обещаний",
    "ok, no big promises"
  ],
  "chat.script.casual.16.5": [
    "вот это правильный настрой",
    "that's a better attitude"
  ],
  "chat.script.casual.17.0": [
    "опять спорите чей билд имба",
    "arguing about whose build is OP again?"
  ],
  "chat.script.casual.17.1": [
    "а что ещё делать в чате",
    "what else is chat for"
  ],
  "chat.script.casual.17.2": [
    "сравнить реальные бои например",
    "compare actual battles maybe"
  ],
  "chat.script.casual.17.3": [
    "так неинтересно, там цифры",
    "no fun, too many numbers"
  ],
  "chat.script.casual.17.4": [
    "ахах, ладно, проверим",
    "haha fine, let's test"
  ],
  "chat.script.casual.17.5": [
    "только без отмазок потом",
    "no excuses after"
  ],
  "chat.notice.0.0": [
    "Всем удачной охоты. Заглянул проверить, как поживает мировой канал.",
    "Happy hunting, everyone. I stopped by to see how world chat is doing."
  ],
  "chat.notice.0.1": [
    "Вижу, здесь сегодня оживлённо. Хороших приключений!",
    "It's lively here today. Enjoy your adventures!"
  ],
  "chat.notice.0.2": [
    "Напоминаю: экспорт сохранения пригодится перед обновлением игры.",
    "Remember to export your save before updating the game."
  ],
  "chat.notice.0.3": [
    "У каждого героя свой путь. Универсального лучшего билда нет.",
    "Each hero has a different path. No build works best for everyone."
  ],
  "chat.notice.0.4": [
    "Рад видеть знакомые ники. Удачи всем, кто сегодня на охоте.",
    "Good to see some familiar names. Good luck on the hunt today."
  ],
  "chat.notice.0.5": [
    "Иногда приятно просто почитать чат между боями.",
    "It's nice to read chat between battles sometimes."
  ],
  "chat.notice.1.0": [
    "На заметку охотникам: проверяйте настройки остановки автоохоты, особенно при заполненной сумке.",
    "A tip for hunters: check your auto-hunt stop settings, especially when your bag is full."
  ],
  "chat.notice.1.1": [
    "Судя по разговору, сегодня многие фармят. Не забывайте сравнивать затраты зелий и добычу.",
    "Sounds like a lot of you are farming today. Compare your potion costs with your loot."
  ],
  "chat.notice.1.2": [
    "Если враг слишком тяжёлый, лучше вернуться к нему после улучшения снаряжения.",
    "If an enemy is too tough, try again after improving your gear."
  ],
  "chat.notice.2.0": [
    "Раз уж речь о подземельях: перед заходом проверьте уровень, ключи и запас зелий.",
    "Since we're talking dungeons, check your level, keys and potions before entering."
  ],
  "chat.notice.2.1": [
    "Вижу, обсуждаете боссов. Иногда полезнее сменить тактику, чем повторять тот же бой.",
    "I see you're discussing bosses. Sometimes changing tactics helps more than repeating the fight."
  ],
  "chat.notice.2.2": [
    "Удачи тем, кто сейчас проходит подземелья. Не спешите расходовать все ресурсы сразу.",
    "Good luck in the dungeons. Pace yourself when using your resources."
  ],
  "chat.notice.3.0": [
    "Кстати, на аукционе стоит сравнивать цены перед покупкой.",
    "Remember to compare auction prices before you buy."
  ],
  "chat.notice.3.1": [
    "Хорошая сделка не обязательно самая дорогая. Оставляйте золото на улучшения.",
    "You can get a good deal without buying the most expensive item. Keep some gold for upgrades."
  ],
  "chat.notice.3.2": [
    "Вижу, торговцы уже обсуждают цены. Удачной торговли всем!",
    "I see traders are already discussing prices. Happy trading!"
  ],
  "chat.notice.4.0": [
    "Напомню про экипировку: высокая редкость сама по себе не гарантирует лучший предмет.",
    "A gear reminder: a higher rarity doesn't always make an item better."
  ],
  "chat.notice.4.1": [
    "Перед заточкой проверьте шанс успеха и последствия неудачи в кузнице.",
    "Before enchanting, check the success chance and failure consequences at the forge."
  ],
  "chat.notice.4.2": [
    "Обсуждение сборок полезное. Сравнивайте характеристики и результат в бою.",
    "Build discussions are useful. Compare stats and actual battle results."
  ],
  "chat.notice.5.0": [
    "Раз уж речь о питомцах: учитывайте не только редкость, но и роль, навыки и развитие.",
    "For pets, consider rarity alongside role, skills and development."
  ],
  "chat.notice.5.1": [
    "При приручении неудачная попытка — нормальная часть игры. Не теряйте терпения.",
    "A failed taming attempt is part of the game. Keep at it."
  ],
  "chat.notice.5.2": [
    "Хорошо, что делитесь опытом развития питомцев. У разных сборок разные потребности.",
    "Good to see you sharing pet training tips. Different builds have different needs."
  ],
  "chat.notice.6.0": [
    "Интересный спор. Давайте обсуждать сборки без перехода на личности.",
    "Interesting debate. Keep the discussion about builds and leave personal remarks out."
  ],
  "chat.notice.6.1": [
    "Соперничество делает мир интереснее. Уважайте друг друга после боя.",
    "Rivalry makes the world more interesting. Treat each other with respect after battle."
  ],
  "chat.notice.6.2": [
    "В арене есть и победы, и поражения. Не судите о сборке по одному поединку.",
    "Everyone wins and loses in the arena. Give a build more than one duel before judging it."
  ],
  "chat.notice.7.0": [
    "Приятно видеть, как герои отдыхают между приключениями.",
    "It's nice to see heroes resting between adventures."
  ],
  "chat.notice.7.1": [
    "Хорошей игры всем, кто сейчас просто общается.",
    "Enjoy the game if you're here just to chat today."
  ],
  "chat.notice.8.0": [
    "Для точных условий механик заглядывайте во встроенную игровую справку.",
    "Check the in-game guide for the exact rules of each mechanic."
  ],
  "chat.notice.8.1": [
    "Проверяйте описание навыков и предметов перед улучшением.",
    "Read skill and item descriptions before upgrading."
  ],
  "chat.notice.9.0": [
    "Привет всем, кто только что заглянул в мировой канал.",
    "Hello to everyone who just joined world chat."
  ],
  "chat.notice.9.1": [
    "Добро пожаловать тем, кто недавно начал приключение.",
    "Welcome to everyone who's just started their adventure."
  ],
  "chat.notice.10.0": [
    "Приятно видеть, как герои делятся успехами. Поздравляю!",
    "It's good to see heroes sharing their successes. Congratulations!"
  ],
  "chat.notice.10.1": [
    "Удачи всем, кто сегодня движется к своей следующей цели.",
    "Good luck to everyone working toward their next goal."
  ],
  "chat.followup.0.0": [
    "Приятно встретиться снова. Чем сегодня занимаешься?",
    "Nice to see you again. What are you up to today?"
  ],
  "chat.followup.0.1": [
    "Расскажи, как идут приключения.",
    "How are your adventures going?"
  ],
  "chat.followup.0.2": [
    "Хорошей игры!",
    "Have fun!"
  ],
  "chat.followup.1.0": [
    "Старайся выбирать врага, которого можешь победить без лишних затрат.",
    "Pick an enemy you can beat without burning through supplies."
  ],
  "chat.followup.1.1": [
    "Если бой слишком тяжёлый, попробуй улучшить экипировку.",
    "If a fight's too tough, try improving your gear."
  ],
  "chat.followup.1.2": [
    "А как у тебя с выживаемостью на охоте?",
    "How well are you surviving your hunts?"
  ],
  "chat.followup.2.0": [
    "Проверь запас зелий и подходящие навыки перед новым заходом.",
    "Check your potions and skill setup before your next run."
  ],
  "chat.followup.2.1": [
    "На боссе лучше не торопиться с расходом ресурсов.",
    "Take your time when spending resources against a boss."
  ],
  "chat.followup.2.2": [
    "У тебя уже получилось пройти это подземелье?",
    "Have you cleared that dungeon yet?"
  ],
  "chat.followup.3.0": [
    "Сравни предложения и оставь запас золота на улучшения.",
    "Compare listings and keep some gold for upgrades."
  ],
  "chat.followup.3.1": [
    "Не обязательно покупать всё сразу.",
    "You don't have to buy everything at once."
  ],
  "chat.followup.3.2": [
    "Ты сейчас больше покупаешь или продаёшь?",
    "Are you mainly buying or selling right now?"
  ],
  "chat.followup.4.0": [
    "Проверь, какие навыки полезны именно твоей профессии.",
    "Check which skills help your profession most."
  ],
  "chat.followup.4.1": [
    "Можно менять подход по одному навыку и сравнивать результат.",
    "Change one skill at a time and compare the results."
  ],
  "chat.followup.4.2": [
    "Что тебе сейчас важнее: урон или выживаемость?",
    "Which do you need more right now, damage or survivability?"
  ],
  "chat.followup.5.0": [
    "Сравни навыки, роль и характеристики питомца.",
    "Compare the pet's skills, role and stats."
  ],
  "chat.followup.5.1": [
    "Питомец может сильно помочь, если подходит твоей сборке.",
    "A pet can help a lot if it suits your build."
  ],
  "chat.followup.5.2": [
    "Кого ты сейчас развиваешь?",
    "Which one are you raising now?"
  ],
  "chat.followup.6.0": [
    "Иногда полезно просто отдохнуть.",
    "A little rest can help."
  ],
  "chat.followup.6.1": [
    "Играй в своём темпе.",
    "Play at your own pace."
  ],
  "chat.followup.6.2": [
    "Увидимся в мире!",
    "See you in the world!"
  ],
  "chat.followup.7.0": [
    "Посмотри игровую справку и сравни характеристики.",
    "Check the guide and compare your stats."
  ],
  "chat.followup.7.1": [
    "Расскажи, на каком этапе возникла проблема.",
    "Where did you run into trouble?"
  ],
  "chat.followup.7.2": [
    "Попробуем разобраться по шагам.",
    "Let's work through it step by step."
  ],
  "chat.followup.8.0": [
    "У каждого своя тактика. Давай сравним результаты.",
    "Everyone has a different tactic. Let's compare results."
  ],
  "chat.followup.8.1": [
    "Можно спорить о сборках без перехода на личности.",
    "We can discuss builds without getting personal."
  ],
  "chat.followup.8.2": [
    "На арене всё решает не только экипировка.",
    "Gear is only part of winning in the arena."
  ],
  "chat.prefix.0": [
    "Хм. ",
    "Hmm. "
  ],
  "chat.prefix.1": [
    "Слушай, ",
    "Listen, "
  ],
  "chat.prefix.2": [
    "Если сравнивать, ",
    "For comparison, "
  ],
  "chat.prefix.3": [
    "Кстати, ",
    "By the way, "
  ],
  "chat.prefix.4": [
    "По делу: ",
    "Here's the point: "
  ],
  "chat.prefix.5": [
    "Не спеша. ",
    "Take your time. "
  ],
  "chat.prefix.6": [
    "Ну вот. ",
    "Well. "
  ],
  "chat.prefix.7": [
    "По-моему, ",
    "I think "
  ],
  "chat.prefix.8": [
    "Помню наше приключение. ",
    "I remember our adventure. "
  ],
  "chat.prefix.9": [
    "После нашей истории снова встретились. ",
    "Good to see you after our last adventure. "
  ],
  "chat.prefix.10": [
    "Помню наш спор о разговоре в городе. ",
    "I remember our debate about our chat in town. "
  ],
  "chat.prefix.11": [
    "Мы уже спорили о разговоре в городе. ",
    "We've debated our chat in town before. "
  ],
  "chat.prefix.12": [
    "Помню наш разговор о разговоре в городе. ",
    "I remember talking about our chat in town. "
  ],
  "chat.prefix.13": [
    "Снова встретились после разговора о разговоре в городе. ",
    "Good to see you again after we talked about our chat in town. "
  ],
  "chat.prefix.14": [
    "Помню наш спор о охоте. ",
    "I remember our debate about hunting. "
  ],
  "chat.prefix.15": [
    "Мы уже спорили о охоте. ",
    "We've debated hunting before. "
  ],
  "chat.prefix.16": [
    "Помню наш разговор о охоте. ",
    "I remember talking about hunting. "
  ],
  "chat.prefix.17": [
    "Снова встретились после разговора о охоте. ",
    "Good to see you again after we talked about hunting. "
  ],
  "chat.prefix.18": [
    "Помню наш спор о подземельях. ",
    "I remember our debate about dungeons. "
  ],
  "chat.prefix.19": [
    "Мы уже спорили о подземельях. ",
    "We've debated dungeons before. "
  ],
  "chat.prefix.20": [
    "Помню наш разговор о подземельях. ",
    "I remember talking about dungeons. "
  ],
  "chat.prefix.21": [
    "Снова встретились после разговора о подземельях. ",
    "Good to see you again after we talked about dungeons. "
  ],
  "chat.prefix.22": [
    "Помню наш спор о торговле. ",
    "I remember our debate about trading. "
  ],
  "chat.prefix.23": [
    "Мы уже спорили о торговле. ",
    "We've debated trading before. "
  ],
  "chat.prefix.24": [
    "Помню наш разговор о торговле. ",
    "I remember talking about trading. "
  ],
  "chat.prefix.25": [
    "Снова встретились после разговора о торговле. ",
    "Good to see you again after we talked about trading. "
  ],
  "chat.prefix.26": [
    "Помню наш спор о навыках. ",
    "I remember our debate about skills. "
  ],
  "chat.prefix.27": [
    "Мы уже спорили о навыках. ",
    "We've debated skills before. "
  ],
  "chat.prefix.28": [
    "Помню наш разговор о навыках. ",
    "I remember talking about skills. "
  ],
  "chat.prefix.29": [
    "Снова встретились после разговора о навыках. ",
    "Good to see you again after we talked about skills. "
  ],
  "chat.prefix.30": [
    "Помню наш спор о питомцах. ",
    "I remember our debate about pets. "
  ],
  "chat.prefix.31": [
    "Мы уже спорили о питомцах. ",
    "We've debated pets before. "
  ],
  "chat.prefix.32": [
    "Помню наш разговор о питомцах. ",
    "I remember talking about pets. "
  ],
  "chat.prefix.33": [
    "Снова встретились после разговора о питомцах. ",
    "Good to see you again after we talked about pets. "
  ],
  "chat.prefix.34": [
    "Помню наш спор о отдыхе. ",
    "I remember our debate about taking a break. "
  ],
  "chat.prefix.35": [
    "Мы уже спорили о отдыхе. ",
    "We've debated taking a break before. "
  ],
  "chat.prefix.36": [
    "Помню наш разговор о отдыхе. ",
    "I remember talking about taking a break. "
  ],
  "chat.prefix.37": [
    "Снова встретились после разговора о отдыхе. ",
    "Good to see you again after we talked about taking a break. "
  ],
  "chat.prefix.38": [
    "Помню наш спор о советах. ",
    "I remember our debate about tips. "
  ],
  "chat.prefix.39": [
    "Мы уже спорили о советах. ",
    "We've debated tips before. "
  ],
  "chat.prefix.40": [
    "Помню наш разговор о советах. ",
    "I remember talking about tips. "
  ],
  "chat.prefix.41": [
    "Снова встретились после разговора о советах. ",
    "Good to see you again after we talked about tips. "
  ],
  "chat.prefix.42": [
    "Помню наш спор о соперничестве. ",
    "I remember our debate about rivalry. "
  ],
  "chat.prefix.43": [
    "Мы уже спорили о соперничестве. ",
    "We've debated rivalry before. "
  ],
  "chat.prefix.44": [
    "Помню наш разговор о соперничестве. ",
    "I remember talking about rivalry. "
  ],
  "chat.prefix.45": [
    "Снова встретились после разговора о соперничестве. ",
    "Good to see you again after we talked about rivalry. "
  ],
  "chat.style.smile": [
    " :)",
    " :)"
  ],
  "chat.voice.hello.0": [
    "ку :)",
    "hey :)"
  ],
  "chat.voice.hello.1": [
    "о, привет",
    "oh, hi"
  ],
  "chat.voice.hello.2": [
    "привееет",
    "heyyy"
  ],
  "chat.voice.hello.3": [
    "хай, как оно?",
    "hey, how's it going?"
  ],
  "chat.voice.hello.4": [
    "здорово",
    "hey there"
  ],
  "chat.voice.hello.5": [
    "йо, давно тут?",
    "yo, been here long?"
  ],
  "chat.voice.hello.6": [
    "привет народ",
    "hi everyone"
  ],
  "chat.voice.hello.7": [
    "о какие люди",
    "look who's here"
  ],
  "chat.voice.hello.8": [
    "ку, чего фармишь?",
    "hey, what are you farming?"
  ],
  "chat.voice.hello.9": [
    "салют)",
    "hey!)"
  ],
  "chat.voice.hunt.0": [
    "я бы на твоём месте смотрел сколько зелий уходит за бой",
    "I'd check how many potions you use per fight"
  ],
  "chat.voice.hunt.1": [
    "фарм фарму рознь, на слабых иногда выгоднее",
    "some farming spots are better than others, weaker enemies can pay off"
  ],
  "chat.voice.hunt.2": [
    "у меня правило: если долго ковыряю моба, значит пора менять цель",
    "if a mob takes ages to kill, I pick a different target"
  ],
  "chat.voice.hunt.3": [
    "а на ком сейчас фармишь?",
    "what are you farming now?"
  ],
  "chat.voice.hunt.4": [
    "если нужен именно дроп, тут уж терпение",
    "if you're after a specific drop, it takes patience"
  ],
  "chat.voice.hunt.5": [
    "вечно так: нужное не падает, мусора полная сумка",
    "always the way: bags full of junk and still no drop"
  ],
  "chat.voice.hunt.6": [
    "на авто удобнее, но за хп всё равно следи",
    "auto is easier, but watch your HP"
  ],
  "chat.voice.hunt.7": [
    "попробуй соседнюю область, если открыта",
    "try the next area if it's unlocked"
  ],
  "chat.voice.hunt.8": [
    "сравни время боя, не только exp",
    "compare fight times as well as EXP"
  ],
  "chat.voice.hunt.9": [
    "мне бы сейчас тоже выбраться на фарм",
    "I could do with some farming too"
  ],
  "chat.voice.dungeon.0": [
    "данжи люблю, но боссов иногда терпеть не могу))",
    "I love dungeons, but some bosses drive me mad))"
  ],
  "chat.voice.dungeon.1": [
    "а на каком боссе застрял?",
    "which boss are you stuck on?"
  ],
  "chat.voice.dungeon.2": [
    "я бы сначала посмотрел запас зелий и защиту",
    "I'd check potions and defense first"
  ],
  "chat.voice.dungeon.3": [
    "главное не прожать всё в начале боя",
    "don't spend everything at the start of the fight"
  ],
  "chat.voice.dungeon.4": [
    "если тяжело, лучше ещё подкачаться",
    "if it's tough, level up a bit more"
  ],
  "chat.voice.dungeon.5": [
    "с боссами у меня обычно отдельный билд",
    "I usually have a separate boss build"
  ],
  "chat.voice.dungeon.6": [
    "там важнее выжить, чем красиво ударить",
    "staying alive beats landing one flashy hit"
  ],
  "chat.voice.dungeon.7": [
    "а ты один с петом идёшь?",
    "are you going in with just your pet?"
  ],
  "chat.voice.dungeon.8": [
    "удачи, потом расскажи чем закончилось",
    "good luck, let me know how it went"
  ],
  "chat.voice.dungeon.9": [
    "если несколько попыток подряд не идут, меняй тактику",
    "if a few tries in a row fail, change tactics"
  ],
  "chat.voice.market.0": [
    "аук сегодня отдельный вид спорта",
    "auction's a sport of its own today"
  ],
  "chat.voice.market.1": [
    "главное не покупать первую попавшуюся вещь",
    "don't buy the first thing you see"
  ],
  "chat.voice.market.2": [
    "сначала сравни статы, рамка сама по себе не помогает",
    "compare stats first, the border won't help"
  ],
  "chat.voice.market.3": [
    "ты продаёшь или ищешь что-то?",
    "are you selling or looking for something?"
  ],
  "chat.voice.market.4": [
    "я за то чтобы часть голды оставлять про запас",
    "I like to keep some gold in reserve"
  ],
  "chat.voice.market.5": [
    "ну тут цена решает, смотри предложения",
    "price matters here, check the listings"
  ],
  "chat.voice.market.6": [
    "не торопись, хороший лот иногда надо поискать",
    "take your time, a good deal can take a while to find"
  ],
  "chat.voice.market.7": [
    "всё бы ничего, только золото не бесконечное",
    "that's fine, but gold doesn't grow on trees"
  ],
  "chat.voice.market.8": [
    "я тоже люблю полистать аук без покупок",
    "I like browsing the auction without buying too"
  ],
  "chat.voice.market.9": [
    "лучше брать то, что реально усилит билд",
    "buy what actually helps your build"
  ],
  "chat.voice.training.0": [
    "смотря какая профа у тебя",
    "depends on your profession"
  ],
  "chat.voice.training.1": [
    "я бы начал с основных навыков",
    "I'd start with the core skills"
  ],
  "chat.voice.training.2": [
    "на бумаге любой билд имба, в бою всё видно",
    "every build looks OP on paper, combat tells the real story"
  ],
  "chat.voice.training.3": [
    "урон или выживаемость проседают?",
    "are you short on damage or survivability?"
  ],
  "chat.voice.training.4": [
    "попробуй сравнить пару боёв после изменения",
    "compare a couple of fights after the change"
  ],
  "chat.voice.training.5": [
    "главное не качать всё подряд",
    "don't level everything at once"
  ],
  "chat.voice.training.6": [
    "читай эффект, не только цифру урона",
    "read the effect, not just the damage number"
  ],
  "chat.voice.training.7": [
    "у каждой профы свой прикол",
    "each profession has its own quirks"
  ],
  "chat.voice.training.8": [
    "если не знаешь что брать, сначала разберись с основой",
    "if you're unsure what to pick, learn the basics first"
  ],
  "chat.voice.training.9": [
    "потом отпишись какой билд собрал",
    "let me know what build you end up with"
  ],
  "chat.voice.pets.0": [
    "о, тема петов моя любимая",
    "oh, pets are my favorite topic"
  ],
  "chat.voice.pets.1": [
    "а кто у тебя сейчас в основе?",
    "which one do you main?"
  ],
  "chat.voice.pets.2": [
    "если хочешь танковать, смотри защитные умения",
    "if you want to tank, look at defensive skills"
  ],
  "chat.voice.pets.3": [
    "я бы сначала сравнил способности, а не только редкость",
    "I'd compare abilities as well as rarity"
  ],
  "chat.voice.pets.4": [
    "пет для урона и пет для выживания — две разные истории",
    "a damage pet and a survival pet are different stories"
  ],
  "chat.voice.pets.5": [
    "коллекция петов это вообще отдельная игра))",
    "collecting pets is a whole game on its own))"
  ],
  "chat.voice.pets.6": [
    "если плохо держишь босса, присмотрись к поддержке",
    "if you're struggling to survive the boss, try support"
  ],
  "chat.voice.pets.7": [
    "прокачивай того, кого реально используешь",
    "raise the pet you actually use"
  ],
  "chat.voice.pets.8": [
    "вечно хочется ещё одного пета, понимаю",
    "I get it, there's always room for one more pet"
  ],
  "chat.voice.pets.9": [
    "какого хочешь приручить?",
    "which one do you want to tame?"
  ],
  "chat.voice.rest.0": [
    "чилл тоже часть игры",
    "chilling is part of the game too"
  ],
  "chat.voice.rest.1": [
    "я тоже иногда просто чат листаю",
    "sometimes I just scroll through chat too"
  ],
  "chat.voice.rest.2": [
    "чай и без всякого фарма — идеально",
    "tea and no farming, perfect"
  ],
  "chat.voice.rest.3": [
    "бывает, зашёл и завис в городе",
    "sometimes I log in and never leave town"
  ],
  "chat.voice.rest.4": [
    "не обязательно каждый день бить рекорды",
    "you don't have to break records every day"
  ],
  "chat.voice.rest.5": [
    "ну и правильно, отдыхай",
    "fair enough, enjoy the break"
  ],
  "chat.voice.rest.6": [
    "тут главное не забыть потом закрыть игру))",
    "just remember to close the game later))"
  ],
  "chat.voice.rest.7": [
    "до связи)",
    "catch you later)"
  ],
  "chat.voice.rest.8": [
    "вот это я понимаю, спокойный вечер",
    "now that's a quiet evening"
  ],
  "chat.voice.rest.9": [
    "афк тоже уважаю",
    "I respect a good AFK break"
  ],
  "chat.voice.help.0": [
    "а что именно не получается?",
    "what exactly isn't working?"
  ],
  "chat.voice.help.1": [
    "хм, тут надо чуть больше подробностей",
    "hmm, need a few more details"
  ],
  "chat.voice.help.2": [
    "погоди, на каком ты уровне?",
    "hang on, what level are you?"
  ],
  "chat.voice.help.3": [
    "сначала глянь описание в меню, вдруг там ответ",
    "check the description in the menu first, it might explain it"
  ],
  "chat.voice.help.4": [
    "не уверен, лучше проверить в игре",
    "I'm not sure, best check in-game"
  ],
  "chat.voice.help.5": [
    "расскажи подробнее, попробуем разобраться",
    "tell me more and we'll figure it out"
  ],
  "chat.voice.help.6": [
    "бывает, я тоже сначала путался",
    "happens, I got confused at first too"
  ],
  "chat.voice.help.7": [
    "это зависит от твоей сборки",
    "depends on your build"
  ],
  "chat.voice.help.8": [
    "не хочу наврать, давай уточним",
    "I don't want to guess, let's make sure"
  ],
  "chat.voice.help.9": [
    "в чате обычно у всех свой ответ)",
    "everyone in chat has their own answer)"
  ],
  "chat.voice.rivalry.0": [
    "ну не всё так однозначно))",
    "it's not that simple))"
  ],
  "chat.voice.rivalry.1": [
    "сравни бои, тогда и видно будет",
    "compare the fights and see"
  ],
  "chat.voice.rivalry.2": [
    "на арене у каждого своя тактика",
    "everyone has their own arena tactics"
  ],
  "chat.voice.rivalry.3": [
    "имба до первого нормального соперника",
    "OP until you meet a decent opponent"
  ],
  "chat.voice.rivalry.4": [
    "я бы не спорил без результатов",
    "I wouldn't argue without results"
  ],
  "chat.voice.rivalry.5": [
    "у нас разные билды, это норм",
    "we run different builds, that's fine"
  ],
  "chat.voice.rivalry.6": [
    "посмотрим кто кого на арене",
    "we'll see who wins in the arena"
  ],
  "chat.voice.rivalry.7": [
    "не всё решает голый урон",
    "raw damage isn't everything"
  ],
  "chat.voice.rivalry.8": [
    "давай без войны проф :)",
    "let's skip the class war :)"
  ],
  "chat.voice.rivalry.9": [
    "хорошо что есть из чего выбирать",
    "it's good to have choices"
  ],
  "chat.social.thanks.0": [
    "да не за что)",
    "no problem)"
  ],
  "chat.social.thanks.1": [
    "пожалуйста",
    "you're welcome"
  ],
  "chat.social.thanks.2": [
    "ага, обращайся",
    "sure, ask anytime"
  ],
  "chat.social.thanks.3": [
    "нзч",
    "np"
  ],
  "chat.social.thanks.4": [
    "всегда пожалуйста",
    "anytime"
  ],
  "chat.social.thanks.5": [
    "да ладно, мелочи",
    "ah, it was nothing"
  ],
  "chat.social.thanks.6": [
    "удачи тебе",
    "good luck"
  ],
  "chat.social.thanks.7": [
    "👌",
    "👌"
  ],
  "chat.social.thanks.8": [
    "если что, спрашивай",
    "ask if you need anything"
  ],
  "chat.social.thanks.9": [
    "не вопрос",
    "no worries"
  ],
  "chat.social.hostile.0": [
    "давай без этого",
    "let's not do that"
  ],
  "chat.social.hostile.1": [
    "мы ж про игру говорим",
    "we're just talking about the game"
  ],
  "chat.social.hostile.2": [
    "не, ругаться не хочу",
    "nah, I don't want to argue"
  ],
  "chat.social.hostile.3": [
    "спокойнее, всё норм",
    "take it easy, we're fine"
  ],
  "chat.social.hostile.4": [
    "лучше билд обсудим",
    "let's talk builds instead"
  ],
  "chat.social.hostile.5": [
    "мимо, без переходов на личности",
    "leave the personal remarks out"
  ],
  "chat.social.bye.0": [
    "давай, до встречи",
    "alright, see you"
  ],
  "chat.social.bye.1": [
    "поки)",
    "bye)"
  ],
  "chat.social.bye.2": [
    "удачи",
    "good luck"
  ],
  "chat.social.bye.3": [
    "до связи",
    "catch you later"
  ],
  "chat.social.bye.4": [
    "хорошего отдыха",
    "enjoy the break"
  ],
  "chat.social.bye.5": [
    "бб",
    "cya"
  ],
  "chat.social.bye.6": [
    "увидимся в чате",
    "see you in chat"
  ],
  "chat.social.laugh.0": [
    "ахах",
    "haha"
  ],
  "chat.social.laugh.1": [
    "в голос xD",
    "lol xD"
  ],
  "chat.social.laugh.2": [
    "ну это классика",
    "classic"
  ],
  "chat.social.laugh.3": [
    "хах, знакомо",
    "haha, been there"
  ],
  "chat.social.laugh.4": [
    "вот это поворот))",
    "didn't see that coming))"
  ],
  "chat.social.laugh.5": [
    "сильно",
    "that's good"
  ],
  "chat.social.laugh.6": [
    "орнул немного",
    "that got me"
  ],
  "chat.social.laugh.7": [
    "да уж :D",
    "yeah :D"
  ],
  "chat.social.story.0": [
    "давай, интересно",
    "go on, I'm listening"
  ],
  "chat.social.story.1": [
    "и чем закончилось?",
    "how did it end?"
  ],
  "chat.social.story.2": [
    "о, рассказывай",
    "oh, tell me"
  ],
  "chat.social.story.3": [
    "погоди, это как вышло?",
    "wait, how'd that happen?"
  ],
  "chat.social.story.4": [
    "вот это история",
    "that's a story alright"
  ],
  "chat.social.story.5": [
    "ну и денёк у тебя",
    "what a day you're having"
  ],
  "chat.social.story.6": [
    "слушаю)",
    "I'm listening)"
  ],
  "chat.social.story.7": [
    "ничего себе",
    "wow"
  ],
  "chat.social.unknown.0": [
    "не совсем понял, о чём ты",
    "not sure what you mean"
  ],
  "chat.social.unknown.1": [
    "эм, уточни?",
    "uh, could you clarify?"
  ],
  "chat.social.unknown.2": [
    "а про что именно?",
    "which part do you mean?"
  ],
  "chat.social.unknown.3": [
    "я тут не эксперт",
    "I'm no expert"
  ],
  "chat.social.unknown.4": [
    "хм, можно подробнее?",
    "hmm, can you say more?"
  ],
  "chat.social.unknown.5": [
    "не хочу наврать",
    "I don't want to guess"
  ],
  "chat.social.unknown.6": [
    "поясни плиз",
    "explain a bit more pls"
  ],
  "chat.social.unknown.7": [
    "я немного потерял нить)",
    "I lost the thread there)"
  ],
  "chat.activity.0": [
    "на охоте сейчас",
    "out hunting right now"
  ],
  "chat.activity.1": [
    "пока в подземельях",
    "in the dungeons for now"
  ],
  "chat.activity.2": [
    "на ауке сижу",
    "browsing the auction"
  ],
  "chat.activity.3": [
    "навыки смотрю",
    "looking through skills"
  ],
  "chat.activity.4": [
    "в городе отдыхаю",
    "resting in town"
  ],
  "chat.activity.5": [
    "сейчас не в бою, читаю чат",
    "between fights, reading chat"
  ],
  "chat.activity.6": [
    "пока просто в чате",
    "just hanging out in chat"
  ],
  "chat.prefix.voice.0": [
    "о, знакомые лица! ",
    "oh, familiar faces! "
  ],
  "chat.prefix.voice.1": [
    "снова привет) ",
    "hey again) "
  ],
  "chat.prefix.voice.2": [
    "о, давно не виделись. ",
    "oh, long time no see. "
  ],
  "chat.prefix.revisit.0": [
    "кстати, мы уже говорили о разговоре в городе. ",
    "by the way, we've talked about our chat in town. "
  ],
  "chat.ui.topic.0": [
    "разговоре в городе",
    "our chat in town"
  ],
  "chat.prefix.revisit.1": [
    "кстати, мы уже говорили о охоте. ",
    "by the way, we've talked about hunting. "
  ],
  "chat.ui.topic.1": [
    "охоте",
    "hunting"
  ],
  "chat.prefix.revisit.2": [
    "кстати, мы уже говорили о подземельях. ",
    "by the way, we've talked about dungeons. "
  ],
  "chat.ui.topic.2": [
    "подземельях",
    "dungeons"
  ],
  "chat.prefix.revisit.3": [
    "кстати, мы уже говорили о торговле. ",
    "by the way, we've talked about trading. "
  ],
  "chat.ui.topic.3": [
    "торговле",
    "trading"
  ],
  "chat.prefix.revisit.4": [
    "кстати, мы уже говорили о навыках. ",
    "by the way, we've talked about skills. "
  ],
  "chat.ui.topic.4": [
    "навыках",
    "skills"
  ],
  "chat.prefix.revisit.5": [
    "кстати, мы уже говорили о питомцах. ",
    "by the way, we've talked about pets. "
  ],
  "chat.ui.topic.5": [
    "питомцах",
    "pets"
  ],
  "chat.prefix.revisit.6": [
    "кстати, мы уже говорили о отдыхе. ",
    "by the way, we've talked about taking a break. "
  ],
  "chat.ui.topic.6": [
    "отдыхе",
    "taking a break"
  ],
  "chat.prefix.revisit.7": [
    "кстати, мы уже говорили о советах. ",
    "by the way, we've talked about tips. "
  ],
  "chat.ui.topic.7": [
    "советах",
    "tips"
  ],
  "chat.prefix.revisit.8": [
    "кстати, мы уже говорили о соперничестве. ",
    "by the way, we've talked about rivalry. "
  ],
  "chat.ui.topic.8": [
    "соперничестве",
    "rivalry"
  ],
  "chat.ui.relationship.0": [
    "Друзья",
    "Friends"
  ],
  "chat.ui.relationship.1": [
    "Соперники",
    "Rivals"
  ],
  "chat.ui.relationship.2": [
    "Разногласия",
    "Disagreement"
  ],
  "chat.ui.relationship.3": [
    "Знакомые",
    "Acquaintances"
  ],
  "chat.ui.relationship.4": [
    "Нейтрально",
    "Neutral"
  ],
  "chat.ui.talk": [
    "Разговор о {topic}",
    "Conversation about {topic}"
  ],
  "chat.ui.conflict": [
    "Спор о {topic}",
    "Debate about {topic}"
  ],
  "chat.ui.story": [
    "Общее приключение: {topic}",
    "Shared adventure: {topic}"
  ],
  "chat.ui.cooldown": [
    "Введите сообщение или подождите 15 секунд.",
    "Enter a message or wait 15 seconds."
  ],
  "chat.ui.contacts": [
    "Знакомства · {count}",
    "Contacts · {count}"
  ],
  "chat.ui.stories": [
    "Истории · {count}",
    "Stories · {count}"
  ],
  "chat.ui.otherContacts": [
    "{count} встреч",
    "{count} encounters"
  ],
  "chat.reaction.level.0": [
    "{hero}, новый уровень — {detail}! Хороший рубеж.",
    "{hero}, you've reached level {detail}! Well done."
  ],
  "chat.reaction.level.1": [
    "Гц, {hero}! Уже {detail}.",
    "Congrats, {hero}! Already level {detail}."
  ],
  "chat.reaction.loot.0": [
    "Ого, {hero}, добыча — {detail}! Вот это находка.",
    "Whoa, {hero}, you got {detail}! What a find."
  ],
  "chat.reaction.loot.1": [
    "{hero}, поздравляю с находкой: {detail}!",
    "{hero}, congratulations on finding {detail}!"
  ],
  "chat.reaction.tame.0": [
    "Гц, {hero}! Приручение удалось: {detail}.",
    "Congrats, {hero}! You tamed {detail}."
  ],
  "chat.reaction.tame.1": [
    "Вот это новость: {hero} теперь с питомцем {detail}!",
    "Big news: {hero} now has a pet, {detail}!"
  ],
  "chat.reaction.tameFail.0": [
    "{hero}, жаль, что приручение не удалось ({detail}). Не унывай.",
    "{hero}, sorry the taming failed ({detail}). Keep at it."
  ],
  "chat.reaction.tameFail.1": [
    "Эх, {hero}, не вышло приручить {detail}. Бывает.",
    "Tough luck, {hero}. You couldn't tame {detail} this time."
  ],
  "chat.reaction.enchant.0": [
    "Гц, {hero}, заточка удалась: {detail}!",
    "Congrats, {hero}! You enchanted {detail}!"
  ],
  "chat.reaction.enchant.1": [
    "{hero}, хорошее усиление — {detail}!",
    "{hero}, nice upgrade on {detail}!"
  ],
  "chat.reaction.enchantFail.0": [
    "Эх, {hero}, заточка не удалась: {detail}.",
    "Ah, {hero}, enchanting failed: {detail}."
  ],
  "chat.reaction.enchantFail.1": [
    "{hero}, сочувствую неудаче с заточкой ({detail}).",
    "{hero}, tough luck with the enchantment ({detail})."
  ],
  "chat.reaction.win.0": [
    "{hero}, с победой! {detail}.",
    "{hero}, congratulations on the win! {detail}."
  ],
  "chat.reaction.win.1": [
    "Гц, {hero}! Победа: {detail}.",
    "Congrats, {hero}! Victory: {detail}."
  ],
  "chat.reaction.loss.0": [
    "{hero}, неудачный бой ({detail}). Отдохни и попробуй позже.",
    "{hero}, that was a rough fight ({detail}). Rest and try again later."
  ],
  "chat.reaction.loss.1": [
    "Не унывай, {hero}. Поражение — {detail}. Бывает.",
    "Chin up, {hero}. You lost to {detail}. It happens."
  ],
  "chat.detail.card": [
    "карта {name}",
    "{name} card"
  ],
  "chat.detail.rift": [
    "камень разлома «{name}»",
    "“{name}” rift stone"
  ],
  "chat.detail.tailSaved": [
    "сохранён",
    "preserved"
  ],
  "chat.detail.tailBroken": [
    "повреждён",
    "damaged"
  ],
  "pet.training.passive": [
    "Пассивный",
    "Passive"
  ],
  "pet.training.power": [
    "Сила",
    "Power"
  ],
  "pet.training.powerDesc": [
    "Урон: +6% за ранги 1–5, +3% за последующие.",
    "Damage: +6% per rank through rank 5, +3% per rank thereafter."
  ],
  "pet.training.unity": [
    "Единство · {stat}",
    "Unity · {stat}"
  ],
  "pet.training.unlock": [
    "Откроется на уровне 3.",
    "Unlocks at level 3."
  ],
  "pet.training.unityDesc": [
    "При призыве +{summoned}, в поясе +{belt}. Действует постоянно.",
    "Summoned +{summoned}, belt +{belt}. Always active."
  ],
  "pet.training.instinct": [
    "Инстинкт",
    "Instinct"
  ],
  "pet.training.autoHp": [
    "Авто при HP < 70%",
    "Auto at HP below 70%"
  ],
  "pet.training.skillScale": [
    "+12% силы до 5 ранга, затем +6%",
    "+12% power per rank through rank 5, then +6%"
  ],
  "arena.ui.tactic.balanced": [
    "Баланс",
    "Balanced"
  ],
  "arena.ui.tactic.aggressive": [
    "Натиск",
    "Assault"
  ],
  "arena.ui.tactic.guard": [
    "Защита",
    "Defensive"
  ],
  "arena.ui.result.win": [
    "Победа",
    "Victory"
  ],
  "arena.ui.result.loss": [
    "Поражение",
    "Defeat"
  ],
  "arena.ui.result.draw": [
    "Ничья",
    "Draw"
  ],
  "arena.ui.kind.hit": [
    "Удар",
    "Hit"
  ],
  "arena.ui.kind.crit": [
    "Крит",
    "Critical hit"
  ],
  "arena.ui.kind.skill": [
    "Навык",
    "Skill"
  ],
  "arena.ui.kind.pet": [
    "Питомец",
    "Pet"
  ],
  "arena.ui.kind.heal": [
    "Лечение",
    "Healing"
  ],
  "arena.ui.kind.miss": [
    "Промах",
    "Miss"
  ],
  "arena.ui.kind.shield": [
    "Щит",
    "Shield"
  ],
  "arena.ui.kind.absorb": [
    "Поглощение",
    "Absorption"
  ],
  "arena.ui.kind.status": [
    "Эффект",
    "Effect"
  ],
  "arena.ui.kind.bleed": [
    "Периодический урон",
    "Damage over time"
  ],
  "arena.ui.tier.1": [
    "Новобранец",
    "Recruit"
  ],
  "arena.ui.tier.2": [
    "Бронза",
    "Bronze"
  ],
  "arena.ui.tier.3": [
    "Серебро",
    "Silver"
  ],
  "arena.ui.tier.4": [
    "Золото",
    "Gold"
  ],
  "arena.ui.tier.5": [
    "Платина",
    "Platinum"
  ],
  "arena.ui.tier.6": [
    "Алмаз",
    "Diamond"
  ],
  "arena.ui.tier.7": [
    "Мастер",
    "Master"
  ],
  "arena.ui.tier.8": [
    "Грандмастер",
    "Grandmaster"
  ],
  "arena.ui.tier.9": [
    "Чемпион",
    "Champion"
  ],
  "arena.ui.tier.10": [
    "Легенда",
    "Legend"
  ],
  "arena.ui.remaining": [
    "Следующий бой через {seconds} с.",
    "Next duel in {seconds} s."
  ],
  "arena.ui.busy": [
    "Заверши текущий бой или восстановись.",
    "Finish the current fight or recover first."
  ],
  "arena.ui.match": [
    "Подбор по уровню, рейтингу и расчётной силе.",
    "Matchmaking uses level, rating and estimated strength."
  ],
  "arena.ui.nextTier": [
    "До следующего ранга: {points} оч.",
    "Next rank in {points} pts."
  ],
  "arena.ui.maxTier": [
    "Высший ранг",
    "Highest rank"
  ],
  "arena.ui.final": [
    "Итог · {result} · {delta} оч.",
    "Result · {result} · {delta} pts"
  ],
  "arena.ui.round": [
    "Раунд {current} / {total}",
    "Round {current} / {total}"
  ],
  "arena.ui.start": [
    "Начало дуэли",
    "Duel starts"
  ],
  "arena.ui.self": [
    "Ты",
    "You"
  ],
  "arena.ui.opponent": [
    "Соперник",
    "Opponent"
  ],
  "arena.ui.matchSeconds": [
    "{seconds} с расчётного боя",
    "{seconds} s of simulated combat"
  ],
  "arena.ui.score": [
    " · Счёт {wins}:{losses}",
    " · Record {wins}:{losses}"
  ],
  "arena.ui.rivalRecord": [
    "Победы {wins} · поражения {losses} · ничьи {draws}",
    "Wins {wins} · losses {losses} · draws {draws}"
  ],
  "arena.ui.unavailable": [
    "Поединок недоступен. Проверь соперника.",
    "Duel unavailable. Check your opponent."
  ],
  "arena.ui.easier": [
    "Легче",
    "Easier"
  ],
  "arena.ui.equal": [
    "Равный",
    "Even match"
  ],
  "arena.ui.harder": [
    "Сложнее",
    "Harder"
  ],
  "arena.ui.rematch": [
    "Реванш",
    "Rematch"
  ],
  "arena.ui.miss": [
    "Мимо",
    "Miss"
  ],
  "arena.ui.shield": [
    "Щит",
    "Shield"
  ],
  "arena.ui.health": [
    "Здоровье",
    "Health"
  ],
  "arena.ui.mana": [
    "Мана",
    "Mana"
  ],
  "arena.ui.status.shield": [
    "Щит",
    "Shield"
  ],
  "arena.ui.status.weak": [
    "Ослабление",
    "Weakened"
  ],
  "arena.ui.status.stun": [
    "Оглушение",
    "Stunned"
  ],
  "arena.ui.status.slow": [
    "Замедление",
    "Slowed"
  ],
  "arena.ui.status.bleed": [
    "Кровотечение",
    "Bleeding"
  ],
  "arena.ui.status.burn": [
    "Горение",
    "Burning"
  ],
  "arena.ui.status.poison": [
    "Яд",
    "Poisoned"
  ],
  "arena.ui.status.bond": [
    "Связь",
    "Bond"
  ],
  "arena.ui.status.hot": [
    "Лечение",
    "Healing"
  ],
  "arena.ui.status.haste": [
    "Ускорение",
    "Haste"
  ],
  "arena.ui.status.accuracy": [
    "Точность",
    "Accuracy"
  ],
  "arena.ui.status.cast": [
    "Колдовство",
    "Casting"
  ],
  "arena.ui.status.mark": [
    "Метка света",
    "Mark of Light"
  ],
  "chat.social.arena.0": [
    "На арене герой оказался сильнее. В следующий раз возьму реванш!",
    "The hero was stronger in the arena. I'll get my rematch next time!"
  ],
  "chat.social.arena.1": [
    "Победа на арене! Кто хочет проверить свою сборку?",
    "Arena victory! Who wants to test their build?"
  ],
  "chat.social.arena.2": [
    "На арене ничья. Вот это был напряжённый поединок!",
    "A draw in the arena. That was a close duel!"
  ],
  "modal.title.aura": [
    "Коллекция аур",
    "Aura collection"
  ],
  "modal.title.meter": [
    "Статистика боя",
    "Combat statistics"
  ],
  "modal.title.eventlog": [
    "Журнал событий",
    "Event log"
  ],
  "modal.title.arena": [
    "Арена",
    "Arena"
  ],
  "modal.title.worldmarket": [
    "Биржа мира",
    "World exchange"
  ],
  "modal.title.worldrank": [
    "Рейтинги мира",
    "World rankings"
  ],
  "modal.title.worldchat": [
    "Мировой чат",
    "World chat"
  ],
  "modal.title.worldstories": [
    "Истории игроков",
    "Player stories"
  ],
  "modal.title.worldrelations": [
    "Знакомства и соперники",
    "Contacts and rivals"
  ],
  "modal.title.hero": [
    "Характеристики героя",
    "Hero stats"
  ],
  "modal.title.sources": [
    "Источники бонусов",
    "Stat sources"
  ],
  "modal.title.belt": [
    "Пояс питомцев",
    "Pet belt"
  ],
  "modal.title.pet": [
    "Характеристики питомца",
    "Pet stats"
  ],
  "modal.title.guild": [
    "Контракты гильдии",
    "Guild contracts"
  ],
  "modal.title.petbook": [
    "Книга призывателя",
    "Summoner's Book"
  ],
  "modal.title.petkind": [
    "Сведения о существе",
    "Creature details"
  ],
  "modal.title.petcompare": [
    "Сравнение питомцев",
    "Compare pets"
  ],
  "modal.title.sets": [
    "Комплекты и свойства",
    "Sets and affixes"
  ],
  "modal.title.setCatalog": [
    "Каталог комплектов",
    "Set catalog"
  ],
  "modal.title.skill": [
    "Навык и карты",
    "Skill and cards"
  ],
  "modal.title.autoskills": [
    "Автонавыки",
    "Auto skills"
  ],
  "modal.title.worldmap": [
    "Карта мира",
    "World map"
  ],
  "modal.title.trade": [
    "Описание товара",
    "Item details"
  ],
  "modal.title.favzones": [
    "Избранные области",
    "Favorite areas"
  ],
  "modal.title.bestiary": [
    "Бестиарий",
    "Bestiary"
  ],
  "modal.title.monster": [
    "Противник",
    "Enemy"
  ],
  "modal.title.quest": [
    "Задание",
    "Quest"
  ],
  "modal.title.dungeon": [
    "Подземелье",
    "Dungeon"
  ],
  "modal.title.bosscard": [
    "Карта босса",
    "Boss card"
  ],
  "modal.title.bosssets": [
    "Коллекционные комплекты",
    "Collection sets"
  ],
  "modal.title.guide": [
    "Игровая справка",
    "Game guide"
  ],
  "modal.group.combat": [
    "Герой и бой",
    "Hero and combat"
  ],
  "modal.group.pets": [
    "Питомцы",
    "Pets"
  ],
  "modal.group.gear": [
    "Экипировка",
    "Equipment"
  ],
  "modal.group.economy": [
    "Экономика и сохранения",
    "Economy and saves"
  ],
  "modal.close": [
    "Закрыть справку",
    "Close dialog"
  ],
  "hero.stat.health": ["HP", "HP"],
  "hero.stat.mana": ["MP", "MP"],
  "hero.stat.leech": ["Вампиризм", "Lifesteal"],
  "hero.stat.leechCap": ["Вампиризм лечит от нанесённого урона, не более {value} HP за секунду. Условные эффекты не включены.", "Lifesteal heals from damage dealt, up to {value} HP per second. Conditional effects are excluded."],
  "hero.stat.skillHeal": ["Бонус лечения навыками", "Skill healing bonus"],
  "hero.stat.flatMagic": ["К магическому урону", "Flat magic damage bonus"],
  "hero.stat.magicPen": ["Маг. пробивание", "Magic penetration"],
  "hero.stat.direct": ["Бонус прямого урона", "Direct damage bonus"],
  "hero.stat.ordinaryGuard": ["Защита от обычных ударов", "Normal hit reduction"],
  "hero.stat.combatNote": ["Без временных усилений. Попадание зависит от противника.", "Temporary buffs excluded. Hit chance depends on the enemy."],
  "hero.stat.companions": ["Питомцы", "Companions"],
  "hero.stat.petPower": ["Множитель урона питомца", "Pet damage multiplier"],
  "hero.stat.petNote": ["Без временных эффектов и бонусов отдельных атак.", "Excludes temporary and attack-specific bonuses."],
  "hero.stat.artifacts": ["Реликвия и крылья", "Relic and wings"],
  "hero.stat.overview": [
    "Основные характеристики",
    "Core stats"
  ],
  "hero.stat.combat": [
    "Боевые характеристики",
    "Combat stats"
  ],
  "hero.stat.recovery": [
    "Восстановление",
    "Recovery"
  ],
  "hero.stat.atk": [
    "Атака",
    "Attack"
  ],
  "hero.stat.def": [
    "Защита",
    "Defense"
  ],
  "hero.stat.resist": [
    "Сопротивление",
    "Resistance"
  ],
  "hero.stat.crit": [
    "Крит",
    "Crit. chance"
  ],
  "hero.stat.critMult": [
    "Крит. множитель",
    "Crit. multiplier"
  ],
  "hero.stat.interval": [
    "Интервал атаки",
    "Attack interval"
  ],
  "hero.stat.accuracy": [
    "Бонус точности",
    "Accuracy bonus"
  ],
  "hero.stat.evasion": [
    "Уклонение",
    "Evasion"
  ],
  "hero.stat.attackSpeed": [
    "Скорость атаки",
    "Attack speed"
  ],
  "hero.stat.cast": [
    "Скорость колдовства",
    "Cast speed"
  ],
  "hero.stat.potion": [
    "Лечение зельем",
    "Potion healing"
  ],
  "hero.stat.regenHp": [
    "Регенерация HP в бою",
    "Combat HP regeneration"
  ],
  "hero.stat.regenMp": [
    "Регенерация MP в бою",
    "Combat MP regeneration"
  ],
  "hero.stat.hpRate": [
    " HP/с",
    " HP/s"
  ],
  "hero.stat.mpRate": [
    " MP/с",
    " MP/s"
  ],
  "hero.stat.over": [
    " · Овербридинг +",
    " · Overbreeding +"
  ],
  "hero.stat.stoneBonus": [
    "Камни: сила питомца +{pet}%, маг. урон +{magic}%; крит учитывается в итоговых параметрах.",
    "Stones: pet power +{pet}%, magic damage +{magic}%. The totals above include critical bonuses."
  ],
  "hero.belt.slot": [
    "Слот {number}",
    "Slot {number}"
  ],
  "hero.belt.from": [
    "С уровня героя {level}",
    "From hero level {level}"
  ],
  "hero.belt.empty": [
    "Свободен",
    "Empty"
  ],
  "inventory.ui.empty": [
    "Пустая ячейка",
    "Empty slot"
  ],
  "inventory.ui.slotEmpty": [
    "{slot} · пусто",
    "{slot} · empty"
  ],
  "inventory.ui.rank": [
    "{name} · ранг R{rank}",
    "{name} · rank R{rank}"
  ],
  "inventory.ui.higher": [
    " · выше надетого на {delta}",
    " · {delta} ranks above equipped"
  ],
  "inventory.ui.lower": [
    " · ниже надетого на {delta}",
    " · {delta} ranks below equipped"
  ],
  "inventory.ui.worn": [
    " · надето",
    " · equipped"
  ],
  "inventory.ui.unique": [
    " · уникальный предмет",
    " · unique item"
  ],
  "inventory.ui.favorite": [
    " · избранное",
    " · favorite"
  ],
  "inventory.ui.affix": [
    " · свойство {name}",
    " · affix {name}"
  ],
  "inventory.ui.selected": [
    " · выбрано",
    " · selected"
  ],
  "inventory.ui.wornRank": [
    " · надето R{rank}",
    " · equipped R{rank}"
  ],
  "inventory.ui.sameRank": [
    " · тот же ранг",
    " · same rank"
  ],
  "inventory.ui.stoneLevel": [
    " · от ур. {level}",
    " · from Lv. {level}"
  ],
  "inventory.ui.property": [
    "Свойство",
    "Affix"
  ],
  "inventory.ui.extra": [
    "Доп. свойство",
    "Bonus affix"
  ],
  "inventory.ui.rarity": [
    "Редкость",
    "Rarity"
  ],
  "inventory.ui.socket": [
    "Камень",
    "Stone"
  ],
  "stone.effect.atk": [
    "АТК",
    "ATK"
  ],
  "stone.effect.def": [
    "ЗАЩ и сопротивление",
    "DEF and resistance"
  ],
  "stone.effect.hp": [
    "HP",
    "HP"
  ],
  "stone.effect.mp": [
    "MP",
    "MP"
  ],
  "stone.effect.potion": [
    "лечение зельем",
    "potion healing"
  ],
  "stone.effect.regen": [
    "восстановление MP",
    "MP regeneration"
  ],
  "stone.effect.crit": [
    "шанс критического удара",
    "critical chance"
  ],
  "stone.effect.pet": [
    "сила питомца",
    "pet power"
  ],
  "stone.effect.critMult": [
    "урон критического удара",
    "critical damage"
  ],
  "stone.effect.magic": [
    "маг. урона до защиты",
    "magic damage before defense"
  ],
  "stone.effect.critDetail": [
    "Шанс критического удара +{value}% (прибавляется к текущему шансу)",
    "Critical chance +{value}% (added to current chance)"
  ],
  "stone.effect.critMultDetail": [
    "Урон критического удара +{value}% (прибавляется к множителю критического урона)",
    "Critical damage +{value}% (added to the critical damage multiplier)"
  ],
  "stone.effect.example": [
    "{stat}: {example} · отдельный камень",
    "{stat}: {example} · one stone"
  ],
  "stone.effect.percentExample": [
    "Напр. {example}",
    "Example: {example}"
  ],
  "stone.ui.total": [
    "Итоговый показатель: ",
    "Final stat: "
  ],
  "stone.ui.bonus": [
    "Суммарный бонус от камней: ",
    "Total stone bonus: "
  ],
  "stone.ui.cap": [
    " · предел бонуса камней ",
    " · stone bonus cap "
  ],
  "stone.ui.noBenefit": [
    " · дополнительного эффекта не будет",
    " · no additional benefit"
  ],
  "stone.ui.clamped": [
    " · часть эффекта ограничена",
    " · part of the bonus is capped"
  ],
  "stone.ui.requirements": [
    " · группа кузницы {rank} · от ур. {level}",
    " · forge group {rank} · from Lv. {level}"
  ],
  "stone.ui.closeExchange": [
    "Свернуть обмен",
    "Hide exchange"
  ],
  "stone.ui.openExchange": [
    "Обмен на этот тип",
    "Exchange for this type"
  ],
  "forge.ui.tabUpgrade": [
    "Заточка",
    "Enchant"
  ],
  "forge.ui.tabStone": [
    "Камни",
    "Stones"
  ],
  "forge.ui.tabReforge": [
    "Перековка",
    "Reforge"
  ],
  "forge.ui.tabTransfer": [
    "Перенос",
    "Transfer"
  ],
  "forge.ui.tabSalvage": [
    "Разбор",
    "Salvage"
  ],
  "forge.ui.transfer": [
    " · перенос +{rank} · {gold} 🪙",
    " · transfer +{rank} · {gold} 🪙"
  ],
  "forge.ui.stock": [
    "Материалы кузницы",
    "Forge materials"
  ],
  "forge.ui.atkCube": [
    "Кубы атаки",
    "Attack cubes"
  ],
  "forge.ui.defCube": [
    "Кубы защиты",
    "Defense cubes"
  ],
  "forge.ui.protect": [
    "Защита",
    "Protection"
  ],
  "forge.ui.restore": [
    "Восстановление",
    "Restoration"
  ],
  "forge.ui.repair": [
    "Восстановить · 1 порошок",
    "Repair · 1 powder"
  ],
  "forge.ui.grade": [
    "Улучшить до {rank} · {gold} 🪙",
    "Upgrade to {rank} · {gold} 🪙"
  ],
  "forge.ui.enchant": [
    "Зачаровать",
    "Enchant"
  ],
  "forge.ui.protected": [
    "С защитой · 1 порошок",
    "With protection · 1 powder"
  ],
  "forge.ui.ancient": [
    "Древний куб · {chance}%",
    "Ancient cube · {chance}%"
  ],
  "forge.ui.ancientProtected": [
    "Древний куб + защита",
    "Ancient cube + protection"
  ],
  "forge.ui.inactive": [
    " · неактивно",
    " · inactive"
  ],
  "forge.ui.openLine": [
    "Свободная строка",
    "Empty slot"
  ],
  "forge.ui.lineReq": [
    "Требуется +{rank}",
    "+{rank} required"
  ],
  "forge.ui.cost": [
    "Стоимость {gold} золота",
    "Cost: {gold} gold"
  ],
  "forge.ui.noRoll": [
    "Переброс недоступен",
    "Reroll unavailable"
  ],
  "forge.ui.unlock": [
    "Открыть",
    "Unlock"
  ],
  "forge.ui.reroll": [
    "Перебросить",
    "Reroll"
  ],
  "forge.ui.line": [
    "Строка {n}",
    "Slot {n}"
  ],
  "forge.ui.lock": [
    "Закреплено · ",
    "Locked · "
  ],
  "forge.ui.keep": [
    "Оставить старые",
    "Keep old affixes"
  ],
  "forge.ui.all": [
    "Все",
    "All"
  ],
  "forge.ui.swap": [
    "Заменить",
    "Replace"
  ],
  "forge.ui.value": [
    "Значение",
    "Value"
  ],
  "forge.ui.chooseLock": [
    "Нажми на свойство для закрепления. До двух строк.",
    "Select up to two affixes to lock."
  ],
  "forge.ui.chooseLine": [
    "Выбери одну строку.",
    "Select one affix."
  ],
  "forge.ui.offer": [
    "Перековать · {gold} 🪙 · {material} ×{count}",
    "Reforge · {gold} 🪙 · {material} ×{count}"
  ],
  "forge.ui.applied": [
    "Перековано",
    "Reforged"
  ],
  "forge.ui.unchanged": [
    "Старые свойства сохранены",
    "Original affixes kept"
  ],
  "forge.ui.any": [
    "Любое",
    "Any"
  ],
  "forge.ui.attack": [
    "Атака",
    "Attack"
  ],
  "forge.ui.defense": [
    "Защита",
    "Defense"
  ],
  "forge.ui.magic": [
    "Магия",
    "Magic"
  ],
  "forge.ui.pet": [
    "Призыв",
    "Summoning"
  ],
  "forge.aw.attackSpeed": [
    "Скорость атаки",
    "Attack speed"
  ],
  "forge.aw.castSpeed": [
    "Скорость колдовства",
    "Cast speed"
  ],
  "forge.aw.critDamage": [
    "Крит. урон",
    "Critical damage"
  ],
  "forge.aw.lifesteal": [
    "Вампиризм",
    "Life steal"
  ],
  "forge.aw.petPower": [
    "Сила питомца",
    "Pet power"
  ],
  "forge.aw.hpRegen": [
    "Восстановление здоровья",
    "Health regeneration"
  ],
  "forge.aw.mpRegen": [
    "Восстановление маны",
    "Mana regeneration"
  ],
  "forge.aw.guard": [
    "Защита от обычных атак",
    "Guard against basic attacks"
  ],
  "forge.aw.maxHp": [
    "Макс. HP",
    "Max HP"
  ],
  "forge.aw.maxMp": [
    "Макс. MP",
    "Max MP"
  ],
  "forge.aw.accuracy": [
    "Точность",
    "Accuracy"
  ],
  "forge.aw.resist": [
    "Сопротивление",
    "Resistance"
  ],
  "forge.aw.evasion": [
    "Уклонение",
    "Evasion"
  ],
  "forge.awQuality.0": [
    "Обычное",
    "Standard"
  ],
  "forge.awQuality.1": [
    "Улучшенное",
    "Improved"
  ],
  "forge.awQuality.2": [
    "Высокое",
    "High"
  ],
  "forge.awQuality.3": [
    "Высшее",
    "Superior"
  ],
  "forge.ui.rate": [
    "/с",
    "/s"
  ],
  "forge.ui.noLine": [
    "Не открыто",
    "Locked"
  ],
  "forge.ui.noBonuses": [
    "Нет активных бонусов",
    "No active bonuses"
  ],
  "forge.ui.atk": [
    "АТК",
    "ATK"
  ],
  "forge.ui.def": [
    "ЗАЩ",
    "DEF"
  ],
  "battle.ui.dominion.0": [
    "Лечение ослаблено на 45%",
    "Healing reduced by 45%"
  ],
  "battle.ui.dominion.1": [
    "Ниже 50% здоровья атакует вдвое чаще",
    "Attacks twice as often below 50% health"
  ],
  "battle.ui.dominion.2": [
    "Урон растёт каждые 8 с до +60%",
    "Damage grows every 8 s, up to +60%"
  ],
  "battle.ui.dominion.3": [
    "Каждые 16 с на 4 с снижает прямой урон на 70%",
    "Reduces direct damage by 70% for 4 s every 16 s"
  ],
  "battle.ui.dominion.4": [
    "Каждые 12 с продлевает активные перезарядки на 2 с",
    "Extends active cooldowns by 2 s every 12 s"
  ],
  "battle.ui.dominion.5": [
    "Каждые 6 с зверь наносит дополнительный удар",
    "The beast strikes again every 6 s"
  ],
  "battle.ui.card.0": [
    "Обычная",
    "Normal"
  ],
  "battle.ui.card.1": [
    "Одарённая",
    "Gifted"
  ],
  "battle.ui.card.2": [
    "Пробуждённая",
    "Awakened"
  ],
  "battle.ui.card.3": [
    "Совершенная",
    "Perfect"
  ],
  "battle.ui.dominion": [
    "Испытание Вечности",
    "Trial of Eternity"
  ],
  "battle.ui.taming": [
    "Приручение · {quality}",
    "Taming · {quality}"
  ],
  "battle.ui.boss": [
    "Босс",
    "Boss"
  ],
  "battle.ui.fight": [
    "Сражение",
    "Battle"
  ],
  "battle.ui.autoProfile": [
    "Авто · {profile}",
    "Auto · {profile}"
  ],
  "battle.ui.paused": [
    "Пауза · ",
    "Paused · "
  ],
  "battle.ui.health": [
    "Здоровье",
    "Health"
  ],
  "battle.ui.mana": [
    "Мана",
    "Mana"
  ],
  "battle.ui.skills": [
    "Навыки героя и питомцев",
    "Hero and pet skills"
  ],
  "battle.ui.heroSkills": [
    "Навыки героя",
    "Hero skills"
  ],
  "battle.ui.petSkills": [
    "Навыки питомцев",
    "Pet skills"
  ],
  "battle.ui.potion": [
    "Зелье · {count}",
    "Potion · {count}"
  ],
  "battle.ui.repeatOn": [
    "Повтор: вкл.",
    "Repeat: on"
  ],
  "battle.ui.repeatOff": [
    "Повтор: выкл.",
    "Repeat: off"
  ],
  "battle.ui.fieldRepeatOn": [
    "Повтор: ВКЛ",
    "Repeat: ON"
  ],
  "battle.ui.fieldRepeatOff": [
    "Повтор: ВЫКЛ",
    "Repeat: OFF"
  ],
  "battle.ui.petsAuto": [
    "Питомцы: авто",
    "Pets: auto"
  ],
  "battle.ui.petsManual": [
    "Питомцы: вручную",
    "Pets: manual"
  ],
  "battle.ui.autoOn": [
    "Авто · {profile} · вкл.",
    "Auto · {profile} · on"
  ],
  "battle.ui.autoOff": [
    "Авто · {profile} · выкл.",
    "Auto · {profile} · off"
  ],
  "battle.ui.status.weak": [
    "Слабость",
    "Weakness"
  ],
  "battle.ui.status.stun": [
    "Оглушение",
    "Stun"
  ],
  "battle.ui.status.bleed": [
    "Кровотечение",
    "Bleeding"
  ],
  "battle.ui.status.ward": [
    "Покров",
    "Ward"
  ],
  "battle.ui.status.bond": [
    "Усиление питомца",
    "Pet boost"
  ],
  "battle.ui.status.r13Accuracy": [
    "Точность",
    "Accuracy"
  ],
  "battle.ui.status.r13Iron": [
    "Защитный резерв",
    "Guard reserve"
  ],
  "battle.ui.status.r13Frost": [
    "Замедление",
    "Slow"
  ],
  "battle.ui.status.r13Cast": [
    "Звёздный импульс",
    "Star Pulse"
  ],
  "battle.ui.status.r13Bless": [
    "Резерв лечения",
    "Healing reserve"
  ],
  "battle.ui.status.shield": [
    "Щит",
    "Shield"
  ],
  "battle.ui.interrupt": [
    "Тяжёлая атака прервана",
    "Heavy attack interrupted"
  ],
  "battle.ui.guardRetry.title": [
    "Лесной страж оказался сильнее?",
    "Forest Guardian too strong?"
  ],
  "battle.ui.guardRetry.tip": [
    "Прокачай боевые навыки и улучши оружие и броню перед новой попыткой.",
    "Upgrade your combat skills, weapon, and armor before trying again."
  ],
  "battle.ui.guardRetry.close": [
    "Понятно",
    "Got it"
  ],
  "battle.ui.starter.tap": [
    "Герой атакует сам. Нажми навык для усиленного удара.",
    "Your hero attacks automatically. Tap the skill for a stronger hit."
  ],
  "battle.ui.starter.wolfGoal": [
    "Дальше: {name}. Победи его в обычном бою, чтобы получить спутника.",
    "Next: {name}. Win a normal fight to recruit a companion."
  ],
  "battle.ui.starter.guardSelect": [
    "Выбрать стража",
    "Select guardian"
  ],
  "battle.ui.starter.guardGoal": [
    "Следующая цель: {name} (ур. {level}).",
    "Next goal: {name} (Lv. {level})."
  ],
  "battle.ui.heavy.interrupt": [
    "Прерви: «{name}»",
    "Interrupt: {name}"
  ],
  "battle.ui.heavy.shield": [
    "Защита: «{name}»",
    "Shield: {name}"
  ],
  "battle.ui.heavy.weaken": [
    "Ослабь удар: «{name}»",
    "Weaken the hit: {name}"
  ],
  "battle.ui.heavy.heal": [
    "Для лечения: «{name}»",
    "To heal: {name}"
  ],
  "battle.ui.heavy.potion": [
    "После удара зелье восстановит HP",
    "Use a potion to recover HP after the hit"
  ],
  "battle.ui.heavy.cooldown": [
    "«{name}»: перезарядка",
    "{name}: on cooldown"
  ],
  "battle.ui.heavy.mana": [
    "«{name}»: мало маны",
    "{name}: not enough mana"
  ],
  "battle.ui.heavy.late": [
    "Поздно прерывать эту атаку",
    "Too late to interrupt this attack"
  ],
  "battle.ui.effects": [
    "Активные эффекты, горизонтальная прокрутка",
    "Active effects, scroll horizontally"
  ],
  "battle.ui.cardLabel": [
    "Карта",
    "Card"
  ],
  "battle.ui.cooldown": [
    "откат {seconds} с",
    "cooldown {seconds} s"
  ],
  "battle.ui.autoSelected": [
    " · выбрано авто",
    " · auto selected"
  ],
  "battle.ui.needsPet": [
    "Нужен питомец",
    "Pet required"
  ],
  "battle.ui.roomProgress": [
    "Пройдено комнат: {done} из {total}",
    "Rooms cleared: {done} of {total}"
  ],
  "battle.ui.status.racial-poison": [
    "Ядовитые шипы: осталось тиков",
    "Poison Thorns: ticks left"
  ],
  "battle.ui.status.racial-hot": [
    "Дыхание природы: осталось тиков",
    "Nature's Breath: ticks left"
  ],
  "battle.ui.status.racial-mark": [
    "Метка света",
    "Mark of Light"
  ],
  "battle.ui.status.racial-expose": [
    "Уязвимость: следующий удар",
    "Vulnerability: next hit"
  ],
  "battle.ui.status.racial-haste": [
    "Звериные инстинкты",
    "Beast Instincts"
  ],
  "battle.ui.status.racial-passive-haste": [
    "Зов чащи",
    "Call of the Wild"
  ],
  "battle.ui.status.racial-slow": [
    "Оплетающие корни",
    "Entangling Roots"
  ],
  "battle.ui.status.identity-burn": [
    "Горение: осталось тиков",
    "Burning: ticks left"
  ],
  "battle.ui.status.identity-slow": [
    "Ледяная печать",
    "Ice Seal"
  ],
  "battle.ui.status.hunt-ward": [
    "Защита зверовода",
    "Beastmaster's guard"
  ],
  "battle.ui.status.pack-ward": [
    "Защита стаи",
    "Pack guard"
  ],
  "battle.ui.status.soul-echo": [
    "Эхо душ",
    "Soul Echo"
  ],
  "battle.ui.status.burst": [
    "Боевой разгон",
    "Combat Surge"
  ],
  "battle.ui.profile.farm": [
    "Фарм",
    "Farming"
  ],
  "battle.ui.profile.boss": [
    "Боссы",
    "Bosses"
  ],
  "battle.ui.profile.survival": [
    "Выживание",
    "Survival"
  ],
  "battle.ui.profile.pvp": [
    "PvP",
    "PvP"
  ],
  "battle.ui.moveUp": [
    "{name} выше",
    "Move {name} up"
  ],
  "battle.ui.moveDown": [
    "{name} ниже",
    "Move {name} down"
  ],
  "battle.ui.petDamage": [
    "{name} · урон {damage}",
    "{name} · damage {damage}"
  ],
  "battle.ui.petAction": [
    "Питомец {slot} · {name}",
    "Pet {slot} · {name}"
  ],
  "battle.ui.thousand": [
    "к",
    "k"
  ],
  "battle.ui.specialAttack": [
    "Сокрушительный выпад",
    "Crushing Lunge"
  ],
  "battle.ui.specialHeal": [
    "Дыхание жизни",
    "Breath of Life"
  ],
  "battle.ui.specialGuard": [
    "Щит стаи",
    "Pack Shield"
  ],
  "battle.ui.supportAttack": [
    "Удар поддержки",
    "Support Strike"
  ],
  "battle.ui.supportHeal": [
    "Лечение поддержки",
    "Support Heal"
  ],
  "battle.ui.supportGuard": [
    "Щит поддержки",
    "Support Shield"
  ],
  "cards.exchange.hint": [
    "Случайная карта изученного навыка того же ранга. Энергия душ: {count}.",
    "A random card for a learned skill, at the same rank. Soul Energy: {count}."
  ],
  "cards.exchange.buy": [
    "Обменять · {cost} энергии душ",
    "Trade for {cost} Soul Energy"
  ],
  "cards.exchange.busy": [
    "Обмен вне боя, похода и автоохоты.",
    "Trade outside combat, runs and auto-hunt."
  ],
  "cards.exchange.save": [
    "Сохранение недоступно.",
    "Saving is unavailable."
  ],
  "cards.exchange.short": [
    "Не хватает энергии душ: {cost}.",
    "Soul Energy needed: {cost}."
  ],
  "cards.exchange.received": [
    "Получена карта «{name}» +{rank}.",
    "Received {name} +{rank}."
  ],
  "confirm.safe.cardExchange.title": [
    "Обмен карты",
    "Trade skill card"
  ],
  "confirm.safe.cardExchange.body": [
    "Отдать карту «{name}» +{rank} и {cost} энергии душ? Получишь случайную карту изученного навыка +{rank}.",
    "Trade {name} +{rank} and {cost} Soul Energy for a random learned skill card at +{rank}?"
  ],
  "confirm.safe.cardExchange.accept": [
    "Обменять карту",
    "Trade card"
  ],
  "cards.ui.cubes": [
    "Кубы навыков: {count}",
    "Skill cubes: {count}"
  ],
  "cards.ui.all": [
    "Все · {count}",
    "All · {count}"
  ],
  "cards.ui.own": [
    "Мои · {count}",
    "Mine · {count}"
  ],
  "cards.ui.foreign": [
    "Чужие · {count}",
    "Other · {count}"
  ],
  "cards.ui.spec": [
    "Моя специализация · {name}",
    "My specialization · {name}"
  ],
  "cards.ui.path": [
    "Моя профессия · {name}",
    "My profession · {name}"
  ],
  "cards.ui.common": [
    "Общие",
    "Common"
  ],
  "cards.ui.empty": [
    "Изученные без карт · {count}",
    "Learned without cards · {count}"
  ],
  "cards.ui.details": [
    "Подробнее: {name}",
    "Details: {name}"
  ],
  "cards.ui.upgrade": [
    "Улучшить {name} за {cost} JP",
    "Upgrade {name} for {cost} JP"
  ],
  "cards.ui.learn": [
    "Изучить {name} за {cost} JP",
    "Learn {name} for {cost} JP"
  ],
  "cards.ui.giftedChance": [
    " (1,5% стать одарённым)",
    " (1.5% chance to become gifted)"
  ],
  "cards.ui.spentQuality": [
    "Качество расходуемой карты",
    "Quality of the card to consume"
  ],
  "cards.ui.riftCard": [
    "Карта: {name} · {quality}",
    "Card: {name} · {quality}"
  ],
  "cards.ui.itemType": [
    "Тип предмета",
    "Item type"
  ],
  "cards.ui.sort": [
    "Сортировка",
    "Sort order"
  ],
  "cards.ui.capacity": [
    "Заполненность инвентаря",
    "Inventory capacity"
  ],
  "rift.ui.mod.roots": [
    "Живые корни",
    "Living Roots"
  ],
  "rift.ui.modGroup.hp": [
    "Запас жизни врагов {value}%",
    "Enemy health +{value}%"
  ],
  "rift.ui.mod.vital": [
    "Стойкая плоть",
    "Resilient Flesh"
  ],
  "rift.ui.mod.ancient": [
    "Древняя кровь",
    "Ancient Blood"
  ],
  "rift.ui.mod.fang": [
    "Острые клыки",
    "Sharp Fangs"
  ],
  "rift.ui.modGroup.physical": [
    "Физический урон врагов {value}%",
    "Enemy physical damage +{value}%"
  ],
  "rift.ui.mod.steel": [
    "Удары стали",
    "Steel Strikes"
  ],
  "rift.ui.mod.crush": [
    "Сокрушение",
    "Crushing Force"
  ],
  "rift.ui.mod.runes": [
    "Злые руны",
    "Vile Runes"
  ],
  "rift.ui.modGroup.magic": [
    "Магический урон врагов {value}%",
    "Enemy magic damage +{value}%"
  ],
  "rift.ui.mod.storm": [
    "Надвигающаяся гроза",
    "Approaching Storm"
  ],
  "rift.ui.mod.void": [
    "Сила пустоты",
    "Void Power"
  ],
  "rift.ui.mod.shell": [
    "Хитиновый панцирь",
    "Chitin Shell"
  ],
  "rift.ui.modGroup.armor": [
    "Физическая защита врагов {value}%",
    "Enemy physical defense +{value}%"
  ],
  "rift.ui.mod.plate": [
    "Панцирь из стали",
    "Steel Plating"
  ],
  "rift.ui.mod.granite": [
    "Гранитный доспех",
    "Granite Armor"
  ],
  "rift.ui.mod.veil": [
    "Пелена чар",
    "Veil of Spells"
  ],
  "rift.ui.modGroup.resist": [
    "Защита врагов от любой магии {value}%",
    "Enemy magic resistance +{value}%"
  ],
  "rift.ui.mod.mirror": [
    "Зеркальная завеса",
    "Mirror Veil"
  ],
  "rift.ui.mod.seal": [
    "Печать безмолвия",
    "Seal of Silence"
  ],
  "rift.ui.mod.sight": [
    "Острый взгляд",
    "Keen Sight"
  ],
  "rift.ui.modGroup.accuracy": [
    "Снижает шанс уклонения героя {value}%",
    "Hero evasion reduced by {value}%"
  ],
  "rift.ui.mod.hunter": [
    "Глаз охотника",
    "Hunter's Eye"
  ],
  "rift.ui.mod.true": [
    "Верный удар",
    "True Strike"
  ],
  "rift.ui.mod.dust": [
    "Облако пыли",
    "Dust Cloud"
  ],
  "rift.ui.modGroup.evasion": [
    "Снижает точность обычных атак героя {value}%",
    "Hero basic attack accuracy reduced by {value}%"
  ],
  "rift.ui.mod.shade": [
    "Неуловимая тень",
    "Elusive Shadow"
  ],
  "rift.ui.mod.phantom": [
    "Призрачная поступь",
    "Phantom Step"
  ],
  "rift.ui.mod.rush": [
    "Быстрые враги",
    "Swift Enemies"
  ],
  "rift.ui.modGroup.haste": [
    "Скорость обычных атак врагов {value}%",
    "Enemy basic attack speed +{value}%"
  ],
  "rift.ui.mod.pursuit": [
    "Без передышки",
    "Relentless Pursuit"
  ],
  "rift.ui.mod.blitz": [
    "Стремительный натиск",
    "Blitz"
  ],
  "rift.ui.mod.whisper": [
    "Быстрый шёпот",
    "Quick Whisper"
  ],
  "rift.ui.modGroup.cast": [
    "Скорость подготовки тяжёлых атак {value}%",
    "Enemy heavy attack preparation speed +{value}%"
  ],
  "rift.ui.mod.omen": [
    "Зловещий знак",
    "Dark Omen"
  ],
  "rift.ui.mod.sudden": [
    "Внезапное заклинание",
    "Sudden Spell"
  ],
  "rift.ui.mod.blade": [
    "Разящий клинок",
    "Keen Blade"
  ],
  "rift.ui.modGroup.crit": [
    "Шанс усиленного на 45% попадания врага {value}%",
    "Enemies have a {value}% chance to hit for 45% more damage"
  ],
  "rift.ui.mod.edge": [
    "Острая грань",
    "Sharp Edge"
  ],
  "rift.ui.mod.ruthless": [
    "Беспощадный удар",
    "Merciless Strike"
  ],
  "rift.ui.mod.wither": [
    "Увядание",
    "Withering"
  ],
  "rift.ui.modGroup.heal": [
    "Снижение боевого лечения {value}%",
    "Combat healing reduced by {value}%"
  ],
  "rift.ui.mod.famine": [
    "Голод земли",
    "Famine"
  ],
  "rift.ui.mod.scar": [
    "Незаживающие раны",
    "Open Wounds"
  ],
  "rift.ui.mod.spore": [
    "Ядовитые споры",
    "Toxic Spores"
  ],
  "rift.ui.modGroup.poison": [
    "Магический урон от порчи каждые 8 с, доля атаки врага {value}%",
    "Blight deals magic damage every 8 s, equal to {value}% of enemy attack"
  ],
  "rift.ui.mod.blight": [
    "Порча",
    "Blight"
  ],
  "rift.ui.mod.rot": [
    "Глубокая гниль",
    "Deep Rot"
  ],
  "rift.ui.mod.pack": [
    "Опасная стая",
    "Dangerous Pack"
  ],
  "rift.ui.modGroup.elite": [
    "Дополнительные здоровье и урон элитных врагов {value}%",
    "Elite enemy health and damage +{value}%"
  ],
  "rift.ui.mod.champions": [
    "Матёрые враги",
    "Hardened Enemies"
  ],
  "rift.ui.mod.vanguard": [
    "Авангард разлома",
    "Rift Vanguard"
  ],
  "rift.ui.mod.throne": [
    "Воля трона",
    "Will of the Throne"
  ],
  "rift.ui.modGroup.boss": [
    "Дополнительная сила фаз босса {value}%",
    "Boss phase power +{value}%"
  ],
  "rift.ui.mod.rage": [
    "Ярость хранителя",
    "Guardian's Fury"
  ],
  "rift.ui.mod.crown": [
    "Треснувшая корона",
    "Cracked Crown"
  ],
  "rift.ui.mod.guarded": [
    "Подкрепление",
    "Reinforcements"
  ],
  "rift.ui.modGroup.adds": [
    "Дополнительные встречи с врагами {value}",
    "Extra enemy encounters: {value}"
  ],
  "rift.ui.mod.siege": [
    "Двойной дозор",
    "Double Watch"
  ],
  "rift.ui.mod.risk": [
    "Опасный обет",
    "Risky Oath"
  ],
  "rift.ui.modGroup.event": [
    "Усиление врага в испытании и на проклятом алтаре {value}%",
    "Trial and cursed altar enemy strength +{value}%"
  ],
  "rift.ui.mod.price": [
    "Цена сокровищ",
    "Price of Treasure"
  ],
  "rift.ui.mod.thirst": [
    "Иссохший источник",
    "Dry Spring"
  ],
  "rift.ui.modGroup.mana": [
    "Снижение восстановления маны в бою {value}%",
    "Combat mana regeneration reduced by {value}%"
  ],
  "rift.ui.mod.drought": [
    "Засуха маны",
    "Mana Drought"
  ],
  "rift.ui.mod.rime": [
    "Ледяная броня",
    "Ice Armor"
  ],
  "rift.ui.modGroup.frost": [
    "Снижение урона ледяных навыков {value}%",
    "Frost skill damage reduced by {value}%"
  ],
  "rift.ui.mod.glacier": [
    "Ледник",
    "Glacier"
  ],
  "rift.ui.mod.ash": [
    "Стена пепла",
    "Ash Wall"
  ],
  "rift.ui.modGroup.fire": [
    "Снижение урона огненных навыков {value}%",
    "Fire skill damage reduced by {value}%"
  ],
  "rift.ui.mod.ember": [
    "Печь разлома",
    "Rift Furnace"
  ],
  "rift.ui.mod.glass": [
    "Хрупкие склянки",
    "Fragile Vials"
  ],
  "rift.ui.modGroup.potion": [
    "Перезарядка зелий дольше на {value} с",
    "Potion cooldown increased by {value} s"
  ],
  "rift.ui.mod.slowBrew": [
    "Густой настой",
    "Thick Brew"
  ],
  "rift.ui.phase.venom": [
    "Заражение",
    "Infection"
  ],
  "rift.ui.phase.curse": [
    "Проклятие",
    "Curse"
  ],
  "rift.ui.phase.barrier": [
    "Барьер",
    "Barrier"
  ],
  "rift.ui.phase.fury": [
    "Ярость",
    "Fury"
  ],
  "rift.ui.room.normal": [
    "Схватка",
    "Skirmish"
  ],
  "rift.ui.room.elite": [
    "Элитный дозор",
    "Elite patrol"
  ],
  "rift.ui.room.cache": [
    "Сокровищница",
    "Treasure vault"
  ],
  "rift.ui.room.altar": [
    "Проклятый алтарь",
    "Cursed altar"
  ],
  "rift.ui.room.trial": [
    "Испытание",
    "Trial"
  ],
  "rift.ui.room.boss": [
    "Хранитель разлома",
    "Rift Guardian"
  ],
  "rift.ui.tierName": [
    "Ступень {tier}",
    "Tier {tier}"
  ],
  "rift.ui.actLabel": [
    "Акт разлома",
    "Rift act"
  ],
  "rift.ui.guardianLabel": [
    "Хранитель",
    "Guardian"
  ],
  "rift.ui.firstEnemy": [
    "Первый враг",
    "First enemy"
  ],
  "rift.ui.stoneMechanic": [
    "Механика",
    "Mechanic"
  ],
  "rift.ui.mechanic.exposure.title": [
    "Натиск",
    "Onslaught"
  ],
  "rift.ui.mechanic.exposure.description": [
    "Хранитель раньше готовит тяжёлые удары.",
    "The guardian winds up heavy attacks sooner."
  ],
  "rift.ui.mechanic.ward.title": [
    "Барьер",
    "Barrier"
  ],
  "rift.ui.mechanic.ward.description": [
    "Хранитель выставляет щит при смене фаз.",
    "The guardian raises a shield during phase changes."
  ],
  "rift.ui.mechanic.frenzy.title": [
    "Ярость",
    "Frenzy"
  ],
  "rift.ui.mechanic.frenzy.description": [
    "Хранитель становится опаснее по мере потери здоровья.",
    "The guardian grows more dangerous as its health drops."
  ],
  "rift.ui.mechanic.exposure.risk": [
    "Жди тяжёлый удар раньше обычного.",
    "Expect a heavy attack sooner than usual."
  ],
  "rift.ui.mechanic.ward.risk": [
    "Хранитель начинает бой со щитом.",
    "The guardian starts the fight with a shield."
  ],
  "rift.ui.mechanic.frenzy.risk": [
    "На низком здоровье Хранитель усиливает атаки.",
    "The guardian’s attacks grow stronger at low health."
  ],
  "rift.ui.chooseTier": [
    "Ступень забега",
    "Run tier"
  ],
  "rift.ui.practiceLevel": ["Тренировка · ориентир силы: ур. {level}", "Practice run · power guide: Lv. {level}"],
  "rift.ui.practiceWarning": ["Войти можно. Без ставки, оружейных кубов и редких случайных наград.", "Entry stays open. No wager, weapon cubes, or rare random rewards."],
  "rift.ui.sortRecent": ["Сначала новые", "Newest first"],
  "rift.ui.previewCubes": ["Оружейные кубы за победу: ×{count} без риска", "Weapon cubes on victory: ×{count} without a wager"],
  "rift.ui.trainingStone": ["Тренировочный камень: нельзя продать или перековать.", "Training stone: cannot be sold or reforged."],
  "rift.ui.recommendedLevel": [
    "Ориентир силы: ур. {level} · базовый бонус добычи +{bonus}%",
    "Power guide: Lv. {level} · base loot bonus +{bonus}%"
  ],
  "rift.ui.levelWarning": [
    "Твой уровень {level}. Войти можно, но бой будет сложным.",
    "You are level {level}. You can enter, but expect a tough fight."
  ],
  "rift.ui.effectiveRarity": [
    "На этой ступени камень действует как: {rarity}",
    "On this tier, the stone counts as: {rarity}"
  ],
  "rift.ui.enterTier": [
    "Открыть · {tier}",
    "Open · {tier}"
  ],
  "rift.ui.queueTier": [
    "В очередь · {tier}",
    "Queue · {tier}"
  ],
  "rift.ui.queuedTier": [
    "В очереди: ступень {tier}",
    "Queued: tier {tier}"
  ],
  "rift.ui.queueLabel": [
    "Очередь",
    "Queue"
  ],
  "rift.ui.removeQueued": [
    "Убрать",
    "Remove"
  ],
  "rift.ui.startQueue": [
    "Запустить очередь",
    "Start queue"
  ],
  "rift.ui.resumeQueue": [
    "Продолжить очередь",
    "Resume queue"
  ],
  "rift.ui.pauseQueue": [
    "Пауза очереди",
    "Pause queue"
  ],
  "rift.ui.queuePaused": [
    "На паузе",
    "Paused"
  ],
  "rift.ui.queuePauseAfter": [
    "Пауза после разлома",
    "Pause queue after this rift"
  ],
  "rift.ui.queuePauseCancel": [
    "Отменить паузу очереди",
    "Cancel queue pause"
  ],
  "rift.ui.tiersCleared": [
    "Ступеней пройдено",
    "Tiers cleared"
  ],
  "rift.ui.anyLevel": [
    "Любой уровень · восемь ступеней",
    "Any level · eight tiers"
  ],
  "rift.ui.starterHint": [
    "Возьми первый камень бесплатно.",
    "Claim your first stone for free."
  ],
  "rift.ui.claimStarter": [
    "Взять первый камень",
    "Claim first stone"
  ],
  "rift.ui.setupHelp": [
    "Камень задаёт акт, врагов и механику. Ступень выбираешь отдельно: I–VIII доступны на любом уровне. Камень расходуется при входе.",
    "The stone sets the act, enemies and mechanic. Pick any run tier from I to VIII at any level. Opening a rift consumes the stone."
  ],
  "rift.ui.safeHelp": [
    "После победы основная добыча уже у тебя. Оружейные кубы можно забрать сразу или удвоить за победу в усиленном бою.",
    "The main loot is yours after victory. Bank your weapon cubes or double them by winning the empowered fight."
  ],
  "rift.ui.queueHelp": [
    "Автобой забирает безопасную награду. Очередь хранит до трёх камней со своими ступенями. После поражения её можно продолжить. Офлайн до 2 ч.",
    "Auto battle takes the safe reward. The queue remembers up to three stones and their tiers. Resume it after a defeat. Offline play lasts up to 2 hours."
  ],
  "rift.ui.firstWin": [
    "Первая победа на каждой ступени даёт древние кубы и, если есть следующая ступень, новый камень.",
    "The first win on each tier gives ancient cubes and, if there is another tier, a new stone."
  ],
  "rift.ui.forgeTierLimit": [
    "На ступени {tier} камень действует как {rarity}. Ниже — свойства для этой ступени.",
    "On tier {tier}, this stone counts as {rarity}. The effects below are for that tier."
  ],
  "rift.ui.forgeNote": [
    "Редкость можно повышать до мифической. Ступень забега выбирается отдельно.",
    "Upgrade rarity up to Mythic. Choose the run tier separately."
  ],
  "rift.ui.decisionTitle": [
    "Хранитель повержен",
    "Guardian defeated"
  ],
  "rift.ui.decisionIntro": [
    "Основная добыча уже получена. На кону только оружейные кубы.",
    "Your main loot is secured. Only weapon cubes are at stake."
  ],
  "rift.ui.safeLabel": [
    "Без риска",
    "Safe reward"
  ],
  "rift.ui.safePayout": [
    "Оружейные кубы: ×{count} сразу.",
    "Weapon cubes: ×{count} now."
  ],
  "rift.ui.bankReward": [
    "Забрать кубы",
    "Bank the cubes"
  ],
  "rift.ui.riskLabel": [
    "Усиленный бой",
    "Empowered fight"
  ],
  "rift.ui.riskPayout": [
    "Оружейные кубы: ×{count} за победу за {duration} с. Не успеешь или проиграешь — без кубов.",
    "Weapon cubes: ×{count} if you win within {duration}s. Lose or run out of time and get none."
  ],
  "rift.ui.riskReward": [
    "Рискнуть кубами",
    "Wager the cubes"
  ],
  "rift.ui.surgeTime": [
    "До конца ставки: {seconds} с",
    "Wager time left: {seconds}s"
  ],
  "rift.ui.surging": [
    "Ставка",
    "Wager"
  ],
  "rift.ui.result.banked": [
    "Кубы забраны без риска.",
    "Cubes banked safely."
  ],
  "rift.ui.result.won": [
    "Ставка выиграна: оружейные кубы удвоены.",
    "Wager won: weapon cubes doubled."
  ],
  "rift.ui.result.lost": [
    "Ставка проиграна. Основная добыча сохранена, оружейные кубы не получены.",
    "Wager lost. You keep the main loot, but earn no weapon cubes."
  ],
  "rift.ui.selectTierError": [
    "Выберите ступень разлома",
    "Choose a rift tier"
  ],
  "rift.ui.saveError": [
    "Не удалось сохранить разлом. Открой игру заново.",
    "Could not save your rift. Reopen the game."
  ],
  "rift.ui.stock": [
    "Камни разломов",
    "Rift stones"
  ],
  "rift.ui.storage": [
    "Камни разломов на складе",
    "Stored rift stones"
  ],
  "rift.ui.empty": [
    "Здесь пока пусто.",
    "Nothing here yet."
  ],
  "rift.ui.sources": [
    "Камни выпадают в охоте, подземельях, событиях и разломах.",
    "Find stones while hunting, in dungeons, during events and in rifts."
  ],
  "rift.ui.sell": [
    "Продать за {gold}",
    "Sell for {gold}"
  ],
  "rift.ui.tierDetail": [
    " · уровень {level} · добыча +{bonus}%",
    " · level {level} · loot +{bonus}%"
  ],
  "rift.ui.lootBonus": [
    " · добыча +{bonus}%",
    " · loot +{bonus}%"
  ],
  "rift.ui.price": [
    "{gold} золота · {material} ×{count}",
    "{gold} gold · {material} ×{count}"
  ],
  "rift.ui.confirm": [
    "Подтвердить перековку",
    "Confirm reforge"
  ],
  "rift.ui.enter": [
    "Открыть разлом",
    "Open rift"
  ],
  "rift.ui.toRifts": [
    "К разломам",
    "To rifts"
  ],
  "rift.ui.queue": [
    "В очередь",
    "Add to queue"
  ],
  "rift.ui.unqueue": [
    "Убрать из очереди",
    "Remove from queue"
  ],
  "rift.ui.autoOn": [
    "Автобой: вкл.",
    "Auto battle: on"
  ],
  "rift.ui.autoOff": [
    "Автобой: выкл.",
    "Auto battle: off"
  ],
  "rift.ui.offlineOn": [
    "Офлайн: вкл.",
    "Offline: on"
  ],
  "rift.ui.offlineOff": [
    "Офлайн: выкл.",
    "Offline: off"
  ],
  "rift.ui.progress": [
    "Прогресс разломов",
    "Rift progress"
  ],
  "rift.ui.record": [
    "{wins} побед · {losses} незавершённых · рекордная ступень {tier}",
    "{wins} wins · {losses} unfinished · best tier {tier}"
  ],
  "rift.ui.roomsDone": [
    "Пройдено этапов",
    "Stages cleared"
  ],
  "rift.ui.shield": [
    " · щит {hp}",
    " · shield {hp}"
  ],
  "rift.ui.reroll": [
    "Сменить свойства",
    "Reroll modifiers"
  ],
  "rift.ui.rarity": [
    "Повысить редкость",
    "Increase rarity"
  ],
  "rift.ui.up": [
    "Усложнить",
    "Raise tier"
  ],
  "rift.ui.down": [
    "Облегчить",
    "Lower tier"
  ],
  "rift.ui.cache": [
    "Добавляет часть добычи к награде за закрытие разлома.",
    "Adds loot to the reward for closing the rift."
  ],
  "rift.ui.altar": [
    "Хранитель алтаря повышает итоговую награду. Можно пройти мимо.",
    "The altar guardian raises the final reward. You can skip it."
  ],
  "rift.ui.trial": [
    "Дополнительный бой увеличит награду и шанс нового камня.",
    "An extra fight boosts the reward and the chance to find a new stone."
  ],
  "rift.ui.accept": [
    "Принять бой",
    "Accept fight"
  ],
  "rift.ui.guardian": [
    "Войти к хранителю",
    "Face the guardian"
  ],
  "rift.ui.exit": [
    "Покинуть разлом",
    "Leave the rift"
  ],
  "rift.ui.wins": [
    " · {wins} побед в бою · ",
    " · {wins} fights won · "
  ],
  "rift.ui.nextStone": [
    "Камень следующей ступени",
    "Next-tier stone"
  ],
  "rift.ui.newStone": [
    "Новый камень разлома",
    "New rift stone"
  ],
  "rift.ui.requiresPrevious": [
    "Нужен уровень {level} и предыдущая ступень освоения",
    "Requires level {level} and completion of the previous tier"
  ],
  "rift.ui.requiresLevel": [
    "Разломы открываются на {level} уровне",
    "Rifts unlock at level {level}"
  ],
  "rift.ui.mustCarry": [
    "Камень должен лежать в сумке",
    "The stone must be in your bag"
  ],
  "rift.ui.finishRun": [
    "Сначала завершите текущую вылазку",
    "Finish the current run first"
  ],
  "rift.ui.claimLoot": [
    "Сначала заберите добычу из резерва",
    "Claim reserved loot first"
  ],
  "rift.ui.healCamp": [
    "Восстановите здоровье в лагере",
    "Recover health at camp"
  ],
  "bossCard.guard.name": [
    "Карта лесного стража",
    "Forest Guardian card"
  ],
  "bossCard.warden.name": [
    "Карта хранителя склепа",
    "Crypt Keeper card"
  ],
  "bossCard.dragon.name": [
    "Карта дракона пепла",
    "Ash Dragon card"
  ],
  "bossCard.rootking.name": [
    "Карта сердца корней",
    "Heart of Roots card"
  ],
  "bossCard.cryptlord.name": [
    "Карта владыки склепа",
    "Crypt Lord card"
  ],
  "bossCard.ashlord.name": [
    "Карта владыки пепла",
    "Lord of Ash card"
  ],
  "bossCard.nightlord.name": [
    "Карта безымянного короля",
    "Nameless King card"
  ],
  "bossCard.voidlord.name": [
    "Карта вестника пустоты",
    "Void Herald card"
  ],
  "bossCard.mistking.name": [
    "Карта: Князь тумана",
    "Prince of Mist card"
  ],
  "bossCard.mistDungeonBoss.name": [
    "Карта: Хранитель: Затонувшая крепость",
    "Keeper: Sunken Fortress card"
  ],
  "bossCard.ironking.name": [
    "Карта: Титан пустоши",
    "Wasteland Titan card"
  ],
  "bossCard.ironDungeonBoss.name": [
    "Карта: Хранитель: Рунная шахта",
    "Keeper: Rune Mine card"
  ],
  "bossCard.frostking.name": [
    "Карта: Владыка зимы",
    "Lord of Winter card"
  ],
  "bossCard.frostDungeonBoss.name": [
    "Карта: Хранитель: Ледяная обитель",
    "Keeper: Ice Sanctum card"
  ],
  "bossCard.starking.name": [
    "Карта: Архонт звёзд",
    "Star Archon card"
  ],
  "bossCard.starDungeonBoss.name": [
    "Карта: Хранитель: Чертог Архонта",
    "Keeper: Archon's Hall card"
  ],
  "bossCard.sunking.name": [
    "Карта: Владыка рассвета",
    "Lord of Dawn card"
  ],
  "bossCard.sunlandDungeonBoss.name": [
    "Карта: Хранитель: Золотой храм",
    "Keeper: Golden Temple card"
  ],
  "bossCard.glassking.name": [
    "Карта: Стеклянный император",
    "Glass Emperor card"
  ],
  "bossCard.glassDungeonBoss.name": [
    "Карта: Хранитель: Хрустальный лабиринт",
    "Keeper: Crystal Labyrinth card"
  ],
  "bossCard.moonking.name": [
    "Карта: Король полнолуния",
    "Full Moon King card"
  ],
  "bossCard.moonlandDungeonBoss.name": [
    "Карта: Хранитель: Затонувшая луна",
    "Keeper: Sunken Moon card"
  ],
  "bossCard.celestialking.name": [
    "Карта: Владыка небес",
    "Lord of the Skies card"
  ],
  "bossCard.celestialDungeonBoss.name": [
    "Карта: Хранитель: Врата небес",
    "Keeper: Heaven's Gate card"
  ],
  "bossCard.abyssking.name": [
    "Карта: Архонт бездны",
    "Abyss Archon card"
  ],
  "bossCard.abysslandDungeonBoss.name": [
    "Карта: Хранитель: Чертог глубин",
    "Keeper: Hall of Depths card"
  ],
  "bossCard.voidking.name": [
    "Карта: Повелитель пустоты",
    "Void Overlord card"
  ],
  "bossCard.voidlandDungeonBoss.name": [
    "Карта: Хранитель: Печать пустоты",
    "Keeper: Void Seal card"
  ],
  "bossCard.eternalking.name": [
    "Карта: Владыка вечности",
    "Lord of Eternity card"
  ],
  "bossCard.eternalDungeonBoss.name": [
    "Карта: Хранитель: Престол вечности",
    "Keeper: Eternal Throne card"
  ],
  "bossCard.hiddenVoidBoss.name": [
    "Карта: Владыка: Скрытая печать пустоты",
    "Lord: Hidden Void Seal card"
  ],
  "bossCard.eternalTrialBoss.name": [
    "Карта: Владыка: Испытание вечности",
    "Lord: Trial of Eternity card"
  ],
  "loot.ui.skill": [
    "Карта навыка: {name}",
    "Skill card: {name}"
  ],
  "loot.ui.pet": [
    "{name} · приручён",
    "{name} · tamed"
  ],
  "loot.ui.companion": [
    " · Спутник",
    " · Companion"
  ],
  "loot.ui.key": [
    "Ключ скрытого подземелья",
    "Hidden dungeon key"
  ],
  "loot.ui.spark": [
    "Искра пробуждения",
    "Awakening Spark"
  ],
  "loot.ui.stone": [
    "Камень разлома: {name} · {rarity} · {mechanic}",
    "Rift stone: {name} · {rarity} · {mechanic}"
  ],
  "loot.ui.duplicate": [
    "Дубликат продан",
    "Duplicate sold"
  ],
  "loot.ui.filtered": [
    "Продано фильтром",
    "Sold by loot filter"
  ],
  "loot.ui.dismantled": [
    "Дубликат разобран в пыль",
    "Duplicate dismantled into dust"
  ],
  "loot.ui.full": [
    "Продано: сумка заполнена",
    "Sold: bag full"
  ],
  "loot.ui.returned": [
    "Карта возвращена",
    "Card returned"
  ],
  "loot.ui.reserved": [
    "Сохранено в резерве",
    "Held in reserve"
  ],
  "loot.ui.autoLoot": [
    "Добыча автоохоты",
    "Auto-hunt loot"
  ],
  "loot.ui.autoSummary": [
    "Итоги автоохоты",
    "Auto-hunt summary"
  ],
  "loot.ui.collapse": [
    "Свернуть добычу",
    "Collapse loot"
  ],
  "loot.ui.expand": [
    "Вся добыча сеанса",
    "All session loot"
  ],
  "loot.ui.winLoot": [
    "Награды за победу",
    "Victory rewards"
  ],
  "loot.ui.cleared": [
    " · Подземелье пройдено",
    " · Dungeon cleared"
  ],
  "loot.ui.retreat": [
    "Отступление",
    "Retreat"
  ],
  "loot.ui.win": [
    "Победа",
    "Victory"
  ],
  "offline.ui.riftSaved": [
    "Прохождение разлома сохранено",
    "Rift progress saved"
  ],
  "offline.ui.ended": [
    "Охота завершилась",
    "Hunt finished"
  ],
  "offline.ui.limit": [
    "Лимит времени",
    "Time limit reached"
  ],
  "offline.ui.target": [
    "Цель недоступна",
    "Target unavailable"
  ],
  "offline.ui.failed": [
    "Не запущено: {reason}",
    "Could not start: {reason}"
  ],
  "offline.ui.saveFailed": [
    "Не удалось сохранить офлайн-охоту. Не закрывай игру.",
    "Could not save the offline hunt. Keep the game open."
  ],
  "offline.ui.unconfirmed": [
    "Не удалось подтвердить сохранение. Не закрывай игру.",
    "Could not verify the save. Keep the game open."
  ],
  "offline.ui.saved": [
    "Офлайн-охота сохранена. Можно закрыть игру.",
    "Offline hunt saved. You can close the game."
  ],
  "offline.ui.automatic": [
    "Автоматические навыки и зелья",
    "Automatic skills and potions"
  ],
  "offline.ui.farm": [
    "Офлайн-охота и ферма",
    "Offline hunting and farm"
  ],
  "offline.ui.noPotions": [
    "Стоп без зелий",
    "Stop when out of potions"
  ],
  "offline.ui.full": [
    "Стоп при полной сумке",
    "Stop when the bag is full"
  ],
  "offline.ui.sell": [
    "Продавать слабую добычу",
    "Sell weaker loot"
  ],
  "offline.ui.time": [
    "{hours}ч {minutes}м {seconds}с",
    "{hours}h {minutes}m {seconds}s"
  ],
  "offline.ui.huntDuration": [
    " · Охота {time}",
    " · Hunt {time}"
  ],
  "offline.ui.summary": [
    "Результаты рынка, фермы и заданий",
    "Market, farm and quest results"
  ],
  "offline.ui.historyCount": [
    " · повторная охота {auto} (из них офлайн {offline})",
    " · repeat hunts {auto} ({offline} offline)"
  ],
  "offline.ui.rare": [
    "Ценные",
    "Valuable"
  ],
  "offline.ui.noPopup": [
    "Без панели",
    "No panel"
  ],
  "offline.ui.hideHistory": [
    "Свернуть историю",
    "Hide history"
  ],
  "offline.ui.history": [
    "История находок · {count}/50",
    "Loot history · {count}/50"
  ],
  "offline.ui.collapse": [
    "Свернуть · {count} поз.",
    "Collapse · {count} items"
  ],
  "offline.ui.rewards": [
    "Все награды · {count} поз.",
    "All rewards · {count} items"
  ],
  "offline.ui.mode.manual": [
    "Ручной бой",
    "Manual combat"
  ],
  "offline.ui.mode.auto": [
    "Автоохота",
    "Auto hunt"
  ],
  "offline.ui.mode.offline": [
    "Офлайн",
    "Offline"
  ],
  "offline.ui.levels": [
    "Уровни",
    "Levels"
  ],
  "offline.ui.crystals": [
    "Кристаллы",
    "Crystals"
  ],
  "offline.ui.souls": [
    "Энергия душ",
    "Soul energy"
  ],
  "offline.ui.potions": [
    "Зелья",
    "Potions"
  ],
  "offline.ui.cards": [
    "Карты",
    "Cards"
  ],
  "offline.ui.gear": [
    "Предметы",
    "Items"
  ],
  "offline.ui.sold": [
    "Продано лотов",
    "Listings sold"
  ],
  "offline.ui.revenue": [
    "Выручка",
    "Revenue"
  ],
  "offline.ui.farmLv": [
    "Ферма · уровни",
    "Farm · levels"
  ],
  "offline.ui.farmExp": [
    "Ферма · EXP",
    "Farm · EXP"
  ],
  "offline.ui.farmRest": [
    "Ферма · отдых, мин",
    "Farm · rest, min"
  ],
  "offline.ui.wins": [
    "Победы",
    "Wins"
  ],
  "offline.ui.gold": [
    "Золото",
    "Gold"
  ],
  "meter.ui.current": [
    "Сейчас",
    "Current"
  ],
  "meter.ui.last": [
    "Последний",
    "Last"
  ],
  "meter.ui.series": [
    "Серия",
    "Series"
  ],
  "meter.ui.seriesWins": [
    "Автоохота · побед {wins} из {total}",
    "Auto hunt · {wins} of {total} won"
  ],
  "meter.ui.inCombat": [
    "В бою",
    "In combat"
  ],
  "meter.ui.hero": [
    "Герой",
    "Hero"
  ],
  "meter.ui.pet1": [
    "Питомец I",
    "Pet I"
  ],
  "meter.ui.pet2": [
    "Питомец II",
    "Pet II"
  ],
  "meter.ui.reset": [
    "Сбросить серию",
    "Reset series"
  ],
  "meter.ui.specialSlot": [
    "Особый навык · {slot}",
    "Special skill · {slot}"
  ],
  "meter.ui.basic": [
    "Обычные атаки",
    "Basic attacks"
  ],
  "meter.ui.sinceResume": [
    " Учёт с момента возврата.",
    " Measured since returning."
  ],
  "meter.ui.dps": [
    "Средний DPS",
    "Average DPS"
  ],
  "meter.ui.time": [
    "Время",
    "Time"
  ],
  "meter.ui.damage": [
    "Урон",
    "Damage"
  ],
  "meter.ui.peak": [
    "Пик за 3 с",
    "3 s peak"
  ],
  "meter.ui.maxCrit": [
    "Макс. крит",
    "Max crit"
  ],
  "meter.ui.crits": [
    "Криты",
    "Critical hits"
  ],
  "meter.ui.hits": [
    "Попадания",
    "Hits"
  ],
  "meter.ui.miss": [
    "Промахи",
    "Misses"
  ],
  "meter.ui.received": [
    "Входящий",
    "Damage taken"
  ],
  "meter.ui.heal": [
    "Лечение",
    "Healing"
  ],
  "meter.ui.shields": [
    "Щиты",
    "Shields"
  ],
  "meter.ui.dot": [
    "Периодич.",
    "Damage over time"
  ],
  "meter.ui.source.petcast": [
    "Питомец I · навык",
    "Pet I · skill"
  ],
  "meter.ui.source.support": [
    "Питомец II · поддержка",
    "Pet II · support"
  ],
  "meter.ui.source.special": [
    "Особые навыки питомцев",
    "Special pet skills"
  ],
  "meter.ui.source.signature": [
    "Карта босса",
    "Boss card"
  ],
  "meter.ui.source.bleed": [
    "Кровотечение",
    "Bleeding"
  ],
  "meter.ui.escaped": [
    "Противник скрылся",
    "Enemy escaped"
  ],
  "trade.ui.description.potions": [
    "Восстанавливает {hp}% максимального HP. Откат 5 с; разломы могут менять лечение и откат.",
    "Restores {hp}% of max HP. Cooldown: 5 s. Rifts can change healing and cooldown."
  ],
  "trade.ui.description.cubes": [
    "Заточка оружия до +20. Расходуется вместе с золотом при попытке; шанс и риск поломки показаны в кузнице.",
    "Enchants weapons up to +20. Each attempt spends a cube and gold. The forge shows the chance and risk of breakage."
  ],
  "trade.ui.description.armorCubes": [
    "Заточка брони, шлема и обуви до +20 за куб и золото.",
    "Enchants armor, helmets and footwear up to +20 using a cube and gold."
  ],
  "trade.ui.description.skillCubes": [
    "Объединение двух свободных карт одного навыка и ранга. При неудаче обе карты и куб расходуются.",
    "Combines two unequipped cards for the same skill and rank. Failure consumes both cards and the cube."
  ],
  "trade.ui.description.ancient": [
    "Альтернатива обычному кубу при заточке. Повышает шанс успеха: например, 50% → 65%, максимум 100%.",
    "Replaces an ordinary enchantment cube and improves the success chance, for example from 50% to 65%, capped at 100%."
  ],
  "trade.ui.description.powder": [
    "Защищает экипировку от поломки при неудачной заточке; расходуется при попытке.",
    "Protects equipment from breaking on a failed enchantment. Consumed on use."
  ],
  "trade.ui.description.restore": [
    "Восстанавливает повреждённый предмет. Пока он сломан, его бонусы не действуют.",
    "Repairs damaged equipment. Its bonuses are inactive while it is broken."
  ],
  "trade.ui.description.mirror": [
    "При неудачном броске приручения после победы возвращает пустую карту. Не защищает при поражении.",
    "Returns the empty card if taming fails after a victory. Offers no protection after defeat."
  ],
  "trade.ui.description.petPowder": [
    "Защищает питомца-донора от потери при неудачном зачаровании питомца.",
    "Prevents loss of the donor pet when a pet enchantment fails."
  ],
  "trade.ui.description.boost": [
    "+50% EXP на 180 секунд активной игры.",
    "+50% EXP for 180 seconds of active play."
  ],
  "trade.ui.description.stabilizer": [
    "Не расходует выносливость при победах в течение {seconds} секунд активной игры.",
    "Victories cost no stamina for {seconds} seconds of active play."
  ],
  "trade.ui.description.village": [
    "Доступ в Скрытую деревню на {seconds} секунд активной игры. Вне боя выносливость восстанавливается в 4 раза быстрее.",
    "Grants access to the Hidden Village for {seconds} seconds of active play. Stamina regenerates 4 times faster outside combat."
  ],
  "trade.ui.description.lootBoost": [
    "35% шанс дополнительного куба атаки в течение {seconds} секунд активной игры.",
    "35% chance of an additional attack cube for {seconds} seconds of active play."
  ],
  "trade.ui.premium.stabilizer": [
    "Стабилизатор выносливости",
    "Stamina Stabilizer"
  ],
  "trade.ui.premium.village": [
    "Пропуск в Скрытую деревню",
    "Hidden Village Pass"
  ],
  "trade.ui.premium.lootBoost": [
    "Усилитель добычи",
    "Loot Booster"
  ],
  "trade.ui.card": [
    "Карта: {name}",
    "Card: {name}"
  ],
  "trade.ui.level": [
    "Требуется уровень {level}",
    "Requires level {level}"
  ],
  "trade.ui.active": [
    "Уже действует: {seconds} с",
    "Already active: {seconds} s"
  ],
  "trade.ui.xp": [
    "Усилитель опыта",
    "EXP Booster"
  ],
  "trade.ui.description.tame": [
    "Одна попытка приручения {name}. Карта расходуется при начале боя. После победы шанс приручения для твоего героя — {chance}.",
    "One attempt to tame {name}. The card is consumed at the start of battle. Your chance to tame it after a victory is {chance}."
  ],
  "trade.ui.description.gear": [
    "R{rank} · уровень {level} · {slot}. Базовые характеристики: {stats}. Покупается обычный экземпляр без заточки, дополнительных свойств и камней. Игра пытается надеть его после покупки.",
    "R{rank} · level {level} · {slot}. Base stats: {stats}. A common item with no enchantment, extra affixes or stones. The game attempts to equip it on purchase."
  ],
  "trade.ui.description.stone": [
    "{quality} качество. {low} на R1; {high} на R7. Вставляется в экипировку в кузнице. Можно обменивать на другие типы и синтезировать более высокое качество.",
    "Quality: {quality}. R1: {low}. R7: {high}. Socket stones into equipment at the forge, exchange them for other types or combine them into higher-quality stones."
  ],
  "trade.ui.gold": [
    "золота",
    "gold"
  ],
  "trade.ui.crystals": [
    "кристаллов",
    "crystals"
  ],
  "trade.ui.market": [
    "Живой аукцион",
    "Live auction"
  ],
  "trade.ui.merchant": [
    "Торговец",
    "Merchant"
  ],
  "trade.ui.buy": [
    "Купить за {price} {icon}",
    "Buy for {price} {icon}"
  ],
  "trade.ui.petHunt": [
    "Охота или аукцион",
    "Hunting or auction"
  ],
  "trade.ui.petUnavailable": [
    "Источник недоступен",
    "Source unavailable"
  ],
  "trade.ui.petGate": [
    "Ур. {level} · открыта область «{zone}»",
    "Lv. {level} · unlock “{zone}”"
  ],
  "trade.ui.petBoss": [
    " · победить {name}",
    " · defeat {name}"
  ],
  "trade.ui.xpShort": [
    "+50% EXP · 180 секунд активной игры",
    "+50% EXP · 180 seconds of active play"
  ],
  "trade.ui.remaining": [
    " · осталось {seconds}с",
    " · {seconds} s left"
  ],
  "trade.ui.inStock": [
    "В наличии: {count}",
    "On hand: {count}"
  ],
  "trade.ui.oneTame": [
    "Одна попытка приручения",
    "One taming attempt"
  ],
  "trade.ui.short.stabilizer": [
    "Не расходует выносливость",
    "No stamina spent"
  ],
  "trade.ui.short.village": [
    "Доступ к особой деревне",
    "Access to the Hidden Village"
  ],
  "trade.ui.short.lootBoost": [
    "35% шанс дополнительного куба атаки",
    "35% chance of an extra attack cube"
  ],
  "city.0.npc": [
    "Элира, наставница",
    "Elira, mentor"
  ],
  "city.1.npc": [
    "Бран, хранитель печатей",
    "Bran, seal keeper"
  ],
  "city.2.npc": [
    "Сайра, исследовательница",
    "Saira, explorer"
  ],
  "city.3.npc": [
    "Лира, следопыт",
    "Lyra, tracker"
  ],
  "city.4.npc": [
    "Дорн, кузнец",
    "Dorn, smith"
  ],
  "city.5.npc": [
    "Ингрид, хранительница",
    "Ingrid, guardian"
  ],
  "city.6.npc": [
    "Эйдан, звездочёт",
    "Aidan, stargazer"
  ],
  "city.7.npc": [
    "Астра, разведчица",
    "Astra, scout"
  ],
  "city.8.npc": [
    "Салир, проводник",
    "Salir, guide"
  ],
  "city.9.npc": [
    "Луна, лекарь",
    "Luna, healer"
  ],
  "city.10.npc": [
    "Аурел, хранитель",
    "Aurel, keeper"
  ],
  "city.11.npc": [
    "Варн, охотник",
    "Varn, hunter"
  ],
  "city.12.npc": [
    "Нокс, хронист",
    "Nox, chronicler"
  ],
  "city.13.npc": [
    "Ирион, страж",
    "Irion, sentry"
  ],
  "city.rank.0": [
    "Незнакомец",
    "Stranger"
  ],
  "city.rank.1": [
    "Знакомый",
    "Acquaintance"
  ],
  "city.rank.2": [
    "Союзник",
    "Ally"
  ],
  "city.rank.3": [
    "Защитник",
    "Defender"
  ],
  "city.rank.4": [
    "Почётный житель",
    "Honored Citizen"
  ],
  "city.rank.5": [
    "Легенда города",
    "City Legend"
  ],
  "city.bonus.xp": [
    "Опыт героя",
    "Hero EXP"
  ],
  "city.bonus.gold": [
    "Золото с врагов",
    "Gold from enemies"
  ],
  "city.bonus.jp": [
    "JP с врагов",
    "JP from enemies"
  ],
  "city.bonus.boss": [
    "Сила прямых ударов героя по боссам",
    "Hero direct hit power against bosses"
  ],
  "city.bonus.hp": [
    "Максимум здоровья",
    "Maximum health"
  ],
  "city.bonus.def": [
    "Физическая защита",
    "Physical defense"
  ],
  "city.bonus.resist": [
    "Магическая защита",
    "Magic defense"
  ],
  "city.bonus.magic": [
    "Сила прямых магических ударов героя",
    "Hero direct magic hit power"
  ],
  "city.bonus.petXp": [
    "Опыт питомца",
    "Pet EXP"
  ],
  "city.bonus.pet": [
    "Сила атак питомцев",
    "Pet attack power"
  ],
  "city.bonus.dungeon": [
    "Сила прямых ударов героя в подземельях",
    "Hero direct hit power in dungeons"
  ],
  "city.bonus.mp": [
    "Максимум маны",
    "Maximum mana"
  ],
  "city.bonus.physical": [
    "Сила прямых физических ударов героя",
    "Hero direct physical hit power"
  ],
  "city.parcel.supplies": [
    "Набор припасов",
    "Supply Pack"
  ],
  "city.parcel.forge": [
    "Набор кузнеца",
    "Smith's Kit"
  ],
  "city.parcel.stones": [
    "Ларец самоцветов",
    "Gem Casket"
  ],
  "city.parcel.pets": [
    "Сундук призывателя",
    "Summoner's Chest"
  ],
  "city.parcel.gear": [
    "Сундук экипировки",
    "Equipment Chest"
  ],
  "city.parcel.study": [
    "Древний фолиант",
    "Ancient Tome"
  ],
  "city.parcel.boost": [
    "Свиток обучения",
    "Training Scroll"
  ],
  "city.parcel.treasure": [
    "Региональная сокровищница",
    "Regional Treasury"
  ],
  "city.parcel.wing": [
    "Ларец крыльев",
    "Wing Casket"
  ],
  "city.parcel.choice": [
    "Награда на выбор",
    "Choose a reward"
  ],
  "city.vault.0": [
    "Запас первой экспедиции",
    "First Expedition Supplies"
  ],
  "city.vault.1": [
    "Казна Вороньей крепости",
    "Raven Fortress Treasury"
  ],
  "city.vault.2": [
    "Казна пепельных кузниц",
    "Ash Forges Treasury"
  ],
  "city.vault.3": [
    "Дар Туманной гавани",
    "Gift of the Mist Harbor"
  ],
  "city.vault.4": [
    "Казна Железного бастиона",
    "Iron Bastion Treasury"
  ],
  "city.vault.5": [
    "Северный запас дозора",
    "Northern Watch Supplies"
  ],
  "city.vault.6": [
    "Свет Последнего маяка",
    "Light of the Last Beacon"
  ],
  "city.vault.7": [
    "Наследие Солнечного форта",
    "Sun Fortress Legacy"
  ],
  "city.vault.8": [
    "Хрустальный клад",
    "Crystal Hoard"
  ],
  "city.vault.9": [
    "Дар Лунного дозора",
    "Gift of the Moon Watch"
  ],
  "city.vault.10": [
    "Казна Небесной гавани",
    "Sky Harbor Treasury"
  ],
  "city.vault.11": [
    "Печать Форта бездны",
    "Abyss Fortress Seal"
  ],
  "city.vault.12": [
    "Сокровища Последнего оплота",
    "Treasures of the Last Stronghold"
  ],
  "city.vault.13": [
    "Тайник Вечной цитадели",
    "Eternal Citadel Cache"
  ],
  "city.title.region-0": [
    "Первопроходец",
    "Pathfinder"
  ],
  "city.title.trial-0": [
    "Проводник искателей",
    "Seekers' Guide"
  ],
  "city.title.region-1": [
    "Страж Воронов",
    "Raven Guard"
  ],
  "city.title.trial-1": [
    "Хранитель печатей",
    "Keeper of Seals"
  ],
  "city.title.region-2": [
    "Повелитель пепла",
    "Lord of Ash"
  ],
  "city.title.trial-2": [
    "Клинок цитадели",
    "Citadel Blade"
  ],
  "city.title.region-3": [
    "Хозяин туманов",
    "Master of Mists"
  ],
  "city.title.trial-3": [
    "Друг зверей",
    "Friend of Beasts"
  ],
  "city.title.region-4": [
    "Железная воля",
    "Iron Will"
  ],
  "city.title.trial-4": [
    "Испытанный сталью",
    "Steel-Tested"
  ],
  "city.title.region-5": [
    "Сердце зимы",
    "Heart of Winter"
  ],
  "city.title.trial-5": [
    "Охотник метели",
    "Blizzard Hunter"
  ],
  "city.title.region-6": [
    "Хранитель звёзд",
    "Star Keeper"
  ],
  "city.title.trial-6": [
    "Свет далёких звёзд",
    "Light of Distant Stars"
  ],
  "city.title.region-7": [
    "Воин рассвета",
    "Dawn Warrior"
  ],
  "city.title.trial-7": [
    "Страж солнца",
    "Sun Guard"
  ],
  "city.title.region-8": [
    "Песчаный странник",
    "Sand Wanderer"
  ],
  "city.title.trial-8": [
    "Искатель сокровищ",
    "Treasure Hunter"
  ],
  "city.title.region-9": [
    "Дитя Луны",
    "Moonchild"
  ],
  "city.title.trial-9": [
    "Свидетель полнолуния",
    "Full Moon Witness"
  ],
  "city.title.region-10": [
    "Небесный избранник",
    "Heaven's Chosen"
  ],
  "city.title.trial-10": [
    "Покоритель глубин",
    "Conqueror of the Depths"
  ],
  "city.title.region-11": [
    "Покоритель бездны",
    "Abyss Conqueror"
  ],
  "city.title.trial-11": [
    "Часовой разлома",
    "Rift Sentry"
  ],
  "city.title.region-12": [
    "Страж пустоты",
    "Void Guard"
  ],
  "city.title.trial-12": [
    "Охотник пустоты",
    "Void Hunter"
  ],
  "city.title.region-13": [
    "Герой вечности",
    "Hero of Eternity"
  ],
  "city.title.trial-13": [
    "Вестник вечности",
    "Herald of Eternity"
  ],
  "city.title.wayfarer": [
    "Странник дорог",
    "Wayfarer"
  ],
  "city.title.guard": [
    "Закалённый в боях",
    "Battle-Hardened"
  ],
  "city.title.wizard": [
    "Повелитель стихий",
    "Lord of the Elements"
  ],
  "city.title.keeper": [
    "Мастер призыва",
    "Master Summoner"
  ],
  "city.title.antiquary": [
    "Знаток древностей",
    "Antiquarian"
  ],
  "city.title.explorer": [
    "Легенда глубин",
    "Legend of the Depths"
  ],
  "city.title.guild-legend": [
    "Герой гильдии",
    "Guild Hero"
  ],
  "city.titleSource.wayfarer": [
    "Достигни 10-го уровня",
    "Reach level 10"
  ],
  "city.titleSource.guard": [
    "Победи 100 противников",
    "Defeat 100 enemies"
  ],
  "city.titleSource.wizard": [
    "Изучи магический заряд до 5-го уровня",
    "Learn Magic Charge to rank 5"
  ],
  "city.titleSource.keeper": [
    "Доведи питомца до третьей стадии",
    "Evolve a pet to stage three"
  ],
  "city.titleSource.antiquary": [
    "Найди 12 моделей реликвий или крыльев",
    "Find 12 relic or wing models"
  ],
  "city.titleSource.explorer": [
    "Покори 18 разных подземелий",
    "Clear 18 different dungeons"
  ],
  "city.titleSource.guild-legend": [
    "Сдай исключительное испытание гильдии в Вечной цитадели",
    "Turn in the exceptional guild trial in the Eternal Citadel"
  ],
  "city.parcelDetail.supplies": [
    "{count} зелий лечения",
    "{count} healing potions"
  ],
  "city.parcelDetail.forge": [
    "Кубы атаки и защиты, защитный порошок",
    "Attack and defense cubes, and protection powder"
  ],
  "city.parcelDetail.stones": [
    "Камни силы, защиты и жизни",
    "Strength, Defense and Life stones"
  ],
  "city.parcelDetail.pets": [
    "Пустая карта существа этого региона",
    "An empty card for a creature from this region"
  ],
  "city.parcelDetail.gear": [
    "Один из подходящих предметов региона. Тип и свойства определяются при открытии.",
    "One eligible regional gear item. Its type and affixes are rolled on opening."
  ],
  "city.parcelDetail.study": [
    "{count} JP",
    "{count} JP"
  ],
  "city.parcelDetail.boost": [
    "Опыт героя +10% на 12 побед. Можно открыть после окончания действия прежнего свитка.",
    "+10% hero EXP for 12 victories. Open after the previous scroll expires."
  ],
  "city.parcelDetail.treasure": [
    "Региональные припасы и дополнительный сундук или ларец",
    "Regional supplies and an extra chest or casket"
  ],
  "city.parcelEffect.boost": [
    "Опыт героя +10% на 12 побед",
    "+10% hero EXP for 12 victories"
  ],
  "city.ui.tab.quests": [
    "Задания",
    "Quests"
  ],
  "city.ui.tab.reputation": [
    "Репутация",
    "Reputation"
  ],
  "city.ui.tab.guild": [
    "Гильдия",
    "Guild"
  ],
  "city.ui.tab.titles": [
    "Титулы",
    "Titles"
  ],
  "city.ui.claimed": [
    "Получено",
    "Claimed"
  ],
  "city.ui.ready": [
    "Готово",
    "Ready"
  ],
  "city.ui.locked": [
    "Закрыто",
    "Locked"
  ],
  "city.ui.readyCount": [
    "Готово {count}",
    "Ready: {count}"
  ],
  "city.ui.progress": [
    "Выполняется · {done}/{total}",
    "In progress · {done}/{total}"
  ],
  "city.ui.rep": [
    "{value} репутации",
    "{value} reputation"
  ],
  "city.ui.actions": [
    "Доступные действия",
    "Available actions"
  ],
  "city.ui.sections": [
    "Разделы города",
    "City sections"
  ],
  "city.ui.gold": [
    "золота",
    "gold"
  ],
  "city.ui.xp": [
    "опыта",
    "EXP"
  ],
  "city.ui.scope": [
    "Области заданий",
    "Quest regions"
  ],
  "city.ui.local": [
    "Этот город",
    "This city"
  ],
  "city.ui.allCities": [
    "Все открытые города",
    "All unlocked cities"
  ],
  "city.ui.status": [
    "Статус заданий",
    "Quest status"
  ],
  "city.ui.active": [
    "В работе",
    "In progress"
  ],
  "city.ui.future": [
    "С будущими",
    "Include upcoming"
  ],
  "city.ui.readyQuests": [
    "Готовые",
    "Ready to claim"
  ],
  "city.ui.titleOwned": [
    "Доступность титула",
    "Title availability"
  ],
  "city.ui.allTitles": [
    "Все титулы",
    "All titles"
  ],
  "city.ui.owned": [
    "Полученные",
    "Earned"
  ],
  "city.ui.unowned": [
    "Не полученные",
    "Unearned"
  ],
  "city.ui.titleRarity": [
    "Редкость титула",
    "Title rarity"
  ],
  "city.ui.allRarities": [
    "Все редкости",
    "All rarities"
  ],
  "city.ui.titlePurpose": [
    "Назначение титула",
    "Title bonus"
  ],
  "city.ui.allBonuses": [
    "Все бонусы",
    "All bonuses"
  ],
  "city.ui.city": [
    "Просматриваемый город",
    "Selected city"
  ],
  "city.ui.max": [
    " · максимум",
    " · max"
  ],
  "city.ui.sourceRank": [
    "Ранг IV · {city}",
    "Rank IV · {city}"
  ],
  "city.ui.sourceQuest": [
    "Задание «{quest}»",
    "Quest: “{quest}”"
  ],
  "city.ui.emptyCard": [
    "Пустая карта: {name}",
    "Empty card: {name}"
  ],
  "zone.0.desc": [
    "Первые шаги призывателя.",
    "A summoner's first steps."
  ],
  "zone.1.desc": [
    "Тени, кости и древние тайны.",
    "Shadows, bones and ancient secrets."
  ],
  "zone.2.desc": [
    "Испытание для опытного героя.",
    "A trial for an experienced hero."
  ],
  "guild.name.hunt": [
    "Дозор охотников",
    "Hunters' Watch"
  ],
  "guild.target.hunt": [
    "Одержи {count} побед над обычными врагами региона.",
    "Defeat {count} normal enemies in this region."
  ],
  "guild.name.pet": [
    "Поставка: {name}",
    "Delivery: {name}"
  ],
  "guild.target.pet": [
    "Сдай {count} пустых карт этого вида из сумки.",
    "Turn in {count} empty cards for this creature."
  ],
  "guild.name.dungeon": [
    "Подземелье",
    "Dungeon"
  ],
  "guild.target.dungeon": [
    "Полностью пройди подземелье {count} раза.",
    "Clear the dungeon {count} times."
  ],
  "guild.name.supply": [
    "Припасы для караула",
    "Watch Supplies"
  ],
  "guild.target.supply": [
    "Передай материалы из сумки. {material} ×{count}.",
    "Deliver supplies from your bag. {material} ×{count}."
  ],
  "guild.name.elite": [
    "Охота на элиту",
    "Elite Hunt"
  ],
  "guild.target.elite": [
    "Победи двух элитных противников региона.",
    "Defeat two elite enemies in this region."
  ],
  "guild.name.boss": [
    "Дозор у печати",
    "Watch at the Seal"
  ],
  "guild.target.boss": [
    "Дважды одолей регионального босса.",
    "Defeat the regional boss twice."
  ],
  "guild.name.rare": [
    "Охотник за редкостями",
    "Rare Loot Hunter"
  ],
  "guild.target.rare": [
    "Трижды получи ценную добычу в регионе.",
    "Find valuable loot three times in this region."
  ],
  "guild.name.petGrowth": [
    "Тренировка спутника",
    "Companion Training"
  ],
  "guild.target.petGrowth": [
    "Повысь уровень питомца трижды во время охоты или на ферме в этом регионе.",
    "Level up a pet three times while hunting or resting at the farm in this region."
  ],
  "guild.name.heroic": [
    "Испытание гильдии",
    "Guild Trial"
  ],
  "guild.target.heroic": [
    "Дважды пройди подземелье и победи регионального босса.",
    "Clear the dungeon twice and defeat the regional boss."
  ],
  "guild.name.tame": [
    "Друг зверей",
    "Friend of Beasts"
  ],
  "guild.target.tame": [
    "Успешно приручи существо в регионе.",
    "Successfully tame a creature in this region."
  ],
  "map.ui.unlocked": [
    "открыта",
    "unlocked"
  ],
  "map.ui.locked": [
    "закрыта",
    "locked"
  ],
  "map.ui.defeated": [
    "Босс повержен",
    "Boss defeated"
  ],
  "map.ui.current": [
    "Текущее местоположение",
    "Current location"
  ],
  "map.ui.open": [
    "Область открыта",
    "Area unlocked"
  ],
  "map.ui.hidden": [
    " · Скрытое",
    " · Hidden"
  ],
  "map.ui.available": [
    "Доступно",
    "Available"
  ],
  "map.ui.sites": [
    "Места выбранного региона",
    "Sites in the selected region"
  ],
  "map.ui.fit": [
    "Весь континент",
    "Fit continent"
  ],
  "map.ui.canvas": [
    "Карта континента",
    "Continent map"
  ],
  "map.ui.favorites": [
    "Мои места · {count}",
    "My places · {count}"
  ],
  "map.ui.huntDesc": [
    "Охотничьи земли: {city}",
    "Hunting grounds: {city}"
  ],
  "map.ui.turnInCards": [
    "Сдать карты ×{count}",
    "Turn in cards ×{count}"
  ],
  "map.ui.legacy": [
    "Выполнено в предыдущей сборке.",
    "Completed in a previous build."
  ],
  "map.ui.prevDungeon": [
    " · пройди {name}",
    " · clear {name}"
  ],
  "map.ui.contractRegion": [
    "Регион контрактов",
    "Contract region"
  ],
  "map.ui.level": [
    "Уровень {level}",
    "Level {level}"
  ],
  "map.ui.defeat": [
    "Победить: {name}",
    "Defeat: {name}"
  ],
  "map.ui.dungeonClear": [
    "Пройти: {name}",
    "Clear: {name}"
  ],
  "map.ui.keyRequired": [
    "Нужен ключ",
    "Key required"
  ],
  "boss.signature.guard.name": [
    "Кора стража",
    "Guardian Bark"
  ],
  "boss.signature.guard.desc": [
    "Щит 6% макс. HP на 8 с в начале боя.",
    "At combat start: shield for 6% max HP for 8 s."
  ],
  "boss.signature.warden.name": [
    "Печать склепа",
    "Crypt Seal"
  ],
  "boss.signature.warden.desc": [
    "Первый полученный обычный удар: −18% урона.",
    "First basic hit taken: −18% damage."
  ],
  "boss.signature.dragon.name": [
    "Пепельное пламя",
    "Ashen Flame"
  ],
  "boss.signature.dragon.desc": [
    "На 3-м попадании героя: доп. урон — 22% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero hit 3: bonus damage equal to 22% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.rootking.name": [
    "Живые корни",
    "Living Roots"
  ],
  "boss.signature.rootking.desc": [
    "С 6-й секунды боя при HP ниже 95%: вернуть 6% макс. HP.",
    "From 6 s into combat, below 95% HP: restore 6% max HP."
  ],
  "boss.signature.cryptlord.name": [
    "Покров гробницы",
    "Tomb Ward"
  ],
  "boss.signature.cryptlord.desc": [
    "Первый полученный магический удар: −22% урона.",
    "First magic hit taken: −22% damage."
  ],
  "boss.signature.ashlord.name": [
    "Пепельный разлом",
    "Ashen Rift"
  ],
  "boss.signature.ashlord.desc": [
    "На 2-м магическом попадании героя: доп. урон — 24% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero magic hit 2: bonus damage equal to 24% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.nightlord.name": [
    "Кровь короля",
    "King's Blood"
  ],
  "boss.signature.nightlord.desc": [
    "При HP ≤35%: вернуть 7% макс. HP.",
    "At ≤35% HP: restore 7% max HP."
  ],
  "boss.signature.voidlord.name": [
    "Разрыв пустоты",
    "Void Rupture"
  ],
  "boss.signature.voidlord.desc": [
    "Первая тяжёлая магическая атака: −23% полученного урона.",
    "First heavy magic hit taken: −23% damage."
  ],
  "boss.signature.mistking.name": [
    "Туманный покров",
    "Mist Ward"
  ],
  "boss.signature.mistking.desc": [
    "Первый полученный обычный удар: −23% урона.",
    "First basic hit taken: −23% damage."
  ],
  "boss.signature.mistDungeonBoss.name": [
    "Дыхание тумана",
    "Mist Breath"
  ],
  "boss.signature.mistDungeonBoss.desc": [
    "При MP ≤40%: вернуть 10% макс. MP.",
    "At ≤40% MP: restore 10% max MP."
  ],
  "boss.signature.ironking.name": [
    "Железная броня",
    "Iron Armor"
  ],
  "boss.signature.ironking.desc": [
    "Первая тяжёлая магическая атака: −28% полученного урона.",
    "First heavy magic hit taken: −28% damage."
  ],
  "boss.signature.ironDungeonBoss.name": [
    "Рунная стена",
    "Runic Wall"
  ],
  "boss.signature.ironDungeonBoss.desc": [
    "При HP ≤50%: щит на 8% макс. HP на 6 с.",
    "At ≤50% HP: shield for 8% max HP for 6 s."
  ],
  "boss.signature.frostking.name": [
    "Ледяная хватка",
    "Ice Grip"
  ],
  "boss.signature.frostking.desc": [
    "Через 4 с: обычные атаки врага медленнее на 15% на 4 с. На боссов не действует.",
    "After 4 s: enemy basic attacks 15% slower for 4 s. Does not affect bosses."
  ],
  "boss.signature.frostDungeonBoss.name": [
    "Зимняя печать",
    "Winter Seal"
  ],
  "boss.signature.frostDungeonBoss.desc": [
    "Первый полученный магический удар: −28% урона.",
    "First magic hit taken: −28% damage."
  ],
  "boss.signature.starking.name": [
    "Звёздный источник",
    "Star Spring"
  ],
  "boss.signature.starking.desc": [
    "При MP ≤35%: вернуть 12% макс. MP.",
    "At ≤35% MP: restore 12% max MP."
  ],
  "boss.signature.starDungeonBoss.name": [
    "Падение звезды",
    "Falling Star"
  ],
  "boss.signature.starDungeonBoss.desc": [
    "На 3-м магическом попадании героя: доп. урон — 30% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero magic hit 3: bonus damage equal to 30% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.sunking.name": [
    "Клинок рассвета",
    "Dawn Blade"
  ],
  "boss.signature.sunking.desc": [
    "На 2-м физическом попадании героя: доп. урон — 28% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero physical hit 2: bonus damage equal to 28% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.sunlandDungeonBoss.name": [
    "Золотой покров",
    "Golden Ward"
  ],
  "boss.signature.sunlandDungeonBoss.desc": [
    "Щит 7% макс. HP на 8 с в начале боя.",
    "At combat start: shield for 7% max HP for 8 s."
  ],
  "boss.signature.glassking.name": [
    "Хрустальный отблеск",
    "Crystal Glint"
  ],
  "boss.signature.glassking.desc": [
    "При первом крите героя: доп. урон — 20% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On the hero’s first critical hit: bonus damage equal to 20% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.glassDungeonBoss.name": [
    "Зеркало пустыни",
    "Desert Mirror"
  ],
  "boss.signature.glassDungeonBoss.desc": [
    "Первый полученный магический удар: −30% урона.",
    "First magic hit taken: −30% damage."
  ],
  "boss.signature.moonking.name": [
    "Лунное обновление",
    "Lunar Renewal"
  ],
  "boss.signature.moonking.desc": [
    "При HP ≤40%: вернуть 8% макс. HP.",
    "At ≤40% HP: restore 8% max HP."
  ],
  "boss.signature.moonlandDungeonBoss.name": [
    "Серебряный прилив",
    "Silver Tide"
  ],
  "boss.signature.moonlandDungeonBoss.desc": [
    "С 8-й секунды боя при MP ниже 95%: вернуть 12% макс. MP.",
    "From 8 s into combat, below 95% MP: restore 12% max MP."
  ],
  "boss.signature.celestialking.name": [
    "Небесная молния",
    "Celestial Lightning"
  ],
  "boss.signature.celestialking.desc": [
    "На 4-м магическом попадании героя: доп. урон — 35% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero magic hit 4: bonus damage equal to 35% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.celestialDungeonBoss.name": [
    "Крылья хранителя",
    "Guardian Wings"
  ],
  "boss.signature.celestialDungeonBoss.desc": [
    "Первая тяжёлая магическая атака: −32% полученного урона.",
    "First heavy magic hit taken: −32% damage."
  ],
  "boss.signature.abyssking.name": [
    "Гнев бездны",
    "Abyssal Wrath"
  ],
  "boss.signature.abyssking.desc": [
    "Если после попадания героя у врага осталось ≤25% базового HP: доп. урон — 35% от атаки героя (до 2% базового HP врага, минимум 1).",
    "If a hero hit leaves the enemy at ≤25% of base HP: bonus damage equal to 35% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.abysslandDungeonBoss.name": [
    "Кровавый обет",
    "Blood Oath"
  ],
  "boss.signature.abysslandDungeonBoss.desc": [
    "При HP ≤35%: щит на 9% макс. HP на 6 с.",
    "At ≤35% HP: shield for 9% max HP for 6 s."
  ],
  "boss.signature.voidking.name": [
    "Пустотная рана",
    "Void Wound"
  ],
  "boss.signature.voidking.desc": [
    "На 5-м магическом попадании героя: доп. урон — 38% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero magic hit 5: bonus damage equal to 38% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.signature.voidlandDungeonBoss.name": [
    "Печать небытия",
    "Seal of Nothingness"
  ],
  "boss.signature.voidlandDungeonBoss.desc": [
    "Первый полученный обычный удар: −30% урона.",
    "First basic hit taken: −30% damage."
  ],
  "boss.signature.eternalking.name": [
    "Последний час",
    "Final Hour"
  ],
  "boss.signature.eternalking.desc": [
    "Смертельный удар оставит 1 HP, если перед ударом было ≥20% HP.",
    "A lethal hit leaves 1 HP if you had ≥20% HP before the hit."
  ],
  "boss.signature.eternalDungeonBoss.name": [
    "Пески вечности",
    "Sands of Eternity"
  ],
  "boss.signature.eternalDungeonBoss.desc": [
    "С 10-й секунды боя при HP ниже 95%: вернуть 8% макс. HP.",
    "From 10 s into combat, below 95% HP: restore 8% max HP."
  ],
  "boss.signature.hiddenVoidBoss.name": [
    "Скрытая завеса",
    "Hidden Veil"
  ],
  "boss.signature.hiddenVoidBoss.desc": [
    "При HP ≤30%: вернуть 10% макс. HP.",
    "At ≤30% HP: restore 10% max HP."
  ],
  "boss.signature.eternalTrialBoss.name": [
    "Воля титана",
    "Titan's Will"
  ],
  "boss.signature.eternalTrialBoss.desc": [
    "На 4-м попадании героя по боссу: доп. урон — 40% от атаки героя (до 2% базового HP врага, минимум 1).",
    "On hero hit 4 against a boss: bonus damage equal to 40% of hero attack (cap: 2% of enemy base HP, minimum 1)."
  ],
  "boss.set.guard": [
    "Хранители древнего леса",
    "Guardians of the Ancient Forest"
  ],
  "boss.set.warden": [
    "Проклятые короли",
    "Cursed Kings"
  ],
  "boss.set.dragon": [
    "Повелители стихий",
    "Lords of the Elements"
  ],
  "boss.set.ironking": [
    "Титаны мира",
    "Titans of the World"
  ],
  "boss.set.starking": [
    "Владыки небес",
    "Lords of the Skies"
  ],
  "boss.set.moonking": [
    "Легенды бездны",
    "Legends of the Abyss"
  ],
  "boss.set.eternalking": [
    "Наследие вечности",
    "Legacy of Eternity"
  ],
  "boss.stat.hp": [
    "максимальное HP",
    "maximum HP"
  ],
  "boss.stat.mp": [
    "максимальное MP",
    "maximum MP"
  ],
  "boss.stat.atk": [
    "атака",
    "attack"
  ],
  "boss.stat.def": [
    "защита",
    "defense"
  ],
  "boss.stat.resist": [
    "сопротивление",
    "resistance"
  ],
  "boss.ui.rank": [
    "ранг {rank}",
    "rank {rank}"
  ],
  "boss.ui.missing": [
    "Не получена",
    "Not acquired"
  ],
  "boss.ui.activeTag": [
    ", активная",
    ", active"
  ],
  "boss.ui.notSelected": [
    "Карта не выбрана",
    "No card selected"
  ],
  "boss.ui.all": [
    "Все",
    "All"
  ],
  "boss.ui.owned": [
    "Получены",
    "Acquired"
  ],
  "boss.ui.unowned": [
    "Не найдены",
    "Missing"
  ],
  "boss.ui.passive": [
    "Действует без активации.",
    "Works without equipping."
  ],
  "boss.ui.notOwned": [
    "Будет действовать после получения.",
    "Applies once acquired."
  ],
  "boss.ui.acquiredSet": [
    "Действует: полный комплект",
    "Full bonus active"
  ],
  "boss.ui.unacquiredSet": [
    "Бонус за полный комплект",
    "Bonus needs full set"
  ],
  "boss.ui.sets": [
    "Комплекты {count}/{total}",
    "Sets {count}/{total}"
  ],
  "boss.ui.defResist": [
    "защита и сопротивление",
    "defense and resistance"
  ],
  "boss.ui.nextRank": [
    " · до ранга {rank}: {remaining}",
    " · to rank {rank}: {remaining}"
  ],
  "boss.ui.pity": [
    " / {cap} побед без карты. Осталось не более {remaining}",
    " / {cap} wins without a card. At most {remaining} left"
  ],
  "guide.current.pets": [
    "В обычной охоте оба призванных питомца получают базовый опыт врага, ферма — 40%. Репутация может усилить опыт. В разломах оба активных питомца также получают опыт. В офлайне ферма получает пассивный опыт за свободные полные минуты в пределах 2 ч. Пределы — уровень героя и стадия эволюции. Пояс и обычный резерв не получают боевой опыт. Сила повышает атаку, навык — его эффект, единство — бонус героя.",
    "In normal hunting, both summoned pets receive the enemy’s base EXP and the farm receives 40%. Reputation can increase EXP. Both active pets also gain EXP in rifts. Offline, the farm gains passive EXP for idle full minutes within the 2-hour limit. Hero level and evolution stage cap progression. Belt and reserve pets do not earn combat EXP. Power boosts attack, skill training boosts the skill effect, and Unity improves the hero’s bonus."
  ],
  "aura.ui.preview": [
    "Предпросмотр: ",
    "Preview: "
  ],
  "aura.ui.empty": [
    "Аура не выбрана",
    "No aura selected"
  ],
  "aura.ui.collection": [
    "Ауры · ",
    "Auras · "
  ],
  "aura.ui.chests": [
    " · сундуков ",
    " · chests "
  ],
  "aura.ui.ariaCollection": [
    "Коллекция аур",
    "Aura collection"
  ],
  "aura.ui.elements": [
    "Стихии",
    "Elements"
  ],
  "aura.ui.chestTab": [
    "Сундук · ",
    "Chest · "
  ],
  "aura.ui.exchange": [
    "Обменять {cost} пыли на сундук",
    "Trade {cost} dust for a chest"
  ],
  "aura.ui.duplicate": [
    " · дубликат, +{dust} пыли",
    " · duplicate, +{dust} dust"
  ],
  "aura.ui.new": [
    " · новая аура",
    " · new aura"
  ],
  "aura.ui.pity": [
    "Гарантия к {max}-му открытию. Серия {pity}/{max}.",
    "Guaranteed by chest {max}. Progress {pity}/{max}."
  ],
  "aura.ui.none": [
    "Не выбрана",
    "None selected"
  ],
  "aura.ui.arenaHint": [
    "Награды за ранги. Не влияют на силу и добычу.",
    "Rank rewards with no combat or loot bonuses."
  ],
  "aura.ui.fieldHint": [
    "Одна активная аура: бонус EXP или золота, без боевых характеристик.",
    "Equip one aura for bonus XP or gold."
  ],
  "aura.ui.view": [
    "Посмотреть ",
    "View "
  ],
  "aura.ui.points": [
    " оч.",
    " pts"
  ],
  "aura.ui.gold": [
    "золота",
    "gold"
  ],
  "aura.ui.equipped": [
    "Выбрана",
    "Equipped"
  ],
  "aura.ui.locked": [
    "Закрыта",
    "Locked"
  ],
  "pet.ui.level": [
    "ур. {level}",
    "Lv. {level}"
  ],
  "pet.ui.shopBoss": [
    " · победить {name}",
    " · defeat {name}"
  ],
  "pet.ui.shopRequirement": [
    "Ур. {level} · открыта область «{zone}»{boss}",
    "Lv. {level} · unlock {zone}{boss}"
  ],
  "pet.ui.bookAria": [
    " — сведения",
    " — details"
  ],
  "pet.ui.ownedCount": [
    "Есть: {count}",
    "Owned: {count}"
  ],
  "pet.ui.compareCount": [
    "Сравнение · {count}/2",
    "Compare · {count}/2"
  ],
  "pet.ui.cardsCount": [
    " · карт ",
    " · cards "
  ],
  "pet.ui.zoneOpen": [
    "Открыто",
    "Unlocked"
  ],
  "pet.ui.zoneClosed": [
    "Закрыто",
    "Locked"
  ],
  "pet.ui.notSold": [
    "Не продаётся",
    "Unavailable"
  ],
  "pet.ui.gold": [
    " золота",
    " gold"
  ],
  "pet.ui.locked": [
    " · закрыто",
    " · locked"
  ],
  "pet.ui.auctionBoss": [
    " после победы над боссом",
    " after defeating the boss"
  ],
  "pet.ui.auctionCycle": [
    "1 за цикл с ур. {level} в открытой области{boss}",
    "1 per cycle from Lv. {level} in an unlocked region{boss}"
  ],
  "pet.ui.auctionCard": [
    "Карта доступна в каталоге",
    "Card available in the catalog"
  ],
  "pet.ui.masteryChance": [
    "С твоим мастерством {rank}/5",
    "With your mastery {rank}/5"
  ],
  "pet.ui.secondsSuffix": [
    " с",
    "s"
  ],
  "pet.ui.fromLevel": [
    "с ",
    "from "
  ],
  "pet.ui.maxEvolution": [
    "Максимальная",
    "Maximum"
  ],
  "pet.ui.levelCap": [
    "Предел",
    "At cap"
  ],
  "pet.ui.compareSpecies": [
    "Равные условия: уровень героя, стандартная стадия, без развития.",
    "Equal conditions: hero level, standard evolution stage, no training."
  ],
  "pet.ui.compareOwned": [
    "Фактические уровни, эволюция, обучение и экипировка. Каждый по отдельности в активном слоте.",
    "Actual levels, evolution, training and gear. Each pet is evaluated in the active slot."
  ],
  "pet.ui.chooseSpecies": [
    "Выбери два вида.",
    "Choose two species."
  ],
  "pet.ui.chooseOwned": [
    "Выбери два экземпляра.",
    "Choose two pets."
  ],
  "pet.ui.maxEnchant": [
    "Максимальное зачарование",
    "Maximum enchantment"
  ],
  "pet.ui.enchantPreview": [
    "Текущие параметры → после успешного зачарования",
    "Current stats → after a successful enchantment"
  ],
  "pet.ui.activeUnity": [
    "Единство · {stat} (основной призыв)",
    "Unity · {stat} (primary summon)"
  ],
  "pet.ui.beltUnity": [
    "Единство · {stat} (пояс)",
    "Unity · {stat} (belt)"
  ],
  "pet.ui.effect": [
    "Эффект",
    "Effect"
  ],
  "pet.ui.all": [
    "Все ",
    "All "
  ],
  "pet.ui.prev": [
    "Назад по коллекции",
    "Previous collection page"
  ],
  "pet.ui.next": [
    "Вперёд по коллекции",
    "Next collection page"
  ],
  "pet.ui.farmShort": [
    "Ф",
    "F"
  ],
  "pet.ui.beltShort": [
    "Б",
    "B"
  ],
  "pet.ui.allStats": [
    "Все характеристики",
    "All stats"
  ],
  "pet.ui.stageCap": [
    "· лимит стадии",
    "· stage cap"
  ],
  "pet.ui.heroCap": [
    "· лимит героя",
    "· hero level cap"
  ],
  "pet.evo.combatCue": ["Эволюция сработала", "Evolution triggered"],
  "pet.evo.combatCueSkill": ["Эволюция: {skill}", "Evolution: {skill}"],
  "pet.evo.title": ["Эволюция навыка", "Skill evolution"],
  "pet.evo.current": ["Сейчас", "Current"],
  "pet.evo.next": ["После эволюции", "Next evolution"],
  "pet.evo.primaryOnly": ["Фирменный навык работает в основном слоте.", "The signature skill works in the primary slot."],
  "pet.evo.requirement": ["Уровень питомца: {current} / {level}", "Pet level: {current} / {level}"],
  "pet.evo.caps": ["Предел уровня: {cap} → {nextCap}", "Level cap: {cap} → {nextCap}"],
  "pet.evo.combat": ["Доступно после боя.", "Available after combat."],
  "pet.evo.bonus": ["Бонус при эволюции: +{extra} JP.", "Evolution bonus: +{extra} JP."],
  "pet.evo.waitBonus": ["Если подождать до предела: ещё до +{remaining} JP.", "Wait until the cap for up to {remaining} more JP."],
  "pet.evo.max": ["Максимальная эволюция · предел {cap}", "Final evolution · level cap {cap}"],
  "confirm.safe.petEvolve.title": ["Эволюционировать питомца?", "Evolve companion?"],
  "confirm.safe.petEvolve.body": ["{name}: {current} → {next}, бонус +{jp} JP. Качество и заточка не меняются.", "{name}: {current} → {next}, bonus +{jp} JP. Quality and enhancement stay the same."],
  "confirm.safe.petEvolve.accept": ["Эволюционировать", "Evolve"],
  "pet.evo.wolf.2": ["Повтори укус по той же цели за 8 с: рана нанесёт ещё 30% урона второго укуса через 7 и 8 с.", "Bite the same target within 8s: the wound deals another 30% of the second bite’s damage in ticks at 7s and 8s."],
  "pet.evo.wolf.3": ["Третий укус сразу наносит оставшийся урон раны и начинает новую серию.", "The third bite deals any remaining wound damage immediately and starts a new combo."],
  "pet.evo.skel.2": ["20% щита остаётся в запасе. После пробития запас прикрывает от следующего прямого удара за 3 с.", "Hold 20% of the shield in reserve. When it breaks, the reserve guards against the next direct hit within 3s."],
  "pet.evo.skel.3": ["Запас прикрывает и после окончания щита, даже если его не пробили.", "The reserve can also guard after the shield expires without breaking."],
  "pet.evo.fairy.2": ["25% лечения откладывается на первый прямой урон за 5 с.", "Hold 25% of the heal for the first direct damage taken within 5s."],
  "pet.evo.fairy.3": ["При 35% HP или ниже всё лечение выдаётся сразу, без ожидания удара.", "At 35% HP or lower, get the full heal immediately without waiting for a hit."],
  "pet.evo.mistlynx.2": ["Первый промах обычной атакой героя продлевает бонус точности на 2 с.", "The hero’s first missed basic attack extends the accuracy bonus by 2s."],
  "pet.evo.mistlynx.3": ["Попадание героя после промаха даёт питомцу +25% урона следующей обычной атаки за 4 с.", "A hero hit after the miss gives the pet +25% damage on its next basic attack within 4s."],
  "pet.evo.ironboar.2": ["После пробития или истечения щита запас прикрывает первый обычный удар по HP за 4 с. Только против небоссов.", "When the shield breaks or expires, the reserve guards the first basic hit that would damage HP within 4s. Non-bosses only."],
  "pet.evo.ironboar.3": ["Пробитый щит даёт ещё до 10% своей прочности в запас, всего до 20%. Слабость блокирует запас.", "A broken shield adds up to 10% of its strength to the reserve, capped at 20%. Weaken still disables the reserve."],
  "pet.evo.iceowl.2": ["Если враг не ударил за 3 с, мороз ждёт первую обычную атаку, но не дольше 5 с.", "If the enemy hasn’t hit within 3s, frost waits for the first basic attack, up to 5s."],
  "pet.evo.iceowl.3": ["Первый обычный удар под морозом, оставивший героя ниже 50% HP, возвращает до 15% исходного лечения.", "The first basic hit under frost that leaves the hero below 50% HP restores up to 15% of the original heal."],
  "pet.evo.starbat.2": ["После обычных 4 с бонус подхватывает одно действие, начатое в следующие 2 с.", "After the normal 4s, the bonus covers one action started within the next 2s."],
  "pet.evo.starbat.3": ["Завершённое заклинание мага или попадание обычной атакой немага даёт питомцу +25% урона следующей обычной атаки за 4 с.", "A completed mage spell or a non-mage basic hit grants the pet +25% damage on its next basic attack within 4s."],
  "pet.evo.griffin.2": ["После уклонения героя следующее пикирование за 8 с наносит на 25% больше прямого урона.", "After the hero dodges, the next Dive within 8s deals 25% more direct damage."],
  "pet.evo.griffin.3": ["Прерывание тяжёлой атаки тоже заряжает пикирование. Два заряда не складываются.", "Interrupting a heavy attack also charges Dive. Charges do not stack."],
  "pet.evo.titan.2": ["Если враг уже готовит тяжёлую атаку, 30% щита остаются только для неё.", "If an enemy is already winding up a heavy attack, reserve 30% of the shield for it."],
  "pet.evo.titan.3": ["Руна бережёт остаток щита и для атаки, начатой позже. Прерывание возвращает запас в щит.", "Also reserve remaining shield for a heavy attack that starts later. Interrupting returns unused reserve to the shield."],
  "pet.evo.seraph.2": ["Остаток лечения может дождаться тяжёлой атаки, начатой в следующие 2 с. Общий предел — 5 с.", "Unused healing can wait for a heavy attack that begins within 2s, up to 5s total."],
  "pet.evo.seraph.3": ["Если герой прервал замах, остаток ждёт обычную атаку ещё до 2 с в пределах тех же 5 с.", "If the hero interrupts, the reserve waits up to 2s more for a basic attack, within the same 5s limit."],
  "pet.evo.cerberus.2": ["Три укуса теперь и в авто. Если первые два дошли до цели, третий наносит на 30% больше своего урона.", "Auto-casts also bite three times. If the first two reach the target, the last deals 30% more of its own damage."],
  "pet.evo.cerberus.3": ["Попадание героя между первым и третьим укусами добавляет ещё 25% от исходного урона третьего.", "A hero hit between the first and third bites adds another 25% of the third bite’s base damage."],
  "pet.evo.wyrm.2": ["Дыхание сохраняет потерянный на броне урон, до 20% силы удара. Следующее дыхание за 10 с тратит запас.", "Breath banks damage lost to armor, up to 20% of its hit. The next Breath within 10s spends the reserve."],
  "pet.evo.wyrm.3": ["При пустом запасе до двух обычных попаданий вирма добавляют по 5% силы удара; общий предел тот же.", "With no armor reserve, up to two basic hits by the wyrm bank 5% of Breath’s hit each, within the same cap."],
  "pet.evo.barkheart.2": ["Лишнее лечение ждёт до 5 с. Оно вернётся при первом уроне по HP под своим щитом, даже если удар пробил щит.", "Unused healing waits up to 5s. It returns on the first HP damage under the pet’s own shield, even if the hit breaks it."],
  "pet.evo.barkheart.3": ["Если тот же удар пробил щит, добавится лечение: 20% поглощённого щитом урона, до 2% макс. HP.", "If that hit breaks the shield, add healing equal to 20% of the damage it absorbed, up to 2% max HP."],
  "pet.evo.geode.2": ["До 30% магического удара откладывается. Удар по своему щиту выпускает этот осколок с +30% урона.", "Hold up to 30% of the spell hit. When its shield absorbs a hit, release that shard with +30% damage."],
  "pet.evo.geode.3": ["Если щит угас нетронутым, следующая обычная атака голема за 3 с выпускает осколок без усиления.", "If the shield expires untouched, the golem’s next basic attack within 3s releases the shard without the bonus."],
  "pet.evo.cinderwing.2": ["По цели выше 70% HP 15% урона Шквала уходят в искру на 10 с. Следующая обычная атака питомца выпускает её с +25% к этой доле.", "Against a target above 70% HP, move 15% of Barrage’s damage into a 10s spark. The pet’s next basic attack releases it with +25% to that share."],
  "pet.evo.cinderwing.3": ["Если искра уже сработала и цель опустилась до 70% HP или ниже, следующий шквал за 8 с бьёт на 145% вместо 115%. Один раз за бой.", "After the spark is spent and the target falls to 70% HP or lower, the next Barrage within 8s hits for 145% instead of 115%. Once per fight."],
  "pet.evo.mirehex.2": ["25% лечения ждут первый урон по HP за 2 с, пока цель ослаблена мглой.", "Hold 25% of healing for the first HP damage within the mist’s 2s weaken."],
  "pet.evo.mirehex.3": ["Если мгла не сработала, запас ещё до 3 с ждёт обычный удар. Если удара нет, запас лечит при истечении.", "If the mist didn’t trigger, the reserve waits up to 3s more for a basic attack. If there is no hit, it heals on expiry."],
  "pet.evo.glyph.2": ["Излишек маны, до 5% максимума, хранится 8 с и возвращается после первой траты MP.", "Store surplus mana, up to 5% of max MP, for 8s. It returns after the first MP spend."],
  "pet.evo.glyph.3": ["Если на навык не хватает маны, часть запаса сразу покрывает разницу. Остаток возвращается после траты.", "If a skill is short of mana, the reserve covers the difference up front. Any remainder returns after spending."],
  "pet.evo.rimefang.2": ["Первая обычная атака Клыка по цели под его морозом наносит на 30% больше прямого урона.", "Fang’s first basic hit on a target under its own frost deals 30% more direct damage."],
  "pet.evo.rimefang.3": ["Этот удар заряжает следующую Ледяную хватку: +20% к её урону в течение 9 с.", "That hit charges the next Frost Grip for 9s: +20% damage."],
  "pet.evo.starweaver.2": ["Первый успешно завершённый навык с тратой MP за 5 с дополнительно лечит на 25% исходной дозы.", "The first successfully completed MP-spending skill within 5s heals for 25% of the original amount."],
  "pet.evo.starweaver.3": ["При полном HP другой платный навык сохраняет это лечение на первую потерю HP в следующие 4 с.", "At full HP, a different MP-spending skill saves that heal for the first HP loss within 4s."],
  "pet.evo.dawnblade.2": ["Первое попадание героя обычной атакой под бонусом точности чинит до 20% изначальной прочности щита питомца.", "The hero’s first basic hit under the accuracy bonus restores up to 20% of the pet shield’s original strength."],
  "pet.evo.dawnblade.3": ["Если щит цел, ремонт ждёт первого повреждения щита в его исходном окне 5 с.", "If the shield is intact, repair waits for its first damage within the original 5s window."],
  "pet.evo.mirage.2": ["Завеса отмечает цель на 5 с. Первый прямой навык героя с тратой MP добавит до 20% урона самой Завесы.", "Veil marks the target for 5s. The hero’s first direct MP-spending skill adds up to 20% of Veil’s own damage."],
  "pet.evo.mirage.3": ["Снятая героем метка усиливает следующую Завесу за 10 с: +15% прямого урона.", "Consuming the mark gives the next Veil within 10s +15% direct damage."],
  "pet.evo.nightclaw.2": ["Удар помечает цель с 35% HP или выше на 9 с. Если она опустится ниже 35%, следующая Охота за 7 с получит +25% базового урона.", "Mark targets at 35% HP or higher for 9s. If they drop below 35%, the next Hunt within 7s adds 25% of its base damage."],
  "pet.evo.nightclaw.3": ["Пока Охота перезаряжается, обычное попадание Ловчего может потратить тот же бонус.", "While Hunt is on cooldown, a basic hit by the hunter can spend the same bonus."],
  "pet.evo.lunaria.2": ["Излишек лечения становится маной: до +2% макс. MP.", "Excess healing becomes mana, up to +2% max MP."],
  "pet.evo.lunaria.3": ["Если лечение нужнее, излишек маны может вместо этого дать до +3% макс. HP.", "If healing is needed instead, excess mana can restore up to +3% max HP."],
  "pet.evo.skyward.2": ["Первое поглощение обычного удара оставляет на 3 с перо. Оно прикрывает от следующего обычного удара: до 20% поглощённого, не выше 2% макс. HP.", "The first basic hit absorbed leaves a feather for 3s. It guards the next basic hit for up to 20% of damage absorbed, capped at 2% max HP."],
  "pet.evo.skyward.3": ["При замахе тяжёлой атаки перо ждёт обычный удар до 6 с. От тяжёлого удара оно не защищает.", "A heavy windup makes the feather wait up to 6s for a basic hit. It does not guard against the heavy attack itself."],
  "pet.evo.reaver.2": ["Жатва за 4 с после урона по HP возвращает до 15% полученного урона, не больше 20% исходного лечения.", "Harvest within 4s of losing HP heals up to 15% of the damage taken, capped at 20% of its original heal."],
  "pet.evo.reaver.3": ["Жатва при HP ниже 35% усиливает обычную атаку Жнеца за 4 с: +30% урона.", "Harvest below 35% HP gives the reaver’s next basic attack within 4s +30% damage."],
  "pet.evo.foresight.2": ["35% лечения ждут первого прямого урона в течение 4 с. Герой должен пережить удар.", "Hold 35% of the heal for the first direct HP damage within 4s. The hero must survive the hit."],
  "pet.evo.foresight.3": ["Если первый удар поглотился целиком, запас ждёт урон по HP до 7-й секунды после применения, иначе лечит по истечении.", "If the first hit is fully absorbed, the reserve waits for HP damage for up to 7s after casting, or heals on expiry."],
  "pet.evo.oathkeeper.2": ["Если герой под щитом пережил падение ниже 40% HP, разница между обычным и аварийным щитом добавляется сразу после удара.", "If the hero survives dropping below 40% HP under the shield, add the difference between normal and emergency shield after the hit."],
  "pet.evo.oathkeeper.3": ["Аварийный запас применяется уже на ударе, который опускает HP ниже 40%. Один раз; не гарантирует выживание.", "The reserve now guards the hit that drops HP below 40%. Once only; survival is not guaranteed."],
  "pet.evo.dusk.2": ["Физический удар до 12-й секунды заряжает первый магический Закат: до +25% урона исходного удара.", "A physical hit before 12s charges the first magic End of Ages with up to 25% of the original hit’s damage."],
  "pet.evo.dusk.3": ["После 12 с каждые четыре обычные атаки питомца заряжают следующий Закат. Хранится один заряд.", "After 12s, four pet basic attacks charge the next End of Ages. Holds one charge."],
  "pet.ui.stageAria": [
    "Стадия {stage} из 3",
    "Stage {stage} of 3"
  ],
  "pet.ui.currentStage": [
    " · сейчас",
    " · current"
  ],
  "pet.ui.enchantCost": [
    " · цена {gold} золота · порошков {dust}",
    " · cost {gold} gold · powder {dust}"
  ],
  "pet.ui.compShield": [
    "Щит от навыка этого питомца: +{pct}% к добавляемой прочности. Сам предмет щит не создаёт.",
    "This pet's skill adds {pct}% more shield strength."
  ],
  "pet.ui.compHeal": [
    "Лечение от навыка этого питомца: +{pct}% к восстановленному здоровью.",
    "This pet's skill restores {pct}% more health."
  ],
  "pet.ui.compAvailable": [
    " · свободно {count}",
    " · available {count}"
  ],
  "pet.ui.active": [
    "Активный",
    "Active"
  ],
  "pet.ui.powerLabel": [
    "Сила",
    "Power"
  ],
  "pet.ui.filter": [
    "Фильтр",
    "Filter"
  ],
  "pet.ui.byName": [
    "Имя",
    "Name"
  ],
  "pet.ui.compare": [
    "Сравнить",
    "Compare"
  ],
  "pet.ui.speed": [
    "Темп",
    "Interval"
  ],
  "pet.ui.gearWeaponDesc": [
    "+3 базовой атаки за ранг",
    "+3 base attack per rank"
  ],
  "pet.ui.gearArmorDesc": [
    "+1 защиты хозяина за ранг; усиливает заслон скелета",
    "+1 owner defense per rank. Strengthens the skeleton's shield."
  ],
  "pet.ui.missing": [
    "Нет",
    "Missing"
  ],
  "pet.ui.compareStage": [
    "Уровень / Э / +",
    "Level / E / +"
  ],
  "pet.ui.compareRole": [
    "Роль",
    "Role"
  ],
  "pet.ui.rawAttack": [
    "Атака до защиты и крита",
    "Attack before defense and crit"
  ],
  "pet.ui.averageDps": [
    "Урон/с*",
    "DPS*"
  ],
  "pet.ui.unityActive": [
    "Единство · активный",
    "Unity · active"
  ],
  "pet.ui.unityBelt": [
    "Единство · пояс",
    "Unity · belt"
  ],
  "pet.ui.heroAtk": [
    "АТК героя",
    "Hero ATK"
  ],
  "pet.ui.heroDef": [
    "ЗАЩ героя",
    "Hero DEF"
  ],
  "pet.ui.max": [
    "Макс.",
    "Max"
  ],
  "pet.ui.unityMin": [
    "Ур. 3",
    "Lv. 3"
  ],
  "pet.ui.skillAuto": [
    "Навык · авто",
    "Skill · auto"
  ],
  "pet.ui.skillManual": [
    "Навык · вручную",
    "Skill · manual"
  ],
  "pet.ui.farm": [
    "Ферма и автоохота",
    "Farm and auto-hunt"
  ],
  "pet.ui.secondSummon": [
    "Призвать вторым",
    "Summon second"
  ],
  "pet.ui.secondRecall": [
    "Отозвать второй призыв",
    "Recall second summon"
  ],
  "pet.ui.backToPets": [
    "К питомцам",
    "Back to pets"
  ],
  "pet.ui.outOfCombat": [
    "Вне боя",
    "Out of combat"
  ],
  "pet.ui.equip": [
    "Надеть",
    "Equip"
  ],
  "pet.ui.compWeapon": [
    "Оружие",
    "Weapon"
  ],
  "pet.ui.compArmor": [
    "Броня",
    "Armor"
  ],
  "pet.ui.gearAmulet": [
    "Амулет",
    "Amulet"
  ],
  "pet.ui.enchantTab": [
    "Чары +{rank}",
    "Enchant +{rank}"
  ],
  "pet.ui.protected": [
    "★ Защищён",
    "★ Protected"
  ],
  "pet.ui.protect": [
    "☆ Защитить",
    "☆ Protect"
  ],
  "pet.ui.qualityRequirement": [
    "С {level}-го уровня питомца. Искры пробуждения: {essence}/{price}.",
    "From pet level {level}. Awakening sparks: {essence}/{price}."
  ],
  "pet.ui.recallSecond": [
    "Отозвать второго питомца",
    "Recall second pet"
  ],
  "pet.ui.inCompare": [
    "✓ В сравнении",
    "✓ Selected"
  ],
  "pet.ui.addCompare": [
    "+ Сравнить",
    "+ Compare"
  ],
  "pet.ui.filterOwned": [
    "Есть",
    "Owned"
  ],
  "pet.ui.heroHp": [
    "HP героя",
    "Hero HP"
  ],
  "pet.ui.sortLevel": [
    "Уровень",
    "Level"
  ],
  "pet.ui.summonStat": [
    "Призыв",
    "Summon"
  ],
  "pet.ui.evolutionRequirement": [
    "С ур. {level}. До {cap} — дополнительные JP.",
    "From Lv. {level}. Earn extra JP up to Lv. {cap}."
  ],
  "pet.ui.assign.active": [
    "Призвать",
    "Summon"
  ],
  "pet.ui.assign.belt": [
    "В пояс",
    "To belt"
  ],
  "pet.ui.assign.farm": [
    "На ферму",
    "To farm"
  ],
  "pet.ui.assign.reserve": [
    "В резерв",
    "To reserve"
  ],
  "pet.ui.role.active": [
    "Призван",
    "Summoned"
  ],
  "pet.ui.role.belt": [
    "В поясе",
    "On belt"
  ],
  "pet.ui.role.farm": [
    "На ферме",
    "On farm"
  ],
  "pet.ui.role.reserve": [
    "Резерв",
    "Reserve"
  ],
  "pet.ui.replaceBelt": [
    "Вместо {pet} #{slot}",
    "Replace {pet} #{slot}"
  ],
  "pet.ui.emptyBelt": [
    "В свободный слот",
    "Use an empty slot"
  ],
  "pet.ui.over": [
    " · Овер +",
    " · Overbreed +"
  ],
  "pet.ui.trainingCap": [
    " (до {cap})",
    " (max {cap})"
  ],
  "pet.ui.farmLink": [
    "Ферма",
    "Farm"
  ],
  "echo.ui.effect.phys0.name": [
    "Сила клинка I",
    "Blade Force I"
  ],
  "echo.ui.effect.phys1.name": [
    "Сила клинка II",
    "Blade Force II"
  ],
  "echo.ui.effect.phys2.name": [
    "Сила клинка III",
    "Blade Force III"
  ],
  "echo.ui.effect.phys3.name": [
    "Сила клинка IV",
    "Blade Force IV"
  ],
  "echo.ui.effect.phys.desc": [
    "Физический урон героя до защиты цели",
    "Hero physical damage before the target's defense"
  ],
  "echo.ui.effect.magic0.name": [
    "Мощь заклинания I",
    "Spell Power I"
  ],
  "echo.ui.effect.magic1.name": [
    "Мощь заклинания II",
    "Spell Power II"
  ],
  "echo.ui.effect.magic2.name": [
    "Мощь заклинания III",
    "Spell Power III"
  ],
  "echo.ui.effect.magic3.name": [
    "Мощь заклинания IV",
    "Spell Power IV"
  ],
  "echo.ui.effect.magic.desc": [
    "Магический урон героя до сопротивления цели",
    "Hero magic damage before the target's resistance"
  ],
  "echo.ui.effect.critical0.name": [
    "Точный разрез I",
    "Precise Cut I"
  ],
  "echo.ui.effect.critical1.name": [
    "Точный разрез II",
    "Precise Cut II"
  ],
  "echo.ui.effect.critical2.name": [
    "Точный разрез III",
    "Precise Cut III"
  ],
  "echo.ui.effect.critical3.name": [
    "Точный разрез IV",
    "Precise Cut IV"
  ],
  "echo.ui.effect.critical.desc": [
    "Дополнительный урон от критического попадания",
    "Bonus damage on a critical hit"
  ],
  "echo.ui.effect.execute0.name": [
    "Последняя черта I",
    "Final Cut I"
  ],
  "echo.ui.effect.execute1.name": [
    "Последняя черта II",
    "Final Cut II"
  ],
  "echo.ui.effect.execute2.name": [
    "Последняя черта III",
    "Final Cut III"
  ],
  "echo.ui.effect.execute3.name": [
    "Последняя черта IV",
    "Final Cut IV"
  ],
  "echo.ui.effect.execute.desc": [
    "Урон героя до защиты цели с 30% здоровья или меньше",
    "Hero damage before defense against targets at 30% health or lower"
  ],
  "echo.ui.effect.resolve0.name": [
    "Стойкость I",
    "Resolve I"
  ],
  "echo.ui.effect.resolve1.name": [
    "Стойкость II",
    "Resolve II"
  ],
  "echo.ui.effect.resolve2.name": [
    "Стойкость III",
    "Resolve III"
  ],
  "echo.ui.effect.resolve3.name": [
    "Стойкость IV",
    "Resolve IV"
  ],
  "echo.ui.effect.resolve.desc": [
    "Урон героя до защиты цели при 35% здоровья героя или меньше",
    "Hero damage before defense while the hero is at 35% health or lower"
  ],
  "echo.ui.effect.boss0.name": [
    "Слом печати I",
    "Seal Breaker I"
  ],
  "echo.ui.effect.boss1.name": [
    "Слом печати II",
    "Seal Breaker II"
  ],
  "echo.ui.effect.boss2.name": [
    "Слом печати III",
    "Seal Breaker III"
  ],
  "echo.ui.effect.boss3.name": [
    "Слом печати IV",
    "Seal Breaker IV"
  ],
  "echo.ui.effect.boss.desc": [
    "Урон героя до защиты босса",
    "Hero damage before a boss's defense"
  ],
  "echo.ui.effect.elite0.name": [
    "Охотник за редкими I",
    "Rare Hunter I"
  ],
  "echo.ui.effect.elite1.name": [
    "Охотник за редкими II",
    "Rare Hunter II"
  ],
  "echo.ui.effect.elite2.name": [
    "Охотник за редкими III",
    "Rare Hunter III"
  ],
  "echo.ui.effect.elite3.name": [
    "Охотник за редкими IV",
    "Rare Hunter IV"
  ],
  "echo.ui.effect.elite.desc": [
    "Урон героя до защиты редкого противника",
    "Hero damage before a rare enemy's defense"
  ],
  "echo.ui.effect.guard0.name": [
    "Каменная кожа I",
    "Stone Skin I"
  ],
  "echo.ui.effect.guard1.name": [
    "Каменная кожа II",
    "Stone Skin II"
  ],
  "echo.ui.effect.guard2.name": [
    "Каменная кожа III",
    "Stone Skin III"
  ],
  "echo.ui.effect.guard3.name": [
    "Каменная кожа IV",
    "Stone Skin IV"
  ],
  "echo.ui.effect.guard.desc": [
    "Снижение обычного урона после щитов",
    "Normal damage reduction after shields"
  ],
  "echo.ui.effect.ward0.name": [
    "Отражение чар I",
    "Spell Ward I"
  ],
  "echo.ui.effect.ward1.name": [
    "Отражение чар II",
    "Spell Ward II"
  ],
  "echo.ui.effect.ward2.name": [
    "Отражение чар III",
    "Spell Ward III"
  ],
  "echo.ui.effect.ward3.name": [
    "Отражение чар IV",
    "Spell Ward IV"
  ],
  "echo.ui.effect.ward.desc": [
    "Снижение магического урона после щитов",
    "Magic damage reduction after shields"
  ],
  "echo.ui.effect.brace0.name": [
    "Последний заслон I",
    "Last Bastion I"
  ],
  "echo.ui.effect.brace1.name": [
    "Последний заслон II",
    "Last Bastion II"
  ],
  "echo.ui.effect.brace2.name": [
    "Последний заслон III",
    "Last Bastion III"
  ],
  "echo.ui.effect.brace3.name": [
    "Последний заслон IV",
    "Last Bastion IV"
  ],
  "echo.ui.effect.brace.desc": [
    "Снижение урона после щитов при 35% здоровья или меньше",
    "Damage reduction after shields while at 35% health or lower"
  ],
  "echo.ui.effect.leech0.name": [
    "Корни жизни I",
    "Roots of Life I"
  ],
  "echo.ui.effect.leech1.name": [
    "Корни жизни II",
    "Roots of Life II"
  ],
  "echo.ui.effect.leech2.name": [
    "Корни жизни III",
    "Roots of Life III"
  ],
  "echo.ui.effect.leech3.name": [
    "Корни жизни IV",
    "Roots of Life IV"
  ],
  "echo.ui.effect.leech.desc": [
    "Возвращает долю нанесённого героем урона здоровьем раз в 3 с",
    "Recover a share of hero damage as health once every 3s"
  ],
  "echo.ui.effect.critHeal0.name": [
    "Кровавый отблеск I",
    "Blood Glint I"
  ],
  "echo.ui.effect.critHeal1.name": [
    "Кровавый отблеск II",
    "Blood Glint II"
  ],
  "echo.ui.effect.critHeal2.name": [
    "Кровавый отблеск III",
    "Blood Glint III"
  ],
  "echo.ui.effect.critHeal3.name": [
    "Кровавый отблеск IV",
    "Blood Glint IV"
  ],
  "echo.ui.effect.critHeal.desc": [
    "Возвращает долю критического урона здоровьем раз в 3 с",
    "Recover a share of critical damage as health once every 3s"
  ],
  "echo.ui.effect.mana0.name": [
    "Капля источника I",
    "Wellspring Drop I"
  ],
  "echo.ui.effect.mana1.name": [
    "Капля источника II",
    "Wellspring Drop II"
  ],
  "echo.ui.effect.mana2.name": [
    "Капля источника III",
    "Wellspring Drop III"
  ],
  "echo.ui.effect.mana3.name": [
    "Капля источника IV",
    "Wellspring Drop IV"
  ],
  "echo.ui.effect.mana.desc": [
    "Восстанавливает долю максимальной маны при попадании героя раз в 5 с",
    "Hero hits restore a share of maximum mana once every 5s"
  ],
  "echo.ui.effect.tempo0.name": [
    "Мерный ритм I",
    "Steady Rhythm I"
  ],
  "echo.ui.effect.tempo1.name": [
    "Мерный ритм II",
    "Steady Rhythm II"
  ],
  "echo.ui.effect.tempo2.name": [
    "Мерный ритм III",
    "Steady Rhythm III"
  ],
  "echo.ui.effect.tempo3.name": [
    "Мерный ритм IV",
    "Steady Rhythm IV"
  ],
  "echo.ui.effect.tempo.desc": [
    "Сокращает восстановление применённого навыка раз в 12 с",
    "Shorten the cooldown of the skill just used once every 12s"
  ],
  "echo.ui.effect.echo0.name": [
    "Эхо удара I",
    "Echo Strike I"
  ],
  "echo.ui.effect.echo1.name": [
    "Эхо удара II",
    "Echo Strike II"
  ],
  "echo.ui.effect.echo2.name": [
    "Эхо удара III",
    "Echo Strike III"
  ],
  "echo.ui.effect.echo3.name": [
    "Эхо удара IV",
    "Echo Strike IV"
  ],
  "echo.ui.effect.echo.desc": [
    "Добавляет долю нанесённого героем урона раз в 4 с",
    "Add a share of hero damage once every 4s"
  ],
  "echo.ui.effect.pack0.name": [
    "Связь со стаей I",
    "Pack Bond I"
  ],
  "echo.ui.effect.pack1.name": [
    "Связь со стаей II",
    "Pack Bond II"
  ],
  "echo.ui.effect.pack2.name": [
    "Связь со стаей III",
    "Pack Bond III"
  ],
  "echo.ui.effect.pack3.name": [
    "Связь со стаей IV",
    "Pack Bond IV"
  ],
  "echo.ui.effect.pack.desc": [
    "Урон питомца до защиты цели",
    "Pet damage before the target's defense"
  ],
  "echo.ui.effect.duet0.name": [
    "Двойной след I",
    "Twin Trail I"
  ],
  "echo.ui.effect.duet1.name": [
    "Двойной след II",
    "Twin Trail II"
  ],
  "echo.ui.effect.duet2.name": [
    "Двойной след III",
    "Twin Trail III"
  ],
  "echo.ui.effect.duet3.name": [
    "Двойной след IV",
    "Twin Trail IV"
  ],
  "echo.ui.effect.duet.desc": [
    "Урон питомца до защиты цели при двух призванных питомцах",
    "Pet damage before defense while two pets are summoned"
  ],
  "echo.ui.effect.kill0.name": [
    "Дыхание победителя I",
    "Victor's Breath I"
  ],
  "echo.ui.effect.kill1.name": [
    "Дыхание победителя II",
    "Victor's Breath II"
  ],
  "echo.ui.effect.kill2.name": [
    "Дыхание победителя III",
    "Victor's Breath III"
  ],
  "echo.ui.effect.kill3.name": [
    "Дыхание победителя IV",
    "Victor's Breath IV"
  ],
  "echo.ui.effect.kill.desc": [
    "Возвращает долю максимального здоровья после победы",
    "Recover a share of maximum health after victory"
  ],
  "echo.ui.effect.find0.name": [
    "Чутьё искателя I",
    "Seeker's Instinct I"
  ],
  "echo.ui.effect.find1.name": [
    "Чутьё искателя II",
    "Seeker's Instinct II"
  ],
  "echo.ui.effect.find2.name": [
    "Чутьё искателя III",
    "Seeker's Instinct III"
  ],
  "echo.ui.effect.find3.name": [
    "Чутьё искателя IV",
    "Seeker's Instinct IV"
  ],
  "echo.ui.effect.find.desc": [
    "Относительный прирост шанса новой редкой добычи",
    "Relative increase to the chance of new rare loot"
  ],
  "echo.ui.effect.save0.name": [
    "Вторая жизнь I",
    "Second Life I"
  ],
  "echo.ui.effect.save1.name": [
    "Вторая жизнь II",
    "Second Life II"
  ],
  "echo.ui.effect.save2.name": [
    "Вторая жизнь III",
    "Second Life III"
  ],
  "echo.ui.effect.save3.name": [
    "Вторая жизнь IV",
    "Second Life IV"
  ],
  "echo.ui.effect.save.desc": [
    "Пережить смертельный удар раз в {minutes} мин боевого времени и остаться с долей здоровья",
    "Survive a fatal blow once every {minutes} minutes in combat, retaining a share of health"
  ],
  "echo.ui.effect.riftWard3.name": [
    "Осколочный заслон",
    "Shard Ward"
  ],
  "echo.ui.effect.riftWard.desc": [
    "Снижает полученный урон на 7% во время фазы хранителя разлома",
    "Reduce damage taken by 7% during the Rift Guardian phase"
  ],
  "echo.ui.effect.riftBlood3.name": [
    "Кровь из трещин",
    "Blood from the Rift"
  ],
  "echo.ui.effect.riftBlood.desc": [
    "Возвращает 9% урона здоровьем раз в 3 с, пока герой ранен в разломе",
    "Recover 9% of damage as health once every 3s while injured in a Rift"
  ],
  "echo.ui.effect.riftTime3.name": [
    "Заём времени",
    "Borrowed Time"
  ],
  "echo.ui.effect.riftTime.desc": [
    "Сокращает восстановление применённого навыка в фазе хранителя на 10% раз в 12 с",
    "Shorten the cooldown of the skill just used by 10% once every 12s during the Guardian phase"
  ],
  "echo.ui.condition.0": [
    "в первые 12 с боя",
    "during the first 12s of combat"
  ],
  "echo.ui.condition.1": [
    "против босса или редкого противника",
    "against bosses or rare enemies"
  ],
  "echo.ui.condition.2": [
    "с призванным питомцем",
    "while a pet is summoned"
  ],
  "echo.ui.condition.3": [
    "при мане героя от 50%",
    "at 50% hero mana or higher"
  ],
  "echo.ui.condition.4": [
    "при здоровье героя от 70%",
    "at 70% hero health or higher"
  ],
  "echo.ui.condition.5": [
    "при здоровье героя до 25%",
    "at 25% hero health or lower"
  ],
  "echo.ui.condition.6": [
    "при здоровье героя до 15%",
    "at 15% hero health or lower"
  ],
  "echo.ui.condition.7": [
    "при здоровье героя до 60%",
    "at 60% hero health or lower"
  ],
  "echo.ui.critInterval": [
    " раз в {seconds} с",
    " once every {seconds}s"
  ],
  "echo.ui.meeting.goblin": [
    "Сокровищный гоблин",
    "Treasure Goblin"
  ],
  "echo.ui.meeting.mimic": [
    "Мимик",
    "Mimic"
  ],
  "echo.ui.meeting.golden": [
    "Золотой монстр",
    "Golden Monster"
  ],
  "echo.ui.meeting.awakened": [
    "Пробуждённый зверь",
    "Awakened Beast"
  ],
  "echo.ui.meeting.rift": [
    "Пространственный разлом",
    "Spatial Rift"
  ],
  "echo.ui.meeting.keeper": [
    "Древний хранитель",
    "Ancient Guardian"
  ],
  "echo.ui.relicSources": [
    "Охота, подземелья и редкие встречи; также награды разломов",
    "Hunting, dungeons, rare encounters and Rift rewards"
  ],
  "echo.ui.eternalRifts": [
    "Разломы Вечности",
    "Eternal Rifts"
  ],
  "echo.ui.level": [
    "Уровень {level}",
    "Level {level}"
  ],
  "echo.ui.sell": [
    "Продать · {count} золота",
    "Sell · {count} gold"
  ],
  "echo.ui.salvage": [
    "Разобрать · {count} пыли",
    "Salvage · {count} dust"
  ],
  "echo.ui.chestPity": [
    "Награда «{rarity}» или выше гарантирована к {max}-му открытию. Текущая серия {pity}/{max}.",
    "Guaranteed {rarity} or higher by chest {max}. Progress {pity}/{max}."
  ],
  "echo.ui.openBatch": [
    "Открыть ×{count}",
    "Open ×{count}"
  ],
  "echo.ui.history.chest": [
    "сундук",
    "chest"
  ],
  "echo.ui.history.hunt": [
    "охота",
    "hunt"
  ],
  "echo.ui.history.meeting": [
    "встреча",
    "encounter"
  ],
  "echo.ui.history.riftRun": [
    "разлом",
    "rift"
  ],
  "echo.ui.discovered": [
    "Найдено",
    "Discovered"
  ],
  "echo.ui.wingSource": [
    "Источник: сундуки с крыльями.",
    "Source: wing chests."
  ],
  "echo.ui.specificSource": [
    "Источник: {source}. Для выпадения нужен противник не ниже {level}-го уровня.",
    "Source: {source}. Drops from enemies of level {level} or higher."
  ],
  "echo.ui.generalSources": [
    "Источники: охота, элиты, боссы, подземелья и редкие встречи ближе к уровню героя.",
    "Sources: hunting, elites, bosses, dungeons and rare encounters near the hero's level."
  ],
  "echo.ui.higherCard": [
    "Карта повышенного качества",
    "Higher-quality card"
  ],
  "echo.ui.escape": [
    " · противник скроется через {seconds} с",
    " · enemy escapes in {seconds}s"
  ],
  "echo.ui.waves": [
    " · {count} противника подряд",
    " · {count} enemies in a row"
  ],
  "echo.ui.heavy": [
    " · опасная тяжёлая атака",
    " · dangerous heavy attack"
  ],
  "echo.ui.empty": [
    "Пусто",
    "Empty"
  ],
  "echo.ui.inventoryShortcuts": [
    "Реликвия, крылья, сундуки и ауры",
    "Relic, wings, chests and auras"
  ],
  "echo.ui.takeStored": [
    "Забрать со склада",
    "Retrieve"
  ],
  "echo.ui.recycle": [
    "Обменять на зачарованный сундук · 24 пыли",
    "Trade 24 dust for an Enchanted Chest"
  ],
  "echo.ui.slot.relic": [
    "Реликвия",
    "Relic"
  ],
  "echo.ui.slot.wing": [
    "Крылья",
    "Wings"
  ],
  "echo.ui.tab.relic": [
    "Реликвии",
    "Relics"
  ],
  "echo.ui.tab.wing": [
    "Крылья",
    "Wings"
  ],
  "echo.ui.tab.chests": [
    "Сундуки",
    "Chests"
  ],
  "echo.ui.tab.collection": [
    "Коллекции",
    "Collections"
  ],
  "trade.ui.buyTab": [
    "Покупка",
    "Buy"
  ],
  "trade.ui.sellTab": [
    "Продажа",
    "Sell"
  ],
  "trade.ui.ordersTab": [
    "Заказы",
    "Orders"
  ],
  "trade.ui.type": [
    "Тип лота",
    "Listing type"
  ],
  "trade.ui.allLots": [
    "Все лоты",
    "All listings"
  ],
  "trade.ui.supplies": [
    "Припасы",
    "Supplies"
  ],
  "trade.ui.shrine": [
    "Святилище",
    "Shrine"
  ],
  "trade.ui.shrineEffect": [
    "Полное HP и MP, +25 выносливости",
    "Restore HP and MP, +25 stamina"
  ],
  "trade.ui.soulRate": [
    "20 энергии за 40 золота",
    "20 Soul Energy for 40 gold"
  ],
  "trade.ui.pass": [
    "Пропуск",
    "Pass"
  ],
  "trade.ui.passEffect": [
    "Доступ к услугам деревни",
    "Access to village services"
  ],
  "trade.ui.trader.0": [
    "Арвен",
    "Arven"
  ],
  "trade.ui.trader.1": [
    "Мира",
    "Mira"
  ],
  "trade.ui.trader.2": [
    "Торн",
    "Thorn"
  ],
  "trade.ui.trader.3": [
    "Элинар",
    "Elinar"
  ],
  "trade.ui.trader.4": [
    "Кассий",
    "Cassius"
  ],
  "trade.ui.trader.5": [
    "Руна",
    "Runa"
  ],
  "trade.ui.listingsTab": [
    "Лоты {count}/30{income}",
    "Listings {count}/30{income}"
  ],
  "trade.ui.saleIn": [
    "продажа через {seconds}с",
    "sale in {seconds}s"
  ],
  "trade.ui.remainingStock": [
    "{seller} · осталось {stock}",
    "{seller} · {stock} left"
  ],
  "trade.ui.soulBalance": [
    "Энергия душ: {count}",
    "Soul Energy: {count}"
  ],
  "trade.ui.cityPrice": [
    "Купить · {gold} золота",
    "Buy · {gold} gold"
  ],
  "trade.ui.storeUnits": [
    "Положить {count}",
    "Store {count}"
  ],
  "trade.ui.takeUnits": [
    "Забрать {count}",
    "Take {count}"
  ],
  "trade.ui.marketStatus": [
    "Состояние аукциона",
    "Auction status"
  ],
  "trade.ui.storageUsage": [
    "Заполненность склада",
    "Warehouse usage"
  ],
  "trade.ui.wallet": [
    "Кошелёк",
    "Wallet"
  ],
  "trade.ui.souls": [
    "Энергия душ",
    "Soul Energy"
  ],
  "trade.ui.fulfill": [
    "Продать: {name}, {qty} шт. за {gold} золота",
    "Sell {qty} × {name} for {gold} gold"
  ],
  "trade.ui.orderAmount": [
    "{buyer} · {qty} шт. · в сумке {owned}",
    "{buyer} · wants {qty} · in bag {owned}"
  ],
  "dominion.ui.traits.0": [
    "Лечение ослаблено на 45%",
    "Healing is reduced by 45%"
  ],
  "dominion.ui.traits.1": [
    "Ниже 50% здоровья атакует вдвое чаще",
    "Attacks twice as often below 50% health"
  ],
  "dominion.ui.traits.2": [
    "Урон растёт каждые 8 с до +60%",
    "Damage increases every 8s, up to +60%"
  ],
  "dominion.ui.traits.3": [
    "Каждые 16 с на 4 с снижает прямой урон на 70%",
    "Reduces direct damage by 70% for 4s every 16s"
  ],
  "dominion.ui.traits.4": [
    "Каждые 12 с продлевает активные перезарядки на 2 с",
    "Adds 2s to active cooldowns every 12s"
  ],
  "dominion.ui.traits.5": [
    "Каждые 6 с зверь наносит дополнительный удар",
    "The beast strikes again every 6s"
  ],
  "dominion.ui.tiers.0": [
    "Пробуждение",
    "Awakening"
  ],
  "dominion.ui.tiers.1": [
    "Осквернение",
    "Desecration"
  ],
  "dominion.ui.tiers.2": [
    "Катастрофа",
    "Catastrophe"
  ],
  "dominion.ui.tiers.3": [
    "Забвение",
    "Oblivion"
  ],
  "dominion.ui.tiers.4": [
    "Вечность",
    "Eternity"
  ],
  "dominion.ui.lootNames.0": [
    "оружие",
    "weapon"
  ],
  "dominion.ui.lootNames.1": [
    "броня",
    "armor"
  ],
  "dominion.ui.lootNames.2": [
    "шлем",
    "helmet"
  ],
  "dominion.ui.lootNames.3": [
    "обувь",
    "boots"
  ],
  "dominion.ui.lootNames.4": [
    "кольцо",
    "ring"
  ],
  "dominion.ui.lootNames.5": [
    "пояс",
    "belt"
  ],
  "dominion.ui.labels.0": [
    "Кубы оружия",
    "Weapon Cubes"
  ],
  "dominion.ui.labels.1": [
    "Кубы брони",
    "Armor Cubes"
  ],
  "dominion.ui.labels.2": [
    "Кубы навыков",
    "Skill Cubes"
  ],
  "dominion.ui.labels.3": [
    "Порошок",
    "Powder"
  ],
  "dominion.ui.labels.4": [
    "Кристаллы",
    "Crystals"
  ],
  "dominion.ui.labels.5": [
    "Древние кубы",
    "Ancient Cubes"
  ],
  "dominion.ui.petDamage": [
    "Урон питомца",
    "Pet damage"
  ],
  "dominion.ui.heroDamage": [
    "Урон героя",
    "Hero damage"
  ],
  "dominion.ui.noAffix": [
    "Нет свойства",
    "No affix"
  ],
  "dominion.ui.noProperty": [
    "Без свойства",
    "No affix"
  ],
  "dominion.ui.cleared": [
    "Пройдено",
    "Cleared"
  ],
  "dominion.ui.defeated": [
    "Побеждён",
    "Defeated"
  ],
  "dominion.ui.availableLand": [
    "Доступно",
    "Available"
  ],
  "dominion.ui.availableLord": [
    "Доступен",
    "Available"
  ],
  "dominion.ui.lockedLand": [
    "Закрыто",
    "Locked"
  ],
  "dominion.ui.lockedLord": [
    "Закрыт",
    "Locked"
  ],
  "dominion.ui.prevTier": [
    "Предыдущая ступень",
    "Previous tier"
  ],
  "dominion.ui.nextTier": [
    "Следующая ступень",
    "Next tier"
  ],
  "dominion.ui.lands": [
    "Земли",
    "Lands"
  ],
  "dominion.ui.pantheon": [
    "Пантеон",
    "Pantheon"
  ],
  "dominion.ui.abyss": [
    "Бездна",
    "Abyss"
  ],
  "dominion.ui.awakening": [
    "Пробуждение",
    "Awakening"
  ],
  "dominion.ui.landSubtitle": [
    "Региональные испытания",
    "Regional trials"
  ],
  "dominion.ui.lordSubtitle": [
    "Вызов Владыкам",
    "Challenge the Lords"
  ],
  "dominion.ui.abyssSubtitle": [
    "Бесконечные этажи",
    "Endless floors"
  ],
  "dominion.ui.awakeSubtitle": [
    "Свойства экипировки",
    "Gear affixes"
  ],
  "dominion.ui.previousLords": [
    "Победи шесть Владык предыдущей ступени.",
    "Defeat all six Lords of the previous tier."
  ],
  "dominion.ui.previousLandTier": [
    "Пройди эту землю на предыдущей ступени.",
    "Clear this land on the previous tier."
  ],
  "dominion.ui.previousLand": [
    "Пройди предыдущую землю этой ступени.",
    "Clear the previous land in this tier."
  ],
  "dominion.ui.stopAutoHunt": [
    "Останови автоматическую охоту.",
    "Stop auto-hunt."
  ],
  "dominion.ui.repeat": [
    "Повторить",
    "Repeat"
  ],
  "dominion.ui.fight": [
    "В бой",
    "Fight"
  ],
  "dominion.ui.elite": [
    "Элита",
    "Elite"
  ],
  "dominion.ui.repeatFight": [
    "Повторить бой",
    "Repeat battle"
  ],
  "dominion.ui.enter": [
    "Войти",
    "Enter"
  ],
  "dominion.ui.huntElite": [
    "Охота на элиту",
    "Hunt elite"
  ],
  "dominion.ui.retryLord": [
    "Вызвать снова",
    "Challenge again"
  ],
  "dominion.ui.fightLord": [
    "Вызвать Владыку",
    "Challenge the Lord"
  ],
  "dominion.ui.boss": [
    "Босс",
    "Boss"
  ],
  "dominion.ui.trial": [
    "Испытание",
    "Trial"
  ],
  "dominion.ui.allRewards": [
    "Все награды достигнуты",
    "All rewards earned"
  ],
  "dominion.ui.continueTrial": [
    "Продолжить испытание",
    "Continue trial"
  ],
  "dominion.ui.startTrial": [
    "Начать испытание",
    "Start trial"
  ],
  "dominion.ui.abyss25": [
    "Искатель бездны",
    "Abyss Seeker"
  ],
  "dominion.ui.abyss50": [
    "Страж глубин",
    "Guardian of the Depths"
  ],
  "dominion.ui.abyss100": [
    "Покоритель Бездны",
    "Abyss Conqueror"
  ],
  "dominion.ui.petGear": [
    "Экипировка питомца",
    "Pet gear"
  ],
  "dominion.ui.heroGear": [
    "Экипировка героя",
    "Hero gear"
  ],
  "dominion.ui.currentAffix": [
    "Текущее свойство",
    "Current affix"
  ],
  "dominion.ui.selectedAffix": [
    "Выбрано",
    "Selected"
  ],
  "dominion.ui.eternity": [
    "Вечность",
    "Eternity"
  ],
  "dominion.ui.sharedAffix": [
    "Одинаковые предметы питомцев делят свойство. Защита действует у основного спутника. ",
    "Identical pet gear shares the affix. Defense applies to the primary pet. "
  ],
  "dominion.ui.combatOnly": [
    "Эффект действует только в боях Вечности. ",
    "Applies in Eternity battles only. "
  ],
  "dominion.ui.chooseAffix": [
    "Выбери свойство",
    "Choose an affix"
  ],
  "dominion.ui.landsTitle": [
    "Земли Вечности",
    "Lands of Eternity"
  ],
  "dominion.ui.backToList": [
    "Назад к списку",
    "Back to list"
  ],
  "dominion.ui.backToLords": [
    "К Владыкам Вечности",
    "Back to Lords of Eternity"
  ],
  "dominion.ui.lords": [
    "Владыки Вечности",
    "Lords of Eternity"
  ],
  "dominion.guide.max": [
    "{level}-й уровень: путь к Владыкам",
    "Level {level}: the road to the Lords"
  ],
  "dominion.guide.open": [
    "Владыки Вечности открыты",
    "Lords of Eternity unlocked"
  ],
  "dominion.guide.trial": [
    "Пройди «Испытание вечности», чтобы открыть Земли и Владык.",
    "Complete the Trial of Eternity to unlock the Lands and the Lords."
  ],
  "dominion.guide.trialButton": [
    "К Испытанию вечности",
    "Open the Trial of Eternity"
  ],
  "dominion.guide.key": [
    "Победи босса подземелья «{dungeon}» и получи ключ к Испытанию вечности.",
    "Defeat the boss of {dungeon} to get the key to the Trial of Eternity."
  ],
  "dominion.guide.keyButton": [
    "К подземелью за ключом",
    "Open the key dungeon"
  ],
  "dominion.guide.boss": [
    "Продолжи основной путь: победи «{boss}». Это откроет дорогу к Испытанию вечности.",
    "Continue the campaign: defeat {boss} to advance toward the Trial of Eternity."
  ],
  "dominion.guide.campaign": [
    "Открой последний регион на карте, чтобы добраться до Испытания вечности.",
    "Unlock the final region on the map to reach the Trial of Eternity."
  ],
  "dominion.guide.mapButton": [
    "Открыть карту",
    "Open the map"
  ],
  "dominion.guide.land": [
    "Пройди первые две Земли Вечности. Тогда в Пантеоне станет доступен первый Владыка.",
    "Clear the first two Lands of Eternity to unlock the first Lord in the Pantheon."
  ],
  "dominion.guide.landButton": [
    "К бою: {land}",
    "Open encounter: {land}"
  ],
  "dominion.guide.lord": [
    "Первый Владыка, Пожиратель душ, доступен в Пантеоне.",
    "The first Lord, the Soul Devourer, is available in the Pantheon."
  ],
  "dominion.guide.lordButton": [
    "К Пожирателю душ",
    "Open the Soul Devourer"
  ],
  "dominion.guide.next": [
    "Следующий шаг к Владыкам",
    "Next step toward the Lords"
  ],
  "dominion.guide.nextLand": [
    "Пройди Земли по порядку до «{land}». Это откроет следующий бой: {name}.",
    "Clear the Lands in order through {land} to unlock the next fight: {name}."
  ],
  "dominion.guide.nextLord": [
    "Следующий Владыка доступен в Пантеоне: {name}.",
    "The next Lord is available in the Pantheon: {name}."
  ],
  "dominion.guide.nextLordButton": [
    "К Владыке: {name}",
    "Open encounter: {name}"
  ],
  "dominion.guide.abyssTitle": [
    "Бездна открыта",
    "Abyss unlocked"
  ],
  "dominion.guide.abyss": [
    "Ты победил всех шестерых Владык первой ступени. Можно войти в Бездну или начать вторую ступень Земель.",
    "You defeated all six Tier I Lords. You can enter the Abyss or start Tier II of the Lands."
  ],
  "dominion.guide.abyssButton": [
    "К первому этажу Бездны",
    "Open the first floor of the Abyss"
  ],
  "dominion.ui.endgameZones": [
    "Эндгейм · Земли, Пантеон, Бездна",
    "Endgame · Lands, Pantheon, Abyss"
  ],
  "dominion.ui.eternityTrial": [
    "Пройди Испытание вечности",
    "Complete the Trial of Eternity"
  ],
  "dominion.ui.defense": [
    "Защита {value}%",
    "Defense {value}%"
  ],
  "dominion.ui.tierStats": [
    "Ст. {tier} · {cleared}/{total}",
    "Tier {tier} · {cleared}/{total}"
  ],
  "dominion.ui.record": [
    "Рекорд {floor}",
    "Best {floor}"
  ],
  "dominion.ui.landInfo": [
    "Условия и награды: {name}",
    "Requirements and rewards: {name}"
  ],
  "dominion.ui.landNumber": [
    " · Земля {number}",
    " · Land {number}"
  ],
  "dominion.ui.rewardGold": ["Золото +{n}","Gold +{n}"],
  "dominion.ui.rewardJp": ["JP +{n}","JP +{n}"],
  "dominion.ui.gearChance": ["Шанс предмета: {n}%","Gear chance: {n}%"],
  "dominion.ui.repeatChance": ["Повторно: {n}%","Repeat: {n}%"],
  "dominion.ui.possibleItems": ["Возможные предметы ({n})","Possible items ({n})"],
  "dominion.ui.gearLevel": ["ур. {n}","Lv. {n}"],
  "dominion.ui.randomQuality": ["Редкость и свойства предмета определяются при выпадении.","Item rarity and properties are rolled on drop."],
  "dominion.ui.eliteRewards": ["Награды элиты","Elite rewards"],
  "dominion.ui.requiredLand": [
    "Пройди «{name}» на ступени {tier}.",
    "Clear {name} on Tier {tier}."
  ],
  "dominion.ui.nextReward": [
    "До награды: этаж {floor}",
    "Next reward: floor {floor}"
  ],
  "dominion.ui.rewardProgress": [
    "Прогресс до ближайшей награды",
    "Progress toward the next reward"
  ],
  "dominion.ui.replace": [
    "Заменить за 5 кубов",
    "Replace for 5 cubes"
  ],
  "dominion.ui.awaken": [
    "Пробудить за 5 кубов",
    "Awaken for 5 cubes"
  ],
  "rift.ui.dungeonCleared": [
    "Пройдено",
    "Cleared"
  ],
  "rift.ui.dungeonCurrent": [
    "Текущая",
    "Current"
  ],
  "rift.ui.dungeonUpcoming": [
    "Впереди",
    "Ahead"
  ],
  "rift.ui.dungeonRoom": [
    "Комната {number}: {enemy}, {state}",
    "Room {number}: {enemy}, {state}"
  ],
  "rift.ui.dungeonBoss": [
    "Босс · ",
    "Boss · "
  ],
  "rift.ui.dungeonFinal": [
    "Финальная битва",
    "Final battle"
  ],
  "rift.ui.dungeonNext": [
    "Следующий противник",
    "Next enemy"
  ],
  "rift.ui.dungeonAtk": [
    " · АТК ",
    " · ATK "
  ],
  "rift.ui.potionCount": [
    " Зелье · {count}",
    " Potion · {count}"
  ],
  "rift.ui.worldShortcuts": [
    "Быстрые разделы мира",
    "World shortcuts"
  ],
  "bestiary.ui.hiddenDungeon": [
    " · Скрытое",
    " · Hidden"
  ],
  "bestiary.ui.closed": [
    "Закрыто",
    "Locked"
  ],
  "bestiary.ui.dungeonBoss": [
    "{rooms} комн. · Босс: {boss}",
    "{rooms} rooms · Boss: {boss}"
  ],
  "bestiary.ui.dungeonEnter": [
    "Подробнее и вход",
    "Details and entry"
  ],
  "bestiary.ui.dungeonLock": [
    "Условия открытия",
    "Unlock requirements"
  ],
  "bestiary.ui.keyFrom": [
    "Ключ: {name}",
    "Key: {name}"
  ],
  "bestiary.ui.keySpent": [
    " Ключ расходуется при входе.",
    " The key is consumed on entry."
  ],
  "specialDungeon.keyReward": [
    "Ключ за прохождение",
    "Clear reward: key for"
  ],
  "specialDungeon.keyCost": [
    "На каждый вход тратится 1 ключ. При выходе или поражении он не возвращается.",
    "Each entry costs 1 key. Leaving or losing does not refund it."
  ],
  "specialDungeon.possibleLoot": [
    "Может выпасть с босса",
    "Possible boss drop"
  ],
  "specialDungeon.unlocks": [
    "Открывает",
    "Unlocks"
  ],
  "specialDungeon.trialUnlock": [
    "{name}: пройди испытание и достигни ур. {level}",
    "{name}: clear the Trial and reach Lv. {level}"
  ],
  "bestiary.ui.petCard": [
    " · Карта",
    " · Pet card"
  ],
  "bestiary.ui.beat": [
    " · Побеждён",
    " · Defeated"
  ],
  "bestiary.ui.local": [
    "Область",
    "Region"
  ],
  "bestiary.ui.dungeons": [
    "Подзем.",
    "Dungeons"
  ],
  "bestiary.ui.bossDefeated": [
    "Босс · побеждён",
    "Boss · defeated"
  ],
  "bestiary.ui.bossUndefeated": [
    "Босс · победа не зарегистрирована",
    "Boss · undefeated"
  ],
  "bestiary.ui.tameable": [
    "Приручаемый",
    "Tameable"
  ],
  "bestiary.ui.normal": [
    "Обычный",
    "Normal"
  ],
  "bestiary.ui.defResist": [
    "защита и сопротивление",
    "defense and resistance"
  ],
  "inventory.ui.shortAttackSpeed": [
    "Скор. атаки",
    "Attack speed"
  ],
  "worldBoss.log.start": ["Испытание мирового босса","World boss challenge"],
  "worldBoss.log.end": ["Испытание завершено","Challenge complete"],
  "inventory.ui.shortCastSpeed": [
    "Скор. колдовства",
    "Cast speed"
  ],
  "inventory.ui.baseBreakdown": [
    "База",
    "Base"
  ],
  "inventory.ui.petPower": [
    "Сила питомцев",
    "Pet power"
  ],
  "inventory.ui.manaRegen": [
    "MP в секунду",
    "MP per second"
  ],
  "inventory.ui.skillHealing": [
    "Лечение навыками",
    "Skill healing"
  ],
  "inventory.ui.criticalChance": [
    "Шанс крита",
    "Crit chance"
  ],
  "inventory.ui.criticalPower": [
    "Сила крита",
    "Crit damage"
  ],
  "inventory.ui.eliteSource": [
    "Элитные враги",
    "Elite enemies"
  ],
  "inventory.ui.effectBroken": [
    "Не действует: предмет повреждён.",
    "Inactive while the item is broken."
  ],
  "inventory.ui.effectLevel": [
    "Недостаточный уровень.",
    "Requires a higher level."
  ],
  "inventory.ui.effectWorn": [
    "При экипировке. Заточка не усиливает эффект.",
    "Active while equipped. Enhancement does not increase the effect."
  ],
  "inventory.ui.noUniqueEffect": [
    "Нет уникального эффекта",
    "No unique effect"
  ]
};
  const languages=['ru','en'];
  const normalize=value=>{const code=String(value||'').trim().toLowerCase().split(/[-_]/)[0];return languages.includes(code)?code:null;};
  const dictionaries=Object.freeze(Object.fromEntries(languages.map((lang,i)=>[lang,Object.freeze(Object.fromEntries(Object.entries(PAIRS).map(([key,row])=>[key,row[i]])))])));
  const placeholders=text=>[...text.matchAll(/\{([a-zA-Z][\w]*)\}/g)].map(m=>m[1]).sort();
  // Render saved Russian system messages without changing saves or combat rules.
  const messageKeys=new Map([["Сохранение недоступно. Обнови страницу.","message.0"],["Покупка или продажа недоступна.","message.1"],["Не удалось сохранить сделку. Изменения отменены.","message.2"],["Офлайн-охота остановлена","message.3"],["Не удалось сохранить остановку. Не закрывай игру.","message.4"],["Свойство пробуждено","message.5"],["Пробуждение недоступно","message.6"],["Проверь здоровье, добычу и условия входа","message.7"],["Встреча принята","message.8"],["Встреча пропущена","message.9"],["Освободи ячейку инвентаря.","message.10"],["Предложение изменилось. Проверь цену.","message.13"],["Товар куплен","message.14"],["Лот выставлен","message.15"],["Лот возвращён","message.16"],["Выручка получена","message.17"],["Ресурсы перемещены","message.18"],["Обмен выполнен","message.19"],["Герой восстановлен","message.20"],["Выбранная карта или приручение недоступны.","message.21"],["Контракт принят","message.22"],["Награда получена","message.23"],["Оплата получена","message.24"],["Покупка совершена","message.25"],["Покупка недоступна.","message.26"],["Предмет продан","message.27"],["Предмет разобран","message.28"],["Свойство изменено","message.29"],["Заточка перенесена","message.30"],["Камень создан","message.31"],["Камни обменяны","message.32"],["Предмет улучшен","message.33"],["Предмет восстановлен","message.34"],["Камень установлен","message.35"],["Уровень профессии повышен","message.36"],["Пассивный навык улучшен","message.37"],["Талант улучшен","message.38"],["Таланты сброшены","message.39"],["Навык улучшен","message.40"],["Сначала заверши бой или останови офлайн-охоту.","message.41"],["Аура изменена","message.42"],["Получен сундук стихий","message.43"],["Защита питомца изменена","message.44"],["Питомец отпущен","message.45"],["Профиль обновлён в другом окне. Открой игру заново.","message.46"],["Изменение не сохранено. Ресурсы возвращены.","message.47"],["Не удалось подтвердить сохранение.","message.48"],["Награда недоступна. Проверь условия и место в сумке.","message.49"],["Сохранение занято. Повтори попытку.","message.50"],["Не удалось сохранить. Золото и свойства не изменены.","message.51"],["Результат сохранён","message.52"],["Сохранение разлома недоступно. Обнови страницу.","message.53"],["Не удалось проверить сохранение. Освободи место и открой игру снова.","message.54"],["Не удалось сохранить чат.","message.55"],["Сохранение недоступно.","message.56"],["Не удалось сохранить поединок.","message.57"],["Титул изменён","message.59"],["Инвентарь заполнен: добыча продана.","log.0"],["Ценная добыча сохранена отдельно. Освободи место в сумке.","log.1"],["Неудача. Предмет сохранён.","log.2"],["Объединение карт не удалось.","log.3"],["Тяжёлая атака прервана!","log.4"],["Боевой разгон","log.5"],["Неудача. Донор сохранён.","log.6"],["Неудача. Донор израсходован.","log.7"],["Дубликат карты максимального ранга продан.","log.8"],["Ты отступил в лагерь.","log.9"],["Комната очищена. Можно перейти дальше.","log.10"],["Найден ключ скрытого подземелья.","log.11"],["Промах героя","log.12"],["Уклонение от атаки","log.13"],["Вторая жизнь: реликвия спасла от смертельного удара","log.14"],["Сокровищница добавлена к итоговой добыче","log.15"],["Из разлома выходит второй противник","log.16"],["Добыча: зелье","log.17"],["Добыча: куб заточки","log.18"],["Получены кристаллы","log.19"],["Приручение не удалось. Карта сохранена.","log.20"],["Приручение не удалось. Карта израсходована.","log.21"],["Добыча: куб защиты","log.22"],["Добыча: куб навыков","log.23"],["Усилитель добычи: дополнительный куб атаки","log.24"],["Редкая добыча: бонус золота и куб навыков","log.25"],["Босс готовит тяжёлую атаку!","log.26"],["Враг готовит тяжёлую атаку!","log.extra.dungeonHeavy"],["Забери ценную добычу","log.27"],["Низкое здоровье","log.28"],["Мало маны","log.29"],["Зелья закончились","log.30"],["Инвентарь заполнен","log.31"],["Обнаружена случайная встреча","log.32"],["Не удалось начать бой","log.33"],["Поражение","log.34"],["Засада","log.71"],["Железный покров","log.72"],["Морозный покров","log.73"],["Звёздный импульс","log.74"],["Пикирование","log.75"],["Рунный барьер","log.76"],["Благословение","log.77"],["Дыхание древних","log.78"],["Выбери доступного обычного противника","log.extra.0"],["Сначала выйди из подземелья","log.extra.1"],["Сначала заверши текущий бой","log.extra.2"],["Восстанови здоровье","log.extra.3"],["Получены кристаллы шопа","log.extra.4"]]);
  for(const [key,[ru]] of Object.entries(PAIRS))if(key.startsWith('rift.log.')||key.startsWith('worldBoss.log.'))messageKeys.set(ru,key);
  const messagePrefixes=[["Добыча: камень разлома «","log.53"],["Автоохота остановлена: ","log.51"],["Фильтр добычи: продано ","log.52"],["Разобрано предметов: ","message.12"],["Зачарование питомца: ","log.42"],["Подземелье пройдено: ","log.50"],["Награда за задание: ","log.45"],["Приручение успешно: ","log.64"],["Продано предметов: ","message.11"],["Предмет повреждён: ","log.36"],["Уровень профессии: ","log.38"],["Задание выполнено: ","log.44"],["Случайная встреча: ","log.59"],["Редкий противник: ","log.60"],["Критический удар: ","log.66"],["Получено наград: ","message.58"],["Добыча получена: ","log.35"],["Новая профессия: ","log.39"],["Питомец отпущен: ","log.41"],["Аукцион: продано ","log.70"],["Специализация: ","log.40"],["Получен титул: ","log.43"],["Открыт разлом «","log.54"],["Порча разлома: ","log.55"],["Разлом закрыт: ","log.57"],["Новый уровень: ","log.58"],["Тяжёлая атака: ","log.67"],["Пустая карта: ","log.63"],["Карта навыка: ","log.65"],["Карта босса: ","log.48"],["Тройной укус ","log.69"],["Приручение: ","log.61"],["Подготовка: ","log.68"],["Спутники · ","log.56"],["Дубликат: ","log.47"],["Добыча: ","log.46"],["Карта ","log.37"],["Вход: ","log.49"],["Бой: ","log.62"]];
  const messageNames=new Map(Object.entries(PAIRS).filter(([key])=>/\.(?:name)$/.test(key)).map(([key,[ru,en]])=>[ru,en]));
  function translateMessage(value,locale,t){
    if(locale==='ru'||typeof value!=='string')return value;
    const name=value=>{
      if(messageNames.has(value))return messageNames.get(value);
      if(messageKeys.has(value))return t(messageKeys.get(value));
      const n=value.match(/^(.*?)(\s+\+\d+|[!».])$/);
      return n&&messageNames.has(n[1])?messageNames.get(n[1])+n[2].replace('»','”'):value;
    };
    const exact=messageKeys.get(value);if(exact)return t(exact);
    let m;
    if((m=value.match(/^Победа: \+(\d+) EXP, \+(\d+) JP, \+(\d+) золота$/)))return t('log.template.victory',{xp:m[1],jp:m[2],gold:m[3]});
    if((m=value.match(/^Поражение\. Возвращение в лагерь\. Потеря: (\d+) золота\.$/)))return t('log.template.defeat',{gold:m[1]});
    if((m=value.match(/^(.*): уровень (\d+)$/)))return t('log.template.petLevel',{name:name(m[1]),level:m[2]});
    if((m=value.match(/^(.*): эволюция (\d+), бонус JP \+(\d+)$/)))return t('log.template.petEvolution',{name:name(m[1]),stage:m[2],jp:m[3]});
    if((m=value.match(/^Аукцион: продано (.*) за (\d+) золота после налога\.$/)))return t('log.template.auction',{name:name(m[1]),gold:m[2]});
    if((m=value.match(/^(.*) · дубликат разобран: \+(\d+) пыли$/)))return t('log.template.duplicate',{name:name(m[1]),n:m[2]});
    if((m=value.match(/^(.*) · дубликат продан: \+(\d+) золота$/)))return t('log.template.soldDuplicate',{name:name(m[1]),n:m[2]});
    if((m=value.match(/^(.*): награда получена$/)))return t('log.template.reward',{name:name(m[1])});
    if((m=value.match(/^(.*) скрылся$/)))return t('log.template.escaped',{name:name(m[1])});
    if((m=value.match(/^(.*) в разломе$/)))return t('log.template.riftResult',{status:name(m[1])});
    if((m=value.match(/^(.*): фаза (\d+)$/)))return t('log.template.phase',{name:name(m[1]),n:m[2]});
    if((m=value.match(/^(.*) · ранг (\d+)$/)))return t('log.template.rank',{name:name(m[1]),n:m[2]});
    for(const [prefix,key] of messagePrefixes)if(value.startsWith(prefix)){
      let rest=value.slice(prefix.length);
      const n=rest.match(/^([\d.]+) урона$/);if(n)rest=n[1]+' damage';
      const r=rest.match(/^(.*) · ранг (\d+)$/);if(r)rest=t('log.template.rank',{name:name(r[1]),n:r[2]});
      else rest=name(rest);
      if(prefix.endsWith('«'))rest=rest.replace(/»$/,'”');
      return t(key)+rest;
    }
    if((m=value.match(/^(.*?)\s*:\s*(\d+) урона$/)))return t('log.template.damage',{name:name(m[1]),damage:m[2]});
    return name(value);
  }
  // Match known virtual dialogue in existing saves without rewriting chat history.
  const chatLineKeys=new Map(Object.entries(PAIRS)
    .filter(([key])=>/^chat\.(?:ambient\.|reply\.|script\.|notice\.|followup\.|voice\.|social\.|activity\.|story\.\d+\.line\.)/.test(key))
    .map(([key,[ru]])=>[ru,key]));
  const chatStyles=Object.entries(PAIRS).filter(([key])=>key.startsWith('chat.style.'));
  const chatPrefixes=Object.entries(PAIRS).filter(([key])=>key.startsWith('chat.prefix.'));
  // Match localized text at display time so older saves keep their original chat rows.
  const chatLabels=new Map(Object.entries(PAIRS)
    .filter(([key])=>/^chat\.ui\.(?:topic|relationship)\./.test(key))
    .map(([key,[ru]])=>[ru,key]));
  const escapeRegex=text=>text.replace(/[.*+?^\x24{}()|[\]\\]/g,'\\$&');
  const reactionPatterns=Object.entries(PAIRS)
    .filter(([key])=>key.startsWith('chat.reaction.'))
    .map(([key,[ru]])=>{
      const pattern=ru.split(/(\{hero\}|\{detail\})/).map(part=>{
        if(part==='{hero}')return '(?<hero>.+?)';
        if(part==='{detail}')return '(?<detail>.+?)';
        return escapeRegex(part);
      }).join('');
      return [key,new RegExp('^'+pattern+'$','u')];
    });
  const detailLabels=new Map([
    ['сохранён','chat.detail.tailSaved'],
    ['повреждён','chat.detail.tailBroken'],
    ...Object.entries(PAIRS).filter(([key])=>/^rarity\.\d+\.name$/.test(key))
      .map(([key,[ru]])=>[ru,key])
  ]);
  function translateReactionDetail(detail,key,t){
    if(key.startsWith('chat.reaction.level.'))return detail.replace(/^(\d+) уровень$/u,'$1');
    const card=detail.match(/^карта (.+)$/u);
    if(card)return t('chat.detail.card',{name:translateMessage(card[1],'en',t)});
    const stone=detail.match(/^камень разлома «(.+)»$/u);
    if(stone)return t('chat.detail.rift',{name:translateMessage(stone[1],'en',t)});
    const annotated=detail.match(/^(.+) \(([^()]+)\)$/u);
    if(annotated&&detailLabels.has(annotated[2])){
      return translateMessage(annotated[1],'en',t)+' ('+t(detailLabels.get(annotated[2]))+')';
    }
    return translateMessage(detail,'en',t);
  }
  function translateChatReaction(value,t){
    for(const [key,pattern] of reactionPatterns){
      const match=pattern.exec(value);
      if(!match)continue;
      const {hero,detail}=match.groups;
      return t(key,{hero,detail:translateReactionDetail(detail,key,t)});
    }
    return value;
  }
  function translateChatLine(value,language,t){
    if(language==='ru'||typeof value!=='string')return value;
    const known=value=>chatLineKeys.get(value);
    const translateCore=line=>{
      const direct=known(line);
      if(direct)return t(direct);
      if(line.endsWith('.')&&known(line.slice(0,-1)))return t(known(line.slice(0,-1)))+'.';
      for(const [suffixKey,[suffix]] of chatStyles){
        if(!line.endsWith(suffix))continue;
        const base=known(line.slice(0,-suffix.length));
        if(base)return t(base)+t(suffixKey);
      }
    };
    const direct=translateCore(value);
    if(direct!==undefined)return direct;
    let rest=value,leading='';
    // A reply can have one recollection followed by one conversational prefix.
    for(let i=0;i<2;i++){
      const prefix=chatPrefixes.find(([, [text]])=>rest.startsWith(text));
      if(!prefix)break;
      leading+=t(prefix[0]);
      rest=rest.slice(prefix[1][0].length);
      const translated=translateCore(rest);
      if(translated!==undefined)return leading+translated;
    }
    return translateChatReaction(value,t);
  }
  function create({storage,systemLanguage,platformLanguage,document:doc}={}){
    let explicit=null;
    try{explicit=normalize(storage?.getItem(KEY));}catch{}
    let language=explicit||normalize(platformLanguage)||normalize(systemLanguage)||'ru';
    const listeners=new Set();
    function t(key,values={}){
      const template=dictionaries[language][key];
      if(!Object.hasOwn(dictionaries[language],key))throw Error('Missing locale key: '+key);
      return template.replace(/\{([a-zA-Z][\w]*)\}/g,(_,name)=>{
        if(!Object.hasOwn(values,name))throw Error('Missing locale parameter: '+key+'.'+name);
        return String(values[name]);
      });
    }
    function applyDocument(){
      if(!doc)return;
      doc.documentElement.lang=language;
      // Keep the portal's static <p>release · subtitle</p> and <title> contract.
      if(doc.getElementById('pwa-status')){
        doc.title=t('app.title');const patch=doc.querySelector('main > p:first-of-type');if(patch)patch.textContent=t('app.patch');
      }else if(doc.getElementById('app'))doc.title=t('app.gameTitle');
      for(const node of doc.querySelectorAll('[data-los-text]'))node.textContent=t(node.getAttribute('data-los-text'));
      for(const node of doc.querySelectorAll('[data-los-label]'))node.setAttribute('aria-label',t(node.getAttribute('data-los-label')));
      for(const node of doc.querySelectorAll('select[data-los-language]'))node.value=language;
      for(const node of doc.querySelectorAll('[data-los-preview]'))node.hidden=language==='ru';
    }
    function change(next){
      const prior=language;
      language=next;applyDocument();
      if(prior!==next)for(const listener of listeners)listener(language,prior);
      return language;
    }
    function setLanguage(value){
      const next=normalize(value);if(!next)return language;
      explicit=next;
      try{storage?.setItem(KEY,next);}catch{}
      return change(next);
    }
    function applyPlatformLanguage(value){
      if(explicit)return language;
      return change(normalize(value)||normalize(systemLanguage)||'ru');
    }
    function control(){
      return '<div class="los-language-pref"><label class="world-setting"><span>'+t('language.label')+'</span><select data-los-language aria-label="'+t('language.label')+'"><option value="ru"'+(language==='ru'?' selected':'')+'>Русский</option><option value="en"'+(language==='en'?' selected':'')+'>English</option></select></label>'+(language==='en'?'<small>'+t('language.preview')+'</small>':'')+'</div>';
    }
    if(doc)doc.addEventListener('change',event=>{
      if(event.target?.matches('select[data-los-language]'))event.target.value=setLanguage(event.target.value);
    });
    applyDocument();
    return Object.freeze({get language(){return language;},setLanguage,applyPlatformLanguage,t,control,applyDocument,
      message:value=>translateMessage(value,language,t),
      chatLine:value=>translateChatLine(value,language,t),
      chatLabel:value=>chatLabels.has(value)?t(chatLabels.get(value)):value,
      formatNumber:(value,options)=>new Intl.NumberFormat(language,options).format(value),
      pluralCategory:(value,options)=>new Intl.PluralRules(language,options).select(value),
      subscribe(listener){listeners.add(listener);return()=>listeners.delete(listener);}});
  }
  const api=Object.freeze({KEY,languages:Object.freeze(languages),dictionaries,normalize,placeholders,create});
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
  if(root.document){
    let storage;try{storage=root.localStorage;}catch{}
    root.LosI18n=create({storage,systemLanguage:root.navigator?.language,document:root.document});
  }
})(globalThis);
