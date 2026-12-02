# ORBITAL DEFENSE — Version 6.6: Prism Wake

A self-contained HTML5 Canvas space-combat arcade with readable attack telegraphs, ten hostile archetypes, four multi-phase capital ships, local pilot progression and bounded rendering/simulation costs.

## Play

[Play ORBITAL DEFENSE — V6.6](https://birincimustafa34-wq.github.io/Orbital-Defense/)

The Pages entry opens the standalone V6.6 game. The game has no third-party runtime libraries, remote fonts, external images or game-time network requests. The service worker caches the launcher and full V6.6 game after a successful online visit for later use in the same browser. Offline cache behavior is designed into the release but has not been verified on physical hardware with the network disabled.

## Version 6.6 — Prism Wake

- **Prism Shardfall:** a seventh weather event. Three cyan crystal trajectories converge toward the player's predicted horizontal position. Each fan is telegraphed for 1.05 seconds; the resulting shards preserve their warning velocity, deal 11 damage and disappear after one collision or four seconds.
- **Fair pool reservations:** a shard fan appears only when all three meteor slots and all three shared telegraph slots can be reserved. Partial or misleading fans are not spawned. Boss fights suppress this event's hazard scheduling.
- **Crystal visuals:** trajectory-aligned dashed warning paths, luminous diamond shards with short tails and a restrained prism-tinted field. Existing Canvas rendering and the six-meteor/eight-telegraph limits are retained.
- **Stable simulation timing:** elapsed frame time is divided into updates no larger than 1/60 second. A frame may process at most 0.1 seconds and six updates, with a fractional final step for high-refresh cadence. Rendering still occurs once per animation frame.
- **Pause and sortie clock reset:** new sorties and pause resumes reset the simulation clock so menu or pause time is not fed into gameplay.
- **Reduced-motion interface support:** `prefers-reduced-motion` removes non-essential button, HUD-bar and toast transitions without muting combat animation, warning telegraphs or hit feedback.

## Existing systems retained

- Endless survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver, Aegis Sentinel, Lancer, Ravager, Sapper and Bulwark enemies, plus Carrier drones.
- Seven weather events: Nebula Surge, Meteor Front, Ionized Cloud, Gravitational Shear, Solar Flare, Pulsar Sweep and Prism Shardfall.
- Four multi-phase capital-ship classes: Capital Ship, Rift Sovereign, Eclipse Harbinger and Bastion Warden.
- Pulse Blaster, Plasma Cannon with splash damage and Homing Missiles.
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
| Aegis Pulse | V (requires 100 Flux) | AEGIS (requires 100 Flux) |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |

## Performance and stability

- The nebula/starfield backdrop is pre-rendered; existing object pools remain bounded.
- Caps: 32 enemies, 90 player shots, 100 hostile shots (including Sapper mines), 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 shared weather telegraphs.
- Prism Shardfall reuses the meteor and telegraph arrays; no new global entity pool is allocated.
- Simulation step cap: 1/60 second per update; maximum 0.1 seconds and six updates per rendered frame. Excess beyond that safety budget is discarded rather than accumulated into a spiral of death.
- High-DPI rendering remains capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.
- Canvas shake does not affect UI layout or touch input coordinates.

## Pilot records and privacy

Pilot records belong to the current browser profile on the current device. The three Hangar slots are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`. V6.6 preserves save version `2`, ODP2 export and compatible ODP1 import. Prism Shardfall and its timing state are sortie-only and do not alter the persistent pilot schema. V6.5 Bulwark, Aegis Flux and Bastion systems remain compatible with the same pilot data.

## Release history

- `index.html` — lightweight entry point for the current build.
- `orbital-defense-v6-6.html` — complete, self-contained V6.6 game.
- `orbital-defense-v6-4.html` — preserved standalone V6.4 Aegis Protocol archive.
- `sw.js` — versioned offline cache for the launcher and game.

V6.4 remains available as an unmodified archive. V6.5 gameplay systems have been carried forward into V6.6; the complete V6.5 intermediate source and the V6.6 test/spec package are included in the downloadable source ZIP shared with this release.
