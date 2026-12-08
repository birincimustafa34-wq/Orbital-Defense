# V6.9 Visual Pipeline — Implementation Plan

- [x] Recover and audit the V6.8 source, test harness and release structure.
- [x] Profile normal play and a synthetic full-pool scene to identify repeated rendering and damage-check work.
- [x] Batch player-shot and hostile-shot Canvas state scopes while retaining per-mine transform isolation.
- [x] Cache the active Bulwark roster by simulation frame and revalidate its live state for every damage decision.
- [x] Remove temporary live-node array allocation during homing target checks.
- [x] Hoist the fixed starfield fill-style assignment out of the 170-star loop.
- [x] Correct the Sapper mine fill color against V6.8 before acceptance.
- [x] Add regression tests for frame-local support scanning and batched projectile drawing.
- [x] Run the full suite: 73 passed, 0 failed; runtime, service worker and test harness syntax checks passed.
- [x] Chromium QA at desktop 1365×900, mobile portrait 390×844 and landscape 844×390. Start/pause/resume/game-over/Hangar/save export/menu return passed with zero console/page errors.
- [x] Seeded full-pool raster comparison: 0 different pixels across 867,008 pixels (736×1178 RGB canvas).
- [x] Headless stress comparison: median full render 13.45 ms (V6.8) vs 12.91 ms (V6.9); median effects stage 7.28 ms vs 7.03 ms. These are controlled same-environment measurements, not device benchmarks.
- [x] Publish V6.9 to GitHub main and read back all nine changed files; the first GitHub Actions run exposed a double-escaped test counter expression, which is being corrected.
- [ ] Verify live Pages deployment and real service-worker offline installation separately.

## Evidence limits
The local game-dev CLI is unavailable. No sealed hardware/GPU telemetry or physical-device battery, temperature, or sustained-session measurement is claimed.
