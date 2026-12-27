/* Inside · A push-push ballpoint. Local units are illustrative.
 * The plunger and ratchet are a simplified design after US 3288115 A
 * and EP 0795423 A1. The dimensions and angular stops are not templates.
 * Axial coordinate x increases towards the button. A positive cam angle
 * travels from +Z towards +Y. No renderer, DOM or texture files are needed.
 */
(function () {
  'use strict';
  function InsidePen(T) {
    const root = new T.Group();
    root.name = 'Inside / click pen';
    const parts = [],
      sectionUpdates = [];
    const PI = Math.PI,
      turn = 2 * PI;
    const clamp = (v) => Math.max(0, Math.min(1, v));
    const smooth = (v) => {
      const t = clamp(v);
      return t * t * (3 - 2 * t);
    };
    const mix = (a, b, t) => a + (b - a) * t;
    const radial = (x, r, a) => [x, r * Math.sin(a), r * Math.cos(a)];
    function part(id, x, y, z) {
      const group = new T.Group(),
        anchor = new T.Object3D();
      group.name = id;
      group.userData.partId = id;
      anchor.name = id + ' anchor';
      anchor.position.set(x, y, z);
      group.add(anchor);
      root.add(group);
      parts.push({ id, group, anchor });
      return group;
    }
    function mesh(parent, geometry, material, name) {
      if (!geometry.getAttribute('color')) {
        const count = geometry.getAttribute('position').count;
        geometry.setAttribute('color', new T.BufferAttribute(new Float32Array(count * 3).fill(1), 3));
      }
      const m = new T.Mesh(geometry, material);
      m.name = name || parent.name;
      m.castShadow = m.receiveShadow = true;
      parent.add(m);
      return m;
    }

    // A fine variation in surface roughness follows the lathe direction.
    const grain = new Uint8Array(128 * 32 * 4);
    for (let i = 0; i < grain.length; i += 4) {
      const k = i / 4;
      grain[i] =
        grain[i + 1] =
        grain[i + 2] =
          226 + 8 * Math.sin((k % 128) * 42.65) + 5 * Math.sin(k * 31.2);
      grain[i + 3] = 255;
    }
    const lines = new T.DataTexture(grain, 128, 32, T.RGBAFormat);
    lines.wrapS = lines.wrapT = T.RepeatWrapping;
    lines.magFilter = T.LinearFilter;
    lines.minFilter = T.LinearMipmapLinearFilter;
    lines.generateMipmaps = true;
    lines.needsUpdate = true;
    function finish(color, metalness, roughness, brushed = false) {
      return new T.MeshStandardMaterial({
        color,
        metalness,
        roughness,
        roughnessMap: brushed ? lines : null,
        vertexColors: true,
      });
    }
    const ivory = finish(0xe1dfd5, 0.15, 0.42, true);
    const grip = finish(0xc4c4b9, 0.38, 0.47, true);
    const satin = finish(0xb7c0c9, 0.75, 0.32, true);
    const bright = finish(0xe2e6e7, 0.75, 0.21);
    const edge = finish(0xb0a692, 0.48, 0.48, true);
    const steel = finish(0x69737b, 0.68, 0.31, true);
    const black = finish(0x2b3238, 0.27, 0.36);
    const graphite = finish(0x46505a, 0.45, 0.39, true);
    const ink = finish(0x23303e, 0.14, 0.28);
    const brass = finish(0xd29a4b, 0.56, 0.35, true);
    const lightGold = finish(0xeab465, 0.62, 0.29);
    const vermilion = finish(0xf34712, 0.14, 0.33);
    const accent = finish(0xb9320c, 0.26, 0.42);
    const nose = part('nose', -5.53, -0.19, 0.02);
    const spring = part('spring', -4.02, 0.19, 0.11);
    const refill = part('refill', -0.36, -0.2, 0.13);
    const barrel = part('barrel', -1.61, 0.52, 0.06);
    const rotor = part('rotor', 3.16, 0.08, 0.26);
    const guide = part('guide', 4.37, -0.4, 0.05);
    const plunger = part('plunger', 5.8, 0.25, 0.13);
    const clip = part('clip', 3.67, 0.77, -0.11);

    // Revolve a closed wall profile (outside from left to right, inside back).
    // Each face carries its own normal so even a thin chamfer catches light.
    // Cutting changes the angle of the sweep, including the two solid end caps.
    function turned(parent, profile, mat, cuttable = false, count = 64) {
      const n = profile.length,
        row = n * 2;
      const capStart = (count + 1) * row;
      const length = capStart + (cuttable ? 2 * n : 0);
      const pos = new T.BufferAttribute(new Float32Array(3 * length), 3);
      const normal = new T.BufferAttribute(new Float32Array(3 * length), 3);
      const uv = new T.BufferAttribute(new Float32Array(2 * length), 2);
      const colors = new T.BufferAttribute(new Float32Array(3 * length).fill(1), 3);
      const indices = [];
      const segments = profile.map(([x, r], j) => {
        const [x1, r1] = profile[(j + 1) % n];
        const dx = x1 - x,
          dr = r1 - r,
          len = Math.hypot(dx, dr) || 1;
        return { x, r, x1, r1, nx: -dr / len, nr: dx / len };
      });
      for (let i = 0; i <= count; i++) {
        for (let j = 0; j < n; j++) {
          const k = i * row + j * 2,
            line = segments[j];
          if (i < count) indices.push(k, k + 1, k + row, k + 1, k + row + 1, k + row);
          uv.setXY(k, line.x * 0.95, i / count);
          uv.setXY(k + 1, line.x1 * 0.95, i / count);
          if (line.nr < -0.15) {
            colors.setXYZ(k, 0.39, 0.39, 0.4);
            colors.setXYZ(k + 1, 0.39, 0.39, 0.4);
          }
        }
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', pos);
      g.setAttribute('normal', normal);
      g.setAttribute('uv', uv);
      g.setAttribute('color', colors);
      const exterior = indices.length;
      if (cuttable) {
        const polygon = profile.map(([x, r]) => new T.Vector2(x, r));
        for (const f of T.ShapeUtils.triangulateShape(polygon, [])) {
          indices.push(...f.map((j) => capStart + j), ...f.reverse().map((j) => capStart + n + j));
        }
        g.addGroup(0, exterior, 0);
        g.addGroup(exterior, indices.length - exterior, 1);
      }
      g.setIndex(indices);
      function sweep(cut) {
        const half = 1.49 * cut,
          start = 0.165 + half,
          arc = turn - 2 * half;
        for (let i = 0; i <= count; i++) {
          const a = start + (arc * i) / count,
            s = Math.sin(a),
            c = Math.cos(a);
          for (let j = 0; j < n; j++) {
            const { x, r, x1, r1, nx, nr } = segments[j],
              k = i * row + j * 2;
            pos.setXYZ(k, x, r * s, r * c);
            pos.setXYZ(k + 1, x1, r1 * s, r1 * c);
            normal.setXYZ(k, nx, nr * s, nr * c);
            normal.setXYZ(k + 1, nx, nr * s, nr * c);
          }
          if (cuttable && (i === 0 || i === count)) {
            const sign = i ? 1 : -1;
            for (let j = 0; j < n; j++) {
              const k = capStart + (i ? n : 0) + j,
                [x, r] = profile[j];
              pos.setXYZ(k, x, r * s, r * c);
              normal.setXYZ(k, 0, sign * c, -sign * s);
              uv.setXY(k, x, r);
            }
          }
        }
        pos.needsUpdate = normal.needsUpdate = true;
        g.boundingBox = null;
        g.setDrawRange(0, cut > 0 ? indices.length : exterior);
      }
      sweep(0);
      g.computeBoundingSphere(); // Full cylinder bounds contain every cut angle.
      if (cuttable) sectionUpdates.push(sweep);
      return mesh(parent, g, cuttable ? [mat, mat === ivory || mat === grip ? edge : mat] : mat);
    }
    function ring(parent, x1, x2, inner, outer, mat, cuttable = false, bevel = 0.008) {
      const b = Math.min(bevel, (x2 - x1) * 0.38, (outer - inner) * 0.48);
      return turned(
        parent,
        [
          [x1, outer - b],
          [x1 + b, outer],
          [x2 - b, outer],
          [x2, outer - b],
          [x2, inner],
          [x1, inner],
        ],
        mat,
        cuttable
      );
    }

    // The metal front ferrule threads into the grip. A shoulder inside it
    // supports the left end of the spring. The nib slides through the bore.
    turned(
      nose,
      [
        [-5.94, 0.157],
        [-5.912, 0.185],
        [-5.78, 0.199],
        [-5.72, 0.23],
        [-5.19, 0.378],
        [-4.84, 0.49],
        [-4.71, 0.528],
        [-4.65, 0.536],
        [-4.59, 0.536],
        [-4.565, 0.517],
        [-4.565, 0.387],
        [-4.205, 0.387],
        [-4.192, 0.376],
        [-4.192, 0.347],
        [-4.565, 0.347],
        [-4.95, 0.302],
        [-5.135, 0.283],
        [-5.135, 0.127],
        [-5.159, 0.115],
        [-5.94, 0.115],
      ],
      satin,
      true
    );
    ring(nose, -5.754, -5.71, 0.212, 0.233, bright, true, 0.004);
    ring(nose, -4.681, -4.642, 0.53, 0.54, bright, true);
    ring(nose, -4.567, -4.52, 0.388, 0.484, black, true);
    for (let i = 0; i < 5; i++) {
      const x = -4.528 + 0.064 * i;
      turned(
        nose,
        [
          [x, 0.387],
          [x + 0.021, 0.423],
          [x + 0.035, 0.423],
          [x + 0.055, 0.387],
        ],
        steel,
        true,
        48
      );
    }

    // Grip, waist and rear collar remain a single rigid outer assembly.
    const ridges = [
      [-4.52, 0.503],
      [-4.495, 0.533],
      [-4.405, 0.546],
      [-4.34, 0.547],
    ];
    for (let i = 0; i < 13; i++) {
      const x = -4.318 + i * 0.148;
      ridges.push([x, 0.55], [x + 0.011, 0.533], [x + 0.032, 0.533], [x + 0.043, 0.55]);
    }
    ridges.push([-2.264, 0.55], [-2.243, 0.533], [-2.243, 0.431], [-4.52, 0.431]);
    turned(barrel, ridges, grip, true);
    ring(barrel, -2.243, -2.184, 0.439, 0.529, black, true);
    ring(barrel, -2.218, -2.184, 0.525, 0.55, bright, true);
    turned(
      barrel,
      [
        [-2.183, 0.535],
        [-2.168, 0.553],
        [-1.915, 0.565],
        [-0.5, 0.577],
        [2.98, 0.577],
        [4.57, 0.553],
        [4.878, 0.544],
        [4.91, 0.524],
        [4.91, 0.475],
        [2.59, 0.475],
        [2.554, 0.438],
        [-2.183, 0.438],
      ],
      ivory,
      true,
      80
    );
    ring(barrel, 4.91, 4.955, 0.473, 0.527, black, true);
    ring(barrel, 4.955, 5.218, 0.471, 0.543, satin, true);
    ring(barrel, 5.185, 5.211, 0.541, 0.548, bright, true);
    turned(
      barrel,
      [
        [5.218, 0.526],
        [5.274, 0.516],
        [5.326, 0.482],
        [5.35, 0.451],
        [5.35, 0.324],
        [5.306, 0.321],
        [5.218, 0.456],
      ],
      steel,
      true
    );
    ring(barrel, 5.35, 5.375, 0.315, 0.425, black, true);

    // Wire coordinates, rather than a group scale, change with compression.
    // The two tightly wound end coils stay almost flat against their seats.
    const wireRadius = 0.033,
      springRadius = 0.22;
    const coilTurns = 11,
      steps = coilTurns * 32,
      facets = 9;
    const coilGeometry = new T.BufferGeometry(),
      coilIndices = [];
    const coilPos = new T.BufferAttribute(new Float32Array((steps + 1) * facets * 3), 3);
    const coilNormal = new T.BufferAttribute(new Float32Array((steps + 1) * facets * 3), 3);
    const winds = [];
    for (let i = 0; i <= steps; i++) {
      const a = (turn * coilTurns * i) / steps;
      winds.push([Math.sin(a), Math.cos(a)]);
      if (i === steps) break;
      for (let j = 0; j < facets; j++) {
        const k = i * facets + j,
          next = i * facets + ((j + 1) % facets);
        coilIndices.push(k, k + facets, next, next, k + facets, next + facets);
      }
    }
    coilGeometry.setIndex(coilIndices);
    coilGeometry.setAttribute('position', coilPos);
    coilGeometry.setAttribute('normal', coilNormal);
    function compress(left, right) {
      const length = right - left,
        ends = 2 * wireRadius + 0.005;
      for (let i = 0; i <= steps; i++) {
        const [s, c] = winds[i],
          u = (coilTurns * i) / steps;
        const pitch = u < 1 || u > coilTurns - 1 ? ends : (length - 2 * ends) / (coilTurns - 2);
        const x =
          u < 1
            ? left + ends * u
            : u > coilTurns - 1
              ? right - ends * (coilTurns - u)
              : left + ends + pitch * (u - 1);
        const angle = Math.atan2(pitch, turn * springRadius);
        for (let j = 0; j < facets; j++) {
          const t = (turn * j) / facets,
            k = i * facets + j;
          const nx = -Math.sin(t) * Math.cos(angle);
          const ny = Math.cos(t) * s + Math.sin(t) * Math.sin(angle) * c;
          const nz = Math.cos(t) * c - Math.sin(t) * Math.sin(angle) * s;
          coilPos.setXYZ(
            k,
            x + nx * wireRadius,
            s * springRadius + ny * wireRadius,
            c * springRadius + nz * wireRadius
          );
          coilNormal.setXYZ(k, nx, ny, nz);
        }
      }
      coilPos.needsUpdate = coilNormal.needsUpdate = true;
      coilGeometry.boundingBox = null;
    }
    mesh(spring, coilGeometry, bright, 'Spring wire');
    coilGeometry.boundingSphere = new T.Sphere(new T.Vector3(-4, 0, 0), 1.65);
    const end = new T.SphereGeometry(wireRadius, 16, 10);
    const springLeft = -5.135 + wireRadius,
      springRight = -3.1 - wireRadius;
    const fixedEnd = mesh(spring, end, bright),
      movingEnd = mesh(spring, end, bright);
    fixedEnd.position.set(springLeft, 0, springRadius);
    movingEnd.position.set(springRight, 0, springRadius);

    // Tungsten-carbide ball, socket, narrow stem, spring seat and ink tube.
    mesh(refill, new T.SphereGeometry(0.046, 28, 16), bright, 'Ball').position.x = -5.8;
    turned(
      refill,
      [
        [-5.817, 0.047],
        [-5.791, 0.065],
        [-5.668, 0.091],
        [-5.23, 0.091],
        [-5.224, 0.101],
        [-4.987, 0.102],
        [-4.987, 0],
        [-5.817, 0],
      ],
      steel
    );
    ring(refill, -5.711, -5.688, 0.084, 0.093, bright);
    ring(refill, -5.034, -3.1, 0.067, 0.107, brass);
    ring(refill, -3.1, -2.98, 0.084, 0.297, lightGold, false, 0.024);
    ring(refill, -2.98, -2.9, 0.146, 0.259, steel);
    turned(
      refill,
      [
        [-2.9, 0.242],
        [-2.875, 0.267],
        [2.134, 0.267],
        [2.16, 0.254],
        [2.16, 0],
        [-2.9, 0],
      ],
      ink
    );
    ring(refill, -2.69, -2.658, 0.254, 0.271, satin);
    ring(refill, -2.63, -2.612, 0.254, 0.271, satin);
    ring(refill, 1.875, 1.93, 0.248, 0.272, satin);
    ring(refill, 2.14, 2.45, 0.208, 0.281, brass);
    ring(refill, 2.239, 2.268, 0.268, 0.287, lightGold);
    ring(refill, 2.45, 2.68, 0, 0.232, steel);

    // A wedge follows an angular interval. Either end may be sloped along X.
    // Closed sidewalls leave a readable edge when viewed straight down the pen.
    const pitchAngle = turn / 6,
      originAngle = -0.42;
    function wedge(parent, u0, u1, inside, outside, x0, x1, mat, divisions = 10) {
      const vertices = [],
        triangles = [];
      function quad(a, b, c, d) {
        const k = vertices.length / 3;
        vertices.push(...a, ...b, ...c, ...d);
        triangles.push(k, k + 1, k + 2, k, k + 2, k + 3);
      }
      function section(f) {
        const a = originAngle + pitchAngle * mix(u0, u1, f);
        const left = Array.isArray(x0) ? mix(...x0, f) : x0;
        const right = Array.isArray(x1) ? mix(...x1, f) : x1;
        return [
          radial(left, inside, a),
          radial(left, outside, a),
          radial(right, outside, a),
          radial(right, inside, a),
        ];
      }
      let p = section(0);
      quad(p[0], p[3], p[2], p[1]);
      for (let i = 1; i <= divisions; i++) {
        const q = section(i / divisions);
        for (let j = 0; j < 4; j++) {
          const k = (j + 1) % 4;
          quad(p[j], p[k], q[k], q[j]);
        }
        p = q;
      }
      quad(p[0], p[1], p[2], p[3]);
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
      g.setIndex(triangles);
      g.computeVertexNormals();
      return mesh(parent, g, mat);
    }

    // One pitch is 60 degrees. The three orange lugs straddle alternate
    // openings in the stationary six-slot guide. Farther right = a deeper seat.
    const tooth = 0.165,
      stop = 4.02,
      shortStop = 3.7;
    const fullStroke = 0.585,
      lockedStroke = stop - shortStop;
    const ramp = 0.58,
      rising = 0.26;
    const rest = stop - tooth * rising + 0.003;
    const drive = (u) => rest + rising * (u < ramp ? u : (ramp * (1 - u)) / (1 - ramp));
    turned(
      rotor,
      [
        [2.68, 0.253],
        [2.708, 0.297],
        [2.77, 0.297],
        [2.786, 0.335],
        [3.056, 0.335],
        [3.095, 0.277],
        [3.14, 0.204],
        [3.72, 0.204],
        [3.762, 0.171],
        [3.762, 0.115],
        [4.41, 0.115],
        [4.45, 0.101],
        [4.45, 0.045],
        [2.68, 0.045],
      ],
      vermilion,
      false,
      96
    );
    ring(rotor, 2.811, 2.858, 0.316, 0.347, accent);
    ring(rotor, 2.973, 3.015, 0.319, 0.348, lightGold);
    for (let k = 0; k < 6; k += 2) {
      wedge(rotor, k - tooth, k + tooth, 0.188, 0.41, 3.029, [stop - 0.141, stop], vermilion);
      // Small transverse witness stripe, repeated on the three identical lugs.
      wedge(rotor, k - 0.127, k + 0.127, 0.406, 0.414, 3.162, 3.216, lightGold, 7);
    }

    // Sleeve wall and axial guide ribs. The ramp on each rib leads into the
    // next opening. Splines on the plunger ride between the fixed ramps.
    turned(
      guide,
      [
        [3.418, 0.45],
        [3.449, 0.468],
        [5.01, 0.468],
        [5.1, 0.435],
        [5.212, 0.425],
        [5.212, 0.32],
        [4.402, 0.32],
        [4.35, 0.432],
        [3.418, 0.432],
      ],
      steel,
      true
    );
    ring(guide, 4.702, 4.745, 0.463, 0.471, bright, true);
    for (let k = 0; k < 6; k++) {
      const seat = k % 2 ? shortStop : stop;
      wedge(guide, k + 0.185, k + 0.815, 0.276, 0.44, [3.46, 3.671], 4.39, graphite, 14);
      wedge(guide, k - 0.185, k + 0.185, 0.276, 0.44, seat, 4.39, steel);
      wedge(guide, k - 0.16, k + 0.16, 0.329, 0.442, seat - 0.002, seat + 0.041, brass);
    }

    turned(
      plunger,
      [
        [4.165, 0.243],
        [4.18, 0.258],
        [4.85, 0.258],
        [4.868, 0.29],
        [5.43, 0.29],
        [5.43, 0.134],
        [4.165, 0.134],
      ],
      satin
    );
    for (let k = 0; k < 6; k++) {
      wedge(plunger, k, k + ramp, 0.134, 0.248, [drive(0), drive(ramp)], 4.172, brass);
      wedge(plunger, k + ramp, k + 1, 0.134, 0.248, [drive(ramp), drive(1)], 4.172, brass);
    }
    // Matching flats behind the cam teeth run inside the liner.
    for (let k = 0; k < 6; k++)
      wedge(plunger, k - 0.126, k + 0.126, 0.248, 0.271, 4.283, 4.815, steel, 5);
    ring(plunger, 5.312, 5.727, 0.084, 0.296, steel);
    turned(
      plunger,
      [
        [5.46, 0.301],
        [5.474, 0.31],
        [5.982, 0.31],
        [6.016, 0.304],
        [6.049, 0.279],
        [6.062, 0.246],
        [6.065, 0],
        [5.46, 0],
      ],
      vermilion
    );
    ring(plunger, 5.548, 5.581, 0.307, 0.313, accent);
    ring(plunger, 5.603, 5.628, 0.307, 0.313, accent);
    ring(plunger, 6.064, 6.077, 0.173, 0.218, accent);
    ring(plunger, 6.063, 6.079, 0, 0.17, vermilion);

    // A curved strip folded back on itself, with a rolled contact at the end.
    const strap = new T.Shape();
    strap.moveTo(4.94, 0.51);
    strap.lineTo(5.134, 0.51);
    strap.bezierCurveTo(5.139, 0.71, 5.12, 0.844, 4.86, 0.85);
    strap.bezierCurveTo(4.23, 0.858, 3.36, 0.824, 2.68, 0.778);
    strap.bezierCurveTo(2.54, 0.769, 2.522, 0.693, 2.583, 0.64);
    strap.quadraticCurveTo(2.691, 0.54, 2.805, 0.635);
    strap.lineTo(2.874, 0.693);
    strap.bezierCurveTo(3.48, 0.748, 4.105, 0.776, 4.832, 0.763);
    strap.bezierCurveTo(4.95, 0.765, 4.948, 0.65, 4.94, 0.51);
    const folded = new T.ExtrudeGeometry(strap, {
      depth: 0.203,
      bevelEnabled: true,
      bevelThickness: 0.023,
      bevelSize: 0.017,
      bevelSegments: 4,
      curveSegments: 16,
    });
    folded.translate(0, 0, -0.1015);
    folded.rotateX(-0.28);
    mesh(clip, folded, satin, 'Pocket clip');

    let lastCut = -1,
      lastLength = NaN;
    // First descend until the splines have cleared the left rim. The button
    // then advances the rotor to the tooth crest. Return spring force carries
    // the lugs down the ramps to the next (short or long) set of stops.
    function motion(phase) {
      const second = phase >= 0.5,
        t = phase - (second ? 0.5 : 0);
      const from = second ? lockedStroke : 0,
        to = second ? 0 : lockedStroke;
      const clear = smooth((t - 0.18) / 0.07);
      const u = (ramp - tooth) * clear + (1 - ramp + tooth) * smooth((t - 0.264) / 0.097);
      let stroke;
      if (t <= 0.25) stroke = mix(from, fullStroke, smooth(t / 0.18));
      else if (t <= 0.264) stroke = mix(fullStroke, 0.439, smooth((t - 0.25) / 0.014));
      else if (t <= 0.361) {
        // The follower has room to rise faster once its leading corner has
        // entered the next slot. This keeps the cap moving out on release.
        const entered = clamp((u + tooth - 1) / tooth);
        stroke = mix(0.439, 0.366, smooth((t - 0.264) / 0.097)) - 0.036 * entered;
      } else stroke = mix(0.33, to, smooth((t - 0.361) / 0.029));
      const contact = (u + tooth) % 1;
      const push = stroke + drive(contact) - drive(tooth);
      return { stroke, push, angle: (u + Number(second)) * pitchAngle };
    }
    function update(state = {}) {
      const cut = clamp(state.cut ?? 0),
        spread = clamp(state.spread ?? 0);
      const { stroke, push, angle } = motion(clamp(state.phase ?? 0));
      if (cut !== lastCut) {
        for (const sweep of sectionUpdates) sweep(cut);
        lastCut = cut;
      }
      const travel = stroke * (1 - spread);
      const released = 0.21 * spread;
      nose.position.set(-3.07 * spread, 0, 0);
      spring.position.set(-1.61 * spread, 0, 0);
      const change = released - travel;
      if (change !== lastLength) {
        compress(springLeft, springRight + change);
        movingEnd.position.x = springRight + change;
        parts[1].anchor.position.x = (springLeft + springRight + change) / 2;
        lastLength = change;
      }
      refill.position.set(1.69 * spread - travel, 0, 0);
      barrel.position.set(-0.31 * spread, 1.53 * spread, 0);
      rotor.position.set(2.02 * spread - travel, 0, 0);
      // Threefold symmetry makes the wrap at 120° exact, even after many cycles.
      rotor.rotation.x = -(angle % (turn / 3));
      // The callout tracks the hub, not an individual lug behind the cut wall.
      const orbit = 0.275,
        theta = 0.23 + rotor.rotation.x;
      parts[4].anchor.position.set(3.16, orbit * Math.sin(theta), orbit * Math.cos(theta));
      guide.position.set(1.61 * spread, -1.43 * spread, 0);
      plunger.position.set(2.94 * spread - push * (1 - spread), 0, 0);
      clip.position.set(3.31 * spread, spread * (0.82 + 0.62 * (1 - spread)), 0);
    }
    update();
    return { root, parts, update };
  }
  if (typeof window !== 'undefined') window.InsidePen = InsidePen;
  if (typeof module !== 'undefined' && module.exports) module.exports = InsidePen;
})();
