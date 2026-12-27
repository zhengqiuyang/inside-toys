const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { irisAt, contour, iris } = require('../iris.js');
const R = 2.84,
  TAU = 2 * Math.PI;
const close = (a, b, eps = 1e-7) => assert(Math.abs(a - b) < eps, `${a} vs ${b}`);

test('One stop halves the area, from f/2 to f/16', () => {
  const area = (p) => 9 * irisAt(p).radius ** 2 * Math.tan(Math.PI / 9);
  for (let k = 1; k <= 6; k++) close(area((k - 1) / 6), 2 * area(k / 6));
  close(irisAt(0).f, 2);
  close(irisAt(1).f, 16);
});

test('All nine moving pins ride in radial slots and hinges stay fixed', () => {
  const m = iris(T),
    drive = m.parts[3].group;
  const leaves = m.parts[2].group.children.filter((o) => o.isGroup);
  assert.equal(leaves.length, 9);
  for (let k = 0; k <= 240; k++) {
    const t = k / 240;
    m.update({ phase: t });
    m.root.updateMatrixWorld(true);
    const v = irisAt(t);
    for (const [i, leaf] of leaves.entries()) {
      const a = (i * TAU) / 9;
      close(leaf.position.x, R * Math.cos(a));
      close(leaf.position.y, R * Math.sin(a));
      const pt = leaf.children[1].getWorldPosition(new T.Vector3());
      const pin = drive.worldToLocal(pt);
      close(pin.x * Math.cos(a) + pin.y * Math.sin(a), v.pinRadius);
      close(pin.y * Math.cos(a) - pin.x * Math.sin(a), 0);
      assert(v.pinRadius > 2.185 && v.pinRadius < 2.46);
    }
  }
});

// Independently rasterise a 40° sector in the leaf plane. The contour must
// mask every sample outside the polygon, including the rim near f/16.
function inside(x, y) {
  let hit = false;
  for (let i = 0, j = contour.length - 1; i < contour.length; j = i++) {
    const a = contour[i],
      b = contour[j];
    if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) hit = !hit;
  }
  return hit;
}
test('No stray openings inside the clear radius of the back plate', () => {
  for (let k = 0; k <= 18; k++) {
    const v = irisAt(k / 18),
      ca = Math.cos(v.angle),
      sa = Math.sin(v.angle);
    for (let j = 0; j < 36; j++) {
      const a = ((j / 36) * TAU) / 9;
      const rotations = Array.from({ length: 9 }, (_, n) => [
        Math.cos(a - (n * TAU) / 9),
        Math.sin(a - (n * TAU) / 9),
      ]);
      for (let i = 0; i < 199; i++) {
        const r = (i + 0.5) * 0.01;
        let masked = false,
          expected = false;
        for (const [c, s] of rotations) {
          const x = c * r - R,
            y = s * r,
            X = x * ca + y * sa,
            Y = -x * sa + y * ca;
          expected ||= X > -0.2;
          masked ||= inside(X, Y);
        }
        assert.equal(masked, expected, `phase ${k}/18 sample ${j},${i}`);
      }
    }
  }
});
test('Exploding and reassembling restores all geometry and cover visibility', () => {
  const m = iris(T),
    matrix = () => {
      m.root.updateMatrixWorld();
      return m.parts.map((p) => p.group.matrixWorld.toArray());
    };
  const before = matrix();
  m.update({ phase: 1, spread: 1 });
  assert.notDeepEqual(matrix(), before);
  m.update({ cut: 1 });
  assert.equal(m.parts.at(-1).group.visible, false);
  m.update({});
  assert.equal(m.parts.at(-1).group.visible, true);
  assert.deepEqual(matrix(), before);
});
