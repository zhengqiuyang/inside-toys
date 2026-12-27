'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const switches = require('../examples/switches.inside.json');

function assembly() {
  const model = create(T, switches);
  const groups = new Map(model.parts.map(({ id, group }) => [id, group]));
  function shapes(id) {
    const meshes = [];
    groups.get(id).traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
    return switches.parts.find((p) => p.id === id).shapes.map((s, i) => ({ ...s, mesh: meshes[i] }));
  }
  function pose(phase = 0, levels, cut = 0) {
    model.update({ phase, cut, tactile: { levels } });
    model.root.updateMatrixWorld(true);
  }
  pose();
  return { groups, shapes, pose, root: model.root };
}
const channels = [1, 2, 3, 4];
const centre = (mesh) => mesh.getWorldPosition(new T.Vector3());
function near(actual, expected, label) {
  assert.ok(Math.abs(actual - expected) < 2e-6, label + ' ' + actual + ' vs ' + expected);
}

test('Toggle bank: shafts stay in their bores and the short arms meet only one tab at either stop', () => {
  const { groups, shapes, pose } = assembly();
  const shafts = shapes('pins').filter((s) => s.type === 'cylinder');
  const pads = shapes('contacts').map((s) => new T.Box3().setFromObject(s.mesh, true));
  assert.equal(shafts.length, 4);
  assert.equal(pads.length, 8);
  const parts = channels.map((i) => {
    const arm = shapes('lever-' + i),
      group = groups.get('lever-' + i);
    const shaft = shafts.find((s) => s.at[0] === group.position.x);
    const barrel = arm.find((s) => s.type === 'tube');
    assert.ok(shaft.radius < barrel.inner && shaft.height > barrel.height);
    const tabs = pads
      .filter((b) => b.min.x < group.position.x && b.max.x > group.position.x)
      .sort((a, b) => a.min.y - b.min.y);
    assert.equal(tabs.length, 2);
    return { shaft, barrel, tabs, ball: arm.find((s) => s.type === 'sphere') };
  });
  for (let n = 0; n <= 160; n++) {
    const t = n / 160;
    pose(t);
    for (const { shaft, barrel, tabs, ball } of parts) {
      near(centre(shaft.mesh).distanceTo(centre(barrel.mesh)), 0, 'pin offset');
      const axis = (mesh) => new T.Vector3(0, 1, 0).transformDirection(mesh.matrixWorld);
      near(axis(shaft.mesh).dot(axis(barrel.mesh)), 1, 'axis alignment');
      const gaps = tabs.map((b) => b.distanceToPoint(centre(ball.mesh)) - ball.radius);
      assert.ok(Math.min(...gaps) > -2e-6, 'contact penetrated a tab');
      assert.ok(Math.max(...gaps) > 0.4, 'both contacts closed');
      if (t === 0 || t === 1) near(gaps[0], 0, 'lower tab');
      if (t >= 0.4 && t <= 0.6) near(gaps[1], 0, 'upper tab');
      if (t === 0.25 || t === 0.75)
        assert.ok(Math.min(...gaps) > 0.25, 'neither tab should touch mid-stroke');
    }
  }
});

test('Toggle bank: all 16 combinations have independent positions and visible matching lamps', () => {
  const { groups, shapes, pose, root } = assembly();
  const ray = new T.Raycaster();
  const views = [new T.Vector3(0, 0, 1), new T.Vector3(...switches.view).normalize()];
  const toggles = channels.map((i) => {
    const lever = groups.get('lever-' + i);
    const lamp = groups.get('lamp-' + i);
    const [off, on] = shapes('lamp-' + i);
    assert.notEqual(off.color, on.color);
    return { lever, lamp, off, on };
  });
  for (let mask = 0; mask < 16; mask++) {
    const levels = new Map();
    for (const i of channels) {
      const t = mask & (1 << (i - 1)) ? 0.5 : 0;
      levels.set('lever-' + i, t);
      levels.set('lamp-' + i, t);
    }
    pose(0, levels);
    for (const [n, { lever, lamp, off, on }] of toggles.entries()) {
      const down = Boolean(mask & (1 << n));
      const cap = lever.localToWorld(new T.Vector3(0, 0, 1.01));
      near(lamp.position.x, lever.position.x, 'channel alignment');
      assert.equal(cap.y < lever.position.y, down);
      for (const view of views) {
        function first(target) {
          ray.set(target.clone().addScaledVector(view, 10), view.clone().negate());
          return ray.intersectObject(root)[0].object;
        }
        assert.ok(first(cap).parent.parent === lever, 'unobstructed cap');
        assert.ok(
          first(lamp.position) === (down ? on : off).mesh,
          'wrong lamp face for channel ' + (n + 1)
        );
      }
    }
  }
});

test('Toggle bank: each channel stays clear of its neighbours, and the cutaway exposes the contacts', () => {
  const { groups, pose } = assembly();
  const widths = channels.map((i) => new T.Box3().setFromObject(groups.get('lever-' + i), true));
  for (let i = 1; i < widths.length; i++) {
    // Rotation about X leaves the bounds along the pin unchanged throughout the stroke.
    assert.ok(widths[i - 1].max.x < widths[i].min.x);
  }
  pose(0.5, undefined, 1);
  for (const id of ['panel', 'body', 'collars']) assert.equal(groups.get(id).visible, false);
  for (const id of ['pins', 'board', 'contacts', 'lever-1', 'lamp-4'])
    assert.equal(groups.get(id).visible, true);
});
