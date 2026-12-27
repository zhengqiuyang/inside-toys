'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const { validate } = require('../skills/inside-explainer/assets/spec.js');
const { build } = require('../skills/inside-explainer/scripts/build.cjs');
const { frame, unpack } = require('../tools/player.cjs');
const file = (name) => path.resolve(__dirname, '..', name);

test('English copy keeps the same parts, geometry, travel and stages', () => {
  const scope = { InsideLoader: { guide: (id) => require(file('guides/' + id + '.json')) } };
  vm.runInNewContext(fs.readFileSync(file('play/english.js'), 'utf8'), scope);
  for (const id of Object.keys(require('../play/tray.js'))) {
    const raw = JSON.parse(fs.readFileSync(file('examples/' + id + '.inside.json'), 'utf8'));
    const english = structuredClone(scope.InsideToyEnglish(id, raw));
    const a = validate(raw),
      b = validate(english);
    assert.equal(a.stages.length, b.stages.length);
    assert.equal(a.parts.length, b.parts.length);
    for (let i = 0; i < a.parts.length; i++) {
      const { note, name, ...body } = a.parts[i],
        { note: text, name: label, ...part } = b.parts[i];
      assert.notEqual(text, note);
      assert.notEqual(label, name);
      assert.deepEqual(part, body);
    }
    assert.doesNotMatch(
      english.name + english.intro + english.parts.map((p) => p.note + p.name).join(''),
      /[\u3400-\u9fff]/
    );
  }
});

test('The portable player matches the skill and excludes the sample model', () => {
  const data = unpack(file('play/player.js'));
  assert.equal(data, frame());
  const [head, tail] = JSON.parse(data);
  const raw = JSON.parse(fs.readFileSync(file('examples/bell.inside.json'), 'utf8'));
  assert.equal(head + JSON.stringify(raw) + tail, build(raw).replace(/\r\n/g, '\n'));
  assert.equal(head.includes('window.InsideToys'), false);
  assert.equal(tail.includes('window.InsideToys'), false);
});

test('Color changes preserve geometry and never mutate the repository examples', () => {
  const raw = JSON.parse(fs.readFileSync(file('examples/wheel.inside.json'), 'utf8'));
  const original = JSON.stringify(raw);
  const T = require('../vendor/three.min.js');
  const model = require('../skills/inside-explainer/assets/spec.js').create(T, raw);
  const paints = [];
  model.root.traverse((mesh) => {
    if (mesh.isMesh) paints.push(mesh.material.color);
  });
  const colors = paints.map((c) => c.getHexString());
  assert.equal(paints.length, raw.parts.flatMap((p) => p.shapes).length);
  model.tint(3, '#5522ff');
  colors[3] = '5522ff';
  assert.deepEqual(
    paints.map((c) => c.getHexString()),
    colors
  );
  assert.equal(JSON.stringify(raw), original);
});

test('Every toy has a working registry entry, still image and bilingual play links', () => {
  const tray = require('../play/tray.js');
  const zh = fs.readFileSync(file('README.md'), 'utf8');
  const en = fs.readFileSync(file('README.en.md'), 'utf8');
  for (const [id, entry] of Object.entries(tray)) {
    assert.equal(require(file('examples/' + id + '.inside.json')).id, entry.modelId || id);
    for (const copy of [entry.hint, entry.label]) {
      assert.equal(copy.length, 2);
      assert.ok(copy.every((value) => value.trim().length > 0));
    }
    assert.match(entry.paper, /^#[0-9a-f]{6}$/i);
    assert.equal(
      fs.readFileSync(file('images/play-' + id + '.webp')).toString('ascii', 8, 12),
      'WEBP'
    );
    assert.ok(zh.includes('/#play-' + id + ')'), id);
    assert.ok(en.includes('/?lang=en#play-' + id + ')'), id);
  }
});
