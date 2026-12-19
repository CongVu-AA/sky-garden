# R9.1 — Gem integration / validation

## Changes
- Three generated RGBA PNGs replace gem_divine, gem_orange, gem_rainbow SVG runtime assets. Original 1254x1254 PNG bytes and replaced SVG files preserved in release/R9_1_asset_originals. Runtime crop only: retain rectangle enclosing all alpha >=16 pixels plus 28 px padding; no resizing or filtering of retained pixels. PNG lossless. See R9_1_asset_changes.json for source SHA-256, bounds, output SHA-256. Three old SVGs are no longer runtime resources. Moonstone remains the R9 SVG pending an approved PNG.
- Update special shop icon, lucky wheel reward icon, warehouse dock, all existing gem references via registry. Existing legacy WebP files preserved, no new inventory IDs or separate balances. Added live gem count in dock tooltip.
- Central quote/transaction validates supported gem IDs, currency, quantity (divine exactly 1, orange 1–99), safe integers, sufficient funds and own garden. Disabled invalid purchases with amount missing, guard again on execution. Reward-only gems cannot be purchased. Open-floor popup shows Buy only for missing gems; reward-only details include back action. Rainbow/well refuse friend garden interaction. No balance changes to prior R9 floor thresholds, costs, quests, drop rate or wish reward.
- Same save key kvtm_save_v9; no reset or migration format changes. Existing R9 design values not certified as VNG originals. See R9_CLOUD_RULES.md.

## Verified
- 438 runtime assets, 483 references, baseline SHA256: tools/verify.py PASS. All 435 unchanged R9 runtime files SHA256 identical; all 434 R8 assets unchanged. Three original generated PNGs archived byte-for-byte.
- Node syntax checks across source; 73 domain assertions PASS, including 10 additional transaction controls (quantity, currency, insufficient funds, exact debit and credit, reward-only item, visiting friend and integer overflow). Build success.
- Chromium with standalone HTML and mocked localStorage: 413/413 loaded images, floor 1 start; real click checks for one divine gem with gold, two orange gems with Xu, insufficient gold UI, floor 2, floor 20 (119 rejected, 120 accepted), rainbow conversion at 500, wish debit, restoration from a copied save and no page errors (before final warehouse/spacing adjustments). After final adjustments: same purchase/floor/wish checks plus warehouse item count and image load PASS; restart portion timed out. Full regression and native reload not verified. Direct navigation to test origin blocked by administrator in this environment. No actual localhost or real persistent-browser reload claim.
- Screenshots show test fixtures with seeded level/inventory, not normal initial player data.

## Limits
This is a scoped gem-system enhancement, not a complete reconstruction of all VNG gameplay. The generated art is a visual approximation, not original client art. Exact main quests 148–150, intermediate levels, full original rainbow economy and Moonstone PNG remain unresolved. Do not substitute guessed rules as original data.
