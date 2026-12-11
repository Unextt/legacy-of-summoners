# BOSS.ART — integration gate
Base runtime: 218b7dc127f2d4b9fa7ee3d5f2715c23df9189b0. Source: BOSS_ART_V017_TZ.md.
- The manifest is the canonical atlas-to-ID mapping (4×8); pending means NOT approved. Preserve originals outside runtime/cache. No enemy sprites are overwritten.
- After individual visual approval, crop whole frames, preserve proportions, export 256×384 lossless WebP, record source atlas and SHA-256. Do not assign incorrect characters to IDs.
- Run `node qa/v017-boss-art.cjs` to validate registry and any approved exports. This is a technical gate, not visual approval.
- At integration, replace only the art calls inside bossTile, bossCardDetail and bossSetsView. Keep enemyArt as the existing fallback, and leave combat and bestiary artwork unchanged. Adjust portrait bounds to 2:3 with object-fit:contain; check 320/393/430 px.
- Extend qa/r14-cache.cjs to discover assets/boss-cards/*.webp (existing discovery covers only echoes); rebuild cache and check exact SHA-256. Full batch adds 32 entries (693→725), no original atlas in cache. Adapt qa/v0151-release.cjs candidate cache and cold offline asset count to validate every card's exact path and natural dimensions, retain previous save and city assertions. Run `node qa/v017-boss-art.cjs --ready` before browser acceptance.
- Run Chromium/WebKit on all 32 images including catalog, detail, set navigation, real V0.16.2 upgrade, and cold offline restart. No release without actual PASS and owner visual approval.
