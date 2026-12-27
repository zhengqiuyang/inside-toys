/* Inside · Two maintained positions on a single pole, double throw rocker.
 * US 5343007 (spring-loaded plunger) and US 6600122 (pivoted contact)
 * describe related mechanisms. The curved cap, stop angles and contact
 * stack here are illustrative. The model contains no live wiring.
 */
(function () {
  'use strict';
  function InsideRocker(T) {
    const root = new T.Group(),
      parts = [],
      sections = [];
    root.name = 'Inside / rocker';
    const clamp = (t) => Math.max(0, Math.min(1, t));
    const smooth = (x) => {
      const a = clamp(x);
      return a * a * (3 - 2 * a);
    };
    const PI = Math.PI,
      turn = 2 * PI;

    function part(id, x, y, z) {
      const group = new T.Group(),
        anchor = new T.Object3D();
      group.name = id;
      group.userData.partId = id;
      anchor.position.set(x, y, z);
      group.add(anchor);
      root.add(group);
      parts.push({ id, group, anchor });
      return group;
    }
    const rocker = part('rocker', -2.33, 0.76, 1.13);
    const pivot = part('pivot', 0, 0, 1.55);
    const spring = part('spring', 0.27, -1.12, 0.23);
    const plunger = part('plunger', 0, 0, 0.2);
    const bridge = part('bridge', 1.55, 0.01, 0.56);
    const common = part('common', 0, -1.36, 0.41);
    const contacts = part('contacts', -2.45, -1.83, 0.35);
    const housing = part('housing', 3.85, 0.49, 0.15);
    const finish = (color, metalness, roughness) =>
      new T.MeshStandardMaterial({
        color,
        metalness,
        roughness,
      });
    const ivory = finish(0xe4e1d5, 0.08, 0.41),
      lip = finish(0xf1efe6, 0.1, 0.33);
    const inside = finish(0xb5ac99, 0.12, 0.55),
      section = finish(0xd6c9ae, 0.22, 0.54);
    const graphite = finish(0x303436, 0.28, 0.39),
      steel = finish(0x545d67, 0.72, 0.28);
    const satin = finish(0xabb2ba, 0.73, 0.3),
      chrome = finish(0xe4e7e6, 0.8, 0.18);
    const brass = finish(0xd9a04d, 0.6, 0.37),
      copper = finish(0xe58e50, 0.59, 0.31);
    const red = finish(0xef4317, 0.09, 0.29),
      burnt = finish(0xab3112, 0.12, 0.35);
    const marking = finish(0xffead9, 0.03, 0.46);
    function mesh(parent, name, g, material, x = 0, y = 0, z = 0) {
      const o = new T.Mesh(g, material);
      o.name = name;
      o.position.set(x, y, z);
      o.castShadow = o.receiveShadow = true;
      parent.add(o);
      return o;
    }

    // Shapes are in the XY plane. The pivot pins point along Z.
    function plate(shape, depth, b, curveSegments = 10) {
      const g = new T.ExtrudeGeometry(shape, {
        depth: depth - 2 * b,
        curveSegments,
        bevelEnabled: b > 0,
        bevelThickness: b,
        bevelSize: b,
        bevelSegments: 4,
      });
      g.translate(0, 0, b - depth / 2);
      return g;
    }
    function rounded(path, x, y, w, h, r) {
      const a = w / 2,
        b = h / 2;
      path.moveTo(x - a + r, y - b);
      path.lineTo(x + a - r, y - b);
      path.quadraticCurveTo(x + a, y - b, x + a, y - b + r);
      path.lineTo(x + a, y + b - r);
      path.quadraticCurveTo(x + a, y + b, x + a - r, y + b);
      path.lineTo(x - a + r, y + b);
      path.quadraticCurveTo(x - a, y + b, x - a, y + b - r);
      path.lineTo(x - a, y - b + r);
      path.quadraticCurveTo(x - a, y - b, x - a + r, y - b);
      return path;
    }
    function block(parent, name, mat, x, y, z, w, h, d, b = 0.02, r = b) {
      return mesh(
        parent,
        name,
        plate(rounded(new T.Shape(), 0, 0, w - 2 * b, h - 2 * b, r), d, b),
        mat,
        x,
        y,
        z
      );
    }
    function collar(parent, name, mat, x, y, z, r, h, rz = r) {
      return mesh(parent, name, new T.CylinderGeometry(r, rz, h, 48), mat, x, y, z);
    }
    function pin(parent, name, mat, r, depth, z) {
      const g = new T.CylinderGeometry(r, r, depth, 64);
      g.rotateX(PI / 2);
      return mesh(parent, name, g, mat, 0, 0, z);
    }
    function bead(parent, name, mat, r, x, y, z) {
      return mesh(parent, name, new T.SphereGeometry(r, 40, 24), mat, x, y, z);
    }

    const axisY = 1.56,
      bladeY = -0.67,
      throwAngle = 0.245;
    const finger = 0.205,
      surface = 0.18,
      rivet = 0.188,
      offset = 2.56,
      neck = 0.142;
    const padX = offset * Math.cos(throwAngle) - neck * Math.sin(throwAngle);
    const padY = bladeY - offset * Math.sin(throwAngle) - neck * Math.cos(throwAngle) - rivet;

    // Sweep a moulded rim round the corners. A cut shortens both sides of
    // the path and closes the exposed ends with the actual wall profile.
    function frame(name, w, d, r, profile, mat) {
      const path = [],
        u = w / 2 - r,
        v = d / 2 - r;
      function arc(cx, cz, start) {
        for (let i = 0; i <= 14; i++) {
          const a = start + (i * PI) / 28,
            nx = Math.sin(a),
            nz = Math.cos(a);
          path.push([cx + r * nx, cz + r * nz, nx, nz]);
        }
      }
      path.push([0, d / 2, 0, 1]);
      arc(u, v, 0);
      arc(u, -v, PI / 2);
      arc(-u, -v, PI);
      arc(-u, v, (3 * PI) / 2);
      path.push([0, d / 2, 0, 1]);
      const m = profile.length,
        row = m * 2,
        capStart = path.length * row;
      const pos = new T.BufferAttribute(new Float32Array((capStart + 2 * m) * 3), 3);
      const normals = new T.BufferAttribute(new Float32Array(pos.array.length), 3);
      const g = new T.BufferGeometry(),
        ids = [],
        inner = [];
      const slopes = profile.map(([o, y], j) => {
        const [o1, y1] = profile[(j + 1) % m],
          size = Math.hypot(o1 - o, y1 - y);
        return [(y1 - y) / size, (o1 - o) / size];
      });
      for (let i = 0; i + 1 < path.length; i++) {
        for (let j = 0; j < m; j++) {
          const k = i * row + 2 * j,
            target = slopes[j][0] < -0.5 ? inner : ids;
          target.push(k, k + row, k + 1, k + 1, k + row, k + row + 1);
        }
      }
      g.addGroup(0, ids.length, 0);
      g.addGroup(ids.length, inner.length, 1);
      ids.push(...inner);
      const body = ids.length;
      for (const face of T.ShapeUtils.triangulateShape(
        profile.map((p) => new T.Vector2(...p)),
        []
      )) {
        ids.push(...face.map((k) => capStart + m + k), ...face.reverse().map((k) => capStart + k));
      }
      g.addGroup(body, ids.length - body, 2);
      g.setAttribute('position', pos);
      g.setAttribute('normal', normals);
      g.setIndex(ids);
      // Trim the front segment first, then the rounded corners, then the
      // side walls. Coincident rows on the trimmed portion have zero area.
      function sweep(cut) {
        const span = u + (PI * r) / 2 + v,
          dist = cut * span;
        const a = (clamp((dist - u) / ((PI * r) / 2)) * PI) / 2;
        const x0 = Math.min(dist, u) + r * Math.sin(a);
        const z0 = v + r * Math.cos(a) - Math.max(0, dist - u - (PI * r) / 2);
        for (let i = 0; i < path.length; i++) {
          let [x, z, nx, nz] = path[i];
          if (z >= z0 - 1e-12 && Math.abs(x) <= x0 + 1e-12) {
            const s = i < path.length / 2 ? 1 : -1;
            x = s * x0;
            z = z0;
            nx = s * Math.sin(a);
            nz = Math.cos(a);
          }
          for (let j = 0; j < m; j++) {
            const k = i * row + j * 2,
              [o, y] = profile[j],
              [o1, y1] = profile[(j + 1) % m];
            pos.setXYZ(k, x - o * nx, y, z - o * nz);
            pos.setXYZ(k + 1, x - o1 * nx, y1, z - o1 * nz);
            const [normal, up] = slopes[j];
            normals.setXYZ(k, nx * normal, up, nz * normal);
            normals.setXYZ(k + 1, nx * normal, up, nz * normal);
            if (i === 0 || i === path.length - 1) {
              const c = capStart + (i ? m : 0) + j,
                s = i ? 1 : -1;
              pos.setXYZ(c, x - o * nx, y, z - o * nz);
              normals.setXYZ(c, s * nz, 0, -s * nx);
            }
          }
        }
        pos.needsUpdate = normals.needsUpdate = true;
        g.boundingBox = null;
        g.setDrawRange(0, cut ? ids.length : body);
      }
      sweep(0);
      g.computeBoundingSphere();
      sections.push(sweep);
      mesh(housing, name, g, [mat, inside, section]);
    }
    frame(
      'Moulded shell',
      7.94,
      3.69,
      0.57,
      [
        [0.033, -2.2],
        [0, -2.16],
        [0, 1.074],
        [0.032, 1.113],
        [0.342, 1.113],
        [0.342, -2.2],
      ],
      ivory
    );
    frame(
      'Joint',
      7.92,
      3.67,
      0.56,
      [
        [0, 1.113],
        [0, 1.17],
        [0.332, 1.17],
        [0.332, 1.113],
      ],
      graphite
    );
    frame(
      'Flange',
      8.45,
      4.07,
      0.807,
      [
        [0.067, 1.17],
        [0, 1.228],
        [0, 1.534],
        [0.023, 1.61],
        [0.093, 1.665],
        [0.492, 1.665],
        [0.575, 1.592],
        [0.575, 1.17],
      ],
      lip
    );
    frame(
      'Bearing liner',
      7.31,
      2.926,
      0.233,
      [
        [0, 1.222],
        [0, 1.569],
        [0.027, 1.6],
        [0.062, 1.6],
        [0.062, 1.222],
      ],
      graphite
    );
    const slab = rounded(new T.Shape(), 0, 0, 7.784, 3.534, 0.498);
    for (const x of [-padX, 0, padX])
      slab.holes.push(rounded(new T.Path(), x, 0, 0.895, 0.298, 0.062));
    const floor = plate(slab, 0.265, 0.064);
    floor.rotateX(PI / 2);
    mesh(housing, 'Terminal base', floor, ivory, 0, -2.329);
    for (const s of [-1, 1]) {
      block(housing, 'Rear rib', inside, 1.415 * s, -0.86, -1.438, 0.181, 2.67, 0.218, 0.021);
      block(housing, 'Side latch', ivory, 4.004 * s, 0.213, 0, 0.145, 1.17, 1.334, 0.032, 0.04);
      block(housing, 'Latch foot', lip, 4.087 * s, -0.317, 0, 0.207, 0.182, 1.345, 0.033);
    }

    // The shallow concave face is a quadratic arc. Inlay strips follow
    // its local tangent; one ridge identifies I, two identify II.
    const cap = new T.Shape();
    cap.moveTo(-3.229, -0.035);
    cap.quadraticCurveTo(-3.23, -0.168, -3.028, -0.168);
    cap.lineTo(3.028, -0.168);
    cap.quadraticCurveTo(3.23, -0.168, 3.229, -0.035);
    cap.lineTo(3.183, 0.567);
    cap.quadraticCurveTo(3.178, 0.701, 3.04, 0.68);
    cap.quadraticCurveTo(0, 0.078, -3.04, 0.68);
    cap.quadraticCurveTo(-3.178, 0.701, -3.183, 0.567);
    cap.closePath();
    mesh(rocker, 'Thumb face', plate(cap, 2.764, 0.112, 32), red);
    block(rocker, 'Reinforcing skirt', burnt, 0, -0.294, 0, 6.015, 0.19, 2.25, 0.053, 0.044);
    // Thin end aprons keep the cavity covered when either end tips up.
    for (const s of [-1, 1]) {
      const apron = block(
        rocker,
        'End apron',
        red,
        s * 3.197,
        -0.514,
        0,
        0.167,
        0.702,
        2.583,
        0.043,
        0.03
      );
      sections.push((cut) => {
        const trim = 0.5 * smooth((cut - 0.55) / 0.45);
        apron.scale.z = 1 - trim;
        apron.position.z = -1.2915 * trim;
      });
      for (const front of [-1, 1]) {
        const web = new T.Shape();
        web.moveTo(s * 1.09, -0.241);
        web.lineTo(s * 3.167, -0.241);
        web.lineTo(s * 3.167, -0.839);
        web.quadraticCurveTo(s * 2.223, -0.83, s * 1.09, -0.241);
        const panel = mesh(rocker, 'Skirt web', plate(web, 0.116, 0.019), red, 0, 0, front * 1.209);
        if (front > 0)
          sections.push((cut) => {
            panel.visible = cut < 0.56;
          });
      }
    }
    for (const x of [-2.07, 1.923, 2.217]) {
      const y = 0.491 + 0.03248 * x * x,
        angle = Math.atan(0.06496 * x);
      block(rocker, 'Index recess', burnt, x, y, 0, 0.206, 0.034, 0.837, 0.012, 0.008).rotation.z =
        angle;
      block(rocker, 'Inlay', marking, x, y + 0.011, 0, 0.147, 0.032, 0.778, 0.011, 0.007).rotation.z =
        angle;
    }
    pin(rocker, 'Pivot boss', burnt, 0.394, 2.797, 0);
    pin(rocker, 'Pivot bushing', graphite, 0.318, 2.816, 0);
    for (const s of [-1, 1]) {
      const bearing = pin(housing, 'Bearing seat', lip, 0.414, 0.552, s * 1.718);
      bearing.position.y = axisY;
      if (s > 0)
        sections.push((cut) => {
          bearing.visible = cut < 0.074;
        });
    }
    pin(pivot, 'Axle', satin, 0.225, 4.108, 0);
    pin(pivot, 'Rear stop', steel, 0.313, 0.087, -2.077);
    const head = new T.Group();
    head.position.z = 2.073;
    pivot.add(head);
    parts[1].anchor.position.z = head.position.z + 0.04;
    pin(head, 'Locking ring', steel, 0.31, 0.072, 0);
    pin(head, 'Shoulder', chrome, 0.241, 0.036, 0.039);
    pin(head, 'Pin end', satin, 0.205, 0.031, 0.067);
    pin(head, 'Centre punch', steel, 0.056, 0.006, 0.085);
    collar(rocker, 'Spring seat', graphite, 0, -0.454, 0, 0.391, 0.136, 0.371);
    collar(rocker, 'Sleeve rim', satin, 0, -0.54, 0, 0.368, 0.044);
    collar(rocker, 'Guide sleeve', steel, 0, -0.724, 0, 0.19, 0.375);
    collar(rocker, 'Guide sleeve foot', satin, 0, -0.91, 0, 0.186, 0.056);

    // The plunger slides along the cap's local Y axis. Its rounded
    // insulating shoe bears directly on the top surface of the bridge.
    const seat = 0.35;
    bead(plunger, 'Ball-ended shoe', lip, finger, 0, 0, 0);
    collar(plunger, 'Stem', steel, 0, 0.795, 0, 0.126, 1.235);
    collar(plunger, 'Socket', graphite, 0, 0.169, 0, 0.172, 0.108, 0.185);
    collar(plunger, 'Spring cup', brass, 0, 0.258, 0, 0.322, 0.109, 0.19);
    collar(plunger, 'Spring ledge', satin, 0, 0.328, 0, 0.343, 0.044);
    collar(plunger, 'Lower sleeve', steel, 0, 0.458, 0, 0.191, 0.216);

    // Circular wire wound about Y. Each ring uses an orthogonal frame
    // derived from its local helix tangent, including the flat end coils.
    const radius = 0.278,
      wire = 0.039,
      turns = 7,
      detail = 36,
      sides = 10;
    const helix = new T.BufferGeometry();
    const vertices = new T.BufferAttribute(new Float32Array((turns * detail + 1) * sides * 3), 3);
    const normals = new T.BufferAttribute(new Float32Array(vertices.array.length), 3);
    const faces = [];
    for (let i = 0; i < turns * detail; i++)
      for (let j = 0; j < sides; j++) {
        const k = i * sides + j,
          m = i * sides + ((j + 1) % sides);
        faces.push(k, m, k + sides, m, m + sides, k + sides);
      }
    helix.setIndex(faces);
    helix.setAttribute('position', vertices);
    helix.setAttribute('normal', normals);
    helix.boundingSphere = new T.Sphere(new T.Vector3(0, -1.155, 0), 1.12);
    mesh(spring, 'Compression spring', helix, chrome);
    const start = -0.562 - wire;
    bead(spring, 'Upper end', chrome, wire, radius, start, 0);
    const bottom = bead(spring, 'Lower end', chrome, wire, radius, 0, 0);
    let previousLength = 0;
    function wind(length) {
      if (length === previousLength) return;
      previousLength = length;
      const endPitch = 2 * wire + 0.008,
        activePitch = (length - 2 * endPitch) / (turns - 2);
      for (let i = 0; i <= turns * detail; i++) {
        const u = i / detail,
          s = Math.sin(u * turn),
          c = Math.cos(u * turn);
        const pitch = u < 1 || u > turns - 1 ? endPitch : activePitch;
        const y =
          u < 1
            ? start - u * pitch
            : u > turns - 1
              ? start - length + (turns - u) * pitch
              : start - endPitch - (u - 1) * pitch;
        const alpha = Math.atan2(pitch, turn * radius);
        for (let j = 0; j < sides; j++) {
          const a = (j * turn) / sides,
            k = i * sides + j;
          const x = c * Math.cos(a) - s * Math.sin(a) * Math.sin(alpha);
          const z = s * Math.cos(a) + c * Math.sin(a) * Math.sin(alpha);
          const ny = Math.sin(a) * Math.cos(alpha);
          vertices.setXYZ(k, c * radius + wire * x, y + wire * ny, s * radius + wire * z);
          normals.setXYZ(k, x, ny, z);
        }
      }
      bottom.position.y = start - length;
      parts[2].anchor.position.y = start - length / 2;
      vertices.needsUpdate = normals.needsUpdate = true;
      helix.boundingBox = null;
    }

    // The moving rivet is spherical at the tip. Its centre at full
    // tilt determines both the X coordinate and the height of each pad.
    const leaf = new T.Shape();
    leaf.moveTo(-2.842, -0.044);
    leaf.lineTo(-2.842, 0.06);
    leaf.lineTo(-1.37, 0.06);
    leaf.lineTo(-1.05, surface - 0.025);
    leaf.lineTo(1.05, surface - 0.025);
    leaf.lineTo(1.37, 0.06);
    leaf.lineTo(2.842, 0.06);
    leaf.lineTo(2.842, -0.044);
    leaf.lineTo(0.37, -0.044);
    leaf.quadraticCurveTo(0, -0.508, -0.37, -0.044);
    leaf.closePath();
    mesh(bridge, 'Contact bridge', plate(leaf, 1.005, 0.025), copper);
    pin(bridge, 'Bearing eye', brass, 0.158, 1.029, 0);
    for (const s of [-1, 1]) {
      const x = s * offset;
      collar(bridge, 'Pad backing', brass, x, 0.092, 0, 0.234, 0.056);
      collar(bridge, 'Rivet head', satin, x, 0.136, 0, 0.144, 0.033, 0.176);
      collar(bridge, 'Rivet neck', satin, x, -0.102, 0, rivet, 0.084);
      bead(bridge, s === 1 ? 'Right rivet' : 'Left rivet', chrome, rivet, x, -neck, 0);
    }
    function terminal(part, x, top) {
      // Stamped spade with an oblong hole, visible below the housing.
      const shape = new T.Shape();
      shape.moveTo(-0.336, top);
      shape.lineTo(0.336, top);
      shape.lineTo(0.336, -3.313);
      shape.lineTo(0.242, -3.412);
      shape.lineTo(-0.242, -3.412);
      shape.lineTo(-0.336, -3.313);
      shape.closePath();
      shape.holes.push(rounded(new T.Path(), 0, -2.983, 0.25, 0.487, 0.123));
      mesh(part, 'Terminal', plate(shape, 0.136, 0.019), brass, x, 0, 0);
      block(part, 'Insulator', graphite, x, -2.46, 0, 0.958, 0.102, 0.425, 0.024, 0.037);
      block(part, 'Shoulder', brass, x, -2.13, 0, 0.979, 0.161, 0.53, 0.033);
    }
    terminal(common, 0, -1.013);
    block(common, 'Common support', copper, 0, -1.612, 0, 0.682, 1.09, 0.614, 0.042);
    for (const s of [-1, 1]) {
      block(common, 'Bearing fork', brass, 0, -0.976, s * 0.597, 0.579, 1.035, 0.166, 0.023, 0.243);
      block(common, 'Foot', copper, 0, -1.542, s * 0.403, 0.566, 0.288, 0.445, 0.021);
    }
    const journal = new T.Group();
    journal.position.y = bladeY;
    common.add(journal);
    pin(journal, 'Fulcrum', satin, 0.136, 1.425, 0);
    pin(journal, 'Fulcrum washer', steel, 0.185, 0.064, 0.716);
    pin(journal, 'Fulcrum head', chrome, 0.135, 0.049, 0.761);
    pin(journal, 'Centre punch', steel, 0.04, 0.008, 0.789);
    for (const s of [-1, 1]) {
      const x = s * padX;
      terminal(contacts, x, padY - 0.075);
      block(contacts, 'Fixed contact support', copper, x, padY - 0.302, 0, 0.636, 0.38, 0.628, 0.033);
      collar(contacts, 'Pad seat', brass, x, padY - 0.128, 0, 0.287, 0.081, 0.334);
      collar(
        contacts,
        s === 1 ? 'Right pad' : 'Left pad',
        satin,
        x,
        padY - 0.045,
        0,
        0.26,
        0.09,
        0.276
      );
    }

    // At each half-cycle the upper rocker turns gradually. Once the shoe
    // crosses the fulcrum the lower bridge flips over much more quickly.
    // On release the cap comes back a little against the loaded spring.
    const held = 0.253,
      latched = 0.229;
    function motion(phase) {
      const sign = phase >= 0.5 ? -1 : 1,
        t = phase >= 0.5 ? phase - 0.5 : phase;
      const tilt =
        latched - (latched + held) * smooth(t / 0.25) + (held - latched) * smooth((t - 0.25) / 0.074);
      const blade = throwAngle * (2 * smooth((t - 0.128) / 0.033) - 1);
      // Intersect the sliding shoe's axis with the plane one shoe radius
      // above the moving face. This prevents gaps and interpenetration.
      const height = axisY - bladeY;
      const distance = (height * Math.cos(blade) - surface - finger) / Math.cos(tilt - blade);
      return { tilt: sign * tilt, blade: sign * blade, distance };
    }
    let previousCut = -1;
    function update(state = {}) {
      const cut = clamp(state.cut ?? 0),
        spread = clamp(state.spread ?? 0);
      const { tilt, blade, distance } = motion(clamp(state.phase ?? 0));
      if (cut !== previousCut) {
        for (const sweep of sections) sweep(cut);
        previousCut = cut;
      }
      const x = 4.13 * spread;
      housing.position.set(-4.595 * spread, -0.21 * spread, -0.67 * spread);
      rocker.position.set(x, axisY + 1.51 * spread, 0);
      rocker.rotation.z = tilt;
      pivot.position.set(1.38 * spread, axisY - 0.911 * spread, 0);
      pivot.rotation.y = 0.678 * spread;
      spring.position.set(3.569 * spread, axisY + 0.632 * spread, 0);
      spring.rotation.z = tilt;
      wind(start + distance - seat - wire + 0.258 * spread);
      plunger.position.set(
        distance * Math.sin(tilt) + 5.77 * spread,
        axisY - distance * Math.cos(tilt) + 0.745 * spread,
        0
      );
      plunger.rotation.z = tilt;
      bridge.position.set(x, bladeY - 0.407 * spread, 0);
      bridge.rotation.z = blade;
      common.position.set(x, -1.124 * spread, 0);
      contacts.position.set(x, -1.124 * spread, 0);
    }
    update();
    return { root, parts, update };
  }
  if (typeof window !== 'undefined') window.InsideRocker = InsideRocker;
  if (typeof module !== 'undefined' && module.exports) module.exports = InsideRocker;
})();
