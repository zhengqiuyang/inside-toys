// Run offline with node --test tests/pen.cjs.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { root, parts, update } = require('../pen.js')(T);
const close = (a, b, e = 1e-6) => assert.ok(Math.abs(a - b) < e, a + ' != ' + b);
const [nose, spring, refill, barrel, rotor, guide, plunger, clip] = parts.map((p) => p.group);
const wire = spring.getObjectByName('Spring wire').geometry.getAttribute('position');
const ball = refill.getObjectByName('Ball');
const world = (o) => o.getWorldPosition(new T.Vector3());

test('Two button presses index the cam by one slot each and keep the case still', () => {
  assert.deepEqual(
    parts.map((p) => p.id),
    ['nose', 'spring', 'refill', 'barrel', 'rotor', 'guide', 'plunger', 'clip']
  );
  let angle = 0,
    last = 0,
    previous = 0;
  const pitch = Math.PI / 3;
  for (let i = 0; i <= 800; i++) {
    const phase = i / 800;
    update({ phase, cut: 1 });
    const button = -plunger.position.x,
      travel = -refill.position.x;
    for (const g of [nose, barrel, guide, clip]) {
      close(g.position.length(), 0);
      close(g.quaternion.w, 1);
    }
    const now = -rotor.rotation.x,
      step = now - last;
    // The same three lugs can be represented at angles 120 degrees apart.
    const delta = step < -pitch ? step + 2 * pitch : step;
    assert.ok(delta > -1e-8 && delta < 0.02);
    angle += delta;
    last = now;
    assert.ok((i % 400 && i % 400 <= 200 ? button - previous : previous - button) >= -1e-8);
    assert.ok(button <= 0.694 && button >= -1e-8);
    previous = button;
    close(rotor.position.x, refill.position.x);
    if (i % 200 === 0) {
      close(travel, [0, 0.585, 0.32, 0.585, 0][i / 200]);
      if (i % 400 === 0) close(angle, (pitch * i) / 400);
      assert.equal(world(ball).x - 0.046 < -5.94, i !== 0 && i !== 800);
    }
  }
});

test('The wire follows both spring seats without stretching its cross section', () => {
  const center = (i) => {
    const v = new T.Vector3();
    for (let j = 0; j < 9; j++) v.add(new T.Vector3().fromBufferAttribute(wire, 9 * i + j));
    return v.multiplyScalar(1 / 9);
  };
  for (const phase of [0, 0.12, 0.23, 0.25, 0.36, 0.5, 0.61, 0.75, 0.86, 1]) {
    update({ phase });
    close(center(0).x - 0.033, -5.135);
    close(center(wire.count / 9 - 1).x + 0.033, -3.1 + refill.position.x);
    for (let i = 0; i < wire.count / 9; i += 4) {
      const p = center(i);
      close(Math.hypot(p.y, p.z), 0.22);
      for (let j = 0; j < 9; j++)
        close(p.distanceTo(new T.Vector3().fromBufferAttribute(wire, i * 9 + j)), 0.033);
      if (i >= 32) assert.ok(p.x - center(i - 32).x > 0.066);
    }
  }
});

// Weld duplicate coordinates at sharp edges. A closed surface has exactly
// two faces incident to each edge even when a slice has been removed.
test('All cutaway walls have closed rims at partial and full openings', () => {
  const walls = [];
  root.traverse((o) => {
    if (Array.isArray(o.material)) walls.push(o.geometry);
  });
  assert.ok(walls.length >= 10);
  for (const cut of [0, 0.6, 1]) {
    update({ cut });
    for (const g of walls) {
      const p = g.getAttribute('position'),
        indices = g.index.array,
        edges = new Map();
      const keys = Array.from({ length: p.count }, (_, k) =>
        [p.getX(k), p.getY(k), p.getZ(k)].map((v) => Math.round(v * 1e5)).join('/')
      );
      const n = g.drawRange.count;
      assert.equal(n, cut ? indices.length : g.groups[0].count);
      for (let i = 0; i < n; i += 3)
        for (let j = 0; j < 3; j++) {
          const a = keys[indices[i + j]],
            b = keys[indices[i + ((j + 1) % 3)]];
          const id = a < b ? a + '|' + b : b + '|' + a;
          edges.set(id, (edges.get(id) || 0) + 1);
        }
      for (const [edge, count] of edges) assert.equal(count, 2, edge);
    }
  }
});

test('Scrubbing cut, spread and phase leaves no drift in the next loop', () => {
  function frame() {
    const values = [];
    root.updateMatrixWorld(true);
    root.traverse((o) => values.push(...o.matrixWorld.elements));
    return values.concat(Array.from(wire.array));
  }
  update();
  const start = frame();
  update({ phase: 0.793, spread: 1, cut: 1 });
  for (const p of parts) assert.ok(world(p.anchor).toArray().every(Number.isFinite));
  const bounds = new T.Box3().setFromObject(root, true);
  assert.ok(bounds.min.x < -8.9 && bounds.max.x > 8.9);
  update({ phase: 0.241, spread: 0.44, cut: 0.12 });
  update({ phase: 1 });
  assert.deepEqual(frame(), start);
});
