'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const raw = require('../examples/capsule.inside.json');

test('The drum follows the crank, the capsule settles in the cup and the next cycle begins above the axle', () => {
  const model = create(T, raw);
  const { prize, crank, rotor } = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  for (let k = 0; k <= 100; k++) {
    model.update({ phase: k / 100 });
    assert(Math.abs(crank.rotation.z - rotor.rotation.z) < 1e-7);
    if (k === 0 || k === 100) assert(prize.position.y > rotor.position.y);
    if (k === 90) {
      const r = raw.parts.find((p) => p.id === 'prize').shapes[0].radius;
      assert(Math.abs(prize.position.y - r + 2.449) < 1e-5);
      assert(Math.abs(prize.position.z - 1.863) < 0.05);
    }
  }
  assert(Math.abs(crank.rotation.z - 2 * Math.PI) < 1e-6);
});
