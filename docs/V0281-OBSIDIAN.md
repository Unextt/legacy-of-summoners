# V0.28.1 «Обсидиан» — эксперимент палитры

База: d1908d02cba91c02f318b8c4a399852cc8444166 (V0.28 RC1). DEV: dev/v0281-obsidian. Main не менять.

Только замена цветовых значений в era.css: тёплый графит, бронзовые границы, приглушённое золото. Сохранены размеры, типографика, CSS-селекторы, арты, семантические цвета и все встроенные скрипты. Сгенерированный HTML обновлён точной заменой исходного блока; старый HTML проверен по SHA-256 и размеру из PWA-манифеста. Изменена только одна запись ENTRIES и суффикс CACHE. Маркировка V0.28 RC1 временно сохранена для эксперимента и совместимости существующих проверок.

Проверки до CI: соответствие исходного и сгенерированного CSS, отсутствие нецветовых CSS-изменений, идентичность встроенных скриптов, контроль базового и нового SHA-256. Следующий шаг: FULL существующего QA, просмотр снимков обоих браузеров, отдельное утверждение владельца. Результат CI пока не подтверждён.

## Доработка по приёмке владельца

По скриншотам iPhone возвращён оригинальный атлас кнопок UI-A01 и единая нижняя навигация вне боя и в бою. Тёплая палитра остаётся. Реликвия, крылья и сундук заменены тремя слотами 54×54 CSS px с существующими иконками, доступными названиями и счётчиком сундуков. Действия неизменны. Добавлены проверки общей навигации и трёх слотов на всех трёх ширинах. Первый CI 49289824427: FAST, Chromium и simulation PASS, WebKit дошёл до PWA upgrade, затем SW update timeout; критерий не ослаблен. Повторный FULL необходим. Main не изменён.

## RC2 PWA follow-up

CI 49292315068: FAST, simulation, Chromium PASS; WebKit passed UI, touch and combat before failure in rejected upgrade: two CacheStorage entries instead of one. No runtime change made in this follow-up. Harden asynchronous worker observation and require the identical strict cache postcondition after a bounded 15 s visibility window, with exact old cache identity, completeness and diagnostics. Added focused two-browser recovery CI with both V0.27.2 and actual published V0.28 as upgrade origins; candidate cache identity must differ even when version label matches. A persistent orphan cache is still a failure. No publication before verified results.

## WebKit follow-up 2

CI 49295632095: Chromium PASS from both previous versions; WebKit passed the cut scenario but registration.update() rejected with Internal error during the quota scenario. Test harness now distinguishes API rejection from a redundant worker, requires explicit fault execution evidence (cut request, quota probe inside failing Cache.put, or corrupted payload request), checks no pending worker, exact previous cache identity and full SHA verification after each fault. Bounded retries only when the fault has not been exercised. Runtime unchanged. No approval or publication until PASS.
