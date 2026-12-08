# V6.8 Frame Budget — Implementation Plan

- [x] Recover the exact V6.7 GitHub source and regression suite.
- [x] Establish baseline: 69 passed, 0 failed after restoring V6.4–V6.6 archive inputs required by the suite.
- [x] Add a 30 FPS redraw ceiling only to non-running screens, with immediate transition rendering.
- [x] Keep active gameplay on every native RAF callback and preserve the simulation update path.
- [x] Hoist the existing particle damping exponentiation to one calculation per update.
- [x] Add focused regression coverage for idle cadence, active cadence and damping equivalence.
- [x] Run the full V6.8 suite: 71 passed, 0 failed; inline runtime, service worker and test harness syntax checks passed.
- [x] Browser-check desktop 1365×900, mobile portrait 390×844 and landscape 844×390; 0 console/page errors, no mobile overlap or horizontal overflow. Headless idle reads 19–23 FPS; active reads 61 FPS. These are not hardware benchmarks.
- [x] Publish to GitHub main and read back all eight release, launcher, cache, test and documentation files; all eight blob SHAs matched on readback.
- [ ] Verify Pages deployment and service-worker offline installation separately; neither is assumed from a Git push.
- [x] Add a GitHub Actions regression workflow for pushes, pull requests and manual dispatch; first push run #1 succeeded on Node.js 20 (workflow run 48075329617).

## Evidence limits
No physical-device battery, thermal, GPU, or sustained-session measurements are claimed. The local game-dev CLI is not installed in this environment, so sealed GPU/hardware telemetry and its bounded optimization-goal workflow are unavailable.
