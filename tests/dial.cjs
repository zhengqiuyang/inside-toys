'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const dial = require('../examples/dial.inside.json');

const rad = Math.PI / 180;
const hole = (number) => {
  const angle = (30 * number - 10) * rad;
  return new T.Vector3(2.08 * Math.cos(angle), 2.08 * Math.sin(angle), 0);
};

function assembly() {
  const model = create(T, dial);
  const groups = Object.fromEntries(model.parts.map(({ id, group }) => [id, group]));
  const meshes = {};
  for (const { id, group } of model.parts) {
    meshes[id] = [];
    group.traverse((obj) => {
      if (obj.isMesh) meshes[id].push(obj);
    });
  }
  function pose(phase, cut = 0) {
    model.update({ phase, cut });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { groups, meshes, pose };
}

test('Rotary dial: all ten holes are open, with the fixed digits visible through them', () => {
  const { groups, meshes } = assembly();
  const holes = Array.from({ length: 10 }, (_, i) => hole(i + 1));
  const ray = new T.Raycaster();
  const down = new T.Vector3(0, 0, -1);
  for (const centre of holes) {
    for (let j = 0; j < 12; j++) {
      const angle = (30 * j + 2) * rad;
      const probe = (radius) => {
        const start = new T.Vector3(radius * Math.cos(angle), radius * Math.sin(angle), 1);
        ray.set(start.add(centre), down);
        return ray.intersectObject(groups.finger).length;
      };
      assert.equal(probe(0.39), 0, 'a finger fits inside the hole');
      assert.ok(probe(0.416) > 0, 'the rim surrounds the hole');
    }
  }
  // Project every numeral vertex to the top of the wheel at the initial viewing angle.
  const eye = new T.Vector3(...dial.view);
  const printed = new Set();
  for (const mesh of meshes.digits) {
    const pos = mesh.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const p = new T.Vector3().fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld);
      p.addScaledVector(eye, (0.147 - p.z) / eye.z);
      p.z = 0;
      const index = holes.findIndex((centre) => p.distanceTo(centre) < 0.401);
      assert.notEqual(index, -1, 'a numeral is hidden by the rim');
      printed.add(index);
    }
  }
  assert.equal(printed.size, 10);
});

test('Rotary dial: each digit reaches the same finger stop and retraces its path', () => {
  assert.equal(dial.motion, 'press');
  const { pose, groups } = assembly();
  const fixed = ['body', 'stop', 'plate', 'digits', 'pins'].map((id) => [
    id,
    groups[id].matrixWorld.clone(),
  ]);
  for (let n = 1; n <= 10; n++) {
    for (const t of [n / 20, 1 - n / 20]) {
      pose(t);
      for (const [id, matrix] of fixed) assert.ok(groups[id].matrixWorld.equals(matrix), id);
      for (const id of ['finger', 'badge', 'shaft', 'cam']) {
        const centre = groups[id].localToWorld(hole(n));
        assert.ok(centre.distanceTo(hole(0)) < 1e-6, id + ' travel ' + n);
      }
      // The pad of a finger meets the brass strip just before its rim would.
      const origin = groups.finger.localToWorld(hole(n));
      origin.z = 0.31;
      const ray = new T.Raycaster(origin, new T.Vector3(-Math.sin(23 * rad), -Math.cos(23 * rad), 0));
      const [hit] = ray.intersectObject(groups.stop);
      assert.ok(hit && hit.distance > 0.38 && hit.distance < 0.39);
    }
  }
});

test('Rotary dial: the follower clears the outward stroke and produces ten breaks on return', () => {
  const { groups, meshes, pose } = assembly();
  pose(0, 1);
  assert.ok(!groups.finger.visible && !groups.badge.visible);
  assert.ok(groups.cam.visible && groups.roller.visible && groups.contact.visible);
  const shapes = (id) => dial.parts.find((p) => p.id === id).shapes;
  const cam = shapes('cam');
  const lobes = cam.flatMap((s, i) =>
    s.type === 'profile' ? [{ mesh: meshes.cam[i], points: s.points }] : []
  );
  const roller = meshes.roller[1];
  const radius = shapes('roller')[1].radius;
  const world = (mesh) => mesh.getWorldPosition(new T.Vector3());
  const gap = () => {
    const distance = world(meshes.contact[2]).distanceTo(world(meshes.pins[3]));
    const dz = world(meshes.contact[2]).z - world(meshes.pins[3]).z;
    return (
      Math.sqrt(distance * distance - dz * dz) -
      shapes('contact')[2].radius -
      shapes('pins')[3].radius
    );
  };
  for (let i = 1; i < 100; i++) {
    pose(i / 200);
    assert.ok(Math.abs(gap()) < 1e-6);
    assert.ok(world(roller).z - shapes('roller')[1].height / 2 > cam[0].at[2] + cam[0].height / 2);
  }
  let open = false;
  let count = 0;
  for (let i = 0; i <= 300; i++) {
    pose(0.5 + i / 600);
    const centre = world(roller);
    let separation = Math.hypot(centre.x, centre.y) - cam[0].radius;
    for (const { mesh, points } of lobes) {
      const p = mesh.worldToLocal(centre.clone());
      // Closest point on the actual extruded polygon, in the roller's cross section.
      for (let j = 0; j < points.length; j++) {
        const [x, y] = points[j];
        const [u, v] = points[(j + 1) % points.length];
        const dx = u - x;
        const dy = v - y;
        const t = ((p.x - x) * dx + (p.y - y) * dy) / (dx * dx + dy * dy);
        const f = Math.max(0, Math.min(t, 1));
        separation = Math.min(separation, Math.hypot(p.x - x - f * dx, p.y - y - f * dy));
      }
    }
    assert.ok(separation >= radius && separation < radius + 0.007, 'roller clearance at ' + i);
    const next = gap() > 1e-6;
    if (next && !open) count++;
    open = next;
    assert.equal(open, i % 30 !== 0);
  }
  assert.equal(count, 10);
});
