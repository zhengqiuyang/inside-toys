'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const {
  pack,
  unpack,
  merge,
  rename,
  advance,
  unique,
  maxToy,
  maxBox,
  maxCount,
} = require('../play/collection.js');
const clip = require('../examples/clothespin.inside.json');
const model = {
  version: 1,
  id: 'painted',
  name: 'My model',
  parts: [
    {
      id: 'body',
      name: 'Body',
      note: 'Painted blue',
      shapes: [{ type: 'sphere', radius: 1, color: '#295998' }],
    },
  ],
};

test('An old v1 model and a painted copy survive a round trip with no storage metadata', () => {
  const original = JSON.stringify(clip);
  const single = unpack(original);
  assert.deepEqual(single, [clip]);
  const entries = merge(single, [model]);
  const text = pack(entries);
  assert.deepEqual(JSON.parse(text), {
    format: 'inside-collection',
    version: 1,
    items: [model, clip],
  });
  const restored = unpack(text);
  restored[0].parts[0].shapes[0].color = '#abcd00';
  assert.equal(model.parts[0].shapes[0].color, '#295998');
  assert.equal(unpack(text)[0].parts[0].shapes[0].color, '#295998');
  assert.equal(JSON.stringify(clip), original);
});

test('Adding copies and renaming preserve existing names and make collisions explicit', () => {
  const items = merge([model], [model, model]);
  assert.deepEqual(
    items.map((v) => v.name),
    ['My model (2)', 'My model (3)', 'My model']
  );
  const next = rename(items, 1, ' My model ');
  assert.deepEqual(next, items);
  assert.equal(rename(items, 2, '  新配色 ').at(-1).name, '新配色');
  assert.equal(items.at(-1).name, 'My model');
  for (const label of ['', '   ', '<tag>', 'a'.repeat(73), 'first\nsecond'])
    assert.throws(() => rename(items, 0, label));
  const long = 'A'.repeat(67) + '📸abc';
  const numbered = unique(long, new Set([long]));
  assert.equal(numbered, 'A'.repeat(67) + ' (2)');
});

test('Reject the entire file when one entry is invalid, without mutating the old collection', () => {
  const current = [model];
  const invalid = { ...model, parts: [] };
  const before = pack(current);
  for (const text of [
    'not json',
    'null',
    '[]',
    pack([]),
    pack([clip, invalid]),
    pack([{ ...model, name: '<img>' }]),
    pack([{ ...model, unexpected: 1 }]),
    '{"format":"inside-collection","version":2,"items":[]}',
    '{"format":"inside-collection","version":1,"items":[],"extra":true}',
  ])
    assert.throws(() => unpack(text));
  assert.throws(() => merge(current, [clip, invalid]));
  assert.equal(pack(current), before);
});

test('Limits are measured in bytes and the entire backup has to fit', () => {
  assert.throws(() => unpack(' '.repeat(maxToy) + JSON.stringify(model)), /large/);
  assert.throws(() => unpack(' '.repeat(maxBox + 1)), /large-file/);
  assert.throws(() => pack(Array(maxCount + 1).fill(model)), /full/);
  assert.throws(() => merge(Array(maxCount).fill(model), [clip]), /full/);
  assert.throws(() => pack([{ ...model, name: '色'.repeat(Math.ceil(maxBox / 3)) }]), /full/);
});

test('A stale tab cannot overwrite a newer save or undo a later deletion', () => {
  const first = { revision: 0, items: [] };
  const second = advance(first, 0, [model]);
  assert.equal(second.revision, 1);
  assert.throws(() => advance(second, 0, [clip]), /conflict/);
  const empty = advance(second, 1, []);
  assert.throws(() => advance(empty, 1, [model]), /conflict/);
  assert.deepEqual(second.items, [model]);
  assert.deepEqual(first.items, []);
});
