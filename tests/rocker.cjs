// Run offline with node --test tests/rocker.cjs.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { root, parts, update } = require('../rocker.js')(T);
const [rocker, pivot, spring, plunger, bridge, common, contacts, housing] = parts.map((p) => p.group);
const close = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' != ' + b);
const world = (o) => o.getWorldPosition(new T.Vector3());
const local = (group, o) => group.worldToLocal(world(o));
const get = (name) => root.getObjectByName(name);
const radius = (o) => o.geometry.parameters.radius;
const left = get('Left rivet'),
  right = get('Right rivet');
const a = get('Left pad'),
  b = get('Right pad');
const shoe = get('Ball-ended shoe'),
  wire = get('Compression spring');
const springLength = () => world(get('Upper end')).distanceTo(world(get('Lower end')));

function gap(rivet, pad) {
  const centre = world(rivet),
    target = world(pad);
  const top = target.y + pad.geometry.parameters.height / 2;
  const clearance = centre.y - radius(rivet) - top;
  if (clearance < 1e-7) close(centre.x, target.x);
  return clearance;
}

test('Both ends of the blade lift clear between the two maintained positions', () => {
  assert.deepEqual(
    parts.map((p) => p.id),
    ['rocker', 'pivot', 'spring', 'plunger', 'bridge', 'common', 'contacts', 'housing']
  );
  const transitions = [];
  for (let i = 0; i <= 1000; i++) {
    const phase = i / 1000;
    update({ phase, cut: 1 });
    const ga = gap(left, a),
      gb = gap(right, b);
    assert.ok(Math.min(ga, gb) > -1e-7);
    assert.ok(Math.max(ga, gb) > 0.58);
    const closed = ga < 1e-7 ? 'left' : gb < 1e-7 ? 'right' : 'open';
    if (transitions.at(-1)?.closed !== closed) transitions.push({ closed, phase });
    close(world(get('Fulcrum')).distanceTo(world(bridge)), 0);
    close(world(get('Axle')).distanceTo(world(rocker)), 0);
    for (const fixed of [pivot, common, contacts, housing]) close(fixed.quaternion.w, 1);
  }
  assert.deepEqual(
    transitions.map((x) => x.closed),
    ['right', 'open', 'left', 'open', 'right']
  );
  assert.deepEqual(
    transitions.map((x) => x.phase),
    [0, 0.129, 0.161, 0.629, 0.661]
  );
});

test('The sliding shoe touches the actual blade surface and the coil stays on its seats', () => {
  const g = get('Contact bridge').geometry;
  g.computeBoundingBox();
  const top = g.boundingBox.max.y;
  let minLength = Infinity,
    maxLength = 0;
  for (let i = 0; i <= 500; i++) {
    update({ phase: i / 500 });
    const foot = local(bridge, shoe);
    close(foot.y - radius(shoe), top);
    assert.ok(Math.abs(foot.x) < 1);
    close(local(rocker, shoe).x, 0);
    close(rocker.rotation.z, plunger.rotation.z);
    close(rocker.rotation.z, spring.rotation.z);
    const upper = get('Upper end'),
      lower = get('Lower end');
    const washer = get('Sleeve rim'),
      seat = get('Spring ledge');
    close(local(washer, upper).y + radius(upper), -washer.geometry.parameters.height / 2);
    close(local(seat, lower).y - radius(lower), seat.geometry.parameters.height / 2);
    const length = springLength();
    minLength = Math.min(minLength, length);
    maxLength = Math.max(maxLength, length);
  }
  assert.ok(maxLength - minLength > 0.15);
  assert.ok(minLength > 14 * radius(get('Upper end')));
});

test('Finger pressure and contact transfer have separate timing, and both latches hold', () => {
  for (const shift of [0, 0.5]) {
    const sign = shift === 0 ? 1 : -1;
    update({ phase: shift });
    const rest = rocker.rotation.z * sign;
    update({ phase: shift + 0.125 });
    assert.ok(rocker.rotation.z * sign < 0);
    assert.ok(bridge.rotation.z * sign < 0);
    update({ phase: shift + 0.25 });
    const pressed = rocker.rotation.z * sign;
    assert.ok(pressed < -rest && bridge.rotation.z * sign > 0);
    const locked = bridge.rotation.z;
    for (const t of [0.324, 0.45, 0.5]) {
      update({ phase: shift + t });
      close(rocker.rotation.z * sign, -rest);
      close(bridge.rotation.z, locked);
    }
  }
});

test('The cutaway exposes the entire mechanism and closes with no drift after scrubbing', () => {
  function snapshot() {
    const m = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => m.push(o.visible, ...o.matrixWorld.elements));
    return m.concat(Array.from(wire.geometry.getAttribute('position').array));
  }
  update();
  const before = snapshot();
  const shell = get('Moulded shell').geometry;
  for (const cut of [0.25, 0.5, 0.88, 1]) {
    update({ phase: 0.64, cut, spread: cut });
    const p = shell.getAttribute('position');
    assert.ok(p.array.every(Number.isFinite));
    assert.equal(shell.drawRange.count, shell.index.count);
    for (const { anchor } of parts) assert.ok(world(anchor).toArray().every(Number.isFinite));
  }
  shell.computeBoundingBox();
  close(shell.boundingBox.max.z, 0);
  const bounds = new T.Box3().setFromObject(root, true);
  assert.ok(bounds.max.x - bounds.min.x > 16);
  update({ phase: 1 });
  assert.equal(shell.drawRange.count, shell.groups[2].start);
  assert.deepEqual(snapshot(), before);
});
