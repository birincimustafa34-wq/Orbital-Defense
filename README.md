# ORBITAL DEFENSE — Version 6.4: Aegis Protocol

A self-contained HTML5 Canvas space shooter focused on readable combat, responsive layouts, local pilot progression and bounded rendering/simulation costs.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages entry opens the standalone V6.4 game. After the first successful online visit, the service worker caches the launcher and complete game file for later offline use in the same browser. Offline operation is documented as intended behavior; it has not been independently verified in a real browser during this release.

## Version 6.4 additions

- **Aegis Flux:** near-misses reward 5 Flux once per projectile. A short 0.22-second gain lock limits charge farming. Direct hits do not award charge. Flux is a per-sortie runtime resource and does not alter pilot saves.
- **Aegis Pulse:** at 100 Flux, press `V` or tap `AEGIS`. The pulse clears hostile bullets and mines within 255 logical pixels, damages nearby enemies for 4.5 and slows survivors for 1.15 seconds, and deals 16 damage to a nearby boss. A growing teal ring shows the pulse radius.
- **Sapper:** an uncommon late-sector enemy introduced after 140 seconds. It marks a mine deployment point for 0.82 seconds before dropping a drifting mine. Sappers have a distinct model, warning animation and approach/deploy cycle.
- **Proximity mines:** use the existing hostile-projectile pool. A mine is harmless while arming for 0.9 seconds, has 2.5 HP, deals 15 contact damage after arming and expires harmlessly. Player shots can destroy it for 35 score; Aegis Pulse can clear it.
- **Pulsar Sweep:** the sixth weather event. A full-width horizontal lane is marked for 1.05 seconds, then a 38-logical-pixel beam travels upward at 330 logical pixels/second from the marked line. It can hit once and respects invulnerability, Vector Dash, Shield Burst and Phase Veil.
- **Fair warning timing:** mines are not advanced on their creation frame, so their initial position remains aligned with the Sapper warning marker. Pulsar telegraph and beam share the same Y coordinate.
- **Accessibility and mobile controls:** the Aegis touch action is disabled until charge is full, exposes its shortcut as `V`, and the HUD shows live Flux as a progress bar. Existing three-column mobile action layout is retained.

## Existing systems retained

- Endless survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver, Aegis Sentinel, Lancer, Ravager and Sapper enemies, plus Carrier drones.
- Three capital-ship classes: Capital Ship, Rift Sovereign and Eclipse Harbinger, each with distinct phases and pre-attack warnings.
- Pulse Blaster, Plasma Cannon with splash damage and Homing Missiles.
- Triple Shot, auxiliary homing turret, Phase Veil, Hull Repair Cell and Reactor Surge pickups.
- Vector Dash (`Shift`), Shield Burst (`X`) and Nova Shockwave (`C`); Aegis Pulse (`V`).
- Six weather events: Nebula Surge, Meteor Front, Ionized Cloud, Gravitational Shear, Solar Flare and Pulsar Sweep.
- Five permanent upgrade tracks, three local pilot profiles and ODP2 Save Code export/import; compatible ODP1 codes remain accepted.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | HOLD TO FIRE |
| Pulse / Plasma | 1 / 2 | PULSE / PLASMA |
| Homing Missiles | 3 | MISSILE button |
| Vector Dash | Shift | DASH |
| Aegis Pulse | V (full Flux) | AEGIS (full Flux) |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |
| SFX / screen shake | Top-right toggles | Top-right toggles |

## Performance and stability

- No third-party game libraries, remote fonts, external images or game-time network requests.
- Nebula/starfield backdrop is pre-rendered; object pools remain bounded.
- Caps: 32 enemies, 90 player shots, 100 hostile shots, 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 shared telegraphs. Mines consume the existing hostile-shot capacity; they do not add another pool.
- Frame delta is clamped to 33 ms; HUD writes are throttled to every eight simulation frames.
- High-DPI rendering is capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.
- Canvas shake does not affect UI layout or touch input coordinates.

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`, version `2`. V6.4 retains V6.3/V6.2/V6.1 data compatibility, all five upgrade tracks, `ODP2.` Save Code export and compatible `ODP1.` import. Aegis Flux is runtime-only and is not serialized. V5-style data continues to be normalized from common pilot/profile, currency, score and upgrade field names. Before replacing an unrecognized older save, the original raw value is backed up to `orbital-defense-v5-legacy-backup` where browser storage allows it.

If browser storage is unavailable or full, purchase/import and setting changes do not report success and revert their in-memory state. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Automated smoke tests

Extract the complete V6.4 release ZIP, open a terminal in the extracted package folder, and run with Node.js 18+:

```bash
node tests/orbital-defense-v64-smoke.js orbital-defense-v6-4.html
```

The test harness executes the production game script in a VM with a bounded fake DOM/Canvas boundary. It exercises Flux, touch/keyboard activation, Sapper/mines, Pulsar warnings/protection/rotation, save compatibility and pool limits. It is not a substitute for device-level performance measurements or a full visual playtest.

## Versioning and package layout

- `index.html` — lightweight entry point for the current standalone build.
- `orbital-defense-v6-4.html` — complete, self-contained V6.4 game.
- `sw.js` — versioned offline cache for the entry point and full game.
- The downloadable release ZIP includes `tests/orbital-defense-v64-smoke.js` — a reproducible runtime smoke suite, plus the implementation spec and plan under `docs/superpowers/`.
- `docs/superpowers/specs/2026-12-02-aegis-protocol-design.md` and `docs/superpowers/plans/2026-12-02-aegis-protocol.md` — implementation design and plan.
- V6.3, V6.2, V6.1, V6.0, V5.0, V4.2 and V4.0 archives remain available in the repository.