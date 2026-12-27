#!/usr/bin/env node
'use strict';

const { statSync } = require('node:fs');
const { load } = require('../skills/inside-explainer/scripts/build.cjs');
const { validate, create } = require('../skills/inside-explainer/assets/spec.js');

const usage = 'node tools/review-model.cjs [--json] model.inside.json';

// Count triangles actually built by Three.js. Validation uses a conservative budget instead.
function triangles(data) {
  const T = require('../skills/inside-explainer/assets/three.min.js');
  const { root } = create(T, data);
  let count = 0;
  root.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const g = mesh.geometry;
    count += (g.index || g.getAttribute('position')).count / 3;
  });
  return count;
}

function review(raw, bytes = Buffer.byteLength(JSON.stringify(raw))) {
  const data = validate(raw);
  const { inspect } = require('../skills/inside-explainer/scripts/inspect.cjs');
  const { moving, separated, whole, split, framing } = inspect(data);
  const { parts, sources } = data;
  const keyed = parts.filter((part) => part.frames);
  const evidence = { observed: 0, documented: 0, inferred: 0, illustrative: 0 };
  for (const part of parts) evidence[part.evidence]++;
  const urls = sources.map((entry) => new URL(entry.url));
  const warnings = [];
  const warn = (code, message) => warnings.push({ code, message });

  if (!sources.length) {
    const claims = parts.filter((p) => p.evidence === 'documented').map((p) => p.id);
    warn(
      'NO_SOURCES',
      claims.length
        ? '缺少 sources，请给这些有资料依据的零件注明出处 · ' + claims.join(', ')
        : '未填 sources。投稿时请注明原创或附上参考资料。'
    );
  }
  if (new Set(urls.map((url) => url.href)).size < sources.length)
    warn('DUPLICATE_SOURCE', 'sources 中有重复网址，请合并。');
  if (!moving) warn('NO_MOTION', '采样时没有零件移动，请检查 frames。');
  else if (moving < keyed.length) warn('IDLE_FRAMES', '部分带 frames 的零件在采样时没有移动。');
  if (parts.length > 1 && !separated) warn('NO_SPREAD', '展开后零件仍在一起，请检查 explode。');
  for (const [label, sample] of [
    ['span', whole],
    ['expandedSpan', split],
  ]) {
    const hit = sample.outside;
    if (hit)
      warn('CLIPPED', label + ' · ' + hit.id + ' 在 t=' + hit.phase + ' 出框，请检查位置和取景。');
  }
  return {
    ok: true,
    id: data.id,
    name: data.name,
    version: data.version,
    usage: {
      bytes,
      parts: parts.length,
      shapes: parts.reduce((n, part) => n + part.shapes.length, 0),
      triangles: triangles(data),
    },
    motion: {
      type: data.motion,
      seconds: data.seconds,
      keyed: keyed.length,
      frames: keyed.reduce((n, part) => n + part.frames.length, 0),
      moving,
      separated,
    },
    sources: {
      count: sources.length,
      hosts: [...new Set(urls.map((url) => url.hostname))],
      evidence,
    },
    view: { whole, split, suggested: framing },
    warnings,
  };
}

function reviewFile(file) {
  return review(load(file), statSync(file).size);
}

function format(report) {
  const { id, name, version, usage: u, motion: m, sources: s, view: v, warnings } = report;
  const lines = [
    name + ' · ' + id + ' · v' + version + ' 格式通过',
    u.bytes +
      '/524288 bytes · 零件 ' +
      u.parts +
      '/32 · 图元 ' +
      u.shapes +
      '/180 · 实测三角形 ' +
      u.triangles,
    m.type +
      ' · ' +
      m.seconds +
      ' 秒 · ' +
      m.frames +
      ' 个关键帧 · ' +
      m.moving +
      '/' +
      m.keyed +
      ' 个设帧零件有动作',
    'sources ' + s.count + '/12 · ' + (s.hosts.join(', ') || '未附链接'),
    Object.entries(s.evidence)
      .map(([k, n]) => k + ' ' + n)
      .join(' · '),
    '默认视角 · 方形画面 · Three.js 顶点采样',
  ];
  for (const [label, sample] of [
    ['装配 span', v.whole],
    ['展开 expandedSpan', v.split],
  ]) {
    lines.push(label + '=' + sample.span + (sample.outside ? ' · 可能裁切' : ' · 未见裁切'));
  }
  lines.push(
    v.suggested
      ? '全角度参考 · span=' + v.suggested.span + ' · expandedSpan=' + v.suggested.expandedSpan
      : '全角度参考超出格式允许范围，请检查模型大小和中心。'
  );
  for (const { code, message } of warnings) lines.push('WARN ' + code + ' · ' + message);
  return lines.join('\n');
}

if (require.main === module) {
  const args = process.argv.slice(2);
  const json = args[0] === '--json';
  if (json) args.shift();
  if (!json && args.length === 1 && args[0] === '--help') console.log(usage);
  else
    try {
      if (args.length !== 1 || args[0].startsWith('--')) throw Error(usage);
      const report = reviewFile(args[0]);
      console.log(json ? JSON.stringify(report) : format(report));
    } catch (error) {
      const message =
        error instanceof SyntaxError
          ? 'Invalid JSON · 请检查 JSON 语法。'
          : error.code
            ? '无法读取模型文件 · ' + error.code
            : error.message.replace(/[\x00-\x1f\x7f]/g, ' ');
      if (json) console.log(JSON.stringify({ ok: false, error: message }));
      else console.error('ERROR · ' + message);
      process.exitCode = 1;
    }
}
module.exports = { review, reviewFile, format };
