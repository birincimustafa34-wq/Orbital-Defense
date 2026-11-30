# ORBITAL DEFENSE — Version 6.3: Eclipse Protocol

A standalone HTML5 Canvas endless space-combat game. V6.3 adds a mobility ability, a new attack-pattern enemy, a third capital-ship class and a fifth active weather hazard while preserving V6.2's pilot progression and local save format.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages entry redirects to `orbital-defense-v6-3.html`. The service worker is versioned for this build and caches the launcher plus the complete standalone game after a successful online visit. Offline play is intended after the cache is populated, but has not been verified in a real browser during this release.

## Version 6.3 additions

- **Vector Dash:** press `Shift` or tap `DASH` to dash in the current movement direction. If there is no directional input, the ship uses its current momentum; when stationary it dashes forward. Dash speed is normalized to 940 logical pixels per second, movement lasts 0.19 seconds, brief phase protection lasts 0.29 seconds, and the ability has a 7.2-second cooldown. The ability does not consume a pilot upgrade slot or alter saved pilot data.
- **Ravager interceptor:** introduced in later sectors. It marks a projected target point, performs a short wind-up, fires a five-projectile aimed fan and then pauses in a recovery phase. It does not share the Lancer's charge attack.
- **Eclipse Harbinger:** a third capital-ship class in the rotating boss sequence. It has two phases. Its radial pattern deliberately leaves a safe angular corridor; the warning ring and its two corridor boundaries visualize the same opening. Its alternate pattern is an aimed fan, with a slower centre seeker in phase two.
- **Solar Flare:** the weather event marks a vertical lane before a moving energy beam crosses the field. The marker's start point and velocity are carried into the live beam, and the beam can damage the player once per sweep. Shield Burst, Phase Veil and Vector Dash protect against it.
- **Additional presentation polish:** Vector Dash particles, Ravager wind-up cues, Eclipse Harbinger's layered rotating silhouette, the Solar Flare beam gradient and the HUD cooldown indicator.

## Existing systems retained

- Endless survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver, Aegis Sentinel, Lancer and Ravager enemies, plus Carrier drones.
- Aegis Sentinel shield cycling; Carrier drone deployment; Phantom cloak; Destroyer heavy volley; Rift Weaver fan attack; Lancer target-marked dash; Ravager telegraphed fan.
- Capital Ship, Rift Sovereign and Eclipse Harbinger boss encounters, each with two phases and attack warnings.
- Pulse Blaster, Plasma Cannon with splash damage, and Homing Missiles.
- Triple Shot, auxiliary homing turret, Phase Veil, Hull Repair Cell and Reactor Surge pickups.
- Shield Burst (`X`) and Nova Shockwave (`C`).
- Five permanent upgrade tracks: Pulse Core, Triple Array, Turret AI, Hull & Shield, and Utility Systems.
- Three local pilot profiles and ODP2 Save Code export/import.
- Four prior weather events: Nebula Surge, Meteor Front, Ionized Cloud and Gravitational Shear.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | HOLD TO FIRE |
| Pulse / Plasma | 1 / 2 | PULSE / PLASMA |
| Homing Missiles | 3 | MISSILE button |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Vector Dash | Shift | DASH |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |
| SFX / screen shake | Top-right toggles | Top-right toggles |

## Performance and stability

- No third-party game libraries, remote fonts, external images or game-time network requests.
- Nebula/starfield backdrop is pre-rendered; the Canvas world stays bounded by the existing object-pool limits.
- Caps: 32 enemies, 90 player shots, 100 hostile shots, 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 shared hazard telegraphs.
- Frame delta remains clamped to 33 ms. FPS display uses real elapsed time; HUD writes remain throttled.
- High-DPI rendering is capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.
- Screen shake is applied only inside the Canvas; it does not shift the HTML HUD or touch controls.
- Portrait/landscape world conversion scales active objects, dash vectors, weather beam position and velocity.

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`. V6.3 retains the V6.2/V6.1/V6.0 data version, five permanent upgrade tracks, ODP2 Save Code format and compatible ODP1 import support. Vector Dash and the new combat entities are runtime systems; they do not change the persistent pilot schema.

If browser storage is unavailable or full, purchase/import and setting changes do not report success and revert their in-memory state. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Versioning and package layout

- `index.html` — lightweight entry point to the current standalone build.
- `orbital-defense-v6-3.html` — complete, self-contained V6.3 game.
- `sw.js` — versioned cache for the launcher and full game.
- Previous V6.2, V6.1, V6.0, V5.0, V4.2 and V4.0 files remain in the repository.

## Validation scope

The release was checked with JavaScript syntax validation and a fake-DOM / Canvas simulation harness covering Vector Dash, enemy attack transitions, the three-boss rotation, Eclipse's safe angular corridor, Solar Flare's warning-to-beam trajectory and protection rules, portrait/landscape conversion, pilot save compatibility, rendering paths and bounded object pools. These are automated code-level checks, not a real-device playtest or hardware FPS benchmark.