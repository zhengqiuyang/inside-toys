/* Render the project trailer from the actual meshes, with no network or sample assets.
 * Usage: node tools/film.cjs /new/path.mp4
 * For a contact sheet, pass a directory and --proof instead.
 */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');
const fps = 30,
  duration = 36;
const out = process.argv[2],
  proof = process.argv[3] === '--proof';

async function prepare() {
  const W = 1920,
    H = 1080;
  const stage = document.createElement('canvas');
  Object.assign(stage.style, {
    width: W + 'px',
    height: H + 'px',
    position: 'fixed',
    left: '-2400px',
    top: '0',
  });
  document.body.append(stage);
  const viewer = InsideStage(stage, () => {});
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const c = sheet.getContext('2d', { alpha: false });
  const clip = { ...InsideClip, id: 'clip', build: (T) => InsideSpec.create(T, InsideClip) };
  const models = [...InsideLibrary(false), InsideExample(false), InsideRockerData(false), clip];
  const sections = [
    [0, 5.2, 0, '按动圆珠笔', 'CLICK PEN', '按住笔帽。松手时，橙色凸轮还会再转一点。'],
    [5.2, 8, 0, '旋转凸轮', 'CAM', '凸棱滑进深槽，笔尖缩回去。'],
    [8, 13.6, 1, '行星齿轮组', 'PLANETARY GEARS', '红轴转四圈，黑色支架转一圈。'],
    [13.6, 19.2, 2, '镜头光圈', 'LENS IRIS', '转动拨环，九片薄叶一起收拢。'],
    [19.2, 24.8, 3, '机械键盘轴', 'KEY SWITCH', '按到一半，金色触点就碰到了一起。'],
    [24.8, 29.6, 4, '翘板开关', 'ROCKER SWITCH', '右边按下去，铜片的左端落下来。'],
    [29.6, 33.4, 5, '木质晾衣夹', 'CLOTHESPIN', '捏住木柄，夹口张开。'],
    [33.4, 36, 0, '按动圆珠笔', 'CLICK PEN', '按住笔帽。松手时，橙色凸轮还会再转一点。'],
  ];
  const font = '"Inside Grotesk","Inside Sans","Microsoft YaHei",sans-serif';
  await Promise.all([
    document.fonts.load('800 64px "Inside Sans"'),
    document.fonts.load('500 28px "Inside Sans"'),
    document.fonts.load('700 36px "Inside Grotesk"'),
  ]);
  function text(str, x, y, size, weight, color, spacing = 0, align = 'left') {
    c.font = weight + ' ' + size + 'px ' + font;
    c.fillStyle = color;
    c.textAlign = align;
    c.letterSpacing = spacing + 'px';
    c.fillText(str, x, y);
    c.letterSpacing = '0px';
  }
  function ease(x) {
    x = Math.min(1, Math.max(0, x));
    return x * x * (3 - 2 * x);
  }
  function step(a, b, x) {
    return ease((x - a) / (b - a));
  }
  const black = '#202320',
    grey = '#515854',
    orange = '#e94c19';
  const poly = (pts, col) => {
    c.fillStyle = col;
    c.beginPath();
    c.moveTo(...pts[0]);
    for (const v of pts.slice(1)) c.lineTo(...v);
    c.closePath();
    c.fill();
  };
  function logo() {
    c.save();
    c.translate(78, 58);
    c.scale(1.18, 1.18);
    poly(
      [
        [1, 9],
        [18, 1],
        [35, 9],
        [18, 17],
      ],
      orange
    );
    for (const y of [13, 23])
      poly(
        [
          [1, y],
          [18, y + 8],
          [35, y],
          [35, y + 6],
          [18, y + 14],
          [1, y + 6],
        ],
        black
      );
    c.restore();
    text('拆开看', 136, 94, 34, 850, black, -1.2);
    text('INSIDE', 257, 93, 22, 680, black, 2.1);
  }
  let last = null,
    item;
  function draw(time) {
    const index = sections.findIndex(([, end]) => time < end);
    const [start, end, n, name, eng, note] = sections[index];
    const t = time - start,
      u = t / (end - start);
    if (index !== last) {
      const obj = models[n];
      const create = obj.build;
      item = {
        ...obj,
        builtin: false,
        id: 'studio',
        span: 12,
        expandedSpan: 24,
        side: null,
        build(T) {
          const m = create(T);
          item.group = m.root;
          return m;
        },
      };
      viewer.mount(item);
      last = index;
    }
    const s = (a, b) => step(a, b, t);
    let phase = 0,
      cut = 0,
      spread = 0,
      zoom = 1,
      roll = 0,
      x = 0,
      y = 0;
    if (index === 0 || index === 7) {
      if (index === 0) {
        cut = s(0.68, 1.82);
        phase = s(2.04, 2.55) * 0.25 + s(3.14, 3.86) * 0.25;
        zoom = 1 + s(3.95, 5.2) * 0.24;
        x = 1.1 * s(3.95, 5.2);
      } else spread = 1 - s(0.12, 1.96);
      roll = 0.303 - 0.105 * spread - (index === 0 ? 0.045 * s(0.48, 4.98) : 0);
      item.view = [0.085 + (index === 0 ? 0.12 * s(0.4, 4.91) : 0), 0.21, 1];
      item.span = 8.75 / zoom;
      item.expandedSpan = 12.98;
    } else if (index === 1) {
      phase = 0.5 + s(0.27, 0.87) * 0.25 + s(1.14, 2.17) * 0.25;
      cut = 1;
      roll = 0.04;
      item.view = [-0.37 + 0.42 * u, 0.16 + 0.07 * u, 1];
      item.span = 3.91;
      x = 3.7;
      y = -0.02;
    } else if (index === 2) {
      spread = s(1.55, 3.23) - s(3.78, 5.37);
      phase = t / 5.6;
      roll = -0.1;
      item.view = [0.28 + 0.42 * u + 0.96 * spread, 0.26 + 0.12 * u, 1];
      item.span = 9.45;
      item.expandedSpan = 11.36;
      x = -1.4;
    } else if (index === 3) {
      phase = 0.12 + 0.88 * s(0.08, 2.18) - 0.92 * s(3.13, 5.38);
      cut = s(2.19, 2.6) - s(4.64, 5.06);
      item.view = [0.04 + 0.32 * u, 0.1 + 0.19 * u, 1];
      item.span = 9.34;
      x = -1.33;
    } else if (index === 4) {
      spread = 1 - s(0.24, 1.82);
      cut = s(1.33, 1.93);
      phase = 0.5 * s(2.18, 2.89) + 0.5 * s(3.21, 3.89) + 0.5 * s(4.06, 4.46) + 0.5 * s(4.67, 5.23);
      if (phase > 1) phase -= 1;
      item.view = [0.41 - 0.33 * u, 0.42 - 0.18 * u, 1];
      item.span = 9.16;
      item.expandedSpan = 16.28;
      x = -1.24 - 1.1 * spread;
    } else if (index === 5) {
      cut = 1;
      phase = 0.25 * (s(0.42, 1.16) + s(1.4, 1.87) + s(2.38, 3.18) + s(3.41, 4.02));
      item.view = [-0.18 + 0.44 * u, 0.17 + 0.02 * Math.cos(u * 6.28), 1];
      item.span = 10.64;
      x = -1.7;
    } else {
      phase = 0.5 * s(0.04, 0.68) + 0.5 * s(1.12, 1.59) + 0.5 * s(1.9, 2.48) + 0.5 * s(2.88, 3.4);
      if (phase > 1) phase -= 1;
      roll = 0.074 + 0.12 * u;
      item.view = [-0.54 + 0.58 * u, 0.41 - 0.25 * u, 1];
      item.span = 5.85;
    }
    item.target = [x, y, 0];
    item.group.rotation.z = roll;
    viewer.draw({ phase, spread, cut });
    c.fillStyle = '#e8eae8';
    c.fillRect(0, 0, W, H);
    c.save();
    c.shadowColor = '#1f241e33';
    c.shadowBlur = 40;
    c.shadowOffsetY = 34;
    c.shadowOffsetX = 6;
    c.drawImage(stage, 0, 0, W, H);
    c.restore();
    logo();
    text('Nº 0' + (n + 1), 1840, 95, 30, 650, '#b6360e', 1.4, 'right');
    text(eng, 1700, 93, 21, 650, grey, 2.5, 'right');
    text(name, 78, 931, 61, 830, black, -2);
    text(note, 80, 993, 28, 490, grey);
    for (let i = 0; i < 6; i++) {
      c.fillStyle = i === n ? orange : '#b1b8b3';
      c.fillRect(1604 + i * 40, 985, 31, i === n ? 6 : 3);
    }
    return sheet.toDataURL('image/jpeg', 0.96).split(',')[1];
  }
  window.frameAt = draw;
}

async function main() {
  if (!out || (!proof && !out.endsWith('.mp4')))
    throw Error('Supply a new .mp4 path or a directory followed by --proof');
  const b = await chromium.launch({
    channel: process.env.CHROME_CHANNEL || undefined,
    args: ['--enable-unsafe-swiftshader'],
  });
  let writer;
  try {
    const p = await b.newPage({ offline: true, viewport: { width: 1300, height: 810 } });
    await p.goto(pathToFileURL(path.resolve(__dirname, '../index.html')).href);
    await p.evaluate(() => InsideLoader.prepare('pen', false));
    await p.evaluate(prepare);
    const frame = async (t) => Buffer.from(await p.evaluate((x) => window.frameAt(x), t), 'base64');
    if (proof) {
      fs.mkdirSync(out, { recursive: true });
      for (const t of [0.3, 2.65, 5, 6.4, 8.5, 11.3, 15, 16.5, 19.3, 22.37, 26.3, 30.48, 33.55]) {
        fs.writeFileSync(
          path.join(out, 'frame-' + String(t * 100).padStart(4, '0') + '.jpg'),
          await frame(t)
        );
      }
      return;
    }
    writer = spawn(
      'ffmpeg',
      [
        '-hide_banner',
        '-loglevel',
        'error',
        '-n',
        '-f',
        'image2pipe',
        '-vcodec',
        'mjpeg',
        '-framerate',
        String(fps),
        '-i',
        'pipe:0',
        '-an',
        '-vf',
        'scale=in_range=pc:out_range=tv:out_color_matrix=bt709',
        '-pix_fmt',
        'yuv420p',
        '-c:v',
        'libx264',
        '-threads',
        '4',
        '-crf',
        '16',
        '-color_primaries',
        'bt709',
        '-colorspace',
        'bt709',
        '-color_trc',
        'bt709',
        '-movflags',
        '+faststart',
        out,
      ],
      { stdio: ['pipe', 'ignore', 'inherit'], windowsHide: true }
    );
    const done = once(writer, 'close');
    for (let i = 0; i < duration * fps; i++) {
      if (writer.exitCode !== null) throw Error('FFmpeg stopped');
      if (!writer.stdin.write(await frame(i / fps))) await once(writer.stdin, 'drain');
      if (i % 90 === 0) console.log(i / fps + ' / ' + duration + ' s');
    }
    writer.stdin.end();
    const [code] = await done;
    if (code !== 0) throw Error('FFmpeg returned ' + code);
    console.log('Saved', out);
  } finally {
    writer?.stdin.end();
    await b.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
