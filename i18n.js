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
