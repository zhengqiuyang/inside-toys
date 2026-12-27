'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { create } = require('../skills/inside-explainer/assets/spec.js');
const bird = require('../examples/bird.inside.json');
const wheel = require('../examples/wheel.inside.json');
const bell = require('../examples/bell.inside.json');

const center = (mesh) => new T.Vector3().setFromMatrixPosition(mesh.matrixWorld);
const bounds = (mesh) => new T.Box3().setFromObject(mesh, true);
const distanceXY = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function near(actual, expected, label, tolerance = 1e-6) {
  assert.ok(Math.abs(actual - expected) <= tolerance, label + ': ' + actual + ' ≠ ' + expected);
}

function assembly(data) {
  const model = create(T, data);
  const parts = Object.fromEntries(model.parts.map((p) => [p.id, p.group]));
  // A v1 shape produces one mesh. Keep the source index for dimensions that
  // aren't retained by Three.js (e.g. the bore of an extruded tube).
  const shapes = {};
  for (const part of data.parts) {
    const meshes = [];
    parts[part.id].traverse((o) => {
      if (o.isMesh) meshes.push(o);
    });
    assert.equal(meshes.length, part.shapes.length);
    shapes[part.id] = part.shapes.map((shape, i) => ({ ...shape, mesh: meshes[i] }));
  }
  function pose(phase, spread = 0, cut = 0) {
    model.update({ phase, spread, cut });
    model.root.updateMatrixWorld(true);
  }
  // Sample the actual playback path between the 32 animation intervals.
  function cycle(inspect) {
    for (let i = 0; i <= 1024; i++) {
      pose(i / 1024);
      inspect(i / 1024);
    }
  }
  pose(0);
  return { parts, shapes, pose, cycle };
}

test('Bird: the follower stays on the cam and the beak touches the cap once', () => {
  assert.equal(bird.motion, 'turn');
  const { shapes, cycle } = assembly(bird);
  const cam = shapes.eccentric[0].mesh;
  const shaft = shapes.handle[0].mesh;
  const shoe = shapes.follower[0];
  const roller = shapes.follower[5];
  const beak = shapes.bird[4].mesh;
  const rail = shapes.bird[6];
  const cap = shapes.cap[5].mesh;
  const contacts = [];
  let lowest = Infinity;
  let highest = -Infinity;

  cycle((phase) => {
    const axle = center(shaft);
    const disk = center(cam);
    const foot = center(shoe.mesh);
    near(distanceXY(disk, axle), 0.32, 'cam offset');
    near(foot.x, axle.x, 'follower axis');
    lowest = Math.min(lowest, foot.y);
    highest = Math.max(highest, foot.y);

    // Allow for both the faceted cam and linear interpolation of the follower.
    assert.ok(Math.abs(foot.x - disk.x) < shoe.size[0] / 2 - shoe.round, 'cam missed shoe');
    near(bounds(cam).max.y, bounds(shoe.mesh).min.y, 'cam to shoe', 0.0021);
    const bearing = rail.mesh.worldToLocal(center(roller.mesh));
    assert.ok(Math.abs(bearing.x) < rail.size[0] / 2, 'roller ran off the rail');
    near(bearing.y + roller.radius, -rail.size[1] / 2, 'roller to rail', 0.00035);

    const tip = bounds(beak).min;
    const gap = tip.y - bounds(cap).max.y;
    assert.ok(gap > -1e-6, 'beak through cap at ' + phase);
    if (gap < 1e-6) {
      near(tip.x, center(cap).x, 'beak alignment');
      contacts.push(phase);
    }
  });
  near(highest - lowest, 0.64, 'follower travel');
  assert.deepEqual(contacts, [0.5]);
});

test('Wheel: all eight upright cabins ride their own pins and clear the base', () => {
  assert.equal(wheel.motion, 'turn');
  const { parts, shapes, cycle } = assembly(wheel);
  const axle = center(shapes.axle[0].mesh);
  const base = new T.Box3().setFromObject(parts.base);
  const depth = shapes['cabin-1'][0].height;
  const pins = shapes.rim.filter((s) => s.type === 'cylinder' && s.height > depth);
  const sockets = shapes['front-rim'].filter((s) => s.type === 'lathe');
  assert.equal(pins.length, 8);
  assert.equal(sockets.length, 8);
  // Cabins are numbered clockwise from the top, pin arrays counterclockwise from +X.
  const cabins = Array.from({ length: 8 }, (_, i) => {
    const id = 'cabin-' + (i + 1);
    const slot = (2 - i + 8) % 8;
    return { id, sleeve: shapes[id][0], pin: pins[slot], socket: sockets[slot] };
  });

  cycle((phase) => {
    const angle = 2 * Math.PI * phase;
    for (const id of ['crank', 'axle', 'rim', 'front-rim']) {
      near(parts[id].rotation.z, angle, id + ' rotation');
    }
    const boxes = [];
    for (const { id, sleeve, pin, socket } of cabins) {
      const pivot = center(pin.mesh);
      const bore = center(sleeve.mesh);
      near(distanceXY(pivot, axle), 2.56, id + ' orbit');
      near(distanceXY(pivot, center(socket.mesh)), 0, id + ' socket');
      // Interpolated cabins follow short chords; pins follow true arcs.
      assert.ok(distanceXY(bore, pivot) + pin.radius < sleeve.inner, id + ' pin binds at ' + phase);
      assert.ok(Math.abs(bore.z - pivot.z) + sleeve.height / 2 < pin.height / 2, id + ' off pin');
      const up = new T.Vector3(0, 1, 0).transformDirection(parts[id].matrixWorld);
      near(up.y, 1, id + ' tilt');
      const box = new T.Box3().setFromObject(parts[id]);
      assert.ok(box.min.y > base.max.y, id + ' hit base at ' + phase);
      for (const other of boxes) assert.ok(!box.intersectsBox(other), id + ' hit another cabin');
      boxes.push(box);
    }
  });
});

test('Bell: the yoke drives one strike and both ends of the spring stay seated', () => {
  assert.equal(bell.motion, 'press');
  const { shapes, cycle } = assembly(bell);
  const [upper, lower, left, right] = shapes.plunger.slice(8).map((s) => s.mesh);
  const pin = shapes.hammer[4];
  const hub = shapes.hammer[7].mesh;
  const head = shapes.hammer[8];
  const rim = shapes.rim[0];
  const spring = shapes.spring[0];
  // Include both half-wire diameters before applying the live compression.
  const half = spring.height / 2 + spring.wire;
  const end = (y) => spring.mesh.localToWorld(new T.Vector3(0, y, 0)).y;
  let previous = Infinity;

  cycle((phase) => {
    near(distanceXY(center(hub), center(shapes.stand[9].mesh)), 0, 'hammer pivot');
    const roller = center(pin.mesh);
    near(roller.y + pin.radius, bounds(upper).min.y, 'upper yoke', 0.00018);
    near(roller.y - pin.radius, bounds(lower).max.y, 'lower yoke', 0.00018);
    assert.ok(roller.x - pin.radius > bounds(left).max.x, 'pin hit left stop');
    assert.ok(roller.x + pin.radius < bounds(right).min.x, 'pin hit right stop');

    near(end(-half), bounds(shapes.stand[3].mesh).max.y, 'fixed spring seat');
    near(end(half), bounds(shapes.plunger[5].mesh).min.y, 'moving spring seat');

    // Distance from the hammer centre to the circular centreline of the strike ring.
    const p = rim.mesh.worldToLocal(center(head.mesh));
    const gap = Math.hypot(Math.hypot(p.x, p.z) - rim.radius, p.y) - rim.wire - head.radius;
    if (phase === 0.5) near(gap, 0, 'strike');
    else assert.ok(gap > 0, 'unexpected contact at ' + phase);
    assert.ok(phase <= 0.5 ? gap < previous : gap > previous, 'reversed at ' + phase);
    previous = gap;
  });
});

test('Each toy can be cut away, separated and returned to its starting pose', () => {
  for (const data of [bird, wheel, bell]) {
    const { parts, pose } = assembly(data);
    const initial = Object.values(parts).map((group) => group.matrixWorld.clone());
    pose(0.5, 0, 1);
    for (const part of data.parts) assert.equal(parts[part.id].visible, !part.shell, part.id);
    pose(0, 1);
    for (const [i, part] of data.parts.entries()) {
      const start = new T.Vector3().setFromMatrixPosition(initial[i]);
      const delta = center(parts[part.id]).sub(start);
      near(delta.distanceTo(new T.Vector3(...(part.explode || []))), 0, part.id + ' separation');
    }
    pose(1);
    for (const [i, part] of data.parts.entries()) {
      assert.ok(parts[part.id].visible);
      parts[part.id].matrixWorld.elements.forEach((x, n) => {
        near(x, initial[i].elements[n], data.id + '/' + part.id + ' loop');
      });
    }
  }
});
