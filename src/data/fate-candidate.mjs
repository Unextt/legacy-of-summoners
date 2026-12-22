// FATE.1 — candidate catalog, pure selection and source policy.
// rules
// Percentages, sources and tiers are candidates, not approved balance.
const FateEffects=Object.freeze({
  "lowHpLeech": "Вампиризм при HP героя ниже 35%; ограничение лечения от фактического урона",
  "burnDamage": "Урон героя по горящей цели",
  "frostDamage": "Урон героя по замедленной цели",
  "lowMpDamage": "Урон навыков героя при MP ниже 35%",
  "bleedDamage": "Урон героя по кровоточащей цели",
  "interruptDamage": "Урон следующего собственного атакующего навыка после успешного прерывания тяжёлой атаки",
  "executeDamage": "Урон героя по цели ниже 30% HP",
  "petSkillDamage": "Урон активного навыка питомца",
  "lowHpDamage": "Урон героя при HP ниже 35%",
  "bossSkillDamage": "Урон навыков героя боссу",
  "longFightDamage": "Урон героя после 20 секунд боя",
  "highMpDamage": "Урон навыков героя при MP выше 80%",
  "lowHpGuard": "Снижение входящего урона при HP ниже 35%",
  "healReceived": "Полученное героем активное лечение от навыков и зелья, кроме Поглощения, без перелечения",
  "shieldReceived": "Размер нового щита, без умножения существующего",
  "lowMpRegen": "Восстановление MP при MP ниже 35%",
  "emergencyWard": "Щит от максимального HP при первом пересечении 25% HP за бой",
  "magicGuard": "Снижение входящего магического урона",
  "telegraphGuard": "Снижение урона подготовленной атаки",
  "longFightGuard": "Снижение входящего урона после 20 секунд боя",
  "bossGuard": "Снижение входящего урона босса",
  "highHpDamage": "Урон героя при HP выше 80%",
  "evadeDamage": "Урон следующего собственного попадания после уклонения",
  "seriesEcho": "Каждый третий успешный обычный удар героя усилен, без дополнительного срабатывания навыков",
  "dualPetDamage": "Урон второго призванного питомца при двух активных призывах",
  "petHighHpDamage": "Урон экипированного активного питомца при HP героя выше 80%",
  "petFrostDamage": "Урон питомца по замедленной морозом цели",
  "petHeal": "Размер лечения, совершённого экипированным питомцем",
  "petBleedDamage": "Урон питомца по кровоточащей цели",
  "petExecute": "Урон питомца по цели ниже 30% HP",
  "petWeakDamage": "Урон питомца по ослабленной цели",
  "petBurnDamage": "Урон питомца по горящей цели",
  "petTelegraphDamage": "Урон питомца при подготовке атаки противником",
  "petBossDamage": "Урон питомца боссу",
  "petLongFightDamage": "Урон питомца после 20 секунд боя",
  "petShield": "Размер нового щита от экипированного питомца",
  "petLowHpGuard": "Снижение урона герою при HP ниже 35%, пока питомец активен",
  "petMagicGuard": "Снижение магического урона герою, пока питомец активен",
  "petTelegraphGuard": "Снижение подготовленного удара герою, пока питомец активен",
  "petBossGuard": "Снижение урона босса герою, пока питомец активен",
  "petLongFightGuard": "Снижение урона герою после 20 секунд, пока питомец активен",
  "petDualDamage": "Урон экипированного питомца при двух активных призывах"
});
const FateCatalog=Object.freeze([
  {
    "id": "fate_hero_weapon_01",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок последней крови",
    "level": 15,
    "rarity": 4,
    "source": "elite",
    "effect": "lowHpLeech",
    "pct": 6,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_02",
    "owner": "hero",
    "slot": "weapon",
    "name": "Посох тлеющего знамения",
    "level": 25,
    "rarity": 4,
    "source": "dungeon",
    "effect": "burnDamage",
    "pct": 12,
    "form": "staff"
  },
  {
    "id": "fate_hero_weapon_03",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок ледяной клятвы",
    "level": 40,
    "rarity": 4,
    "source": "boss",
    "effect": "frostDamage",
    "pct": 8,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_04",
    "owner": "hero",
    "slot": "weapon",
    "name": "Посох нестабильности",
    "level": 50,
    "rarity": 4,
    "source": "rift",
    "effect": "lowMpDamage",
    "pct": 10,
    "form": "staff"
  },
  {
    "id": "fate_hero_weapon_05",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок глухого яда",
    "level": 60,
    "rarity": 4,
    "source": "elite",
    "effect": "bleedDamage",
    "pct": 9,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_06",
    "owner": "hero",
    "slot": "weapon",
    "name": "Жезл прерванного часа",
    "level": 75,
    "rarity": 4,
    "source": "dungeon",
    "effect": "interruptDamage",
    "pct": 10,
    "form": "staff"
  },
  {
    "id": "fate_hero_weapon_07",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок палача",
    "level": 90,
    "rarity": 4,
    "source": "boss",
    "effect": "executeDamage",
    "pct": 12,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_08",
    "owner": "hero",
    "slot": "weapon",
    "name": "Посох расколотых душ",
    "level": 100,
    "rarity": 4,
    "source": "rift",
    "effect": "petSkillDamage",
    "pct": 10,
    "form": "staff"
  },
  {
    "id": "fate_hero_weapon_09",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок багрового затмения",
    "level": 115,
    "rarity": 5,
    "source": "elite",
    "effect": "lowHpDamage",
    "pct": 12,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_10",
    "owner": "hero",
    "slot": "weapon",
    "name": "Жезл небесного разлома",
    "level": 125,
    "rarity": 5,
    "source": "dungeon",
    "effect": "bossSkillDamage",
    "pct": 10,
    "form": "staff"
  },
  {
    "id": "fate_hero_weapon_11",
    "owner": "hero",
    "slot": "weapon",
    "name": "Клинок безымянной войны",
    "level": 140,
    "rarity": 5,
    "source": "boss",
    "effect": "longFightDamage",
    "pct": 12,
    "form": "blade"
  },
  {
    "id": "fate_hero_weapon_12",
    "owner": "hero",
    "slot": "weapon",
    "name": "Посох последней звезды",
    "level": 150,
    "rarity": 5,
    "source": "rift",
    "effect": "highMpDamage",
    "pct": 12,
    "form": "staff"
  },
  {
    "id": "fate_hero_armor_01",
    "owner": "hero",
    "slot": "armor",
    "name": "Панцирь угасшего стража",
    "level": 15,
    "rarity": 4,
    "source": "dungeon",
    "effect": "lowHpGuard",
    "pct": 5
  },
  {
    "id": "fate_hero_armor_02",
    "owner": "hero",
    "slot": "armor",
    "name": "Одеяние тихого света",
    "level": 25,
    "rarity": 4,
    "source": "boss",
    "effect": "healReceived",
    "pct": 6
  },
  {
    "id": "fate_hero_armor_03",
    "owner": "hero",
    "slot": "armor",
    "name": "Доспех стеклянного рыцаря",
    "level": 40,
    "rarity": 4,
    "source": "elite",
    "effect": "shieldReceived",
    "pct": 8
  },
  {
    "id": "fate_hero_armor_04",
    "owner": "hero",
    "slot": "armor",
    "name": "Мантия лунной росы",
    "level": 50,
    "rarity": 4,
    "source": "elite",
    "effect": "lowMpRegen",
    "pct": 7
  },
  {
    "id": "fate_hero_armor_05",
    "owner": "hero",
    "slot": "armor",
    "name": "Доспех последнего бастиона",
    "level": 60,
    "rarity": 4,
    "source": "dungeon",
    "effect": "emergencyWard",
    "pct": 8
  },
  {
    "id": "fate_hero_armor_06",
    "owner": "hero",
    "slot": "armor",
    "name": "Одеяние пустых небес",
    "level": 75,
    "rarity": 4,
    "source": "boss",
    "effect": "magicGuard",
    "pct": 7
  },
  {
    "id": "fate_hero_armor_07",
    "owner": "hero",
    "slot": "armor",
    "name": "Латы непокорённого",
    "level": 90,
    "rarity": 4,
    "source": "rift",
    "effect": "telegraphGuard",
    "pct": 10
  },
  {
    "id": "fate_hero_armor_08",
    "owner": "hero",
    "slot": "armor",
    "name": "Мантия золотой печати",
    "level": 100,
    "rarity": 4,
    "source": "elite",
    "effect": "shieldReceived",
    "pct": 10
  },
  {
    "id": "fate_hero_armor_09",
    "owner": "hero",
    "slot": "armor",
    "name": "Панцирь вечного дозора",
    "level": 115,
    "rarity": 5,
    "source": "dungeon",
    "effect": "longFightGuard",
    "pct": 8
  },
  {
    "id": "fate_hero_armor_10",
    "owner": "hero",
    "slot": "armor",
    "name": "Одеяние безмолвия",
    "level": 125,
    "rarity": 5,
    "source": "boss",
    "effect": "bossGuard",
    "pct": 7
  },
  {
    "id": "fate_hero_armor_11",
    "owner": "hero",
    "slot": "armor",
    "name": "Латы разбитой короны",
    "level": 140,
    "rarity": 5,
    "source": "rift",
    "effect": "lowHpGuard",
    "pct": 9
  },
  {
    "id": "fate_hero_armor_12",
    "owner": "hero",
    "slot": "armor",
    "name": "Мантия ночного солнца",
    "level": 150,
    "rarity": 5,
    "source": "boss",
    "effect": "healReceived",
    "pct": 11
  },
  {
    "id": "fate_hero_head_01",
    "owner": "hero",
    "slot": "head",
    "name": "Венец ранней зари",
    "level": 15,
    "rarity": 4,
    "source": "boss",
    "effect": "highHpDamage",
    "pct": 5
  },
  {
    "id": "fate_hero_head_02",
    "owner": "hero",
    "slot": "head",
    "name": "Капюшон заклинателя искр",
    "level": 25,
    "rarity": 4,
    "source": "elite",
    "effect": "lowMpRegen",
    "pct": 6
  },
  {
    "id": "fate_hero_head_03",
    "owner": "hero",
    "slot": "head",
    "name": "Шлем дремлющей грозы",
    "level": 40,
    "rarity": 4,
    "source": "dungeon",
    "effect": "interruptDamage",
    "pct": 7
  },
  {
    "id": "fate_hero_head_04",
    "owner": "hero",
    "slot": "head",
    "name": "Маска охотника на призраков",
    "level": 50,
    "rarity": 4,
    "source": "dungeon",
    "effect": "bossSkillDamage",
    "pct": 7
  },
  {
    "id": "fate_hero_head_05",
    "owner": "hero",
    "slot": "head",
    "name": "Капюшон туманного шёпота",
    "level": 60,
    "rarity": 4,
    "source": "boss",
    "effect": "highMpDamage",
    "pct": 8
  },
  {
    "id": "fate_hero_head_06",
    "owner": "hero",
    "slot": "head",
    "name": "Венец пламенного пророка",
    "level": 75,
    "rarity": 4,
    "source": "rift",
    "effect": "burnDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_head_07",
    "owner": "hero",
    "slot": "head",
    "name": "Шлем хрустальной стражи",
    "level": 90,
    "rarity": 4,
    "source": "elite",
    "effect": "telegraphGuard",
    "pct": 8
  },
  {
    "id": "fate_hero_head_08",
    "owner": "hero",
    "slot": "head",
    "name": "Маска багрового провидца",
    "level": 100,
    "rarity": 4,
    "source": "dungeon",
    "effect": "lowHpDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_head_09",
    "owner": "hero",
    "slot": "head",
    "name": "Венец бездны",
    "level": 115,
    "rarity": 5,
    "source": "boss",
    "effect": "lowMpDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_head_10",
    "owner": "hero",
    "slot": "head",
    "name": "Капюшон седьмой тени",
    "level": 125,
    "rarity": 5,
    "source": "rift",
    "effect": "executeDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_head_11",
    "owner": "hero",
    "slot": "head",
    "name": "Шлем последнего судьи",
    "level": 140,
    "rarity": 5,
    "source": "elite",
    "effect": "longFightGuard",
    "pct": 9
  },
  {
    "id": "fate_hero_head_12",
    "owner": "hero",
    "slot": "head",
    "name": "Корона расколотых звёзд",
    "level": 150,
    "rarity": 5,
    "source": "dungeon",
    "effect": "bossSkillDamage",
    "pct": 12
  },
  {
    "id": "fate_hero_feet_01",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги пыльной тропы",
    "level": 15,
    "rarity": 4,
    "source": "elite",
    "effect": "highHpDamage",
    "pct": 5
  },
  {
    "id": "fate_hero_feet_02",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь морозного ветра",
    "level": 25,
    "rarity": 4,
    "source": "dungeon",
    "effect": "frostDamage",
    "pct": 6
  },
  {
    "id": "fate_hero_feet_03",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги пепельного следа",
    "level": 40,
    "rarity": 4,
    "source": "boss",
    "effect": "burnDamage",
    "pct": 7
  },
  {
    "id": "fate_hero_feet_04",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь невидимого охотника",
    "level": 50,
    "rarity": 4,
    "source": "boss",
    "effect": "evadeDamage",
    "pct": 8
  },
  {
    "id": "fate_hero_feet_05",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги стального маршала",
    "level": 60,
    "rarity": 4,
    "source": "rift",
    "effect": "telegraphGuard",
    "pct": 7
  },
  {
    "id": "fate_hero_feet_06",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь кровавой зари",
    "level": 75,
    "rarity": 4,
    "source": "elite",
    "effect": "bleedDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_feet_07",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги теневого странника",
    "level": 90,
    "rarity": 4,
    "source": "dungeon",
    "effect": "evadeDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_feet_08",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь грозовой вершины",
    "level": 100,
    "rarity": 4,
    "source": "boss",
    "effect": "interruptDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_feet_09",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги лунного скитальца",
    "level": 115,
    "rarity": 5,
    "source": "rift",
    "effect": "lowHpGuard",
    "pct": 8
  },
  {
    "id": "fate_hero_feet_10",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь сквозь пустоту",
    "level": 125,
    "rarity": 5,
    "source": "elite",
    "effect": "longFightDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_feet_11",
    "owner": "hero",
    "slot": "feet",
    "name": "Сапоги заката империй",
    "level": 140,
    "rarity": 5,
    "source": "dungeon",
    "effect": "executeDamage",
    "pct": 11
  },
  {
    "id": "fate_hero_feet_12",
    "owner": "hero",
    "slot": "feet",
    "name": "Поступь неугасимого",
    "level": 150,
    "rarity": 5,
    "source": "boss",
    "effect": "highHpDamage",
    "pct": 12
  },
  {
    "id": "fate_hero_ring_01",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень искры надежды",
    "level": 15,
    "rarity": 4,
    "source": "dungeon",
    "effect": "healReceived",
    "pct": 5
  },
  {
    "id": "fate_hero_ring_02",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо тихого грома",
    "level": 25,
    "rarity": 4,
    "source": "boss",
    "effect": "highMpDamage",
    "pct": 6
  },
  {
    "id": "fate_hero_ring_03",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень голодного духа",
    "level": 40,
    "rarity": 4,
    "source": "elite",
    "effect": "lowHpLeech",
    "pct": 7
  },
  {
    "id": "fate_hero_ring_04",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо белого пламени",
    "level": 50,
    "rarity": 4,
    "source": "rift",
    "effect": "burnDamage",
    "pct": 8
  },
  {
    "id": "fate_hero_ring_05",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень застывших слёз",
    "level": 60,
    "rarity": 4,
    "source": "elite",
    "effect": "frostDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_ring_06",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо узника бездны",
    "level": 75,
    "rarity": 4,
    "source": "dungeon",
    "effect": "lowMpDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_ring_07",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень алой охоты",
    "level": 90,
    "rarity": 4,
    "source": "boss",
    "effect": "bleedDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_ring_08",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо эха",
    "level": 100,
    "rarity": 4,
    "source": "rift",
    "effect": "seriesEcho",
    "pct": 12
  },
  {
    "id": "fate_hero_ring_09",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень двойной луны",
    "level": 115,
    "rarity": 5,
    "source": "elite",
    "effect": "petSkillDamage",
    "pct": 9
  },
  {
    "id": "fate_hero_ring_10",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо разбитой вечности",
    "level": 125,
    "rarity": 5,
    "source": "dungeon",
    "effect": "longFightDamage",
    "pct": 11
  },
  {
    "id": "fate_hero_ring_11",
    "owner": "hero",
    "slot": "ring",
    "name": "Перстень судного часа",
    "level": 140,
    "rarity": 5,
    "source": "boss",
    "effect": "executeDamage",
    "pct": 11
  },
  {
    "id": "fate_hero_ring_12",
    "owner": "hero",
    "slot": "ring",
    "name": "Кольцо последнего созвездия",
    "level": 150,
    "rarity": 5,
    "source": "rift",
    "effect": "bossSkillDamage",
    "pct": 12
  },
  {
    "id": "fate_hero_belt_01",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс странствующего целителя",
    "level": 15,
    "rarity": 4,
    "source": "boss",
    "effect": "healReceived",
    "pct": 5
  },
  {
    "id": "fate_hero_belt_02",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень стылого камня",
    "level": 25,
    "rarity": 4,
    "source": "elite",
    "effect": "magicGuard",
    "pct": 5
  },
  {
    "id": "fate_hero_belt_03",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс искателя теней",
    "level": 40,
    "rarity": 4,
    "source": "dungeon",
    "effect": "evadeDamage",
    "pct": 7
  },
  {
    "id": "fate_hero_belt_04",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень хранителя искры",
    "level": 50,
    "rarity": 4,
    "source": "elite",
    "effect": "lowMpRegen",
    "pct": 7
  },
  {
    "id": "fate_hero_belt_05",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс звериного завета",
    "level": 60,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petSkillDamage",
    "pct": 8
  },
  {
    "id": "fate_hero_belt_06",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень кровавого обета",
    "level": 75,
    "rarity": 4,
    "source": "boss",
    "effect": "lowHpLeech",
    "pct": 8
  },
  {
    "id": "fate_hero_belt_07",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс золотой цитадели",
    "level": 90,
    "rarity": 4,
    "source": "rift",
    "effect": "shieldReceived",
    "pct": 9
  },
  {
    "id": "fate_hero_belt_08",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень незримого щита",
    "level": 100,
    "rarity": 4,
    "source": "elite",
    "effect": "lowHpGuard",
    "pct": 8
  },
  {
    "id": "fate_hero_belt_09",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс охотника на титанов",
    "level": 115,
    "rarity": 5,
    "source": "dungeon",
    "effect": "bossSkillDamage",
    "pct": 10
  },
  {
    "id": "fate_hero_belt_10",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень последней надежды",
    "level": 125,
    "rarity": 5,
    "source": "boss",
    "effect": "emergencyWard",
    "pct": 10
  },
  {
    "id": "fate_hero_belt_11",
    "owner": "hero",
    "slot": "belt",
    "name": "Пояс покорителя разломов",
    "level": 140,
    "rarity": 5,
    "source": "rift",
    "effect": "longFightGuard",
    "pct": 9
  },
  {
    "id": "fate_hero_belt_12",
    "owner": "hero",
    "slot": "belt",
    "name": "Ремень двух судеб",
    "level": 150,
    "rarity": 5,
    "source": "boss",
    "effect": "dualPetDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_weapon_01",
    "owner": "pet",
    "slot": "weapon",
    "name": "Клыки серебряной ночи",
    "level": 15,
    "rarity": 4,
    "source": "elite",
    "effect": "petHighHpDamage",
    "pct": 6
  },
  {
    "id": "fate_pet_weapon_02",
    "owner": "pet",
    "slot": "weapon",
    "name": "Когти снежного следа",
    "level": 25,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petFrostDamage",
    "pct": 7
  },
  {
    "id": "fate_pet_weapon_03",
    "owner": "pet",
    "slot": "weapon",
    "name": "Жезл малого духа",
    "level": 40,
    "rarity": 4,
    "source": "boss",
    "effect": "petHeal",
    "pct": 7
  },
  {
    "id": "fate_pet_weapon_04",
    "owner": "pet",
    "slot": "weapon",
    "name": "Клыки кровавой луны",
    "level": 50,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petBleedDamage",
    "pct": 8
  },
  {
    "id": "fate_pet_weapon_05",
    "owner": "pet",
    "slot": "weapon",
    "name": "Когти лунного охотника",
    "level": 60,
    "rarity": 4,
    "source": "boss",
    "effect": "petExecute",
    "pct": 9
  },
  {
    "id": "fate_pet_weapon_06",
    "owner": "pet",
    "slot": "weapon",
    "name": "Жезл болотной грозы",
    "level": 75,
    "rarity": 4,
    "source": "rift",
    "effect": "petWeakDamage",
    "pct": 9
  },
  {
    "id": "fate_pet_weapon_07",
    "owner": "pet",
    "slot": "weapon",
    "name": "Клыки пепельного зверя",
    "level": 90,
    "rarity": 4,
    "source": "elite",
    "effect": "petBurnDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_weapon_08",
    "owner": "pet",
    "slot": "weapon",
    "name": "Когти стража пустоты",
    "level": 100,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petTelegraphDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_weapon_09",
    "owner": "pet",
    "slot": "weapon",
    "name": "Жезл звёздного спутника",
    "level": 115,
    "rarity": 5,
    "source": "boss",
    "effect": "petSkillDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_weapon_10",
    "owner": "pet",
    "slot": "weapon",
    "name": "Клыки древней охоты",
    "level": 125,
    "rarity": 5,
    "source": "rift",
    "effect": "petBossDamage",
    "pct": 11
  },
  {
    "id": "fate_pet_weapon_11",
    "owner": "pet",
    "slot": "weapon",
    "name": "Когти несмертной стаи",
    "level": 140,
    "rarity": 5,
    "source": "elite",
    "effect": "petLongFightDamage",
    "pct": 11
  },
  {
    "id": "fate_pet_weapon_12",
    "owner": "pet",
    "slot": "weapon",
    "name": "Жезл последнего призыва",
    "level": 150,
    "rarity": 5,
    "source": "dungeon",
    "effect": "petSkillDamage",
    "pct": 12
  },
  {
    "id": "fate_pet_armor_01",
    "owner": "pet",
    "slot": "armor",
    "name": "Сбруя лесного стража",
    "level": 15,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petShield",
    "pct": 6
  },
  {
    "id": "fate_pet_armor_02",
    "owner": "pet",
    "slot": "armor",
    "name": "Покров тихой росы",
    "level": 25,
    "rarity": 4,
    "source": "boss",
    "effect": "petHeal",
    "pct": 6
  },
  {
    "id": "fate_pet_armor_03",
    "owner": "pet",
    "slot": "armor",
    "name": "Панцирь синего камня",
    "level": 40,
    "rarity": 4,
    "source": "elite",
    "effect": "petShield",
    "pct": 8
  },
  {
    "id": "fate_pet_armor_04",
    "owner": "pet",
    "slot": "armor",
    "name": "Сбруя пепельного хранителя",
    "level": 50,
    "rarity": 4,
    "source": "boss",
    "effect": "petLowHpGuard",
    "pct": 7
  },
  {
    "id": "fate_pet_armor_05",
    "owner": "pet",
    "slot": "armor",
    "name": "Покров серебряной луны",
    "level": 60,
    "rarity": 4,
    "source": "rift",
    "effect": "petMagicGuard",
    "pct": 7
  },
  {
    "id": "fate_pet_armor_06",
    "owner": "pet",
    "slot": "armor",
    "name": "Панцирь древнего титана",
    "level": 75,
    "rarity": 4,
    "source": "elite",
    "effect": "petShield",
    "pct": 10
  },
  {
    "id": "fate_pet_armor_07",
    "owner": "pet",
    "slot": "armor",
    "name": "Сбруя ночного дозора",
    "level": 90,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petTelegraphGuard",
    "pct": 8
  },
  {
    "id": "fate_pet_armor_08",
    "owner": "pet",
    "slot": "armor",
    "name": "Покров золотого рассвета",
    "level": 100,
    "rarity": 4,
    "source": "boss",
    "effect": "petHeal",
    "pct": 10
  },
  {
    "id": "fate_pet_armor_09",
    "owner": "pet",
    "slot": "armor",
    "name": "Панцирь безмолвного бастиона",
    "level": 115,
    "rarity": 5,
    "source": "rift",
    "effect": "petBossGuard",
    "pct": 8
  },
  {
    "id": "fate_pet_armor_10",
    "owner": "pet",
    "slot": "armor",
    "name": "Сбруя расколотого мира",
    "level": 125,
    "rarity": 5,
    "source": "elite",
    "effect": "petLongFightGuard",
    "pct": 8
  },
  {
    "id": "fate_pet_armor_11",
    "owner": "pet",
    "slot": "armor",
    "name": "Покров светлого завета",
    "level": 140,
    "rarity": 5,
    "source": "dungeon",
    "effect": "petLowHpGuard",
    "pct": 9
  },
  {
    "id": "fate_pet_armor_12",
    "owner": "pet",
    "slot": "armor",
    "name": "Панцирь вечной клятвы",
    "level": 150,
    "rarity": 5,
    "source": "boss",
    "effect": "petShield",
    "pct": 12
  },
  {
    "id": "fate_pet_amulet_01",
    "owner": "pet",
    "slot": "amulet",
    "name": "Амулет лесной песни",
    "level": 15,
    "rarity": 4,
    "source": "boss",
    "effect": "petHeal",
    "pct": 5
  },
  {
    "id": "fate_pet_amulet_02",
    "owner": "pet",
    "slot": "amulet",
    "name": "Оберег голубого огня",
    "level": 25,
    "rarity": 4,
    "source": "elite",
    "effect": "petHighHpDamage",
    "pct": 6
  },
  {
    "id": "fate_pet_amulet_03",
    "owner": "pet",
    "slot": "amulet",
    "name": "Амулет верного клыка",
    "level": 40,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petExecute",
    "pct": 7
  },
  {
    "id": "fate_pet_amulet_04",
    "owner": "pet",
    "slot": "amulet",
    "name": "Оберег туманного духа",
    "level": 50,
    "rarity": 4,
    "source": "rift",
    "effect": "petWeakDamage",
    "pct": 8
  },
  {
    "id": "fate_pet_amulet_05",
    "owner": "pet",
    "slot": "amulet",
    "name": "Амулет живительного света",
    "level": 60,
    "rarity": 4,
    "source": "elite",
    "effect": "petHeal",
    "pct": 9
  },
  {
    "id": "fate_pet_amulet_06",
    "owner": "pet",
    "slot": "amulet",
    "name": "Сердце хранителя",
    "level": 75,
    "rarity": 4,
    "source": "dungeon",
    "effect": "petShield",
    "pct": 9
  },
  {
    "id": "fate_pet_amulet_07",
    "owner": "pet",
    "slot": "amulet",
    "name": "Оберег небесной охоты",
    "level": 90,
    "rarity": 4,
    "source": "boss",
    "effect": "petBossDamage",
    "pct": 9
  },
  {
    "id": "fate_pet_amulet_08",
    "owner": "pet",
    "slot": "amulet",
    "name": "Амулет горящей печати",
    "level": 100,
    "rarity": 4,
    "source": "rift",
    "effect": "petBurnDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_amulet_09",
    "owner": "pet",
    "slot": "amulet",
    "name": "Ошейник двух душ",
    "level": 115,
    "rarity": 5,
    "source": "elite",
    "effect": "petDualDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_amulet_10",
    "owner": "pet",
    "slot": "amulet",
    "name": "Сердце ночного прилива",
    "level": 125,
    "rarity": 5,
    "source": "dungeon",
    "effect": "petLongFightDamage",
    "pct": 10
  },
  {
    "id": "fate_pet_amulet_11",
    "owner": "pet",
    "slot": "amulet",
    "name": "Оберег последней защиты",
    "level": 140,
    "rarity": 5,
    "source": "boss",
    "effect": "petTelegraphGuard",
    "pct": 9
  },
  {
    "id": "fate_pet_amulet_12",
    "owner": "pet",
    "slot": "amulet",
    "name": "Амулет неразлучных звёзд",
    "level": 150,
    "rarity": 5,
    "source": "rift",
    "effect": "petDualDamage",
    "pct": 12
  }
].map(x=>Object.freeze(x)));
function fateCandidates(catalog,source,sourceLevel,owner){
 if(!["elite","dungeon","boss","rift"].includes(source)||!Number.isInteger(sourceLevel)||sourceLevel<1||sourceLevel>150||!["hero","pet"].includes(owner))return [];
 return catalog.filter(a=>a.owner===owner&&a.source===source&&a.level<=sourceLevel&&sourceLevel-a.level<=24);
}
function fatePick(catalog,source,sourceLevel,owner,roll){
 if(!Number.isFinite(roll)||roll<0||roll>=1)return null;
 const pool=fateCandidates(catalog,source,sourceLevel,owner);
 return pool.length?pool[Math.floor(roll*pool.length)]:null;
}
const FateChances=Object.freeze({elite:.01,boss:.02,dungeon:.03,rift:.03});
function fateEntropy(s,source,level,event,sequence,salt){
 let h=2166136261;
 for(const c of [s.name,s.race,source,level,event,sequence,salt].join('|'))h=Math.imul(h^c.charCodeAt(0),16777619);
 h=Math.imul(h^(h>>>16),0x85ebca6b);h=Math.imul(h^(h>>>13),0xc2b2ae35);return ((h^(h>>>16))>>>0)/4294967296;
}
// Ordinary hunting can find elite-family uniques, but ONLY as a replacement
// for an existing equipment roll. Dedicated source rates stay per victory.
function fateSelect(s,source,level,event,sequence,heroLevel=s.lv,luck=1){
 const chance=source==='normal'?.005:Object.hasOwn(FateChances,source)?FateChances[source]:0;
 if(s.pendingLoot||!chance||!Number.isSafeInteger(sequence)||sequence<1||!Number.isInteger(heroLevel)||heroLevel-level>14)return null;
 if(fateEntropy(s,source,level,event,sequence,'chance')>=chance*Math.max(1,Math.min(1.12,luck)))return null;
 return fatePick(FateCatalog,source==='normal'?'elite':source,level,'hero',fateEntropy(s,source,level,event,sequence,'choice'));
}
// New drops use the same level band for either owner, regardless of the model's
// original source. Leave the old selector available to expeditions in progress.
const FateDropChances=Object.freeze({
 normal:.005,elite:.01,boss:.02,dungeon:.045,rift:.04,namedRift:.08,lateNamedRift:.09,apexNamedRift:.10
});
const fateDropCatalog=Object.freeze({
 hero:Array.from({length:151},(_,lv)=>FateCatalog.filter(x=>x.owner==='hero'&&x.level<=lv&&lv-x.level<=24)),
 pet:Array.from({length:151},(_,lv)=>FateCatalog.filter(x=>x.owner==='pet'&&x.level<=lv&&lv-x.level<=24))
});
function fateSelectUniversal(s,source,level,event,sequence,heroLevel=s.lv,luck=1,owner='hero'){
 if(!Object.hasOwn(FateDropChances,source)||!Object.hasOwn(fateDropCatalog,owner)||
  !Number.isInteger(level)||level<1||level>150||!Number.isInteger(heroLevel)||heroLevel<1||heroLevel>150||
  !Number.isSafeInteger(sequence)||sequence<1||owner==='hero'&&s.pendingLoot)return null;
 // Preserve level relevance and the existing capped-hero VII named reward exception.
 if(heroLevel-level>14&&!(source==='lateNamedRift'&&level===135&&heroLevel===150))return null;
 const pool=fateDropCatalog[owner][level];
 if(!pool.length)return null;
 const chance=source==='normal'&&owner==='pet'?.0005:FateDropChances[source];
 const roll=salt=>fateEntropy(s,source,level,event,sequence,owner==='pet'?'comp-'+salt:salt);
 if(roll('chance')>=chance*(Number.isFinite(luck)?Math.max(1,Math.min(1.12,luck)):1))return null;
 return pool[Math.floor(roll(owner==='hero'?'choice':'item')*pool.length)];
}
function fateBattleSource(e,f,run,dungeons){
 if(!e||!f||f.tame||f.echoMeeting)return null;
 if(run){const d=dungeons[run.id];return d&&run.room===d.rooms.length-1&&d.rooms[run.room]===e.id?'dungeon':null;}
 if(e.dungeonOnly)return null;
 return e.boss?'boss':f.elite?'elite':null;
}
export {FateEffects,FateCatalog,FateChances,fateCandidates,fatePick,fateEntropy,fateSelect,FateDropChances,fateSelectUniversal,fateBattleSource};
