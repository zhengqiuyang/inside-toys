'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const clip = require('../examples/binder.inside.json');

const center = (o) => new T.Vector3().setFromMatrixPosition(o.matrixWorld);
const near = (a, b, note) => assert.ok(Math.abs(a - b) < 1e-6, note + ': ' + a + ' ≠ ' + b);

function assembly() {
  const model = create(T, clip);
  function pose(phase, cut = 0, spread = 0) {
    model.update({ phase, spread, cut });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  const groups = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  function shapes(id) {
    const meshes = [];
    groups[id].traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
    return clip.parts.find((p) => p.id === id).shapes.map((s, i) => ({ ...s, mesh: meshes[i] }));
  }
  function side(key) {
    const wire = shapes(key + '-wire').filter((s) => s.type === 'cylinder');
    const pins = wire.filter((s) => s.at[1] === 0);
    const stems = wire.filter((s) => s.height > 3);
    const curls = shapes(key + '-curl').filter((s) => s.type === 'tube');
    for (const pair of [pins, stems, curls]) assert.equal(pair.length, 2);
    return { pins, stems, curls, grip: wire.find((s) => s.at[1] > 6).mesh };
  }
  return { pose, groups, front: side('front'), back: side('back') };
}

test('Binder: the four wire ends stay in their sockets and rock on separate folds', () => {
  const { pose, groups, front, back } = assembly();
  // In side view each wire touches the outside of a rounded fold of radius 0.15.
  const frontFold = center(groups['front-jaw']);
  const backFold = center(groups['back-jaw']);
  assert.ok(frontFold.z > 0 && backFold.z < 0);
  for (let i = 0; i <= 512; i++) {
    pose(i / 512);
    for (const [half, fold] of [[front, frontFold], [back, backFold]]) {
      for (const [index, pin] of half.pins.entries()) {
        const tube = half.curls[index];
        const offset = tube.mesh.worldToLocal(center(pin.mesh));
        assert.ok(Math.abs(offset.y) < tube.height / 2, 'wire end slipped out');
        assert.ok(Math.hypot(offset.x, offset.z) + pin.radius < tube.inner, 'wire binds');

        const arm = half.stems[index];
        const mid = center(arm.mesh);
        const dir = new T.Vector3(0, 1, 0).transformDirection(arm.mesh.matrixWorld);
        const dy = fold.y - mid.y;
        const dz = fold.z - mid.z;
        const d = Math.hypot(dir.y, dir.z);
        const along = (dy * dir.y + dz * dir.z) / (d * d);
        assert.ok(Math.abs(along) < arm.height / 2, 'handle missed the fold');
        near(Math.abs(dy * dir.z - dz * dir.y) / d, 0.15 + arm.radius, 'wire to fold');
      }
    }
  }
});

test('Binder: bringing the handles together opens the jaws, then the spring closes them', () => {
  assert.equal(clip.motion, 'press');
  const { pose, groups, front, back } = assembly();
  const initial = Object.values(groups).map((o) => o.matrixWorld.clone());
  const frontLip = front.curls[0];
  const backLip = back.curls[0];
  let lastGap = -1;
  let lastGrip = Infinity;
  for (let i = 0; i <= 256; i++) {
    pose(i / 256);
    const grip = center(front.grip).z - center(back.grip).z;
    const gap = center(frontLip.mesh).z - center(backLip.mesh).z - frontLip.radius - backLip.radius;
    assert.ok(grip > 0 && gap > -1e-6, 'opposing sides crossed');
    if (i <= 128) assert.ok(grip < lastGrip && gap > lastGap, 'reversed under pressure');
    if (i === 128) assert.ok(gap > 2 && grip < 1, 'insufficient travel');
    if (i === 0 || i === 256) near(gap, 0, 'closed jaws');
    lastGrip = grip;
    lastGap = gap;
  }
  pose(0.5, 1);
  assert.ok(!groups['front-curl'].visible && groups['front-wire'].visible);
  pose(0.5, 0, 1);
  pose(1);
  Object.values(groups).forEach((o, i) => {
    assert.ok(o.visible);
    assert.ok(o.matrixWorld.equals(initial[i]), o.name + ' did not return');
  });
});
