# V6.8 Frame Budget — Design

## Goal
Reduce avoidable rendering and CPU work without reducing active-game visual quality, simulation fidelity, entity limits, or save compatibility.

## Accepted changes
1. Idle screens (menu, Hangar, pause, results) redraw at a maximum cadence of 30 FPS. The first frame after every screen transition is immediate.
2. Running gameplay continues to render on every native `requestAnimationFrame`; no active-play frame cap is introduced.
3. Particle damping retains the exact `Math.pow(0.08, dt)` curve but computes it once per simulation update and reuses it for all particles and both velocity axes.

## Explicit non-goals
- No lower canvas DPR, resolution, particle count, effect quality, object-pool cap, enemy count, or simulation rate.
- No new external assets, dependencies, network calls, or persistent data fields.
- No gameplay balance changes.

## Acceptance
- Existing V6.4–V6.7 compatibility and gameplay tests remain green.
- Idle redraws are skipped inside the 33.33 ms interval and resume immediately on transition.
- Active gameplay renders every RAF callback.
- Particle damping performs one exponentiation per update with particles and preserves numeric velocities within floating-point tolerance.
- Save schema remains version 2; launcher and service-worker cache target V6.8; V6.7 remains archived.
