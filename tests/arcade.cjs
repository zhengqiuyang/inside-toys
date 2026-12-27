'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const near = (a, b, tol = 2e-6) => assert.ok(Math.abs(a - b) <= tol, a + ' vs ' + b);

function assemble(raw) {
  const m = create(T, raw);
  const group = Object.fromEntries(m.parts.map((p) => [p.id, p.group]));
  const pose = (phase) => {
    m.update({ phase });
    m.root.updateMatrixWorld(true);
  };
  const shapes = (id) => {
    const list = [];
    group[id].traverse((o) => {
      if (o.isMesh) list.push(o);
    });
    return list;
  };
  pose(0);
  return { group, pose, shapes, root: m.root };
}

test('Camera: six leaves cover the glass at rest and clear the optical axis on release', () => {
  const { pose, group, root, shapes } = assemble(require('../examples/camera.inside.json'));
  const glass = group.glass.position;
  const release = shapes('release')[0],
    spring = shapes('spring')[0];
  const down = new T.Vector3(0, 0, -1);
  const ray = new T.Raycaster();
  for (const phase of [0, 0.5, 1]) {
    pose(phase);
    const hits = new Set();
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3;
      ray.set(new T.Vector3(glass.x + 0.29 * Math.cos(a), glass.y + 0.29 * Math.sin(a), 4), down);
      hits.add(ray.intersectObject(root)[0].object.parent.parent.name);
    }
    if (phase === 0.5) assert.deepEqual([...hits], ['glass']);
    else {
      assert.equal(hits.size, 6);
      for (const id of hits) assert.match(id, /^blade-/);
    }
  }
  for (let i = 0; i <= 48; i++) {
    pose(i / 48);
    const bottom = new T.Box3().setFromObject(release, true).min.y;
    const top = new T.Box3().setFromObject(spring, true).max.y;
    near(top, bottom, 0.012);
  }
});

test('Joystick: the actuator ball moves opposite the grip and presses the matching switch', () => {
  const { pose, shapes } = assemble(require('../examples/joystick.inside.json'));
  const [grip, , , , , foot] = shapes('stick');
  const buttons = Array.from({ length: 4 }, (_, i) => shapes('contact-' + (i + 1))[0]);
  const point = (o) => o.getWorldPosition(new T.Vector3());
  const strokes = new Set();
  for (let n = 0; n <= 32; n++) {
    pose(n / 32);
    const a = point(grip),
      b = point(foot);
    near(a.x / 2.242, -b.x / 1.12);
    near(a.z / 2.242, -b.z / 1.12);
    let touching = 0;
    buttons.forEach((mesh, i) => {
      const box = new T.Box3().setFromObject(mesh, true);
      const distance = box.distanceToPoint(b);
      assert.ok(distance >= 0.345 - 2e-6, 'foot inside plunger');
      if (Math.abs(distance - 0.345) < 2e-6) {
        strokes.add(i);
        touching++;
        assert.ok(point(mesh).length() > 1.25);
      }
    });
    if (n % 4 === 0) assert.equal(touching, n % 8 === 0 ? 1 : 2);
  }
  assert.equal(strokes.size, 4);
});

test('Scissors: each grip and blade rotate together around the same pivot', () => {
  const { pose, group } = assemble(require('../examples/scissors.inside.json'));
  const angles = [];
  for (let i = 0; i <= 64; i++) {
    pose(i / 64);
    for (const side of ['upper', 'lower']) {
      const arm = group[side + '-blade'],
        handle = group[side + '-grip'];
      near(arm.rotation.z, handle.rotation.z);
      near(arm.position.distanceTo(handle.position), 0);
      near(Math.hypot(arm.position.x, arm.position.y), 0);
      const tip = arm.localToWorld(new T.Vector3(3.51, 0, 0));
      near(Math.hypot(tip.x, tip.y), 3.51);
    }
    angles.push(group['upper-blade'].rotation.z - group['lower-blade'].rotation.z);
  }
  assert.ok(angles[0] > 0 && angles[32] < 0);
  near(angles[0], angles[64]);
});

test('Padlock: the latch retracts before the shackle rises and returns only after it seats', () => {
  const { pose, group, shapes } = assemble(require('../examples/lock.inside.json'));
  const spring = shapes('spring')[0],
    collar = shapes('shackle')[2];
  const leftGuide = shapes('guides')[0];
  const bounds = (o) => new T.Box3().setFromObject(o, true);
  for (let n = 0; n <= 100; n++) {
    pose(n / 100);
    near(group.latch.position.x, group.button.position.x);
    if (group.shackle.position.y > 0) near(group.latch.position.x, -0.417);
    assert.ok(bounds(collar).max.y < bounds(leftGuide).min.y);
    const seat = spring.localToWorld(new T.Vector3(0, 0.909 / 2, 0));
    near(seat.y, bounds(collar).min.y);
  }
  pose(0.5);
  assert.ok(bounds(shapes('shackle').at(-1)).min.y > bounds(leftGuide).max.y);
  pose(1);
  near(group.shackle.position.y, 0);
  near(group.latch.position.x, 0);
});
