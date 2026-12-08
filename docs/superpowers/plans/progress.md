# SDD ledger — plan: docs/superpowers/plans/2026-12-02-bastion-protocol.md

Pre-flight: implementation remains in the V6.4 single-file runtime. Bulwark consumes the existing enemy and projectile arrays; Bastion shield nodes are bounded records inside the boss object. No shared save-schema changes.
Ruling: Do not add a seventh weather event in this release — the six existing hazards already cover vertical, horizontal, moving-lane, gravity, meteor and nebula behavior; the current goal is target-priority combat depth without widening the weather state machine.

Task 1: complete — RED baseline observed (23 legacy pass, 14 V6.5 feature failures); test-first implementation commit `bbf1f8e`.
Task 2: complete — Bulwark, support field, Aegis Capacitor and UI integration now pass focused regression checks.
Task 3: complete — four-boss rotation, orbital nodes, stable homing target locks and node-aware damage pass focused regression checks.
Ruling: Keep Bastion core damage partially available with three active nodes (40%) instead of making nodes a hard lock — this avoids a progress dead-end if a player cannot line up node hits; the cost if wrong is a less demanding boss gate.
Ruling: Use the horizontal logical ratio for scalar world scaling — it is reversible across the 960x600 ↔ 600x800 rotation pair and preserves the existing portrait Aegis radius expectation; the cost if wrong is a modest radius anisotropy in portrait mode.
Task 4: verification complete — `node --check` passed for extracted game script, launcher script, service worker and test harness; full suite is 46/46, including ODP2 round-trip and 3,200-step pool stress. Chromium `set_content` UI flow passed for desktop, 390×844 portrait and 667×375 landscape; no `pageerror` was emitted. These are browser-automation checks, not physical-device profiling or a real offline-cache test. GitHub V6.6 publication completed on 2026-12-02: `main` advanced first to `081bb69e333e59ee4c0b908fe807ac338da80ed5` (release tree + README/launcher/service worker/game), then to `a5746e8630888603ad8286ac52e6c07b5dedeea5` to restore the original final newline after file-reader normalization. The V6.6 HTML blob is `b4ae08c64df3b07964bd8fc287ac9fd8395d8a68`, matching the local Git blob SHA. V6.4 archive is untouched. GitHub commit status remains `pending` with zero checks and no push workflow runs; the Pages URL could not be fetched from this environment (network DNS resolution failure / web fetch unavailable). Do not claim Pages deployment is live until checked in a browser.


## V6.6 — Prism Wake release record

The V6.6 implementation ledger is maintained at `.superpowers/sdd/2026-12-02-prism-wake/progress.md` (local, ignored workspace). The deterministic regression suite now reports 65 passed / 0 failed. V6.6 was browser-tested in desktop and two mobile layouts. CodeRabbit's CLI could not be installed in the restricted network environment; see the V6.6 ledger. GitHub `main` publication is complete at `a5746e8630888603ad8286ac52e6c07b5dedeea5`; the V6.6 game blob exactly matches the local source. GitHub Pages deployment remains unverified: the commit status API returns `pending` with no checks or workflow runs, and external Pages access was unavailable from this environment. Do not claim that the live site has updated yet.

## 2026-12-02 — V6.7 Timeflow (recovered and rebuilt)

- Recovered the V6.6 release source package from the user's Library after the earlier local worktree was unavailable in this session.
- Rebuilt the refresh-consistency fix: run-time-based ship/Sentinel visual phases, 100 ms simulation-time HUD sync and authoritative mobile hidden controls.
- Added deterministic coverage for 30/60/120/144 Hz simulation, HUD cadence, ship geometry, invulnerability flicker and Sentinel shield arc phase.
- Preserved V6.4, V6.5, V6.6 standalone archives, save schema, gameplay balance and object-pool limits.
- Browser/hardware/deployment verification remains pending until performed in this session.


## V6.7 — Verification record (2026-12-02)

- Node syntax checks passed for the extracted V6.7 inline runtime, `sw.js` and `tests/orbital-defense-v64-smoke.js`.
- Full V6.7 deterministic smoke suite: **69 passed, 0 failed**. Includes 30/60/120/144 Hz simulation equivalence, HUD elapsed-time cadence, ship shield/thruster geometry, invulnerability flicker, Sentinel shield phase, mobile hidden controls, save round-trip, legacy boss/weather behavior and bounded pool stress.
- Chromium browser automation passed at desktop 1365×900, mobile portrait 390×844 and mobile landscape 844×390. Start, pause, resume and end-run visibility states were checked; seven mobile controls were visible during mobile gameplay and hidden outside the running state; no console or page errors were reported.
- Visual checks confirmed mobile power/status chips do not overlap the touch-control cluster in portrait or landscape. Desktop correctly exposes no touch controls.
- Browser policy blocked direct `file://` and local HTTP navigation. The UI checks therefore used the exact HTML source via `page.set_content`; service-worker installation, true offline cache behaviour and live-origin network behaviour were not exercised.
- Static audit: 55 unique DOM IDs, zero duplicates, no external scripts or stylesheets, no remaining frame-count-driven render animation references; V6.4/V6.5/V6.6 standalone archives and save schema remain intact.
- Physical-device thermal/battery and long-duration performance measurements are not available in this environment. GitHub publication and Pages deployment were pending at the time of this historical entry; see the 2026-12-04 verification record below.


## 2026-12-04 — V6.7 publication and archive verification

- Published V6.7 Timeflow to GitHub `main` in commit `1f58fb1ecfd9f21c6186c8047f6125726e280936`; all eight release, launcher, cache, test and design/plan files were read back and matched their packaged text exactly.
- Restored the V6.5 standalone archive, which the V6.7 package and regression suite expect, in commit `158b71831a5d25b6541740359eb6b55455e5f12a`. V6.6 remains byte-for-byte text-identical to the package; V6.4 remains present and differs only by the final newline in the GitHub copy.
- Final local regression suite: 69 passed, 0 failed. Chromium desktop, mobile portrait and mobile landscape start/pause/resume flows passed with zero console or page errors; mobile control visibility and layout overlap checks passed.
- GitHub Actions returned no push workflow runs and the commit combined-status endpoint returned no checks. GitHub Pages and raw-content URLs could not be reached from this environment because DNS resolution failed. The source is published on `main`, but live Pages deployment remains unverified; do not represent the Pages URL as confirmed live until it is opened successfully in a browser.


## 2026-12-08 — V6.8 Frame Budget (verified candidate)

- Recovered the exact V6.7 source and test harness from the saved release bundle; confirmed the GitHub main base was 71ba80fc139324d8c9cca8a85c64be719ea600d5.
- V6.8 adds a 30 FPS redraw ceiling only to idle screens (menu, Hangar, pause and results). Screen transitions still render immediately; active gameplay continues on every native animation-frame callback.
- Particle damping keeps the exact original exponential curve but calculates the shared damping factor once per simulation update instead of twice for every particle.
- No gameplay balance, particle caps, visual quality, DPR, save schema, or external dependencies were changed. V6.7 and older standalone archives remain preserved.
- Regression suite: **71 passed, 0 failed**; runtime, service worker and test harness syntax checks passed.
- Chromium checks passed on desktop 1365×900, mobile portrait 390×844 and mobile landscape 844×390. Headless measurements observed 19–23 FPS while idle and 61 FPS during active gameplay; zero console/page errors, no horizontal overflow and no mobile control/status overlap.
- These are deterministic and headless browser checks, not physical-device battery, thermal, GPU, sustained-session or causal performance measurements. The local game-dev CLI is unavailable, so sealed hardware/GPU telemetry was not collected.
- GitHub Pages live deployment and a real service-worker offline session remain unverified; a successful source commit alone does not prove either.


## 2026-12-08 — V6.8 publication readback and launcher correction

- Published the V6.8 release commit 0c95801779909e717be529c86c032c97f5b26884 to main. All eight changed files were fetched back and their Git blob SHAs matched the created blobs exactly; V6.4, V6.5, V6.6 and V6.7 archives were all confirmed present.
- Readback caught a stale V6.7 paragraph and redirect target in the launcher even though its V6.8 link and title were correct. Corrected the paragraph, redirect and status text in this follow-up commit; the V6.8 regression test already checks the target.
- GitHub Actions returned no push workflow runs and the commit status endpoint returned no checks. The live Pages URL could not be fetched from this environment, so Pages deployment and real offline-cache installation remain unverified.


## 2026-12-08 — Automated regression gate

- Added .github/workflows/orbital-defense-ci.yml. Pushes to main, pull requests targeting main and manual dispatch run the V6.8 deterministic smoke suite on Node.js 20, plus service-worker and test-harness syntax checks.
- This CI gate does not profile physical hardware or prove Pages deployment/offline cache installation; those remain separate checks.


## 2026-12-08 — First GitHub Actions regression run

- Workflow run #1 completed successfully: https://github.com/birincimustafa34-wq/Orbital-Defense/actions/runs/48075329617
- Node.js 20 setup, deterministic V6.8 regression suite and service-worker/test-harness syntax checks all completed with success.
- This validates the automated source regression gate. It does not measure physical hardware performance or verify Pages deployment/offline cache behavior.


## 2026-12-08 — V6.9 Visual Pipeline candidate

- Audited V6.8 draw/update hotspots with a seeded synthetic full-pool scene. Repeated per-projectile Canvas save/restore calls and repeated Bulwark support-field roster checks were selected for bounded optimization.
- V6.9 batches player and hostile projectile Canvas state scopes; mines retain isolated transform/alpha scopes. No projectile shape, glow, blur, color, alpha, position, order or object count was reduced.
- V6.9 caches the active Bulwark roster once per simulation frame while rechecking each candidate's live state and distance; it also avoids temporary filtered arrays during Bastion node target validation and hoists the fixed starfield color assignment.
- Full deterministic regression suite: **73 passed, 0 failed**. Runtime, service worker and test harness syntax checks passed.
- Chromium desktop 1365×900, mobile portrait 390×844 and mobile landscape 844×390 passed start, pause, resume, game-over, Hangar, Save Code export and return-to-menu flows with no console/page errors or horizontal overflow.
- Seeded full-pool 736×1178 raster comparison against V6.8: **0 changed pixels / 867,008 pixels**. Headless stress benchmark median full render: 13.45 ms (V6.8) vs 12.91 ms (V6.9); median effects render: 7.28 ms vs 7.03 ms. These are same-environment stress timings, not physical-device measurements.
- Physical-device GPU, battery, thermal and long-session measurements remain unavailable. Live Pages deployment and true offline-cache installation require independent browser verification.


## 2026-12-08 — CI test-harness correction

- GitHub Actions run #3 correctly rejected the V6.9 suite: the support-roster test's numeric-index regex had been double-escaped while the test file was transferred to GitHub, so its read counter did not detect array index reads. The game code and the other 72 tests passed.
- Corrected the test to use the explicit digit class `/^[0-9]+$/`, avoiding escape ambiguity. This is a test-harness-only correction; no game runtime behavior changed.
- Re-run GitHub Actions after this correction before marking the release CI gate complete.


## 2026-12-08 — V6.9 CI and Pages workflow verification

- After replacing the double-escaped test index expression with a digit-class matcher, GitHub Actions run #4 completed successfully: https://github.com/birincimustafa34-wq/Orbital-Defense/actions/runs/48095258173
- The V6.9 GitHub Pages build and deploy run #26 also completed successfully: https://github.com/birincimustafa34-wq/Orbital-Defense/actions/runs/48095256846
- All nine V6.9 changed files were fetched back from GitHub; every returned blob SHA matched the created object.
- The Pages workflow success confirms the GitHub build/deploy job, but the Pages URL could not be opened through the current web fetch path and no true offline service-worker session was performed. Keep those two items separately unverified.
