# V0.22 «Голоса мира» — CHAT.1 DEV-1

База V0.21.3: fbb0346c7affc1c99b315ef47e978497fcf73d05. Ветка dev/v022-voices-world. Первый этап: 64 детерминированных завсегдатая из существующих 500 персонажей, предпочтение в 72% выборов собеседников при доступности; 18 новых шестирепличных сцен (108 реплик), сохранены старые индексы сценариев, усилена индивидуальная манера, история до 144 сообщений. Старый schema 2 сохранён, ключ и состав полей не изменены; старые записи читаются. Офлайн-лимит 8 интервалов и период 45 с сохранены. Обратная загрузка новой истории в старую сборку не гарантируется. Баланс, награды, арена, экономика и сохранения героя не меняются. Маркировка виртуальных собеседников сохранена. Долгие сюжетные линии, реакции на достижения и отношения — следующие этапы, не реализованы здесь. Версия PWA пока V0.21.3, обновлён точный кэш тестовой ветки, main не менять.

Проверки: новый CI должен выполнить существующие тесты чата, мира, экономики, арены, точного кэша, мобильного чата в Chromium/WebKit. CI не считать пройденным до результата.


## CHAT.2 DEV-1 — истории игроков (13.12.2026)
CHAT.1 accepted: CI 49090493095 engine/Chromium/WebKit success; base 7da93d88a8d056c3032db2aa9331fce12f868387. Eight original narrative arcs, 64 additional authored lines, 4 chapters with 2 lines each, minimum pauses 30/60/120 minutes between chapters. Stable cast of two regulars, one active arc at a time, four saved arcs (including active), separate read-only archive accessible from world chat. Schema 3 migrates 1/2 without changing prior rows, cursor, script indices, settings or hero fields. Disabled chat freezes story emission; long absence processes at most 8 normal slots and no fabricated backlog; due chapters continue after reconnect. No rewards or mechanical consequences for simulated stories. PWA exact cache updated; branch only, main unchanged. CI must verify migration, fixed cast, timing, bounded archive, offline, mobile UI and PvE/economy/arena regressions; no PASS claim yet.


### CHAT.2 DEV-1 — browser QA correction
CI 49090822706: engine PASS; both browsers reached archive and passed content/layout assertions, then test incorrectly expected the global × close action to pop one level. Existing infoClose deliberately closes the entire stack; infoBack returns to parent. Test now exercises both actions separately and reopens chat before existing battle checks. No runtime, cache, mechanics or save change. Full retest pending. Main unchanged.
