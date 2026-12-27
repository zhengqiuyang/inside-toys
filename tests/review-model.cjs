'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { statSync } = require('node:fs');
const path = require('node:path');
const { review, reviewFile, format } = require('../tools/review-model.cjs');

const root = path.resolve(__dirname, '..');
const run = (...args) =>
  spawnSync(process.execPath, ['tools/review-model.cjs', ...args], {
    cwd: root,
    encoding: 'utf8',
  });

function fixture(extra = {}) {
  return {
    version: 1,
    id: 'key',
    name: '测试键',
    span: 3,
    expandedSpan: 5,
    view: [0, 0, 1],
    parts: [
      {
        id: 'cap',
        name: '键帽',
        note: '沿竖直方向按下。',
        evidence: 'documented',
        shapes: [{ type: 'box', size: [1, 1, 1] }],
        explode: [0, 1, 0],
        frames: [{ t: 0 }, { t: 0.5, move: [0, -0.25, 0] }, { t: 1 }],
      },
      {
        id: 'base',
        name: '底板',
        note: '托住键帽。',
        at: [0, -1, 0],
        shapes: [{ type: 'box', size: [1, 0.25, 1] }],
      },
    ],
    ...extra,
  };
}
const source = { title: '示例', url: 'https://example.org/model?draft=1' };

test('Review counts built triangles, evidence and motion without exposing URL parameters', () => {
  const r = review(fixture({ sources: [source] }));
  assert.equal(r.ok, true);
  assert.equal(r.usage.shapes, 2);
  assert.equal(r.usage.triangles, 24);
  assert.equal(r.motion.frames, 3);
  assert.equal(r.motion.moving, 1);
  assert.equal(r.motion.separated, true);
  assert.equal(r.sources.evidence.illustrative, 1);
  assert.equal(r.sources.evidence.documented, 1);
  assert.deepEqual(r.sources.hosts, ['example.org']);
  assert.deepEqual(r.warnings, []);
  assert.doesNotMatch(JSON.stringify(r) + format(r), /draft/);
});
test('Missing or repeated references and a stalled assembly are actionable warnings', () => {
  const raw = fixture();
  delete raw.parts[0].explode;
  raw.parts[0].frames = [{ t: 0 }, { t: 1 }];
  const r = review(raw);
  assert.equal(r.ok, true);
  assert.match(format(r), /NO_SOURCES.*cap/);
  assert.deepEqual(
    r.warnings.map((w) => w.code),
    ['NO_SOURCES', 'NO_MOTION', 'NO_SPREAD']
  );
  assert.equal(review(fixture({ sources: [source, source] })).warnings[0].code, 'DUPLICATE_SOURCE');
});
test('A brief excursion and an off-centre exploded part identify their own frame and part', () => {
  const raw = fixture();
  raw.parts[0].frames = [
    { t: 0 },
    { t: 0.313 },
    { t: 0.314, move: [1.2, 0, 0] },
    { t: 0.315 },
    { t: 1 },
  ];
  raw.parts[1].explode = [0, -4, 0];
  const r = review(raw);
  assert.equal(r.ok, true);
  assert.deepEqual(r.view.whole.outside, { id: 'cap', phase: 0.314 });
  assert.equal(r.view.split.outside.id, 'base');
  assert.equal(r.warnings.filter((w) => w.code === 'CLIPPED').length, 2);
  assert.match(format(r), /cap .*0\.314/);
});
test('Invalid URLs, non-closing presses and geometry over budget fail v1 validation', () => {
  assert.throws(
    () => review(fixture({ sources: [{ ...source, url: 'example.org' }] })),
    /sources\[0\]\.url/
  );
  const raw = fixture();
  raw.parts[0].frames[2].move = [0, 0.2, 0];
  assert.throws(() => review(raw), /frames/);
  assert.doesNotThrow(() => review({ ...raw, motion: 'slide' }));
  const big = fixture();
  big.parts[1].shapes = Array(20).fill({
    type: 'spring',
    radius: 1,
    wire: 0.01,
    height: 4,
    turns: 30,
  });
  assert.throws(() => review(big), /shapes/);
});
test('CLI checks a single file, keeps warnings nonfatal and reports invalid input as JSON', () => {
  const example = 'examples/bird.inside.json';
  const json = run('--json', example);
  assert.equal(json.status, 0, json.stderr);
  const result = JSON.parse(json.stdout);
  assert.equal(result.ok, true);
  assert.equal(result.usage.bytes, statSync(path.join(root, example)).size);
  assert.equal(result.view.whole.outside, null);
  assert.deepEqual(result, reviewFile(path.join(root, example)));
  const text = run(example);
  assert.equal(text.status, 0, text.stderr);
  assert.match(text.stdout, /bird .*v1/);
  assert.match(text.stdout, /expandedSpan=/);
  for (const args of [[], [example, example], ['README.md'], ['vendor/three.min.js']]) {
    const bad = run('--json', ...args);
    assert.equal(bad.status, 1);
    const response = JSON.parse(bad.stdout);
    assert.equal(response.ok, false);
    assert.ok(response.error.length > 0);
  }
});
