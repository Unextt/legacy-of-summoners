# R1.4 pilot: class identity and equipment

This is a deliberately narrow, unreleased pilot. No changes were made to save formats, item IDs, loot sources, campaign rules, monster HP, gold/XP or difficulty settings. Existing gear/wing copies receive new catalogue values in this build. The existing Spark talent ranks and full JP refund remain compatible.

- **Pyromancer, Spark (level 55):** Meteor does not overwrite a stronger burn. Spark now rewards burning the target before hitting it with Meteor: one extra tick (up to five) and 2/4/6 MP restored at ranks 1/2/3 instead of a generic attack bonus. A fresh Meteor still starts a weak burn. Wear the renewed **Smoldering Omen Staff** to emphasize follow-up strikes (+12% damage to already burning targets, previously +8%; existing family cap unchanged).
- **Wings:** Guardian now specializes more in HP/defense (base weights 185/19, previously 135/14); Storm remains an offensive alternative with extra casting speed (base weight 8%, previously 5%). The existing rarity and level scaling continues to determine the exact values shown in item details. The other six wing families are unchanged.
- **Not covered:** all other classes, talents, item families, wing families, numerical tuning through the full campaign, or a release. Arena balancing is a separate pass.

Reproduce with `npm ci`, `npm run build`, `npm run check`, `node qa/r14-build-identity.cjs`, `node qa/v029-legend.cjs`, and `CHROMIUM_PATH=/usr/bin/chromium node qa/r14-build-identity-browser.cjs` (omit the executable override when Playwright Chromium is installed).
