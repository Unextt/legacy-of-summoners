# V0.13 — регламент безопасной публикации

Статус: **Интеграционная техническая приёмка пройдена. Публикация не разрешена.** Владелец утвердил техническую приёмку замороженного RC1, но не разрешил публикацию. Проверка 10.12.2026 выявила расхождение веток: DEV +88 / main +6 от ad47aaff3d14412da2c1bfebd211195b988b5703. Технические результаты RC1 действительны в прежних границах; прямое обновление main небезопасно.

## Зафиксированные версии
- Кандидат: 60f45c0c6d3f579718caea65d258c6f693081e91, runtime e564e21b62dbad8142f9b84635b229f266b32540, 403 ресурсов, cache 3f15e15635618bf5.
- Точка восстановления: 97ba702c4c4066e2783efc4d9763fed98846b0d6, tree fdb97f763f97c8dda26d0b2fb1de54520ff4251e, 367 ресурсов, cache cdc37ac03b421e00. Сохранять историю; восстановление отдельным согласованным коммитом, без force push. Это указатель Git, не отдельный скачанный архив.
- Фактический источник GitHub Pages и deployed SHA не подтверждены: доступные API endpoints отклонены. Перед релизом проверить настройки и фактическую публикацию; не менять настройки сейчас.

## Исторический блокер целостности (устранён в объединённом кандидате)
В main присутствуют 44 гильдейских контракта (14 регионов, карты питомцев и подземелья), 3 NPC-заказа, прогресс и защита наград. В замороженном RC отсутствуют guildBoard и buyerOrders; G.load переносит поля fresh, поэтому старые поля не будут сохранены. Предыдущий тест 56 полей их не учитывал. Прямой перенос RC может удалить контрактный прогресс и состояние заказов. В main также собственные изменения рынка/боевых подсказок и их QA; не заменять вслепую. Данные main подтверждены исходником и qa/guild-campaign.json.

## RELEASE.MERGE.1 — первоначальный план (выполнен)
- Create isolated reconciliation candidate from pinned main or merge with both histories, preserve frozen RC; no direct main writes, no force push.
- Integrate exact guild contracts, progress/reward guards, NPC orders and compact UI from main with pet art, VFX and mobile optimizations from RC. Preserve IDs, existing reward values and state; do not design new mechanics or rebalance.
- Update exact SW manifest and hash/cache suffix only for merged runtime; keep approved 96 assets intact and all required 403 resources or documented count if dependencies genuinely change.
- Target new integration risks: guildBoard/buyerOrders active, ready, claimed, legacy-ready, cycle expiry, 44 contracts/14 regions and 3 NPC orders; no duplicate rewards, old saves with missing fields, actual main→reconciled migration comparing all durable fields including 2 missed fields, offline contract credit, pet and market UI interactions, SW upgrade/rollback. Reuse earlier evidence where dependencies unchanged; rerun affected tests only.
- Review runtime diff and exact release manifest; do not publish until owner confirms after updated candidate acceptance.

## Пользовательская приёмка iPhone 16
1. Export current save from actual installed PWA Settings, save JSON to Files outside browser; record level, currencies, active pet, contracts and NPC orders. Do not clear Safari or delete PWA.
2. After separately authorized release: online open same installed PWA, close other old tabs and standalone instances; confirm new cache fully ready, expected count from reconciled manifest; reopen and compare recorded progress and guild state.
3. Check touch/navigation at 393 CSS px, one real evolution if eligible, role/portrait consistency, battle cues, market/order and guild contract, manual and auto-hunt, reserve if naturally occurs.
4. Check offline restart by airplane mode with Wi-Fi off, app close/reopen, restore internet, confirm no duplicated loot or missing progress; lock screen/resume during auto-hunt, compare report and resources. No need to risk actual save with forced rollback.
5. If missing data, blank screen, inconsistent reward or offline failure, stop playing, preserve original export, record screenshots and exact steps; do not reset/clear storage. Request rollback separately.

## Порядок выпуска после отдельного разрешения
1. Подтвердить точные main/DEV SHA, отсутствие новых изменений, PASS интеграционных критериев и фактическую настройку Pages. Владелец подтверждает экспорт сохранения.
2. Выполнить недеструктивный согласованный перенос итогового кандидата с сохранением main-истории. Проверить опубликованный SHA и HTTPS; сверить хэш HTML/SW и полный офлайн-кэш. Не очищать пользовательские данные.
3. Пользовательская приёмка по плану выше. Issue #2 не закрывать до фактической приёмки.
4. Если необходим откат, остановить развитие, сохранить актуальное состояние отдельно, по отдельному разрешению восстановить точный runtime 97ba702c4c4066e2783efc4d9763fed98846b0d6 новым коммитом, проверить HTTPS и кэш 367/367, закрыть старые окна и открыть онлайн. Импорт исходного дообновлённого JSON только при необходимости и осознанном подтверждении: он может отменить прогресс после экспорта.

Никакой публикации, новой ветки для Pages, правок runtime, изменения баланса или реального сохранения в текущем шаге.


## Итог RELEASE.MERGE.1 — 10.12.2026
Объединённый runtime 4c2860659d04fe48724bf9d50c7e60cb07cf51e4, ветка dev/release-merge-1, SHA256 HTML 0bac879211406abd55a3478cb034c2af3e2900c2011a9848b092a3515c6d9e7b, cache 95629c0a729851ed, 403 ресурсов. Исходный RC не публиковать. Интеграционная приёмка 48607534269 7/7 PASS, offline 48607139136 2/2 PASS, migration/core 48606972598 PASS. 137 полей всех 15 синтетических профилей, включая guildBoard/buyerOrders, 99 проверок ядра, 18 VFX, нулевой drift, фактическое обновление/откат на обоих движках. Перед публикацией остаются проверка источника Pages/фактического deployed SHA, экспорт текущего сохранения и отдельное разрешение владельца. Точный rollback main 97ba702c4c4066e2783efc4d9763fed98846b0d6 сохраняется. Физический iPhone и HTTPS после разрешённого выпуска. WebKit отдельные контексты update/rollback/offline, ранее нестабильная объединённая цепочка не проверена. Реальные сохранения не затронуты.
