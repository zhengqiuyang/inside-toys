// Declarative, local-only assembly format. All coordinates use a right-handed Y-up frame.
(function () {
  'use strict';

  // color, metalness, roughness
  const finishes = {
    plastic: ['#79828a', 0.04, 0.43],
    ivory: ['#e9e1ce', 0.02, 0.42],
    red: ['#ca3523', 0.06, 0.31],
    dark: ['#292e34', 0.12, 0.42],
    rubber: ['#202123', 0.0, 0.76],
    aluminum: ['#cad0d1', 0.71, 0.32],
    steel: ['#828e98', 0.81, 0.26],
    brass: ['#d5a559', 0.77, 0.29],
    gold: ['#ffc45f', 0.78, 0.21],
    copper: ['#c87950', 0.71, 0.31],
  };
  const geometryKeys = {
    box: ['size', 'round'],
    cylinder: ['radius', 'height', 'topRadius', 'sides'],
    sphere: ['radius'],
    tube: ['inner', 'radius', 'height'],
    torus: ['radius', 'wire'],
    spring: ['radius', 'wire', 'height', 'turns'],
    profile: ['points', 'depth'],
    lathe: ['points'],
  };
  const defaults = {
    press: ['按下', ['松开', '按到底', '回位']],
    turn: ['旋转', ['起点', '半圈', '一圈']],
    slide: ['滑动', ['起点', '中段', '终点']],
  };
  const zero = [0, 0, 0],
    one = [1, 1, 1];
  const fail = (path, msg) => {
    throw new TypeError(path + ' · ' + msg);
  };

  // Copy only declared JSON fields. Never evaluate input, assign to prototypes,
  // or follow a URL while validating or creating a model.
  function field(obj, key, path) {
    const desc = Object.getOwnPropertyDescriptor(obj, key);
    if (!desc || !desc.enumerable || !('value' in desc) || desc.value === undefined) {
      fail(path, '请填写 JSON 数据值');
    }
    return desc.value;
  }
  function record(raw, keys, path) {
    if (
      !raw ||
      typeof raw !== 'object' ||
      Array.isArray(raw) ||
      ![Object.prototype, null].includes(Object.getPrototypeOf(raw))
    ) {
      fail(path, '需要 JSON 对象');
    }
    const result = Object.create(null);
    for (const key of Reflect.ownKeys(raw)) {
      if (!keys.includes(key)) fail(path, '不支持字段 ' + String(key).slice(0, 60));
      result[key] = field(raw, key, path + '.' + key);
    }
    return result;
  }
  function list(raw, min, max, path, read) {
    if (
      !Array.isArray(raw) ||
      raw.length < min ||
      raw.length > max ||
      Reflect.ownKeys(raw).length !== raw.length + 1
    ) {
      fail(path, min === max ? '需要 ' + min + ' 项' : '需要 ' + min + ' 至 ' + max + ' 项');
    }
    return Array.from({ length: raw.length }, (_, i) => {
      const label = path + '[' + i + ']';
      return read(field(raw, i, label), label);
    });
  }
  function text(raw, limit, path, fallback) {
    if (raw === undefined && fallback !== undefined) raw = fallback;
    if (
      typeof raw !== 'string' ||
      raw.length > limit ||
      /[\x00-\x1f<>]/.test(raw) ||
      (!raw.trim() && fallback !== '')
    ) {
      fail(path, '请填写不含标签或控制字符的文字，最多 ' + limit + ' 个字符');
    }
    return raw.trim();
  }
  function id(raw, path) {
    if (typeof raw !== 'string' || raw.length > 48 || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(raw)) {
      fail(path, '用小写英文字母开头，只含小写字母、数字和词间连字符，最多 48 字符');
    }
    return raw;
  }
  function choice(raw, options, path, fallback) {
    if (raw === undefined) raw = fallback;
    if (!options.includes(raw)) fail(path, '可选 ' + options.join('、'));
    return raw;
  }
  function number(raw, min, max, path, fallback) {
    if (raw === undefined) raw = fallback;
    if (!Number.isFinite(raw) || raw < min || raw > max)
      fail(path, '需要 ' + min + ' 到 ' + max + ' 之间的数');
    return raw;
  }
  function vector(raw, path, fallback = zero, min = -200, max = 200) {
    return list(raw === undefined ? fallback : raw, 3, 3, path, (v, p) => number(v, min, max, p));
  }
  const angles = (raw, path) => vector(raw, path, zero, -36000, 36000);
  const scale = (raw, path) => vector(raw, path, one, 0.01, 100);

  function source(raw, path) {
    const v = record(raw, ['title', 'url'], path);
    const title = text(v.title, 150, path + '.title');
    const url = text(v.url, 1024, path + '.url');
    let link;
    try {
      link = new URL(url);
    } catch {
      fail(path + '.url', '链接格式不正确');
    }
    if (
      link.protocol !== 'https:' ||
      !/^https:\/\/[^/]/i.test(url) ||
      link.username ||
      link.password ||
      /["'\\\s]/.test(url)
    ) {
      fail(path + '.url', '只接受不含账户信息的 HTTPS 链接');
    }
    return { title, url };
  }

  // Reject self-intersecting polygons before extrusion. Adjacent segments may
  // share their endpoint, but cannot fold back over each other.
  function polygon(raw, path, lathe) {
    const points = list(raw, 3, 48, path, (xy, label) =>
      list(xy, 2, 2, label, (v, p) => number(v, -200, 200, p))
    );
    const n = points.length;
    const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const overlaps = (a, b, c, d) =>
      Math.max(a, b) >= Math.min(c, d) && Math.max(c, d) >= Math.min(a, b);
    let area = 0;
    for (let i = 0; i < n; i++) {
      const a = points[i],
        b = points[(i + 1) % n],
        next = points[(i + 2) % n];
      if (lathe && a[0] < 0) fail(path, '旋转半径不能为负');
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.001) fail(path, '相邻点太近，首尾不必重复');
      if (
        cross(a, b, next) === 0 &&
        (a[0] - b[0]) * (next[0] - b[0]) + (a[1] - b[1]) * (next[1] - b[1]) > 0
      ) {
        fail(path, '轮廓线不能折返重叠');
      }
      area += a[0] * b[1] - a[1] * b[0];
      for (let j = i + 2; j < n; j++) {
        if (!i && j === n - 1) continue;
        const c = points[j],
          d = points[(j + 1) % n];
        if (
          overlaps(a[0], b[0], c[0], d[0]) &&
          overlaps(a[1], b[1], c[1], d[1]) &&
          cross(a, b, c) * cross(a, b, d) <= 0 &&
          cross(c, d, a) * cross(c, d, b) <= 0
        ) {
          fail(path, '轮廓线不能相交');
        }
      }
    }
    if (Math.abs(area) < 1e-6) fail(path, '轮廓面积太小');
    return area < 0 ? points.reverse() : points;
  }

  function shape(raw, path, budget) {
    const types = Object.keys(geometryKeys);
    const type = choice(field(raw || {}, 'type', path + '.type'), types, path + '.type');
    const v = record(
      raw,
      ['type', 'at', 'rotate', 'scale', 'material', 'color', 'opacity', ...geometryKeys[type]],
      path
    );
    const material = choice(v.material, Object.keys(finishes), path + '.material', 'plastic');
    const color = v.color === undefined ? finishes[material][0] : v.color;
    if (typeof color !== 'string' || !/^#[0-9a-f]{6}$/i.test(color))
      fail(path + '.color', '颜色格式为 #RRGGBB');
    const s = {
      type,
      material,
      color,
      opacity: number(v.opacity, 0.05, 1, path + '.opacity', 1),
      at: vector(v.at, path + '.at'),
      rotate: angles(v.rotate, path + '.rotate'),
      scale: scale(v.scale, path + '.scale'),
    };
    for (const k of ['radius', 'height', 'wire', 'depth', 'inner']) {
      if (geometryKeys[type].includes(k)) s[k] = number(v[k], 0.001, 100, path + '.' + k);
    }
    if (type === 'box') {
      s.size = vector(v.size, path + '.size', zero, 0.001, 100);
      s.round = number(v.round, 0, Math.min(...s.size) / 2, path + '.round', 0);
    } else if (type === 'cylinder') {
      s.sides = number(v.sides, 3, 96, path + '.sides', 48);
      if (!Number.isInteger(s.sides)) fail(path + '.sides', '需要整数');
      s.topRadius = number(v.topRadius, 0, 100, path + '.topRadius', s.radius);
    } else if (type === 'profile' || type === 'lathe') {
      s.points = polygon(v.points, path + '.points', type === 'lathe');
    } else if (type === 'spring') {
      s.turns = number(v.turns, 0.25, 30, path + '.turns');
    }
    if (s.inner >= s.radius || s.wire >= s.radius) fail(path, '内半径或线半径须小于 radius');
    // Conservative upper bounds on the triangle counts constructed below.
    if (type === 'spring') budget.triangles += Math.ceil(s.turns * 32) * 20;
    else if (type === 'lathe') budget.triangles += s.points.length * 128;
    else if (type === 'profile') budget.triangles += s.points.length * 4;
    else if (type === 'box') budget.triangles += s.round ? 588 : 12;
    else budget.triangles += { sphere: 1600, cylinder: 384, tube: 512, torus: 2048 }[type];
    if (++budget.shapes > 180 || budget.triangles > 180000)
      fail(path, '模型过于复杂，请减少零件或图元');
    return s;
  }

  function frame(raw, path) {
    const v = record(raw, ['t', 'move', 'rotate', 'scale'], path);
    return {
      t: number(v.t, 0, 1, path + '.t'),
      move: vector(v.move, path + '.move'),
      rotate: angles(v.rotate, path + '.rotate'),
      scale: scale(v.scale, path + '.scale'),
    };
  }
  function frames(raw, path, motion) {
    const rows = list(raw, 2, 36, path, frame);
    const start = rows[0],
      end = rows[rows.length - 1];
    if (start.t !== 0 || end.t !== 1 || rows.some((r, i) => i && r.t <= rows[i - 1].t)) {
      fail(path, '关键帧须从 t=0 到 t=1 严格递增');
    }
    if (
      motion !== 'slide' &&
      [0, 1, 2].some(
        (i) =>
          start.move[i] !== end.move[i] ||
          start.scale[i] !== end.scale[i] ||
          Math.abs(
            (start.rotate[i] - end.rotate[i]) / 360 -
              Math.round((start.rotate[i] - end.rotate[i]) / 360)
          ) > 1e-9
      )
    ) {
      fail(path, 'press 和 turn 的首尾姿态须一致，角度可差整圈');
    }
    return rows;
  }
  function part(raw, path, motion, budget) {
    const v = record(
      raw,
      [
        'id',
        'name',
        'note',
        'evidence',
        'at',
        'pivot',
        'rotate',
        'explode',
        'anchor',
        'shell',
        'frames',
        'shapes',
      ],
      path
    );
    const p = {
      id: id(v.id, path + '.id'),
      name: text(v.name, 72, path + '.name'),
      note: text(v.note, 500, path + '.note'),
      evidence: choice(
        v.evidence,
        ['observed', 'documented', 'inferred', 'illustrative'],
        path + '.evidence',
        'illustrative'
      ),
      at: vector(v.at, path + '.at'),
      pivot: vector(v.pivot, path + '.pivot'),
      rotate: angles(v.rotate, path + '.rotate'),
      explode: vector(v.explode, path + '.explode'),
      shell: choice(v.shell, [true, false], path + '.shell', false),
      shapes: list(v.shapes, 1, 48, path + '.shapes', (s, label) => shape(s, label, budget)),
    };
    if (v.anchor !== undefined) p.anchor = vector(v.anchor, path + '.anchor');
    if (v.frames !== undefined) p.frames = frames(v.frames, path + '.frames', motion);
    return p;
  }
  function validate(data) {
    const v = record(
      data,
      [
        'version',
        'id',
        'name',
        'intro',
        'action',
        'motion',
        'seconds',
        'span',
        'expandedSpan',
        'view',
        'stages',
        'sources',
        'parts',
      ],
      'model'
    );
    if (v.version !== 1) fail('version', '目前只支持版本 1');
    const motion = choice(v.motion, Object.keys(defaults), 'motion', 'press');
    const span = number(v.span, 0.1, 500, 'span', 8);
    const view = vector(v.view, 'view', [0.35, 0.36, 1]);
    if (Math.hypot(...view) < 0.001) fail('view', '观察方向不能为零');
    const budget = { triangles: 0, shapes: 0 },
      ids = new Set();
    const parts = list(v.parts, 1, 32, 'parts', (raw, path) => {
      const p = part(raw, path, motion, budget);
      if (ids.has(p.id)) fail(path + '.id', '零件 id 重复');
      ids.add(p.id);
      return p;
    });
    return {
      version: 1,
      id: id(v.id, 'id'),
      name: text(v.name, 72, 'name'),
      intro: text(v.intro, 400, 'intro', ''),
      action: text(v.action, 26, 'action', defaults[motion][0]),
      motion,
      seconds: number(v.seconds, 0.1, 120, 'seconds', 1.6),
      span,
      expandedSpan: number(v.expandedSpan, span, 1000, 'expandedSpan', span * 1.6),
      view,
      stages: list(
        v.stages === undefined ? defaults[motion][1] : v.stages,
        2,
        12,
        'stages',
        (s, path) => text(s, 48, path)
      ),
      sources: list(v.sources === undefined ? [] : v.sources, 0, 12, 'sources', source),
      parts,
    };
  }

  // Project the subdivisions of a cube onto a smaller box plus a spherical
  // edge radius. Sharing the normal direction across faces avoids hard seams.
  function roundedBox(T, size, r) {
    const g = new T.BoxGeometry(2, 2, 2, 7, 7, 7);
    const { position, normal } = g.attributes;
    const v = new T.Vector3(),
      n = new T.Vector3();
    const direction = (x) => Math.sign(x) * Math.max(0, Math.abs(x) * 7 - 1);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i);
      n.set(direction(v.x), direction(v.y), direction(v.z)).normalize();
      normal.setXYZ(i, n.x, n.y, n.z);
      position.setXYZ(
        i,
        Math.sign(v.x) * (size[0] / 2 - r) + r * n.x,
        Math.sign(v.y) * (size[1] / 2 - r) + r * n.y,
        Math.sign(v.z) * (size[2] / 2 - r) + r * n.z
      );
    }
    return g;
  }
  function geometry(T, s) {
    const tau = 2 * Math.PI;
    switch (s.type) {
      case 'box':
        return s.round ? roundedBox(T, s.size, s.round) : new T.BoxGeometry(...s.size);
      case 'cylinder':
        return new T.CylinderGeometry(s.topRadius, s.radius, s.height, s.sides);
      case 'sphere':
        return new T.SphereGeometry(s.radius, 40, 20);
      case 'torus':
        return new T.TorusGeometry(s.radius, s.wire, 16, 64).rotateX(Math.PI / 2);
      case 'tube': {
        const face = new T.Shape(),
          hole = new T.Path();
        face.absarc(0, 0, s.radius, 0, tau, false);
        hole.absarc(0, 0, s.inner, 0, tau, true);
        face.holes.push(hole);
        return new T.ExtrudeGeometry(face, {
          depth: s.height,
          curveSegments: 30,
          bevelEnabled: false,
        })
          .translate(0, 0, -s.height / 2)
          .rotateX(-Math.PI / 2);
      }
      case 'spring': {
        const helix = new T.Curve();
        helix.getPoint = (t, p = new T.Vector3()) => {
          const a = tau * s.turns * t;
          return p.set(s.radius * Math.cos(a), s.height * (t - 0.5), s.radius * Math.sin(a));
        };
        return new T.TubeGeometry(helix, Math.ceil(s.turns * 32), s.wire, 10, false);
      }
      case 'profile': {
        const face = new T.Shape(s.points.map((p) => new T.Vector2(...p)));
        return new T.ExtrudeGeometry(face, { depth: s.depth, bevelEnabled: false }).translate(
          0,
          0,
          -s.depth / 2
        );
      }
      case 'lathe': {
        const points = s.points.concat([s.points[0]]).map((p) => new T.Vector2(...p));
        return new T.LatheGeometry(points, 64);
      }
    }
  }

  const radians = Math.PI / 180;
  const clamp = (x) => (Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : 0);
  function create(T, data) {
    const spec = validate(data);
    const root = new T.Group();
    root.name = spec.id;
    const updates = [];
    const paint = [];
    const parts = spec.parts.map((p) => {
      const group = new T.Group(),
        local = new T.Group(),
        anchor = new T.Object3D();
      group.name = p.id;
      const shellMaterials = [];
      for (const s of p.shapes) {
        const [, metalness, roughness] = finishes[s.material];
        const material = new T.MeshStandardMaterial({
          color: s.color,
          metalness,
          roughness,
          opacity: s.opacity,
          transparent: s.opacity < 1,
          depthWrite: s.opacity === 1,
        });
        paint.push(material);
        const mesh = new T.Mesh(geometry(T, s), material);
        mesh.position.fromArray(s.at);
        mesh.rotation.set(...s.rotate.map((x) => x * radians));
        mesh.scale.fromArray(s.scale);
        mesh.castShadow = mesh.receiveShadow = true;
        local.add(mesh);
        if (p.shell) shellMaterials.push({ material, opacity: s.opacity, mesh });
      }
      if (p.anchor) anchor.position.fromArray(p.anchor);
      else new T.Box3().setFromObject(local).getCenter(anchor.position);
      local.add(anchor);
      local.position.fromArray(p.pivot).negate();
      group.add(local);
      root.add(group);

      const rows = p.frames || [frame({ t: 0 }), frame({ t: 1 })];
      const rotation = [0, 0, 0];
      let lastCut = -1;
      updates.push((t, spread, cut) => {
        let i = 1;
        while (rows[i].t < t) i++;
        const a = rows[i - 1],
          b = rows[i],
          u = (t - a.t) / (b.t - a.t);
        for (let j = 0; j < 3; j++) {
          const delta = a.move[j] + (b.move[j] - a.move[j]) * u;
          group.position.setComponent(j, p.at[j] + p.pivot[j] + spread * p.explode[j] + delta);
          group.scale.setComponent(j, a.scale[j] + (b.scale[j] - a.scale[j]) * u);
          rotation[j] = (p.rotate[j] + a.rotate[j] + (b.rotate[j] - a.rotate[j]) * u) * radians;
        }
        // Separated blades still travel with their hub when the rotor turns.
        if (spread && spec.id === 'pinwheel' && /^blade-[1-4]$/.test(p.id)) {
          const u = rotation[2] - p.rotate[2] * radians;
          const [x, y] = p.explode;
          group.position.x += spread * ((Math.cos(u) - 1) * x - Math.sin(u) * y);
          group.position.y += spread * (Math.sin(u) * x + (Math.cos(u) - 1) * y);
        }
        group.rotation.set(...rotation);
        if (p.shell && cut !== lastCut) {
          group.visible = cut < 1;
          for (const { material, opacity, mesh } of shellMaterials) {
            material.opacity = opacity * (1 - cut);
            const transparent = material.opacity < 1;
            if (transparent !== material.transparent) {
              material.transparent = transparent;
              material.depthWrite = mesh.castShadow = !transparent;
              material.needsUpdate = true;
            }
          }
          lastCut = cut;
        }
      });
      return { id: p.id, group, anchor };
    });
    function update({ phase, spread, cut, tactile } = {}) {
      const t = clamp(phase),
        amount = clamp(spread),
        section = clamp(cut);
      for (const [i, draw] of updates.entries()) {
        const part = parts[i];
        draw(tactile?.levels?.get(part.id) ?? t, amount, section);
        if (tactile?.digits != null) {
          const ones = tactile.digits % 10;
          if (part.id === 'ones') part.group.rotation.x = (ones * Math.PI) / 5;
          if (part.id === 'tens')
            part.group.rotation.x =
              ((Math.floor(tactile.digits / 10) + Math.max(0, ones - 9)) * Math.PI) / 5;
        }
      }
    }
    update();
    // One material per shape, in file order. Repainting does not rebuild the geometry.
    return { root, parts, update, tint: (index, hex) => paint[index]?.color.set(hex) };
  }

  const api = { validate, create };
  if (typeof window !== 'undefined') window.InsideSpec = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
