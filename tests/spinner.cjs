'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const spinner = require('../examples/spinner.inside.json');

function assembly() {
  const model = create(T, spinner);
  const parts = {};
  const shapes = {};
  for (const [i, { id, group }] of model.parts.entries()) {
    parts[id] = group;
    const meshes = [];
    group.traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
    shapes[id] = spinner.parts[i].shapes.map((s, j) => ({ ...s, mesh: meshes[j] }));
  }
  function pose(phase, cut = 0) {
    model.update({ phase, cut });
    model.root.updateMatrixWorld(true);
  }
  pose(0);
  return { parts, shapes, pose };
}

function near(value, expected, message) {
  assert.ok(Math.abs(value - expected) < 0.000002, message + ' (' + value + ')');
}

const center = (shape) => new T.Vector3().setFromMatrixPosition(shape.mesh.matrixWorld);
const bore = (shape) => Math.min(...shape.points.map(([r]) => r));
const rim = (shape) => Math.max(...shape.points.map(([r]) => r));

test('Spinner: all three weights stay balanced and seated going forwards and backwards', () => {
  assert.equal(spinner.motion, 'turn');
  const { parts, shapes, pose } = assembly();
  const seats = shapes.rotor.filter(
    (s) => s.type === 'lathe' && center(s).z === 0 && center(s).length() > 0
  );
  const weights = shapes.weights.filter((s) => s.material === 'brass');
  assert.equal(seats.length, 3);
  assert.equal(weights.length, 3);
  for (const [i, weight] of weights.entries()) {
    assert.deepEqual(weight.points, weights[0].points);
    const clearance = bore(seats[i]) - rim(weight);
    assert.ok(clearance > 0 && clearance < 0.005, 'weight fit');
  }
  const stationary = ['axle', 'cap', 'inner'].map((id) => [id, parts[id].matrixWorld.clone()]);
  const radius = center(weights[0]).length();
  for (let n = -96; n <= 96; n++) {
    const phase = Math.abs(n / 96);
    pose(phase);
    for (const [id, rest] of stationary) assert.ok(rest.equals(parts[id].matrixWorld), id);
    for (const id of ['rotor', 'weights', 'outer']) {
      near(parts[id].rotation.z, -2 * Math.PI * phase, id);
    }
    const balance = new T.Vector3();
    for (const [i, weight] of weights.entries()) {
      const p = center(weight);
      balance.add(p);
      near(p.length(), radius, 'distance to axle');
      near(p.distanceTo(center(seats[i])), 0, 'weight slipped out of its seat');
    }
    near(balance.length(), 0, 'unbalanced rotor');
  }
});

test('Spinner: the axle clears the inner race, and Cutaway reveals the ball track', () => {
  const { parts, shapes, pose } = assembly();
  const [inner, ...balls] = shapes.inner;
  const [outer] = shapes.outer;
  const [socket] = shapes.rotor;
  const [axle] = shapes.axle;
  assert.ok(axle.radius < bore(inner) && rim(outer) < bore(socket));
  assert.equal(balls.length, 9);
  for (const [i, ball] of balls.entries()) {
    const p = center(ball);
    near(p.z, 0, 'ball off centre');
    near(p.length() - ball.radius, rim(inner), 'inner contact');
    near(p.length() + ball.radius, bore(outer), 'outer contact');
    for (const other of balls.slice(0, i)) {
      assert.ok(p.distanceTo(center(other)) > ball.radius + other.radius, 'balls overlap');
    }
  }
  pose(0.25, 1);
  assert.ok(!parts.cap.visible && parts.inner.visible && parts.outer.visible);
  pose(1);
  assert.ok(parts.cap.visible);
});
