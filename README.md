# ORBITAL DEFENSE — Version 6.1: Combat Refinement

A self-contained HTML5 Canvas space shooter focused on readable combat, responsive layouts, permanent pilot progression and a bounded low-overhead renderer.

## Play

GitHub Pages: https://birincimustafa34-wq.github.io/Orbital-Defense/

The Pages entry opens a standalone V6.1 HTML file directly. After the first successful online visit, the service worker caches the launcher and complete game file so the same browser can play offline on later visits.

## Version 6.1 improvements

- **Aegis Sentinel elite:** a late-sector enemy with a pulsing defensive shield, a more vulnerable open-core window, and a three-part volley whose centre bolt lightly tracks the player.
- **Hull Repair Cell:** an uncommon green pickup that restores hull when the pilot is substantially damaged; higher-value enemy kills can drop it.
- **Readable boss attacks:** the capital ship locks onto the player's position, displays a warning cue, and only then launches its aimed or radial volley.
- **Honest meteor warnings:** each warning line now predicts the actual meteor's starting point and horizontal drift; the meteor emerges from that marked trajectory.
- **Responsive orientation changes:** the logical game world switches between portrait and landscape coordinate spaces when the device rotates or the viewport crosses the layout breakpoint. Active entities are remapped instead of stretched.
- **Safer pilot storage:** failed save writes now roll back purchases, pilot-slot changes and imports instead of reporting a false success. The game also protects text-entry fields from gameplay keyboard shortcuts.
- **Clearer upgrades:** Pulse Core and Triple Array damage descriptions match their actual effects; Utility Systems explicitly describes its pickup-range, Nova and sortie-coin bonuses.
- Accessible focus indicators, zoom-friendly viewport settings, safe-area padding and a visible Nova cooldown.

## Existing combat systems

- Endless space survival with Scout, Carrier, Phantom, Destroyer, Rift Weaver and Aegis Sentinel enemies.
- Carrier drone deployment; Phantom cloak; Destroyer heavy volleys; Rift Weaver fan attacks.
- Capital ship encounter with two phases and telegraphed attacks.
- Pulse Blaster, Plasma Cannon with splash damage, and Homing Missiles.
- Temporary Triple Shot, auxiliary homing turret, Phase Veil and Hull Repair pickups.
- Shield Burst (`X`) and Nova Shockwave (`C`).
- Five permanent upgrades: Pulse Core, Triple Array, Turret AI, Hull & Shield, and Utility Systems.

## Controls

| Action | Keyboard / mouse | Touch |
|---|---|---|
| Move | WASD / arrow keys | Virtual joystick |
| Fire | Hold Space or mouse button | FIRE |
| Pulse / Plasma | 1 / 2 | PULSE / PLASMA |
| Homing Missiles | 3 | MISSILE button |
| Shield Burst | X | SHIELD |
| Nova Shockwave | C | NOVA |
| Pause / resume | P or Escape | Pause overlay |
| Restart after run | R | Retry button |
| Collect pickups | Move the ship into a capsule | Move the ship into a capsule |

## Performance bounds

- No third-party game libraries, remote fonts, external images or game-time network requests.
- Nebula/starfield backdrop is pre-rendered; object pools remain bounded.
- Caps: 32 enemies, 90 player shots, 100 hostile shots, 180 particles, 12 missiles, 3 pickups, 6 meteors and 8 telegraphs.
- Frame delta is clamped to 33 ms; HUD writes are throttled to every eight simulation frames.
- High-DPI rendering is capped at 1.5×. The game pauses when the tab is hidden or the window loses focus.

## Pilot records, privacy and migration

Pilot records belong to the current browser profile on the current device. The three Hangar slots separate pilots in that browser; they are not online accounts and do not automatically synchronize between devices. Use Save Code to transfer pilot profiles manually. The game does not send pilot records to a server.

The local save key remains `orbital-defense-pilot-profiles-v1`; V6.1 keeps the V6.0 data format and accepts `ODP2.` save codes plus `ODP1.` codes with compatible pilot arrays. V5-style data is normalized from common pilot/profile, currency, score and upgrade field names. Before replacing an unrecognized older save, the original raw value is backed up to `orbital-defense-v5-legacy-backup` where browser storage allows it.

If browser storage is unavailable or full, purchase/import actions do not report success and revert the in-memory change. After a completed run, export a Save Code to preserve rewards when autosave cannot write. Clearing browser data removes local saves and cached game files; export a Save Code before clearing site data.

## Versioning and package layout

- `index.html` — lightweight entry point that opens the standalone game page.
- `orbital-defense-v6-1.html` — complete, self-contained V6.1 game build.
- `sw.js` — versioned offline cache for the entry point and the complete V6.1 game.
- V6.0, V5.0, V4.2 and V4.0 archives remain available in the repository.