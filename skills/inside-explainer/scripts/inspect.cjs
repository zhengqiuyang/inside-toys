#!/usr/bin/env node
'use strict';

const { load } = require('./build.cjs');
const { validate, create } = require('../assets/spec.js');
const T = require('../assets/three.min.js');

// Match stage.js at the initial zoom, before any orbit, pull or focus transition.
// Keep only the rotation so z is measured from the origin towards the camera.
function cameraBasis(view) {
  const axis = new T.Vector3(...view).normalize();
  const pitch = Math.max(-1.55, Math.min(1.55, Math.asin(axis.y)));
  const camera = new T.OrthographicCamera();
  camera.position.setFromSphericalCoords(1, Math.PI / 2 - pitch, Math.atan2(axis.x, axis.z));
  camera.lookAt(0, 0, 0);
  camera.updateMatrixWorld();
  return camera.matrixWorldInverse.setPosition(0, 0, 0);
}

// Keep this per part. A narrow event in one linkage needn't resample the entire model.
function phases(frames) {
  const times = new Set([0, 1]);
  if (!frames) return times;
  for (let i = 1; i < 64; i++) times.add(i / 64);
  for (let i = 1; i < frames.length; i++) {
    const a = frames[i - 1],
      b = frames[i];
    times.add(b.t);
    times.add((a.t + b.t) / 2);
    // A whole number of turns between uniform samples could appear stationary.
    const sweep = Math.max(...b.rotate.map((angle, j) => Math.abs(angle - a.rotate[j])));
    if (sweep > 180) times.add(a.t + ((b.t - a.t) * 90) / sweep);
  }
  return times;
}

function measure(span, basis) {
  const distance = Math.max(80, span * 2),
    far = Math.max(500, span * 4);
  const matrix = new T.Matrix4(),
    point = new T.Vector3();
  const result = { span, radius: 0, outside: null };
  let excess = 1e-7;
  function scan(group, phase) {
    group.traverseVisible((mesh) => {
      if (!mesh.isMesh) return;
      const vertices = mesh.geometry.getAttribute('position');
      matrix.multiplyMatrices(basis, mesh.matrixWorld);
      let radiusSq = 0,
        edge = 0,
        nearest = Infinity,
        farthest = -Infinity;
      for (let i = 0; i < vertices.count; i++) {
        point.fromBufferAttribute(vertices, i).applyMatrix4(matrix);
        radiusSq = Math.max(radiusSq, point.lengthSq());
        edge = Math.max(edge, Math.abs(point.x), Math.abs(point.y));
        nearest = Math.min(nearest, distance - point.z);
        farthest = Math.max(farthest, distance - point.z);
      }
      const overflow = Math.max(edge - span / 2, 0.05 - nearest, farthest - far);
      if (!Number.isFinite(radiusSq)) throw Error(group.name + ' 的顶点坐标无效');
      result.radius = Math.max(result.radius, Math.sqrt(radiusSq));
      if (overflow > excess) {
        excess = overflow;
        result.outside = { id: group.name, phase };
      }
    });
  }
  return { result, scan };
}

function inspect(raw) {
  const data = validate(raw);
  const model = create(T, data);
  const basis = cameraBasis(data.view);
  const whole = measure(data.span, basis);
  const split = measure(data.expandedSpan, basis);
  const slide = data.motion === 'slide';
  let moving = 0,
    separated = false;
  const common = new T.Vector3(...data.parts[0].explode);

  for (const [index, part] of data.parts.entries()) {
    const group = model.parts[index].group;
    const start = new T.Matrix4();
    let moved = false;
    if (common.distanceTo(new T.Vector3(...part.explode)) > 1e-7) separated = true;
    for (const phase of phases(part.frames)) {
      model.update({ phase, spread: 0 });
      group.updateMatrixWorld(true);
      if (phase === 0) start.copy(group.matrix);
      const changed = start.elements.some((v, j) => Math.abs(v - group.matrix.elements[j]) > 1e-6);
      if (phase === 1 && changed && !slide) throw Error(part.id + ' 的首尾姿态没有闭合');
      moved ||= changed;
      whole.scan(group, phase);
      model.update({ phase, spread: 1 });
      group.updateMatrixWorld(true);
      split.scan(group, phase);
    }
    if (moved) moving++;
  }

  // A sphere about the viewer's fixed target encloses all sampled orientations.
  const diameter = whole.result.radius * 2;
  const expanded = Math.max(diameter, split.result.radius * 2);
  const margin = (d) => Math.max(0.1, Math.ceil(d * 1.08 * 100) / 100);
  const framing =
    diameter > 500 || expanded > 1000
      ? null
      : {
          span: Math.min(500, margin(diameter)),
          expandedSpan: Math.min(1000, margin(expanded)),
        };
  return {
    name: data.name,
    count: data.parts.length,
    moving,
    slide,
    separated,
    framing,
    whole: whole.result,
    split: split.result,
  };
}

function format(report) {
  const { name, count, moving, slide, separated, framing } = report;
  const lines = [
    name + ' · ' + count + ' 个零件，其中 ' + moving + ' 个会动',
    slide ? '滑动为单程，首尾无需闭合。' : '首尾姿态一致。',
  ];
  if (!moving) lines.push('建议检查 frames，各采样点的姿态相同。');
  if (count > 1)
    lines.push(
      separated
        ? '展开时零件有相对位移。'
        : '展开时零件未拉开，建议给不同零件设置不同的 explode 位移。'
    );
  lines.push('默认视角 · 方形画面');
  for (const [label, state] of [
    ['装配 span', report.whole],
    ['展开 expandedSpan', report.split],
  ]) {
    const hit = state.outside;
    const text = hit
      ? '零件 ' + hit.id + ' 在进度 ' + Math.round(hit.phase * 10000) / 100 + '% 时可能出框'
      : '未见裁切';
    lines.push('  ' + label + '=' + state.span + '  ' + text);
  }
  lines.push(
    framing
      ? '全角度取景参考  span=' + framing.span + '  expandedSpan=' + framing.expandedSpan
      : '全角度取景超出格式上限，建议缩小模型或把整体移回原点。'
  );
  lines.push('以上为顶点采样估算，不保证帧间或手动缩放后仍完整入画。');
  return lines.join('\n');
}

if (require.main === module) {
  try {
    const [file, ...extra] = process.argv.slice(2);
    if (!file || extra.length) throw Error('用法  node scripts/inspect.cjs 文件.inside.json');
    console.log(format(inspect(load(file))));
  } catch (error) {
    console.error('检查失败 · ' + error.message);
    process.exitCode = 1;
  }
}
module.exports = { inspect, format };
