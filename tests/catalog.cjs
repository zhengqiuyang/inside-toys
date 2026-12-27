'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const vm = require('node:vm');
const { sources, geometrySignature, checkGuide, read } = require('../tools/catalog.cjs');
const { validate } = require('../skills/inside-explainer/assets/spec.js');

test('A new title or surface finish cannot create a second model', () => {
  const raw = require('../examples/zipper.inside.json');
  const changed = structuredClone(raw);
  changed.name = 'Another name';
  changed.parts.reverse();
  for (const part of changed.parts) {
    part.shapes.reverse();
    for (const s of part.shapes) {
      s.color = '#285471';
      s.material = 'rubber';
      s.opacity = 0.65;
    }
  }
  const before = geometrySignature(validate(raw));
  assert.equal(geometrySignature(validate(changed)), before);
  changed.parts[0].at = [0, 0.37, 0];
  assert.notEqual(geometrySignature(validate(changed)), before);
});
test('Assembly and translation use exactly the model part IDs', () => {
  const raw = require('../examples/zipper.inside.json');
  const copy = require('../guides/zipper.json');
  checkGuide('zipper', copy, raw);
  const missing = structuredClone(copy);
  missing.notes.steps.pop();
  assert.throws(() => checkGuide('zipper', missing, raw), /parts/);
  const extra = structuredClone(copy);
  extra.english.parts.ghost = ['Invisible', 'This part does not exist.'];
  assert.throws(() => checkGuide('zipper', extra, raw), /translation/);
});
test('The shelf manifest contains no meshes or assembly text. Offline and web guides agree', () => {
  const data = sources();
  const scope = { window: {} };
  for (const file of ['play/manifest.js', 'play/models.js']) vm.runInNewContext(read(file), scope);
  const { InsideGuides, InsideManifest } = scope.window;
  assert.deepEqual(Object.keys(InsideManifest), data.catalog.order);
  assert.deepEqual(Object.keys(InsideGuides), data.catalog.order);
  for (const id of data.catalog.order) {
    assert(!InsideManifest[id].parts && !InsideManifest[id].notes);
    const copy = require('../guides/' + id + '.json');
    assert.deepEqual(structuredClone(InsideGuides[id].notes), copy.notes, id);
    assert.deepEqual(structuredClone(InsideGuides[id].english), copy.english, id);
  }
});
test('Contact noise follows the teeth, limits overlapping hits, and stays silent when muted', () => {
  let time = 0,
    events = 0;
  const param = { setTargetAtTime() {}, setValueAtTime() {}, exponentialRampToValueAtTime() {} };
  const node = () => ({
    gain: param,
    Q: {},
    frequency: {},
    connect() {
      return this;
    },
    start() {
      events++;
    },
    stop() {},
  });
  class AudioContext {
    get currentTime() {
      return time;
    }
    sampleRate = 44100;
    createBuffer() {
      return { getChannelData: () => new Float32Array(3000) };
    }
    createGain() {
      return node();
    }
    createBufferSource() {
      return node();
    }
    createOscillator() {
      return { ...node(), frequency: param };
    }
    createBiquadFilter() {
      return node();
    }
  }
  const scope = { AudioContext, document: { hidden: false } };
  vm.runInNewContext(read('skills/inside-explainer/assets/click.js'), scope);
  const audio = scope.InsideClick();
  audio.move('zipper', 0.02, 0.84);
  assert.equal(events, 0);
  assert.equal(audio.set(true), true);
  audio.move('zipper', 0, 0.02);
  assert.equal(events, 0);
  audio.move('zipper', 0.02, 0.24);
  assert.equal(events, 1);
  audio.move('zipper', 0.24, 0.56);
  assert.equal(events, 1);
  time = 0.05;
  audio.move('zipper', 0.56, 0.27);
  assert.equal(events, 2);
  scope.document.hidden = true;
  time = 0.1;
  audio.move('zipper', 0.27, 0.96);
  assert.equal(events, 2);
  scope.document.hidden = false;
  audio.set(false);
  audio.move('zipper', 0.96, 0.01);
  assert.equal(events, 2);

  audio.set(true);
  for (const [id, contacts] of [
    ['triangle', 5],
    ['gong', 6],
    ['maraca', 4],
    ['kalimba', 4],
    ['castanet', 2],
    ['hihat', 2],
  ]) {
    const before = events;
    time += 0.15;
    audio.move(id, 0.01, 0.08);
    assert.equal(events, before, id + ' before contact');
    audio.move(id, 0.08, 0.5);
    assert.equal(events - before, contacts, id + ' strike');
  }
  let taps = 0;
  for (let i = 0; i < 24; i++) {
    time += 0.05;
    const before = events;
    audio.move('guiro', i / 24, (i + 1) / 24);
    if (events > before) taps++;
  }
  assert.equal(taps, 12);
});
