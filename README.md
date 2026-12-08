# ORBITAL DEFENSE — Version 6.9: Visual Pipeline

A self-contained HTML5 Canvas space-combat arcade with readable attack telegraphs, ten hostile archetypes, four multi-phase capital ships, local pilot progression and bounded rendering/simulation costs.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages launcher targets the standalone V6.9 game. The service worker caches the launcher, worker and full game after a successful online visit. Offline use requires a completed cache installation in that browser; a Git commit alone does not prove that Pages has deployed or that the offline cache is ready.

## Version 6.9 additions

- **Batched projectile drawing state:** player shots now share one Canvas save/restore scope, and hostile shots share one scope while mines retain isolated local transforms. At the configured 90 player-shot / 100 hostile-shot caps, the projectile groups use 12 state saves instead of 190. Shape geometry, colors, glows, alpha, positions and draw order are preserved.
- **Frame-local Bulwark roster:** active support fields are collected once per simulation frame and reused by repeated damage checks. Each check still revalidates live state, health, field activity and distance, so a destroyed or inactive Bulwark does not continue shielding allies.
- **Allocation-free boss-node liveness check:** homing target validation checks the live node array directly instead of creating a temporary array for every query.
- **Starfield style reuse:** the fixed star fill style is assigned once before the star loop rather than once for each of the 170 stars.
- **No content or balance reduction:** enemy and projectile caps, particles, weather, boss attacks, animation cadence, DPR, save schema and visual effect quality remain unchanged.

## Version 6.8 additions

- Idle screens (menu, Hangar, pause and results) redraw at no more than 30 FPS, with an immediate first frame after a screen transition. Active gameplay still renders on every native `requestAnimationFrame` callback.
- Particle damping retains its original exponential curve but calculates the shared factor once per simulation update instead of twice for every particle.

## Existing systems retained

- Endless survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver, Aegis Sentinel, Lancer, Ravager, Sapper and Bulwark enemies, plus Carrier drones.
- Seven weather events: Nebula Surge, Meteor Front, Ionized Cloud, Gravitational Shear, Solar Flare, Pulsar Sweep and Prism Shardfall.
- Four multi-phase capital-ship classes: Capital Ship, Rift Sovereign, Eclipse Harbinger and Bastion Warden.
- Pulse Blaster, Plasma Cannon with splash damage, and Homing Missiles.
- Vector Dash, Shield Burst (`X`), Nova Shockwave (`C`) and charged Aegis Pulse (`V`).
- Triple Shot, auxiliary homing turret, Phase Veil, Hull Repair Cell, Reactor Surge and Aegis Capacitor pickups.
- Five permanent upgrades, three local pilot profiles and ODP2 Save Code export/import; compatible ODP1 codes remain accepted.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | HOLD TO FIRE |
| Pulse / Plasma | 1 / 2 | PULSE / PLASMA |
| Homing Missiles | 3 | MISSILE button |
| Vector Dash | Shift | DASH |
| Aegis Pulse | V (requires 100 Flux) | AEGIS button (requires 100 Flux) |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |
| SFX / screen shake | Top-right toggles | Top-right toggles |

## Performance and stability

- No third-party game libraries, remote fonts, external images or game-time network requests.
- The nebula/starfield backdrop is pre-rendered; existing object pools remain bounded.
- Caps: 32 enemies, 90 player shots, 100 hostile shots (including Sapper mines), 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 shared weather telegraphs.
- Prism Shardfall reuses the meteor and telegraph arrays; no new global entity pool is allocated.
- Simulation step cap: 1/60 second per update; maximum 0.1 seconds and six updates processed per rendered frame. Excess beyond that safety budget is discarded rather than accumulated into a spiral of death.
- HUD sync interval is based on simulation time, not display refresh rate.
- Non-gameplay screens use a 30 FPS redraw ceiling; the running game retains its full native render cadence.
- High-DPI rendering remains capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.
- Canvas shake does not affect UI layout or touch input coordinates.
- V6.9 batches repeated projectile state changes without lowering canvas resolution or disabling blur, glow, weather or particle effects.

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`; V6.9 preserves save version `2`, ODP2 export and compatible ODP1 import. V6.8/V6.9 rendering optimizations do not change the persistent pilot schema. V6.6 Prism Shardfall, V6.5 Bulwark/Aegis Flux/Bastion systems and older pilot data remain compatible. V5-style data continues to be normalized from common pilot/profile, currency, score and upgrade field names. Before replacing an unrecognized older save, the original raw value is backed up to `orbital-defense-v5-legacy-backup` where browser storage allows it.

If browser storage is unavailable or full, purchase/import and setting changes do not report success and revert their in-memory state. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Verification

Run the included deterministic smoke suite from the extracted release package with Node.js 20 or newer:

```bash
node tests/orbital-defense-v64-smoke.js orbital-defense-v6-9.html
```

**V6.9 verification: 73 passed, 0 failed.** The inline game runtime, service worker and test harness pass Node syntax checks. GitHub Actions runs the same deterministic regression suite on pushes and pull requests.

Chromium checks passed at desktop 1365×900, mobile portrait 390×844 and mobile landscape 844×390. Start, pause, resume, game-over, Hangar, save export and return-to-menu flows passed with zero console/page errors; mobile controls were hidden outside active play and there was no horizontal overflow.

A seeded full-pool raster comparison rendered 736×1178 canvases with 32 enemies, capped projectile/effect pools, weather telegraphs and a Bastion boss. The V6.8 and V6.9 images matched exactly: 0 different pixels across 867,008 pixels. A separate headless stress benchmark showed median full-render time of 13.45 ms for V6.8 and 12.91 ms for V6.9 (about 4.1% lower); the render-effects stage median moved from 7.28 ms to 7.03 ms (about 3.5% lower). These results are same-environment browser stress measurements, not physical-device performance guarantees.

Physical-device GPU, battery, thermal and sustained-session measurements were not available. Real service-worker offline installation and live GitHub Pages deployment require separate browser verification.

## Release history and package layout

- `index.html` — lightweight entry point for V6.9.
- `orbital-defense-v6-9.html` — complete, self-contained V6.9 Visual Pipeline game.
- `orbital-defense-v6-8.html` — preserved standalone V6.8 Frame Budget archive.
- `orbital-defense-v6-7.html` — preserved standalone V6.7 Timeflow archive.
- `orbital-defense-v6-6.html` — preserved standalone V6.6 Prism Wake archive.
- `orbital-defense-v6-5.html` — preserved standalone V6.5 Bastion Protocol archive.
- `orbital-defense-v6-4.html` — preserved standalone V6.4 Aegis Protocol archive.
- `sw.js` — V6.9 offline cache for the launcher and full game.
- `tests/orbital-defense-v64-smoke.js` — V6.4 compatibility and V6.5–V6.9 regression suite.
- `docs/superpowers/specs/` and `docs/superpowers/plans/` — feature design, implementation and verification notes.

Historical versions remain available as separate files; the V6.9 launcher and service worker do not overwrite those archived standalone releases.