# V0.17 «Наследие титанов» — RC1 release preparation

Status: TECHNICAL RC1 ACCEPTED. BOSS.ART.2 completed. Accepted runtime commit: 81c1604340b9ffb56ee47b9f8ae42e899255b81c. CI 48855314607 completed SUCCESS; owner authorized publication to main.

## Scope
32 permanent boss-card bonuses, ranks I–V, 32 signature active abilities, 7 strengthened sets, collection catalog with filters and paging, 32 owner-approved 256×384 lossless WebP illustrations, 725 cached resources. Gameplay rules identical to accepted BOSS.CATALOG.1 runtime. Existing card IDs and V9 saves preserved.

## Acceptance evidence
- CI 48854210491: registry/hash checks, Chromium and WebKit catalog 320/393/430; Chromium PWA upgrade and cold offline passed. WebKit PWA assertions passed except final worker network diagnostic when the origin was blocked.
- CI 48855314607: targeted WebKit PWA retry PASS. Identical cache suffix 62132fd25e5a34e6, active worker /sw.js, launcher confirmed 725/725, 29 legacy quest states preserved, rank III and guarantee counter preserved, 47 newly checked images decoded offline including all 32 boss cards, old and new save bytes exact. No unexpected page errors; no native worker diagnostic recorded in this retry. Final DEV integration commit succeeded.
- Final commit manifest: 32/32 approved cards; every path, SHA-256 and byte count matches the corresponding offline cache entry. Cache total: 725 entries, 53,850,600 bytes.
- See design/boss-cards/manifest.json and DEV_CHECKPOINT for final CI evidence.

## Publication gate
Owner approved V0.17 RC1 and explicitly authorized publication to main. Previous production baseline a278de64116ab9a18af5ad18966a276a465a6bae is retained at backup/v0162-before-v017. Publication uses a non-force fast-forward of the accepted runtime with documentation only. Physical iPhone 16 visual verification and confirmation of Pages deployment remain outstanding. Back up real save before updating; downgrade from V0.17 can discard new collection fields, so do not roll back a migrated save without its original backup. Keep V0.16.2 baseline for rollback.
