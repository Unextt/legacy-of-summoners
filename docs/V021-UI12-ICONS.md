# UI.12 DEV-1 — icons and race selection

UI.11 gate: CI 48993353200, commit 8a9ec6d2bf5f35d1acf1633084b44faeac8201f4, engine/Chromium/WebKit success. Scope is presentation only. Restored the actual V0.16.2 race symbols (moon, sun, leaf) from historical commit 61c103d79d318ca079ec0146bb2f0d2dfc2ef77e; square compact card art instead of portraits. The original hero portrait assets remain available elsewhere.

Reused existing cached resources: warrior emblem (Hunt), summoner emblem (Pets), mage emblem (Skills); existing gold icon (Shop) unchanged. Premium shop: boost = hourglass relic-tempo, stabilizer = stamina, village = hiddenKey, lootBoost = relic-find. These are visual aliases only, not additional items or effects. Hourglass and key are interim thematic images pending dedicated assets. All four placeholders replaced. Inventory and Settings navigation retain existing symbols pending artwork.

## ART.UI12 — missing dedicated artwork (7 icons)
One atlas, 4x2 grid with final cell blank; transparent background, equal square cells, no captions or numbers, no outer border. Detailed hand-painted classic fantasy RPG item art, muted bronze/gold metal, distinct silhouettes readable at 24–32 CSS px, matching existing resource/gold.png and profession emblems. No external glows, text, portraits, new mechanics. Keep generous internal margins.

Top row L→R: RACE-01 Shadow: silver violet crescent with small dark amethyst; RACE-02 Dawn: radiant golden sun heraldry; RACE-03 Wild: emerald leaf with bronze branches; NAV-01 Inventory: leather adventurer bag with bronze buckle.
Bottom row L→R: NAV-02 Settings: fine brass cog; SHOP-01 EXP booster: magical open tome with rising gold-blue runes, no text; SHOP-02 Hidden Village pass: ornate rolled sealed parchment with small emerald seal; last cell blank.

After owner approval, slice square tiles, preserve alpha, optimize WebP lossless 96x96 or 128x128, add cache entries with SHA-256 and lengths, verify Chromium/WebKit at 320/393/430px. Do not generate alternative art for the existing stamina, loot compass, swords, paw, mage emblem or gold icon unless owner requests it. No main publication authorized. Current DEV-1 CI not yet verified.

## UI.12 DEV-2 — ART.UI12 integration

DEV-1 approved: [CI 48996532574](https://github.com/Unextt/legacy-of-summoners/actions/runs/48996532574), engine/Chromium/WebKit success, commit cd1f2a99a64f8d04857e3af4dd4b49d72812f141. Source upload commit 3ac5e034c2793f3b236519f3bae12db3d79341af, bundle format ART.UI12/1. All seven supplied WebP Lossless files verified against their exact SHA-256, byte length, RIFF/VP8L header, 128x128 dimensions and alpha flag. No regenerated art. Existing UI.11 and DEV-1 retained; deterministic engine byte-for-byte unchanged. Added cache entries (775 total), suffix 781c9343858d89d2, cache rebuild discovers UI12 files. Browser checks cover exact asset paths, dimensions, transparent and visible pixels, six nav touch targets, screenshots of all three widths and the premium shop. Existing regression suite retained. UI.12 DEV-2 full acceptance pending CI and review of fresh screenshots; main publication not authorized.

| Asset | Bytes | SHA-256 |
|---|---:|---|
| assets/ui12/race-shadow.webp | 14012 | dc6110302c237465a0ce3589e20bba6f3c167ec0b3bcccba62361f09083bc5f2 |
| assets/ui12/race-dawn.webp | 18826 | bf9056f2c85062d96d70333b219a478b2ce45b67202f3094edc5d7c8e176883e |
| assets/ui12/race-wild.webp | 21746 | 55fe10df33278d086f378bde566c4b91c629499e06181b226f4bdd92469c5156 |
| assets/ui12/nav-inventory.webp | 21280 | acb55fd46472a3890bdff959d393c49806b4450f6e65f1d76b785c12d5df9c8a |
| assets/ui12/nav-settings.webp | 21366 | 4e1a2ea58ebc2d4a167297396ea50159411ca5313484c9aab460dfefd87a1854 |
| assets/ui12/shop-boost.webp | 19642 | 003f559699fd883b9db6e2161b2f6590d2c1b3d1ce26d11308152c8bb8b1367e |
| assets/ui12/shop-village.webp | 18850 | ac2396fba06ac115a88dc47fba19ea229a2a6592efd403bc81b4d4fb9316ca1b |

## UI.12 DEV-2 acceptance and V0.21.1 RC1

CI [48998045715](https://github.com/Unextt/legacy-of-summoners/actions/runs/48998045715) on ec479e48b6007b83fa5df1b8231747c8a27f2219: Engine, Chromium and WebKit all PASS. Reviewed entry, premium shop and navigation captures for both browsers at 320/393/430 CSS px (18 screenshots). All seven icons are correctly mapped, no old portraits/placeholders or overlapping panels observed. At 320 px a long restoration-powder label wraps awkwardly; no functional obstruction; retained existing geometry. Physical iPhone not tested. DEV-2 accepted. RC1 preparation changes only release labels and corresponding cache hashes, plus version assertions and documentation. No game mechanics, assets or save format changed. Cache: 775 entries, 57690064 bytes, suffix 26fc69113cc1f1bf. Final RC1 CI pending. Main unchanged; publication not authorized.
