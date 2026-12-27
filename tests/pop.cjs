'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const pop = require('../examples/pop.inside.json');

function assembly() {
  const model = create(T, pop);
  const domes = model.parts.filter(({ id }) => id.startsWith('pop-'));
  const fixed = model.parts.filter((part) => !domes.includes(part));
  function pose(phase, cut = 0) {
    model.update({ phase, cut });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { domes, fixed, pose };
}

function near(value, expected, id) {
  assert.ok(Math.abs(value - expected) < 0.000002, id + ': ' + value + ' vs ' + expected);
}

test('Bubble board: all sixteen domes invert in place and return to their seats', () => {
  assert.equal(pop.motion, 'press');
  const { domes, fixed, pose } = assembly();
  assert.equal(domes.length, 16);
  const stationary = fixed.map(({ group }) => group.matrixWorld.clone());
  for (const [i, { id, group }] of domes.entries()) {
    assert.equal(id, 'pop-' + String(i + 1).padStart(2, '0'));
    near(group.position.x, ((i % 4) - 1.5) * 1.38, id);
    near(group.position.y, (1.5 - Math.floor(i / 4)) * 1.38, id);
  }
  const seats = domes.map(({ group }) => group.position.clone());
  // Include the instants before and after each snap, even on a sparse timeline.
  const phases = new Set(Array.from({ length: 129 }, (_, i) => i / 128));
  for (const part of pop.parts) for (const { t } of part.frames || []) phases.add(t);
  for (const t of phases) {
    pose(t);
    for (const [i, { id, group }] of fixed.entries()) {
      assert.ok(stationary[i].equals(group.matrixWorld), id);
    }
    for (const [i, { id, group }] of domes.entries()) {
      near(group.position.distanceTo(seats[i]), 0, id);
      near(group.scale.x, 1, id);
      near(group.scale.y, 1, id);
      const axis = new T.Vector3(0, 0, 1).applyQuaternion(group.quaternion);
      near(axis.z, t > 0.25 && t <= 0.75 ? -1 : 1, id);
      assert.ok(group.scale.z > 0 && group.scale.z <= 1.03);
      if (t === 0.25 || t === 0.75) assert.ok(group.scale.z <= 0.02);
      if (t === 0 || t === 0.5 || t === 1) near(group.scale.z, 1, id);
    }
  }
});

test('Bubble board: each dome has a hollow back and can be picked from either side', () => {
  const { domes, fixed, pose } = assembly();
  const frame = fixed.map(({ group }) => group);
  for (const phase of [0, 0.25, 0.5, 0.75, 1]) {
    pose(phase);
    for (const { id, group } of domes) {
      const { x, y } = group.position;
      for (const face of [1, -1]) {
        const ray = new T.Raycaster(
          new T.Vector3(x + 0.03, y + 0.02, 2 * face),
          new T.Vector3(0, 0, -face)
        );
        assert.equal(ray.intersectObjects(frame).length, 0, id + ' blocked');
        const [hit] = ray.intersectObject(group);
        assert.ok(hit, id + ' missed');
        if (phase === 0.25 || phase === 0.75) {
          assert.ok(Math.abs(hit.point.z) < 0.01);
        } else {
          const sign = phase === 0.5 ? -1 : 1;
          const height = face === sign ? 0.445 : 0.405;
          assert.ok(Math.abs(hit.point.z - sign * height) < 0.003, id);
        }
      }
    }
  }
});

test('Bubble board: each lip joins a dome to an open bore and survives the cutaway', () => {
  const { domes, fixed, pose } = assembly();
  const lips = fixed.filter(({ id }) => id.startsWith('lip-')).map(({ group }) => group);
  const plates = fixed.filter(({ id }) => ['upper', 'lower'].includes(id)).map(({ group }) => group);
  assert.equal(lips.length, 4);
  assert.equal(plates.length, 2);
  for (const { id, group } of domes) {
    const { x, y } = group.position;
    for (let n = 0; n < 8; n++) {
      const angle = ((n + 0.5) * Math.PI) / 4;
      function hits(radius, groups) {
        const origin = new T.Vector3(x + radius * Math.cos(angle), y + radius * Math.sin(angle), 2);
        const ray = new T.Raycaster(origin, new T.Vector3(0, 0, -1));
        return ray.intersectObjects(groups).length > 0;
      }
      assert.ok(hits(0.537, [group]) && hits(0.537, lips), id + ' detached');
      assert.ok(hits(0.63, lips) && !hits(0.63, plates), id + ' blocked');
      assert.ok(!hits(0.634, lips) && hits(0.634, plates), id + ' gap');
    }
  }
  pose(0.5, 1);
  assert.ok(plates.every((plate) => !plate.visible));
  assert.ok(lips.every((lip) => lip.visible) && domes.every(({ group }) => group.visible));
});
