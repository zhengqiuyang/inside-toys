'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const fan = require('../examples/fan.inside.json');

const leaves = fan.parts
  .filter((p) => p.id.startsWith('leaf-'))
  .sort((a, b) => a.id.localeCompare(b.id));
const origin = (obj) => new T.Vector3().setFromMatrixPosition(obj.matrixWorld);
const bounds = (obj) => new T.Box3().setFromObject(obj, true);

function deck() {
  const model = create(T, fan);
  const meshes = {};
  for (const { id, group } of model.parts) {
    meshes[id] = [];
    group.traverse((o) => {
      if (o.isMesh) meshes[id].push(o);
    });
  }
  function pose(phase) {
    model.update({ phase });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { meshes, pose, root: model.root };
}

test('Fan: all twelve punched cards clear the pin and stay in separate layers both ways', () => {
  assert.equal(fan.motion, 'slide');
  assert.equal(leaves.length, 12);
  const { meshes, pose } = deck();
  const pin = fan.parts.find((p) => p.id === 'pin').shapes[0];
  const axis = origin(meshes.pin[0]);
  const shaft = bounds(meshes.pin[0]);
  const washer = bounds(meshes.washer[0]);
  const flange = bounds(meshes.pin[1]);
  let ceiling = Infinity;
  for (const { id, shapes } of leaves) {
    // Each card is cut as two half profiles. Check the edges between the
    // vertices as well: the bore is a polygon around a round pin.
    for (const { points } of shapes.slice(0, 2)) {
      for (let i = 0; i < points.length; i++) {
        const a = new T.Vector2(...points[i]);
        const b = new T.Vector2(...points[(i + 1) % points.length]);
        const d = b.sub(a);
        const t = T.MathUtils.clamp(-a.dot(d) / d.lengthSq(), 0, 1);
        assert.ok(a.addScaledVector(d, t).length() > pin.radius, id + ' bore');
      }
    }
    const paper = bounds(meshes[id][0]);
    assert.ok(paper.min.z > flange.max.z && paper.max.z < washer.min.z);
    assert.ok(paper.min.z >= shaft.min.z && paper.max.z <= shaft.max.z);
    // Include the printed numbers, index tabs and ink on the reverse.
    const layer = bounds(meshes[id][0].parent);
    assert.ok(layer.max.z < ceiling, id + ' overlaps the card above');
    ceiling = layer.min.z;
  }
  const normal = new T.Vector3(0, 0, 1);
  const rotation = new T.Quaternion();
  const actual = new T.Quaternion();
  for (let step = 0; step <= 512; step++) {
    const phase = 1 - Math.abs(step - 256) / 256;
    pose(phase);
    assert.ok(origin(meshes.pin[0]).distanceTo(axis) < 1e-6);
    for (const [i, { id, at }] of leaves.entries()) {
      // Even angular spacing over the full 136.4° arc.
      rotation.setFromAxisAngle(normal, T.MathUtils.degToRad((5.5 - i) * 12.4 * phase));
      for (const half of meshes[id].slice(0, 2)) {
        const center = origin(half);
        assert.ok(Math.hypot(center.x - axis.x, center.y - axis.y) < 1e-6, id + ' off pin');
        assert.equal(center.z, at[2]);
        // The paper stays flat and the two halves turn as one about the bore.
        assert.ok(half.getWorldQuaternion(actual).angleTo(rotation) < 1e-6);
      }
    }
  }
});

test('Fan: the folded tabs and open card numbers are visible from the default camera', () => {
  const { meshes, pose, root } = deck();
  const ray = new T.Raycaster();
  ray.ray.direction.fromArray(fan.view).normalize();
  for (const phase of [0, 0.5, 0.75, 1]) {
    pose(phase);
    for (const { id } of leaves) {
      const card = meshes[id];
      // 01 stays on the cover. The other eleven have a second pair of digits on the left.
      const digits = phase === 0 && id !== 'leaf-01' ? card.slice(-3, -1) : card.slice(6, 8);
      for (const digit of digits) {
        const { min, max } = new T.Box3().setFromBufferAttribute(digit.geometry.attributes.position);
        for (const x of [min.x, max.x]) {
          for (const y of [min.y, max.y]) {
            ray.ray.origin.set(x, y, max.z).applyMatrix4(digit.matrixWorld);
            ray.ray.origin.addScaledVector(ray.ray.direction, 0.0001);
            const hit = ray.intersectObject(root, true)[0];
            assert.ok(!hit, id + ' obscured at ' + phase);
          }
        }
      }
    }
  }
});
