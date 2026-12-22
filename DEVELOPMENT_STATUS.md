# Maize Crush development status

Last reviewed: 2026-11-29

## Current verified baseline

- Default branch: main; latest verified code merge is 732344c1345d128b9023be0c3c76bdb5dfeca16c via PR #105 (keyboard connect-path fix). The current layout baseline includes viewport-fitted phone/tablet play, short-window checks and 44px primary touch targets.
- Android identity: `com.maizecrush.zimbabweharvest`, version `1.0.0` (`versionCode 1`), min SDK 24, target SDK 36.
- Gameplay is an original 8×8 connect-path puzzle: drag or use arrow keys + Enter to connect 3+ matching adjacent crops; diagonal connections count; tiles are never swapped.
- Six Zimbabwe-harvest illustrations are bundled: maize, tomato, groundnut, banana, orange and sweet potato. The game includes eight base objective families, mixed multi-goal combinations, marked delivery plots with ordered routes, endless level scaling, local progress, boosters, accessibility options and responsive phone/tablet layouts.
- No ads, analytics or internet permission are included. Game assets are bundled for offline play.

> Historical note: the Stage 6–11 entries below preserve earlier development snapshots. Where their old headings say “in progress” or “pending”, use the current verified baseline, recent mainline increments and remaining release gates in this file as the source of truth.

## Crop artwork and Android device layout — verified

- PR [#69](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/69) fixed SVG rendering in Android WebView by cloning inline crop-symbol paths into each tile, with emoji fallback. Browser and Android game engines remain byte-for-byte identical.
- PR #69 passed gameplay, debug APK, unsigned release candidate/package metadata/temporary signing smoke/Android 15 emulator launch, and compact-phone/tablet runtime smoke. The emulator checks confirmed visible crop artwork, a valid diagonal connection, and that a mismatched drag does not swap crops or consume a move.
- PR [#70](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/70) corrected clipped UIAutomator crop bounds, tablet scroll gesture placement, and mainline device-smoke triggers. Both compact-phone and tablet runtime jobs passed before the PR was squash-merged as `ab2931ad0b9420e56c5c6ecb17d7a91399362a70`.
- The post-merge mainline checks, debug APK, release candidate, phone/tablet runtime smoke, and Pages deployment all passed on commit `ab2931ad0b9420e56c5c6ecb17d7a91399362a70` (runs `42228558109`, `42228558092`, `42228558132`, `42228558089`, `42228558023`).

## Undo round checkpoint — verified and merged

- PR [#71](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/71) fixed a save-state gap: Undo restored the board and counters in memory but did not replace the persisted round checkpoint.
- The restored board, score, moves, booster flags and objective/mission state are now checkpointed after Undo. The Android WebView asset mirrors the browser game engine, and a regression test protects the call ordering.
- All four PR workflows passed on head `98c97451d80d813a356bb9ad6f0f98dfc2d8f5ca`: gameplay checks run `42229218644`, debug APK run `42229218588`, release candidate run `42229218606`, and phone/tablet device smoke run `42229218460`. Both compact-phone and tablet runtime jobs passed.
- PR #71 was squash-merged as `1123ac7b9e56e422f06a44a9f2a647f7b28ae5d3`.
- All five post-merge workflows passed on that exact main commit: gameplay checks `42376143608`, Android debug APK `42376143561`, unsigned release candidate `42376143539`, phone/tablet runtime smoke `42376143645`, and Pages deployment `42376143305`.
- Verified artifacts from the post-merge main commit: debug APK (59,218 bytes), unsigned release candidate package bundle (99,201 bytes), phone smoke screenshots/accessibility snapshot (6,686,567 bytes), and tablet smoke screenshots/accessibility snapshot (11,172,131 bytes). They are available from the [mainline workflow runs](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions).

## Backup restore transaction safety — verified and merged

- The previous importer wrote progress, statistics, level records, daily state, round checkpoint and preferences one key at a time. A storage/quota error partway through could leave a partially imported save.
- Added a reusable storage transaction helper that snapshots every target key before writing, rejects duplicate/invalid entries, applies all updates, and restores attempted keys in reverse order if a write fails. It reports whether rollback completed.
- The backup importer now routes every save-key change through that helper. It distinguishes a failed restore with successful rollback from a rollback that could not fully complete.
- Browser and Android WebView game engines are byte-for-byte identical after the importer change.
- Added regression tests for successful apply/removal, rollback after a quota-style write failure, incomplete rollback reporting, duplicate-key rejection, and importer integration.
- PR [#72](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/72) passed all four workflows on head `7ba575a32be0dbc834d9eaeae7508a9838a79f29`: gameplay checks run `42376819019` (103 tests, 103 passed, 0 failed), debug APK run `42376818989`, unsigned release candidate/Android emulator verification run `42376818994`, and compact-phone/tablet runtime smoke run `42376818956`. Both device profiles passed.
- PR #72 was squash-merged as `1b8350315dea64270bbd6238d88dece973bcce11`.
- All five post-merge main workflows passed on that exact commit: gameplay checks run `42377163215` (103/103), Android debug APK run `42377163123`, unsigned release candidate run `42377163218`, compact-phone/tablet runtime smoke run `42377163295`, and Pages deployment run `42377162736`.
- Verified post-merge artifacts: debug APK (59,688 bytes), unsigned release candidate bundle (100,033 bytes), compact-phone smoke screenshots/accessibility snapshot (6,914,299 bytes), and tablet smoke screenshots/accessibility snapshot (11,692,511 bytes). See the [mainline workflow runs](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions).
- The existing `feature/backup-import-safety` branch was inspected but not merged or reused because it was stale and diverged (5 commits ahead, 159 behind main).

## Android background checkpoint and process-death recovery — verified and merged

- PR [#73](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/73) adds an explicit stable-round checkpoint hook before Android pauses WebView rendering and JavaScript timers. The native `onPause()` requests the checkpoint and only pauses WebView after the evaluation callback; a resume guard prevents a late callback from pausing an active foreground game.
- Browser `pagehide` and `blur` use the same hook. The game skips a checkpoint while a cascade/round mutation is busy, preserving the last stable round rather than serializing a partially settled board.
- The emulator matrix now backgrounds and resumes the Activity, force-stops the app process, relaunches it, and verifies that the same 19-move checkpoint is restored. It also checks diagonal connection, the no-swap rule, and portrait/landscape layout.
- PR #73 passed all four checks on exact head `b77de0fcbaef9b9326f1ac852373df38183b1e52`: gameplay regression checks (105/105; run `42484277667`), Android debug APK (`42484277663`), unsigned release candidate including temporary signing and Android 15 emulator launch (`42484277824`), and compact-phone/tablet process-recovery smoke (`42484277694`). Both device profiles passed.
- PR #73 was squash-merged to `main` as `a394c9ecc882e995656f51e83f67ae6e73df5af4`.
- All five post-merge workflows passed on that exact main commit: gameplay checks 105/105 (`42485630248`), Android debug APK (`42485630191`), unsigned release candidate and Android 15 emulator verification (`42485630195`), compact-phone/tablet runtime smoke (`42485630786`), and Pages deployment (`42485629446`).
- The post-merge phone and tablet logs both explicitly report: `Round checkpoint recovered after process relaunch: 19 moves remain.` Both also confirm the diagonal connect and no-swap behavior. No crash was reported.
- Verified post-merge artifacts: debug APK 60,126 bytes ([workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42485630191)); unsigned release-candidate bundle 100,808 bytes ([workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42485630195)); compact-phone and tablet screenshots/accessibility snapshots ([device workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42485630786)).
- The first intermediate PR device run failed on the tablet's repeated post-relaunch geometry scan; this was a test-harness timing/visibility issue. The helper was corrected to wait for the accessible board and expected move counter without repeating geometry already checked earlier. The final PR and post-merge phone/tablet runs both passed.

## Remaining release gates

- Test on physical devices (Android 7/API 24+, current Android, compact phone and tablet); emulator coverage is not a substitute.
- Validate low-memory/slower-device performance, long sessions, background/resume, process recreation, rotation, all objective types, endless progression, save/restore and backup-import safety.
- Review launcher icon, package identity, permissions, privacy policy, screenshots, store descriptions, age/content rating and current store declarations.
- Release APK/AAB outputs are unsigned. Temporary CI signing is only a pipeline smoke test. Never commit a keystore, password or signing token, and do not sign or publish without explicit authorization and the user's credentials.

## Latest increment

- Merged to `main` as `a394c9ecc882e995656f51e83f67ae6e73df5af4` via PR #73.
- The increment changed the Android Activity lifecycle, browser and Android WebView game checkpoint hook, lifecycle/security regression tests, compact-phone/tablet process-relaunch smoke helper and this status log.
- The exact PR head passed 105 gameplay tests, Android debug/release builds, temporary CI signing smoke, Android 15 release-emulator launch, and both phone/tablet process-recovery smoke jobs. All five post-merge workflows passed on the exact merge commit.
- No game rules, art, ads, Android identity, permissions, release signing credentials, or generated build outputs were changed.
- Next milestone: audit performance and memory behavior on modest Android devices and during longer play sessions. Physical-device testing, full objective/endless-progression QA, and user-controlled release signing remain open.


## Emulator-free visual QA — verified and merged

- PR [#74](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/74) was squash-merged to `main` on 2026-11-09 as `103c0030b7338a1936f661ca8ef7ea7a40659fb7`.
- Normal push and pull-request validation no longer depends on Android emulator startup. Android debug/release builds, package metadata checks, release asset parity, temporary CI signing smoke, and the existing gameplay tests remain mandatory.
- Playwright Chromium browser QA runs on Ubuntu 24.04 against the shared HTML/CSS/JavaScript assets bundled into Android WebView. It checks compact mobile (390×844) and tablet (1024×768), takes initial and post-interaction screenshots, checks horizontal overflow and browser errors, verifies mismatched drags do not swap crops or consume moves, and verifies a valid diagonal three-crop connection, score increase, hint and settings interactions.
- The first tablet browser attempt exposed a test-harness issue: its simulated pointer coordinates targeted tiles below the browser viewport. The helper now scrolls the board into view and selects only visible adjacent/diagonal tiles. Both mobile and tablet browser tests then passed, with no browser console errors.
- Verified on the exact merged main commit `103c0030b7338a1936f661ca8ef7ea7a40659fb7`: gameplay checks run `42576437943`; Android debug APK run `42576437897`; unsigned release candidate and temporary signing smoke run `42576437918`; browser visual QA and debug build run `42576437954`; Pages deployment run `42576437416`. All five workflows passed.
- Browser QA uploaded four screenshots (mobile/tablet, initial/after interactions) and structured `results.json` as a GitHub Actions artifact. The results confirmed both viewports had no horizontal overflow; both rejected mismatched drags without spending a move and accepted a diagonal connection scoring 30 points while spending exactly one move.
- The emulator matrix and release-candidate emulator launch remain available only through manual workflow dispatch as optional diagnostics. They are skipped on normal push/PR checks. This browser coverage is not a substitute for physical Android WebView, native Activity lifecycle or hardware testing; physical-device verification remains a release gate.
- No gameplay rules, crop art, package identity, permissions, ads, internet access, production signing credentials or signing secrets were changed.
- A post-merge stability follow-up commit `937fa6d1e23696330682c4d8d8e8736ec087a022` synchronizes browser pointer gestures with each selected tile and uses denser mouse sampling, avoiding timing-sensitive diagonal-drag assertions. On that exact main commit, gameplay checks `42576874464`, Android APK `42576874472`, release candidate/signing smoke `42576874365`, browser visual QA/debug APK `42576874332`, and Pages deployment `42576874442` all passed.
- Next milestone: inspect the captured screenshots as part of each QA review and complete physical-device checks for lifecycle recovery, longer sessions, all objectives and performance before release signing.


## Board gesture rendering efficiency — verified and merged

- PR [#75](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/75) was squash-merged into `main` on 2026-11-09 as `5bc9b586539ad07ba99074be6047c1c8d2e00abf`. The PR head was `556ddf79a3a2e6fd8c7932b2238edcd1a0e2575f`.
- The pointer hot path now uses `document.elementFromPoint()` instead of scanning the 64 crop tiles and reading every tile's bounds on each pointer event. Board rendering caches tile references and the connection SVG nodes; path rendering updates only tiles whose selected, hinted or endpoint state changes. The redundant second hit-test fallback was removed.
- Browser visual QA passed on compact mobile (390×844) and tablet (1024×768), both on the PR head and again on the merged main commit. Both profiles had no horizontal overflow; mismatched drags did not swap crops or spend a move; valid diagonal connections scored 30 points and spent exactly one move. There were no browser errors.
- The Playwright instrumentation measured the tested three-crop path at **6 crop-tile bounds reads, 3 board bounds reads and 0 board-wide selector calls** on each viewport. This verifies lower DOM/layout work in the tested gesture path; it is not a frame-rate benchmark or a substitute for low-end hardware profiling.
- The initial PR browser attempt failed because the test probe also counted three expected `clearCells` selectors after pointer release. The probe was narrowed to measure path selection before release; the corrected rerun passed. No gameplay rule change was made.
- Exact PR-head checks passed: gameplay tests run `42626799507` (**107/107**), Android debug APK run `42626799556` (60,370 bytes), browser visual QA run `42626799529` (artifact `13677979735`), and unsigned release candidate run `42626799594` (101,237 bytes).
- All five post-merge main workflows passed on exact merge commit `5bc9b586539ad07ba99074be6047c1c8d2e00abf`: gameplay checks run `42627201710` (**107/107**), Android debug APK run `42627201737` (60,369 bytes), browser visual QA/debug build run `42627201639`, unsigned release candidate run `42627201725` (101,237 bytes), and Pages deployment run `42627198493`.
- Post-merge artifacts were verified: [debug APK](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42627201737), [unsigned release candidate APK/AAB](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42627201725), and [mobile/tablet screenshots plus results](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42627201639). The screenshots and `results.json` were downloaded and inspected.
- The Android release candidate's package metadata, browser/Android asset parity, release outputs and temporary CI signing smoke all passed. The candidate remains unsigned with the user's own credentials; the temporary CI key is not a production signing key.
- Real Android emulator diagnostics were skipped on normal push/PR runs, and no physical-device, low-memory, long-session or frame-rate result is claimed. Physical-device testing remains a release gate.

## Long-session browser memory soak — verified and merged

- PR [#76](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/76) was squash-merged into `main` on 2026-11-09 as `31a0385c0f641c3ded68a1da943d0cc50eede751`.
- The Playwright browser QA now performs 20 valid three-crop connections per viewport across five fresh rounds (four restarts) on compact mobile (390×844) and tablet (1024×768). It verifies the score increases, exactly one move is consumed per harvest, and a valid 8×8 stable round checkpoint is persisted after every harvest: **20/20 checkpoints per viewport**.
- Both viewports retained the core rules: mismatched adjacent drags did not swap crops or spend moves; a diagonal three-crop connection scored 30 points. There was no horizontal overflow. Board widths were 374px on mobile and 930.8px on tablet.
- Gesture layout instrumentation remained at **6 crop-tile bounds reads, 3 board bounds reads and 0 board-wide selector calls** for the tested diagonal path on each viewport.
- After explicit Chromium garbage collection, mobile DOM nodes changed from 912 to 910 (**−2**), and retained JavaScript heap rose from 2,274,708 to 2,419,988 bytes (**+145,280 bytes**). Tablet DOM nodes changed from 907 to 905 (**−2**), and retained heap rose from 2,247,788 to 2,409,380 bytes (**+161,592 bytes**). Both are comfortably within the browser regression guardrails of +160 nodes and +8 MiB. These Chromium measurements do not represent Android native/WebView hardware memory.
- The first PR runs exposed harness issues: a syntax error, then coordinate sampling during the staggered 0.26-second tile-arrival animation. The harness now runs `node --check` before downloading Chromium and waits for tile animations to finish after load, shuffle, restart and harvest. The soak verifies all three selected cells before release.
- Exact PR-head validation passed on `dd55db2cfa058e2ac058cc2d3571e94f7b7ec0d7`: gameplay checks **107/107**, Android debug APK, unsigned release candidate/package metadata/temporary signing smoke, and browser visual QA. The PR browser artifact `13680506674` was downloaded and inspected.
- All five post-merge main workflows passed on exact merge commit `31a0385c0f641c3ded68a1da943d0cc50eede751`: gameplay checks run `42630167736` (**107/107**), Android debug APK run `42630167663`, unsigned release candidate run `42630167696`, browser visual QA run `42630167671`, and Pages deployment run `42630166547`.
- Verified post-merge artifacts: [debug APK](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42630167663) (`60,366` bytes), [unsigned release APK/AAB candidate](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42630167696) (`101,237` bytes), and [mobile/tablet screenshots plus soak results](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42630167671) (artifact `13680701917`, `4,532,358` bytes).
- No game rules, crop art, Android identity, permissions, signing credentials, ads or paid services changed. The release candidate remains unsigned.

## Follow-up: stable-round soak edge case — verified and merged

- PR [#77](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/77) was squash-merged into `main` on 2026-11-09 as `2dcb697b357e63fd6bf8810c130f4fb9cb0e4412`.
- The previous browser wait could time out when a legitimate level-complete/failed state appeared. The soak now waits for the saved checkpoint to match the expected moves and score, includes diagnostic state if it times out, uses two harvests per round, and closes legitimate result dialogs before restarting.
- Exact PR-head validation passed on `6a2a325faa6043b24fb96cbd05e6efc79924796f`: gameplay checks **107/107**, Android debug APK, unsigned release candidate/package metadata/temporary signing smoke, and browser visual QA. PR-head browser results artifact `13680379278` was downloaded and inspected.
- The hardened soak completed **20 harvests and 20 stable checkpoints on each viewport**. Mobile: 10 rounds, 9 restarts, DOM nodes 916→906 (−10), JS heap 2,288,640→2,465,644 bytes (+177,004). Tablet: 10 rounds, 9 restarts, DOM nodes 901→916 (+15), JS heap 2,247,720→2,422,044 bytes (+174,324). Both stayed below the +160-node and +8 MiB browser guardrails.
- Both profiles continued to reject mismatched drags without consuming a move, accept a diagonal connection, and preserve 8×8 checkpoints. Board widths remained 374px on mobile and 930.8px on tablet with no document overflow. Gesture instrumentation remained 6 tile bounds reads, 3 board bounds reads and 0 board-wide selector calls.
- Verified PR-head artifacts: [debug APK](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42631089705) (`60,372` bytes), [unsigned release candidate](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42631089556) (`101,237` bytes), and [browser screenshots/results](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/42631090121) (artifact `13680379278`, `4,551,625` bytes).
- Post-merge mainline verification on `2dcb697b357e63fd6bf8810c130f4fb9cb0e4412`: gameplay tests passed **107/107** (run `42631442561`); Android debug APK passed (run `42631442776`); unsigned release candidate and temporary signing smoke passed (run `42631442570`). Browser visual QA (run `42631442798`) and Pages deployment (run `42631441325`) were still running when this log entry was written; check their final conclusions before relying on post-merge browser/deployment status.
- Browser heap figures are Chromium metrics only, not proof of Android native/WebView performance. No physical device was connected or tested. Release candidate remains unsigned; no signing credentials, ads or paid services were added.

## Next milestone

Complete real-device Android WebView validation on at least one modest/older phone and one current phone or tablet, covering 20+ harvest sessions, repeated cascades, process/background recovery, rotation, all objective types, and low-memory behavior. Browser soak is repeatable shared-asset QA only and cannot establish physical Android performance. Then complete final app identity, permission, privacy and store-package review before declaring the unsigned APK/AAB ready for the user's signing credentials.


## Android system backup privacy disclosure — verified and merged

- PR [#78](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/78) was squash-merged into `main` on 2026-11-10 as `b08622f2428e74fee7a4a4a8fd1ee8307eee5ae8`.
- The Android manifest explicitly sets `android:allowBackup="true"`. The previous privacy policy described local storage and user-created JSON exports but omitted Android-managed Auto Backup and device-to-device transfers. The public policy and bundled Android copy now explain eligible system backups, device/provider-managed retention, and the distinction from Maize Crush-operated services and optional JSON exports.
- Added a security regression test for the manifest setting, backup disclosure, and exact browser/Android privacy-policy parity. Added a release checklist item for backup/restore and privacy review. Both policy copies are byte-identical.
- Initial PR test attempt reported 107 passed and 1 failed because the assertion expected different wording from the policy. Corrected the assertion and reran on exact PR head `c6da277c9436c100bd7d983b1408b34f62c66bf5`: **108/108 gameplay/security checks passed** (run `42824675213`; earlier corrected run `42824618046` also passed 108/108).
- PR-head Android debug build passed (run `42824675524`; artifact `13768147919`, 60,862 bytes). Unsigned release APK/AAB build and temporary CI signing verification passed (run `42824675568`; artifact `13769090676`, 102,005 bytes). Browser mobile/tablet visual QA passed (run `42824675543`; artifact `13767759785`, 4,600,027 bytes). The optional Android emulator diagnostic was skipped because it is manual-dispatch-only; no physical Android backup/restore test is claimed.
- The PR changed only the two privacy-policy copies, security regression tests, release checklist and development log. No gameplay/runtime code, manifest permission, app identity, signing configuration, ads or paid services changed. Release APK/AAB artifacts remain unsigned.
- Post-merge mainline validation on development-log commit `72a56b0bcf34acc12c88c7d2a07708f5f7ae3a07` passed: gameplay/security checks **108/108** (run `42824997315`), Android debug APK (run `42824997316`, artifact `13769630287`, 60,860 bytes), unsigned release APK/AAB and temporary CI signing verification (run `42824997341`, artifact `13769800107`, 102,005 bytes), browser mobile/tablet visual QA (run `42824997343`, artifact `13768796355`, 4,547,140 bytes), and GitHub Pages deployment (run `42824997320`). The optional Android emulator diagnostic in browser QA was skipped because it is manual-dispatch-only; no physical-device test is claimed.

## Next milestone

Complete physical Android WebView and system-backup/device-transfer validation on a modest/older phone and a current phone or tablet, including 20+ harvest sessions, repeated cascades, process/background recovery, rotation, all objective types, low-memory behavior, and backup/restore settings. Browser/CI checks do not prove physical-device, low-memory or manufacturer-specific behavior. Then finish the signed-build identity, permissions, privacy and store-package review before declaring the unsigned APK/AAB ready for the user's signing credentials.


## Vibrant fantasy-farming redesign — foundation

- Started the approved redesign on dedicated branch `redesign/vibrant-fantasy-foundation`, based on main commit `e9a314ab4858d2ee44c8a6218e07667917d94334`.
- Added semantic design tokens for the fantasy-farming world palette, crop colors, card surfaces, typography colors, spacing, radii, shadows, and motion timing.
- Kept all existing rendered colors and gameplay styles unchanged in this foundation increment; the tokens prepare the upcoming background, journey-map, and adaptive-layout work without changing game behavior.
- Updated browser and Android WebView stylesheets together. They must remain byte-for-byte identical and are checked by the Android release-candidate workflow.
- No game rules, saved progress format, Android identity, permissions, privacy behavior, ads, signing configuration, or release artifacts changed.
- Validation pending: gameplay regression tests and browser/Android asset-parity/build workflows on this branch. No physical-device result is claimed.

## Next milestone

Use the approved vibrant fantasy-farming tokens to introduce original world scenery and the visual identity, then build the winding journey map while preserving saved level progress.


## Vibrant fantasy-farming redesign — stage 2 in progress

- Created draft PR [#79](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/79) from `redesign/vibrant-fantasy-foundation`; it remains unmerged.
- Stage 1 added shared design tokens for the fantasy farming world, crop colours, surfaces, spacing, shadows and motion.
- Stage 1 CI passed: gameplay checks (run `42897189426`), browser/mobile/tablet visual and interaction QA (run `42897190437`), Android debug APK (run `42897189503`), and release-candidate build plus browser/Android asset parity (run `42897189484`). Optional emulator launch was skipped.
- Stage 2 applies a bright sky, sunlit hills, field rows, warm harvest surfaces, clearer controls and colourful crop-field styling. Browser and Android WebView stylesheets are updated together.
- Next: inspect browser screenshots at compact-phone and tablet sizes, then continue with the winding journey-map presentation. Do not claim physical-device verification from browser QA.


## Vibrant fantasy-farming redesign — stage 3 in progress

- Stage 2 branch `redesign/vibrant-fantasy-foundation` was merged into `main` via PR #79 after gameplay tests, browser/mobile/tablet visual QA, Android APK, and release-candidate workflows passed. Merge commit: `24ab0b3190ea01300a2807c716b23e3cfeb949e0`.
- Stage 3 branch: `redesign/winding-harvest-journey-map`.
- Reworked the existing level browser into a bright countryside journey: winding dotted farm trail, chapter scenery, objective icons, unlocked/current/locked level treatments, and responsive map sizing.
- Kept the existing level data, paging, unlock rules, replay selection, and saved progression logic intact. The route and scenery are decorative only.
- Browser and Android WebView CSS are updated together and must remain byte-for-byte identical.
- Validation pending: gameplay tests, browser/mobile/tablet visual QA, Android builds and release-candidate parity. No physical-device result is claimed.


## Fantasy harvest gameplay screen — stage 4 in progress

- Stage 3 winding Harvest Trail map was merged through PR #80; merge commit: `fdd643ae3fb3907bb5ad62a404271863ebe6a113`.
- Stage 4 branch: `redesign/fantasy-harvest-gameplay`.
- Reworked the play panel with warm harvest-card surfaces, clearer score/goal/move panels, objective and mission progress cards, a grassy framed crop field, and distinct harvest controls.
- Preserved the existing game markup, game engine, connect-path rules, objective logic, save format, and Android identity. This increment is CSS-only apart from the offline cache version update.
- Browser and Android WebView stylesheets and service workers are mirrored byte-for-byte; cache advanced to v5 so returning players refresh the new presentation.
- Validation pending: gameplay regression tests, browser/mobile/tablet visual QA, Android builds, and release-candidate parity. No physical-device result is claimed.


## Immersive farm-world backdrop — stage 5 in progress

- Stage 4 fantasy harvest gameplay screen was merged through PR #81; merge commit: `63e01852627871faad9a8e044bf14fbc3431eb36`.
- Stage 5 branch: `redesign/immersive-farm-world-backdrop`.
- Added layered sky glow, rolling green hills and subtle field-row textures behind the game, with a glassy framed top bar and crop guide.
- Added gentle floating crop-card motion with reduced-motion support; existing puzzle UI and game logic are untouched.
- Browser and Android WebView stylesheets and service workers are mirrored byte-for-byte; offline shell cache advanced to v6.
- Validation pending: gameplay regression checks, browser visual QA, Android builds and release-candidate parity. No physical-device result is claimed.


## Stronger opening challenge — stage 6 in progress

- Based on the verified Stage 5 merge `5bf5260b107dc5de2ab49e983ee15ab07ff94d40`.
- Audited the existing first 20 score goals, move budgets and eight rotating objective types. The opening chapter previously began at 500 points and 20 moves, with objective difficulty staying flat across the first seven levels.
- Raised the first-level score target to 650 and set a smoother opening score progression through level 20 (ending at 6,500). Reduced the opening move budget to 18, then increased it gradually to 28 by level 20.
- Kept the established objective scaling rules intact after regression review; added regression coverage for the opening eight objective targets and move budgets.
- Browser and Android WebView game engines and service workers are updated together; offline cache advanced from v6 to v7.
- Preserved the 8×8 board, connect-not-swap and diagonal path rules, crop roster, save/checkpoint format, boosters, achievements, endless level support, Android identity and offline operation.
- Validation pending on this PR: gameplay/security regression suite, browser phone/tablet visual QA, Android debug/APK and release-candidate asset-parity workflows. No physical-device test is claimed.

- CI correction: keep the established objective scaling bands intact; the opening challenge is rebalanced through score goals and move budgets, not by unexpectedly changing unrelated objective progression. Browser soak now reads the current displayed level before checking its restart move budget.


## Stage 6 corrective follow-up — validation required

- PR #83 was automatically merged by GitHub as `6762dfa27c5e2fa0442f83c4d508b3604fc8a876` before its failing checks were resolved. Its checks did fail; this is not a verified release.
- Corrective branch restores the established objective scaling formula while retaining the new opening score goals and move budgets.
- Browser long-session QA now derives the expected restart move count from the currently displayed level, rather than assuming the player is still on level 1 after earlier gameplay interactions.
- Browser and Android WebView game engines remain byte-identical. Corrective PR and fresh CI validation are required before Stage 6 can be considered complete.


## Stage 8 — research-led viewport-fitted gameplay HUD (in review)

- Audit found the previous focus-play layout could still allow the 8×8 board or action dock to extend beyond the visible phone viewport. The game had no reliable compact-phone fit assertion.
- Research applied: Apple WWDC24 game UI advice to anchor interface zones and respect safe areas; Android adaptive-layout guidance to reflow and use panes; Roblox adaptive-design guidance to move secondary actions into collapsible menus. The resulting play screen prioritises the board, persistent score/goal/moves, the primary objective and a fixed touch dock.
- Phones use a bounded one-column HUD; tablets/wider screens use a two-pane board + side-HUD composition. The visual refresh uses a sunny Zimbabwe countryside palette and warm harvest card while preserving the crop tile artwork.
- Secondary features remain in More; the optional bonus mission continues tracking but does not consume permanent active-play space.
- Browser and Android WebView CSS/HTML/service-worker assets remain byte-identical; gameplay engine and save format are unchanged. Offline cache is v9.
- Browser QA now includes compact phone, standard phone, tablet portrait, tablet landscape and wide landscape viewport checks for no document scrolling, full board visibility and visible action controls. These are browser tests, not physical-device tests.


## Stage 9 — portrait-tablet board fit and primary action dock

- Follow-up to merged research-led PR #90 (`ab1006320cb8c9eff4f1d0567ab7088122bad443`). Review of its actual Chromium screenshots showed the tablet portrait and landscape HUDs left too much unused space around a 496px / 408px board, while phone play still used a five-action two-row dock.
- Portrait phones and portrait tablets now use a board-first single-column layout. On the 800×1280 tablet profile the square field can use nearly the full available width; the bonus mission remains visible in the expanded portrait-tablet HUD.
- Landscape tablets keep a side-HUD composition and get a larger square field. Four frequently used actions stay in the primary dock; Fresh Field and Focus Play move into More.
- Browser and Android WebView markup/styles/service workers remain byte-identical. Offline cache advances from v9 to v10.
- Browser QA checks 360×640, 390×844, 800×1280, 1024×768, 1280×720 and 844×390. It asserts no document scrolling, zero scroll offset, square board geometry, full board visibility, a single portrait action row and touch targets of at least 40px. Long-session QA no longer scrolls the board into view.
- Verified on the latest main commit `5b02a8c38d33b6f1bfff89d0b4f0d9a7b3510578`: gameplay checks (112/112), Android debug APK, unsigned release APK/AAB candidate, browser visual QA and GitHub Pages deployment all passed (runs `42980311176`, `42980311520`, `42980311256`, `42980311210`, `42980310796`). The release workflow confirmed package `com.maizecrush.zimbabweharvest`, version `1.0.0` / code 1, min SDK 24, target SDK 36 and label `Maize Crush`. The temporary CI key smoke test verified APK/AAB signing; it is not the user's release key. Browser QA is not a physical-device test, and the optional emulator diagnostic was skipped.


## Stage 10 — Android release metadata and launcher asset regression guards (verified and merged)

- PR [#95](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/95) was squash-merged to `main` on 2026-11-12 as `1c9fcce3140068fa6c777f073adaae792f1b62e1`; PR head: `40990818c838b7010569bdfa6365ce9023f59aee`.
- Added `tests/android-release-metadata.test.js` to protect namespace/application ID, positive version code and semantic version name, min/target/compile SDK levels, release-checklist consistency, release workflow metadata assertions, adaptive and legacy launcher icon references, and the current offline-only permission surface.
- The increment is test-only: no gameplay behavior, Android identity, manifest permissions, art, saved data, signing credentials or release outputs were changed.
- Exact PR-head validation passed: **115/115 tests** (run `43034463824`), Android APK (run `43034463720`), unsigned release candidate (run `43034463632`), and browser visual QA (run `43034464032`). The first browser attempt failed while Ubuntu apt mirrors temporarily failed DNS resolution; only the failed browser job was rerun, and the retry passed. Optional emulator diagnostics were skipped.
- All five post-merge workflows passed on exact main commit `1c9fcce3140068fa6c777f073adaae792f1b62e1`: gameplay/security checks **115/115** (run `43226069827`), Android debug APK (run `43226070085`), unsigned release candidate (run `43226070058`), browser visual QA (run `43226070219`), and GitHub Pages deployment (run `43226069808`).
- Verified post-merge artifacts: Android debug APK (73,797 bytes; [workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/43226070085)), unsigned release APK/AAB candidate bundle (121,070 bytes; [workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/43226070058)), and browser QA screenshots/results (3,378,619 bytes; [workflow](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/43226070219)).
- Browser results on 390×844 mobile and 1024×768 tablet confirmed mismatched drags are rejected without swapping or spending a move, diagonal three-crop connections work and score 30 points, and 20 harvests complete per profile. The responsive viewport checks reported zero page scroll. This is Chromium/shared-asset evidence, not physical Android hardware testing.
- The release workflow built the APK/AAB and verified them with a temporary CI smoke-test key. That key is disposable and is not the user's production signing identity; release outputs remain unsigned for the user.

## Recent mainline gameplay increments — verified

- PR [#101](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/101) raised primary gameplay touch-target checks to 44px; merge commit 5a7140d0614880ac80ed61823063fbb8b88dc077.
- PR [#102](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/102) introduced mixed multi-goal harvest objectives; merge commit c201919af5ab5d7ee56b232b9b58bf1248a34842.
- PR [#103](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/103) added marked delivery plots as level tasks; merge commit 8cbf8d5831e12b3b8578352c7a944d81422528fa.
- PR [#104](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/104) added ordered harvest-delivery routes; out-of-order stops are rejected and route state is normalized on restore. Merge commit 641f5b40aff2e8a08f5b7dd42a6af2e301ddbfe6.
- Mainline validation on 641f5b40aff2e8a08f5b7dd42a6af2e301ddbfe6 passed 124/124 tests, Android APK, unsigned release candidate, browser visual QA and Pages deployment (runs 43287518137, 43287518198, 43287518251, 43287518104, 43287517268).

## Current next milestone

Complete physical Android WebView validation on a modest/older phone and a current phone or tablet, then profile low-memory and long-session performance. Continue checking all eight base objective families, mixed multi-goal combinations and ordered delivery routes, endless progression, backup/restore, background/process recovery, rotation, TalkBack and hardware-keyboard behavior where available. Browser/CI results do not replace physical-device testing. Keep release signing and publication blocked until all release-readiness gates pass and the user supplies credentials and explicit authorization.


## Stage 11 — shorter viewport and browser-chrome fit correction

- Research reviewed: Apple HIG Layout and WWDC24 game-interface guidance recommend anchoring HUD zones instead of scaling the entire interface, preserving comfortable control sizes, respecting safe areas and adapting to the actual available window size. Unity's multi-resolution guidance similarly recommends validating multiple aspect ratios and resolutions.
- Audit finding: Stage 9 validated a full 800×1280 portrait tablet viewport but did not include shorter 800px-wide portrait windows that occur when browser/system chrome or split-screen reduces the usable height. Its tablet board sizing was based on viewport width and a 360px height allowance, leaving insufficient headroom on shorter windows.
- Correction: introduce a compact portrait-tablet breakpoint for available heights up to 1199px. It reduces only secondary spacing and board dimensions; primary actions retain at least 44px targets, and the board remains square.
- QA now adds 800×1100 and 800×1024 tablet windows, checks document and body scroll heights, shell bounds, every visible HUD region (level, stats, objective, mission, board heading, board, feedback and action dock), overlap, clipping, square-board geometry and minimum action-target height. Viewport screenshots are captured at the actual viewport size rather than full-page.
- Browser and Android WebView styles remain byte-identical; service worker cache advances v10 → v11. No game logic, connect rules, progression, boosters, saves, art identity or offline behavior changes.
- Verification carried into mainline: browser QA checks 800×1100 and 800×1024 short portrait windows, full HUD bounds, overlap, square-board geometry and 44px actions. The current mainline browser QA run 43432187316 passed. This remains Chromium evidence, not physical Android hardware testing.

## Stage 16 — keyboard connect-path accessibility (verified and merged)

- Audit found that the help text advertised arrow-key navigation and Enter-to-connect, but the second keyboard-generated activation was rejected: the click handler treated the in-progress keyboard path as an active pointer drag.
- Corrected the click guard to block clicks while a real pointer is captured (activePointerId), while allowing keyboard-generated button clicks to extend the same connect path. Browser and Android WebView game.js remain byte-for-byte identical.
- Advanced the offline shell cache from v15 to v16 and mirrored the service worker into Android assets so existing offline installs refresh the keyboard fix.
- Browser QA now exercises both compact mobile (390×844) and tablet (1024×768): arrow keys + Enter must reject a mismatched crop without swapping tiles or spending a move, then complete a valid diagonal three-crop path, increase the score by 30 and spend exactly one move. Each profile also completed the existing 20-harvest long-session soak.
- PR #105 passed 126/126 tests on head 33e03396d964485e76e80f47b5358fc2cbdd0186 (run 43431877822), plus Android APK (run 43431877728), unsigned release candidate (run 43431877725) and browser visual QA/debug APK (run 43431877778).
- PR #105 was squash-merged to main as 732344c1345d128b9023be0c3c76bdb5dfeca16c. All five post-merge workflows passed on that exact commit: gameplay tests 126/126 (43432186967), Android APK (43432186959), unsigned release candidate (43432186891), browser visual QA/debug build (43432187316) and Pages deployment (43432186102).
- Verified mainline artifacts: Android debug APK, 76,260 bytes (workflow 43432186959); unsigned APK/AAB release candidate bundle, 125,008 bytes (workflow 43432186891); browser screenshots/results, 4,380,272 bytes (workflow 43432187316). These artifacts are build/QA evidence, not a signed public release.
- The optional emulator diagnostic was skipped. Browser keyboard checks do not replace testing with an external keyboard, TalkBack or touch gestures on physical Android devices. No production signing credentials were added, and no signing or publishing was performed.
- Next milestone: physical-device validation of the full objective/progression set and modest-device performance before considering release signing.

## 3D Zimbabwe Harvest Trail — authored terrain and rural settlement

- PR [#129](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/129) was merged to `main` as `1f78573795b2ac5482b18dece1e24ce4a7f89cb2`. Its Blender source builds a sculpted Zimbabwe countryside, continuous winding asphalt road and red-earth shoulders, raised centre markings, granite kopjes, msasa trees and cultivated field plots. The resulting GLB is generated in CI and mirrored byte-for-byte into Android WebView assets; the Babylon.js road map uses physical level gates on the terrain.
- PR [#130](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/130) adds a Blender-authored rural settlement model: two differently sized homes with plaster walls, corrugated roofs and verandas; a round grain store; elevated water tank; community borehole; kraal fencing; kitchen garden; firewood stack and washing line. Two instances are positioned against the sculpted terrain. The remaining procedural roadside houses and placeholder river tube are removed.
- The settlement GLB is generated from `scripts/build_harvest_world_settlement.py` in the Android, release-candidate, signed-release and web/browser workflows. Geometry is batched by material with a maximum 12-mesh budget, checked for valid GLB structure and byte-identical web/Android copies, and added to offline service-worker cache v26.
- At code head `a57be07f9167aa51f689acc1025dd2edb2205045`, PR #130's gameplay checks, Android debug APK, unsigned release candidate and browser visual QA all completed successfully (runs `43602439356`, `43602439367`, `43602439347`, `43602439361`). The optional emulator diagnostic was skipped. README art direction now explicitly calls for authentic Zimbabwean homesteads while avoiding cartoon/stereotyped hut clip-art.
- This is CI/browser evidence only. Physical Android WebView, low-memory performance and sustained play on modest devices remain release gates. Production signing credentials have not been added; no signing or publishing is authorized.
- Visual review of the PR #130 browser artifact showed that the settlement GLBs loaded but their roadside buildings were too far from the mobile camera framing to read clearly. PR #130 remains open while the homesteads are repositioned beside the road, the camera is made to follow the active level without zooming out, and browser QA asserts camera travel, stable radius and settlement proximity. Revalidate and merge only when all required checks pass on the exact updated head.


## 3D Harvest Trail visual framing correction — in progress

- Inspected PR #130's actual browser screenshots from artifact `14116892735` at 390×844 and 1024×768. The terrain and winding road rendered, and the settlement GLBs loaded, but the homes were outside the useful mobile camera framing. A green CI result alone was not enough to accept the requested real-house presentation.
- The camera's previous `setTarget` path rebuilt its radius/angles from the old fixed camera position. Focusing a later level could therefore zoom out rather than travel along the road. The correction preserves alpha/beta/radius while animating or setting the target, so camera position follows the active level.
- The Blender-authored farmstead and two settlement instances are being moved to roadside positions near levels 1–3. Browser QA will verify that focusing level 3 moves camera position and target together, preserves the 39-unit radius, and places an authored settlement within 18 world units of the selected gate; it also captures the phone/tablet settlement views.
- Previous documentation-aligned PR head `a9d1b55c7522f5a7281425119a2f9cf4297740a1` passed 141/141 gameplay tests, Android debug APK, unsigned release candidate and browser visual QA. Those checks predate this framing correction and are not evidence for the new code.
- Next step: run the full PR workflows on the framing-fix commit, inspect the refreshed screenshots, then merge PR #130 only if the houses are visibly framed and every required check passes. Physical Android and modest-device validation remain release gates.


### Camera-follow regression found and corrected

- The first framing-fix browser run caught a real camera bug: the selected level target moved to gate 3, but the camera position stayed at the initial gate and its measured distance expanded to 106.8 world units instead of the intended 39. The new assertion failed rather than accepting a zoomed-out view.
- The correction now moves the camera target and position by the same road delta during animation. Instant focus updates preserve the current camera offset and explicitly set the corresponding position. This keeps the camera at its intended radius while travelling along the road.
- The failure was recorded from browser QA run `43603734644` on head `a29e07619d4f27ee2a6c5d3fe962027ac66f8ae1`; gameplay tests (141/141), Android debug APK and unsigned release candidate passed on that head. The browser failure blocks PR #130 merge until a fresh run proves camera travel and settlement framing.


### Babylon animation API correction

- The camera-follow browser run on head `3ced950be8ceb76862ba60caf0949433bff6d52f` verified that instant focus now keeps the camera at the intended 39-unit radius and moves it with the selected level. The animated path then exposed a Babylon.js API misuse: the numeric speed value `1` was passed in the easing-function slot, producing `f.ease is not a function` on tablet.
- Corrected both camera animations to pass `undefined` for the optional easing function and the completion callback in its documented argument position. The final callback now runs only after both target and position animations complete, then reapplies the exact destination camera position and clears the override. Starting or disposing the scene also stops in-flight camera animations.
- The browser QA failure is recorded in run `43604224127`; gameplay tests (141/141), Android debug APK and unsigned release candidate passed on head `3ced950be8ceb76862ba60caf0949433bff6d52f`. The updated animation code is not yet validated.
- Next step: rerun tests, APK/release builds and phone/tablet browser QA on the corrected commit; inspect screenshots at levels 1 and 3 before merging PR #130.


### Level-3 settlement framing — screen-space verification added (CI pending)

- Inspected the latest PR #130 browser artifact `14118112732` on head `a8c824a78dbac45e820acf48332ae05456c11cf3`. The initial 390×844 map showed the roadside farmstead, but the level-3 focused screenshot did not show a house; at 1024×768 the settlement was only partly visible at the left edge.
- The previous camera test checked only that a settlement anchor was within 18 world units of gate 3. That did not prove the authored buildings were actually inside the camera viewport.
- Moved the western settlement anchor from 12.5 to 4.5 world units west of the road centreline while retaining the 0.72 scale and road-facing rotation. This places the main house closer to the camera centreline while keeping the yard beside, not across, the road.
- Added projected screen-space bounds for the imported settlement meshes and made mobile/tablet browser QA fail unless at least one settlement model has a meaningful visible area after the camera follows level 3. The existing camera travel and 39-unit radius checks remain in place.
- Next step: run the complete PR checks, inspect refreshed level-3 screenshots at 390×844 and 1024×768, and merge PR #130 only if the actual homes are visible and every required workflow passes on the same head. Physical Android validation remains outstanding.


### CI correction — keep the browser and Android 3D runtime in parity

- The first validation run for screen-space settlement framing, workflow `43605996459` on head `b3cfa5389da3bb3800d6c89d8e9c54236d576104`, failed one of 141 Node tests at `tests/harvest-world-3d.test.js:14`. The browser 3D runtime had the new camera projection and west-settlement position, but the Android WebView copy and the exact-position regression expectation were still on the previous version.
- This was a parity/test-maintenance failure, not a gameplay-engine failure. Mirrored the updated runtime byte-for-byte into Android, updated the expected west-settlement offset to `-4.5`, and added regression checks for the screen-space projection API.
- Next step: rerun gameplay tests, Android APK/release candidate builds and mobile/tablet browser QA on the corrected commit; inspect new screenshots before merging PR #130.

## Stage 17 — Blender-authored Zimbabwe settlement and camera-follow framing (merged and verified)

- PR [#130](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/130) was squash-merged on 2026-11-15 as `18a6e06fc0099746684aceee448ce56c7a1f6d84`; validated PR head: `e6f8ac42c3b31d4fbb1116b124c476856dca9d1f`.
- Added a Blender-authored, material-batched rural settlement GLB with two differently scaled plaster-and-corrugated-iron homes, verandas, grain store, elevated water tank, borehole pump, kraal fencing, kitchen garden and lived-in yard details. Two instances are aligned to the sculpted terrain beside the winding road. Removed the procedural roadside houses and placeholder river tube.
- Generated and byte-verified the settlement GLB for browser and Android WebView in the Android APK, release-candidate, signed-release and browser QA workflows; added it to the offline cache. The model remains within the 12-mesh draw-call budget per instance.
- Fixed camera following so both camera target and position travel by the same road delta while preserving the 39-unit viewing radius. Added screen-space projection bounds and a browser gate requiring an authored settlement to be visible after focusing level 3.
- PR-head validation passed: 141/141 Node tests (run `43606066020`), Android debug APK (run `43606066102`), unsigned release candidate (run `43606066004`), and phone/tablet browser visual QA (run `43606066016`). The optional emulator diagnostic was skipped. The inspected browser screenshots show the authored settlement in the 390×844 phone and 1024×768 tablet captures; the level-3 camera-follow and visibility assertions passed.
- All five post-merge workflows passed on exact main commit `18a6e06fc0099746684aceee448ce56c7a1f6d84`: gameplay/security checks 141/141 (run `43720345487`), Android debug APK (run `43720345536`), unsigned release candidate (run `43720345517`), browser visual QA and layout-smoke APK (run `43720345563`), and GitHub Pages deployment (run `43720345476`).
- Verified post-merge artifacts: debug APK 3,359,252 bytes (artifact `14163664953`); unsigned APK/AAB release-candidate bundle 5,522,524 bytes (artifact `14164476235`); browser screenshots/results 6,993,232 bytes (artifact `14163764085`); layout-smoke APK 3,359,470 bytes (artifact `14164521141`). These are CI artifacts, not production-signed releases.
- Browser QA confirmed the 390×844 phone and 1024×768 tablet gameplay layouts fit without page scrolling, mismatched paths do not swap crops or spend moves, diagonal and keyboard connections score correctly, and 20 harvests complete per profile. Post-soak heap growth was 54,116 bytes on mobile and 472,840 bytes on tablet; these Chromium measurements are not physical-device performance results.
- Current branch: `main`; current code commit at verification: `18a6e06fc0099746684aceee448ce56c7a1f6d84`.
- Remaining release gates: physical Android WebView testing on a modest/older phone and a current phone/tablet; TalkBack and external-keyboard checks on Android; low-memory and sustained-play profiling; save/restore, rotation, background recovery and Android backup/device-transfer validation. The optional emulator diagnostic was skipped. Production signing credentials are absent; no production signing or publishing was performed.
- Next milestone: physical-device validation and modest-device profiling. Do not mark release-signing readiness until those checks and the remaining release checklist are complete.


## Harvest World visual progression — Stages 18–24 (reviewed 2026-11-17)

- Stages 18–23 are on `main`: moving road-following tractor (`8fe175e`), full-screen Harvest Trail (`267d8b6`), rural roadside fences and power lines (`9bf4e8a`), lived-in orchard and homestead details (`8d2f054`), natural terrain/road surface colour variation (`9ced18c`), and cinematic sunlight with environment shadows (`1e32086`).
- Stage 24 is proposed in [PR #137](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/137), branch `feature/stage-24-rural-architecture-detail`. It adds exposed-brick plinth courses and corner piers, timber window shutters, stone lintels, a raised entrance step, galvanised gutters and downpipes to the two Blender-authored rural homes. Existing materials are reused and the builder enforces the 12-mesh settlement draw-call ceiling.
- On PR head `70faa9cdb67a91ca0aab214cf5adbbf1bb53bb51`, the required PR workflows passed: Node regression checks (141/141), Android APK, Android debug APK, unsigned release candidate, and phone/tablet browser visual QA. The optional emulator diagnostic was skipped.
- The browser artifact (`14312417605`, 6,190,436 bytes) contains the 390×844 phone and 1024×768 tablet captures and machine-readable results. Both profiles fit the square board and 44px action controls within the viewport; mismatched paths are rejected, diagonal and keyboard connections succeed, score rises by 30, and one move is consumed. Each profile completed 20 harvests with stable checkpoints. Measured Chromium heap growth was 524,012 bytes on mobile and 575,404 bytes on tablet; this is browser evidence, not physical Android profiling.
- The unsigned release-candidate artifact (`14310588270`, 5,877,935 bytes) and layout-smoke APK artifact (`14311042608`, 3,571,208 bytes) were present and unexpired at review. They are CI outputs, not production-signed releases.
- At review, `main` was `1e32086b621734b67de0d476cd5be28fd1874c98` (Stage 23); Stage 24 was still an open PR and had not been merged. No source changes outside the architecture builder and its regression test were included in PR #137.
- Remaining release gates are unchanged: physical testing on a modest/older Android phone and a current phone/tablet, Android TalkBack and keyboard checks, low-memory/sustained-play profiling, and final save/restore, rotation, background-recovery and backup/device-transfer validation. No production signing or publishing has been performed.
- Next step: keep Stage 24 unmerged until its required checks pass on the final PR head, then merge and proceed with physical-device validation. Do not declare release-signing readiness while device validation remains outstanding.


## Harvest World visual progression — Stages 25–28 (reviewed 2026-11-18)

- Stage 25 merged as `3f923f3dd13afd81308557c1b8eb422fe68f39d0`: more natural Zimbabwean savanna scenery.
- Stage 26 merged as `8f70e269ab2b7db12bee846deb8154534921f441`: deterministic offline surface textures, UVs and packed normal maps for the 3D world.
- Stage 27 merged as `8efb174aec8b25d25e84824131d5d39df72224da`: branched msasa silhouettes, road drainage and faded edge markings; cap 3D render resolution and stop rendering while the page is hidden. The terrain builder batches by material and enforces the 12-mesh ceiling.
- Stage 28 PR [#141](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/141) was squash-merged on 2026-11-18 as `6b6bf73bad20716863bb05b054c9ebd8a3259ede`. It adds deterministic western/eastern distant granite kopje ridgelines with a four-depth cross-section and irregular crests. The ridgelines reuse the existing granite material and are batched into the existing terrain material groups; the 12-mesh limit remains enforced. The terrain builder and its regression test were the only PR files changed (33 additions, 0 deletions).
- PR #141 was validated on exact head `df117b78f45296d3baa64cdf9335075c7032113a`: gameplay regression checks passed 141/141; Android debug APK, unsigned release candidate and browser visual QA all passed. The browser QA artifact `14421616274` contains phone/tablet screenshots and `results.json`: compact mobile 390×844 and tablet 1024×768 passed, including no-swap mismatch rejection, diagonal pointer and keyboard connections, score +30 with one move consumed, and 20 harvests per profile. Chromium heap growth during the soak was 555,732 bytes on mobile and 467,256 bytes on tablet; these browser measurements are not physical Android profiling.
- Verified PR artifacts: debug APK `14419822522` (7,030,634 bytes); unsigned APK/AAB release-candidate bundle `14420335616` (12,270,203 bytes); browser QA screenshots/results `14421616274` (6,856,336 bytes). These are CI artifacts, not production-signed releases.
- Post-merge mainline checks run `44318166704` passed on exact code commit `6b6bf73bad20716863bb05b054c9ebd8a3259ede` (141/141). At the time of this log update, Android APK `44318166570`, web preview `44318166515`, browser QA `44318166468`, and release candidate `44318166445` were still in progress; do not treat them as passed until their conclusions are recorded.
- Mainline browser run `44286105997` on the previous Stage 27 commit `8efb174aec8b25d25e84824131d5d39df72224da` had one initial browser-visual-QA failure: the tablet valid-path move-counter assertion exceeded its 5-second wait after the mobile profile passed. The debug APK, release candidate, Pages deployment and gameplay checks passed on that commit. A failed-job-only retry (attempt 2) was started and remained in progress at review. PR #141's browser QA passed on its own exact head; this does not retroactively change the earlier run's failure.
- Current source branch: `main`; current code commit at review: `6b6bf73bad20716863bb05b054c9ebd8a3259ede`. The subsequent status-log-only commit intentionally skips CI; no source code or Android assets are changed by that documentation update.
- Remaining release gates: physical testing on a modest/older Android phone and a current phone/tablet; Android TalkBack and external-keyboard validation; low-memory and sustained-play profiling; save/restore, rotation, background recovery and Android backup/device-transfer validation. No production keystore or signing credentials have been added, and no signing or publishing has occurred.
- Next step: verify the in-progress post-merge APK, release-candidate, browser QA and Pages workflows, and inspect the failed-job retry. Then prioritise device-class performance validation without repeating already-passed startup/gameplay tests. Do not declare release-signing readiness while physical-device and remaining release checks are outstanding.


## Stage 29 visual correction — in progress (2026-11-19)

- PR [#142](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/142), branch `feature/stage-29-visible-kopje-horizon`, passed its four required PR workflows on head `fec1c7049eb8462922063f3785b747ed74a7bb7b`. The browser artifact was downloaded and inspected; the level-three phone/tablet captures still did not show a clearly readable distant ridge. The draft PR remains unmerged despite green CI.
- Follow-up moves the western kopje crest into the level-three camera-facing cross-section, uses the existing lighter granite material, and reduces excessive exponential fog density. The browser/Android WebView runtime exposes projected kopje bounds, and browser QA now requires at least one ridge cross-section inside the level-three camera frustum on both compact phone and tablet.
- This visual correction remains incomplete until regenerated phone/tablet screenshots visibly show a grounded horizon and focused Blender/GLB, Android and browser checks pass on the final branch head.
- Main remains `bf8fc848e96c4dd4bfe113649ed9045ee9de780f`; no Stage 29 changes have been merged. Physical Android validation, TalkBack, low-memory profiling and final backup/restore/rotation checks remain release gates.


- Follow-up check on commit `c86ef6168fc3a3339883f22d475feb68113d701a`: the Node regression workflow passed 141/141, Android APK and unsigned release candidate workflows passed, and the release artifact contained a valid 11-mesh textured terrain GLB plus the updated WebView runtime. Browser QA correctly failed its new frustum gate: both ridges were still outside the phone/tablet horizontal view (the scene camera looks forward along +Z, not across X). The geometry is now being reoriented as two shallow kopje ridges crossing the road ahead at Z=80 and Z=88; the projected check mirrors that exact profile. Keep PR #142 in draft until fresh screenshots and the frustum gate pass on both viewports.


## Stage 29 browser QA stabilization — 2026-11-20

- Inspected workflow run [44540465796](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/44540465796) on PR #142 head `66c86316c9abafe5b16f8fc87652a62c37985b8d`. The Android debug job passed; the optional emulator diagnostic was skipped; browser visual QA failed at the Settings close-button interaction because an open `#level-complete-dialog` intercepted the click.
- The failure occurred after the board had refilled to 64 tiles. The previous browser helper treated tile count and CSS animation completion as sufficient, but a cascade can still be resolving on its delayed refill timer and open the objective-completion dialog afterward.
- Strengthened `waitForBoardAnimations` to require 64 tiles, no running tile animations, no `clearing` tiles, and an enabled Restart control (the game re-enables it after cascade settlement). `dismissResultDialogs` now waits for that stable state before checking/closing result dialogs. The Settings interaction performs a final result-dialog dismissal after Settings opens, before clicking its close control.
- This is a browser-test synchronization correction only; gameplay and Android source files are unchanged. PR #142 remains draft and unmerged. The new browser run must pass and its compact-phone/tablet screenshots must be inspected before Stage 29 can be accepted.
- Existing evidence on the prior exact head: Node regression workflow passed 141/141 on run 44540465707; the Android debug job in run 44540465796 passed; Android APK run 44540465798 and release-candidate run 44540465677 passed; browser visual QA run 44540465796 failed as described; optional emulator diagnostic was skipped. Main remains `bf8fc848e96c4dd4bfe113649ed9045ee9de780f`, with scheduled Android APK run 44742978822 successful on that exact SHA.
- Next: verify the new browser QA run, inspect generated phone/tablet screenshots and the kopje-frustum evidence, then merge PR #142 only if all required checks pass. Physical Android, TalkBack, low-memory, save/restore, rotation and background-recovery release gates remain outstanding.


## Stage 29 distant-horizon framing correction — 2026-11-21

- Inspected the completed browser QA artifact `14634382417` from run [44744485533](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/44744485533), including the actual 390×844 and 1024×768 level-three settlement screenshots.
- The automated visibility gate passed, but the screenshots exposed a visual defect the gate did not measure: the ridges at Z=80/88 sat immediately behind the western settlement at Z=74 and filled much of the view like a foreground wall, obscuring the rural homestead. This is not an acceptable distant-horizon composition, so PR #142 remains draft and unmerged.
- Move the two ridge starts to Z=142/154, beyond the final level gate at Z=112; lengthen their shallow depth profile to 13 m; reduce the peak envelope from roughly 11 m to below 7 m; and sample the complete ridge width in the projected bounds.
- Add a projected screen-area ratio and require the kopje bounds to occupy no more than 32% of the viewport while remaining visible alongside at least one settlement. This checks visual balance, not merely whether a mesh intersects the frustum.
- Keep the browser and Android WebView runtimes byte-for-byte identical. Rebuild the offline terrain GLB and inspect fresh compact-phone/tablet screenshots before marking Stage 29 complete.
- Current base remains `main` at `bf8fc848e96c4dd4bfe113649ed9045ee9de780f`; current Stage 29 branch head before this correction is `c22801a832a1a6def9ecd30f507caf456cb05d5e`. Physical-device validation, TalkBack, low-memory profiling, backup/restore, rotation and background recovery remain release gates.
- Next: run the terrain/GLB regression and browser visual QA on the new branch head; accept the horizon only if the new screen-area bound passes and the homestead remains unobscured on both viewports.


- CI diagnosis on commit `a1d96f2d4adf1e2d724b7cb61a57f521e514628a`: the gameplay workflow reported 140/141. The only failure was a stale string assertion at test 130 that still expected the previous terrain-builder comment; the geometry and runtime assertions before it passed. Updated that assertion to the new beyond-the-homesteads wording. No gameplay or Android runtime code change is part of this test correction.


## Stage 29 — unoccluded kopje horizon refinement (in progress, 2026-11-22)

- The final Stage 29 PR-head workflows on `49f2396286b74b1a2b9f511edfee0bb9a137884e` completed successfully: 141/141 regression tests, Android debug build, unsigned release candidate and browser visual QA. Browser artifact `14710901847` includes compact-phone and tablet screenshots and a passing results file.
- Manual inspection of the actual level-3 focus captures found that the settlement is clear, but the new kopje ridge is still mostly clipped/hidden behind the map title on the 390×844 phone. The previous automated guard only required a 24px projected ridge sliver, so its green result did not prove a visibly readable horizon.
- Refinement moves the two ridges closer to the far side of the final gate (Z=122 and Z=134), broadens their cross-road profile to 82m, and raises their irregular crests modestly while keeping them behind the settlement. The shared granite material and 12-mesh terrain budget remain unchanged.
- Browser QA now measures the projected ridge area below the fixed map header and requires at least 2% of the viewport to remain visibly occupied by a ridge on both the 390×844 phone and 1024×768 tablet. The actual projection metrics are included in `results.json` for visual audit.
- Keep browser and Android 3D runtime copies byte-identical. This refinement is not complete until fresh phone/tablet screenshots, the new below-header horizon guard, all 141 regression tests, Android debug and release-candidate builds pass on the same branch head.
- Remaining release gates: physical Android validation on a modest phone and current phone/tablet, TalkBack and external keyboard, low-memory/sustained play, save/restore, rotation, background recovery and backup/device transfer. No production signing or publishing is authorized.
- Next step: run the updated Blender terrain/GLB pipeline and browser visual QA, inspect the new level-3 screenshots and reported ridge-area ratios, then merge Stage 29 only if the horizon is genuinely visible without obscuring the homestead.

## Stage 29 — actual kopje crest visibility and camera framing (2026-11-23, CI in progress)

- Re-checked the default branch and PR #142 before changing code. `main` remains at code commit `6b6bf73bad20716863bb05b054c9ebd8a3259ede` plus the documentation-only `bf8fc848e96c4dd4bfe113649ed9045ee9de780f`. The latest recorded mainline gameplay, Android APK, release candidate, browser QA and Pages runs (`44318166704`, `44318166570`, `44318166445`, `44318166468`, `44318166515`) all completed successfully on the Stage 28 code baseline.
- PR #142's previous head `ad347823216536e58951556f4509353a840c76dc` also had successful PR workflows (141/141 gameplay tests, Android debug APK, unsigned release candidate and browser QA). I downloaded and inspected browser artifact `14757974234`. Its 390×844 level-3 focus capture still did not show a distinct distant kopje silhouette, despite the projection-bounds metric reporting 9.39% below the header on mobile and 6.60% on tablet. The previous guard measured a projected bounding rectangle, not whether the ridge surface was the nearest rendered geometry.
- The new increment changes the default Harvest Trail camera to beta 1.42/radius 42 (upper beta limit 1.52) to look farther toward the horizon while keeping the active road gate centred. The runtime now retains the imported terrain anchor and checks exact authored ridge-crest vertices with Babylon scene picking; a crest sample counts only when the nearest hit belongs to the terrain asset and is within 1.5 world units of the expected crest point. Browser QA requires at least three crest hits below the fixed map header and saves an explicitly named `harvest-trail-3d-level-3-focus-*.png` capture.
- Browser and Android WebView 3D runtime files are byte-for-byte identical. Source commits: `a5f131385ab4ac97b0e1b8f1164a0ae1ad469cc8` (browser runtime), `85b75caa16d58fc28937eaabb679d6caec851fda` (Android runtime mirror), `c29b98a9aa6ad824a10f6310cb4c037c7b5b0250` (browser QA), and `253e339a2d5e745529838927caf18aaab90bedca` (regression assertions / PR head at time of this entry).
- Latest PR-head gameplay workflow `45186078017` completed successfully: 141 tests, 141 passed, 0 failed. Android APK `45186078248`, release candidate `45186078099`, and Android build/browser visual QA `45186078071` were still running when this entry was written; do not mark them passed until their exact conclusions are checked.
- PR #142 remains draft and unmerged. Physical Android performance, TalkBack/external keyboard, low-memory sustained play, backup/restore, rotation and background recovery remain release gates. No production signing credentials have been used; no signing or publishing has occurred.
- Next step: inspect the final workflows and the new level-3 focus screenshots/results. If the actual terrain raycasts do not prove at least three visible crest samples on both phone and tablet, fix the camera/geometry before accepting Stage 29. Merge only after the screenshots show an unoccluded Zimbabwean kopje horizon and all required checks pass on the same final PR head.


## Stage 29 — distant Zimbabwean kopje horizon merged (2026-11-24)

- PR [#142](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/142) was squash-merged into `main` as code commit `db786923de949dd7b1911cf27bd1b852adfa1bb4` from validated PR head `06a4e8145a1603572e4de2939ea47cedbc0883c0`. Six files changed: the terrain builder, shared browser/Android WebView 3D runtime, browser visual QA, 3D regression tests and this log.
- Required PR checks passed on the exact PR head: gameplay regression 141/141 (run `45186354409`); Android APK (run `45186354270`); Android debug + browser phone/tablet QA (run `45186354522`); unsigned release candidate and temporary CI signing smoke test (run `45186354271`). Optional emulator diagnostic was skipped.
- Inspected browser artifact `14827745357`: 390×844 phone showed both kopje ridges with 3–4 actual terrain crest samples below the header and maximum projected ridge area 11.20%; 1024×768 tablet showed both ridges with 4 crest samples and maximum area 8.77%. The road and homestead remain visible without a foreground mountain wall.
- Browser interaction evidence on both profiles: mismatched crops are rejected without swapping or consuming a move; diagonal pointer and keyboard connections succeed; a valid three-crop path adds 30 points and consumes one move. Each profile completed 20 harvests over 10 rounds with stable 64-tile checkpoints. Chromium heap growth was approximately 0.50–0.53 MB; this is not physical Android profiling.
- Downloaded release artifact `14823128547` (12,468,075 bytes combined); ZIP integrity passed and it contains `app-release-unsigned.apk` and `app-release.aab`. These remain unsigned candidates, not production-signed releases.
- Post-merge mainline checks on code commit `db786923de949dd7b1911cf27bd1b852adfa1bb4`: gameplay workflow `45400113169` passed; Android APK `45400113368`, release candidate `45400113300`, browser/debug workflow `45400113263`, and web preview `45400113576` were still in progress at this log update. Verify their final conclusions before starting another feature. This log-only follow-up intentionally skips CI; it does not change app source or assets.
- Remaining release gates: physical WebView performance on a modest/older Android phone and a current phone/tablet; TalkBack and external-keyboard validation; low-memory/sustained-play profiling; save/restore, rotation, background recovery and Android backup/device-transfer validation. No production keystore or signing credentials have been added; no production signing or publishing has occurred.
- Next step: inspect post-merge workflow conclusions and artifacts for `db786923de949dd7b1911cf27bd1b852adfa1bb4`; if successful, begin a focused Android lifecycle/accessibility and modest-device diagnostic milestone without repeating already-passed gameplay/startup checks.

## Stage 30 — keyboard navigation across irregular crop fields (2026-11-26)

- PR [#143](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/143) adds cardinal arrow-key navigation across inactive cells in stepped, split and terraced boards. Focus may skip a visual hole, but the connect-path validator remains adjacency-only; keyboard focus movement cannot bridge a gap or swap crops.
- Verified the Stage 29 mainline code commit `db786923de949dd7b1911cf27bd1b852adfa1bb4`: post-merge gameplay, Android debug, release candidate, browser QA/debug and Pages workflows `45400113169`, `45400113368`, `45400113300`, `45400113263` and `45400113576` all completed successfully. The subsequent documentation-only base commit `ee738739793659afae68a84eee8b1bb41a703de9` records Stage 29 and uses `[skip ci]`.
- On PR head `dcff4c59cddcddf5cf7410afd4ddb10cbaa09533`, gameplay regression passed 142/142 (run `45623510783`), Android debug APK passed (run `45623510915`), browser visual QA passed on mobile and tablet (run `45623510740`), and the unsigned Android release candidate passed including package metadata and temporary CI signing smoke (run `45623511016`). Optional emulator diagnostic and release-emulator launch were skipped.
- Downloaded and inspected browser QA artifact `15030188524` (6,310,802 bytes). Both 390×844 mobile and 1024×768 tablet screenshots show the board and action controls without overflow. Keyboard mismatch paths were rejected; keyboard diagonal connections succeeded, scoring 30 points and consuming one move. Each profile completed 10 rounds/20 harvests with stable checkpoints; Chromium heap growth was approximately 0.53–0.56 MB. These are browser measurements, not physical Android or TalkBack results.
- Added final boundary regression coverage for left/right/up edge stops, leftward traversal across an inactive cell, and vertical movement into a shorter row. The focused test has a 1.5-second timeout so a future non-terminating boundary regression fails instead of hanging CI. The runtime helper already enforces the lower column bound and remains byte-identical between browser and Android WebView.
- PR #143 remains draft and unmerged until all required workflows pass on the updated final head. No production signing credentials or ads were added.
- Remaining release gates: physical Android WebView validation on a modest phone and a current phone/tablet; TalkBack and external-keyboard validation; low-memory/sustained-play profiling; backup/device-transfer, rotation and background recovery; final identity, permission and store-readiness review.
- Next step: verify all required checks on the updated PR head, then mark PR #143 ready and merge. After merge, continue with physical-device accessibility/performance validation without repeating already-passed gameplay or startup checks.


## Stage 30 — merged to main (2026-11-27)

- PR [#143](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/143) was marked ready and squash-merged to `main` as `79e6ecee2d0209cad9a0717a480f52b7e2e8ab19` from validated head `6e4aef8d43e1f3b1844d3472050941bed76c612c`. The merged change adds bounded cardinal keyboard focus navigation across inactive cells on stepped, split and terraced fields, associates the board with its instructions, and keeps connect-path validation strictly adjacent (no gap bridging and no tile swapping).
- Exact PR-head checks all completed successfully: gameplay regression workflow `45833896140` (142 passed, 0 failed); Android debug APK `45833895892`; unsigned release candidate `45833895964`; browser/Android build and phone/tablet visual QA `45833896294`. The optional emulator diagnostic was skipped by design. PR artifacts remain available: debug APK `15124431448`, unsigned release candidates `15124990944`, and browser QA `15128446058`.
- Mainline checks triggered by merge commit `79e6ecee2d0209cad9a0717a480f52b7e2e8ab19`: gameplay `46008477646` passed; Android APK `46008477462` passed; unsigned release candidate `46008477527` passed; GitHub Pages preview `46008477677` passed. Android build/browser QA workflow `46008477547` had its Android debug job passed and optional emulator diagnostic skipped; its browser visual QA job was still running at the time of this entry. Do not start Stage 31 until that final browser job's conclusion is checked.
- The latest scheduled mainline Android APK workflow before the merge, `45944349967`, completed successfully on documentation commit `ee738739793659afae68a84eee8b1bb41a703de9`. No failing required check was found on PR #143's final head.
- This merge does not establish physical-device validation. TalkBack on a physical Android device, external-keyboard hands-on testing, modest-device/low-memory profiling, backup/device-transfer, rotation and background recovery remain release gates. Production signing and publishing have not occurred; no production keystore or credentials were introduced.
- Next milestone after merge CI is fully green: inspect and, if warranted, add Android WebView renderer-process-loss recovery with focused regression coverage, preserving the stable localStorage round checkpoint. Continue to avoid rerunning already-passed startup/gameplay tests or enabling the optional emulator job without a specific new need.


## Stage 31 — Android WebView renderer-process recovery (2026-11-28, merged)

- Re-verified the repository default branch (main) and its exact head 168fdb1910e5120c13bebbb077bd41ad62766cda. The scheduled Android APK workflow 46124541898 completed successfully on that exact documentation commit. The Stage 30 code commit 79e6ecee2d0209cad9a0717a480f52b7e2e8ab19 has successful post-merge gameplay, Android APK, unsigned release-candidate, browser phone/tablet QA and Pages runs (46008477646, 46008477462, 46008477527, 46008477547, 46008477677); the browser and debug jobs in 46008477547 both passed and the optional emulator diagnostic was skipped.
- Inspected MainActivity.java, the offline WebView asset loader, the stable-round localStorage checkpoint in both game runtimes, Android manifest and existing Node security/lifecycle tests. The native Activity previously had no WebViewClient.onRenderProcessGone handler; a killed WebView renderer could leave the app showing a dead view.
- Stage 31 extracts secure WebView creation into one reusable method and handles renderer loss by detaching/destroying the dead view, cancelling any pending file chooser, discarding a backup callback owned by the dead renderer, and recreating the WebView on the same trusted https://appassets.androidplatform.net/assets/index.html origin. It retains DOM storage and the existing offline asset-loader restrictions; the game restores its last validated stable-round checkpoint from origin-scoped localStorage.
- A replacement created while the Activity is backgrounded is immediately paused until onResume. Two automatic retries are allowed before an accessible native retry surface is shown, avoiding an endless renderer-crash/recreate loop. A successful page commit resets the retry counter. The browser game and Android WebView game code are unchanged and remain byte-identical.
- Added focused Node regression checks for stale-renderer isolation, cleanup of pending native callbacks, bounded recovery, trusted-origin reload, background pause behavior, accessible retry and preservation of the existing stable-round restore path.
- First PR CI attempt on head c7cfbb3a4f52a784846f7ef453659e0e61983f82: the three new renderer-recovery tests passed, but the existing Android security test failed because it expected a literal webView.loadUrl URL. The refactor intentionally centralizes that same trusted URL in GAME_URL. Updated the stale assertion to verify the constant and its use; no runtime behavior change was needed. The Android APK workflow was still generating the Blender-authored world models at this check. The corrected PR-head workflows must be verified before merge.
- Remaining release gates: physical Android renderer-kill and memory-pressure testing on a modest device; TalkBack and external-keyboard hands-on validation; sustained-play profiling; backup/device-transfer, rotation and background recovery; final package identity, permissions and store review. Automated CI cannot replace physical device validation. No production signing credentials or ads were added.
- Next step: run the new focused regression tests, full Node suite, Android debug and unsigned release builds, then inspect browser/phone/tablet QA on the exact PR head. Do not merge until all required checks pass and a renderer-loss test limitation is clearly documented if physical process-kill testing cannot be run.


## Stage 32 — Harvest Trail loading priority and road-clear homesteads (2026-11-29, merged)

- Re-checked main after Stage 31 merge 0b157106eefe4efdf40992b566d80a98b11e8e7c. Stage 31 PR #144 passed all four required workflows on exact head 9a07e1be5d69a6e457775f34a1445e784350f412: gameplay/security 145/145, Android debug APK, unsigned release candidate, and browser visual QA. The QA artifact was downloaded and inspected at 390×844 and 1024×768; the optional emulator diagnostic was skipped. Physical Android renderer-kill and memory-pressure validation remain release gates.
- Screenshot and source review found a real placement defect: the western settlement anchor was only 4.5m from the road centreline. Because the authored main house is offset within its model and rotated 180 degrees, the house was effectively placed over the road. The eastern settlement's 22m yard also reached into the road corridor.
- Move the two settlement anchors to 16.2m from the road centreline (east +16.2m, west −16.2m). At the existing 0.72 scale, their 22m yards begin 8.28m from the centreline, beyond the 6.15m road shoulder and 8.15m outer drainage ditch. Keep the settlement within the phone/tablet camera framing; the browser QA nearest-settlement bound is updated to 23m. Move the first farmstead anchor to +17.5m; its nearest authored tree canopy is then outside the road shoulder.
- Change world loading from four competing GLB imports to a staged sequence: load the terrain/continuous road first, then load the farmstead and two settlement instances. The road can become visible before optional buildings finish decoding. Expose live loading status to the Harvest Trail dialog (Loading road and terrain…, then Road and terrain ready · loading homesteads…, then Harvest Trail ready). Bump the service-worker shell cache from v28 to v29 and mirror it to Android so web users receive the updated game.js instead of a stale cached script.
- Keep all 3D models bundled/offline and keep the browser and Android WebView runtimes byte-for-byte identical. Add regression assertions for loading order, progress reporting, and homestead/road clearance; update the service-worker cache-version assertion. No puzzle rules, scores, progression or permissions change in this stage.
- Validation must complete on the exact Stage 32 PR head: focused and full Node tests, generated GLB geometry/size checks, Android debug APK and unsigned release candidate, and browser screenshots/results on compact phone and tablet. Inspect the new settlement screenshots manually; do not merge if any house or yard overlaps the asphalt. No production signing or publishing is authorized.
- Next: use the corrected, faster-loading Harvest Trail as the base for Stage 33 gameplay improvements—more varied early-level objectives, better difficulty ramp, clearer special-crop effects and more satisfying harvest feedback—without changing the original connect-not-swap rules.


## Stage 33 — Distinct special-harvest feedback (2026-11-29, implementation in review)

- Inspected the merged main head `f84b41f934daf8e23af798756766533c296a346c`, gameplay engine, existing objective/mission rotation, board-shape progression, special-clear rules, crop animations and browser/Android parity. Levels 1–8 already introduce focused and mixed objectives; special mechanics already exist for four-, five- and seven-crop chains. Avoid duplicating these systems or changing the connect-not-swap rules.
- Found a specific feedback gap: the Seed Burst clears at most a 3×3 area (up to nine cells), while the generic special sparkle class was only applied to clears of ten or more cells. A successful four-crop Seed Burst therefore used ordinary clearing visuals despite announcing a special harvest.
- Add an explicit effect kind to the shared clear animation. Seed Burst, Golden Harvest and Harvest Storm now always receive the special sparkle layer, with distinct green, gold and electric-blue accents respectively. Ordinary cascades keep their existing appearance. Respect the existing reduced-motion preference.
- Mirror the gameplay and CSS changes byte-for-byte into Android WebView assets and extend the crop-animation regression test to cover the three effect classes and the four-crop path. No objective targets, scores, progression, permissions, ads or save formats are changed.
- Required validation: focused crop-animation tests and full Node suite; Android/browser asset parity; browser visual QA for the three special effects on compact phone and tablet; Android debug and unsigned release builds. Physical Android testing remains a separate release gate.


### Stage 33 browser-QA follow-up (2026-11-29)

- The latest Stage 33 head `9d78f830bb2337556cfb02d6f9a4c78f70107556` passed the gameplay/security workflow, Android debug APK and unsigned release-candidate build. Browser visual QA failed inside the tablet long-session soak while waiting for the first crop in a drag path to become selected (`dragPath`, line 370). The mobile profile completed all 20 harvests and stable-checkpoint checks; the tablet soak did not complete, so Stage 33 is not ready to merge.
- Hardened the browser QA drag helper to wait for the board to settle and use Playwright's exact-tile hover/stability check before the real mouse-down. The remaining path is still exercised through mouse movement and pointer capture; no gameplay input or matching rules are changed.
- Re-run gameplay, Android debug/release-candidate and phone/tablet browser QA on the updated exact head. Merge only when the browser job passes and its fresh artifact is reviewed.


### Stage 34 — Opening difficulty ramp (2026-12-02, merged)

- Raise the Level 2 named-crop collection target from 12 to 15 and the Level 3 long-chain target from 5 to 6. Preserve the three focused tutorial levels, mixed objectives from Level 4, and all eight objective families. Regression coverage also confirms the later ramp at Level 7 (15 crops) and Level 9 (18 crops and a 6-crop chain).
- Keep `game.js` and `android/app/src/main/assets/game.js` byte-for-byte identical (same Git blob SHA `9899dc03de2ce0e5018c80f0d0aded53208dd60d`). No swap mechanics, scoring formulas, save formats, ads, permissions, signing credentials, or art assets changed.
- PR [#147](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/147) was merged on 2026-12-02 into `main`. Merge commit: `81d9268b7ebcfac2ca7c9bd2b5b7eeedc1e1994e`; tested PR head: `d4ffd574da232bf232f7786a479fad31ec69cbb4`.
- Exact PR-head validation: Node test suite **146/146 passed**; Android debug APK built (7,080,938 bytes); unsigned release APK/AAB candidate workflow passed package metadata checks and temporary CI-key signing smoke test; no user release key was used. Browser visual QA passed mobile (390×844) and tablet (1024×768), plus six additional viewport-fit profiles. Both interaction profiles completed 20 harvests and 20 stable-checkpoint checks; diagonal connection passed and mismatched-crop paths were rejected. The results JSON reported `passed: true` and no errors. The browser QA screenshots/results artifact was downloaded and reviewed; Harvest Trail road remains clear of settlement buildings in the inspected mobile and tablet views.
- Exact PR-head workflow evidence: checks run `46661139910`; Android debug run `46661145140`; unsigned release-candidate run `46661140345`; browser visual QA run `46661139935`. Artifacts were present and unexpired at verification.
- Post-merge `main` verification on merge commit `81d9268...`: checks run `46888378451` passed; Android APK run `46888378460` passed; unsigned release-candidate run `46888378444` passed; web preview deployment run `46888378443` passed. The post-merge browser visual QA run `46888378445` was still in progress at this log update; the exact same PR head had already passed its full browser QA run and its artifact review.
- Remaining release gates: hands-on physical Android testing (Android 7+, 15 and 16 where available), TalkBack/accessibility verification, system backup/device-transfer checks, modest-device performance, final store/privacy review, versionCode increment for a published release, and user-controlled production signing. No production signing or publishing has been performed.
- Next milestone: Stage 35 should address the highest-risk unfinished release gate from repository evidence—prioritise Android/WebView persistence and accessibility/device QA coverage before cosmetic additions. Re-check the outstanding post-merge browser workflow first; do not claim release readiness from CI alone.


## Stage 35 — Permanent countryside and smooth crop refills (2026-12-03, implementation in review)

- User-reported issues: Harvest Trail countryside still visibly waits for 3D asset loading; crop clears/refills make the game feel rough and the screen blink.
- Root causes found in main: countryside was only supplied by asynchronously imported GLB terrain/homestead models, while the map status explicitly displayed loading. The puzzle renderer cleared `game-board` with `innerHTML=""` and recreated every crop after each harvest; every recreated tile replayed a staggered `tile-arrive` animation. Clear cells were additionally staggered by CSS transition delays.
- Add a bundled offline Zimbabwe countryside SVG with two rectangular homesteads as an always-visible backdrop beneath a transparent Babylon canvas. Keep the 3D road, terrain and interactive level gates layered above it as authored models finish importing; the background remains visible if WebGL or asset imports fail. Remove visible asset-loading status text and make the 3D-unavailable notice non-blocking.
- Change the puzzle renderer to reconcile crop tiles in place: preserve existing DOM nodes and the connection-trail SVG, update artwork only when a crop changes, insert only newly occupied cells in grid order, and remove only cells no longer present. Remove the board-wide tile arrival animation and staggered clear delays so a harvest no longer blanks/rebuilds/fades the whole field. Keep the short per-crop clear and special-harvest effects.
- Mirror gameplay, CSS, 3D runtime, HTML, SVG backdrop and service-worker cache version into Android WebView assets. Add source-level regression tests for permanent offline countryside, transparent 3D canvas, persistent tile DOM and removal of board-wide animations.
- Branch: `fix/permanent-countryside-smooth-harvest`; code/test commit `9254cd3bc6d44cb0825c47361e317708a925eaaa`. Full Node suite: 146/146 passed (run `47056627778`). Android debug APK: successful (run `47056627825`, artifact `maize-crush-android-debug-apk`). Unsigned Android release candidate: successful, package metadata and temporary CI signing smoke test passed (run `47056627741`, artifact `maize-crush-unsigned-release-candidate`; no production signing). Browser phone/tablet visual QA remains in progress (run `47056627805`); PR #148 remains open and unmerged pending screenshot review. Browser/Android game, CSS, 3D runtime, HTML, SVG and service-worker assets are byte-identical.
- Next: inspect phone/tablet screenshots for immediate countryside visibility and any road/house overlap; if visual QA passes, merge PR #148 and verify the deployed browser version. If QA fails, fix the failure before merging. Physical Android performance testing remains a separate release gate.

### Stage 35 — merged to main (2026-12-03)

- PR [#148](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/148) was squash-merged after its exact PR merge-ref commit 9254cd3bc6d44cb0825c47361e317708a925eaaa passed every required check. Main merge commit: 7e58d28d7b8859aa348f0cbf2adf30f72f295619.
- The merged change supplies an always-present bundled offline Zimbabwe countryside backdrop behind the 3D Harvest Trail, keeps the fallback visible if WebGL/model loading fails, removes loading-status copy, and reconciles crop tiles in place rather than clearing/recreating the board. Board-wide arrival and staggered clear delays were removed; per-crop harvest/special effects remain.
- Browser and Android WebView assets were mirrored. The PR's browser/Android parity, countryside and board-DOM regression checks passed.
- Exact PR merge-ref checks: Node suite 146/146 passed; Android debug build passed; APK build passed; unsigned release candidate and metadata/temporary signing smoke passed; browser visual QA passed; optional emulator diagnostic was skipped by design. Check run IDs: 47056627805 (browser), 47056627778 (tests), 47056627741 (release candidate), 47056627825 (APK). Debug/release artifacts were present on the PR workflows; no production signing was used.
- Post-merge mainline workflows for merge commit 7e58d28d7b8859aa348f0cbf2adf30f72f295619 have not yet been observed at this status update. Do not treat PR checks as post-merge verification; verify the mainline checks and Pages deployment before the next code increment.
- No puzzle rules, progression/save formats, ads, Android identity, permissions or production credentials changed. The PR remains merged; no open implementation branch is waiting for this fix.
- Remaining release gates: physical Android/WebView validation on actual modest and current devices, TalkBack and external-keyboard hands-on checks, low-memory/frame-time profiling, backup/device-transfer and lifecycle checks, final identity/permission/store review, and user-controlled production signing.
- Next milestone: confirm post-merge CI and deployed web preview for this exact commit; then address the highest-risk remaining physical-device accessibility/performance gap rather than repeating already-passed gameplay tests.


## Stage 36 — reduced-motion accessibility (2026-12-05, implementation in review)

- PR [#149](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/149) adds a global `prefers-reduced-motion: reduce` rule for all game UI animations and transitions, with smooth scrolling disabled. The rule is mirrored in Android WebView CSS.
- Added regression assertions in `tests/crop-animation.test.js` for the global rule; no gameplay rules, save formats, permissions, art, ads or signing material changed.
- PR head: `3ee74f951f55606283b12fb6eab4c3c6feea3019`. All four PR workflows passed: gameplay checks run 47524541508; Android debug APK run 47524541549; unsigned release candidate run 47524541564; browser visual QA/build run 47524541520. The Android debug artifact is present (7,081,642 bytes). These are PR-head checks, not post-merge checks.
- Current main remains `7477dafaa3d787728e23a6840cd1ccfc255a113d`; scheduled Android build run 47606510062 completed successfully on that exact SHA. PR #149 remains open pending status-log update and final review.
- Remaining release gates: physical Android testing, low-memory/frame-time profiling, TalkBack/manual accessibility verification, long-session and save/restore checks, store/privacy review, and user-controlled production signing. No release signing or publishing is authorized.
- Next: merge only after the updated PR checks pass; then verify all post-merge mainline workflows and Pages deployment. After that, prioritise Android TalkBack labels and focus order.

## Stage 37 — reduced-motion accessibility merged (2026-12-08)

- Merged PR [#149](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/149) by squash into `main`; merge commit: `573100d870a888310699d9b41761b1bee6877361`.
- Includes global `prefers-reduced-motion: reduce` handling in browser CSS and Android WebView CSS, plus regression assertions in `tests/crop-animation.test.js`. Gameplay rules, save format, permissions, ads and signing assets were unchanged.
- Before merge, all six reported PR check runs were terminal: gameplay tests, Android debug build, unsigned release candidate and browser visual QA passed; optional emulator diagnostic was skipped. Mainline Android APK workflow had also passed on prior main SHA `7477dafaa3d787728e23a6840cd1ccfc255a113d` (run [47992735368](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/47992735368)).
- Post-merge workflows for `573100d870a888310699d9b41761b1bee6877361` were queued at the time of this update; their results are not yet verified. No physical-device or live TinyFish verification is claimed in this cycle.
- Remaining release gates: post-merge CI and Pages deployment verification; hands-on Android phone/tablet tests; TalkBack and external-keyboard checks; low-memory/frame-time profiling; long-session/save-restore and device-transfer checks; final identity/permissions/store review; user-controlled production signing. No signing or publishing performed.
- Next milestone: confirm all post-merge workflows and the deployed browser build, then prioritise Android TalkBack labels/focus order and physical-device accessibility validation.


## Stage 38 — faster first play and persistent connect trail (2026-12-09, implementation in review)

- Current main baseline inspected before edits: `c87451f43c5ccea032e8549e24aaf0e6950b50d0`. Gameplay checks, Android debug APK, Android release candidate, browser visual QA/build and Pages preview workflows all completed successfully on that exact commit; scheduled Android APK run 48216054079 also succeeded and produced a verified debug APK artifact.
- User reported long initial loading and intermittent invisible drag trail. Source inspection found Babylon.js and its loader parser-blocking before game startup; the service-worker install shell also pre-cached optional 3D libraries and three large GLB scenes; the SVG trail had `z-index:1` while crop tiles had `z-index:2/3`, placing the path underneath the tiles.
- Fix on `fix/faster-start-visible-connect-trail`: defer optional 3D scripts until the level map needs them, let the core game initialise first, remove optional 3D models/libraries from install-time shell precache (they remain runtime-cacheable after successful requests), and raise the connection SVG above crop tiles with a stronger stroke and endpoint.
- Browser HTML/CSS/service-worker changes are mirrored into Android WebView assets. Added regression tests for lazy 3D loading, cache scope, trail stacking and browser/Android parity. No gameplay rules, save formats, ads, permissions, Android identity, signing keys or credentials changed.
- Initial PR gameplay run 48294400815 failed because three pre-existing source assertions expected parser-blocking static Babylon script tags and the old v30 cache/GLB precache. The gameplay suite reported 148 passing and 3 assertion failures. Updated those architecture assertions to verify the new lazy-loader and v31 lightweight shell instead. A follow-up review also found two remaining old expectations that the large GLB files stay in the install-time cache; those assertions now verify the models remain referenced by the 3D runtime rather than the shell cache. Rerun the full workflow matrix before merge. No physical-device verification is claimed.
- Next: run the full workflow matrix, fix any regressions, merge only after successful checks, then verify post-merge web deployment and Android APK artifacts.

- Regression follow-up: PR #150 check run 48294400815 exposed three outdated test expectations in `tests/harvest-world-3d.test.js` and `tests/service-worker.test.js`; those are being updated to the intentional lazy-loading/cache behavior. Feature branch remains unmerged and the live site is unchanged until all checks pass.

- Follow-up test audit: the 3D scene regression also contained two legacy assertions requiring terrain/settlement GLBs in the install cache. Updated them to check that the 3D runtime still references the GLBs, while the service-worker install list stays lightweight.

## Stage 39 — accessible keyboard focus order (2026-12-10, implementation in review)

- Latest main commit before this increment: `9e43fc3ac6b0a4214ae86cfad7825b7f7fdcff86`. The scheduled Android APK workflow run [48492046818](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/48492046818) completed successfully on that exact SHA on 2026-12-10 and produced a non-expired 7,082,672-byte debug APK artifact.
- This increment addresses keyboard and assistive-technology navigation on the 8×8/variable-size crop board. Previously every crop button participated in normal sequential Tab navigation, creating dozens of stops before a keyboard user could leave the board.
- The renderer now applies a roving Tab stop: the first playable crop is the board's only sequential Tab entry; arrow keys continue moving focus between playable cells, and Enter/Space continue to select/connect crops. Every crop retains its crop/row/column accessible name. Browser and Android WebView game engines remain identical.
- Added a regression test for the single-Tab-stop contract, arrow-key focus movement, crop labels and browser/Android parity. No gameplay rules, save format, ads, permissions, identity or signing material changed.
- Validation is pending the PR workflow matrix; no local test run or physical TalkBack/device test is claimed in this environment.
- Remaining release gates: PR and post-merge CI; hands-on TalkBack and external-keyboard testing on Android phone/tablet; modest-device frame-time and memory profiling; long-session/save/backup recovery; final identity/permissions/store review; user-controlled production signing.
- Next: review exact PR checks and fix any failures before merge; then verify post-merge workflows and continue with physical-device accessibility/performance QA.


## Stage 40 — continuous field and icon-first controls (2026-12-11, implementation in review)

- Baseline: `main` commit `c9eaf0c07c954f0069231e4f8a6eeff00e6c4c39`; all five post-merge push workflows completed successfully on that exact SHA: gameplay checks, Android debug APK, unsigned release candidate, browser visual QA/build, and Pages preview publication (run IDs 48791823431, 48791823005, 48791823674, 48791823024, 48791823474).
- User screenshot showed Level 14 (`Mbare Market`) rendering a split mask with large empty vertical gaps. The Level 14 split pattern is now a continuous full 8×8 field; the separate stepped and terraced level silhouettes remain available.
- Removed the `More` toggle and its full-screen overlay. Core controls and boosters now remain visible on the main play interface as compact icon-only buttons with accessible labels and titles. The main shortcut dock keeps fit-screen, refresh, undo, settings, daily challenge and achievements; less-frequent share/tutorial/statistics/journal/backup actions are grouped inside Settings. Sound, level map, restart, hint and boosters use recognizable icon controls.
- Browser and Android WebView HTML/CSS/game engine assets are updated identically. Connect-path rules and save format are unchanged. No ads, permissions, signing credentials or paid dependencies added.
- Added/updated regression tests for Level 14 full-board occupancy, removed More overlay, visible icon dock, icon-first boosters, and browser/Android parity.
- Validation is pending PR CI and post-merge workflows. No local or physical-device test is claimed in this entry.
- Next: run the complete gameplay/security suite, Android debug and unsigned release builds, and browser visual QA; correct any failures before merging.


## Stage 40 validation follow-up — browser QA selector repair (2026-12-13)

- Existing PR [#152](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/pull/152) implements the requested continuous Level 14 field and replaces the More overlay with always-visible icon-first controls.
- Rechecked baseline main commit `c9eaf0c07c954f0069231e4f8a6eeff00e6c4c39`: scheduled Android APK run [49050681898](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/49050681898) succeeded and produced a verified 7,082,589-byte APK artifact, expiring 2026-12-27.
- PR head `0da4c8d71fa068170a260f82d9c118601aed8174`: gameplay checks and Android debug build passed, but browser visual QA failed because its helper still clicked the removed `#tools-toggle-button` before using Shuffle and Settings. This was a stale test selector.
- Updated the browser QA helper to use the always-visible Shuffle and Settings controls directly. No gameplay, save format, assets, ads, permissions, Android identity or signing material changed.
- Validation for this follow-up is pending fresh PR CI. No local execution or physical-device testing is claimed.
- Next: inspect all new PR checks; fix any real browser/mobile failures before merging PR #152. Physical-device QA and user-controlled production signing remain outstanding release gates.


## Stage 40 validation follow-up — landscape board heading clearance (2026-12-13)

- Fresh PR run [49101381509](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49101381509) exposed a real wide-landscape overlap at 1280×720: the square crop board extended upward into the field heading by about 12 CSS pixels. Gameplay checks and Android debug/release-candidate builds passed on the same commit `51989b88442be413e77bd51a77a371eebe665b96`.
- Reduced only the landscape tablet board maximum from 72dvh to 68dvh while retaining the square aspect ratio, full 8×8 crop grid, 44px action targets, and existing height cap. This adds heading clearance without changing portrait/mobile sizing or gameplay.
- Fresh browser QA and full CI for this CSS correction are pending. No physical-device testing is claimed.
- Next: inspect the rerun across phone/tablet portrait and landscape; fix any remaining actual fit failures before merging PR #152.


## Stage 40 CI correction — Android CSS asset parity (2026-12-14)

- Inspected failed PR workflows [49116747255](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49116747255), [49116747268](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49116747268), [49116747236](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49116747236), and [49116747274](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49116747274), all on `e0b87d63daccfb89058d38715bbb774552cbcdfc`.
- Browser visual QA passed, but 14 gameplay regression assertions failed because the browser `styles.css` had newer responsive and layout rules than `android/app/src/main/assets/styles.css`. The assets were the same byte length but not byte-identical. This broke the repository's explicit browser/Android parity contract and caused Android build jobs to stop at the gameplay test step.
- Corrected by copying the exact browser stylesheet into the Android WebView asset path. No game logic, save data, assets, ads, permissions, package identity or signing credentials changed.
- New PR CI is pending; no local test result or physical-device result is claimed.
- Next: verify all gameplay, browser visual QA, Android debug and unsigned release candidate jobs on this commit; only then consider merging PR #152. Physical-device QA remains outstanding.


## Stage 40 post-merge verification — 2026-12-18

- Rechecked repository default branch `main`, latest source commit `a1a77445e49576dee998a5beb4fa00f30de93207`, recent history, root project files, package scripts and existing Node/browser/Android regression tests before continuing. The repository's automated test command is `npm test` (Node.js test runner); this run relied on the exact-commit GitHub Actions results rather than claiming a local execution.
- The earlier browser visual QA failure/retry is now resolved: workflow run [49820115974](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49820115974) completed successfully on the exact merge commit. Its `browser-visual-qa` and `build-debug` jobs passed; the optional emulator diagnostic remained skipped.
- Post-merge gameplay/security checks [49820116395](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49820116395) passed on the exact merge commit.
- Post-merge Android release-candidate workflow [49820115964](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49820115964) passed on the exact merge commit. Its gameplay regression suite, browser/Android asset parity, Android manifest checks, release APK/AAB build, output existence, package metadata, and temporary CI signing smoke test all succeeded. The optional KVM/emulator launch was skipped; this is not physical-device validation. A non-expired unsigned release candidate artifact was present (12,361,831 bytes); it is not a distributable signed release.
- Post-merge GitHub Pages preview workflow [49820115962](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/49820115962) passed on the exact merge commit. The scheduled Android APK workflow [50243227136](https://github.com/tapiwanashemany-gif/Maize-Crush/actions/runs/50243227136) also passed on that exact commit and produced a non-expired debug APK artifact (7,082,663 bytes).
- No game source, save format, permissions, app identity, ads, paid dependencies or signing credentials changed in this verification increment. This entry records CI evidence only; it does not claim a real-device run.
- Remaining release gates: install and exercise the exact candidate on physical Android devices (including the user's tablet), TalkBack and external keyboard, rotation/background/resume/offline/save-transfer behavior, low-memory and frame-time profiling, final privacy/store/identity review, and user-controlled production signing. Do not distribute the unsigned artifact.
- Next: prioritise hands-on Android WebView accessibility and modest-device performance QA; only address source defects that can be reproduced and covered by tests.

## Stage 41 QA diagnostics — long-session crop drag (2026-12-22)

- Rechecked repository access, default branch `main`, latest commit `cd13ac60c0ac062c9d4fddc707cea04e897c60ca`, recent history, project tree, Node test script (`npm test`), existing gameplay/browser/Android tests, and current Actions runs before making changes.
- The long-session browser QA failure reproduces in the latest available visual-QA attempt [50492832061, attempt 2](https://github.com/tapiwanashemanyonga-gif/Maize-Crush/actions/runs/50492832061): `dragPath()` waits for an exact selected-tile count after each pointer movement and times out during the 20-harvest soak. The Android debug job and gameplay checks on the same commit passed. The optional emulator diagnostic was skipped.
- This increment changes only the browser QA harness: selection waits now capture selected crop coordinates, expected count, target tile bounds, hit-tested tile, board bounds and active element when a drag step stalls. It preserves the original 5-second assertion and pointer gesture; it does not weaken the test or change game behavior.
- Branch: `qa/diagnose-long-session-drag-selection`. Validation is pending fresh PR CI; no local Playwright or physical-device run is claimed.
- Remaining: inspect the new diagnostic output and then fix the underlying gesture/test issue with a reproducible regression. Physical Android accessibility/performance validation, save/restore/device lifecycle checks, and final store/privacy review remain release gates.
- Next: run the full CI matrix on this QA instrumentation, then use the captured state to isolate pointer capture, hit testing, or selection-path divergence.

## 22 December 2026 — Smoothness and browser QA follow-up

- Investigated the latest failed browser visual QA job for PR #154. The failure was not a crop-drag timeout: Playwright timed out clicking `#shuffle-button` in `verifyKeyboardConnect()` because a completed round correctly disables Shuffle.
- Updated `tests/browser-visual-qa.js` so `useFreshField()` settles board animations, dismisses terminal result dialogs, and restarts a completed round before using Shuffle. The original gameplay assertions and connect-path rules remain unchanged.
- Commit: `362bffa928319808796b1c0a5b32e91ab2dcb873` on `qa/diagnose-long-session-drag-selection`.
- Validation: CI for this exact commit is pending; no local Playwright run or physical-device benchmark is claimed.
- No gameplay/runtime files, ads, permissions, save formats, or signing material changed.
- Next: require browser visual QA, gameplay checks, Android APK and release-candidate workflows to pass on this commit. Once the QA blocker is clear, profile actual input/render frame work and make one measured runtime smoothness improvement.
