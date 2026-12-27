/* Offline browser regression suite. Playwright is an optional developer dependency. */
'use strict';
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const fs = require('node:fs');
const os = require('node:os');
const test = require('node:test');
const assert = require('node:assert/strict');
const { build, load } = require('../skills/inside-explainer/scripts/build.cjs');
const root = path.resolve(__dirname, '..');
const pageUrl = pathToFileURL(path.join(root, 'index.html')).href;
const example = path.join(root, 'examples', 'clothespin.inside.json');
const channel = process.env.CHROME_CHANNEL || undefined;
const ids = ['pen', 'gears', 'iris', 'switch', 'rocker'];
let browser;
test.before(async () => {
  browser = await chromium.launch({ channel, args: ['--enable-unsafe-swiftshader'] });
});
test.after(async () => browser?.close());
const opened = async (t, url = pageUrl + '#inspect-pen', options = {}, app = browser) => {
  const p = await app.newPage({ offline: true, viewport: { width: 1366, height: 810 }, ...options });
  const errors = [];
  p.setDefaultTimeout(9000);
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('request', (r) => {
    if (!/^(?:blob:|data:|file:)/.test(r.url())) errors.push(r.url());
  });
  p.on('requestfailed', (r) => errors.push(r.url()));
  t.after(async () => {
    await p.close();
    assert.deepEqual(errors, []);
  });
  await p.goto(url);
  await p.waitForSelector('#picker:visible, main h1:visible');
  await p.waitForFunction(() => !document.querySelector('#app').hasAttribute('aria-busy'));
  await p.evaluate(() => document.fonts.ready);
  return p;
};
const phase = (p, n) =>
  p.waitForFunction((n) => document.getElementById('time').value === String(n), n);
const centre = async (p, sel) => {
  const b = await p.locator(sel).boundingBox();
  assert.ok(b, sel);
  return [b.x + b.width / 2, b.y + b.height / 2];
};
const current = (p, id) =>
  p.locator('nav a[href="#' + (id === 'local' ? '' : 'inspect-') + id + '"][aria-current]').waitFor();

test('Shared links open the requested toy and language without changing saved preferences', async (t) => {
  const p = await opened(t, pageUrl + '?lang=en#play-bird');
  assert.equal(await p.getAttribute('html', 'lang'), 'en');
  assert.ok(await p.isVisible('.playing #act[data-model="bird"]'));
  assert.equal(await p.evaluate(() => localStorage.getItem('inside.lang')), null);
  await p.goto(pageUrl + '?lang=zh#play-wheel');
  assert.equal(await p.getAttribute('html', 'lang'), 'zh-CN');
  assert.ok(await p.isVisible('.playing #act[data-model="wheel"]'));
  await p.click('#lang');
  await p.goto(pageUrl + '?lang=unknown#inspect-rocker');
  assert.equal(await p.getAttribute('html', 'lang'), 'en');
  await current(p, 'rocker');
});

test('A held press stops, release latches and the next click retracts', async (t) => {
  const p = await opened(t);
  await current(p, 'pen');
  assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'false');
  await p.mouse.move(...(await centre(p, '#act')));
  await p.mouse.down();
  await phase(p, 250);
  await p.waitForTimeout(230);
  assert.equal(await p.inputValue('#time'), '250');
  await p.mouse.up();
  await phase(p, 500);
  await p.click('#act');
  await phase(p, 1000);
  await p.focus('#model');
  await p.keyboard.down('Space');
  await phase(p, 250);
  await p.keyboard.up('Space');
  await phase(p, 500);
  await p.click('#sound');
  assert.equal(await p.getAttribute('#sound', 'aria-pressed'), 'true');
  await p.click('#sound');
  await p.click('#paper');
  assert.equal(await p.locator('#content a').count(), 3);
});
test('Switching exhibits, orbit, reset, loop, focus, language and parts', async (t) => {
  const p = await opened(t);
  for (const id of ids) {
    await p.click('nav a[href="#inspect-' + id + '"]');
    await current(p, id);
    await p.waitForSelector('.callout');
    await p.click('#auto');
    await p.waitForTimeout(260);
    await p.click('#auto');
    assert.equal(await p.getAttribute('#auto', 'aria-pressed'), 'false');
    await p.click('[data-mode="section"]');
    await p.click('[data-mode="split"]');
    await p.focus('#distance');
    await p.keyboard.press('Home');
    assert.equal(await p.inputValue('#distance'), '0');
    await p.keyboard.press('End');
    await p.click('#lang');
    assert.equal(await p.inputValue('#distance'), '100');
    await p.click('#parts');
    await p.locator('#content .row').last().click();
    await p.click('#closer');
    await p.waitForSelector('#far');
    await p.click('#far');
    await p.click('#focus');
    assert.equal(await p.locator('header').isVisible(), false);
    await p.keyboard.press('Escape');
    await p.focus('#model');
    await p.keyboard.press('ArrowUp');
    await p.keyboard.press('r');
    assert.equal(await p.locator('canvas').count(), 1);
  }
});
test('A pulled part springs back to the same location', async (t) => {
  const p = await opened(t);
  await p.click('[data-mode="split"]');
  await p.waitForTimeout(950);
  const marker = '.callout[data-part="refill"] b';
  const [x, y] = await centre(p, marker);
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(x + 40, y + 92, { steps: 8 });
  await p.waitForTimeout(180);
  const [a, b] = await centre(p, marker);
  assert.ok(Math.hypot(a - x, b - y) > 65, 'part did not follow pointer');
  await p.mouse.up();
  await p.waitForTimeout(940);
  const [c, d] = await centre(p, marker);
  assert.ok(Math.hypot(c - x, d - y) < 2, 'part did not return');
});
test('The PNG export contains an actual, transparent full-size render', async (t) => {
  const p = await opened(t);
  const got = p.waitForEvent('download');
  await p.click('#shot');
  const dl = await got;
  assert.equal(dl.suggestedFilename(), 'pen-section.png');
  const img = fs.readFileSync(await dl.path());
  assert.equal(img.toString('ascii', 1, 4), 'PNG');
  assert.ok(img.readUInt32BE(16) > 1400);
  assert.equal(img[25], 6);
  await dl.delete();
  await p.click('#act');
  await phase(p, 500);
});
test('The full portable exhibition includes the real PDFs, examples, models and fonts', async (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-portable-')),
    name = path.join(temp, 'Inside.html');
  fs.writeFileSync(name, require('../tools/standalone.cjs').build());
  t.after(() => {
    fs.unlinkSync(name);
    fs.rmdirSync(temp);
  });
  const p = await opened(t, pathToFileURL(name).href);
  await showShelf(p);
  await p.click('.tile[href="#play-pen"]');
  await p.waitForSelector('#act[data-model="pen"]');
  await p.click('#inspect');
  await current(p, 'pen');
  await p.waitForSelector('#model:visible');
  assert.equal(
    await p.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').length),
    2
  );
  await p.click('#paper');
  for (const a of await p.locator('#content a').all()) {
    const dl = p.waitForEvent('download');
    await a.click();
    const file = await dl;
    const original = path.join(root, 'print', file.suggestedFilename());
    assert.deepEqual(fs.readFileSync(await file.path()), fs.readFileSync(original));
    await file.delete();
  }
  await p.keyboard.press('Escape');
  await p.click('#import');
  await p.click('#content .row');
  await current(p, 'local');
  await p.click('#sources');
  const dl = p.waitForEvent('download');
  await p.click('#content a[download]');
  const exportFile = await dl;
  assert.deepEqual(JSON.parse(fs.readFileSync(await exportFile.path(), 'utf8')), load(example));
  await exportFile.delete();
  await p.keyboard.press('Escape');
  for (const id of ids) {
    await p.click('nav a[href="#inspect-' + id + '"]');
    await current(p, id);
  }
});
test('A booklet made from a local object preserves every image and can be made twice', async (t) => {
  const p = await opened(t);
  await p.setInputFiles('#file', example);
  await current(p, 'local');
  for (let i = 0; i < 2; i++) {
    await p.click('#paper');
    await p.click('#content .openModel');
    const dl = p.waitForEvent('download');
    await p.click('#content .saveBook');
    const file = await dl;
    const doc = JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
    assert.equal(doc.kind, 'OneSheet');
    assert.equal(doc.version, 1);
    assert.equal(doc.pages.length, 8);
    assert.equal(doc.pages.filter((p) => p.image).length, 7);
    assert.equal(doc.pages[3].title, '上夹臂');
    for (const leaf of doc.pages.slice(0, 7))
      assert(leaf.image.startsWith('data:image/jpeg;base64,/9j/'));
    await file.delete();
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('canvas').count(), 1);
    await p.click('#act');
    await phase(p, 1000);
  }
});
test('A circular drag on a dial adjusts the mechanism without an extra click', async (t) => {
  const p = await opened(t, pageUrl + '#inspect-iris');
  const [x, y] = await centre(p, '#act');
  await phase(p, 500);
  await p.mouse.move(x, y - 25);
  await p.mouse.down();
  await p.mouse.move(x + 25, y, { steps: 7 });
  await p.mouse.up();
  await p.waitForTimeout(350);
  const v = Number(await p.inputValue('#time'));
  assert(v >= 840 && v <= 870, 'unexpected iris: ' + v);
  await p.click('nav a[href="#inspect-gears"]');
  await current(p, 'gears');
  await p.click('[data-mode="section"]');
  await p.click('#closer');
  await p.click('#next');
  await p.click('#next');
  await p.waitForSelector('[data-mode="split"][aria-pressed="true"]');
  await p.waitForSelector('[data-part="carrier"]:visible');
});
test('A local import never replaces the current object on a validation error', async (t) => {
  const p = await opened(t);
  await p.click('#import');
  await p.click('#content .row');
  await current(p, 'local');
  assert.match(await p.innerText('h1'), /晾衣夹/);
  await p.setInputFiles('#file', {
    name: 'empty.json',
    mimeType: 'application/json',
    buffer: Buffer.from('{}'),
  });
  await p.waitForSelector('dialog[open]');
  assert.match(await p.innerText('h1'), /晾衣夹/);
  await p.keyboard.press('Escape');
  await p.setInputFiles(
    '#file',
    path.join(root, 'skills/inside-explainer/assets/example.inside.json')
  );
  await p.waitForFunction(() => document.querySelector('h1').textContent.includes('键盘轴'));
  await p.reload();
  await current(p, 'pen');
});
test('Standalone HTML works offline with no other files', async (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-html-')),
    name = path.join(temp, 'model.html');
  fs.writeFileSync(name, build(load(example)));
  t.after(() => {
    fs.unlinkSync(name);
    fs.rmdirSync(temp);
  });
  const p = await opened(t, pathToFileURL(name).href, {
    hasTouch: true,
    isMobile: true,
    viewport: { width: 360, height: 668 },
  });
  await p.waitForSelector('#model:visible');
  await p.tap('#act');
  await phase(p, 1000);
  await p.click('[data-mode="split"]');
  assert.equal(await p.isVisible('[data-mode="section"]'), false);
  await p.click('#closer');
  await p.waitForTimeout(600);
  assert.ok((await p.locator('.stage').boundingBox()).y > -3);
  await p.click('#parts');
  assert.equal(await p.locator('.row').count(), 5);
});
test('Reduced motion steps desk toys and tracks changes to the OS preference', async (t) => {
  const p = await opened(t, pageUrl + '#play-bird', { reducedMotion: 'reduce' });
  for (const id of ['bird', 'wheel']) {
    await p.goto(pageUrl + '#play-' + id);
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
    assert.equal(await p.getAttribute('#act', 'aria-label'), '转 ¼ 圈');
    await p.click('#act');
    await phase(p, 250);
    await p.focus('#model');
    await p.keyboard.press('Space');
    await phase(p, 500);
  }
  await p.emulateMedia({ reducedMotion: 'no-preference' });
  await p.waitForFunction(() => !document.querySelector('#verb').textContent.includes('¼'));
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.waitForFunction(() => document.querySelector('#verb').textContent.includes('¼'));
});
test('Camera stays clear of the toy controls in short landscape windows', async (t) => {
  const p = await opened(t, pageUrl + '#play-bird', { viewport: { width: 683, height: 384 } });
  for (const width of [568, 683, 760]) {
    await p.setViewportSize({ width, height: 384 });
    await p.locator('#deskImage').scrollIntoViewIfNeeded();
    assert.ok(
      await p.locator('#deskImage').evaluate((button) => {
        const b = button.getBoundingClientRect();
        return button.contains(document.elementFromPoint(b.x + b.width / 2, b.bottom - 3));
      })
    );
  }
  const [photo] = await Promise.all([p.waitForEvent('download'), p.click('#deskImage')]);
  assert.match(photo.suggestedFilename(), /\.png$/i);
});
test('Keyboard focus survives rebuilds and all six window sizes fit', async (t) => {
  const p = await opened(t, pageUrl + '#inspect-pen', { reducedMotion: 'reduce' });
  await p.focus('nav a[href="#inspect-gears"]');
  await p.keyboard.press('Enter');
  await current(p, 'gears');
  assert.equal(await p.evaluate(() => document.activeElement.getAttribute('href')), '#inspect-gears');
  await p.focus('.callout[data-part="sun"]');
  await p.keyboard.press('Enter');
  assert.equal(await p.evaluate(() => document.activeElement.dataset.part), 'sun');
  for (const width of [320, 390, 744, 768, 1024, 1720]) {
    await p.setViewportSize({ width, height: 800 });
    await p.waitForTimeout(100);
    assert.ok(
      await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
      'overflow ' + width
    );
  }
});
test('Without WebGL, every exhibit still has an accessible image and parts', async (t) => {
  const flat = await chromium.launch({ channel, args: ['--disable-webgl'] });
  const p = await opened(
    t,
    pageUrl + '#inspect-pen',
    { viewport: { width: 744, height: 1133 } },
    flat
  );
  t.after(() => flat.close());
  for (const id of ids) {
    await p.click('nav a[href="#inspect-' + id + '"]');
    await current(p, id);
    await p.locator('#flat img').evaluate((e) => e.decode());
    const frame = await p.locator('.stage').boundingBox();
    const [x, y] = await centre(p, '#flat button');
    assert.ok(x > 0 && y < frame.y + frame.height);
    await p.keyboard.press('f');
    assert.ok(await p.isVisible('header'));
    await p.click('#flat button');
    await p.locator('.row').first().click();
  }
});

const toys = Object.keys(require('../play/tray.js'));
const catalog = require('../guides/catalog.json');
async function showShelf(p) {
  await p.waitForSelector('#pickGrid a');
  await p.evaluate(() => {
    const pages = document.querySelector('#pickPages');
    const grid = document.querySelector('#pickGrid');
    while (!pages.hidden) {
      const n = grid.childElementCount;
      document.querySelector('#pickNext').click();
      if (n === grid.childElementCount) throw Error('Show more did not reveal any toys');
    }
    window.scrollTo(0, 0);
  });
}
async function getDownload(p, selector) {
  await p.waitForSelector(selector, { state: 'visible', timeout: 20000 });
  const [file] = await Promise.all([p.waitForEvent('download'), p.click(selector)]);
  const text = fs.readFileSync(await file.path(), 'utf8');
  await file.delete();
  return text;
}

test('Play toggles between an unlabelled stage and a fully exploded mechanism', async (t) => {
  const p = await opened(t);
  await p.click('#playOpen');
  for (const id of toys) {
    await p.click('#deskSwitch a[href="#play-' + id + '"]');
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
    assert.equal(await p.locator('#callouts button').count(), 0);
    await p.click('#inspect');
    await p.waitForSelector('[data-mode="split"][aria-pressed=true]');
    await p.click('#sources');
    const entry = JSON.parse(await getDownload(p, '#content a[download$=".json"]'));
    assert.deepEqual(entry, load(path.join(root, 'examples', id + '.inside.json')));
    await p.keyboard.press('Escape');
    await p.click('#playOpen');
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
  }
  await p.click('#playBack');
  await current(p, toys.at(-1));
  await p.click('#brand');
  await p.waitForSelector('#pickGrid a');
  await showShelf(p);
  await p.click('.tile[href="#play-pen"]');
  await p.waitForSelector('#act[data-model="pen"]');
  await p.click('#inspect');
  await current(p, 'pen');
  await current(p, 'pen');
});
test('Release the bell from half travel and switch toys without a stuck press', async (t) => {
  const p = await opened(t, pageUrl + '#play-bell');
  await p.focus('#model');
  await p.keyboard.down('Space');
  await phase(p, 500);
  await p.keyboard.up('Space');
  await phase(p, 1000);
  await p.click('#auto');
  await p.keyboard.press('2');
  await p.waitForSelector('.playing #act[data-model="wheel"]');
  assert.equal(await p.getAttribute('#auto', 'aria-pressed'), 'false');
  await p.focus('#deskSwitch a[aria-current]');
  await p.keyboard.press('ArrowRight');
  const next = catalog.order[(catalog.order.indexOf('wheel') + 1) % catalog.order.length];
  await p.waitForSelector(`#deskSwitch a[href="#play-${next}"][aria-current]:focus`);
  await p.keyboard.press('Escape');
  await p.waitForSelector('#pickGrid a');
});
test('Paint persists through inspection and language changes, and can be reset', async (t) => {
  const p = await opened(t, pageUrl + '#play-bird', {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
  });
  const color = '#295998';
  await p.tap('#mix');
  await p.selectOption('#inkPart', 'bird');
  await p.tap('#palette button[data-color="' + color + '"]');
  await p.tap('#paintDone');
  await p.tap('#inspect');
  await p.waitForSelector('#playOpen');
  await p.tap('#lang');
  await p.tap('#playOpen');
  await p.tap('#mix');
  await p.selectOption('#inkPart', 'bird');
  assert.equal(await p.inputValue('#inkColor'), color);
  await p.tap('#saveInk');
  const entry = JSON.parse(await getDownload(p, '#content [download$=".inside.json"]'));
  assert.equal(entry.name, 'Pecking bird');
  assert(entry.parts.find((part) => part.id === 'bird').shapes.some((s) => s.color === color));
  const page = await getDownload(p, '#content [download$=".html"]');
  assert.equal(page.replace(/\r\n/g, '\n'), build(entry).replace(/\r\n/g, '\n'));
  await p.keyboard.press('Escape');
  await p.tap('#undoPaint');
  assert(await p.isDisabled('#undoPaint'));
  assert.notEqual(await p.inputValue('#inkColor'), color);
});
test('A local model makes an offline viewer without including script markup or other models', async (t) => {
  const p = await opened(t);
  const raw = load(example);
  raw.name = 'Clip & bell ★';
  raw.parts[0].note = 'A & B. Lines\u2028remain plain text.';
  await p.setInputFiles('#file', {
    name: 'clip.inside.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(raw)),
  });
  await current(p, 'local');
  await p.click('#playOpen');
  await p.click('#mix');
  await p.click('#saveInk');
  const html = await getDownload(p, '#content a[download$=".html"]');
  assert.equal(html.replace(/\r\n/g, '\n'), build(raw).replace(/\r\n/g, '\n'));
  assert(!html.includes('window.InsideToys'));
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-play-'));
  const file = path.join(temp, 'toy.html');
  fs.writeFileSync(file, html);
  t.after(() => {
    fs.unlinkSync(file);
    fs.rmdirSync(temp);
  });
  const single = await opened(t, pathToFileURL(file).href);
  assert.equal(await single.textContent('h1'), raw.name);
  assert.equal(await single.locator('h1 b').count(), 0);
  await single.click('#act');
  await phase(single, 1000);
});
test('Manual paint and preview fit narrow and tablet widths in both languages', async (t) => {
  const p = await opened(t, pageUrl + '#play-wheel');
  for (const width of [320, 390, 760, 768, 1024, 1420]) {
    await p.setViewportSize({ width, height: 780 });
    await p.click('#lang');
    await p.click('#mix');
    await p.waitForFunction(
      () => document.querySelector('#model').width === document.querySelector('#model').clientWidth
    );
    for (const selector of ['#paintDone', '#saveInk', '#inkColor', '#mix', '#inkPart']) {
      const box = await p.locator(selector).boundingBox();
      assert.ok(
        box.x >= 0 && box.x + box.width <= width + 1 && box.y + box.height <= 781,
        selector + ' ' + width
      );
    }
    assert.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await p.click('#paintDone');
    assert(await p.isVisible('#deskSwitch'));
  }
});
test('Without WebGL, Play offers labelled images and a working route to the parts list', async (t) => {
  const flat = await chromium.launch({ channel, args: ['--disable-webgl'] });
  const p = await opened(t, pageUrl + '#play-bird', { viewport: { width: 390, height: 844 } }, flat);
  t.after(() => flat.close());
  for (const id of toys) {
    await p.click('#deskSwitch a[href="#play-' + id + '"]');
    await p.locator('#flat img[src$="play-' + id + '.webp"]').evaluate((img) => img.decode());
    assert.equal(await p.getAttribute('#flat img', 'alt'), await p.textContent('h1'));
    assert.equal(await p.isVisible('#mix'), false);
    await p.click('#flat button');
    assert((await p.locator('.row').count()) >= 4);
    await p.keyboard.press('Escape');
  }
});

test('The tray keeps the active toy visible on narrow screens, including after rotation', async (t) => {
  const p = await opened(t, pageUrl + '#play-bird', {
    viewport: { width: 320, height: 568 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  assert.deepEqual(toys.slice(0, 4), ['bird', 'wheel', 'bell', 'clothespin']);
  const visible = async (id) => {
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
    await p.waitForFunction(() => {
      const shelf = document.querySelector('#deskSwitch').getBoundingClientRect();
      const el = document.querySelector('#deskSwitch [aria-current]');
      const b = el.getBoundingClientRect();
      return (
        b.left >= shelf.left - 1 &&
        b.right <= shelf.right + 1 &&
        el.contains(document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2))
      );
    });
    assert.ok(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.documentElement.scrollHeight <= innerHeight + 1
      )
    );
  };
  const order = await p
    .locator('#deskSwitch a')
    .evaluateAll((els) => els.map((a) => a.hash.slice(6)));
  assert.deepEqual([...order].sort(), [...toys, ...ids].sort());
  for (const [i, id] of toys.slice(0, 12).entries()) {
    await p.keyboard.press('1234567890[]'[i]);
    await visible(id);
  }
  await p.focus('#deskSwitch [aria-current]');
  await p.keyboard.press('Home');
  await visible(order[0]);
  for (const id of order.slice(1)) {
    await p.tap('#toyNext');
    await visible(id);
  }
  await p.tap('#toyNext');
  await visible(order[0]);
  await p.tap('#toyPrev');
  await visible(order.at(-1));
  await p.focus('#deskSwitch [aria-current]');
  await p.keyboard.press('Home');
  await visible(order[0]);
  await p.keyboard.press('End');
  await visible(order.at(-1));
  await p.tap('#lang');
  for (const [width, height] of [
    [568, 320],
    [844, 390],
    [390, 844],
    [768, 1024],
    [1280, 720],
  ]) {
    await p.setViewportSize({ width, height });
    await visible(order.at(-1));
  }
});

test('A spinner follows the rim in either direction and stops when touched', async (t) => {
  const p = await opened(t, pageUrl + '#play-spinner');
  const [x, y] = await centre(p, '#model');
  const box = await p.locator('#model').boundingBox();
  const r = Math.min(box.width, box.height) * 0.31;
  for (const sign of [1, -1]) {
    await p.mouse.move(x, y - r);
    await p.mouse.down();
    const base = +(await p.inputValue('#time'));
    for (let i = 1; i <= 6; i++) {
      const a = (sign * i * Math.PI) / 18;
      await p.mouse.move(x + r * Math.sin(a), y - r * Math.cos(a));
    }
    await p.waitForFunction(
      ({ base, sign }) => {
        const travel = ((+document.querySelector('#time').value - base) * sign + 1000) % 1000;
        return Math.abs(travel - 1000 / 6) < 3;
      },
      { base, sign }
    );
    await p.mouse.up();
    await p.waitForSelector('#act[aria-label="停住"]');
    await p.mouse.click(x, y);
    await p.waitForSelector('#act[aria-label="拨一下"]');
    const stopped = await p.inputValue('#time');
    await p.waitForTimeout(120);
    assert.equal(await p.inputValue('#time'), stopped);
  }
  await p.click('#act');
  await p.waitForSelector('#act[aria-label="停住"]');
  await p.keyboard.press('7');
  await p.waitForSelector('#act[data-model="binder"]');
  await p.keyboard.press('6');
  await p.waitForSelector('#act[data-model="spinner"]');
  await phase(p, 0);
  await p.emulateMedia({ reducedMotion: 'reduce' });
  await p.click('#act');
  await phase(p, 250);
});

test('Touch opens and closes the fan, and cancelling a squeeze releases the clip', async (t) => {
  const p = await opened(t, pageUrl + '#play-fan', {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  });
  const c = await p.context().newCDPSession(p);
  const touch = (type, x, y) =>
    c.send('Input.dispatchTouchEvent', {
      type,
      touchPoints: x == null ? [] : [{ x, y, id: 1 }],
    });
  await phase(p, 750);
  const [x, y] = await centre(p, '#model');
  await touch('touchStart', x, y);
  await touch('touchMove', x + 116, y);
  await phase(p, 1000);
  await touch('touchMove', x - 130, y);
  await phase(p, 0);
  await touch('touchEnd');
  await p.tap('#act');
  await phase(p, 250);
  await p.tap('#deskSwitch [href="#play-binder"]');
  await p.waitForSelector('#act[data-model="binder"]');
  const [cx, cy] = await centre(p, '#model');
  await touch('touchStart', cx, cy + 60);
  await phase(p, 500);
  await touch('touchCancel');
  await phase(p, 1000);
  await touch('touchStart', ...(await centre(p, '#act')));
  await phase(p, 500);
  await p.evaluate(() => (location.hash = 'inspect-binder'));
  await current(p, 'binder');
  await touch('touchEnd');
  await phase(p, 0);
  await p.tap('#playOpen');
  await p.tap('#act');
  await phase(p, 1000);
});

test('Each new toy keeps its controls after saving and reopening a single HTML file', async (t) => {
  const p = await opened(t, pageUrl + '#play-fan');
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'inside-exports-'));
  t.after(() => fs.rmdirSync(dir));
  for (const [id, rest, after] of [
    ['fan', 750, 1000],
    ['spinner', 0, 250],
    ['binder', 0, 1000],
    ['pop', 0, 1000],
    ['counter', 0, 1000],
    ['pinwheel', 0, 250],
    ['switches', 0, 1000],
    ['dial', 0, 1000],
  ]) {
    await p.goto(pageUrl + '#play-' + id);
    await p.waitForSelector('#act[data-model="' + id + '"]');
    await p.click('#mix');
    await p.click('#saveInk');
    const html = await getDownload(p, '#content [download$=".html"]');
    assert(!html.includes('window.InsideToys'));
    assert(!html.includes('window.InsideTray'));
    const file = path.join(dir, id + '.html');
    fs.writeFileSync(file, html);
    try {
      const single = await opened(t, pathToFileURL(file).href, { reducedMotion: 'reduce' });
      await phase(single, rest);
      await single.click('#act');
      await phase(single, after);
      if (id === 'counter' || id === 'pop')
        assert.equal(await single.textContent('#toyClear b'), id === 'counter' ? '01' : '1/16');
      await single.close();
    } finally {
      fs.unlinkSync(file);
    }
    await p.keyboard.press('Escape');
    await p.click('#paintDone');
  }
});
const waitForCount = (page, text) =>
  page.waitForFunction((text) => document.querySelector('#toyClear b').textContent === text, text);

test('A quick swipe flips each bubble once even when the pointer doubles back', async (t) => {
  const p = await opened(t, pageUrl + '#play-pop', { viewport: { width: 1100, height: 720 } });
  await waitForCount(p, '0/16');
  await p.mouse.move(427, 195);
  await p.mouse.down();
  await p.mouse.move(700, 211);
  await p.mouse.move(427, 195);
  await p.mouse.up();
  await waitForCount(p, '4/16');
  await p.click('#toyClear');
  await waitForCount(p, '0/16');
  await p.waitForTimeout(170);
  await p.mouse.click(427, 195);
  await waitForCount(p, '1/16');
  await p.waitForTimeout(170);
  await p.mouse.click(427, 195);
  await waitForCount(p, '0/16');
  await p.click('#quietPlay');
  await p.waitForSelector('#leaveQuiet');
  assert(!(await p.isVisible('#deskBar')));
  await p.keyboard.press('Space');
  await waitForCount(p, '1/16');
  await p.keyboard.press('Escape');
  assert(await p.isVisible('#deskBar'));
  await p.keyboard.press('f');
  await p.click('#leaveQuiet');
  assert(await p.isVisible('#quietPlay'));
});
test('A held plunger counts once, 09 carries and reset clears both drums on touch', async (t) => {
  const p = await opened(t, pageUrl + '#play-counter', {
    viewport: { width: 390, height: 800 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await waitForCount(p, '00');
  await p.mouse.move(...(await centre(p, '#act')));
  await p.mouse.down();
  await phase(p, 500);
  await p.waitForTimeout(180);
  await waitForCount(p, '01');
  await p.mouse.up();
  await phase(p, 1000);
  for (let i = 2; i <= 10; i++) {
    await p.tap('#act');
    await waitForCount(p, String(i).padStart(2, '0'));
  }
  await p.tap('#inspect');
  await current(p, 'counter');
  await waitForCount(p, '10');
  await p.goBack();
  await p.waitForSelector('.playing #act');
  await waitForCount(p, '10');
  await p.touchscreen.tap(311, 390);
  await waitForCount(p, '00');
  await p.touchscreen.tap(195, 243);
  await waitForCount(p, '01');
  await p.tap('#toyClear');
  await waitForCount(p, '00');
});
test('A painted toy survives reload, undo and a backup round trip', async (t) => {
  const p = await opened(t, pageUrl + '#play-bird');
  const row = '#boxList [data-action="open"]';
  await p.click('#mix');
  await p.selectOption('#inkPart', 'bird');
  await p.click('#palette button[data-color="#295998"]');
  await p.click('#saveInk');
  await p.click('#boxSave');
  await p.fill('#boxName', 'Blue bird');
  await p.click('#boxConfirm');
  await p.waitForSelector(row);
  const backup = await getDownload(p, '#boxBackup');
  assert.equal(JSON.parse(backup).items.length, 1);
  assert(
    JSON.parse(backup)
      .items[0].parts.find((x) => x.id === 'bird')
      .shapes.some((x) => x.color === '#295998')
  );
  await p.reload();
  await p.click('#boxOpen');
  await p.waitForSelector(row);
  assert.match(await p.innerText(row), /Blue bird/);
  await p.click('#boxList [data-action="remove"]');
  await p.click('#boxUndo');
  await p.waitForSelector(row);
  await p.setInputFiles('#boxFile', {
    name: 'box.json',
    mimeType: 'application/json',
    buffer: Buffer.from(backup),
  });
  await p.click('#boxConfirm');
  await p.waitForSelector('#boxList li:nth-child(2)');
  assert.equal(await p.locator(row).count(), 2);
  await p.locator(row).last().click();
  await p.waitForSelector('#act[data-model="local"]');
  assert.equal(await p.innerText('h1'), 'Blue bird');
  await p.click('#mix');
  await p.selectOption('#inkPart', 'bird');
  assert.equal(await p.inputValue('#inkColor'), '#295998');
});
test('The full shelf works at phone size. Stars and recent survive a reload', async (t) => {
  const p = await opened(t, pageUrl, {
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: 'reduce',
  });
  const tile = '#pickGrid a';
  assert.equal(await p.locator(tile).count(), Math.min(80, catalog.order.length));
  await showShelf(p);
  assert.equal(await p.locator(tile).count(), toys.length + ids.length);
  assert.equal(await p.evaluate(() => !!window.THREE), false);
  await p.tap('[data-group="new"]');
  await showShelf(p);
  assert.equal(await p.locator(tile).count(), catalog.fresh.length);
  await p.tap('[data-group="all"]');
  await showShelf(p);
  for (const [i, target] of (await p.locator(tile).all()).entries()) {
    if (i >= 12) await target.scrollIntoViewIfNeeded();
    assert(
      await target.evaluate((a) => {
        const r = a.getBoundingClientRect();
        return (
          r.bottom <= innerHeight + 1 &&
          r.top >= 0 &&
          a.contains(document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2))
        );
      })
    );
  }
  await p.tap('.sample:has([data-id="switches"]) .saveStar');
  await p.tap('.tile[data-id="switches"]');
  await waitForCount(p, '0/4');
  await p.touchscreen.tap(96, 377);
  await waitForCount(p, '1/4');
  await p.touchscreen.tap(105, 333);
  await waitForCount(p, '0/4');
  await p.mouse.move(96, 377);
  await p.mouse.down();
  await p.mouse.move(273, 386);
  await p.mouse.up();
  await waitForCount(p, '4/4');
  await p.tap('#pickAll');
  await p.waitForSelector(tile);
  await showShelf(p);
  await p.tap('.tile[data-id="dial"]');
  await p.waitForSelector('#act[data-model="dial"]');
  await p.tap('#pickAll');
  await p.reload();
  await p.tap('[data-group="recent"]');
  assert.deepEqual(await p.locator(tile).evaluateAll((els) => els.map((a) => a.dataset.id)), [
    'dial',
    'switches',
  ]);
  await p.tap('[data-group="stars"]');
  assert.equal(await p.locator(tile).count(), 1);
  await p.tap('.saveStar');
  await p.waitForSelector('#pickEmpty');
  await p.tap('#pickEmpty button');
  await p.tap('[data-group="turn"]');
  assert.equal(await p.locator('.tile[data-id="switches"]').count(), 0);
  await showShelf(p);
  await p.tap('.tile[data-id="pinwheel"]');
  await p.waitForSelector('#act[data-model="pinwheel"]');
  await p.tap('#act');
  await phase(p, 250);
  await p.tap('#pickAll');
  await p.waitForSelector('[data-group="turn"][aria-pressed=true]');
});
test('Bilingual search, slash shortcut and direct navigation from a mechanical view', async (t) => {
  const p = await opened(t, pageUrl + '#inspect-gears');
  await p.keyboard.press('/');
  await p.waitForSelector('#pickSearch:focus');
  await p.keyboard.type('dial');
  assert.equal(await p.locator('#pickGrid a').first().getAttribute('data-id'), 'dial');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#act[data-model="dial"]');
  await p.keyboard.press('g');
  await p.waitForSelector('#pickSearch');
  await p.click('#lang');
  await p.waitForSelector('html[lang="en"] #pickSearch');
  await p.fill('#pickSearch', '风车');
  await p.keyboard.press('Enter');
  await p.waitForSelector('#act[data-model="pinwheel"]');
  assert.match(await p.innerText('h1'), /pinwheel/i);
  await p.click('#pickAll');
  await p.waitForSelector('#pickSearch');
  await p.click('[data-group=all]');
  await p.click('#pickRandom');
  await p.waitForSelector('#model:visible');
  assert(!p.url().endsWith('play-pinwheel'));
});
test('A thousand catalogue records are searchable without constructing a thousand cards', async (t) => {
  const p = await opened(t, pageUrl);
  const stats = await p.evaluate(() => {
    const app = document.getElementById('app');
    const $ = (s) => document.querySelector(s);
    const make = (tag, text, cls = '') =>
      Object.assign(document.createElement(tag), { className: cls, textContent: text });
    $('#picker').remove();
    $('#pickAll').remove();
    const picker = InsidePicker({
      app,
      $,
      make,
      resource: () => 'images/thumb/pen.webp',
      icon: () => '',
      t: (zh) => zh,
    });
    picker.bind();
    const entries = Array.from({ length: 1000 }, (_, i) => ({
      id: 'part' + i,
      name: '件' + i,
      short: '件' + i,
      toy: true,
      motion: 'press',
    }));
    picker.open(entries);
    const count = () => document.querySelectorAll('#pickGrid a').length;
    const shown = count();
    $('#pickNext').click();
    const next = $('#pickGrid').children[shown].querySelector('a').dataset.id;
    $('#pickSearch').value = '件999';
    $('#pickSearch').dispatchEvent(new Event('input'));
    return { shown, next, results: count(), id: $('#pickGrid a').dataset.id, engine: !!window.THREE };
  });
  assert.deepEqual(stats, { shown: 80, next: 'part80', results: 1, id: 'part999', engine: false });
});
test('Remote mode requests only chosen models. An old response cannot replace a newer choice', async (t) => {
  const p = await browser.newPage({ offline: true });
  t.after(() => p.close());
  p.setDefaultTimeout(5500);
  const errors = [],
    urls = [];
  p.on('pageerror', (e) => errors.push(e.message));
  let release;
  const gate = new Promise((resolve) => {
    release = resolve;
  });
  let fail = true;
  await p.route('**/*', async (route) => {
    const u = new URL(route.request().url());
    if (u.hostname !== 'inside.test') return route.abort();
    const id = u.pathname.slice(1) || 'index.html';
    urls.push(id);
    if (id === 'examples/dial.inside.json') await gate;
    if (id === 'examples/bell.inside.json' && fail) {
      fail = false;
      return route.fulfill({ status: 503, body: '' });
    }
    const file = path.resolve(root, id);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file))
      return route.fulfill({ status: 404, body: '' });
    return route.fulfill({ path: file });
  });
  await p.goto('https://inside.test/');
  await p.waitForSelector('#pickGrid a');
  assert(
    !urls.some(
      (s) =>
        s.startsWith('guides/') ||
        s.startsWith('examples/') ||
        /three.min|models.js|player.js/.test(s)
    )
  );
  const loading = p.waitForRequest('**/examples/dial.inside.json');
  await showShelf(p);
  await p.click('.tile[data-id=dial]');
  await loading;
  await p.click('.tile[data-id=pop]');
  await waitForCount(p, '0/16');
  release();
  await p.waitForFunction(() => !!InsideLoader.model('dial'));
  assert.equal(await p.getAttribute('#act', 'data-model'), 'pop');
  await p.click('#pickAll');
  await showShelf(p);
  await p.click('.tile[data-id=dial]');
  await p.waitForSelector('#act[data-model=dial]');
  assert.equal(urls.filter((s) => s === 'examples/dial.inside.json').length, 1);
  await p.click('#pickAll');
  await showShelf(p);
  await p.click('.tile[data-id=bell]');
  await p.waitForSelector('#toast:not([hidden])');
  await showShelf(p);
  await p.click('.tile[data-id=bell]');
  await p.waitForSelector('#act[data-model=bell]');
  assert.deepEqual(
    urls.filter((s) => s.startsWith('examples/')),
    [
      'examples/dial.inside.json',
      'examples/pop.inside.json',
      'examples/bell.inside.json',
      'examples/bell.inside.json',
    ]
  );
  assert.deepEqual(errors, []);
});
test('A burst of taps reaches the mallet and audio once per manual hit. Muting keeps the count.', async (t) => {
  const p = await opened(t, pageUrl + '#play-mokugyo', {
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  await p.evaluate(() => {
    window.strikes = [];
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.strikes.push(this.buffer);
      return start.apply(this, args);
    };
  });
  const voices = () => p.evaluate(() => window.strikes.length);
  assert.equal(await voices(), 0);
  const [x, y] = await centre(p, '#model');
  for (let i = 0; i < 12; i++) await p.mouse.click(x, y);
  for (let i = 0; i < 12; i++) await p.keyboard.press('Space');
  await p.touchscreen.tap(x, y);
  await p.tap('#act');
  await waitForCount(p, '26');
  assert.equal(await voices(), 26);
  await p.click('#timbre');
  await p.keyboard.press('Space');
  await p.click('#timbre');
  await p.keyboard.press('Space');
  await waitForCount(p, '28');
  assert.equal(await p.evaluate(() => new Set(strikes).size), 3);
  assert.equal(await voices(), 30);
  await p.click('#sound');
  await p.keyboard.press('Space');
  await waitForCount(p, '29');
  assert.equal(await voices(), 30);
  await p.click('#toyClear');
  await waitForCount(p, '0');
  await p.click('#pickAll');
  await p.click('#recordOpen');
  assert.equal(await p.innerText('[data-stat=wood]'), '29');
  assert.equal(await p.innerText('[data-stat=total]'), '29');
});

test('Touch followed immediately by Space counts once for each input, and Enter still works', async (t) => {
  const p = await opened(t, pageUrl + '?lang=en', {
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await p.tap('.tile[data-id="mokugyo"]');
  await p.waitForSelector('#act[data-model=mokugyo]');
  await p.tap('#act');
  await waitForCount(p, '1');
  await p.focus('#act');
  for (let i = 0; i < 7; i++) await p.keyboard.press('Space');
  await p.keyboard.press('Enter');
  await phase(p, 1000);
  assert.equal(await p.textContent('#toyClear b'), '9');
  await p.tap('#pickAll');
  await p.tap('#recordOpen');
  assert.equal(await p.textContent('[data-stat=wood]'), '9');
});

test('Local player records persist. Auto, viewing and reset do not add plays.', async (t) => {
  const p = await opened(t, pageUrl, { viewport: { width: 320, height: 650 }, hasTouch: true });
  const stats = async (n, distinct, wood) => {
    await p.tap('#recordOpen');
    assert.deepEqual(
      await p.locator('[data-stat]').allTextContents(),
      [n, distinct, wood].map(String)
    );
    assert(
      await p.evaluate(
        () =>
          document.documentElement.scrollWidth <= innerWidth &&
          document.querySelector('dialog').scrollWidth <=
            document.querySelector('dialog').clientWidth + 1
      )
    );
  };
  const back = async () => {
    await p.tap('#pickAll');
    await p.waitForSelector('#pickGrid .tile');
  };
  const toy = async (id) => {
    await showShelf(p);
    await p.tap('.tile[data-id="' + id + '"]');
    await p.waitForSelector('#act[data-model="' + id + '"]');
  };
  await stats(0, 0, 0);
  await p.tap('#close');
  await toy('mokugyo');
  await p.keyboard.press('Space');
  await p.tap('#act');
  await waitForCount(p, '2');
  await p.tap('#auto');
  await p.waitForTimeout(740);
  await p.tap('#auto');
  await p.tap('#toyClear');
  await back();
  await toy('capsule');
  await p.tap('#act');
  await back();
  await toy('camera');
  await back();
  await p.reload();
  await stats(3, 2, 2);
  await p.tap('[data-player="1"]');
  await p.tap('#close');
  await toy('stamp');
  await p.tap('#act');
  await back();
  await stats(1, 1, 0);
  await p.tap('#pauseRecord');
  await p.tap('#close');
  await toy('roly');
  await p.tap('#act');
  await back();
  await stats(1, 1, 0);
  await p.tap('#pauseRecord');
  await p.tap('#clearRecord');
  await p.tap('#confirmClear');
  assert.equal(await p.textContent('[data-stat=total]'), '0');
  await p.tap('[data-player="0"]');
  await p.tap('.logToy[href="#play-mokugyo"]');
  await p.waitForSelector('#act[data-model=mokugyo]');
  await p.tap('#act');
  await back();
  await stats(4, 2, 3);
});
test('All entries share the shelf, tray, inspection links and local totals, including old deep links', async (t) => {
  const p = await opened(t, pageUrl);
  await showShelf(p);
  const cards = await p.locator('.tile').evaluateAll((tiles) => tiles.map((a) => a.hash));
  assert.equal(new Set(cards).size, catalog.order.length);
  assert(cards.every((h) => h.startsWith('#play-')));
  await p.click('.tile[data-id=pen]');
  await p.waitForSelector('.playing #act[data-model="pen"]');
  assert.deepEqual(
    await p.locator('#deskSwitch a').evaluateAll((links) => links.map((a) => a.hash)),
    cards
  );
  for (const id of ids) {
    await p.goto(pageUrl + '#' + id);
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
    assert.equal(await p.getAttribute('#deskSwitch [aria-current]', 'href'), '#play-' + id);
    assert.equal((await p.innerText('#number')).split(' / ')[1], String(catalog.order.length));
    assert(
      await p.locator('#deskSwitch [aria-current] img').evaluate(async (img) => {
        await img.decode();
        return img.naturalWidth > 0;
      })
    );
    await p.click('#act');
    await p.click('#inspect');
    await current(p, id);
    assert.equal(await p.locator('nav a').count(), cards.length);
    assert.equal(await p.getAttribute('#playOpen', 'href'), '#play-' + id);
    await p.click('#playOpen');
    await p.waitForSelector('.playing #act[data-model="' + id + '"]');
  }
  await p.click('#pickAll');
  await p.click('#recordOpen');
  assert.equal(await p.innerText('[data-stat=distinct]'), '5');
  assert.equal(await p.innerText('[data-stat=total]'), '5');
  await p.click('.logToy[href="#play-gears"]');
  await p.waitForSelector('.playing #act[data-model="gears"]');
});
test('The all-toys shortcut clears a filter. Direct hits drive all three rounds', async (t) => {
  const p = await opened(t, pageUrl, {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await p.fill('#pickSearch', '木鱼');
  await p.tap('.tile[data-id=mokugyo]');
  await p.tap('#roundOpen');
  await p.tap('[data-game="0"]');
  await p.tap('#act');
  assert.equal(await p.textContent('#score'), '抢跑了');
  await p.tap('#roundAgain');
  await p.waitForSelector('#rounds[data-state="go"]');
  await p.keyboard.press('Space');
  assert.match(await p.innerText('#score'), /ms$/);
  await p.tap('#changeRound');
  await p.tap('[data-game="1"]');
  await p.keyboard.press('Space');
  await p.keyboard.press('Space');
  assert.match(await p.innerText('#score'), /^早了/);
  await p.tap('#changeRound');
  await p.tap('[data-game="2"]');
  for (let i = 0; i < 5; i++) await p.keyboard.press('Space');
  assert.equal(await p.innerText('#score'), '5 下');
  await p.tap('#trayAll');
  await showShelf(p);
  await p.waitForSelector('.tile[data-id=clothespin]');
  assert.equal(await p.inputValue('#pickSearch'), '');
  const last = await p.locator('.tile').nth(39).boundingBox();
  assert(last.y + last.height <= 844);
  await p.tap('.tile[data-id=clothespin]');
  await p.waitForSelector('.playing #act[data-model=clothespin]');
  assert.equal(await p.isVisible('#rounds'), false);
  await p.click('#deskSwitch a[href="#play-drum"]');
  await p.waitForSelector('#deskSwitch a[href="#play-drum"][aria-current]');
  await p.focus('#deskSwitch [aria-current]');
  await p.keyboard.press('Space');
  await waitForCount(p, '1');
});
test('A guided assembly seats each part, allows undo and returns to the same toy', async (t) => {
  const p = await opened(t, pageUrl + '#play-mokugyo', {
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  await p.click('#inspect');
  await p.click('#assemble');
  await p.waitForSelector('#fitGuide:not([hidden])');
  const [x, y] = await centre(p, '#handle'),
    [tx, ty] = await centre(p, '#socket');
  await p.mouse.move(x, y);
  await p.mouse.down();
  await p.mouse.move(tx, ty, { steps: 5 });
  await p.mouse.up();
  await p.waitForSelector('#kit[data-step="1"]');
  await p.click('#undoFit');
  await p.waitForSelector('#kit[data-step="0"]');
  await p.waitForFunction(
    () => document.querySelector('#fitLine').getBoundingClientRect().height > 35
  );
  await p.touchscreen.tap(x, y);
  await p.waitForSelector('#kit[data-step="1"]');
  await p.click('#lang');
  await p.waitForSelector('html[lang="en"] #kit[data-step="1"]');
  const n = await p.locator('#buildTrack i').count();
  for (let i = 1; i < n; i++) {
    await p.click('#fit');
    await p.waitForSelector('#kit[data-step="' + (i + 1) + '"]');
  }
  assert.equal(await p.innerText('#fit'), 'Try it');
  await p.click('#fit');
  await p.waitForSelector('.playing #act[data-model=mokugyo]');
  await p.click('#pickAll');
  await p.click('#recordOpen');
  assert.equal(await p.innerText('[data-stat=total]'), '0');
});
test('Every assembly guide covers the real parts exactly once in both languages', async (t) => {
  const p = await opened(t, pageUrl, { reducedMotion: 'reduce' });
  const result = await p.evaluate(async () => {
    const data = [...InsideLibrary(false), InsideExample(false), InsideRockerData(false)];
    for (const o of data) await InsideLoader.prepare(o.id, false);
    for (const id of Object.keys(InsideTray)) {
      await InsideLoader.prepare(id, true);
      data.push({ ...InsideLoader.model(id), id });
    }
    return data.map(({ id, parts }) => {
      const guide = InsideLoader.guide(id).notes;
      return {
        id,
        actual: parts.map((p) => p.id).sort(),
        groups: guide.steps.flatMap((row) => row[0].split(' ')).sort(),
        text: [guide.why, ...guide.steps.map((s) => s.slice(1))],
      };
    });
  });
  assert.equal(result.length, catalog.order.length);
  for (const { id, actual, groups, text } of result) {
    assert.deepEqual(groups, actual, id);
    assert.ok(text.length >= 4, id);
    for (const [cn, en] of text) {
      assert.match(cn, /[\u3400-\u9fff]/, id);
      assert.match(en, /[a-z]/i, id);
      assert.doesNotMatch(en, /[\u3400-\u9fff]/, id);
    }
  }
});
test('Topics narrow the tray for shuffle and exact searches cross topics', async (t) => {
  const p = await opened(t, pageUrl, { viewport: { width: 360, height: 760 }, hasTouch: true });
  const labs = catalog.topics.findIndex((g) => g.name[1] === 'Lab');
  const select = '#pickTopic',
    key = 'topic-' + labs;
  await p.selectOption(select, key);
  const cards = p.locator('#pickGrid a');
  const ids = await cards.evaluateAll((els) => els.map((a) => a.dataset.id));
  assert.deepEqual(
    ids,
    catalog.order.filter((id) => catalog.topics[labs].items.includes(id)).slice(0, 80)
  );
  await p.tap('#pickRandom');
  await p.waitForSelector('#act[data-model]');
  const chosen = await p.getAttribute('#act', 'data-model');
  const members = catalog.order.filter((id) => catalog.topics[labs].items.includes(id));
  assert(members.includes(chosen));
  const tray = p.locator('#deskSwitch a');
  assert.deepEqual(await tray.evaluateAll((links) => links.map((a) => a.hash.slice(6))), members);
  await p.focus('#deskSwitch a[aria-current]');
  await p.keyboard.press('ArrowRight');
  const next = members[(members.indexOf(chosen) + 1) % members.length];
  await p.waitForSelector('#act[data-model="' + next + '"]');
  await p.keyboard.press('3');
  await p.waitForSelector('#act[data-model="bell"]');
  assert.equal(await tray.count(), catalog.order.length);
  await p.tap('#pickAll');
  assert.equal(await p.inputValue(select), key);
  await p.fill('#pickSearch', 'bell');
  assert.equal(await cards.first().getAttribute('data-id'), 'bell');
  assert.equal(await p.inputValue(select), 'all');
  await p.press('#pickSearch', 'Enter');
  await p.waitForSelector('#act[data-model=bell]');
  await p.click('#inspect');
  await p.waitForSelector('nav a[href="#inspect-bell"][aria-current]');
  const other = await p.locator('nav a[href="#inspect-prism"]').elementHandle();
  await other.click();
  await p.waitForSelector('nav a[href="#inspect-prism"][aria-current]');
  assert(await other.evaluate((a) => a.isConnected && a.hasAttribute('aria-current')));
});
test('Unplayed follows the active player, excludes real plays and ignores previews', async (t) => {
  const p = await opened(t, pageUrl + '?lang=en', {
    viewport: { width: 320, height: 667 },
    hasTouch: true,
    reducedMotion: 'reduce',
  });
  const all = catalog.order.length;
  await p.selectOption('#pickTopic', 'unplayed');
  const remaining = async (n) => {
    await p.waitForFunction(
      (n) => document.querySelector('#shelfTotal')?.textContent === String(n),
      n
    );
    assert.equal(await p.inputValue('#pickTopic'), 'unplayed');
    assert(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  };
  const open = async () => {
    await p.tap('[data-id="mokugyo"].tile');
    await p.waitForSelector('#act[data-model=mokugyo]');
  };
  await remaining(all);
  await open();
  await p.tap('#pickAll');
  await remaining(all);
  await open();
  await p.tap('#act');
  await p.tap('#pickAll');
  await remaining(all - 1);
  assert.equal(await p.locator('[data-id="mokugyo"].tile').count(), 0);
  const switchTo = async (slot) => {
    await p.tap('#recordOpen');
    await p.tap('[data-player="' + slot + '"]');
    await p.tap('#close');
  };
  await switchTo(1);
  await remaining(all);
  await switchTo(0);
  await remaining(all - 1);
  await p.tap('#pickRandom');
  await p.waitForSelector('.playing #act');
  assert.notEqual(await p.getAttribute('#act', 'data-model'), 'mokugyo');
});
