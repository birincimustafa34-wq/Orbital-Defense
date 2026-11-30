# ORBITAL DEFENSE — Version 6.0: Deep Space Overhaul

A self-contained HTML5 Canvas space shooter focused on responsive combat, readable attack patterns, persistent pilot progression, and low-overhead rendering.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The launcher verifies and decompresses the V6.0 game package. On the first successful online visit, the service worker caches the launcher and game package so the same browser can start the game offline on later visits.

## V6.0 highlights

- Rebuilt responsive combat presentation with separate landscape and compact portrait coordinate spaces; high-DPI rendering is capped at 1.5×.
- Revised ship rendering, engine glow, shield/phase effects, enemy silhouettes, impact bursts, projectile trails, and boss presentation.
- Five enemy archetypes: Scout, Carrier, Phantom, Destroyer, and Rift Weaver. Carriers deploy drones; the other units retain distinct movement and attack profiles.
- Capital ship encounter with two attack phases, radial spreads, and aimed/lane volleys.
- Dynamic ambience: Nebula Surges, Ionized Clouds, and telegraphed Meteor Fronts.
- Three weapon systems: Pulse Blaster, Plasma Cannon with splash damage, and Homing Missiles.
- Temporary pickups: Triple Shot, auxiliary homing turret, and rare Phase Veil.
- Active abilities: Shield Burst (X) and Nova Shockwave (C).
- Five permanent upgrade tracks: Pulse Core, Triple Array, Turret AI, Hull & Shield, and Utility Systems.
- Three independent local pilot profiles with separate coins, upgrades, best score, runs, lifetime kills, and total score.
- Autosave via local storage; Save Code export/import uses ODP2 and accepts ODP1 input for older pilot-code imports.
- Existing V5-style local data is normalized from common pilot/profile, currency, score, and upgrade field names. Before migrating a non-V6 save, the original raw save is copied to orbital-defense-v5-legacy-backup when possible.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | FIRE |
| Pulse / Plasma | 1 / 2 | Cycle weapon |
| Homing Missiles | 3 | MISSILE |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P / Esc | Pause overlay |
| Restart after run | R | Retry button |

## Performance and safety bounds

- No runtime libraries, remote fonts, external images, or network requests from the game itself.
- Static nebula/starfield is pre-rendered to an offscreen canvas; combat particles are pooled and bounded.
- Object caps: 32 enemies, 90 player shots, 100 hostile shots, 180 particles, 12 missiles, 3 pickups, and 6 meteors.
- Frame delta is clamped to 33 ms; HUD writes are throttled to every eight simulation frames.
- Game pauses when the tab is hidden or the window loses focus.

## Save and privacy model

Pilot records belong to the current browser profile on the current device. The three Hangar slots separate pilots on that browser; they are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer a pilot set manually. The game does not send pilot data to a server.

Offline play is available in the same browser after the first successful online visit has populated the service-worker cache. Clearing site data removes local saves and cached files; export a Save Code first when preserving progress matters.

## Versioning

V5.0's segmented source archive remains in the repository as a legacy backup. V6.0 is shipped as seven ordered plain-text base64 parts (orbital-defense-v6-0-0.txt through orbital-defense-v6-0-6.txt). The launcher concatenates and validates the gzip package before it starts the game.
