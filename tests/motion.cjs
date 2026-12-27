'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const InsideMotion = require('../skills/inside-explainer/assets/motion.js');

function make(motion, options = {}) {
  const cues = [];
  const m = InsideMotion((cue) => cues.push(cue));
  m.load({ motion, seconds: 2, ...options });
  return { m, cues };
}
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-8, actual + ' ≠ ' + expected);
const tap = (m) => {
  m.begin();
  m.release();
};

function run(m, count, dt = 1 / 60, reduced = false) {
  for (let i = 0; i < count; i++) {
    m.tick(dt, reduced);
    assert.ok(m.phase >= 0 && m.phase <= 1, 'phase out of range: ' + m.phase);
  }
}

// A held button should stop consuming frames at full travel, then resume on release.
function settle(m, reduced = false) {
  let count = 0;
  while (m.moving && count < 2000) {
    run(m, 1, 1 / 60, reduced);
    count++;
  }
  assert.ok(!m.moving, 'animation did not settle');
  return count;
}

test('autoplay uses elapsed seconds, respects speed and limits a stalled frame', () => {
  for (const fps of [20, 60, 120]) {
    const { m } = make('press');
    m.play(true);
    run(m, fps, 1 / fps);
    near(m.phase, 0.5);
    m.speed(0.5);
    run(m, fps, 1 / fps);
    near(m.phase, 0.75);
    m.speed(0.25);
    run(m, 1, 5);
    near(m.phase, 0.7625);
    run(m, 1, -1);
    run(m, 1, 0);
    near(m.phase, 0.7625);
    m.play(false);
    assert.equal(m.playing, false);
    assert.equal(m.moving, false);
  }
});

test('long press holds at half travel and returns only after release', () => {
  const { m, cues } = make('press');
  m.begin();
  assert.ok(m.pressed);
  settle(m);
  near(m.phase, 0.5);
  assert.deepEqual(cues, ['down']);
  run(m, 120);
  near(m.phase, 0.5);
  assert.equal(m.pressed, true);
  m.release();
  assert.ok(m.moving);
  settle(m);
  near(m.phase, 1);
  assert.equal(m.pressed, false);
  assert.deepEqual(cues, ['down', 'up']);
});

test('a tap shorter than one frame still completes the full stroke', () => {
  const { m, cues } = make('press');
  tap(m);
  run(m, 1);
  assert.ok(m.phase > 0 && m.phase < 0.5);
  settle(m);
  near(m.phase, 1);
  assert.deepEqual(cues, ['down', 'up']);
});

test('toggle alternates latching and unlatching, including the wrap', () => {
  const { m } = make('toggle');
  for (const [down, up] of [
    [0.25, 0.5],
    [0.75, 1],
    [0.25, 0.5],
  ]) {
    m.begin();
    settle(m);
    near(m.phase, down);
    m.release();
    settle(m);
    near(m.phase, up);
  }
});

test('three rapid taps are three strokes even when they land between frames', () => {
  for (const kind of ['press', 'toggle']) {
    const { m, cues } = make(kind);
    tap(m);
    tap(m);
    tap(m);
    settle(m);
    assert.deepEqual(cues, ['down', 'up', 'down', 'up', 'down', 'up']);
    near(m.phase, kind === 'toggle' ? 0.5 : 1);
    assert.equal(m.pressed, false);
  }
});

test('a queued long press stays down when the previous stroke has finished', () => {
  const { m, cues } = make('toggle');
  tap(m);
  run(m, 3);
  m.begin();
  settle(m);
  near(m.phase, 0.75);
  assert.equal(m.pressed, true);
  assert.deepEqual(cues, ['down', 'up', 'down']);
  m.release();
  settle(m);
  near(m.phase, 1);
  assert.equal(m.pressed, false);
});

test('scrubbing clears held or queued actions and clamps both ends', () => {
  const { m } = make('press');
  tap(m);
  m.begin();
  run(m, 2);
  m.scrub(0.7);
  assert.ok(!m.pressed && !m.moving && !m.playing);
  run(m, 60);
  near(m.phase, 0.7);
  m.begin();
  settle(m);
  near(m.phase, 0.5);
  m.scrub(1.2);
  near(m.phase, 1);
  m.scrub(-0.1);
  near(m.phase, 0);
});

test('resuming a press just before wrap always stays within [0,1]', () => {
  for (const kind of ['press', 'toggle']) {
    const { m } = make(kind);
    m.scrub(0.9999999);
    tap(m);
    settle(m);
    near(m.phase, kind === 'toggle' ? 0.5 : 1);
  }
});

test('turn divides a cycle into input rotations and wraps smoothly', () => {
  const { m, cues } = make('turn', { turns: 4 });
  tap(m);
  settle(m);
  near(m.phase, 0.25);
  tap(m);
  tap(m);
  settle(m);
  near(m.phase, 0.75);
  tap(m);
  tap(m);
  settle(m);
  near(m.phase, 0.25);
  assert.deepEqual(cues, Array(5).fill('turn'));
  m.play(true);
  run(m, 120);
  near(m.phase, 0.25);
  assert.equal(m.playing, true);
  m.scrub(0.6);
  near(m.phase, 0.6);
  assert.equal(m.moving, false);
});

test('turn inertia respects direction, decays, and is cancelled by a scrub', () => {
  const { m } = make('turn');
  m.spin(-10);
  run(m, 1, 0.05);
  near(m.phase, 0.954);
  const prev = m.phase;
  run(m, 1, 0.05);
  assert.ok(m.phase < prev && prev - m.phase < 0.046);
  settle(m);
  m.spin(0.7);
  run(m, 1);
  assert.equal(m.moving, true);
  m.scrub(0.4);
  run(m, 60);
  near(m.phase, 0.4);
  assert.equal(m.moving, false);
});

test('manual slide reverses at both stops; autoplay retraces the same range', () => {
  const { m } = make('slide', { steps: 4, seconds: 1 });
  for (const phase of [0.25, 0.5, 0.75, 1, 0.75, 0.5, 0.25, 0, 0.25]) {
    tap(m);
    settle(m);
    near(m.phase, phase);
  }
  m.play(true);
  run(m, 60);
  near(m.phase, 0.75);
  run(m, 30);
  near(m.phase, 0.25);
  run(m, 30);
  near(m.phase, 0.25);
  m.play(false);
  assert.equal(m.moving, false);
});

test('pause freezes autoplay and a pending release without losing either', () => {
  const { m } = make('press');
  m.play(true);
  run(m, 15);
  m.pause(true);
  assert.equal(m.playing, true);
  assert.equal(m.moving, false);
  run(m, 60);
  near(m.phase, 0.125);
  m.pause(false);
  run(m, 15);
  near(m.phase, 0.25);
  m.scrub(0);
  m.begin();
  settle(m);
  m.pause(true);
  m.release();
  run(m, 120);
  near(m.phase, 0.5);
  m.pause(false);
  settle(m);
  near(m.phase, 1);
});

test('switching objects clears pause, inertia, queues, and autoplay', () => {
  const { m } = make('press');
  tap(m);
  m.begin();
  m.pause(true);
  m.load({ motion: 'turn', seconds: 4, start: 0.375, turns: 4 });
  assert.ok(!m.playing && !m.pressed && !m.moving);
  near(m.phase, 0.375);
  m.spin(0.9);
  run(m, 4);
  m.load({ motion: 'slide', seconds: 1, start: 0.125 });
  assert.equal(m.moving, false);
  run(m, 20);
  near(m.phase, 0.125);
  m.play(true);
  run(m, 10);
  m.load({ motion: 'press', seconds: 2 });
  assert.ok(!m.playing && !m.pressed && !m.moving);
  near(m.phase, 0);
});

test('reduced motion advances full-cycle turns by quarters, even after a scrub', () => {
  const { m } = make('turn');
  m.scrub(0.125);
  for (const position of [0.375, 0.625, 0.875, 0.125]) {
    tap(m);
    run(m, 1, 1 / 60, true);
    near(m.phase, position);
    assert.equal(m.moving, false);
  }
  m.spin(0.6);
  run(m, 1, 1 / 60, true);
  near(m.phase, 0.125);
  assert.equal(m.moving, false);
  m.play(true);
  run(m, 1, 1 / 60, true);
  assert.ok(m.phase > 0.125);
});

test('reduced motion keeps meaningful stops without interpolating between them', () => {
  for (const [kind, expected] of [
    ['turn', 0.25],
    ['slide', 0.25],
    ['press', 1],
    ['toggle', 0.5],
  ]) {
    const { m } = make(kind, { turns: 4, steps: 4 });
    tap(m);
    const count = settle(m, true);
    assert.ok(count <= 2, 'unexpected interpolation for ' + kind);
    near(m.phase, expected);
  }
});

test('A spinner flick coasts the same distance across frame rates and stops on touch', () => {
  const finals = [];
  for (const hz of [20, 60, 120]) {
    const { m } = make('turn', { flywheel: true });
    m.spin(-2);
    let last = 2;
    for (let step = 0; step < 5 * hz; step++) {
      run(m, 1, 1 / hz);
      assert(m.velocity <= 0 && -m.velocity <= last);
      last = -m.velocity;
      if (step === hz) assert(m.moving);
    }
    finals.push(m.phase);
    assert.equal(m.velocity, 0);
    assert(!m.moving);
    tap(m);
    run(m, hz, 1 / hz);
    assert(m.velocity > 0);
    const stop = m.phase;
    tap(m);
    run(m, hz, 1 / hz);
    near(stop, m.phase);
    assert(!m.moving);
    m.spin(5);
    m.load({ motion: 'turn', seconds: 1.4 });
    assert(!m.moving);
  }
  near(finals[0], finals[1]);
  near(finals[1], finals[2]);
});

test('Reduced motion stops a spinning wheel and keeps a quarter turn visible', () => {
  const { m } = make('turn', { flywheel: true });
  m.spin(1.5);
  run(m, 1, 1 / 30, true);
  near(m.phase, 0);
  m.begin(true);
  m.release();
  run(m, 1, 1 / 30, true);
  near(m.phase, 0.25);
  assert(!m.moving);
});

test('The clip springs shut faster than it opens and accepts another squeeze', () => {
  const { m } = make('press', { grip: true });
  m.begin();
  const squeeze = settle(m);
  near(m.phase, 0.5);
  m.release();
  const snap = settle(m);
  near(m.phase, 1);
  assert(snap < squeeze && snap > 1);
  tap(m);
  m.begin();
  settle(m);
  near(m.phase, 0.5);
  m.release();
  settle(m);
  near(m.phase, 1);
});
test('Dial holes have separate stops, matching return angles and one pulse per detent', () => {
  for (let n = 1; n <= 10; n++) {
    const { m, cues } = make('press', { rotary: true });
    m.wind(n);
    m.pullDial(-0.1);
    near(m.phase, 0);
    m.pullDial(0.6);
    near(m.phase, n / 20);
    assert.equal(m.number, n % 10);
    const travel = m.phase;
    m.returnDial();
    near(m.phase, 1 - travel);
    for (let i = 0; i < 90 && m.moving; i++) m.tick(1 / 60);
    near(m.phase, 1);
    assert.equal(m.moving, false);
    assert.equal(cues.filter((c) => c === 'turn').length, n);
  }
});
test('Release a partly wound dial, tap another number or interrupt a return', () => {
  const { m } = make('press', { rotary: true });
  m.wind(10);
  m.pullDial(0.31);
  m.release();
  near(m.phase, 0.69);
  m.tick(0.016);
  assert(m.phase > 0.69);
  m.wind(3);
  m.returnDial(true);
  m.tick(0.016, true);
  near(m.phase, 0.15);
  m.tick(0.016, true);
  m.tick(0.016, true);
  near(m.phase, 1);
  m.wind(6);
  m.pullDial(0.24);
  m.load({ motion: 'press', seconds: 2 });
  assert.equal(m.number, null);
  assert(!m.moving);
  near(m.phase, 0);
});
