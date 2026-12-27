// Offline geometry checks. Run from the project root with node --test tests/gears.cjs.
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const THREE = require('../vendor/three.min.js');
const makeGears = require('../gears.js');
const TAU = Math.PI * 2;
const close = (a, b, eps = 1e-7) => assert.ok(Math.abs(a - b) < eps, a + ' != ' + b);
const { root, parts, update } = makeGears(THREE);
const [sun, planets, ring, carrier, output] = parts.map((x) => x.group);
const wheels = planets.children.filter((x) => x.isGroup);
const axes = output.children.filter((x) => x.name === 'Planet journal');
const position = (obj) => obj.getWorldPosition(new THREE.Vector3());

test('Three free planets share the pitch circle and stay on their journals', () => {
  assert.deepEqual(
    parts.map((p) => p.id),
    ['sun', 'planet', 'ring', 'carrier', 'output']
  );
  assert.equal(wheels.length, 3);
  assert.equal(axes.length, 3);
  for (let frame = 0; frame <= 120; frame++) {
    const phase = frame / 120,
      turn = phase * TAU;
    update({ phase });
    close(sun.rotation.z, 4 * turn);
    close(carrier.rotation.z, turn);
    close(output.rotation.z, turn);
    close(ring.rotation.z, 0);
    for (let i = 0; i < 3; i++) {
      const p = position(wheels[i]);
      const axis = position(axes[i]);
      close(p.x, axis.x);
      close(p.y, axis.y);
      close(p.length(), 1.908);
      close(p.distanceTo(position(wheels[(i + 1) % 3])), 1.908 * Math.sqrt(3));
      close(planets.rotation.z + wheels[i].rotation.z, Math.PI / 18 - 2 * turn);
    }
  }
});

// Recover the *rendered* polygon at the start of the flat tooth flank,
// excluding the bevel, bearing seats and mounting holes. No test-only model API.
function profile(mesh, keep) {
  const p = mesh.geometry.getAttribute('position');
  const map = new Map();
  for (let i = 0; i < p.count; i++) {
    if (Math.abs(p.getZ(i)) > 1e-6) continue;
    const x = p.getX(i),
      y = p.getY(i);
    const r = Math.hypot(x, y),
      a = Math.atan2(y, x);
    if (keep(r)) map.set(a, { x, y, a, r });
  }
  const pts = [...map.values()].sort((a, b) => a.a - b.a);
  assert.ok(pts.length > 200);
  const mean = pts.reduce((s, p) => s + p.r, 0) / pts.length;
  const count = pts.filter((p, i) => p.r > mean && pts[(i + 1) % pts.length].r <= mean).length;
  // Ray / line-segment intersection at angle a.
  function radius(a) {
    a = Math.atan2(Math.sin(a), Math.cos(a));
    let lo = 0,
      hi = pts.length;
    while (lo < hi) {
      const m = (lo + hi) >> 1;
      if (pts[m].a < a) lo = m + 1;
      else hi = m;
    }
    const v = pts[(lo + pts.length - 1) % pts.length],
      w = pts[lo % pts.length];
    return (v.x * w.y - w.x * v.y) / (Math.cos(a) * (w.y - v.y) - Math.sin(a) * (w.x - v.x));
  }
  return { pts, count, radius };
}

test('18/18/54 teeth fit with positive flank clearance throughout a mesh cycle', () => {
  const drive = profile(root.getObjectByName('18 sun teeth'), (r) => r > 0.792);
  const planet = profile(root.getObjectByName('18 planet teeth'), (r) => r > 0.792);
  const housing = profile(root.getObjectByName('54 internal teeth'), (r) => r < 3.06);
  assert.deepEqual([drive.count, planet.count, housing.count], [18, 18, 54]);
  // The sun and the fixed ring each advance exactly one tooth relative
  // to a planet every 1/54 turn of the carrier.
  for (let frame = 0; frame <= 60; frame++) {
    update({ phase: frame / 60 / 54 });
    for (const wheel of wheels) {
      const centre = position(wheel);
      const rot = planets.rotation.z + wheel.rotation.z;
      const u = Math.cos(rot),
        v = Math.sin(rot);
      let inner = Infinity,
        outer = Infinity;
      for (let i = 0; i < planet.pts.length; i++) {
        const a = planet.pts[i],
          b = planet.pts[(i + 1) % planet.pts.length];
        // Check each vertex and each midpoint against the mating tooth.
        for (const t of [0, 0.5]) {
          const dx = a.x + (b.x - a.x) * t,
            dy = a.y + (b.y - a.y) * t;
          const x = centre.x + u * dx - v * dy,
            y = centre.y + u * dy + v * dx;
          const angle = Math.atan2(y, x),
            r = Math.hypot(x, y);
          inner = Math.min(inner, r - drive.radius(angle - sun.rotation.z));
          outer = Math.min(outer, housing.radius(angle) - r);
        }
      }
      assert.ok(inner > 0 && inner < 0.035, 'sun clearance: ' + inner);
      assert.ok(outer > 0 && outer < 0.035, 'ring clearance: ' + outer);
    }
  }
});

test('Exploded assemblies separate along Z and reset without drift', () => {
  update();
  const matrices = () => {
    root.updateMatrixWorld(true);
    const all = [];
    root.traverse((o) => all.push(...o.matrixWorld.elements));
    return all;
  };
  const before = matrices();
  update({ phase: 0.264, spread: 1, cut: 0 });
  const layers = [output, ring, planets, sun, carrier].map((item) =>
    new THREE.Box3().setFromObject(item)
  );
  for (let i = 1; i < layers.length; i++) assert.ok(layers[i].min.z > layers[i - 1].max.z);
  update({ cut: 1 });
  assert.equal(carrier.visible, false);
  assert.ok([output, ring, planets, sun].every((item) => item.visible));
  update({ phase: 1 });
  assert.equal(carrier.visible, true);
  matrices().forEach((value, i) => close(value, before[i]));
  for (const part of parts) assert.ok(position(part.anchor).toArray().every(Number.isFinite));
});
