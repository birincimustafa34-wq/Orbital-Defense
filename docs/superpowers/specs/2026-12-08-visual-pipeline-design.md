# V6.9 Visual Pipeline — Design

## Goal
Reduce repeated Canvas state setup and avoid redundant target/support-field work while preserving the exact active gameplay raster, attack order, visual quality, simulation cadence, object-pool limits and save compatibility.

## Accepted changes
1. Player projectile drawing shares one Canvas save/restore scope. Each projectile still assigns its own color, shadow color, blur and ellipse geometry.
2. Hostile projectile drawing shares one outer scope. Mines retain nested local scopes for their translate/rotate/alpha and multi-part drawing; ordinary hostile shots use the shared scope.
3. Active Bulwark candidates are gathered once per simulation frame. Each damage check revalidates current death, HP, field activity and radius coverage.
4. Bastion node target validation searches the current node array directly, avoiding a temporary filtered array per query.
5. The fixed starfield fill style is assigned once outside the 170-star loop.

## Explicit non-goals
- No reduction to canvas dimensions, DPR, particle count, glow, blur, effect complexity, object caps or animation rate.
- No gameplay balancing, spawn rate, damage, enemy movement, boss phase or save-format changes.
- No new dependencies, external assets, remote requests or generated content.

## Acceptance
- V6.4–V6.8 behavior/compatibility tests stay green.
- Projectile state scopes remain balanced; all 90 player shots, 100 hostile shots and 180 particles are still drawn at their caps.
- Support fields are scanned once per simulation frame and live deactivation/destruction still takes effect immediately.
- Seeded full-pool screenshot matches V6.8 exactly.
- Desktop, mobile portrait and landscape flows pass without console/page errors or horizontal overflow.
- V6.8 remains archived and save schema remains version 2 / ODP2.
