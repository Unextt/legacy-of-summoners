# UI.12 DEV-1 — icons and race selection

UI.11 gate: CI 48993353200, commit 8a9ec6d2bf5f35d1acf1633084b44faeac8201f4, engine/Chromium/WebKit success. Scope is presentation only. Restored the actual V0.16.2 race symbols (moon, sun, leaf) from historical commit 61c103d79d318ca079ec0146bb2f0d2dfc2ef77e; square compact card art instead of portraits. The original hero portrait assets remain available elsewhere.

Reused existing cached resources: warrior emblem (Hunt), summoner emblem (Pets), mage emblem (Skills); existing gold icon (Shop) unchanged. Premium shop: boost = hourglass relic-tempo, stabilizer = stamina, village = hiddenKey, lootBoost = relic-find. These are visual aliases only, not additional items or effects. Hourglass and key are interim thematic images pending dedicated assets. All four placeholders replaced. Inventory and Settings navigation retain existing symbols pending artwork.

## ART.UI12 — missing dedicated artwork (7 icons)
One atlas, 4x2 grid with final cell blank; transparent background, equal square cells, no captions or numbers, no outer border. Detailed hand-painted classic fantasy RPG item art, muted bronze/gold metal, distinct silhouettes readable at 24–32 CSS px, matching existing resource/gold.png and profession emblems. No external glows, text, portraits, new mechanics. Keep generous internal margins.

Top row L→R: RACE-01 Shadow: silver violet crescent with small dark amethyst; RACE-02 Dawn: radiant golden sun heraldry; RACE-03 Wild: emerald leaf with bronze branches; NAV-01 Inventory: leather adventurer bag with bronze buckle.
Bottom row L→R: NAV-02 Settings: fine brass cog; SHOP-01 EXP booster: magical open tome with rising gold-blue runes, no text; SHOP-02 Hidden Village pass: ornate rolled sealed parchment with small emerald seal; last cell blank.

After owner approval, slice square tiles, preserve alpha, optimize WebP lossless 96x96 or 128x128, add cache entries with SHA-256 and lengths, verify Chromium/WebKit at 320/393/430px. Do not generate alternative art for the existing stamina, loot compass, swords, paw, mage emblem or gold icon unless owner requests it. No main publication authorized. Current DEV-1 CI not yet verified.
