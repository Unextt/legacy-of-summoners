# Legacy of Summoners — V1.0 release checkpoint

Updated 2026-12-17. Development branch: `release/v1.0-rc3`. Published source: `main` at `71346bb39c6140b9abbe9306a372b004616edb9a` (R1.3.2). Do not merge or deploy without explicit owner approval.

## Current candidate
- `12f4400e8389883fd54b696cd26b51cca23f110e`: RC3 localized world controls, favorites, dungeon filters, skill/racial growth descriptions and regression coverage.
- `89a1ae1ea5ba24078c6e6bc81181162306ba4f09`: adds actual RU/EN purchase and bulk salvage confirmation/toast assertions, checks cancellation and protected gear. JavaScript syntax checked; browser run not yet confirmed.
- No changes to gameplay formulas, difficulty, save format, art, or production main in this step.
- No GitHub Actions run returned for either candidate SHA at the time of this checkpoint. Do not treat this as PASS.

## Remaining release gates
1. Run targeted CI (both Chromium and WebKit), inspect failures and fix real bugs rather than weakening checks.
2. Finish localization of action errors, late-game combat logs, rare inventory/forge states and secondary screens; inspect actual RU/EN rendered output. Keep EN Preview until verified.
3. Full campaign progression and representative builds, 320/393/430 px mobile layout, desktop adaptation and performance; preserve approved balance and Tier V difficulty (exhaustive Tier V wins are not a mandatory gate).
4. FULL QA on final candidate, save migration and offline cold launch/update; physical iPhone test separately.
5. Onboarding, platform integration and release materials; monetization/platform changes must not break standalone offline PWA. Confirm the final publication plan with the owner before changing main or the portal.

Existing detailed history: `docs/DEV_CHECKPOINT.md`, `ROADMAP_R12_R15.md`. This file records current priorities, not a claim of final readiness.
