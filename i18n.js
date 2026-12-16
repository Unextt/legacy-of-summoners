/* RELEASE.1 — shared, offline locale service. No game state or save keys. */
(function(root){
  'use strict';
  const KEY='summoners-ui-language-v037';
  const PAIRS={
  "app.title": [
    "Наследие призывателей",
    "Legacy of Summoners"
  ],
  "app.gameTitle": [
    "Наследие призывателей — V0.36 RC2",
    "Legacy of Summoners — V0.36 RC2"
  ],
  "app.patch": [
    "V0.36 · Владыки Вечности",
    "V0.36 · Lords of Eternity"
  ],
  "app.candidate": [
    "Кандидат для проверки · V0.36 RC2",
    "Release candidate · V0.36 RC2"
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
    "Магический урон",
    "Magic damage"
  ],
  "skill.drain.desc": [
    "Урон и лечение",
    "Damage and healing"
  ],
  "skill.curse.desc": [
    "Ослабляет атаки врага на 6 сек.",
    "Weakens enemy attacks for 6 sec."
  ],
  "skill.ward.desc": [
    "Поглощает урон на 6 сек.",
    "Absorbs damage for 6 sec."
  ],
  "skill.stun.desc": [
    "Прерывает тяжёлую атаку и оглушает",
    "Interrupts a heavy attack and stuns"
  ],
  "skill.arcane.desc": [
    "Сильный магический удар",
    "Powerful magic strike"
  ],
  "skill.cleave.desc": [
    "Физический удар",
    "Physical strike"
  ],
  "skill.bond.desc": [
    "Усиливает атаки питомца на 8 сек.",
    "Boosts pet attacks for 8 sec."
  ],
  "skill.calamity.desc": [
    "Мощный магический удар",
    "Powerful magic strike"
  ],
  "skill.renewal.desc": [
    "Восстанавливает HP",
    "Restores HP"
  ],
  "skill.bastion.desc": [
    "Мощный защитный щит",
    "Powerful protective shield"
  ],
  "skill.frenzy.desc": [
    "Физический удар с повышенным множителем",
    "Physical strike with an increased multiplier"
  ],
  "skill.huntcall.desc": [
    "Удар питомца и усиление его атак",
    "Pet strike and attack boost"
  ],
  "skill.spiritward.desc": [
    "Лечение и щит при призванном питомце",
    "Healing and shield with a summoned pet"
  ],
  "skill.sig_pyro.desc": [
    "Магический удар",
    "Magic strike"
  ],
  "skill.sig_frostseer.desc": [
    "Урон и оглушение",
    "Damage and stun"
  ],
  "skill.sig_bloodsage.desc": [
    "Урон и лечение",
    "Damage and healing"
  ],
  "skill.sig_assassin.desc": [
    "Физический удар",
    "Physical strike"
  ],
  "skill.sig_templar.desc": [
    "Защитный щит",
    "Protective shield"
  ],
  "skill.sig_ranger.desc": [
    "Урон и кровотечение",
    "Damage and bleeding"
  ],
  "skill.sig_dragonmaster.desc": [
    "Мощная атака питомца",
    "Powerful pet attack"
  ],
  "skill.sig_wardenpet.desc": [
    "Восстанавливает HP",
    "Restores HP"
  ],
  "skill.sig_soulbinder.desc": [
    "Усиливает питомца",
    "Strengthens the pet"
  ],
  "skill.astral.desc": [
    "Высший навык профессии",
    "Advanced profession skill"
  ],
  "skill.onslaught.desc": [
    "Высший навык профессии",
    "Advanced profession skill"
  ],
  "skill.pack.desc": [
    "Высший навык профессии",
    "Advanced profession skill"
  ],
  "skill.legend_chaos_1.desc": [
    "магический удар, ослабление. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, weaken. Scalable effects are boosted by class charges."
  ],
  "skill.legend_chaos_2.desc": [
    "магический удар, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, restore mana. Scalable effects are boosted by class charges."
  ],
  "skill.legend_chaos_3.desc": [
    "магический удар, горение. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_oracle_1.desc": [
    "щит, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "shield, restore mana. Scalable effects are boosted by class charges."
  ],
  "skill.legend_oracle_2.desc": [
    "магический удар, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, restore mana. Scalable effects are boosted by class charges."
  ],
  "skill.legend_oracle_3.desc": [
    "исцеление, щит, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "heal, shield, restore mana. Scalable effects are boosted by class charges."
  ],
  "skill.legend_pyro_1.desc": [
    "магический удар, горение. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_pyro_2.desc": [
    "магический удар, детонация горения. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, detonate burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_pyro_3.desc": [
    "магический удар, горение. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_frostseer_1.desc": [
    "магический удар, замедление. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, slow. Scalable effects are boosted by class charges."
  ],
  "skill.legend_frostseer_2.desc": [
    "магический удар, прерывание тяжёлой атаки, замедление. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, interrupt heavy attack, slow. Scalable effects are boosted by class charges."
  ],
  "skill.legend_frostseer_3.desc": [
    "магический удар, дополнительный урон по замедленной цели, замедление. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, bonus damage to slowed targets, slow. Scalable effects are boosted by class charges."
  ],
  "skill.legend_bloodsage_1.desc": [
    "магический удар, вампиризм. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, life steal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_bloodsage_2.desc": [
    "расход части HP, магический удар, горение. Эффект усиливается текущими классовыми зарядами.",
    "spend part of HP, magic strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_bloodsage_3.desc": [
    "магический удар, вампиризм, исцеление. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, life steal, heal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_guardian_1.desc": [
    "физический удар, щит. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, shield. Scalable effects are boosted by class charges."
  ],
  "skill.legend_guardian_2.desc": [
    "щит, ослабление. Эффект усиливается текущими классовыми зарядами.",
    "shield, weaken. Scalable effects are boosted by class charges."
  ],
  "skill.legend_guardian_3.desc": [
    "щит, физический удар, исцеление. Эффект усиливается текущими классовыми зарядами.",
    "shield, physical strike, heal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ravager_1.desc": [
    "физический удар, ускорение автоатаки героя. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, accelerate hero's next basic attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ravager_2.desc": [
    "расход части HP, физический удар, вампиризм. Эффект усиливается текущими классовыми зарядами.",
    "spend part of HP, physical strike, life steal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ravager_3.desc": [
    "физический удар, дополнительный урон по цели ниже 40% HP. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bonus damage against targets below 40% HP. Scalable effects are boosted by class charges."
  ],
  "skill.legend_assassin_1.desc": [
    "физический удар, ускорение автоатаки героя. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, accelerate hero's next basic attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_assassin_2.desc": [
    "физический удар, кровотечение. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bleeding. Scalable effects are boosted by class charges."
  ],
  "skill.legend_assassin_3.desc": [
    "физический удар, дополнительный урон по цели ниже 40% HP. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bonus damage against targets below 40% HP. Scalable effects are boosted by class charges."
  ],
  "skill.legend_templar_1.desc": [
    "щит, исцеление. Эффект усиливается текущими классовыми зарядами.",
    "shield, heal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_templar_2.desc": [
    "физический удар, дополнительный урон при наличии щита. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bonus damage while shielded. Scalable effects are boosted by class charges."
  ],
  "skill.legend_templar_3.desc": [
    "физический удар, щит, ослабление. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, shield, weaken. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ranger_1.desc": [
    "физический удар. Эффект усиливается текущими классовыми зарядами.",
    "physical strike. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ranger_2.desc": [
    "физический удар, кровотечение, замедление. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bleeding, slow. Scalable effects are boosted by class charges."
  ],
  "skill.legend_ranger_3.desc": [
    "физический удар, кровотечение. Эффект усиливается текущими классовыми зарядами.",
    "physical strike, bleeding. Scalable effects are boosted by class charges."
  ],
  "skill.legend_beast_1.desc": [
    "усиление связи, ускорение атаки питомца. Эффект усиливается текущими классовыми зарядами.",
    "bond boost, accelerate pet's next attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_beast_2.desc": [
    "удар питомца, ускорение атаки питомца. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, accelerate pet's next attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_beast_3.desc": [
    "удар питомца, усиление связи, ускорение атаки питомца. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, bond boost, accelerate pet's next attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_spirit_1.desc": [
    "исцеление, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "heal, restore mana. Scalable effects are boosted by class charges."
  ],
  "skill.legend_spirit_2.desc": [
    "щит, ослабление. Эффект усиливается текущими классовыми зарядами.",
    "shield, weaken. Scalable effects are boosted by class charges."
  ],
  "skill.legend_spirit_3.desc": [
    "исцеление, щит, ускорение атаки питомца. Эффект усиливается текущими классовыми зарядами.",
    "heal, shield, accelerate pet's next attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_dragonmaster_1.desc": [
    "удар питомца, горение. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_dragonmaster_2.desc": [
    "удар питомца, горение. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, burn. Scalable effects are boosted by class charges."
  ],
  "skill.legend_dragonmaster_3.desc": [
    "удар питомца, усиление связи, щит. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, bond boost, shield. Scalable effects are boosted by class charges."
  ],
  "skill.legend_wardenpet_1.desc": [
    "удар питомца, защита стаи. Эффект усиливается текущими классовыми зарядами.",
    "pet strike, pack guard. Scalable effects are boosted by class charges."
  ],
  "skill.legend_wardenpet_2.desc": [
    "защита стаи, щит. Эффект усиливается текущими классовыми зарядами.",
    "pack guard, shield. Scalable effects are boosted by class charges."
  ],
  "skill.legend_wardenpet_3.desc": [
    "исцеление, защита стаи, удар питомца. Эффект усиливается текущими классовыми зарядами.",
    "heal, pack guard, pet strike. Scalable effects are boosted by class charges."
  ],
  "skill.legend_soulbinder_1.desc": [
    "усиление связи, восстановление маны, ускорение атаки питомца. Эффект усиливается текущими классовыми зарядами.",
    "bond boost, restore mana, accelerate pet's next attack. Scalable effects are boosted by class charges."
  ],
  "skill.legend_soulbinder_2.desc": [
    "щит, защита стаи, исцеление. Эффект усиливается текущими классовыми зарядами.",
    "shield, pack guard, heal. Scalable effects are boosted by class charges."
  ],
  "skill.legend_soulbinder_3.desc": [
    "магический удар, удары призванных питомцев, восстановление маны. Эффект усиливается текущими классовыми зарядами.",
    "magic strike, summoned pet strikes, restore mana. Scalable effects are boosted by class charges."
  ],
  "racial.shadow.bolt.desc": [
    "Магический урон",
    "Magic damage"
  ],
  "racial.shadow.drain.desc": [
    "Урон и лечение",
    "Damage and healing"
  ],
  "racial.shadow.curse.desc": [
    "Снижает урон врага и усиливает следующий прямой удар",
    "Reduces enemy damage and boosts the next direct strike"
  ],
  "racial.shadow.ward.desc": [
    "Поглощает урон",
    "Absorbs damage"
  ],
  "racial.shadow.stun.desc": [
    "Оглушает и прерывает тяжёлую атаку",
    "Stuns and interrupts heavy attacks"
  ],
  "racial.dawn.bolt.desc": [
    "Урон и ослабление следующей обычной атаки",
    "Damage and weakens the next basic attack"
  ],
  "racial.dawn.drain.desc": [
    "Магический удар и лечение героя",
    "Magic strike and hero healing"
  ],
  "racial.dawn.curse.desc": [
    "Снижает урон врага",
    "Reduces enemy damage"
  ],
  "racial.dawn.ward.desc": [
    "Усиленный щит",
    "Enhanced shield"
  ],
  "racial.dawn.stun.desc": [
    "Оглушает и ослабляет следующую обычную атаку",
    "Stuns and weakens the next basic attack"
  ],
  "racial.wild.bolt.desc": [
    "Физический урон",
    "Physical damage"
  ],
  "racial.wild.drain.desc": [
    "Физический удар, мгновенное и постепенное лечение",
    "Physical strike, instant and gradual healing"
  ],
  "racial.wild.curse.desc": [
    "Яд и снижение урона врага, пока действует яд",
    "Poison and reduced enemy damage while poisoned"
  ],
  "racial.wild.ward.desc": [
    "Щит и ускорение атак",
    "Shield and accelerated attacks"
  ],
  "racial.wild.stun.desc": [
    "Прерывание и замедление обычного врага",
    "Interrupts and slows a regular enemy"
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
    "Три магических попадания усиливают следующий магический удар на 12%.",
    "Three magic hits boost the next magic strike by 12%."
  ],
  "identity.oracle.name": [
    "Предвидение",
    "Foresight"
  ],
  "identity.oracle.desc": [
    "Три применения навыков возвращают 3% максимальной маны.",
    "Three skill uses restore 3% of maximum mana."
  ],
  "identity.pyro.name": [
    "Жар",
    "Heat"
  ],
  "identity.pyro.desc": [
    "Четыре магических попадания воспламеняют цель на два тика горения.",
    "Four magic hits ignite the target for two burn ticks."
  ],
  "identity.frostseer.name": [
    "Иней",
    "Frost"
  ],
  "identity.frostseer.desc": [
    "Три магических попадания замедляют врага на 3 с, босса — на 1 с.",
    "Three magic hits slow the enemy for 3 sec., or a boss for 1 sec."
  ],
  "identity.bloodsage.name": [
    "Кровавый долг",
    "Blood Debt"
  ],
  "identity.bloodsage.desc": [
    "Четыре попадания при HP ниже 75% восстанавливают до 3% максимального HP.",
    "Four hits while below 75% HP restore up to 3% of maximum HP."
  ],
  "identity.guardian.name": [
    "Контратака",
    "Counterattack"
  ],
  "identity.guardian.desc": [
    "Три заблокированных обычных удара усиливают следующую физическую атаку на 15%.",
    "Three blocked basic hits boost the next physical attack by 15%."
  ],
  "identity.ravager.name": [
    "Ярость",
    "Rage"
  ],
  "identity.ravager.desc": [
    "Три обычных удара, нанёсших герою урон, усиливают следующую физическую атаку на 12%.",
    "Three basic hits that damage the hero boost the next physical attack by 12%."
  ],
  "identity.assassin.name": [
    "Метка смерти",
    "Death Mark"
  ],
  "identity.assassin.desc": [
    "Два физических крита создают метку. Следующий физический удар по цели с HP не выше 40% усилен на 18%.",
    "Two physical critical hits create a mark. The next physical hit against a target at or below 40% HP is boosted by 18%."
  ],
  "identity.templar.name": [
    "Свет воздаяния",
    "Retributive Light"
  ],
  "identity.templar.desc": [
    "Три обычных удара, поглощённых щитом, восстанавливают щит до 5% максимального HP на 4 с.",
    "Three basic hits absorbed by a shield restore a shield up to 5% of maximum HP for 4 sec."
  ],
  "identity.ranger.name": [
    "След добычи",
    "Trail of Prey"
  ],
  "identity.ranger.desc": [
    "Четыре физических попадания вызывают кровотечение на 5 с, не сокращая уже действующее.",
    "Four physical hits cause bleeding for 5 sec. without shortening existing bleeding."
  ],
  "identity.beast.name": [
    "Инстинкт стаи",
    "Pack Instinct"
  ],
  "identity.beast.desc": [
    "Четыре попадания питомцев ускоряют ближайшую автоатаку основного питомца.",
    "Four pet hits accelerate the primary pet's next basic attack."
  ],
  "identity.spirit.name": [
    "Свет духа",
    "Spirit Light"
  ],
  "identity.spirit.desc": [
    "Три попадания питомцев исцеляют героя на 2% максимального HP и дают щит на 3% HP.",
    "Three pet hits heal the hero for 2% of maximum HP and grant a shield equal to 3% of HP."
  ],
  "identity.dragonmaster.name": [
    "Драконье пламя",
    "Dragon Flame"
  ],
  "identity.dragonmaster.desc": [
    "Три попадания питомцев под действием связи усиливают следующий удар питомца на 15%.",
    "Three pet hits while bonded boost the next pet strike by 15%."
  ],
  "identity.wardenpet.name": [
    "Сплочённость",
    "Unity"
  ],
  "identity.wardenpet.desc": [
    "Три обычных удара по хозяину с активным питомцем создают дополнительную защиту стаи на 5% максимального HP.",
    "Three basic hits on the hero with an active pet grant extra pack guard equal to 5% of maximum HP."
  ],
  "identity.soulbinder.name": [
    "Резонанс душ",
    "Soul Resonance"
  ],
  "identity.soulbinder.desc": [
    "Чередование попаданий героя и питомцев накапливает резонанс. Четыре заряда возвращают 2% маны с одним или 4% с двумя призванными питомцами.",
    "Alternating hero and pet hits builds resonance. Four charges restore 2% mana with one pet or 4% with two summoned pets."
  ],
  "skill.effect.magicDamage": [
    "Магический урон до защиты и крита",
    "Magic damage before mitigation and crit"
  ],
  "skill.effect.physicalDamage": [
    "Физический урон до защиты и крита",
    "Physical damage before mitigation and crit"
  ],
  "skill.effect.actualLeech": [
    "Лечение от фактического урона",
    "Healing from actual damage"
  ],
  "skill.effect.baseHealCap": [
    "Предел базового лечения",
    "Base healing cap"
  ],
  "skill.effect.selfHeal": [
    "Усиление собственного лечения",
    "Self-healing boost"
  ],
  "skill.effect.enemyWeak": [
    "Снижение урона врага",
    "Enemy damage reduction"
  ],
  "skill.effect.duration": [
    "Длительность",
    "Duration"
  ],
  "skill.effect.nextDirect": [
    "Следующий прямой удар героя: бонус",
    "Next direct hero strike: bonus"
  ],
  "skill.effect.shieldUpTo": [
    "Щит до",
    "Shield up to"
  ],
  "skill.effect.strongerShieldDuration": [
    "Длительность нового, более сильного щита",
    "New stronger shield duration"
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
    "Добавка от сопротивления цели (пассив)",
    "Bonus from target resistance (passive)"
  ],
  "skill.effect.petAttackBoost": [
    "Усиление атак питомца",
    "Pet attack boost"
  ],
  "skill.effect.resistDamage": [
    "Дополнительный урон до защиты: доля сопротивления цели",
    "Pre-mitigation bonus damage: share of target resistance"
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
    "Лечение от рассчитанного урона (до ограничения HP цели)",
    "Healing from calculated damage (before target HP cap)"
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
    "При полном классовом ресурсе: усиление масштабируемых эффектов",
    "Full class resource: scalable effect boost"
  ],
  "skill.effect.manaRestore": [
    "Возврат MP",
    "MP restored"
  ],
  "skill.effect.burnTick": [
    "Горение за тик",
    "Burn damage per tick"
  ],
  "skill.effect.igniteMax": [
    "Макс. доп. урон детонации горения",
    "Max bonus burn detonation damage"
  ],
  "skill.effect.regularSlow": [
    "Замедление обычной цели",
    "Slow (regular target)"
  ],
  "skill.effect.slowedDamage": [
    "Доп. урон по замедленной цели",
    "Bonus damage to slowed target"
  ],
  "skill.effect.lastHitHeal": [
    "Лечение от последнего попадания",
    "Healing from last hit"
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
    "Ускоряет ближайшую автоатаку героя",
    "Accelerates next hero basic attack"
  ],
  "skill.effect.execute": [
    "Доп. урон при HP цели ≤ 40%",
    "Bonus damage at target HP ≤ 40%"
  ],
  "skill.effect.shieldDamage": [
    "Доп. урон при щите",
    "Bonus damage while shielded"
  ],
  "skill.effect.petDamage": [
    "Урон питомца",
    "Pet damage"
  ],
  "skill.effect.bondDuration": [
    "Длительность связи",
    "Bond duration"
  ],
  "skill.effect.nextPetAttack": [
    "До ближайшей атаки питомца (не более)",
    "Time until next pet attack (max)"
  ],
  "skill.effect.packGuard": [
    "Защита стаи",
    "Pack guard"
  ],
  "skill.effect.guardDuration": [
    "Длительность защиты",
    "Guard duration"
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
    "Бонус к урону питомца до защиты цели при усилении",
    "Pre-mitigation pet damage bonus while empowered"
  ],
  "skill.effect.ordinaryGuardReserve": [
    "Запас защиты от обычных ударов",
    "Guard reserve against basic hits"
  ],
  "skill.effect.oneHitAbsorb": [
    "Поглощение одного обычного удара до",
    "Absorption per basic hit up to"
  ],
  "skill.effect.guard": [
    "Защита",
    "Guard"
  ],
  "skill.effect.actualHealBonus": [
    "Доп. лечение от фактически восстановленного HP",
    "Bonus healing from HP actually restored"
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
    "Доп. лечение от фактического урона",
    "Bonus healing from actual damage"
  ],
  "skill.effect.extraHealCap": [
    "Предел дополнительного лечения",
    "Bonus healing cap"
  ],
  "skill.effect.lowHpDamage": [
    "Бонус к урону до защиты цели, если у неё меньше 35% здоровья",
    "Pre-mitigation damage bonus below 35% target HP"
  ],
  "skill.effect.bleedingDamage": [
    "Бонус к урону до защиты кровоточащей цели",
    "Pre-mitigation damage bonus against bleeding target"
  ],
  "skill.effect.petEmpowerDuration": [
    "Усиление питомца после попадания",
    "Pet empowerment after hit"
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
    "Запас защиты после фактического лечения",
    "Guard reserve after actual healing"
  ],
  "skill.effect.basicAbsorb": [
    "Поглощение обычного удара до",
    "Basic hit absorption up to"
  ],
  "skill.effect.nextPetDirect": [
    "Бонус следующего прямого удара питомца",
    "Next direct pet strike bonus"
  ],
  "skill.effect.thisHitHeal": [
    "Лечение от фактического урона этого удара",
    "Healing from this hit's actual damage"
  ],
  "skill.effect.echoWindow": [
    "Окно эха",
    "Echo window"
  ],
  "skill.effect.nextEnemyBasic": [
    "Следующая обычная атака врага: снижение",
    "Next enemy basic attack: reduction"
  ],
  "skill.effect.lightMark": [
    "Метка света",
    "Light mark"
  ],
  "skill.effect.healTick": [
    "Дополнительное лечение за тик",
    "Extra healing per tick"
  ],
  "skill.effect.secondTicks": [
    "Число тиков (раз в секунду)",
    "Ticks (one per second)"
  ],
  "skill.effect.poisonTick": [
    "Урон яда за тик",
    "Poison damage per tick"
  ],
  "skill.effect.poisonWeak": [
    "Снижение урона врага во время яда без другого ослабления",
    "Enemy damage reduction while poisoned without other weaken"
  ],
  "skill.effect.attackSpeedBonus": [
    "Прибавка к бонусу скорости атаки (до общего лимита)",
    "Attack speed bonus increase (up to shared cap)"
  ],
  "skill.effect.haste": [
    "Ускорение",
    "Haste"
  ],
  "skill.effect.postStun": [
    "После оглушения",
    "After stun"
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
    "Доп. бонус по цели ≤ 40% HP",
    "Extra bonus at target HP ≤ 40%"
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
    "Требования: ур. {lv}",
    "Requirements: Lv. {lv}"
  ],
  "skill.ui.jobReq": [
    " · уровень профессии {lv}",
    " · Job level {lv}"
  ],
  "skill.ui.petReq": [
    " · призванный питомец",
    " · summoned pet"
  ],
  "skill.ui.calc": [
    "Расчёт без временных усилений; лечение — до недостающего HP.",
    "Calculated without temporary buffs; healing capped by missing HP."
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
    "Карта +1: −1 MP до талантов, +0,25 эффективного ранга.",
    "Card +1: −1 MP before talents, +0.25 effective rank."
  ],
  "skill.ui.compare": [
    "Без карты / с +{rank}",
    "Without card / with +{rank}"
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
    "Объединение: 2 свободные карты + 1 куб навыков. При неудаче обе карты расходуются.",
    "Combine: 2 spare cards + 1 skill cube. On failure, both cards are consumed."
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
  ]
};
  const languages=['ru','en'];
  const normalize=value=>{const code=String(value||'').trim().toLowerCase().split(/[-_]/)[0];return languages.includes(code)?code:null;};
  const dictionaries=Object.freeze(Object.fromEntries(languages.map((lang,i)=>[lang,Object.freeze(Object.fromEntries(Object.entries(PAIRS).map(([key,row])=>[key,row[i]])))])));
  const placeholders=text=>[...text.matchAll(/\{([a-zA-Z][\w]*)\}/g)].map(m=>m[1]).sort();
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
