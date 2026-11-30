# ORBITAL DEFENSE — Version 6.2: Frontier Expansion

A self-contained HTML5 Canvas space shooter focused on readable combat, responsive layouts, pilot progression, distinct enemy behaviours and bounded rendering costs.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages entry opens the standalone V6.2 game. After the first successful online visit, the service worker caches the launcher and complete game file for later offline use in the same browser. Offline operation has not been claimed as verified until tested in a real browser.

## Version 6.2 additions

- **Lancer interceptor:** a new mobile threat that acquires the player's position, marks a target lane, performs a fast charge and enters a recovery window when avoided. Its dash is a collision hazard, not an untelegraphed projectile.
- **Rift Sovereign:** a second capital-ship class introduced on alternating boss encounters. Its two phases alternate radial pressure, aimed fans and slower seeking projectiles; the warning visual changes to match the upcoming pattern.
- **Ionized Cloud gameplay:** vertical lightning lanes are marked before striking. Their location is fixed during the warning, giving the player time and space to evade.
- **Gravitational Shear:** a moving visual well gently influences horizontal movement while active. The force is capped so the player can counter-steer.
- **Reactor Surge pickup:** temporarily increases movement speed and weapon cadence. The HUD shows its remaining duration.
- **Screen-shake preference:** the previously unused preference is now a functional, persistent toggle. Shake is confined to the Canvas world and does not move the HTML HUD or controls.
- **Fairer protection rules:** Phase Veil now protects against meteor collisions as well as enemy fire, contact damage and Ion strikes.
- **Combat tuning corrections:** elite and heavy enemy pickup rates use explicit numeric probabilities, and the Ion warning lane matches the full lightning collision width.
- **More fluid presentation:** ship banking responds to horizontal movement, Reactor Surge changes engine exhaust, and the starfield continues to drift/twinkle while paused or in the command screens.
- **Orientation continuity:** active Lancer dash vectors, Gravitational Shear coordinates and Ion lightning lanes are rescaled with the world during portrait/landscape changes.
- **Accurate performance readout:** FPS is measured against real elapsed time rather than the simulation's capped delta; simulation steps remain clamped to 33 ms.

## Existing systems retained

- Endless survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver, Aegis Sentinel and Lancer enemies, plus Carrier drones.
- Aegis Sentinel shield cycle and three-part volley; Carrier drone deployment; Phantom cloak; Destroyer heavy volley; Rift Weaver fan attack.
- Alternating Capital Ship and Rift Sovereign encounters, both with two phases and pre-attack warnings.
- Pulse Blaster, Plasma Cannon with splash damage, and Homing Missiles.
- Triple Shot, auxiliary homing turret, Phase Veil, Hull Repair Cell and Reactor Surge pickups.
- Shield Burst (`X`) and Nova Shockwave (`C`).
- Five permanent upgrade tracks: Pulse Core, Triple Array, Turret AI, Hull & Shield, and Utility Systems.
- Three local pilot profiles and ODP2 Save Code export/import.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | HOLD TO FIRE |
| Pulse / Plasma | 1 / 2 | PULSE / PLASMA |
| Homing Missiles | 3 | MISSILE button |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |
| SFX / screen shake | Top-right toggles | Top-right toggles |

## Performance and stability

- No third-party game libraries, remote fonts, external images or game-time network requests.
- Nebula/starfield backdrop is pre-rendered; object pools remain bounded.
- Caps: 32 enemies, 90 player shots, 100 hostile shots, 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 shared weather telegraphs.
- Frame delta is clamped to 33 ms; HUD writes are throttled to every eight simulation frames.
- High-DPI rendering is capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.
- Canvas shake does not affect UI layout or touch input coordinates.

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`. V6.2 retains the V6.1/V6.0 data format, the five existing upgrade tracks, and ODP2 save codes; compatible ODP1 codes remain accepted. The new surge and boss systems do not alter the persistent pilot schema. V5-style data continues to be normalized from common pilot/profile, currency, score and upgrade field names. Before replacing an unrecognized older save, the original raw value is backed up to `orbital-defense-v5-legacy-backup` where browser storage allows it.

If browser storage is unavailable or full, purchase/import and setting changes do not report success and revert their in-memory state. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Versioning and package layout

- `index.html` — lightweight entry point for the current standalone build.
- `orbital-defense-v6-2.html` — complete, self-contained V6.2 game.
- `sw.js` — versioned offline cache for the entry point and full game.
- V6.1, V6.0, V5.0, V4.2 and V4.0 archives remain available in the repository.