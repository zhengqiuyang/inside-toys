/* Read the source catalogue. The web registry, offline copy and link tables share one order. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { validate } = require('../skills/inside-explainer/assets/spec.js');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8').replace(/\r/g, '');
const json = (file) => JSON.parse(read(file));
const core = ['pen', 'gears', 'switch', 'iris', 'rocker'];

// Geometry only. Repainting a model, renaming parts or changing its description
// must not turn the same object into a second catalogue entry.
function geometrySignature(data) {
  const shapes = [];
  for (const part of data.parts) {
    for (const { color, opacity, material, ...geometry } of part.shapes) {
      const at = part.at.map((value, i) => value + geometry.at[i]);
      shapes.push(JSON.stringify([part.rotate, { ...geometry, at }]));
    }
  }
  return JSON.stringify(shapes.sort());
}
function checkGuide(id, guide, model) {
  const pair = (row, key) => {
    assert.ok(
      Array.isArray(row) && row.length === 2 && row.every((x) => typeof x === 'string' && x.trim()),
      id + ' ' + key
    );
  };
  const ids = Array.from(model.parts, (p) => p.id).sort();
  const { steps, why } = guide.notes;
  pair(why, 'principle');
  if (guide.scope) pair(guide.scope, 'scope');
  assert(typeof guide.keywords === 'string', id + ' keywords');
  assert(steps.length >= 3 && steps.length <= 8, id + ' assembly length');
  const found = [];
  for (const [parts, zh, en] of steps) {
    pair([zh, en], 'instruction');
    found.push(...parts.split(' '));
  }
  assert.deepEqual(found.sort(), ids, id + ' missing, duplicated or unknown parts');
  if (core.includes(id)) return;
  pair(guide.tray.label, 'label');
  pair(guide.tray.hint, 'hint');
  assert.match(guide.tray.paper, /^#[a-f0-9]{6}$/i, id);
  assert.equal(model.id, guide.tray.modelId || id, id);
  assert.deepEqual(Object.keys(guide.english.parts).sort(), ids, id + ' translation');
  assert.equal(guide.english.stages.length, model.stages.length, id + ' translated stages');
  assert(
    guide.poster == null || (Number.isFinite(guide.poster) && guide.poster >= 0 && guide.poster <= 1),
    id + ' poster'
  );
  for (const key of ids) pair(guide.english.parts[key], key);
}
function sources() {
  const catalog = json('guides/catalog.json');
  const { order, shortcuts, fresh } = catalog;
  assert.equal(new Set(order).size, order.length, 'Repeated catalogue ID');
  assert.equal(shortcuts.length, 12);
  for (const list of [core, fresh, shortcuts]) {
    assert.equal(new Set(list).size, list.length, 'Repeated ID');
    assert(
      list.every((id) => order.includes(id)),
      'Unknown catalogue entry'
    );
  }
  const covered = new Set();
  for (const { name, items } of catalog.topics) {
    assert(
      name.length === 2 && name.every((s) => typeof s === 'string' && s.trim()),
      'Missing topic label'
    );
    assert(items.length > 0 && new Set(items).size === items.length, 'Empty or repeated topic item');
    for (const id of items) {
      assert(order.includes(id), 'Unknown topic member ' + id);
      covered.add(id);
    }
  }
  for (const id of order) assert(covered.has(id), 'No topic for ' + id);
  const sample = json('skills/inside-explainer/assets/example.inside.json');
  validate(sample);
  const scope = { InsideSwitch: sample };
  scope.window = scope;
  for (const file of ['catalog.js', 'switches.js']) vm.runInNewContext(read(file), scope);
  const native = (en) =>
    Object.fromEntries(
      [...scope.InsideLibrary(en), scope.InsideExample(en), scope.InsideRockerData(en)].map((o) => [
        o.id,
        o,
      ])
    );
  const zh = native(false),
    en = native(true);
  const items = {},
    tray = {},
    manifest = {},
    models = {},
    guides = {};
  const signatures = new Map(),
    names = new Set();
  for (const id of order) {
    assert.match(id, /^[a-z][a-z0-9-]{0,47}$/);
    assert(
      !['guide', 'all', 'local', 'catalog', 'constructor', 'prototype'].includes(id) &&
        !/^(play|inspect)-/.test(id),
      id
    );
    const guide = json('guides/' + id + '.json');
    const builtin = core.includes(id);
    const raw = builtin ? zh[id] : json('examples/' + id + '.inside.json');
    checkGuide(id, guide, raw);
    const name = [raw.name, builtin ? en[id].name : guide.english.name];
    for (const n of name) {
      assert(n && !names.has(n), id + ' repeated or missing title ' + n);
      names.add(n);
    }
    manifest[id] = { name, motion: raw.motion, keywords: guide.keywords };
    if (builtin) manifest[id].paper = guide.paper;
    if (guide.poster != null) manifest[id].poster = guide.poster;
    guides[id] = { notes: guide.notes, scope: guide.scope };
    if (!builtin) {
      items[id] = guide.tray;
      const shape = geometrySignature(validate(raw));
      assert(!signatures.has(shape), id + ' repeats geometry from ' + signatures.get(shape));
      signatures.set(shape, id);
      guides[id].english = guide.english;
      if (id !== 'clothespin') models[id] = raw;
    }
  }
  // The number shortcuts predate the full shelf. Keep them stable for existing players.
  for (const id of new Set([...shortcuts, ...order])) {
    if (!core.includes(id)) tray[id] = items[id];
  }
  return {
    catalog,
    manifest,
    tray,
    guides,
    models,
    sample,
    clip: json('examples/clothespin.inside.json'),
  };
}
function links({ catalog, manifest }, en) {
  const pad = (n) => String(n).padStart(2, '0');
  const root = 'https://zhengqiuyang.github.io/inside-toys/' + (en ? '?lang=en' : '') + '#play-';
  const rows = [];
  for (let i = 0; i < catalog.order.length; i += 5) {
    const group = catalog.order.slice(i, i + 5);
    const items = group.map((id) => {
      const name = manifest[id].name[+en].replace(/[|\[\]\\]/g, '\\$&');
      return '[' + name + '](' + root + id + ')';
    });
    const range = group.length === 1 ? pad(i + 1) : pad(i + 1) + '–' + pad(i + group.length);
    rows.push('| ' + range + ' | ' + items.join(' · ') + ' |');
  }
  return rows.join('\n');
}
module.exports = { sources, read, links, geometrySignature, checkGuide };
