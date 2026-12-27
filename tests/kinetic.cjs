'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');

function assembly(id) {
  const raw = require('../examples/' + id + '.inside.json');
  const model = create(T, raw);
  const group = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  const parts = Object.fromEntries(raw.parts.map((p) => [p.id, p]));
  function pose(phase, spread = 0, cut = 0) {
    model.update({ phase, spread, cut });
    model.root.updateMatrixWorld(true);
  }
  function centre(key, shape = 0) {
    const local = new T.Vector3(...parts[key].shapes[shape].at);
    if (parts[key].pivot) local.sub(new T.Vector3(...parts[key].pivot));
    return group[key].localToWorld(local);
  }
  pose(0);
  return { group, parts, pose, centre };
}

function near(a, b, description, tolerance = 2e-6) {
  assert.ok(Math.abs(a - b) < tolerance, description + ' (' + a + ' vs ' + b + ')');
}

test('Tumbler rolls on the tray without slipping and rocks back on release', () => {
  const { group, parts, pose, centre } = assembly('roly');
  const r = parts.shell.shapes[0].radius,
    surface = centre('stand').y + parts.stand.shapes[0].height / 2;
  const upright = centre('head');
  for (let i = 0; i <= 100; i++) {
    pose(i / 100);
    const ball = centre('shell');
    near(ball.y - r, surface, 'shell touches tray');
    near(ball.x, -group.shell.rotation.z * r, 'rolling distance');
    near(centre('head').distanceTo(ball), 1.91, 'head stays seated');
    near(group.weight.rotation.z, group.shell.rotation.z, 'ballast stays fixed');
    assert.ok(group.weight.localToWorld(new T.Vector3(0, -0.9, 0)).y < ball.y);
  }
  near(centre('head').distanceTo(upright), 0, 'returned upright');
  pose(0.5);
  assert.ok(centre('head').x < -1);
  pose(0.64);
  assert.ok(centre('head').x > 0);
  pose(0, 0, 1);
  assert.ok(!group.shell.visible && group.weight.visible);
});

test('Cradle swaps ends at contact while each pair of strings stays on its rail', () => {
  const { group, parts, pose, centre } = assembly('cradle');
  const d = 2 * parts['ball-1'].shapes[0].radius;
  for (let i = 0; i <= 128; i++) {
    pose(i / 128);
    const positions = [];
    for (let k = 1; k <= 5; k++) {
      const id = 'ball-' + k;
      const p = centre(id);
      positions.push(p);
      near(p.distanceTo(group[id].position), 2.72, 'swing radius');
      for (const z of [-0.91, 0.91]) {
        const anchor = group[id].localToWorld(new T.Vector3(0, 0, z));
        near(anchor.x, (k - 3) * d, 'rail position');
        near(anchor.y, 1.86, 'rail height');
      }
    }
    for (let k = 1; k < 5; k++) {
      const distance = positions[k].distanceTo(positions[k - 1]);
      assert.ok(distance >= d - 1e-6, 'balls overlap');
      if (k === 2 || k === 3 || i === 32 || i === 96) near(distance, d, 'impact gap');
    }
    const lifted = positions.filter((p) => p.y > positions[2].y + 1e-6);
    assert.ok(lifted.length <= 1, 'only one end may rise');
    if ([0, 64, 128].includes(i)) assert.equal(lifted[0], positions[i === 64 ? 4 : 0]);
  }
});

test('Sand reverses roles after each flip and stays inside the two glass bulbs', () => {
  const { group, pose } = assembly('hourglass');
  const a = group['sand-a'],
    b = group['sand-b'];
  for (let i = 0; i <= 400; i++) {
    const phase = i / 400;
    pose(phase);
    near(group.lid.rotation.z, group.glass.rotation.z, 'plates stay attached');
    near(group.columns.rotation.z, group.glass.rotation.z, 'posts stay attached');
    // The two conical piles are identical. Cubic volume is linearly approximated
    // between authored poses. The thin stream is a separate visual cue.
    near(a.scale.x ** 3 + b.scale.x ** 3, 1, 'combined volume', 0.015);
    if (phase % 0.5 < 0.1) continue;
    const [upper, lower] = phase < 0.5 ? [a, b] : [b, a];
    near(lower.position.y, -1.96, 'landing surface');
    near(upper.position.y - 1.5 * upper.scale.y, 0.09, 'neck');
    if (i % 200 > 43 && i % 200 < 195) {
      const stream = group.stream;
      near(stream.position.y + stream.scale.y / 2, 0.09, 'stream start');
      near(
        stream.position.y - stream.scale.y / 2,
        lower.position.y + 1.5 * lower.scale.y,
        'stream reaches pile'
      );
    }
  }
  pose(0.5);
  near(b.scale.x, 1, 'second pile is full');
  pose(1);
  near(a.scale.x, 1, 'first pile refills');
});

test('Orrery: the short arm turns four times and its bearing clears the long arm post', () => {
  const { group, pose, centre, parts } = assembly('planet');
  const sun = centre('sun');
  const sleeve = parts.moon.shapes.find((s) => s.type === 'tube');
  const post = parts.arm.shapes.find((s) => s.type === 'cylinder' && s.height > 1);
  for (let i = 0; i <= 256; i++) {
    pose(i / 256);
    const earth = centre('earth'),
      moon = centre('moon');
    near(centre('sun').distanceTo(sun), 0, 'stationary Sun');
    near(Math.hypot(earth.x, earth.z), 2.04, 'Earth orbit');
    near(group.moon.rotation.y, group.earth.rotation.y * 4, 'orbit ratio');
    near(group.earth.rotation.y, group.arm.rotation.y, 'arm carries Earth');
    const offset = Math.hypot(group.moon.position.x - earth.x, group.moon.position.z - earth.z);
    // The sleeve centre follows short chords between the 33 reference poses.
    assert.ok(offset + post.radius < sleeve.inner, 'post hits sleeve');
    near(Math.hypot(moon.x - earth.x, moon.z - earth.z), 0.699, 'Moon orbit', 0.011);
  }
});
