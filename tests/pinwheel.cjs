'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const wheel = require('../examples/pinwheel.inside.json');

const blades = ['blade-1', 'blade-2', 'blade-3', 'blade-4'];
const moving = [...blades, 'rotor'];
const hub = new T.Vector3(0, 0.95, 0);

function assembly() {
  const model = create(T, wheel);
  const groups = Object.fromEntries(model.parts.map(({ id, group }) => [id, group]));
  function pose(phase, spread = 0, cut = 0) {
    model.update({ phase, spread, cut });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { groups, pose };
}

function near(a, b, message) {
  assert.ok(Math.abs(a - b) < 2e-6, message + ' (' + a + ' vs ' + b + ')');
}

test('Pinwheel: the wheel turns clockwise around an off-centre stationary pin', () => {
  assert.equal(wheel.motion, 'turn');
  const { groups, pose } = assembly();
  const fixed = ['stick', 'axle', 'cap', 'spacer'].map((id) => [id, groups[id].matrixWorld.clone()]);
  const rest = Object.fromEntries(moving.map((id) => [id, groups[id].rotation.z]));
  const ray = new T.Raycaster();
  for (let i = 0; i <= 96; i++) {
    const phase = i / 96;
    pose(phase);
    for (const [id, matrix] of fixed) assert.ok(matrix.equals(groups[id].matrixWorld), id);
    for (const id of moving) {
      near(groups[id].position.distanceTo(hub), 0, id + ' pivot');
      near(groups[id].rotation.z - rest[id], -2 * Math.PI * phase, id + ' travel');
    }
    for (const [index, id] of blades.entries()) {
      near(rest[id] - rest[blades[0]], (-index * Math.PI) / 2, 'blade spacing');
      const point = groups[id].localToWorld(new T.Vector3(0.36, 1.85, 3));
      ray.set(point, new T.Vector3(0, 0, -1));
      const [hit] = ray.intersectObject(groups[id]);
      assert.ok(hit && hit.point.z > -0.25, 'blade stays pickable');
    }
  }
  pose(0.125, 0, 1);
  assert.ok(!groups.cap.visible && groups.axle.visible && groups.rotor.visible);
});

test('Pinwheel: each folded sheet touches both washers and the stick clears the paper', () => {
  const { groups } = assembly();
  const shapes = (id) => wheel.parts.find((part) => part.id === id).shapes;
  const [back, sleeve, front] = shapes('rotor');
  const [pin] = shapes('axle');
  const [bead] = shapes('spacer');
  const [handle] = shapes('stick');
  const low = (s) => s.at[2] - s.height / 2;
  const high = (s) => s.at[2] + s.height / 2;
  for (const bore of [back, sleeve, front, handle, bead]) assert.ok(pin.radius < bore.inner);
  assert.ok(high(handle) < low(bead) && high(bead) < low(back));
  assert.ok(high(front) < low(shapes('cap')[0]));
  near(high(pin), low(shapes('cap')[0]), 'pin head contact');
  const ray = new T.Raycaster();
  for (const id of blades) {
    // Shoot through the two ends of the sheet, then through the air pocket.
    for (const [x, y] of [
      [0.22, 0.124],
      [0.93, 0.34],
    ]) {
      const start = groups[id].localToWorld(new T.Vector3(x, y, 2));
      ray.set(start, new T.Vector3(0, 0, -1));
      const hits = ray.intersectObject(groups[id]);
      assert.equal(hits.length, 2);
      if (x < front.radius) {
        near(hits[0].point.z, low(front), 'under the front washer');
        start.z = -2;
        ray.set(start, new T.Vector3(0, 0, 1));
        near(ray.intersectObject(groups[id])[0].point.z, high(back), 'on the rear washer');
      } else assert.ok(hits[0].point.z - hits[1].point.z > 0.65, 'open fold');
    }
    const box = new T.Box3().setFromObject(groups[id], true);
    assert.ok(box.min.z > high(bead));
  }
});

test('Pinwheel: any viewing angle and blade position fit the assembled and exploded frames', () => {
  const { groups, pose } = assembly();
  const point = new T.Vector3();
  for (const spread of [0, 1]) {
    pose(0, spread);
    const radius = (spread ? wheel.expandedSpan : wheel.span) / 2;
    for (const [id, group] of Object.entries(groups)) {
      let reach = 0;
      group.traverse((mesh) => {
        if (!mesh.isMesh) return;
        const positions = mesh.geometry.attributes.position;
        for (let i = 0; i < positions.count; i++) {
          point.fromBufferAttribute(positions, i).applyMatrix4(mesh.matrixWorld);
          if (moving.includes(id)) {
            // Maximum distance occurs as the turning vertex points away from the frame centre.
            const { x, y } = group.position;
            const radial = Math.hypot(x, y) + Math.hypot(point.x - x, point.y - y);
            reach = Math.max(reach, Math.hypot(radial, point.z));
          } else reach = Math.max(reach, point.length());
        }
      });
      assert.ok(reach < radius, id + ' clipped at spread ' + spread);
    }
  }
});
