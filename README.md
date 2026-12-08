# ORBITAL DEFENSE — Version 6.8: Frame Budget

A self-contained HTML5 Canvas space-combat arcade with readable attack telegraphs, ten hostile archetypes, four multi-phase capital ships, local pilot progression and bounded rendering/simulation costs.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages entry opens the standalone V6.8 game. The service worker caches the launcher and complete game file after a successful online visit for later use in the same browser. Offline use requires a completed cache installation; no claim of offline readiness is made for a browser that has not cached the release.

## Version 6.8 additions

- **Idle render budget:** the menu, Hangar, pause and results screens redraw at no more than 30 FPS, with an immediate first frame after a screen transition. Active gameplay remains on every native `requestAnimationFrame`; simulation cadence and visual quality are unchanged.
- **Particle update efficiency:** the exact existing exponential particle-damping factor is calculated once per simulation update and reused for every particle axis, instead of recalculating the same exponent twice per particle. Particle count, lifetime, motion curve and visual quality are unchanged.
- **No gameplay rebalance or save migration:** enemy behaviour, weapons, combat timings, weather, boss mechanics, object-pool caps, and local save format are unchanged.

## Version 6.7 additions

- **Refresh-rate-consistent visuals:** player invulnerability flicker, ship shield pulse/radius, thruster flame and Sentinel shield animation now use the elapsed simulation clock instead of the update-step counter. Their pace is consistent on 60, 120 and 144 Hz displays.
- **Time-based HUD cadence:** the HUD refreshes at a maximum rate of once per 0.1 simulation seconds. High-refresh screens no longer trigger more DOM updates merely because they execute more fractional simulation steps. Forced initial HUD refreshes remain immediate.
- **Touch-control visibility fix:** the `hidden` attribute now takes precedence over mobile media-query `display:flex`, so touch controls stay hidden in the command menu and pause overlay and appear only during a running sortie on supported touch devices.
- **No gameplay rebalance:** enemy behaviour, weapons, combat timings, weather, boss mechanics, object-pool caps, local save format, and visual effect quality are unchanged. The simulation frame counter remains for the same-update Sapper mine guard only.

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

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`; V6.7 and V6.8 preserve save version `2`, ODP2 export and compatible ODP1 import. The V6.7 time-consistency and touch-visibility fixes do not change the persistent pilot schema. V6.6 Prism Shardfall, V6.5 Bulwark/Aegis Flux/Bastion systems, and older pilot data remain compatible. V5-style data continues to be normalized from common pilot/profile, currency, score and upgrade field names. Before replacing an unrecognized older save, the original raw value is backed up to `orbital-defense-v5-legacy-backup` where browser storage allows it.

If browser storage is unavailable or full, purchase/import and setting changes do not report success and revert their in-memory state. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Verification

Run the included deterministic smoke suite from the extracted release package with Node.js 18 or newer:

```bash
node tests/orbital-defense-v64-smoke.js orbital-defense-v6-8.html
```

The suite covers V6.4 compatibility, V6.5 Bulwark/Bastion systems, V6.6 Prism Shardfall, fixed-time simulation at 30/60/120/144 FPS, HUD cadence, refresh-independent ship/Sentinel visuals, invulnerability flicker, touch-control CSS, pause handling, save compatibility, bounded entity pools, V6.8 idle redraw cadence and particle-damping equivalence. **V6.8 verification: 71 passed, 0 failed.** The final inline game script, service worker and test harness also pass Node syntax checks. GitHub Actions now runs the deterministic smoke suite on pushes and pull requests. Chromium browser automation passed at desktop 1365×900, mobile portrait 390×844 and mobile landscape 844×390: idle screens measured 19–23 FPS while active gameplay measured 61 FPS in this headless environment; start, pause and resume worked with zero console/page errors and no mobile overlap or horizontal overflow. These are browser/VM observations, not physical-device battery, thermal, GPU or long-session performance measurements. A real service-worker offline session and Pages live deployment are not claimed as verified by this local test run.

## Release history and package layout

- `index.html` — lightweight entry point for V6.8.
- `orbital-defense-v6-8.html` — complete, self-contained V6.8 game.
- `orbital-defense-v6-7.html` — preserved standalone V6.7 Timeflow archive.
- `orbital-defense-v6-6.html` — preserved standalone V6.6 Prism Wake archive.
- `orbital-defense-v6-5.html` — preserved standalone V6.5 Bastion Protocol archive.
- `orbital-defense-v6-4.html` — preserved standalone V6.4 Aegis Protocol archive.
- `sw.js` — V6.8 offline cache for the launcher and full game.
- `tests/orbital-defense-v64-smoke.js` — V6.4 compatibility and V6.5/V6.6/V6.7/V6.8 regression suite.
- `docs/superpowers/specs/` and `docs/superpowers/plans/` — feature design, implementation and verification notes.

Historical versions remain available as separate files; the V6.8 launcher and service worker never overwrite those archived standalone releases.
