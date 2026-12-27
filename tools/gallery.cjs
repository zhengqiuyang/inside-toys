/* Recreate WebGL fallback plates, thumbnails and the README pictures from the real site. */
'use strict';
const { chromium } = require('playwright');
const { writeFileSync, mkdirSync, readFileSync } = require('node:fs');
const { resolve } = require('node:path');
const { pathToFileURL } = require('node:url');
const root = resolve(__dirname, '..');
const out = resolve(root, 'images');
async function gallery() {
  mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  try {
    const p = await browser.newPage({
      viewport: { width: 1480, height: 920 },
      offline: true,
      reducedMotion: 'reduce',
    });
    await p.goto(pathToFileURL(resolve(root, 'index.html')).href + '#inspect-pen');
    await p.evaluate(() => document.fonts.ready);
    await p.waitForSelector('#model:visible', { timeout: 10000 });
    await p.waitForTimeout(250);
    // Render just new or updated models, avoiding a re-encode of old WebP plates.
    const only = process.argv
      .find((x) => x.startsWith('--only='))
      ?.slice(7)
      .split(',');
    if (only)
      for (const id of only)
        if (!Object.hasOwn(require('../play/tray.js'), id)) throw Error('Unknown ID: ' + id);
    const onlyDesk = !!only || process.argv.includes('--play');
    if (!onlyDesk) await p.screenshot({ path: resolve(out, 'inside.png') });
    await p.evaluate(() => InsideLoader.prepare('bird', false));
    const result = await p.evaluate(
      ({ onlyDesk, only }) => {
        const plate = document.createElement('canvas');
        plate.style = 'position:absolute;width:1220px;height:910px;left:-2000px;top:0';
        document.body.append(plate);
        const view = InsideStage(plate, () => {});
        const models = [...InsideLibrary(false), InsideExample(false), InsideRockerData(false)];
        const pictures = {};
        if (!onlyDesk)
          for (const o of models) {
            view.mount({ ...o, builtin: true });
            view.draw({ phase: o.start || 0, spread: 0, cut: o.cut || 0 });
            pictures[o.id] = plate.toDataURL('image/webp', 0.935).split(',')[1];
          }
        plate.style.width = '900px';
        plate.style.height = '900px';
        for (const [key, entry] of Object.entries(InsideTray)) {
          if (only && !only.includes(key)) continue;
          const raw = key === 'clothespin' ? InsideClip : InsideToys[key];
          const o = InsideSpec.validate(raw);
          view.mount({ ...o, build: (T) => InsideSpec.create(T, raw) });
          // Posters may show an action pose while play starts at rest.
          view.draw({ phase: InsideManifest[key].poster ?? entry.start ?? 0, spread: 0, cut: 0 });
          pictures['play-' + key] = plate.toDataURL('image/webp', 0.935).split(',')[1];
        }
        view.destroy();
        plate.remove();
        return pictures;
      },
      { onlyDesk, only }
    );
    for (const [id, b64] of Object.entries(result)) {
      const data = Buffer.from(b64, 'base64');
      if (data.length < 1000 || data.toString('ascii', 8, 12) !== 'WEBP')
        throw Error('Image failed: ' + id);
      writeFileSync(resolve(out, id + '.webp'), data);
      console.log(id, data.length);
    }
    // Small shelf views use the same projection as the large fallback plates.
    const thumbs = resolve(out, 'thumb');
    mkdirSync(thumbs, { recursive: true });
    const originals = {};
    for (const id of only
      ? Object.keys(result)
      : [
          'pen',
          'gears',
          'iris',
          'switch',
          'rocker',
          ...Object.keys(require('../play/tray.js')).map((k) => 'play-' + k),
        ])
      originals[id] = readFileSync(resolve(out, id + '.webp')).toString('base64');
    const preview = await p.evaluate(async (originals) => {
      const canvas = document.createElement('canvas'),
        ctx = canvas.getContext('2d'),
        data = {};
      for (const id of Object.keys(originals)) {
        const im = new Image();
        im.src = 'data:image/webp;base64,' + originals[id];
        await im.decode();
        canvas.width = 320;
        canvas.height = Math.round((im.height * 320) / im.width);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(im, 0, 0, canvas.width, canvas.height);
        data[id] = canvas.toDataURL('image/webp', 0.89).split(',')[1];
      }
      return data;
    }, originals);
    for (const [id, b64] of Object.entries(preview))
      writeFileSync(resolve(thumbs, id + '.webp'), Buffer.from(b64, 'base64'));
    if (!process.argv.includes('--plates')) {
      await p.goto(pathToFileURL(resolve(root, 'index.html')).href + '#all');
      await p.reload();
      await p.waitForSelector('#pickGrid a');
      await p.evaluate(async () => {
        // Keep a second page of toys in the README while the full shelf still fits.
        if (InsideCatalog.order.length <= 160 && !document.querySelector('#pickPages').hidden) {
          document.querySelector('#pickNext').click();
          document.activeElement.blur();
          window.scrollTo(0, 0);
        }
        await document.fonts.ready;
        await Promise.all(Array.from(document.querySelectorAll('#picker img'), (im) => im.decode()));
      });
      await p.screenshot({ path: resolve(out, 'picker.png'), fullPage: true });
      await p.goto(pathToFileURL(resolve(root, 'index.html')).href + '#play-bird');
      await p.waitForSelector('.playing #act');
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(500);
      await p.screenshot({ path: resolve(out, 'play.png') });
    }
  } finally {
    await browser.close();
  }
}
gallery().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
