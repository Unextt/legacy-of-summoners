# V0.17 «Наследие титанов» — RC1 release preparation

Status: technical candidate pending successful targeted WebKit PWA retry and integrated DEV commit. A successful integrated commit and its recorded CI ID establish technical RC1; no production publication authorized.

## Scope
32 permanent boss-card bonuses, ranks I–V, 32 signature active abilities, 7 strengthened sets, collection catalog with filters and paging, 32 owner-approved 256×384 lossless WebP illustrations, 725 cached resources. Gameplay rules identical to accepted BOSS.CATALOG.1 runtime. Existing card IDs and V9 saves preserved.

## Acceptance evidence
- CI 48854210491: registry/hash checks, Chromium and WebKit catalog 320/393/430; Chromium PWA upgrade and cold offline passed. WebKit PWA assertions passed except final worker network diagnostic when the origin was blocked.
- Targeted retry must confirm identical runtime cache suffix 62132fd25e5a34e6, activated worker, exact offline launcher 725/725, migration, saved ranks, all 32 cards offline, and no unexpected page errors. Exact native WebKit blocked-worker diagnostic may be recorded only with corroborating blocked request.
- See design/boss-cards/manifest.json and DEV_CHECKPOINT for final CI evidence.

## Publication gate
Main remains a278de64116ab9a18af5ad18966a276a465a6bae. No merge or Pages deployment. Physical iPhone 16 visual acceptance and owner publication authorization remain. Back up real save before updating; downgrade from V0.17 can discard new collection fields, so do not roll back a migrated save without its original backup. Keep V0.16.2 baseline for rollback.
