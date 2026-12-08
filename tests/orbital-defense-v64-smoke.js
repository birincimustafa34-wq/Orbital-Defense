'use strict';

const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

const htmlPath = process.argv[2] || 'orbital-defense-v6-5.html';
const html = fs.readFileSync(htmlPath, 'utf8');
const rootDir = path.dirname(path.resolve(htmlPath));
const readRoot = name => fs.readFileSync(path.join(rootDir, name), 'utf8');
const indexHtml = readRoot('index.html');
const serviceWorker = readRoot('sw.js');
const scriptMatches = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
assert.ok(scriptMatches.length, 'The game must contain its standalone runtime script');
const appScript = scriptMatches.at(-1)[1];

function makeContext() {
  const noop = () => {};
  const gradient = { addColorStop: noop };
  const drawCalls = [];
  const canvasStateOps = { save: 0, restore: 0 };
  const drawingContext = new Proxy({}, {
    get(target, key) {
      if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => gradient;
      if (key === 'save') return () => { canvasStateOps.save++; };
      if (key === 'restore') return () => { canvasStateOps.restore++; };
      if (key === 'measureText') return text => ({ width: String(text).length * 6 });
      if (key === 'fillRect') return (...args) => drawCalls.push({ type: 'fillRect', args });
      if (['stroke', 'fill', 'moveTo', 'lineTo', 'closePath', 'arc', 'ellipse'].includes(key)) return (...args) => drawCalls.push({ type: key, args });
      if (key === 'canvas') return target.canvas;
      if (!(key in target)) target[key] = noop;
      return target[key];
    },
    set(target, key, value) { target[key] = value; return true; }
  });

  class FakeElement {
    constructor(id = '') {
      this.id = id;
      this.hidden = false;
      this.disabled = false;
      this.value = '';
      this.textContent = '';
      this.innerHTML = '';
      this.style = {};
      this.dataset = {};
      this.attributes = {};
      this.classList = { add: noop, remove: noop, toggle: noop, contains: () => false };
      this.listeners = new Map();
      this.width = 960;
      this.height = 600;
    }
    addEventListener(name, fn) { this.listeners.set(name, fn); }
    removeEventListener() {}
    setAttribute(name, value) { this.attributes[name] = String(value); }
    getAttribute(name) { return this.attributes[name] ?? null; }
    getBoundingClientRect() { return { left: 0, top: 0, width: 960, height: 600, right: 960, bottom: 600 }; }
    getContext() { drawingContext.canvas = this; return drawingContext; }
    setPointerCapture() {}
    select() {}
    focus() {}
    closest() { return null; }
    appendChild() {}
  }

  const elements = new Map();
  const document = {
    hidden: false,
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, new FakeElement(id));
      return elements.get(id);
    },
    createElement(tag) { return new FakeElement(tag); },
    addEventListener: noop,
    removeEventListener: noop
  };
  let compact = false;
  const matchMedia = () => ({ matches: compact, addEventListener: noop, addListener: noop });
  const windowListeners = new Map();
  let clockNow = 1000;
  const window = {
    devicePixelRatio: 1,
    addEventListener(name, fn) { windowListeners.set(name, fn); },
    removeEventListener() {},
    matchMedia,
    __setCompact(value) { compact = value; },
    __setNow(value) { clockNow = value; }
  };
  const store = new Map();
  const localStorage = {
    getItem(key) { return store.has(key) ? store.get(key) : null; },
    setItem(key, value) { store.set(key, String(value)); },
    removeItem(key) { store.delete(key); },
    clear() { store.clear(); }
  };
  let mathPowCalls = 0;
  const deterministicMath = Object.create(Math);
  deterministicMath.random = () => 0.5;
  deterministicMath.pow = (...args) => { mathPowCalls++; return Math.pow(...args); };
  const context = {
    window, document, localStorage, navigator: {}, Math: deterministicMath,
    requestAnimationFrame: noop,
    matchMedia,
    performance: { now: () => clockNow },
    TextEncoder, TextDecoder, Uint8Array, Set, Map, Date,
    btoa: value => Buffer.from(value, 'binary').toString('base64'),
    atob: value => Buffer.from(value, 'base64').toString('binary'),
    console,
  };

  const injection = `\n  globalThis.__OD_TEST__ = {
    version: VERSION,
    get supportFieldCacheFrame(){ return supportFieldCacheFrame; },
    get lastRenderTime(){ return lastRenderTime; }, get fpsFrames(){ return fpsFrames; },
    loop, showScreen, render,
    get screen(){ return screen; }, set screen(v){ screen=v; },
    get player(){ return player; }, set player(v){ player=v; },
    get run(){ return run; }, set run(v){ run=v; },
    get weather(){ return weather; }, set weather(v){ weather=v; },
    get boss(){ return boss; }, set boss(v){ boss=v; },
    get enemies(){ return enemies; }, set enemies(v){ enemies=v; },
    get enemyShots(){ return enemyShots; }, set enemyShots(v){ enemyShots=v; },
    get playerShots(){ return playerShots; }, set playerShots(v){ playerShots=v; },
    get telegraphs(){ return telegraphs; }, set telegraphs(v){ telegraphs=v; },
    get pickups(){ return pickups; }, set pickups(v){ pickups=v; },
    get missiles(){ return missiles; }, set missiles(v){ missiles=v; },
    get meteors(){ return meteors; }, set meteors(v){ meteors=v; },
    get particles(){ return particles; }, set particles(v){ particles=v; },
    get W(){ return W; }, get H(){ return H; }, get MAX(){ return MAX; }, get lastTime(){ return lastTime; }, get frame(){ return frame; }, set frame(v){ frame=v; }, get lastHudSyncTime(){ return lastHudSyncTime; },
    get input(){ return input; },
    get keys(){ return keys; },
    newPlayer, startRun, update, updateWeather, advanceSimulation: typeof advanceSimulation === 'function' ? advanceSimulation : undefined, togglePause, resizeCanvas, spawnEnemy,
    spawnMine: typeof spawnMine === 'function' ? spawnMine : undefined,
    spawnBoss: typeof spawnBoss === 'function' ? spawnBoss : undefined,
    spawnPickup: typeof spawnPickup === 'function' ? spawnPickup : undefined,
    collectPickup: typeof collectPickup === 'function' ? collectPickup : undefined,
    fireEnemy: typeof fireEnemy === 'function' ? fireEnemy : undefined,
    fireTurret: typeof fireTurret === 'function' ? fireTurret : undefined,
    updateBoss: typeof updateBoss === 'function' ? updateBoss : undefined,
    launchBossAttack: typeof launchBossAttack === 'function' ? launchBossAttack : undefined,
    renderBoss: typeof renderBoss === 'function' ? renderBoss : undefined,
    renderSupportFields: typeof renderSupportFields === 'function' ? renderSupportFields : undefined,
    registerNearMiss: typeof registerNearMiss === 'function' ? registerNearMiss : undefined,
    gainFlux: typeof gainFlux === 'function' ? gainFlux : undefined,
    useAegisPulse: typeof useAegisPulse === 'function' ? useAegisPulse : undefined,
    damagePlayer, damageEnemy, damageBoss,
    damageBossNode: typeof damageBossNode === 'function' ? damageBossNode : undefined,
    syncHud, renderEffects, renderShip, renderEnemy, encodeCode, decodeCode,
    setRandom(value){ Math.random = () => value; },
    get saveData(){ return saveData; }, set saveData(v){ saveData=v; },
    get activePilot(){ return activePilot; }, set activePilot(v){ activePilot=v; },
    get screen(){ return screen; }, set screen(v){ screen=v; }
  };`;
  const instrumented = appScript.replace(/\nboot\(\);\s*\n\}\)\(\);?/, `${injection}\n  boot();\n})();`);
  assert.notEqual(instrumented, appScript, 'Test seam must be inserted before boot');
  vm.runInNewContext(instrumented, context, { filename: 'orbital-defense-runtime.js' });
  return { api: context.__OD_TEST__, elements, localStorage, window, windowListeners, drawCalls, canvasStateOps, mathStats: { get powCalls(){ return mathPowCalls; }, reset(){ mathPowCalls=0; } } };
}

let passed = 0;
let failed = 0;
const failures = [];
function test(name, fn) {
  try { fn(); passed++; process.stdout.write(`PASS ${name}\n`); }
  catch (error) { failed++; failures.push({ name, message: error.message }); process.stdout.write(`FAIL ${name}: ${error.message}\n`); }
}
function near(actual, expected, tolerance = 1e-6) { assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} is not within ${tolerance} of ${expected}`); }

test('Prism Shardfall is available as the seventh weighted weather event', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'clear', timer: 0, active: 0, label: 'CLEAR SPACE', meteorClock: 1, ionClock: 1, flareClock: 1, pulseClock: 1, shardClock: 1, gravityX: api.W * .5 };
  api.setRandom(.95);
  api.updateWeather(.001);
  assert.equal(api.weather.kind, 'shard');
  assert.equal(api.weather.label, 'PRISM SHARDFALL');
  assert.ok(api.weather.active > 0);
});
test('Prism Shardfall schedules a complete three-track converging warning wave', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.player.x = 440;
  api.player.vx = 35;
  api.weather = { kind: 'shard', timer: 20, active: 8, label: 'PRISM SHARDFALL', shardClock: 0, gravityX: api.W * .5 };
  api.updateWeather(.016);
  const warnings = api.telegraphs.filter(t => t.type === 'shard');
  assert.equal(warnings.length, 3);
  assert.equal(warnings.map(t => Math.sign(t.vx)).join(','), '1,0,-1');
  assert.ok(warnings.every(t => t.life === 1.05 && t.max === 1.05));
  assert.ok(warnings.every(t => t.vy >= 330 && t.vy <= 360));
  const predicted = api.player.x + api.player.vx * 1.1;
  assert.ok(warnings[0].x < predicted && warnings[1].x === predicted && warnings[2].x > predicted);
});
test('Prism Shardfall warning converts to a shard with the same trajectory and 11 damage', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'clear', timer: 50, active: 0, label: 'CLEAR SPACE', gravityX: api.W * .5 };
  api.telegraphs = [{ type: 'shard', x: api.player.x, y: -34, vx: 100, vy: 344, r: 8, damage: 11, life: .001, max: 1.05 }];
  api.update(.01);
  assert.equal(api.telegraphs.length, 0);
  assert.equal(api.meteors.length, 1);
  const shard = api.meteors[0];
  assert.equal(shard.kind, 'shard');
  assert.equal(shard.vx, 100);
  assert.equal(shard.vy, 344);
  assert.equal(shard.damage, 11);
  shard.x = api.player.x; shard.y = api.player.y; shard.vx = 0; shard.vy = 0;
  const hp = api.player.hp;
  api.update(.001);
  assert.equal(api.player.hp, hp - 11);
  assert.equal(api.meteors.includes(shard), false);
});
test('Prism shards use the shared player protection windows and still clear on impact', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'clear', timer: 50, active: 0, label: 'CLEAR SPACE', gravityX: api.W * .5 };
  api.meteors = [{ kind: 'shard', x: api.player.x, y: api.player.y, vx: 0, vy: 0, r: 8, damage: 11, life: 2 }];
  api.player.invuln = .4;
  const hp = api.player.hp;
  api.update(.001);
  assert.equal(api.player.hp, hp);
  assert.equal(api.meteors.length, 1, 'a protected player must not consume the shard on contact');
});
test('Prism Shardfall reserves all three meteor and telegraph slots before warning', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'shard', timer: 20, active: 8, label: 'PRISM SHARDFALL', shardClock: 0, gravityX: api.W * .5 };
  api.meteors = Array.from({ length: api.MAX.meteors - 2 }, () => ({ kind: 'meteor' }));
  api.updateWeather(.016);
  assert.equal(api.telegraphs.filter(t => t.type === 'shard').length, 0, 'two free meteor slots are insufficient for a three-shard wave');
  api.meteors = [];
  api.telegraphs = Array.from({ length: api.MAX.telegraphs - 2 }, () => ({ type: 'flare' }));
  api.weather.shardClock = 0;
  api.updateWeather(.016);
  assert.equal(api.telegraphs.length, api.MAX.telegraphs - 2, 'two free telegraph slots must not admit a partial wave');
});
test('Prism shard warning positions and velocities scale with world orientation', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.telegraphs = [{ type: 'shard', x: 480, y: 100, vx: 100, vy: 344, life: 1, max: 1 }];
  window.__setCompact(true);
  api.resizeCanvas();
  assert.equal(api.H, 800);
  near(api.telegraphs[0].x, 300);
  near(api.telegraphs[0].vx, 62.5);
  near(api.telegraphs[0].y, 133.3333333333, 1e-6);
  near(api.telegraphs[0].vy, 458.6666666667, 1e-6);
});
test('bounded substeps preserve one second of simulation at 30, 60, 120 and 144 FPS', () => {
  const makeAtRate = rate => {
    const api = makeContext().api;
    api.startRun();
    api.screen = 'running';
    for (let i = 0; i < rate; i++) api.advanceSimulation(1 / rate);
    return api;
  };
  const rates = [30, 60, 120, 144].map(makeAtRate);
  for (const api of rates) near(api.run.time, 1, 1e-6);
  assert.equal(rates[0].frame, 60);
  assert.equal(rates[1].frame, 60);
  assert.equal(rates[2].frame, 120, '120 Hz displays must retain their finer simulation cadence');
  assert.equal(rates[3].frame, 144, '144 Hz displays must retain their finer simulation cadence');
  for (let i = 1; i < rates.length; i++) near(rates[i].run.time, rates[0].run.time, 1e-6);
});
test('HUD refresh cadence follows simulation seconds, not update-frame count', () => {
  const { api, elements } = makeContext();
  api.startRun();
  api.run.score = 37;
  api.run.time = .055;
  api.frame = 1000;
  api.syncHud();
  assert.equal(elements.get('scoreValue').textContent, '0', 'HUD must not refresh before 100 ms of simulation time');
  api.run.score = 84;
  api.run.time = .101;
  api.frame = 1001;
  api.syncHud();
  assert.equal(elements.get('scoreValue').textContent, '84', 'HUD must refresh after the simulation-time interval');
});
test('ship shield and thruster geometry is independent of substep frame count', () => {
  const { api, drawCalls } = makeContext();
  api.startRun();
  api.player.shield = 1;
  api.run.time = .314;
  api.frame = 2;
  drawCalls.length = 0;
  api.renderShip();
  const first = drawCalls.map(call => ({ type: call.type, args: call.args.slice() }));
  drawCalls.length = 0;
  api.frame = 17;
  api.renderShip();
  const second = drawCalls.map(call => ({ type: call.type, args: call.args.slice() }));
  assert.deepEqual(second, first, 'visual geometry must be a function of run.time, not update count');
});
test('invulnerability flicker is stable when render frame count changes at fixed simulation time', () => {
  const { api, drawCalls } = makeContext();
  api.startRun();
  api.player.invuln = 1;
  api.run.time = .01;
  api.frame = 0;
  drawCalls.length = 0;
  api.renderShip();
  const firstCount = drawCalls.length;
  drawCalls.length = 0;
  api.frame = 4;
  api.renderShip();
  const secondCount = drawCalls.length;
  assert.equal(firstCount, 0, 'selected simulation phase should be in the flicker-off interval');
  assert.equal(secondCount, firstCount, 'flicker phase must not depend on substep count');
});
test('Sentinel shield arc phase is independent of update-frame count', () => {
  const { api, drawCalls } = makeContext();
  api.startRun();
  const sentinel = { type:'sentinel', x:200, y:200, r:20, color:'#77cfff', shieldActive:true, opacity:1 };
  api.run.time = .42;
  api.frame = 1;
  drawCalls.length = 0;
  api.renderEnemy(sentinel);
  const first = drawCalls.filter(call => call.type === 'arc').map(call => call.args.slice());
  drawCalls.length = 0;
  api.frame = 19;
  api.renderEnemy(sentinel);
  const second = drawCalls.filter(call => call.type === 'arc').map(call => call.args.slice());
  assert.deepEqual(second, first, 'Sentinel arc position must follow simulation time');
});

test('bounded substeps cap a long frame at six updates and 0.1 seconds', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  assert.equal(api.advanceSimulation(2), 6);
  near(api.run.time, .1, 1e-6);
});
test('bounded substeps do not simulate pause or menu time', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'pause';
  assert.equal(api.advanceSimulation(1), 0);
  near(api.run.time, 0);
  api.screen = 'menu';
  assert.equal(api.advanceSimulation(1), 0);
  near(api.run.time, 0);
});

test('Prism Shardfall does not schedule hazards while a boss is active', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'shard', timer: 20, active: 8, label: 'PRISM SHARDFALL', shardClock: 0, gravityX: api.W * .5 };
  api.boss = { type: 'bastion' };
  api.updateWeather(.016);
  assert.equal(api.telegraphs.length, 0);
  api.boss = null;
  api.updateWeather(.016);
  assert.equal(api.telegraphs.filter(t => t.type === 'shard').length, 3, 'the pending wave should resume after the boss encounter');
});
test('Prism Shardfall repeats at the intended 3.1–3.65 second cadence', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'shard', timer: 20, active: 8, label: 'PRISM SHARDFALL', shardClock: 0, gravityX: api.W * .5 };
  api.updateWeather(.016);
  assert.ok(api.weather.shardClock >= 3.1 && api.weather.shardClock <= 3.65);
});
test('Prism warning and shard rendering issue crystal line and polygon draw calls', () => {
  const { api, drawCalls } = makeContext();
  api.startRun();
  api.telegraphs = [{ type: 'shard', x: 420, y: -34, vx: 100, vy: 344, r: 8, life: 1, max: 1 }];
  api.meteors = [{ kind: 'shard', x: 420, y: 260, vx: 100, vy: 344, r: 8, damage: 11, life: 2 }];
  api.renderEffects();
  assert.ok(drawCalls.some(call => call.type === 'lineTo'), 'warning and crystal geometry must draw line segments');
  assert.ok(drawCalls.some(call => call.type === 'closePath'), 'live shard must close a crystal polygon');
  assert.match(html, /PRISM SHARDFALL/);
});
test('starting a new sortie and resuming pause reset the simulation clock', () => {
  const { api, window } = makeContext();
  window.__setNow(7400);
  api.startRun();
  assert.equal(api.lastTime, 7400);
  api.togglePause();
  window.__setNow(12900);
  api.togglePause();
  assert.equal(api.screen, 'running');
  assert.equal(api.lastTime, 12900);
});

test('a sustained Prism Shardfall sortie keeps all original shared pools within caps', () => {
  const { api } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.weather = { kind: 'shard', timer: 100, active: 100, label: 'PRISM SHARDFALL', shardClock: 0, gravityX: api.W * .5 };
  for (let i = 0; i < 3000; i++) api.update(1 / 60);
  assert.ok(api.meteors.length <= api.MAX.meteors);
  assert.ok(api.telegraphs.length <= api.MAX.telegraphs);
  assert.ok(api.enemies.length <= api.MAX.enemies);
  assert.ok(api.playerShots.length <= api.MAX.playerShots);
  assert.ok(api.enemyShots.length <= api.MAX.enemyShots);
  assert.ok(api.particles.length <= api.MAX.particles);
  assert.ok(api.pickups.length <= api.MAX.pickups);
  assert.ok(api.meteors.every(m => Number.isFinite(m.x) && Number.isFinite(m.y) && Number.isFinite(m.vx) && Number.isFinite(m.vy)));
  assert.ok(api.telegraphs.filter(t => t.type === 'shard').length % 3 === 0, 'only complete three-shard warnings may remain pending');
});

const initial = makeContext();
test('standalone application boots into the command menu', () => {
  assert.equal(initial.api.screen, 'menu');
  assert.equal(initial.api.version, '6.9.0');
});
test('V6.9 launcher redirects to the current standalone runtime', () => {
  assert.match(indexHtml, /Version 6\.9/);
  assert.match(indexHtml, /href="\.\/orbital-defense-v6-9\.html"/);
  assert.match(indexHtml, /location\.replace\('\.\/orbital-defense-v6-9\.html'\)/);
});
test('V6.9 service-worker cache contains the exact launcher and runtime', () => {
  assert.match(serviceWorker, /CACHE_NAME='orbital-defense-v6-9'/);
  assert.match(serviceWorker, /'\.\/orbital-defense-v6-9\.html'/);
  assert.match(serviceWorker, /orbital-defense-v6-9\.html/);
  assert.match(serviceWorker, /key\.startsWith\('orbital-defense-'\)/);
});
test('V6.4 through V6.8 standalone archives remain present and versioned', () => {
  const v64 = readRoot('orbital-defense-v6-4.html');
  const v65 = readRoot('orbital-defense-v6-5.html');
  const v66 = readRoot('orbital-defense-v6-6.html');
  const v67 = readRoot('orbital-defense-v6-7.html');
  const v68 = readRoot('orbital-defense-v6-8.html');
  assert.match(v64, /Version 6\.4/);
  assert.match(v65, /Version 6\.5 Bastion Protocol/);
  assert.match(v65, /const VERSION = '6\.5\.0'/);
  assert.match(v66, /Version 6\.6 Prism Wake/);
  assert.match(v66, /const VERSION = '6\.6\.0'/);
  assert.match(v67, /const VERSION = '6\.7\.0'/);
  assert.match(v68, /const VERSION = '6\.8\.0'/);
});
test('reduced-motion CSS changes interface transitions but keeps gameplay warning rendering', () => {
  assert.match(html, /prefers-reduced-motion:reduce/);
  assert.match(html, /button\{transition:none\}/);
  assert.match(html, /t\.type==='shard'/);
  assert.match(html, /pointer:coarse\) and \(orientation:landscape\) and \(max-height:520px\)/, 'wide touch landscape must retain game controls');
  assert.match(html, /\.mobile-controls\[hidden\]\{display:none!important\}/, 'hidden touch controls must stay hidden under mobile display rules');
});
test('Aegis Flux API exists and initializes as a per-run resource', () => {
  assert.equal(typeof initial.api.registerNearMiss, 'function');
  assert.equal(typeof initial.api.gainFlux, 'function');
  assert.equal(typeof initial.api.useAegisPulse, 'function');
  assert.equal(initial.api.newPlayer().flux, 0);
});
test('Aegis Pulse controls are present for keyboard and touch', () => {
  assert.ok(/id="touchAegis"/.test(html), 'Touch HUD must include Aegis button');
  assert.ok(/AEGIS PULSE[\s\S]{0,120}<kbd>V<\/kbd>/.test(html), 'Keyboard help must document V for Aegis Pulse');
  assert.ok(/AEGIS FLUX/.test(html), 'HUD must display Aegis Flux');
});
test('Aegis Pulse is reachable from both the V key and the mobile button', () => {
  const { api, elements, windowListeners } = makeContext();
  api.startRun();
  api.player.flux = 100;
  const keydown = windowListeners.get('keydown');
  assert.equal(typeof keydown, 'function');
  keydown({ key: 'v', target: { tagName: 'BODY', isContentEditable: false }, preventDefault() {} });
  assert.equal(api.player.flux, 0);
  api.player.flux = 100;
  keydown({ key: 'v', target: { tagName: 'INPUT', isContentEditable: false }, preventDefault() {} });
  assert.equal(api.player.flux, 100, 'typing in an input must not trigger Aegis Pulse');
  const tap = elements.get('touchAegis').listeners.get('click');
  assert.equal(typeof tap, 'function');
  tap();
  assert.equal(api.player.flux, 0);
});
test('mine contact is harmless while arming and damages once armed', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  const mine = api.spawnMine(p.x, p.y);
  mine.vx = 0; mine.vy = 0;
  const hp = p.hp;
  api.update(0.2);
  assert.equal(p.hp, hp);
  mine.armed = 0;
  api.update(0.01);
  assert.equal(p.hp, hp - 15);
  assert.equal(api.enemyShots.includes(mine), false);
});
test('an expired Sapper mine disappears without dealing collision damage', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  const mine = api.spawnMine(p.x + 120, p.y - 120);
  mine.life = 0.005;
  mine.armed = 0;
  mine.vx = 0; mine.vy = 0;
  const hp = p.hp;
  api.update(0.01);
  assert.equal(api.enemyShots.includes(mine), false);
  assert.equal(p.hp, hp);
});
test('player shots can destroy an armed Sapper mine', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  const mine = api.spawnMine(p.x + 80, p.y - 100);
  mine.armed = 0;
  mine.vx = 0; mine.vy = 0;
  api.playerShots = [0, 1, 2].map(() => ({x:mine.x,y:mine.y,vx:0,vy:0,r:4,damage:1,color:'#fff',kind:'pulse'}));
  api.update(0.001);
  assert.equal(api.enemyShots.includes(mine), false);
  assert.equal(api.run.score, 35);
});
test('Sapper AI locks its mine warning point and deploys after the telegraph', () => {
  const { api } = makeContext();
  api.startRun();
  api.spawnEnemy('sapper');
  const sapper = api.enemies[0];
  sapper.y = 250;
  sapper.mineTimer = 0;
  api.update(0.01);
  assert.equal(sapper.mode, 'windup');
  const markedX = sapper.mineX;
  api.update(0.83);
  const mine = api.enemyShots.find(s => s.kind === 'mine');
  assert.ok(mine, 'Sapper did not deploy the marked mine');
  assert.equal(mine.x, markedX);
});
test('Sapper mine factory respects the shared hostile-shot pool cap', () => {
  const { api } = makeContext();
  api.startRun();
  assert.equal(typeof api.spawnMine, 'function');
  api.enemyShots = Array.from({ length: api.MAX.enemyShots }, () => ({ kind: 'bolt' }));
  assert.equal(api.spawnMine(100, 120), false);
  assert.equal(api.enemyShots.length, api.MAX.enemyShots);
});
test('Flux is capped at 100 and shared near-miss lock throttles charge farming', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  p.flux = 98;
  assert.equal(api.gainFlux(5), 2);
  assert.equal(p.flux, 100);
  assert.equal(api.gainFlux(5), 0);
  p.flux = 0;
  p.fluxGainLock = 0;
  const first = {x:p.x+p.r+10,y:p.y,r:3};
  const second = {x:p.x-p.r-10,y:p.y,r:3};
  assert.equal(api.registerNearMiss(first), true);
  assert.equal(api.registerNearMiss(second), false);
  assert.equal(p.flux, 5);
});
test('Aegis Flux HUD presents its live charge and disables an uncharged touch action', () => {
  const { api, elements } = makeContext();
  api.startRun();
  api.player.flux = 65;
  api.syncHud(true);
  assert.match(elements.get('powerStrip').innerHTML, /AEGIS[\s\S]*65%/);
  assert.equal(elements.get('touchAegis').disabled, true);
  api.player.flux = 100;
  api.syncHud(true);
  assert.equal(elements.get('touchAegis').disabled, false);
  assert.match(elements.get('touchAegis').textContent, /READY/);
});
test('near-miss awards Flux once per projectile and never for a direct hit', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  const graze = { x: p.x + p.r + 11, y: p.y, r: 4, grazed: false };
  assert.equal(api.registerNearMiss(graze), true);
  assert.equal(p.flux, 5);
  assert.equal(api.registerNearMiss(graze), false);
  assert.equal(p.flux, 5);
  const direct = { x: p.x, y: p.y, r: 4, grazed: false };
  assert.equal(api.registerNearMiss(direct), false);
  assert.equal(p.flux, 5);
});
test('Aegis Pulse spends full charge and applies bounded defensive effects', () => {
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  p.flux = 99;
  assert.equal(api.useAegisPulse(), false);
  assert.equal(p.flux, 99);
  p.flux = 100;
  const closeShot = { x: p.x + 80, y: p.y, r: 5, damage: 7, dead: false };
  const farShot = { x: p.x + 300, y: p.y, r: 5, damage: 7, dead: false };
  const nearbyMine = { kind: 'mine', x: p.x - 70, y: p.y, r: 12, damage: 15, dead: false };
  api.enemyShots = [closeShot, farShot, nearbyMine];
  const enemy = { type: 'scout', x: p.x + 45, y: p.y, r: 12, hp: 10, maxHp: 10, color: '#ff819d', score: 100, dead: false };
  api.enemies = [enemy];
  const boss = { type: 'capital', x: p.x + 100, y: p.y, r: 50, hp: 100, maxHp: 100 };
  api.boss = boss;
  assert.equal(api.useAegisPulse(), true);
  assert.equal(p.flux, 0);
  assert.equal(closeShot.dead, true);
  assert.equal(farShot.dead, false);
  assert.equal(nearbyMine.dead, true);
  assert.ok(enemy.hp < 10 && enemy.slow >= 1.15);
  assert.equal(boss.hp, 84);
  assert.ok(p.pulseTimer > 0);
});
test('Sapper mine arms, can be destroyed and only damages after its warning', () => {
  const { api } = makeContext();
  api.startRun();
  assert.equal(typeof api.spawnMine, 'function');
  const p = api.player;
  const mine = api.spawnMine(p.x, p.y);
  assert.equal(mine.armed, 0.9);
  assert.equal(mine.hp, 2.5);
  assert.equal(mine.kind, 'mine');
});
test('Pulsar warning resolves to a beam at the same lane', () => {
  const { api } = makeContext();
  api.startRun();
  api.weather = { kind: 'pulsar', timer: 10, active: 8, label: 'PULSAR SWEEP', pulseClock: 0.01, pulsar: null };
  api.update(0.02);
  const marker = api.telegraphs.find(t => t.type === 'pulsar');
  assert.ok(marker, 'Pulsar warning marker was not created');
  const y = marker.y;
  api.update(1.1);
  assert.ok(api.weather.pulsar, 'Pulsar beam did not activate');
  near(api.weather.pulsar.y, y);
});
test('Pulsar beam respects all existing player protection windows', () => {
  for (const field of ['invuln', 'dashInvuln', 'shield', 'overdrive']) {
    const { api } = makeContext();
    api.startRun();
    const p = api.player;
    const hp = p.hp;
    p[field] = 0.5;
    api.weather = { kind: 'pulsar', timer: 10, active: 8, label: 'PULSAR SWEEP', pulseClock: 99, pulsar: { y: p.y, vy: 0, width: 38, life: 1.5, hit: false } };
    api.updateWeather(0.01);
    assert.equal(p.hp, hp, `${field} should protect against Pulsar Sweep`);
    assert.equal(api.weather.pulsar.hit, true, 'protected crossing should consume this beam harmlessly');
  }
  const { api } = makeContext();
  api.startRun();
  const p = api.player;
  const hp = p.hp;
  api.weather = { kind: 'pulsar', timer: 10, active: 8, label: 'PULSAR SWEEP', pulseClock: 99, pulsar: { y: p.y, vy: 0, width: 38, life: 1.5, hit: false } };
  api.updateWeather(0.01);
  assert.equal(p.hp, hp - 15, 'an unprotected pass should take one hit');
  api.updateWeather(0.01);
  assert.equal(p.hp, hp - 15, 'the same beam must not hit twice');
});
test('weather warning widths and live hazards retain matching scale after rotation', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.telegraphs = [
    { type: 'pulsar', x: 0, y: 300, vy: -330, width: 38, life: 1, max: 1 },
    { type: 'flare', x: 200, y: 300, vx: 410, width: 44, life: 1, max: 1 },
    { type: 'ion', x: 240, y: 0, width: 62, life: 1, max: 1 }
  ];
  api.weather.flare = { x: 250, y: 300, vx: 410, width: 44, life: 2, max: 2, hit: false };
  api.weather.lightning = { x: 230, width: 62, life: 0.2, max: 0.2 };
  window.__setCompact(true);
  api.resizeCanvas();
  near(api.telegraphs[0].width, 23.75);
  near(api.telegraphs[1].width, 27.5);
  near(api.telegraphs[2].width, 38.75);
  near(api.weather.flare.width, 27.5);
  near(api.weather.lightning.width, 38.75);
});
test('weather beam rendering stays inside its real collision width', () => {
  const { api, drawCalls } = makeContext();
  api.startRun();
  api.weather = {
    kind: 'pulsar', timer: 10, active: 8, label: 'PULSAR SWEEP', pulseClock: 99,
    pulsar: { y: 300, vy: -330, width: 38, life: 1.5, hit: false },
    flare: { x: 200, y: 300, vx: 0, width: 44, life: 2, max: 2, hit: false },
    lightning: { x: 230, width: 62, life: .2, max: .2 }
  };
  api.renderEffects();
  const rects = drawCalls.filter(call => call.type === 'fillRect').map(call => call.args);
  assert.ok(rects.some(([x, y, w, h]) => x === 0 && y === 281 && w === 960 && h === 38), 'Pulsar visual beam must equal its 38px collision band');
  assert.ok(rects.some(([x, y, w, h]) => x === 178 && y === 0 && w === 44 && h === 600), 'Solar Flare visual beam must equal its 44px collision band');
  assert.ok(rects.some(([x, y, w, h]) => x === 199 && y === 0 && w === 62 && h === 600), 'Ion lightning visual lane must equal its 62px collision band');
});

test('Aegis Pulse radius scales with the logical ship/world scale', () => {
  const { api, window } = makeContext();
  api.startRun();
  window.__setCompact(true);
  api.resizeCanvas();
  near(api.player.pulseRadius, 159.375);
});
test('Aegis Pulse uses the scaled clear radius after portrait rotation', () => {
  const { api, window } = makeContext();
  api.startRun();
  window.__setCompact(true);
  api.resizeCanvas();
  const p = api.player;
  p.flux = 100;
  api.enemyShots = [
    { kind: 'bolt', x: p.x + 150, y: p.y, r: 4, dead: false },
    { kind: 'bolt', x: p.x + 170, y: p.y, r: 4, dead: false }
  ];
  assert.equal(api.useAegisPulse(), true);
  assert.equal(api.enemyShots[0].dead, true, 'a projectile inside the portrait-scaled 159.375px radius should be cleared');
  assert.notEqual(api.enemyShots[1].dead, true, 'a projectile outside the portrait-scaled pulse radius must remain');
});

test('Pulsar beam coordinates and velocity scale when the world rotates', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.weather = { kind: 'pulsar', timer: 10, active: 8, label: 'PULSAR SWEEP', pulseClock: 99, pulsar: { y: 300, vy: -330, width: 38, life: 1.5, hit: false } };
  window.__setCompact(true);
  api.resizeCanvas();
  assert.equal(api.H, 800);
  near(api.weather.pulsar.y, 400);
  near(api.weather.pulsar.vy, -440);
});
test('V6.4 ODP2 pilot payload round-trips without changing the save version', () => {
  const { api } = makeContext();
  const payload = { version: 2, active: 1, pilots: [
    { name: 'MUSTAN', coins: 70, best: 9000, upgrades: { pulse: 2, triple: 3, turret: 1, hull: 4, utility: 2 } },
    { name: 'PILOT 02', coins: 25, best: 4000, upgrades: { pulse: 1, triple: 0, turret: 1, hull: 1, utility: 0 } },
    { name: 'PILOT 03', coins: 3, best: 0, upgrades: { pulse: 0, triple: 0, turret: 0, hull: 0, utility: 0 } }
  ], settings: { sound: false, shake: true } };
  const code = api.encodeCode(payload);
  const decoded = api.decodeCode(code);
  assert.equal(code.slice(0, 5), 'ODP2.');
  assert.equal(decoded.pilots[0].coins, 70);
  assert.equal(decoded.pilots[0].upgrades.hull, 4);
  assert.equal(decoded.active, 1);
});



test('V6.9 retains ten enemy archetypes and four boss classes', () => {
  const { api } = makeContext();
  assert.equal(api.version, '6.9.0');
  assert.match(html, /BUILD 6\.9/, 'brand bar must display the shipped runtime version');
  assert.match(html, /Ten hostile archetypes \+ carrier drones/);
  assert.match(html, /Four multi-phase capital-ship classes/);
});
test('V6.6 menu reports all seven available weather events', () => {
  assert.match(html, /Seven dynamic frontier weather events/);
});
test('Bulwark can spawn with its support-field data and is counted as an enemy', () => {
  const { api } = makeContext();
  api.startRun();
  api.setRandom(0);
  api.spawnEnemy('bulwark');
  assert.equal(api.enemies.length, 1);
  const e = api.enemies[0];
  assert.equal(e.type, 'bulwark');
  assert.equal(e.hp, 23);
  assert.equal(e.maxHp, 23);
  assert.equal(e.r, 25);
  assert.equal(e.fieldActive, true);
  assert.ok(e.fieldRadius >= 148);
  assert.ok(e.fieldCycle >= 5.8);
});
test('Bulwark field reduces damage only for covered allies during its active window', () => {
  const { api } = makeContext();
  api.startRun();
  const bulwark = { type:'bulwark', x:300, y:220, r:25, hp:23, maxHp:23, dead:false, fieldActive:true, fieldRadius:148 };
  const covered = { type:'scout', x:360, y:220, r:12, hp:20, maxHp:20, dead:false };
  const outside = { type:'scout', x:500, y:220, r:12, hp:20, maxHp:20, dead:false };
  api.enemies = [bulwark, covered, outside];
  api.damageEnemy(covered, 10);
  api.damageEnemy(outside, 10);
  assert.equal(covered.hp, 13.5);
  assert.equal(outside.hp, 10);
  covered.hp = 20;
  bulwark.fieldActive = false;
  api.damageEnemy(covered, 10);
  assert.equal(covered.hp, 10);
});
test('Bulwark cannot shield itself and overlapping fields do not compound', () => {
  const { api } = makeContext();
  api.startRun();
  const first = { type:'bulwark', x:300, y:220, r:25, hp:23, maxHp:23, dead:false, fieldActive:true, fieldRadius:148 };
  const second = { type:'bulwark', x:320, y:220, r:25, hp:23, maxHp:23, dead:false, fieldActive:true, fieldRadius:148 };
  const ally = { type:'scout', x:310, y:220, r:12, hp:20, maxHp:20, dead:false };
  api.enemies=[first,second,ally];
  api.damageEnemy(first,10);
  assert.equal(first.hp,13);
  api.damageEnemy(ally,10);
  assert.equal(ally.hp,13.5);
  api.setRandom(0.5);
});
test('Bulwark three-shot fan is distinct and its field ends immediately when destroyed', () => {
  const { api } = makeContext();
  api.startRun();
  const bulwark={type:'bulwark',x:300,y:220,r:25,hp:23,maxHp:23,dead:false,fieldActive:true,fieldRadius:148};
  const ally={type:'scout',x:350,y:220,r:12,hp:20,maxHp:20,dead:false};
  api.enemies=[bulwark,ally];
  api.fireEnemy(bulwark);
  assert.equal(api.enemyShots.length,3);
  assert.ok(api.enemyShots.every(s=>s.vy>0&&s.damage===8));
  api.damageEnemy(bulwark,100);
  assert.equal(bulwark.dead,true);
  ally.hp=20;
  api.damageEnemy(ally,10);
  assert.equal(ally.hp,10);
});

test('Bulwark field stacks multiplicatively with an active Sentinel shield', () => {
  const { api } = makeContext();
  api.startRun();
  const bulwark={type:'bulwark',x:300,y:220,r:25,hp:23,maxHp:23,dead:false,fieldActive:true,fieldRadius:148};
  const sentinel={type:'sentinel',x:340,y:220,r:22,hp:20,maxHp:20,dead:false,shieldActive:true};
  api.enemies=[bulwark,sentinel];
  api.damageEnemy(sentinel,10);
  near(sentinel.hp,17.27);
});

test('Bulwark drops a rare Aegis Capacitor and Flux pickup clamps at 100', () => {
  const { api } = makeContext();
  api.startRun();
  api.setRandom(0.1);
  api.spawnEnemy('bulwark');
  const b=api.enemies[0];
  api.damageEnemy(b,1000);
  assert.ok(api.pickups.some(p=>p.type==='flux'));
  api.player.flux=80;
  api.collectPickup({type:'flux',x:api.player.x,y:api.player.y});
  assert.equal(api.player.flux,100);
  api.player.flux=0;
  api.collectPickup({type:'flux',x:api.player.x,y:api.player.y});
  assert.equal(api.player.flux,35);
  api.setRandom(0.5);
});
test('Bastion Warden completes a four-boss rotation without skipping legacy bosses', () => {
  const { api } = makeContext();
  api.startRun();
  const sequence=[];
  for(let i=0;i<5;i++){
    api.spawnBoss();
    sequence.push(api.boss.type);
    api.boss=null;
  }
  assert.deepEqual(sequence,['capital','rift','eclipse','bastion','capital']);
});
test('Bastion Warden spawns three bounded orbiting shield nodes', () => {
  const { api } = makeContext();
  api.startRun();
  api.run.bossCount=3;
  api.spawnBoss();
  assert.equal(api.boss.type,'bastion');
  assert.equal(api.boss.phase,1);
  assert.equal(api.boss.nodes.length,3);
  assert.ok(api.boss.nodes.every(n=>n.hp===28&&n.maxHp===28&&n.r===13&&Number.isFinite(n.x)&&Number.isFinite(n.y)));
});
test('Bastion nodes progressively expose the core from 40% to 100% damage', () => {
  const { api } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:120,r:58,hp:1000,maxHp:1000,nodes:[
    {hp:28,maxHp:28,r:13,x:560,y:120,angle:0,orbitR:92},
    {hp:28,maxHp:28,r:13,x:400,y:120,angle:Math.PI,orbitR:92},
    {hp:28,maxHp:28,r:13,x:480,y:210,angle:Math.PI/2,orbitR:92}
  ]};
  api.damageBoss(100);
  assert.equal(api.boss.hp,960);
  api.boss.nodes[0].hp=0;
  api.damageBoss(100);
  assert.equal(api.boss.hp,900);
  api.boss.nodes[1].hp=0;
  api.damageBoss(100);
  assert.equal(api.boss.hp,820);
  api.boss.nodes[2].hp=0;
  api.damageBoss(100);
  assert.equal(api.boss.hp,720);
});
test('Player shots can destroy Bastion shield nodes before reaching the core', () => {
  const { api } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:105,r:58,hp:1000,maxHp:1000,age:0,nodes:[{hp:28,maxHp:28,r:13,x:560,y:105,angle:0,orbitR:92}]};
  api.playerShots=[{x:572,y:105,vx:0,vy:0,r:5,damage:10,color:'#fff',kind:'pulse'}];
  api.update(0.001);
  assert.equal(api.boss.nodes[0].hp,18);
  assert.equal(api.boss.hp,1000);
});
test('Aegis Pulse damages nearby Bastion nodes as well as clearing hostile fire', () => {
  const { api } = makeContext();
  api.startRun();
  api.player.x=480;api.player.y=360;api.player.flux=100;
  api.boss={type:'bastion',x:480,y:240,r:58,hp:1000,maxHp:1000,nodes:[{hp:28,maxHp:28,r:13,x:480,y:320,angle:Math.PI/2,orbitR:80}]};
  assert.equal(api.useAegisPulse(),true);
  assert.equal(api.boss.nodes[0].hp,12);
  near(api.boss.hp,987.2);
});
test('Homing turret shots prefer a closer Bastion node over the boss core', () => {
  const { api } = makeContext();
  api.startRun();
  api.player.x=600;api.player.y=420;
  api.boss={type:'bastion',x:480,y:420,r:58,hp:1000,maxHp:1000,nodes:[{hp:28,maxHp:28,r:13,x:550,y:350,angle:-Math.PI/4,orbitR:92}]};
  api.fireTurret();
  const shot=api.playerShots[0];
  assert.ok(shot.vy<0&&shot.vx<0,'turret should aim toward the active node above-left of the pilot');
});
test('Bastion warning patterns alternate and phase two adds pressure', () => {
  const { api } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:120,r:58,hp:1000,maxHp:1000,nodes:[],phase:1,age:2,warning:0,fire:0,attackType:0,aimX:500,aimY:420};
  api.updateBoss(0.01);
  assert.ok(api.boss.warning>0);
  assert.equal(api.boss.warning,1.08);
  api.boss.warning=0;
  api.boss.attackType=0;
  api.launchBossAttack();
  const phaseOneCount=api.enemyShots.length;
  assert.equal(phaseOneCount,10);
  api.enemyShots=[];
  api.boss.phase=1;api.boss.attackType=1;
  api.launchBossAttack();
  assert.equal(api.enemyShots.length,7);
  api.enemyShots=[];
  api.boss.phase=2;api.boss.attackType=0;
  api.launchBossAttack();
  assert.equal(api.enemyShots.length,14);
  api.enemyShots=[];
  api.boss.attackType=1;
  api.launchBossAttack();
  assert.equal(api.enemyShots.length,10);
});
test('Bastion label and node warnings render without changing bounded pools', () => {
  const { api, elements, drawCalls } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:120,r:58,hp:1000,maxHp:1000,nodes:[{hp:28,maxHp:28,r:13,x:560,y:120,angle:0,orbitR:92}],phase:1,age:1,warning:0.8,attackType:0};
  api.syncHud(true);
  assert.match(elements.get('bossLabel').textContent,/BASTION WARDEN/);
  api.renderSupportFields();
  api.renderBoss();
  api.renderEffects();
  assert.ok(drawCalls.length>=0);
  assert.ok(api.enemyShots.length<=api.MAX.enemyShots);
});

test('Bulwark field switches off on its timed recharge phase and never shields outside its radius', () => {
  const { api } = makeContext();
  api.startRun();
  api.enemies=[];
  api.spawnEnemy('bulwark');
  const support=api.enemies[0];
  support.x=300;support.y=220;support.vy=0;support.phase=0;support.age=0;support.fieldActive=true;
  const ally={type:'scout',x:340,y:220,r:12,hp:20,maxHp:20,dead:false};
  api.enemies.push(ally);
  api.update(0.01);
  assert.equal(support.fieldActive,true);
  support.age=4.1;
  api.update(0.01);
  assert.equal(support.fieldActive,false);
  ally.hp=20;
  api.damageEnemy(ally,10);
  assert.equal(ally.hp,10);
  support.fieldActive=true;support.fieldRadius=148;
  ally.x=500;ally.hp=20;
  api.damageEnemy(ally,10);
  assert.equal(ally.hp,10);
});
test('Homing turret retains its selected Bastion node until that node is destroyed', () => {
  const { api } = makeContext();
  api.startRun();
  api.player.x=600;api.player.y=420;
  api.boss={type:'bastion',x:480,y:420,r:58,hp:1000,maxHp:1000,age:0,fire:100,warning:0,nodes:[{kind:'boss-node',hp:28,maxHp:28,r:13,x:550,y:350,angle:-Math.PI/4,orbitR:92}]};
  api.fireTurret();
  const shot=api.playerShots[0],node=api.boss.nodes[0];
  assert.equal(shot.target,node);
  api.enemies=[{type:'scout',x:590,y:390,r:12,hp:2,maxHp:2,score:100,vy:0,fire:100,age:0,phase:0,color:'#fff',slow:0,dead:false}];
  api.update(0.01);
  assert.equal(shot.target,node,'a newly closer enemy must not steal an in-flight turret lock');
  node.hp=0;
  api.update(0.01);
  assert.notEqual(shot.target,node,'destroyed nodes must be released and reacquired');
});
test('Homing missiles keep a living shield-node target through updates', () => {
  const { api } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:120,r:60,hp:1000,maxHp:1000,age:0,fire:100,warning:0,nodes:[{kind:'boss-node',hp:28,maxHp:28,r:13,x:572,y:120,angle:0}]};
  const node=api.boss.nodes[0];
  api.missiles=[{x:600,y:350,vx:-100,vy:-100,angle:-Math.PI/4,life:3,damage:4,r:7,target:null}];
  api.update(0.01);
  assert.equal(api.missiles[0].target,node,'missile should acquire the nearest active node');
  api.enemies=[{type:'scout',x:550,y:300,r:12,hp:2,maxHp:2,score:100,vy:0,fire:100,age:0,phase:0,color:'#fff',slow:0,dead:false}];
  api.update(0.01);
  assert.equal(api.missiles[0].target,node,'a newly closer enemy must not steal a living-node lock');
});
test('Bastion shield-node orbit rescales from landscape to portrait logical space', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.run.bossCount=3;
  api.spawnBoss();
  api.updateBoss(0.01);
  window.__setCompact(true);
  api.resizeCanvas();
  api.updateBoss(0.01);
  const node=api.boss.nodes[0];
  const dx=node.x-api.boss.x,dy=node.y-api.boss.y;
  near(Math.hypot(dx,dy/.68),api.boss.r*1.62,1e-5);
  assert.equal(api.H,800);
});


test('Bulwark support radius rescales with portrait and landscape world dimensions', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.spawnEnemy('bulwark');
  const support=api.enemies[0];
  assert.equal(support.fieldRadius,148);
  window.__setCompact(true);
  api.resizeCanvas();
  near(support.fieldRadius,92.5);
  window.__setCompact(false);
  api.resizeCanvas();
  near(support.fieldRadius,148);
});
test('Homing missile can hit and damage a Bastion shield node', () => {
  const { api } = makeContext();
  api.startRun();
  api.boss={type:'bastion',x:480,y:105,r:60,hp:1000,maxHp:1000,age:0,fire:100,warning:0,nodes:[{kind:'boss-node',hp:28,maxHp:28,r:13,x:572,y:105,angle:0}]};
  const node=api.boss.nodes[0];
  api.missiles=[{x:node.x-2,y:node.y,vx:330,vy:0,angle:0,life:3,damage:10,r:7,target:node}];
  api.update(0.001);
  assert.equal(node.hp,18);
  assert.equal(api.missiles.length,0);
});


test('Bastion nodes resnap immediately when orientation changes while paused', () => {
  const { api, window } = makeContext();
  api.startRun();
  api.run.bossCount=3;
  api.spawnBoss();
  api.screen='pause';
  window.__setCompact(true);
  api.resizeCanvas();
  const node=api.boss.nodes[0],dx=node.x-api.boss.x,dy=node.y-api.boss.y;
  near(Math.hypot(dx,dy/.68),api.boss.r*1.62,1e-5);
});


test('Extended V6.5 sortie stress keeps every shared pool and nested node set bounded', () => {
  const { api } = makeContext();
  api.startRun();
  api.setRandom(0.01);
  api.run.time=175;
  api.player.invuln=10000;
  for(let i=0;i<3200;i++)api.update(0.033);
  assert.ok(api.enemies.length<=api.MAX.enemies);
  assert.ok(api.playerShots.length<=api.MAX.playerShots);
  assert.ok(api.enemyShots.length<=api.MAX.enemyShots);
  assert.ok(api.particles.length<=api.MAX.particles);
  assert.ok(api.missiles.length<=api.MAX.missiles);
  assert.ok(api.pickups.length<=api.MAX.pickups);
  assert.ok(api.meteors.length<=api.MAX.meteors);
  assert.ok(api.telegraphs.length<=api.MAX.telegraphs);
  if(api.boss?.type==='bastion')assert.equal(api.boss.nodes.length,3);
  assert.ok(api.enemies.every(e=>Number.isFinite(e.x)&&Number.isFinite(e.y)));
  api.setRandom(0.5);
});

test('V6.4 ODP2 pilot payload still round-trips with the original save version', () => {
  const { api } = makeContext();
  const payload = { version: 2, active: 2, pilots: [
    { name:'MUSTAN', coins:70, best:9000, upgrades:{pulse:2,triple:3,turret:1,hull:4,utility:2} },
    { name:'PILOT 02', coins:25, best:4000, upgrades:{pulse:1,triple:0,turret:1,hull:1,utility:0} },
    { name:'PILOT 03', coins:3, best:0, upgrades:{pulse:0,triple:0,turret:0,hull:0,utility:0} }
  ], settings:{sound:false,shake:true} };
  const decoded=api.decodeCode(api.encodeCode(payload));
  assert.equal(decoded.version,2);
  assert.equal(decoded.active,2);
  assert.equal(decoded.pilots[0].upgrades.utility,2);
  assert.equal(decoded.settings.sound,false);
  assert.equal(decoded.settings.shake,true);
});



test('Bulwark support fields are scanned once per simulation frame and rechecked live', () => {
  const { api } = makeContext();
  api.startRun();
  api.frame = 900;
  const target = {type:'scout',x:100,y:100,hp:1000,maxHp:1000,r:12,score:10,color:'#fff',dead:false};
  const bulwark = {type:'bulwark',x:110,y:100,hp:100,maxHp:100,r:25,fieldRadius:100,fieldActive:true,dead:false};
  const plain = Array.from({length:30},(_,i)=>({type:'scout',x:400+i,y:300,hp:100,maxHp:100,r:12,dead:false}));
  let indexedReads=0;
  api.enemies = new Proxy([target,bulwark,...plain], {get(list,key,receiver){if(typeof key==='string'&&/^[0-9]+$/.test(key))indexedReads++;return Reflect.get(list,key,receiver);}});
  for(let i=0;i<12;i++)api.damageEnemy(target,1);
  assert.ok(indexedReads<=32,'expected one frame-local roster scan, observed '+indexedReads+' indexed reads');
  near(target.hp,1000-12*.65,1e-9);
  bulwark.fieldActive=false;
  api.damageEnemy(target,1);
  near(target.hp,1000-12*.65-1,1e-9,'cached fields must still respect live field state');
  bulwark.fieldActive=true;
  api.frame++;
  const before=indexedReads;
  api.damageEnemy(target,1);
  assert.ok(indexedReads-before>=32,'a new simulation frame must refresh the support-field roster');
  near(target.hp,1000-13*.65-1,1e-9);
});

test('V6.9 batches repeated projectile canvas state while retaining effect primitives', () => {
  const { api, drawCalls, canvasStateOps } = makeContext();
  api.startRun();
  api.playerShots = Array.from({length:90},(_,i)=>({x:i*3,y:i*2,r:4,damage:1,color:'#8cecff',kind:'pulse'}));
  api.enemyShots = Array.from({length:100},(_,i)=>i%10===0?({kind:'mine',x:i*4,y:i*3,r:9,armed:.5,age:.2,life:3,color:'#ff9d80',hp:3}):({kind:'bullet',x:i*4,y:i*3,r:5,color:'#ff8090'}));
  api.missiles = Array.from({length:12},(_,i)=>({x:i*10,y:100,angle:0,r:7}));
  api.pickups = Array.from({length:3},(_,i)=>({x:i*20,y:200,age:.5,type:'flux'}));
  api.meteors = Array.from({length:6},(_,i)=>({x:i*30,y:300,vx:20,vy:100,r:10,kind:'meteor'}));
  api.particles = Array.from({length:180},(_,i)=>({x:i*2,y:i*2,size:2,life:.5,max:1,color:'#aaffff'}));
  api.renderEffects();
  assert.equal(drawCalls.filter(x=>x.type==='ellipse').length,90,'all player projectiles must still be drawn');
  assert.ok(drawCalls.filter(x=>x.type==='arc').length>=90,'all hostile bullets must still be drawn');
  const particleRects=drawCalls.filter(x=>x.type==='fillRect'&&x.args[2]===2&&x.args[3]===2);
  const particlePositions=new Set(particleRects.map(x=>String(x.args[0])+','+String(x.args[1])));
  assert.equal(Array.from({length:180},(_,i)=>String(i*2)+','+String(i*2)).filter(key=>particlePositions.has(key)).length,180,'all 180 particle rectangles must remain present');
  assert.ok(canvasStateOps.save<=35,'high-frequency shots should be batched, observed '+canvasStateOps.save+' saves');
  assert.equal(canvasStateOps.save,canvasStateOps.restore,'canvas state stack must remain balanced');
});

test('idle screens cap canvas redraws at 30 FPS while active gameplay renders every RAF', () => {
  const { api, drawCalls } = makeContext();
  api.showScreen('menu');
  drawCalls.length = 0;
  api.loop(1000);
  assert.ok(drawCalls.length > 0, 'screen transition must render immediately');
  drawCalls.length = 0;
  api.loop(1010);
  assert.equal(drawCalls.length, 0, 'idle menu must skip redraws inside the 33.3 ms budget');
  api.loop(1034);
  assert.ok(drawCalls.length > 0, 'idle menu must redraw after the 30 FPS interval');
  api.startRun();
  drawCalls.length = 0;
  api.loop(2000);
  assert.ok(drawCalls.length > 0, 'running gameplay must render on the first RAF');
  drawCalls.length = 0;
  api.loop(2010);
  assert.ok(drawCalls.length > 0, 'running gameplay must not inherit the idle throttle');
});

test('particle damping is calculated once per update and preserves the original damping curve', () => {
  const { api, mathStats } = makeContext();
  api.startRun();
  api.screen = 'running';
  api.particles = Array.from({length:180}, (_,i) => ({x:0,y:0,vx:100+i,vy:-50-i,life:1,max:1,size:1,color:'#fff'}));
  mathStats.reset();
  const dt=1/60, damping=Math.pow(.08,dt);
  api.update(dt);
  assert.equal(mathStats.powCalls, 1, 'one exponentiation should serve every particle axis in this update');
  near(api.particles[0].vx,100*damping,1e-10);
  near(api.particles[0].vy,-50*damping,1e-10);
  assert.equal(api.particles.length,180);
});

process.stdout.write(`\n${passed} passed, ${failed} failed\n`);
if (failed) {
  for (const item of failures) process.stderr.write(` - ${item.name}: ${item.message}\n`);
  process.exitCode = 1;
}
