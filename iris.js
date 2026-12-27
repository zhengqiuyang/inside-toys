/* Nine rigid vanes. Local coordinates in the blade plane, +z towards the observer. */
(function (scope) {
  'use strict';
  const TAU = Math.PI * 2,
    N = 9,
    R = 2.84,
    H = 0.2,
    PIN = 0.63;
  // Radius is the apothem. The pin traces an arc about its own fixed hinge.
  function irisAt(phase) {
    const radius = 1.78 * 2 ** (-3 * phase);
    const angle = Math.acos((radius + H) / R);
    const x = R - PIN * Math.sin(angle),
      y = PIN * Math.cos(angle);
    return {
      angle,
      radius,
      ring: Math.atan2(y, x),
      pinRadius: Math.hypot(x, y),
      f: 2 * 2 ** (3 * phase),
    };
  }
  const contour = [
    [-H, -0.11],
    [-H, 3.3],
    [-0.08, 3.36],
    [0.35, 3.22],
    [0.82, 2.86],
    [1.14, 2.35],
    [1.25, 1.94],
    [1.24, 1.57],
    [1.07, 1.15],
    [0.71, 0.78],
    [0.3, 0.28],
    [0.16, -0.07],
    [0.06, -0.17],
    [-0.1, -0.18],
  ];
  function iris(T) {
    const root = new T.Group(),
      parts = [],
      blades = [],
      colours = [0x333c44, 0x242c33, 0x2d3640];
    const metal = (color, roughness = 0.3, metalness = 0.8) =>
      new T.MeshStandardMaterial({ color, roughness, metalness, side: T.DoubleSide });
    const steel = metal(0x939da4),
      black = metal(0x273036, 0.29, 0.63),
      dark = metal(0x111619, 0.38, 0.5);
    const brass = metal(0xd4a055, 0.235),
      red = metal(0xdc4818, 0.25, 0.35),
      edge = metal(0xd8d9d7, 0.19);
    const leaf = colours.map((c) => metal(c, 0.415, 0.62));
    function part(id, x, y, z) {
      const group = new T.Group(),
        anchor = new T.Object3D();
      group.name = id;
      anchor.position.set(x, y, z);
      group.add(anchor);
      root.add(group);
      parts.push({ id, group, anchor });
      return group;
    }
    function add(group, geom, mat, x = 0, y = 0, z = 0) {
      const obj = new T.Mesh(geom, mat);
      obj.position.set(x, y, z);
      group.add(obj);
      return obj;
    }
    function circle(x, y, r) {
      const c = new T.Path();
      c.absarc(x, y, r, 0, TAU, true);
      return c;
    }
    function ring(group, outer, inner, z, depth, mat, holes = []) {
      const shape = new T.Shape();
      shape.absarc(0, 0, outer, 0, TAU, false);
      shape.holes.push(circle(0, 0, inner), ...holes);
      const g = new T.ExtrudeGeometry(shape, {
        depth,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.012,
        bevelSegments: 2,
        curveSegments: 60,
      });
      return add(group, g, mat, 0, 0, z);
    }
    function rod(parent, x, y, z, r, h, mat) {
      const obj = add(parent, new T.CylinderGeometry(r, r, h, 32), mat, x, y, z);
      obj.rotation.x = Math.PI / 2;
      return obj;
    }
    function around(n, fn, offset = 0) {
      for (let i = 0; i < n; i++) {
        const a = (i * TAU) / n + offset;
        fn(Math.cos(a), Math.sin(a), a, i);
      }
    }
    // Merge repeated ticks into a single instanced draw.
    function ticks(parent, n, r, z, dx, dy, dz, mat) {
      const g = new T.BoxGeometry(dx, dy, dz),
        m = new T.InstancedMesh(g, mat, n),
        o = new T.Object3D();
      around(n, (c, s, a, i) => {
        o.position.set(c * r, s * r, z);
        o.rotation.z = a;
        o.updateMatrix();
        m.setMatrixAt(i, o.matrix);
      });
      parent.add(m);
    }
    const back = part('base', -3.25, 0.68, -0.05),
      pivots = part('pivots', R, 0, 0.09);
    const fan = part('leaves', 0.78, 1.2, 0),
      drive = part('ring', 2.35, 0.12, 0.29);
    const lid = part('face', -1.17, -2.94, 0.65);
    ring(back, 3.61, 1.99, -0.53, 0.31, black);
    ring(back, 3.53, 2, -0.61, 0.055, steel);
    ring(back, 3.63, 3.42, -0.18, 0.51, dark);
    ring(back, 3.65, 3.43, -0.3, 0.075, edge);
    ticks(back, 120, 3.644, 0.085, 0.059, 0.066, 0.46, black);
    ring(back, 3.095, 2.64, -0.185, 0.083, steel);
    ring(back, 2.38, 2.01, -0.174, 0.048, dark);
    const slots = [],
      holes = [];
    const path = new T.Shape(contour.map((p) => new T.Vector2(...p)));
    const geom = new T.ExtrudeGeometry(path, {
      depth: 0.016,
      bevelEnabled: true,
      bevelSegments: 1,
      bevelSize: 0.004,
      bevelThickness: 0.004,
    });
    // Tilt each leaf by the same small angle to suggest the over/under stack.
    const pos = geom.attributes.position;
    for (let i = 0; i < pos.count; i++) pos.setZ(i, pos.getZ(i) - 0.035 * pos.getY(i));
    geom.computeVertexNormals();
    around(N, (c, s, a, i) => {
      const x = R * c,
        y = R * s,
        o = new T.Group();
      o.position.set(x, y, 0);
      fan.add(o);
      add(o, geom, leaf[i % 3]);
      blades.push({ o, a });
      rod(o, 0, PIN, 0.197, 0.087, 0.42, brass);
      rod(o, 0, PIN, 0.414, 0.064, 0.012, edge);
      rod(pivots, x, y, -0.013, 0.084, 0.216, brass);
      rod(pivots, x, y, 0.092, 0.13, 0.05, brass);
      rod(pivots, x, y, 0.121, 0.064, 0.008, dark);
      const slot = new T.Path(),
        C = (r, w) => [r * c - w * s, r * s + w * c];
      slot.moveTo(...C(2.185, 0.107));
      slot.lineTo(...C(2.46, 0.107));
      slot.absarc(2.46 * c, 2.46 * s, 0.107, a + Math.PI / 2, a - Math.PI / 2, true);
      slot.lineTo(...C(2.185, -0.107));
      slot.absarc(2.185 * c, 2.185 * s, 0.107, a - Math.PI / 2, a - (3 * Math.PI) / 2, true);
      slots.push(slot);
      holes.push(circle(3.23 * c, 3.23 * s, 0.105));
    });
    ring(drive, 2.63, 2.015, 0.165, 0.16, steel, slots);
    ring(drive, 2.65, 2.6, 0.331, 0.043, brass);
    const tab = add(drive, new T.BoxGeometry(0.8, 0.24, 0.13), red, 2.934, 0, 0.246);
    rod(drive, tab.position.x + 0.27, 0, 0.325, 0.114, 0.1, red);
    ring(lid, 3.59, 1.999, 0.448, 0.175, black, holes);
    ring(lid, 3.59, 3.535, 0.636, 0.028, edge);
    ring(lid, 2.171, 2.004, 0.64, 0.031, dark);
    ring(lid, 2.38, 2.355, 0.639, 0.022, brass);
    ticks(lid, 108, 2.56, 0.633, 0.142, 0.018, 0.023, steel);
    ticks(lid, 9, 2.698, 0.638, 0.32, 0.04, 0.023, edge);
    around(N, (c, s, a) => {
      rod(lid, c * 3.23, s * 3.23, 0.608, 0.102, 0.06, steel);
      const slot = add(lid, new T.BoxGeometry(0.151, 0.022, 0.012), dark, c * 3.23, s * 3.23, 0.641);
      slot.rotation.z = a + 0.62;
    });
    add(lid, new T.BoxGeometry(0.075, 0.35, 0.035), red, 0, 3.2, 0.654);
    // The cover shares metal finishes with the base. Clone just this set so
    // lifting it away never fades the rest of the assembly.
    const capMaterials = new Map();
    lid.traverse((o) => {
      if (!o.isMesh) return;
      if (!capMaterials.has(o.material)) capMaterials.set(o.material, o.material.clone());
      o.material = capMaterials.get(o.material);
    });
    let lastCut = -1;
    function update({ phase = 0, spread = 0, cut = 0 }) {
      const v = irisAt(phase);
      blades.forEach(({ o, a }) => {
        o.rotation.z = v.angle + a;
      });
      drive.rotation.z = v.ring;
      back.position.z = -2.91 * spread;
      pivots.position.z = -1.4 * spread;
      drive.position.z = 1.54 * spread;
      lid.position.z = 3 * spread + 0.33 * cut;
      if (lastCut !== cut) {
        lid.visible = cut < 0.999;
        for (const m of capMaterials.values()) {
          const transparent = cut > 0.001;
          if (m.transparent !== transparent) {
            m.transparent = transparent;
            m.depthWrite = !transparent;
            m.needsUpdate = true;
          }
          m.opacity = 1 - cut;
        }
        lastCut = cut;
      }
      parts[2].anchor.position.set((v.radius + 0.16) * 0.5, (v.radius + 0.16) * 0.866, 0);
    }
    update({});
    return { root, parts, update };
  }
  const api = { irisAt, contour, iris };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  scope.InsideIris = iris;
  scope.irisAt = irisAt;
})(globalThis);
