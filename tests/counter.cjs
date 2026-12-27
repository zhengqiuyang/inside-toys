'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const counter = require('../examples/counter.inside.json');

function assembly() {
  const model = create(T, counter);
  const groups = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  function pose(digits, phase = 0, cut = 0) {
    model.update({ phase, cut, tactile: { digits } });
    model.root.updateMatrixWorld(true);
  }
  function shapes(id) {
    const meshes = [];
    groups[id].traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
    return counter.parts.find((p) => p.id === id).shapes.map((s, i) => ({ ...s, mesh: meshes[i] }));
  }
  pose(0);
  return { pose, groups, shapes };
}

function near(value, expected, id) {
  assert.ok(Math.abs(value - expected) < 2e-6, id + ': ' + value + ' vs ' + expected);
}

test('Counter: each numeral faces the window and fits inside it from both viewing angles', () => {
  const { pose, groups, shapes } = assembly();
  const directions = [new T.Vector3(0, 0, 1), new T.Vector3(...counter.view).normalize()];
  const ray = new T.Raycaster();
  for (const id of ['ones', 'tens']) {
    const glyphs = shapes(id).filter((s) => s.type === 'profile' && s.material === 'ivory');
    assert.equal(glyphs.length, 10);
    for (const [digit, { mesh, points }] of glyphs.entries()) {
      pose(digit * 11);
      const normal = mesh.getWorldDirection(new T.Vector3());
      assert.ok(normal.z > 0.98 && normal.y > 0, id + digit + ' faces away');
      // Trace from the viewer to all four corners of the ink bounds.
      const bounds = new T.Box2().setFromPoints(points.map(([x, y]) => new T.Vector2(x, y)));
      for (const dir of directions) {
        for (const x of [bounds.min.x, bounds.max.x]) {
          for (const y of [bounds.min.y, bounds.max.y]) {
            const target = mesh.localToWorld(new T.Vector3(x, y, 0));
            ray.set(target.addScaledVector(dir, 8), dir.clone().negate());
            ray.far = 8;
            assert.equal(ray.intersectObject(groups.panel).length, 0, id + digit + ' clipped');
          }
        }
      }
    }
  }
  pose(85, 0, 1);
  assert.ok(!groups.panel.visible && groups.tens.visible && groups.ones.visible);
});

test('Counter: one tooth per press, carrying only during the 9 to 0 transition', () => {
  const { pose, groups, shapes } = assembly();
  const teeth = shapes('ones').filter((s) => s.type === 'profile' && s.material === 'brass');
  assert.equal(teeth.length, 10);
  const step = 2 * Math.PI / teeth.length;
  for (let n = 0; n < 100; n++) {
    const carry = n % 10 === 9;
    for (const f of [0, 0.25, 0.5, 0.75, 1]) {
      pose((n + f) % 100, f / 2);
      // Compare directions, since the 99 to 00 step may also wrap the angle itself.
      for (const [id, digit] of [['ones', n + f], ['tens', Math.floor(n / 10) + (carry ? f : 0)]]) {
        const actual = groups[id].getWorldDirection(new T.Vector3());
        near(actual.y, -Math.sin(digit * step), id);
        near(actual.z, Math.cos(digit * step), id);
      }
    }
  }
});

test('Counter: the spring stays seated and follows the crossbar as the pawl lifts clear', () => {
  assert.equal(counter.motion, 'press');
  const { pose, groups, shapes } = assembly();
  const [coil] = shapes('spring');
  const bar = shapes('plunger').find((s) => s.type === 'box' && s.at[2] > 0);
  const tip = shapes('pawl').find((s) => s.type === 'profile');
  const point = new T.Vector3(...tip.points.reduce((a, b) => a[1] < b[1] ? a : b), 0);
  const tooth = shapes('ones').find((s) => s.type === 'profile' && s.material === 'brass');
  const flank = new T.Line3(...tooth.points.slice(2).map(([x, y]) => new T.Vector3(x, y, 0)));
  const foot = new T.Vector3(0, -coil.height / 2, 0);
  const head = new T.Vector3(0, coil.height / 2, 0);
  const underside = new T.Vector3(0, -bar.size[1] / 2, 0);
  const bottom = coil.mesh.localToWorld(foot.clone());
  const home = groups.pawl.position.y;
  for (let i = 0; i <= 128; i++) {
    const phase = i / 128;
    pose(Math.min(1, 2 * phase), phase);
    const seat = coil.mesh.localToWorld(foot.clone());
    const top = coil.mesh.localToWorld(head.clone());
    const contact = bar.mesh.localToWorld(underside.clone());
    near(seat.distanceTo(bottom), 0, 'spring seat');
    near(top.y, contact.y, 'spring end');
    near(top.y, groups.pawl.position.y, 'pawl hinge');
    near(home - top.y, 0.36 * (1 - Math.abs(1 - 2 * phase)), 'button travel');
    if (phase <= 0.5) {
      const v = tooth.mesh.worldToLocal(tip.mesh.localToWorld(point.clone()));
      const contact = flank.closestPointToPoint(v, true, new T.Vector3());
      assert.ok(contact.distanceTo(v) < 0.006, 'tip drifted off the driving flank');
    }
    if (phase > 0.6 && phase < 0.95) {
      const tipBounds = new T.Box3().setFromObject(tip.mesh, true);
      assert.ok(tipBounds.min.z > 0.65, 'returning pawl would drive the ratchet backwards');
    }
  }
});
