# V6.7 Timeflow — Implementation and Verification Plan

- [x] Reproduce the frame-count dependence in HUD and render-only animation.
- [x] Add deterministic regression coverage for HUD cadence, ship geometry, invulnerability flicker and Sentinel shield phase.
- [x] Convert render-only frame-based phases to the simulation clock.
- [x] Throttle HUD refresh using simulation seconds while retaining forced initial sync.
- [x] Make the mobile controls' hidden attribute override mobile display rules.
- [x] Preserve gameplay, pool caps, save schema and V6.4–V6.6 archives.
- [x] Update launcher, service-worker cache, README and release documentation.
- [x] Run the complete Node regression suite and syntax checks against the final package (69 passed, 0 failed).
- [x] Run desktop, mobile portrait and mobile landscape Chromium checks (zero console/page errors).
- [ ] Verify GitHub commit, Actions status and Pages deployment separately.

## Verification boundaries

Automated VM/Canvas checks validate deterministic logic and bounded pools. Chromium `page.set_content` browser checks validate desktop/mobile layout, controls, pause/resume/game-over visibility and console errors. The browser policy blocked `file://` and local HTTP navigation, so these checks ran against the exact HTML content in an in-memory document; they do not prove service-worker installation or real-origin offline behaviour. GitHub commit, Actions status and Pages deployment remain separate publication checks. Physical-device battery, thermal and long-session performance still require real hardware; they must not be described as measured by the VM suite.
