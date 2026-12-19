# R8 validation

## Verified
- `tools/verify.py`: 434 asset files, 479 references, R7.6 original SHA-256 pass.
- `node --check` all source JS, 21 files: pass, including final changes.
- `tools/build.py`: pass, including final changes.
- Chromium inline build before final seed-level and warrior-stat refinements: 409/409 decoded images, 0 broken; fresh level 1 / gold 25000 / two accessible floors; harvest; persistence snapshot -> new browser page restore with test-only storage double (gold, EXP, inventory, planted timestamp, pending coins, house tint, machine level, quest claim, warrior level, warehouse, auto settings); machine collection and insufficient-clover refusal, exact successful upgrade cost; seed purchase, daily task claim and rollover. Zero page errors in that run.
- Final build after refinements: Chromium fresh boot 409/409, zero broken, initial progression conditions confirmed. Full rerun interrupted by environment timeout (not a successful regression pass).

## Blockers
Real browser navigation (localhost and routed HTTPS origin) rejected with ERR_BLOCKED_BY_ADMINISTRATOR. Tests used inline build and a test-only localStorage double, not true native browser reload or filesystem persistence. No test hooks in production HTML. No long playthrough / full UI or full gameplay regression. Final seed gating and combat-stat refinements syntax/build verified but full runtime tests pending. The current scope does not prove all legacy bugs fixed. R7.6 retained for comparison.

## Reproduce on user PC
Run RUN_GAME.bat, open the same localhost URL, buy/plant/water, reload, compare inventory/slots/EXP. Close and reopen Chrome, verify timer advancement. Verify no instant re-claim of daily rewards. `py tools/verify.py`, `py tools/build.py`. Optional Chromium suite requires Python Playwright and Chromium; the recorded test used inline source due to environment limitations.
