# KVTM R12 — Core Gameplay & Save Integrity

## Scope and baseline
Direct continuation of R11 Full Source. This is a bounded R12 implementation, not all R13–R20 features. No new art, no changes to crop balance, no changes to confirmed cloud rules. The journal UI is an added convenience, not a recovered original VNG screen. Existing visual skin, assets and animation source retained except a targeted coin-render guard. No backend.

## Changes
- Save version 12, migration from v11/v10/v9/v8; older keys retained. Additional v12 validation for inventory/warehouse object shape, negative currency/material counts, slot references and timestamps, friend garden structure, coin payloads and quest/cloud records. Conflict check runs even when the snapshot has no changes. Save status reports last successful write, backup recovery and error; manual save refreshes the status. Existing export/import/backup maintained. No claim of exhaustive validation or atomic cross-tab lock.
- HUD sound toggle now updates persisted setting. Manual and automatic planting share plantCrop(), including inventory, level, pot, already-planted and kingdom seed checks. Existing visual effects remain in callers.
- General shop uses shared quote and purchase functions; invalid currency, quantities, reward-only items, level locks, foreign garden, insufficient funds and safe integer overflow rejected before mutation. UI shows balance/shortage and disables invalid purchases. Existing dedicated cloud gem path remains unchanged.
- Dropped harvest gold has an absolute 14-second collection deadline. Hidden/offscreen coins settle via periodic save loop; visible coins retain animation with a short fallback grace period. Old pending coins without a deadline are credited on restore. Coins are not displayed/collected in a friend's garden by the render loop. Existing direct and manual harvest reward formula retained.
- Daily quest claims disabled in friend gardens, both UI and underlying logic. Guide text updated to reflect 30-minute guardian feeding and actual shovel behavior.
- New Sổ Khu Vườn in Hồ sơ: counts actual pots, ready crops, growing crops, empty pots, unwatered crops and pests by unlocked planting area. Pages of five rows; direct navigation to a selected area; no instant harvesting, free resources or auto-unlocking. Existing classic window skin and assets reused.

## Executed verification
- `node tools/test-cloud.cjs`: 73 PASS.
- `node tools/test-offline.cjs`: 33 PASS (current key changed to v12).
- `node tools/test-career-r11.cjs`: 27 PASS (current key changed to v12), same 7-day scenario outcome as R11: 84 harvests, level 2, 36,358 gold, 1,308 EXP.
- `node tools/test-r12.cjs`: 31 PASS; purchase rejection, planting, garden overview, delayed coins, duplicate settlement, reload in VM, corruption/backup, migration v11, unchanged-snapshot conflict and injected storage write failure with recovery. Total 164 assertions across four suites. Intentional corruption and quota errors appear in output.
- `python tools/verify.py`: 438 files, 483 references, baseline SHA-256 verified.
- `node --check` all source JavaScript (22 files): PASS.
- `python tools/test-r12-browser.py`: actual Chromium inline build with simulated storage: all 413 runtime images valid, profile save controls, journal navigation, successful seed purchase, locked pot disabled, audio option saved, no page errors. Screenshot KVTM_R12_Garden_Log.png. Browser test uses simulated localStorage and does not prove disk persistence.
- `python tools/test-offline-browser.py`: native HTTP navigation blocked by browser policy (ERR_BLOCKED_BY_ADMINISTRATOR at localhost). Native reload and close/reopen not verified. Fixed URL/profile recommended; export JSON periodically. No claim that data can never be lost.

## Remaining work
R13–R20 remain: additional plant assets and variants, deeper pot/guardian systems, long main quest, Ngũ Sắc per floor, map mechanics, actual equipment identities and combat, simulated friends, butterflies/release, seasonal events, level 500+ economy and full UI/UX regression. UI and logic already present remain, not all audited exhaustively. Historical VNG data gaps remain marked in earlier documentation. Offline local save is not cloud sync, not cheat-proof and not a replacement for future online persistence. No change to difficulty parameters in R12. Do not consider Offline final acceptance passed.
