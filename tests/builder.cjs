'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs'),
  os = require('node:os'),
  path = require('node:path');
const { spawnSync } = require('node:child_process');
const { load, build } = require('../skills/inside-explainer/scripts/build.cjs');
const { validate } = require('../skills/inside-explainer/assets/spec.js');
const root = path.resolve(__dirname, '..'),
  skill = path.resolve(root, 'skills', 'inside-explainer');
const example = path.resolve(root, 'examples', 'clothespin.inside.json');
test('Both example files validate; file:// data is up to date', () => {
  validate(load(example));
  validate(load(path.join(skill, 'assets', 'example.inside.json')));
  const r = spawnSync(process.execPath, [path.join(root, 'tools', 'sync-model.cjs'), '--check'], {
    encoding: 'utf8',
  });
  assert.equal(r.status, 0, r.stderr);
  for (const f of ['three.min.js', 'three-LICENSE.txt'])
    assert.deepEqual(
      fs.readFileSync(path.join(root, 'vendor', f)),
      fs.readFileSync(path.join(skill, 'assets', f))
    );
});
test('The standalone page carries the runtime and licence without any external assets', () => {
  const html = build(load(example));
  assert.match(html, /window.InsideData=/);
  assert.match(html, /three.js authors/);
  assert.match(html, /Inside contributors/);
  assert.doesNotMatch(html, /<script\b[^>]*src=|<link\b[^>]*href=/i);
});
test('Model contents survive the JSON handoff as text', () => {
  const obj = load(example);
  obj.parts[0].note = '<b>零件</b>';
  assert.throws(() => build(obj), /parts\[0\]\.note/);
  obj.parts[0].note = 'Text with & and "quotes" · 零件';
  const html = build(obj);
  const data = html.match(/window\.InsideData=(.*?);<\/script>/)[1];
  assert(!data.includes('<'));
  assert(!data.includes('&'));
  assert.deepEqual(JSON.parse(data), obj);
});
test('Booklet plans keep a front, six inside pages and a back with valid type sizes', () => {
  const { plan } = require('../skills/inside-explainer/assets/booklet.js');
  const item = load(example);
  item.first = item.parts[0].id;
  for (const count of [1, 2, 4, 5]) {
    const parts = item.parts.slice(0, count);
    for (const en of [true, false]) {
      const pages = plan({ ...item, parts }, en);
      assert.equal(pages.length, 8);
      assert.equal(pages[0][0].layout, 'poster');
      assert.equal(pages[7][0].layout, 'essay');
      assert.equal(pages.filter((p) => p[1]).length, 7);
      assert.equal(pages.filter((p) => p[1]?.only).length, Math.min(count, 4));
      for (const [leaf] of pages) {
        assert.ok(leaf.size >= 70 && leaf.size <= 135 && leaf.size % 5 === 0);
        assert.ok(leaf.title.length < 110 && !leaf.title.includes('\n'));
        assert.ok(leaf.body.length < 1350);
      }
    }
  }
});
test('Long inventories keep full part names and account for every omission', () => {
  const { plan } = require('../skills/inside-explainer/assets/booklet.js');
  const item = load(example);
  item.parts = Array.from({ length: 24 }, (_, i) => ({
    ...item.parts[0],
    id: 'card-' + i,
    name: '印花纸质色卡编号' + i,
  }));
  for (const en of [false, true]) {
    const pages = plan(item, en);
    const back = pages[7][0].body.split('\n').find((row) => row.includes('编号'));
    for (const [line, total] of [
      [pages[1][0].body, 24],
      [back, 20],
    ]) {
      const printed = line.split(' · ');
      const count = printed.pop().match(en ? /^(\d+) more$/ : /^另有 (\d+) 件$/);
      assert.ok(count);
      assert.equal(printed.length + Number(count[1]), total);
      for (const name of printed) assert.ok(item.parts.some((p) => p.name === name));
    }
  }
  item.parts[0].name = '色'.repeat(70);
  assert.equal(plan(item, false)[1][0].body, '共 24 个零件');
});

test('The builder accepts UTF-8 BOM, enforces size and refuses to overwrite', (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-check-'));
  const input = path.join(dir, 'fixture.json'),
    out = path.join(dir, 'fixture.html');
  t.after(() => {
    for (const f of [input, out]) if (fs.existsSync(f)) fs.unlinkSync(f);
    fs.rmdirSync(dir);
  });
  fs.writeFileSync(input, '\ufeff' + fs.readFileSync(example, 'utf8'));
  const run = () =>
    spawnSync(process.execPath, [path.join(skill, 'scripts', 'build.cjs'), input, out], {
      encoding: 'utf8',
    });
  assert.equal(run().status, 0);
  const first = fs.readFileSync(out);
  assert.equal(run().status, 1);
  assert.deepEqual(fs.readFileSync(out), first);
  fs.writeFileSync(input, Buffer.alloc(524289));
  assert.throws(() => load(input), /512 KiB/);
});
