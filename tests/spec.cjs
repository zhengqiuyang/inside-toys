'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const T = require('../vendor/three.min.js');
const { validate, create } = require('../skills/inside-explainer/assets/spec.js');
const example = require('../skills/inside-explainer/assets/example.inside.json');

function fixture(part = {}, model = {}) {
  return {
    version: 1,
    id: 'test-body',
    name: '轴套',
    parts: [
      {
        id: 'hub',
        name: '套筒',
        note: '沿轴向移动。',
        shapes: [{ type: 'box', size: [1, 2, 3] }],
        ...part,
      },
    ],
    ...model,
  };
}
const near = (value, expected, tolerance = 1e-6) =>
  assert.ok(Math.abs(value - expected) <= tolerance, value + ' ≠ ' + expected);
const world = (object) => object.getWorldPosition(new T.Vector3());
const meshes = (group) => {
  const result = [];
  group.traverse((o) => {
    if (o.isMesh) result.push(o);
  });
  return result;
};

test('defaults, detached output and repeat validation', () => {
  const raw = fixture();
  const copy = validate(raw);
  assert.equal(copy.motion, 'press');
  assert.equal(copy.parts[0].evidence, 'illustrative');
  assert.equal(copy.expandedSpan, 1.6 * copy.span);
  assert.deepEqual(copy, validate(JSON.parse(JSON.stringify(copy))));
  assert.deepEqual(copy, validate(copy));
  copy.parts[0].shapes[0].size[0] = 5;
  assert.deepEqual(raw, fixture());
  const model = create(T, validate(raw));
  assert.equal(model.root.children.length, 1);
  assert.deepEqual(world(model.parts[0].anchor).toArray(), [0, 0, 0]);
});

test('unknown fields, accessors, unsafe links and non-data input are rejected', () => {
  const bad = [
    [null, /model/],
    [fixture({}, { version: 2 }), /version/],
    [fixture({}, { id: 'a--b' }), /id/],
    [fixture({ name: ' ' }), /name/],
    [fixture({ shell: 'false' }), /shell/],
    [fixture({ note: '<img>' }), /note/],
    [fixture({ evidence: 'unsure' }), /evidence/],
    [fixture({}, { view: [0, 0, 0] }), /view/],
    [fixture({}, { motion: 'eval' }), /motion/],
    [fixture({}, { action: () => 1 }), /action/],
    [fixture({ frames: [{ t: 0 }, { t: 1, run: 'x' }] }), /run/],
    [fixture({ shapes: [{ type: 'box', texture: 'file:///tmp' }] }), /texture/],
    [fixture({ shapes: [{ type: 'constructor' }] }), /type/],
    [fixture({ shapes: [{ type: 'sphere', radius: 1, color: 'url(test)' }] }), /color/],
    [fixture({ shapes: [{ type: 'cylinder', radius: NaN, height: 1 }] }), /radius/],
    [fixture({ shapes: [{ type: 'tube', inner: 1, radius: 1, height: 1 }] }), /inner|内半径/],
    [fixture({ shapes: [{ type: 'box', size: [1, 1, 1], round: 0.6 }] }), /round/],
    [fixture({ at: [1, 2, Infinity] }), /at/],
    [fixture({ at: new Array(3) }), /at/],
    [fixture({}, { parts: Array(2).fill(fixture().parts[0]) }), /parts\[1\].id/],
    [JSON.parse('{"__proto__":{"name":"example"}}'), /__proto__/],
  ];
  for (const [data, error] of bad) assert.throws(() => validate(data), error);
  for (const url of [
    'javascript:1',
    'file:///local',
    'data:text/plain,1',
    'https://a:b@example.org',
    'https://example.org/"',
    '//example.org',
    'http://example.org',
    'https:\\example.org',
  ]) {
    assert.throws(() => validate(fixture({}, { sources: [{ title: '来源', url }] })), /url/);
  }
  const getters = fixture();
  let touched = false;
  Object.defineProperty(getters.parts[0], 'name', {
    get() {
      touched = true;
    },
  });
  assert.throws(() => create(T, getters), /name/);
  assert.equal(touched, false);
});

test('complexity is capped before creating Three.js objects', () => {
  const box = { type: 'box', size: [1, 1, 1] };
  const spring = { type: 'spring', radius: 1, wire: 0.05, height: 8, turns: 30 };
  const cases = [
    fixture({ shapes: Array(49).fill(box) }),
    fixture({ shapes: Array(10).fill(spring) }),
    fixture({ frames: Array(37).fill({ t: 0 }) }),
    fixture({}, { parts: Array(33).fill(fixture().parts[0]) }),
    fixture(
      {},
      {
        parts: Array.from({ length: 4 }, (_, i) => ({
          ...fixture().parts[0],
          id: 'part-' + i,
          shapes: Array(46).fill(box),
        })),
      }
    ),
  ];
  for (const data of cases) assert.throws(() => create({}, data), /parts/);
});

test('all eight primitives have finite vertices and normals', () => {
  const shapes = [
    { type: 'box', size: [1, 2, 3], round: 0.1, material: 'plastic' },
    { type: 'cylinder', radius: 1, topRadius: 0, sides: 6, height: 3, material: 'brass' },
    { type: 'sphere', radius: 2, scale: [1, 0.8, 1], color: '#123456' },
    { type: 'tube', inner: 0.4, radius: 0.8, height: 1, material: 'steel' },
    { type: 'torus', radius: 1, wire: 0.1 },
    { type: 'spring', radius: 1, height: 2.5, wire: 0.1, turns: 6.5 },
    {
      type: 'profile',
      points: [
        [0, 0],
        [0, 1],
        [0.4, 0.4],
        [1, 0],
      ],
      depth: 0.25,
    },
    {
      type: 'lathe',
      points: [
        [0.5, 0],
        [0.7, 0],
        [0.8, 1],
        [0.5, 1],
      ],
    },
  ];
  const all = meshes(create(T, fixture({ shapes })).root);
  assert.equal(all.length, shapes.length);
  all.forEach(({ geometry }) => {
    const { position, normal } = geometry.attributes;
    assert.ok(position.array.length && position.array.every(Number.isFinite));
    assert.ok(normal.array.length && normal.array.every(Number.isFinite));
  });
  const bounds = new T.Box3().setFromObject(all[0]).getSize(new T.Vector3());
  near(bounds.x, 1);
  near(bounds.y, 2);
  near(bounds.z, 3);
  assert.ok(all[1].material.metalness > 0.5);
  assert.equal(all[2].material.color.getHexString(), '123456');
  for (const points of [
    [
      [0, 0],
      [1, 1],
      [1, 0],
      [0, 1],
    ],
    [
      [0, 0],
      [0, 1],
      [0, 0],
    ],
    [
      [0, 0],
      [1, 0],
      [2, 0],
    ],
    [
      [0, 0],
      [1, 0],
      [0.2, 0],
      [0, 1],
    ],
    [
      [0.3, 0],
      [-0.4, 1],
      [0.6, 1],
    ],
  ])
    assert.throws(() => validate(fixture({ shapes: [{ type: 'lathe', points }] })), /points/);
});

test('turn rotates around the local pivot and preserves full cycles', () => {
  const frames = [{ t: 0 }, { t: 1, rotate: [0, 0, 360] }];
  const part = { frames, at: [3, 0, 0], pivot: [1, 0, 0], anchor: [2, 0, 0], explode: [2, 4, 0] };
  const model = create(T, fixture(part, { motion: 'turn' }));
  const anchor = model.parts[0].anchor;
  for (const [phase, spread, x, y] of [
    [0, 0, 5, 0],
    [0.25, 0.5, 5, 3],
    [0.5, 1, 5, 4],
    [0.75, 0, 4, -1],
    [1, 0, 5, 0],
  ]) {
    model.update({ phase, spread });
    const p = world(anchor);
    near(p.x, x);
    near(p.y, y);
    near(p.z, 0);
  }
  for (const bad of [
    [{ t: 0.1 }, { t: 1 }],
    [{ t: 0 }, { t: 0.9 }],
    [{ t: 0 }, { t: 0 }, { t: 1 }],
    [{ t: 0 }, { t: 1, rotate: [0, 0, 45] }],
    [{ t: 0 }, { t: 1, move: [1, 0, 0] }],
    [{ t: 0 }, { t: 1, scale: [1, 2, 3] }],
  ])
    assert.throws(() => validate(fixture({ frames: bad }, { motion: 'turn' })), /frames/);
});

test('slide is reversible, clamps the ends and has no accumulated drift', () => {
  const frames = [{ t: 0 }, { t: 0.25, move: [1, 0, 0] }, { t: 1, move: [7, 0, 0] }];
  const m = create(T, fixture({ frames }, { motion: 'slide' }));
  for (const [phase, x] of [
    [-1, 0],
    [0.25, 1],
    [0.5, 3],
    [1.01, 7],
    [0.5, 3],
    [0, 0],
  ]) {
    m.update({ phase });
    near(world(m.parts[0].anchor).x, x);
  }
});

test('cut fades only removable groups and resets independently on every build', () => {
  const a = create(T, example),
    b = create(T, example);
  const cover = a.parts.find((p) => p.id === 'cover').group;
  const stem = a.parts.find((p) => p.id === 'stem').group;
  a.update({ cut: 0.75 });
  assert.equal(cover.visible, true);
  near(meshes(cover)[0].material.opacity, 0.25);
  near(meshes(stem)[0].material.opacity, 1);
  a.update({ cut: 1 });
  assert.equal(cover.visible, false);
  assert.equal(b.parts.find((p) => p.id === 'cover').group.visible, true);
  a.update({ cut: 0 });
  assert.equal(cover.visible, true);
  assert.equal(meshes(cover)[0].material.transparent, false);
  near(meshes(cover)[0].material.opacity, 1);
});

test('the switch closes at half travel, stays closed and then opens on release', () => {
  const m = create(T, example);
  const byId = (id) => m.parts.find((p) => p.id === id);
  const contact = (id) => meshes(byId(id).group).find((o) => o.geometry.type === 'SphereGeometry');
  const left = contact('leaf'),
    right = contact('contact');
  const rest = world(byId('stem').anchor).y;
  const spring = meshes(byId('spring').group).filter((o) => o.geometry.type === 'TorusGeometry');
  const bounds = (o) => new T.Box3().setFromObject(o);
  const seat = bounds(spring[0]).min.y,
    top = bounds(spring[1]).max.y;
  for (let n = 0; n <= 100; n++) {
    const phase = n / 100,
      travel = 1 - Math.abs(2 * phase - 1);
    m.update({ phase });
    m.root.updateMatrixWorld(true);
    const gap =
      world(left).distanceTo(world(right)) -
      left.geometry.parameters.radius -
      right.geometry.parameters.radius;
    if (travel >= 0.5) near(gap, 0);
    else assert.ok(gap > 0, 'premature contact at phase ' + phase);
    near(world(byId('stem').anchor).y, rest - travel);
    near(bounds(spring[0]).min.y, seat);
    near(bounds(spring[1]).max.y, top - travel, 1e-5);
  }
});
