# V0.20 — Живой мир

База: V0.19.3 RC1, 9c302a8b945fcf1c85b2edfeca505c02d448aa78 (CI 48899817667: engine, Chromium, WebKit, preview PASS).
Работа только в dev/v020-living-world; main и публикацию не менять без отдельного разрешения.

## Цель
Ощущение живой одиночной MMORPG в офлайн-PWA. Все другие персонажи виртуальные; сетевой сервер, реальный чат и реальные соперники не нужны. В интерфейсе и справке явно обозначить симуляцию. Гильдии и совместные события исключены.

## Этапы
- WORLD.1: аудит сохранений, игровых часов, экономики, профессий и источников случайности. Детерминированная модель постоянных виртуальных персонажей с идентификаторами, именами, профессией, прогрессом, привычками и последней активностью. Отдельная версионируемая секция сохранения, безопасная миграция, ограниченная обработка прошедшего времени.
- WORLD.2: компактный мировой чат. Реплики привязаны к событиям виртуального мира, личности и предыдущим сообщениям; не повторять навязчиво, ограничить историю, предусмотреть выключение и сворачивание. Не выдавать ботов за реальных пользователей. Без внешнего API.
- WORLD.3: рейтинги персонажей, постепенный прогресс соперников, контролируемая динамика рынка. Не менять существующую экономику до сравнительной проверки; не создавать золото и предметы игрока из-за одного лишь хода симуляции.
- WORLD.4: PvP против виртуальных персонажей. Использовать текущие игровые характеристики и способности после аудита боевой системы; изолировать результаты PvP от PvE, исключить потерю вещей и ресурсов из-за симуляции. Формат и награды выбрать по результатам балансировки.
- WORLD.5: интеграция в мобильный интерфейс, офлайн-прогресс мира, баланс, регрессии, WebKit/Chromium, проверка 320/393/430 px, RC1. Использовать имеющиеся художественные ресурсы.

## Приёмка
- Повторяемость симуляции при одинаковом сохранении, времени и seed.
- Сохранение идентичности соперников между сессиями; корректная миграция старого сохранения; устойчивость к отрицательному и чрезмерному скачку времени.
- Отсутствие повторной выдачи наград, роста валюты игрока без игровых транзакций, повреждения сохранений и бесконечных циклов при долгом офлайне.
- Чат не блокирует бой и не вызывает скачки интерфейса; сообщения и история ограничены.
- PvP не влияет на существующие PvE-результаты; баланс проверяется сравнительными тестами всех специализаций.
- Сохранить игровой шаг 250 мс, визуальный цикл и опубликованную стабильную сборку; отдельно проверить производительность.
- Не публиковать до отдельного утверждения RC.

Состояние: подготовка этапа WORLD.1. Этот документ — проектный регламент, а не утверждение о реализованном функционале.

## WORLD.1 DEV-2
500 постоянных персонажей; первые 45 сохраняют ID, имя, профессию, поведение и накопленные счётчики при миграции schema 1 → 2. Новички добавляются без ретроактивной активности. 8 характеров и 8 привычек, разные окна активности и темп прогресса. 15-минутный шаг и предел 96 шагов сохранены. Нагрузочный тест 150/300/500/1000/2000, компактные числовые строки; чат и настоящие рыночные транзакции не входят в этот этап.

## WORLD.1 DEV-2 acceptance
CI 48902018163: engine, Chromium, WebKit all PASS; baseline b45649b27ce9c66ed23cfeb3dca6bab8766544a0. 500 players approved; main unchanged.

## WORLD.2 DEV-1
Local simulated chat, 45-second cadence, at most 48 records and 8 offline catch-up intervals; responses to recognized topics, no AI service, no network, no reward effects. Chat accessible outside combat via hunt and settings. Atomic save and rollback; disable switch. Browser acceptance pending.

## WORLD.2 DEV-1 acceptance
CI 48903272467: all three jobs PASS.

## WORLD.2 DEV-2
54 distinct six-line conversations (324 unique authored lines) in nine topics, including 14 conflict scenarios (builds, prices, pets, bosses, competition). Two stable participants per conversation, persistent dialogue cursor, 18 recent scenario IDs, rolling 48-message exact/base repetition guard, individualized phrasing, schema 1 migration. Offline-only; no actual player interaction or PvP changes. Main unchanged.

## WORLD.2 DEV-2 acceptance
CI 48904807609: all three jobs PASS.

## WORLD.3 DEV-1
Virtual exchange for 500 actors: conserved wallets and inventories for 10 existing goods; deterministic 15-minute clearing, demand/supply pressure bounded to 90–120% base, 24 recent trades, 96-step offline cap. Rankings of 501 actors by level, gold, and explicitly approximate development score (not combat power). Virtual market is separate from the hero's existing auction: no player purchases/sales through the new exchange yet; prices, fees and rewards unchanged. Main unchanged. Browser acceptance pending.

## WORLD.3 DEV-1 acceptance
CI 48927513362: all three jobs PASS.

## WORLD.3 DEV-2
Hero purchases debit hero and credit named virtual seller, transfer one unit, preserve the old 120-second stock limit and price bounds. Purchase index = 75% old deterministic cycle + 25% virtual exchange. Hero listings retain base price rates, fees, timers and escrow; virtual buyer reserves funds on posting, cancellation refunds buyer, settlement transfers item and credits hero proceeds after existing tax. Legacy listings settle unchanged. Schema 1 migration, listing/buyer cross-validation, transactional UI rollback. Actual trades and sales leaderboard enter chat at most once per 45-second slot, disabled chat does not replay. Main unchanged; final CI pending.

## WORLD.3 DEV-2 acceptance
CI 48945324375: all three jobs PASS.

## WORLD.4 DEV-1 — Arena
Isolated turn-based deterministic PvP simulation (not real online, and not yet animated combat). Uses current hero stats, offensive/healing skill previews and active pet contribution. Virtual opponent profiles use existing gear catalog by level, class, race and personality; three matchmaking offers and one consecutive rematch. Separate Elo-style rating, 501 ranked participants, per-rival records, last 24 results with 12 final battle events, 30-second cooldown and stale sequence rejection. No PvE resource consumption or rewards. Arena chat notices report completed duels; atomic save rollback and schema migration. Early balance: 288 simulations across 8 levels, all 15 specialization profiles exercised, both wins and losses at every tested level. Main unchanged. Browser acceptance pending.

## WORLD.4 DEV-4c acceptance
Approved checkpoint 351da9ff81380b31945560231218f66470b58cd8; CI 48964164525 final attempt all three PASS. Full-body replay, mirrored opponent, automatic expanded combat, companions, visible statuses, complete names. The isolated round-based PvP model is not identical to PvE. No player resources consumed.

## WORLD.5 — V0.20 RC1 preparation
Release branch dev/v020-rc1 starts from the approved DEV-4c checkpoint. Compared against dev/v020-living-world (db0acfbb5dbd69a1f41b6a0d1eddd762c1ebe110): the alternate arena, badges and rank thresholds are superseded, not merged; retained the narrow WebKit cold-offline diagnostic handling while preserving exact cache-path and activation assertions. No guilds, cooperative events or real multiplayer. RC labels aligned across entry, game, PWA manifest and cache. Eight migration fixtures from main 1845603568817715595aa3726cf7c377cd268df1 and V0.19.3 RC1 9c302a8b945fcf1c85b2edfeca505c02d448aa78 compare all normalized legacy save fields, fresh world initialization, round trip and bounded offline catch-up. Local fixture execution PASS. Full CI pending; no publication or main modification without explicit approval.
