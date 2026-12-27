/* Inside | three-planet epicyclic train
   Rotation is measured looking along -Z. The ring is the fixed member.
   The 20-degree involutes and speeds are geometric. Small running gaps,
   reliefs, bearing details and fasteners are illustrative, not shop drawings.
   References: https://www.mathworks.com/help/sdl/ref/planetarygear.html
               https://khkgears.net/pdf/2025/internal-gears.pdf#page=3 */
(function () {
  'use strict';
  const PI = Math.PI,
    TAU = 2 * PI,
    step = TAU / 3;
  const moduleSize = 0.106,
    sunTeeth = 18,
    planetTeeth = 18;
  const ringTeeth = sunTeeth + 2 * planetTeeth;
  const orbit = ((sunTeeth + planetTeeth) * moduleSize) / 2;
  const ratio = 1 + ringTeeth / sunTeeth;
  const pressure = PI / 9;
  const clamp = (n) => Math.max(0, Math.min(n, 1));
  const xy = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
  const arm = (i) => PI / 2 + i * step;

  function InsideGears(T) {
    const root = new T.Group(),
      parts = [];
    root.name = 'Planetary reduction · 4 to 1';
    function group(parent, name, x = 0, y = 0, z = 0) {
      const g = new T.Group();
      g.name = name;
      g.position.set(x, y, z);
      parent.add(g);
      return g;
    }
    function part(id) {
      const g = group(root, id);
      const item = { id, group: g };
      parts.push(item);
      return item;
    }
    const sun = part('sun'),
      planets = part('planet'),
      ring = part('ring');
    const carrier = part('carrier'),
      output = part('output');
    function anchor(item, parent, x, y, z) {
      item.anchor = new T.Object3D();
      item.anchor.name = item.id + ' · callout';
      item.anchor.position.set(x, y, z);
      parent.add(item.anchor);
    }
    function surface(color, metalness, roughness) {
      return new T.MeshStandardMaterial({ color, metalness, roughness });
    }
    const iron = surface(0x3c4247, 0.72, 0.36);
    const gunmetal = surface(0x62696d, 0.7, 0.32);
    const alloy = surface(0xb9bcb9, 0.76, 0.37);
    const bright = surface(0xe3e3dc, 0.81, 0.24);
    const turned = surface(0xd1d1c6, 0.76, 0.29);
    const brass = surface(0xdca55e, 0.72, 0.3);
    const amber = surface(0xf0bf76, 0.78, 0.26);
    const darkGold = surface(0x895c31, 0.68, 0.36);
    const oxide = surface(0x202428, 0.52, 0.33);
    const socket = surface(0x131516, 0.28, 0.59);
    const orange = surface(0xdf401e, 0.4, 0.28);
    const flag = surface(0xf8e8bc, 0.22, 0.32);

    function mesh(parent, name, geometry, material, z = 0) {
      const node = new T.Mesh(geometry, material);
      node.name = name;
      node.position.z = z;
      node.castShadow = node.receiveShadow = true;
      parent.add(node);
      return node;
    }
    // Revolve each facet with its own edge normals. The flats and bevels
    // catch the light separately, even on the very thin retaining rings.
    function lathe(parent, name, mat, section, segments = 72) {
      const vertices = [],
        normals = [],
        indices = [],
        uv = [];
      for (let j = 0; j < section.length; j++) {
        const [r0, z0] = section[j];
        const [r1, z1] = section[(j + 1) % section.length];
        const length = Math.hypot(z1 - z0, r1 - r0);
        if (!length || (!r0 && !r1)) continue;
        const nr = (z1 - z0) / length,
          nz = (r0 - r1) / length;
        const start = vertices.length / 3;
        for (let i = 0; i <= segments; i++) {
          const [u, v] = xy(1, (TAU * i) / segments);
          vertices.push(r0 * u, r0 * v, z0, r1 * u, r1 * v, z1);
          normals.push(nr * u, nr * v, nz, nr * u, nr * v, nz);
          uv.push(i / segments, j / section.length, i / segments, (j + 1) / section.length);
          if (i === segments) continue;
          const a = start + 2 * i;
          if (r0) indices.push(a, a + 2, a + 1);
          if (r1) indices.push(a + 1, a + 2, a + 3);
        }
      }
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      geo.setAttribute('normal', new T.Float32BufferAttribute(normals, 3));
      geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
      geo.setIndex(indices);
      return mesh(parent, name, geo, mat);
    }
    function band(parent, mat, inside, outside, low, high, edge = 0.008, segments = 72) {
      const b = Math.min(edge, (outside - inside) * 0.4, (high - low) * 0.38);
      return lathe(
        parent,
        'Turned collar',
        mat,
        [
          [inside + b, low],
          [outside - b, low],
          [outside, low + b],
          [outside, high - b],
          [outside - b, high],
          [inside + b, high],
          [inside, high - b],
          [inside, low + b],
        ],
        segments
      );
    }
    function groove(parent, mat, r, width, z, detail = 96) {
      const item = mesh(parent, 'Machining mark', new T.RingGeometry(r, r + width, detail), mat, z);
      item.castShadow = false;
      return item;
    }
    function plate(parent, name, outline, mat, z, depth, bevel = 0.012, curves = 12) {
      const geo = new T.ExtrudeGeometry(outline, {
        depth: depth - 2 * bevel,
        steps: 1,
        curveSegments: curves,
        bevelEnabled: true,
        bevelThickness: bevel,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelSegments: 1,
      });
      return mesh(parent, name, geo, mat, z - depth / 2 + bevel);
    }
    function circle(radius, x = 0, y = 0) {
      return new T.Shape().absarc(x, y, radius, 0, TAU, false);
    }
    function bore(target, r, distance = 0, angle = 0) {
      target.holes.push(circle(r, ...xy(distance, angle)));
    }
    function polygon(n, r) {
      const points = Array.from({ length: n }, (_, i) => new T.Vector2(...xy(r, (i * TAU) / n)));
      return new T.Shape(points);
    }
    function copies(node, n, distance, base = 0) {
      for (let i = 0; i < n; i++) {
        const o = i ? node.clone() : node;
        const a = base + (i * TAU) / n;
        o.position.set(...xy(distance, a), node.position.z);
        o.rotation.z = a;
        if (i) node.parent.add(o);
      }
    }
    function bolt(parent, r, z, finish) {
      const node = group(parent, 'Socket head', 0, 0, z);
      band(node, oxide, 0, r * 1.093, -0.008, 0.011, 0.002, 32);
      const shape = circle(r);
      shape.holes.push(polygon(6, r * 0.52));
      plate(node, 'Hex recess', shape, finish, r * 0.25, r * 0.5, r * 0.075, 16);
      band(node, socket, 0, r * 0.59, 0.01, 0.015, 0.001, 18);
      return node;
    }

    // At the pitch circle each flank is one quarter of a tooth pitch
    // from the centreline, minus half the allowance for backlash. The
    // internal profile opens in the opposite direction to the pinions.
    function teeth(count, internal = false) {
      const pitch = (count * moduleSize) / 2;
      const base = pitch * Math.cos(pressure);
      const foot = pitch + (internal ? 1 : -1) * 1.25 * moduleSize;
      const tip = pitch + (internal ? -1 : 1) * moduleSize;
      const first = Math.max(foot, base);
      const half = PI / (2 * count) - 0.0029 / pitch;
      const arc = (angle) => Math.tan(angle) - angle;
      function width(radius) {
        const angle = Math.acos(Math.min(1, base / radius));
        return half + (internal ? -1 : 1) * (arc(pressure) - arc(angle));
      }
      const edge = [];
      const add = (r, angle) => edge.push(new T.Vector2(...xy(r, angle)));
      const flank = 9;
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count;
        add(foot, a - PI / count);
        if (!internal) add(foot, a - width(first) - 0.007);
        for (let k = 0; k <= flank; k++) {
          const r = first + ((tip - first) * k) / flank;
          add(r, a - width(r));
        }
        add(tip, a);
        for (let k = flank; k >= 0; k--) {
          const r = first + ((tip - first) * k) / flank;
          add(r, a + width(r));
        }
        if (!internal) add(foot, a + width(first) + 0.007);
      }
      return new T.Shape(edge);
    }

    // Housing. The threaded outer fasteners stay put while the carrier runs.
    const rim = ring.group;
    const annulus = circle(3.48);
    annulus.holes.push(teeth(ringTeeth, true));
    for (let i = 0; i < 6; i++) bore(annulus, 0.101, 3.241, ((i + 0.5) * TAU) / 6);
    plate(rim, '54 internal teeth', annulus, gunmetal, 0, 1.02, 0.01, 14);
    lathe(
      rim,
      'Housing outside',
      iron,
      [
        [3.443, -0.539],
        [3.504, -0.539],
        [3.541, -0.502],
        [3.541, -0.385],
        [3.506, -0.368],
        [3.506, 0.355],
        [3.54, 0.371],
        [3.54, 0.501],
        [3.497, 0.533],
        [3.443, 0.533],
      ],
      144
    );
    for (const z of [-0.301, -0.237, 0.217, 0.281])
      band(rim, oxide, 3.505, 3.514, z, z + 0.023, 0.003, 144);
    const face = circle(3.487);
    bore(face, 3.041);
    for (let i = 0; i < 12; i++) bore(face, i % 2 ? 0.101 : 0.134, 3.241, (i * TAU) / 12);
    plate(rim, 'Mounting face', face, alloy, 0.537, 0.062, 0.012, 13);
    band(rim, turned, 3.01, 3.062, 0.502, 0.584, 0.009, 144);
    band(rim, bright, 3.431, 3.485, 0.533, 0.579, 0.011, 144);
    groove(rim, gunmetal, 3.381, 0.014, 0.5695, 144);
    groove(rim, bright, 3.405, 0.008, 0.5695, 144);
    groove(rim, gunmetal, 3.087, 0.014, 0.5695, 144);
    const fastener = bolt(rim, 0.117, 0.525, iron);
    copies(fastener, 6, 3.241);
    const witness = group(rim, 'Fixed datum', 0, 0, 0.57);
    mesh(witness, 'Housing mark', new T.BoxGeometry(0.19, 0.052, 0.012), orange);
    witness.position.x = 3.231 * Math.cos(PI / 2 - 0.105);
    witness.position.y = 3.231 * Math.sin(PI / 2 - 0.105);
    witness.rotation.z = PI / 2 - 0.105;
    anchor(ring, rim, ...xy(3.24, 0.622), 0.58);

    // A bright input socket is visible through the opening in the front bridge.
    const drive = sun.group,
      core = teeth(sunTeeth);
    bore(core, 0.342);
    for (let i = 0; i < 6; i++) bore(core, 0.092, 0.648, (i * PI) / 3);
    plate(drive, '18 sun teeth', core, alloy, 0, 0.794, 0.01, 16);
    band(drive, gunmetal, 0.342, 0.512, 0.385, 0.448, 0.013);
    band(drive, iron, 0.342, 0.483, -0.457, -0.385, 0.016);
    groove(drive, gunmetal, 0.77, 0.009, 0.3982);
    groove(drive, bright, 0.75, 0.012, 0.3982);
    band(drive, gunmetal, 0, 0.339, -0.5, 0.55, 0.009);
    lathe(drive, 'Anodised input', orange, [
      [0.246, 0.453],
      [0.352, 0.453],
      [0.363, 0.469],
      [0.363, 0.931],
      [0.39, 0.939],
      [0.39, 1.19],
      [0.362, 1.228],
      [0.246, 1.228],
    ]);
    const input = circle(0.306);
    input.holes.push(polygon(6, 0.2));
    plate(drive, 'Input drive socket', input, oxide, 1.028, 0.418, 0.013, 27);
    band(drive, socket, 0, 0.221, 0.506, 0.83);
    band(drive, bright, 0.224, 0.279, 1.228, 1.246, 0.006);
    const driveIndex = mesh(drive, 'Input mark', new T.BoxGeometry(0.062, 0.076, 0.005), flag, 1.23);
    driveIndex.position.y = 0.332;
    anchor(sun, drive, -0.222, -0.22, 1.247);

    // Each planet is a shared geometry instance with a free-running bushing.
    const wheels = [],
      satellite = group(planets.group, 'Satellite');
    const planetShape = teeth(planetTeeth);
    bore(planetShape, 0.317);
    for (let i = 0; i < 6; i++) bore(planetShape, 0.139, 0.572, (i * PI) / 3);
    plate(satellite, '18 planet teeth', planetShape, brass, 0, 0.794, 0.01, 14);
    band(satellite, iron, 0.199, 0.318, -0.411, 0.411, 0.011);
    band(satellite, darkGold, 0.317, 0.386, 0.386, 0.43);
    band(satellite, darkGold, 0.317, 0.386, -0.43, -0.386);
    band(satellite, turned, 0.199, 0.305, 0.404, 0.462, 0.011);
    band(satellite, turned, 0.199, 0.305, -0.462, -0.404, 0.011);
    groove(satellite, darkGold, 0.735, 0.008, 0.398);
    groove(satellite, amber, 0.751, 0.013, 0.398);
    groove(satellite, darkGold, 0.788, 0.006, 0.398);
    groove(satellite, amber, 0.403, 0.011, 0.398);
    const rollingMark = mesh(satellite, 'Planet mark', new T.CircleGeometry(0.062, 28), oxide, 0.399);
    rollingMark.position.set(...xy(0.588, PI / 6), 0.399);
    for (let i = 0; i < 3; i++) {
      const node = i === 0 ? satellite : satellite.clone();
      node.name = 'Satellite ' + (i + 1);
      node.position.set(...xy(orbit, arm(i)), 0);
      if (i) planets.group.add(node);
      wheels.push(node);
    }
    // This anchor follows the planet centre, even when its gear rotates.
    anchor(planets, planets.group, 0.57, orbit + 0.24, 0.424);

    // A rear output flange carries the three stationary journal pins in
    // carrier coordinates. Its sector-shaped windows clear the pin bosses.
    const rear = output.group;
    const flange = circle(2.562);
    for (let i = 0; i < 3; i++) {
      const a = arm(i) + step / 2;
      const slot = new T.Path();
      slot.moveTo(...xy(1.045, a - 0.26));
      slot.quadraticCurveTo(...xy(1.058, a - 0.43), ...xy(1.221, a - 0.45));
      slot.lineTo(...xy(2.08, a - 0.555));
      slot.quadraticCurveTo(...xy(2.32, a - 0.564), ...xy(2.326, a - 0.44));
      slot.absarc(0, 0, 2.326, a - 0.44, a + 0.44, false);
      slot.quadraticCurveTo(...xy(2.32, a + 0.564), ...xy(2.08, a + 0.555));
      slot.lineTo(...xy(1.221, a + 0.45));
      slot.quadraticCurveTo(...xy(1.058, a + 0.43), ...xy(1.045, a + 0.26));
      slot.absarc(0, 0, 1.045, a + 0.26, a - 0.26, true);
      flange.holes.push(slot);
      bore(flange, 0.203, orbit, arm(i));
    }
    plate(rear, 'Output flange', flange, gunmetal, -0.69, 0.288, 0.028, 32);
    band(rear, iron, 2.495, 2.579, -0.8, -0.596, 0.018, 120);
    band(rear, bright, 0.654, 0.841, -0.88, -0.828, 0.013);
    band(rear, iron, 0.386, 0.729, -0.966, -0.817, 0.035);
    lathe(rear, 'Output shaft', turned, [
      [0, -1.581],
      [0.367, -1.581],
      [0.415, -1.538],
      [0.415, -1.08],
      [0.452, -1.054],
      [0.452, -0.962],
      [0.541, -0.937],
      [0.541, -0.866],
      [0, -0.866],
    ]);
    const backDatum = mesh(rear, 'Shaft key', new T.BoxGeometry(0.134, 0.09, 0.41), iron, -1.3);
    backDatum.position.y = 0.429;
    const post = group(rear, 'Planet journal');
    band(post, iron, 0.079, 0.195, -0.864, 0.667, 0.015, 48);
    band(post, bright, 0.197, 0.332, -0.534, -0.48, 0.012, 48);
    band(post, iron, 0.079, 0.28, -0.906, -0.83, 0.013, 48);
    band(post, socket, 0, 0.088, -0.846, 0.559, 0.01, 24);
    copies(post, 3, orbit, arm(0));
    anchor(output, rear, ...xy(2.388, arm(2) + 0.35), -0.545);

    // A pierced bridge spans all three journals. Slots and the central
    // opening pass through the plate rather than being painted on.
    const front = carrier.group;
    const spider = new T.Shape();
    for (let i = 0; i < 3; i++) {
      const a = arm(i);
      const local = (x, y, angle = a) => [
        x * Math.cos(angle) - y * Math.sin(angle),
        x * Math.sin(angle) + y * Math.cos(angle),
      ];
      const next = (x, y) => local(x, y, a + step);
      if (!i) spider.moveTo(...local(0.837, -0.25));
      spider.lineTo(...local(orbit - 0.068, -0.359));
      spider.bezierCurveTo(
        ...local(orbit + 0.175, -0.393),
        ...local(orbit + 0.369, -0.216),
        ...local(orbit + 0.369, 0)
      );
      spider.bezierCurveTo(
        ...local(orbit + 0.369, 0.216),
        ...local(orbit + 0.175, 0.393),
        ...local(orbit - 0.068, 0.359)
      );
      spider.lineTo(...local(0.837, 0.25));
      spider.bezierCurveTo(...local(0.538, 0.38), ...next(0.538, -0.38), ...next(0.837, -0.25));
      bore(spider, 0.207, orbit, a);
      const slot = new T.Path();
      slot.absarc(...local(1.405, 0), 0.109, a - PI / 2, a + PI / 2, false);
      slot.absarc(...local(0.852, 0), 0.082, a + PI / 2, a + (3 * PI) / 2, false);
      slot.closePath();
      spider.holes.push(slot);
    }
    bore(spider, 0.434);
    plate(front, 'Carrier bridge', spider, iron, 0.63, 0.265, 0.021, 18);
    band(front, turned, 0.428, 0.544, 0.742, 0.816, 0.014);
    band(front, oxide, 0.463, 0.476, 0.814, 0.819, 0.002);
    const cap = group(front, 'Journal cap');
    band(cap, turned, 0.124, 0.275, 0.75, 0.8, 0.011, 48);
    band(cap, oxide, 0.221, 0.231, 0.799, 0.803, 0.001, 48);
    bolt(cap, 0.172, 0.794, turned);
    copies(cap, 3, orbit, arm(0));
    const capIndex = mesh(
      front,
      'Carrier mark',
      new T.BoxGeometry(0.228, 0.044, 0.008),
      orange,
      0.766
    );
    capIndex.position.y = 1.614;
    anchor(carrier, front, ...xy(1.908, arm(1)), 0.886);

    // Use private bridge materials so its cutaway never fades the gears.
    const bridgeMaterials = new Map();
    front.traverse((obj) => {
      if (!obj.isMesh) return;
      if (!bridgeMaterials.has(obj.material)) bridgeMaterials.set(obj.material, obj.material.clone());
      obj.material = bridgeMaterials.get(obj.material);
    });
    const bridgePalette = [...bridgeMaterials.values()];
    function update({ phase = 0, spread = 0, cut = 0 } = {}) {
      const u = clamp(phase),
        s = clamp(spread),
        lift = clamp(cut);
      const a = u * TAU;
      drive.rotation.z = a * ratio;
      // In the carrier frame a planet turns backwards by Nr / Np.
      // Its extra half pitch seats a tooth in the sun's space at phase 0.
      planets.group.rotation.z = a;
      for (const wheel of wheels) wheel.rotation.z = PI / planetTeeth - (a * ringTeeth) / planetTeeth;
      rear.rotation.z = front.rotation.z = a;
      rear.position.z = -2.846 * s;
      rim.position.z = -1.177 * s;
      planets.group.position.z = 0;
      drive.position.z = 1.369 * s;
      front.position.z = 3.022 * s + 0.44 * lift;
      front.visible = lift < 0.999;
      for (const m of bridgePalette) {
        const fade = lift > 0.001;
        if (m.transparent !== fade) {
          m.transparent = fade;
          m.depthWrite = !fade;
          m.needsUpdate = true;
        }
        m.opacity = 1 - lift;
      }
    }
    update();
    return { root, parts, update };
  }
  if (typeof window !== 'undefined') window.InsideGears = InsideGears;
  if (typeof module !== 'undefined' && module.exports) module.exports = InsideGears;
})();
