'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { inspect, format } = require('../skills/inside-explainer/scripts/inspect.cjs');

const skill = path.resolve(__dirname, '../skills/inside-explainer');
const run = (...args) =>
  spawnSync(process.execPath, ['scripts/inspect.cjs', ...args], {
    cwd: skill,
    encoding: 'utf8',
  });
function example(part = {}, options = {}) {
  return {
    version: 1,
    id: 'fixture',
    name: '样件',
    span: 2,
    view: [0, 0, 1],
    parts: [
      {
        id: 'arm',
        name: '摆臂',
        note: '观察臂端。',
        shapes: [{ type: 'box', size: [0.5, 0.5, 0.5] }],
        ...part,
      },
    ],
    ...options,
  };
}

test('The command works from the skill folder and reuses the builder’s size limit', () => {
  const ok = run('assets/example.inside.json');
  assert.equal(ok.status, 0, ok.stderr);
  assert.match(ok.stdout, /机械键盘轴/);
  assert.match(ok.stdout, /首尾姿态一致/);
  assert.match(ok.stdout, /expandedSpan=/);
  const large = run('assets/three.min.js');
  assert.equal(large.status, 1);
  assert.match(large.stderr, /512 KiB/);
  assert.match(run().stderr, /用法/);
});

test('All five examples move, separate and fit in the default view', () => {
  for (const data of [
    require('../examples/bird.inside.json'),
    require('../examples/wheel.inside.json'),
    require('../examples/bell.inside.json'),
    require('../examples/clothespin.inside.json'),
    require('../skills/inside-explainer/assets/example.inside.json'),
  ]) {
    const result = inspect(data);
    assert.ok(result.moving > 0 && result.separated, data.id);
    assert.equal(result.whole.outside, null, data.id);
    assert.equal(result.split.outside, null, data.id);
    const { span, expandedSpan } = result.framing;
    assert.ok(span >= result.whole.radius * 2);
    assert.ok(expandedSpan >= Math.max(span, result.split.radius * 2));
  }
});

test('A sphere fits on its actual surface even when rotated box corners would crop', () => {
  const shapes = [{ type: 'sphere', radius: 1, rotate: [0, 0, 45] }];
  const result = inspect(example({ shapes }));
  assert.equal(result.whole.outside, null);
  assert.ok(Math.abs(result.whole.radius - 1) < 1e-6);
  assert.ok(result.framing.span >= 2.16 && result.framing.span <= 2.17);
});

test('Default projection, camera depth and all-angle framing give distinct answers', () => {
  const bar = { shapes: [{ type: 'box', size: [0.5, 0.5, 5] }] };
  const front = inspect(example(bar));
  assert.equal(front.whole.outside, null);
  assert.ok(front.framing.span > 5);
  const side = inspect(example(bar, { view: [1, 0, 0] }));
  assert.equal(side.whole.outside.id, 'arm');
  assert.equal(inspect(example({ at: [0, 0, 90] })).whole.outside.id, 'arm');
  assert.equal(inspect(example({ at: [200, 200, 0] })).framing, null);
});

test('A brief excursion between uniform samples is reported with the part and phase', () => {
  const frames = [{ t: 0 }, { t: 0.3129 }, { t: 0.313, move: [1, 0, 0] }, { t: 0.3131 }, { t: 1 }];
  const result = inspect(example({ frames }));
  assert.deepEqual(result.whole.outside, { id: 'arm', phase: 0.313 });
  assert.equal(result.split.outside, null);
  assert.match(format(result), /arm.*31\.3%/);
});

test('A spinning bar has motion even if every regular sample lands on a full revolution', () => {
  const frames = [{ t: 0 }, { t: 1, rotate: [0, 360 * 64, 0] }];
  const shapes = [{ type: 'box', size: [0.2, 0.2, 4] }];
  const result = inspect(example({ frames, shapes }, { motion: 'turn' }));
  assert.equal(result.moving, 1);
  assert.equal(result.whole.outside.id, 'arm');
});

test('Static frames and identical displacements do not count as motion or separation', () => {
  const raw = example({ frames: [{ t: 0 }, { t: 1 }], explode: [0, 0, 1] });
  raw.parts.push({ ...raw.parts[0], id: 'other' });
  const result = inspect(raw);
  assert.equal(result.moving, 0);
  assert.equal(result.separated, false);
  assert.match(format(result), /frames/);
  assert.match(format(result), /explode/);
  raw.parts[1].explode = [3, 0, 0];
  const split = inspect(raw);
  assert.equal(split.separated, true);
  assert.equal(split.whole.outside, null);
  assert.equal(split.split.outside.id, 'other');
});

test('Only a one-way slide may have different endpoint poses', () => {
  const frames = [{ t: 0 }, { t: 1, move: [0.5, 0, 0] }];
  for (const motion of ['press', 'turn']) {
    assert.throws(() => inspect(example({ frames }, { motion })), /首尾/);
  }
  const slide = inspect(example({ frames }, { motion: 'slide' }));
  assert.equal(slide.moving, 1);
  assert.match(format(slide), /无需闭合/);
});
