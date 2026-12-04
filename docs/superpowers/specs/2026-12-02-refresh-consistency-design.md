# V6.7 Timeflow — Refresh Consistency Design

## Problem

The simulation is advanced in substeps capped at 1/60 second. A display refreshing at 120 or 144 Hz can therefore execute more fractional updates per rendered second than a 60 Hz display. V6.6 increments `frame` on every simulation substep, but several render-only visual phases and the HUD throttle were keyed to that counter. The displayed animation pace and DOM refresh cadence could consequently vary with the monitor refresh rate.

A second issue affected touch controls: mobile media queries set `.mobile-controls` to `display:flex`, overriding the browser's normal hidden-attribute presentation when the menu or pause state set `hidden=true`.

## Design

1. Preserve the simulation timestep and all gameplay logic.
2. Use `run.time` for render-only ship flicker, shield pulse/radius, thruster flame and Sentinel shield animation.
3. Retain a visual-time fallback for render contexts without an active run.
4. Use a simulation-time watermark for HUD throttling: update no more frequently than every 0.1 simulation seconds; forced initial sync remains immediate.
5. Add `.mobile-controls[hidden]{display:none!important}` so hidden state is authoritative across mobile media queries.
6. Keep `frame` only for the Sapper mine's same-update spawn guard.

## Compatibility and non-goals

The save key/schema, game balance, physics, collision logic, weather cadence, boss attacks, object-pool caps, Canvas device-pixel ratio and effects are unchanged. No dependencies are added. V6.4–V6.6 archives remain intact.

## Acceptance criteria

- Equal simulation seconds at 30, 60, 120 and 144 Hz produce equal `run.time`.
- HUD does not refresh more often than 0.1 simulation seconds, regardless of substep frame count.
- Ship, Sentinel shield and damage-flicker visual phases do not change when frame count changes while `run.time` is fixed.
- Touch controls are hidden in menu/pause and visible while a supported touch session is running, in both portrait and landscape layouts.
- Full regression suite passes; desktop and mobile browser QA has no uncaught JavaScript errors.
