'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const raw = require('../examples/mokugyo.inside.json');

function assembly() {
  const model = create(T, raw);
  const groups = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  const shapes = Object.fromEntries(
    model.parts.map((p) => [p.id, p.group.children[0].children.filter((o) => o.isMesh)])
  );
  function pose(phase, cut = 0, spread = 0) {
    model.update({ phase, cut, spread });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { groups, shapes, pose };
}
const near = (a, b, where) =>
  assert.ok(Math.abs(a - b) < 0.00001, where + ' (' + a + ' vs ' + b + ')');

test('Wooden fish: the head strikes the highest point once, then clears the shell', () => {
  assert.equal(raw.motion, 'press');
  const { groups, shapes, pose } = assembly();
  const head = shapes.mallet[0];
  const radius = head.geometry.parameters.radius;
  const grip = groups.mallet.position.clone();
  const origin = head.getWorldPosition(new T.Vector3());
  const crest = new T.Box3().setFromObject(groups.body, true).max.y;
  const center = new T.Vector3();
  const ray = new T.Raycaster();
  let hits = 0;
  for (let i = 0; i <= 128; i++) {
    pose(i / 128);
    head.getWorldPosition(center);
    near(grip.distanceTo(groups.mallet.position), 0, 'fixed grip');
    near(grip.distanceTo(center), grip.distanceTo(origin), 'mallet length');
    const movement = groups.body.position.y - raw.parts.find((p) => p.id === 'body').at[1];
    const gap = center.y - radius - crest - movement;
    assert.ok(gap > -0.00001, 'mallet passed through the dome');
    if (gap < 0.00001) {
      hits++;
      assert.equal(i, 64);
      ray.set(center, new T.Vector3(0, -1, 0));
      const contact = ray.intersectObject(groups.body)[0];
      near(contact.distance, radius, 'head touches the rendered surface');
      near(contact.point.x, groups.body.position.x, 'central impact');
    }
  }
  assert.equal(hits, 1);
  near(center.distanceTo(origin), 0, 'home position');
});

test('Wooden fish: the pad stays planted and compresses with the wooden shell', () => {
  const { groups, shapes, pose } = assembly();
  const point = new T.Vector3();
  shapes.cushion[0].geometry.computeBoundingBox();
  const bottom = shapes.cushion[0].geometry.boundingBox;
  const floor = shapes.cushion[0].localToWorld(point.set(0, bottom.min.y, 0)).y;
  shapes.belly[0].geometry.computeBoundingBox();
  const base = shapes.belly[0].geometry.boundingBox.min.y;
  const start = groups.body.position.y;
  for (let i = 128; i >= 0; i--) {
    pose(i / 128);
    near(shapes.cushion[0].localToWorld(point.set(0, bottom.min.y, 0)).y, floor, 'fixed floor');
    const seat = shapes.cushion[0].localToWorld(point.set(0, 0, 0)).y;
    near(shapes.belly[0].localToWorld(point.set(0, base, 0)).y, seat, 'supported belly');
    for (const id of ['slot', 'belly', 'handle'])
      near(groups[id].position.y, groups.body.position.y, 'rigid ' + id);
    if (i === 64) {
      assert.ok(groups.cushion.scale.y < 1);
      assert.ok(groups.body.position.y < start);
    }
  }
  near(groups.cushion.scale.y, 1, 'pad recovered');
});

test('Wooden fish: the dark slot sits between the carved lips and cutaway opens the dome', () => {
  const { groups, shapes, pose } = assembly();
  const front = new T.Vector3(0, 0, -1),
    ray = new T.Raycaster();
  for (const phase of [0, 0.5, 1]) {
    pose(phase);
    const { x, y } = groups.body.position;
    for (const dx of [-0.89, 0, 0.89]) {
      ray.set(new T.Vector3(x + dx, y - 0.044, 4), front);
      assert.equal(ray.intersectObject(groups.slot)[0].object, shapes.slot[1]);
      assert.equal(ray.intersectObject(groups.body).length, 0);
      assert.equal(ray.intersectObject(groups.belly).length, 0);
      for (const [id, dy] of [
        ['body', 0.09],
        ['belly', -0.205],
      ]) {
        ray.set(new T.Vector3(x + dx, y + dy, 4), front);
        assert.ok(ray.intersectObject(groups[id]).length > 0, 'solid lip ' + id);
      }
    }
  }
  pose(0.5, 1);
  assert.ok(!groups.body.visible && groups.belly.visible && groups.slot.visible);
  pose(0.5, 0, 1);
  assert.ok(groups.body.visible);
  assert.ok(groups.body.position.distanceTo(groups.belly.position) > 1);
});
