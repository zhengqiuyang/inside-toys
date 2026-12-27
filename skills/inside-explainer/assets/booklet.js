/* OneSheet v1 export. Each illustration is rendered locally. Text stays editable. */
(function (scope) {
  'use strict';
  const page = (fields) => ({
    title: '',
    body: '',
    layout: 'plate',
    color: 'ivory',
    type: 'serif',
    size: 95,
    zoom: 100,
    x: 50,
    y: 50,
    image: null,
    ...fields,
  });
  const pad = (v) => String(v).padStart(2, '0');
  // Reserve room for type even on machines using different fallback fonts.
  function abridge(text, limit) {
    const s = String(text || '')
      .replace(/\s+/gu, ' ')
      .trim();
    let len = 0,
      part = '';
    for (const char of s) {
      len += char.codePointAt(0) > 255 ? 1 : 0.56;
      if (len > limit) {
        const m = part.match(/^(.+[。！？.!?])[^。！？.!?]*$/u);
        if (m && m[1].length > part.length * 0.6) return m[1];
        return part.trimEnd() + '…';
      }
      part += char;
    }
    return part;
  }
  function plan(item, en) {
    const t = (cn, eng) => (en ? eng : cn);
    function partList(group, limit) {
      const names = group.map((p) => p.name.replace(/\s+/gu, ' ').trim());
      // Keep names whole. Reserve space for a count if the next one won't fit.
      for (let n = names.length; n > 0; n--) {
        const entries = names.slice(0, n);
        const rest = names.length - n;
        if (rest) entries.push(t('另有 ' + rest + ' 件', rest + ' more'));
        const line = entries.join(' · ');
        if (abridge(line, limit) === line) return line;
      }
      const total = names.length;
      return t('共 ' + total + ' 个零件', total === 1 ? '1 part' : total + ' parts');
    }
    const name = abridge(item.name, 9),
      parts = item.parts;
    const k = parts.length,
      steps = item.stages;
    const print =
      (item.builtin || item.toy) && scope.InsidePrintNotes
        ? scope.InsidePrintNotes(en)[item.id]
        : null;
    const index = parts.findIndex((p) => p.id === item.first);
    const primary = parts[Math.max(0, index)];
    const info = t('结构示意', 'Illustration');
    const number = t(k + ' 个零件', k === 1 ? '1 part' : k + ' parts');
    const choose = {
      pen: ['spring', 'rotor', 'guide', 'plunger'],
      gears: ['sun', 'planet', 'ring', 'carrier'],
      iris: ['base', 'leaves', 'pivots', 'ring'],
      switch: ['stem', 'spring', 'leaf', 'contact'],
      rocker: ['rocker', 'plunger', 'bridge', 'contacts'],
    };
    const keyParts = item.builtin
      ? choose[item.id].map((id) => parts.find((p) => p.id === id))
      : parts.slice(0, 4);
    const tilt = item.id === 'pen' ? 0.42 : item.id === 'local' ? 0.14 : 0.05;
    const cover = page({
      title: name,
      layout: 'poster',
      color: 'night',
      size: 90,
      body: t('拆开看', 'INSIDE') + '     /     ' + number,
    });
    const frames = [
      [cover, { phase: item.start || 0, roll: tilt, cover: true }],
      [
        page({
          title: t('拆开以后', 'Exploded view'),
          body: print?.all || partList(parts, 64),
          size: 90,
        }),
        { spread: 1, phase: item.start || 0, view: item.side || item.view, roll: tilt * 0.65 },
      ],
      [
        page({
          title: t('动作分解', 'In motion'),
          body: abridge(print?.action || primary.note, 72),
          color: item.id === 'iris' ? 'ivory' : 'night',
          size: 90,
        }),
        {
          cut: item.builtin || (parts.some((p) => p.shell) && parts.some((p) => !p.shell)) ? 1 : 0,
          phase: item.motion === 'turn' && !item.toy ? 0.08 : item.motion === 'toggle' ? 0.25 : 0.5,
          roll: tilt * 0.78,
        },
      ],
    ];
    const paperNote = t(
      '图中的尺寸和行程按演示需要作了调整。',
      'Dimensions and travel are illustrative.'
    );
    const seen = new Set();
    for (let i = 0; i < 4; i++) {
      const part = keyParts[i];
      if (part) {
        seen.add(part.id);
        frames.push([
          page({
            title: abridge(part.name, 11),
            body: abridge(
              print?.[part.id] || (part === primary && item.intro ? item.intro : part.note),
              72
            ),
            color: item.id === 'iris' ? 'ivory' : i === 1 || i === 2 ? 'night' : 'ivory',
            size: 90,
          }),
          { only: part.id, roll: tilt, phase: item.start || 0 },
        ]);
      } else {
        const n = i - keyParts.length,
          span = 4 - keyParts.length,
          f = (n + 1) / (span + 1);
        frames.push([
          page({
            title: abridge(steps[Math.round(f * (steps.length - 1))], 11),
            body: abridge(item.intro || primary.note, 66),
            size: 90,
          }),
          { phase: f, roll: tilt - 0.1 * n },
        ]);
      }
    }
    let back = t('动作顺序', 'Motion') + '\n' + abridge(steps.join('  →  '), 46);
    const more = parts.filter((p) => !seen.has(p.id));
    if (more.length)
      back += '\n\n' + t('其余零件', 'Other parts') + '\n' + (print?.remaining || partList(more, 35));
    if (item.sources?.length)
      back += '\n\n' + t('参考', 'Reference') + '\n' + abridge(item.sources[0].title, 34);
    back += '\n\n' + paperNote;
    frames.push([page({ title: info, body: back, layout: 'essay', color: 'night', size: 80 }), null]);
    // Toy captions are copy-edited to fit larger type on a folded A4 sheet.
    if (item.toy) for (const [sheet] of frames.slice(1)) sheet.size = 100;
    return frames;
  }
  function image(shot, night, front) {
    const output = document.createElement('canvas');
    output.width = front ? 990 : 996;
    output.height = front ? 1400 : 900;
    const c = output.getContext('2d', { alpha: false });
    c.fillStyle = night ? '#171e32' : '#faf8f1';
    if (front) {
      const glow = c.createRadialGradient(490, 740, 100, 500, 720, 750);
      glow.addColorStop(0, '#586c7e');
      glow.addColorStop(0.83, '#1d293b');
      glow.addColorStop(1, '#171e32');
      c.fillStyle = glow;
    }
    c.fillRect(0, 0, output.width, output.height);
    const width = front ? 947 : 996,
      height = (width * shot.height) / shot.width;
    c.shadowColor = night ? '#00000061' : '#37332b2d';
    c.shadowBlur = front ? 29 : 17;
    c.shadowOffsetY = front ? 25 : 16;
    c.drawImage(
      shot,
      (output.width - width) / 2,
      (output.height - height) / 2 + (front ? 36 : 0),
      width,
      height
    );
    const data = output.toDataURL('image/jpeg', 0.955);
    output.width = output.height = 1;
    if (!data.startsWith('data:image/jpeg;base64,')) throw Error('Cannot create the illustration');
    return data;
  }
  async function build(item, en, progress = () => {}, cancelled = () => false) {
    const frames = plan(item, en);
    const canvas = document.createElement('canvas');
    canvas.style = 'width:996px;height:900px;position:fixed;left:-2200px;top:0;pointer-events:none';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.append(canvas);
    let studio;
    try {
      studio = scope.InsideStage(canvas, () => {});
      studio.mount(item);
      for (const [i, [page, params]] of frames.entries()) {
        if (cancelled()) return null;
        if (params) page.image = image(studio.plate(params), page.color === 'night', params.cover);
        progress(i + 1, page);
        await new Promise(requestAnimationFrame);
      }
    } finally {
      studio?.destroy();
      canvas.remove();
    }
    return {
      kind: 'OneSheet',
      version: 1,
      name: abridge(item.name, 34),
      pages: frames.map((pair) => pair[0]),
      numbers: true,
      guides: 'cut',
    };
  }
  scope.InsideBooklet = { build, plan };
  if (typeof module !== 'undefined' && module.exports) module.exports = scope.InsideBooklet;
})(globalThis);
