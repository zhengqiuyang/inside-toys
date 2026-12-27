/* Recreate WebGL fallback plates, thumbnails and the README pictures from the real site. */
'use strict';
const { chromium } = require('playwright');
const { writeFileSync, mkdirSync } = require('node:fs');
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
    await p.goto(pathToFileURL(resolve(root, 'index.html')).href);
    await p.evaluate(() => document.fonts.ready);
    await p.waitForSelector('#model:visible', { timeout: 10000 });
    await p.waitForTimeout(250);
    const onlyDesk = process.argv.includes('--play');
    if (!onlyDesk) await p.screenshot({ path: resolve(out, 'inside.png') });
    const result = await p.evaluate((onlyDesk) => {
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
        const raw = key === 'clothespin' ? InsideClip : InsideToys[key];
        const o = InsideSpec.validate(raw);
        view.mount({ ...o, build: (T) => InsideSpec.create(T, raw) });
        view.draw({ phase: entry.start || 0, spread: 0, cut: 0 });
        pictures['play-' + key] = plate.toDataURL('image/webp', 0.935).split(',')[1];
      }
      view.destroy();
      plate.remove();
      return pictures;
    }, onlyDesk);
    for (const [id, b64] of Object.entries(result)) {
      const data = Buffer.from(b64, 'base64');
      if (data.length < 1000 || data.toString('ascii', 8, 12) !== 'WEBP')
        throw Error('Image failed: ' + id);
      writeFileSync(resolve(out, id + '.webp'), data);
      console.log(id, data.length);
    }
    if (!process.argv.includes('--plates')) {
      await p.reload();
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
