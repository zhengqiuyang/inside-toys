/* An orthographic, on-demand product viewer. Angles are in radians. */
(function (scope) {
  'use strict';
  const T = scope.THREE;
  const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
  function dispose(root) {
    const resources = new Set();
    root.traverse((o) => {
      if (o.geometry) resources.add(o.geometry);
      if (o.material)
        for (const m of [o.material].flat()) {
          resources.add(m);
          for (const tex of Object.values(m)) if (tex?.isTexture) resources.add(tex);
        }
      if (o.isInstancedMesh) resources.add(o);
    });
    resources.forEach((item) => item.dispose());
  }
  // A soft box, an overhead diffuser, black flags and a narrow edge strip.
  function studio(renderer) {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const c = canvas.getContext('2d'),
      g = c.createLinearGradient(0, 0, 0, 512);
    for (const [stop, col] of [
      [0, '#e4e6ec'],
      [0.18, '#f8f8f8'],
      [0.36, '#b5b8bf'],
      [0.5, '#50565e'],
      [0.6, '#8a8d91'],
      [0.83, '#e7e1d9'],
      [1, '#9ea2ad'],
    ])
      g.addColorStop(stop, col);
    c.fillStyle = g;
    c.fillRect(0, 0, 1024, 512);
    c.fillStyle = '#161a20';
    c.fillRect(145, 204, 54, 132);
    c.fillRect(410, 152, 163, 121);
    c.fillRect(724, 189, 102, 155);
    c.fillStyle = '#ffffff';
    c.fillRect(65, 109, 87, 169);
    c.fillRect(225, 80, 389, 86);
    c.fillRect(854, 110, 44, 230);
    c.fillRect(280, 232, 218, 14);
    c.fillRect(658, 156, 152, 23);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    const pmrem = new T.PMREMGenerator(renderer),
      target = pmrem.fromEquirectangular(tex);
    tex.dispose();
    pmrem.dispose();
    return target;
  }
  function create(canvas, signal) {
    const r = new T.WebGLRenderer({
      canvas,
      alpha: true,
      antialias: true,
      powerPreference: 'low-power',
    });
    const scene = new T.Scene(),
      cam = new T.OrthographicCamera(-1, 1, 1, -1, 0.05, 500);
    const ray = new T.Raycaster(),
      pointer = new T.Vector2(),
      tmp = new T.Vector3();
    let env = studio(r);
    scene.environment = env.texture;
    scene.add(new T.HemisphereLight(0xf6f9ff, 0xfff1da, 0.92));
    function light(hex, power, x, y, z) {
      const l = new T.DirectionalLight(hex, power);
      l.position.set(x, y, z);
      scene.add(l);
      return l;
    }
    const key = light(0xfff9f1, 1.88, -12, 21, 12);
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    key.castShadow = true;
    const n = matchMedia('(pointer:coarse)').matches ? 768 : 1536;
    key.shadow.mapSize.set(n, n);
    key.shadow.bias = -0.00013;
    key.shadow.normalBias = 0.009;
    Object.assign(key.shadow.camera, { near: 1, far: 53 });
    key.shadow.camera.updateProjectionMatrix();
    light(0xdce9ff, 0.88, 5, 1, 4);
    light(0xffffff, 2.2, 0.8, 3, -6);
    let item,
      model,
      w = 1,
      h = 1,
      visible = new Map(),
      zoom = 1,
      yaw = 0,
      pitch = 0,
      focus = null;
    const eye = new T.Vector3(),
      target = new T.Vector3(),
      axis = new T.Vector3(),
      added = new T.Vector3();
    let lifted = null,
      transition = null;
    const home = new T.Vector3(),
      offset = new T.Vector3();
    function restorePart() {
      if (lifted) lifted.position.copy(home);
      lifted = null;
    }
    function reset() {
      if (focus || yaw || pitch || zoom !== 1) animateView();
      restorePart();
      yaw = 0;
      pitch = 0;
      zoom = 1;
      focus = null;
    }
    function animateView() {
      transition = {
        time: 0,
        point: target.clone(),
        rotation: cam.quaternion.clone(),
        size: cam.top,
      };
    }
    function mount(entry) {
      const next = entry.build(T);
      if (model) {
        restorePart();
        scene.remove(model.root);
        dispose(model.root);
      }
      reset();
      transition = null;
      model = next;
      item = entry;
      scene.add(model.root);
      visible.clear();
      const bound = Math.max(4, item.expandedSpan * 0.49);
      key.shadow.camera.left = key.shadow.camera.bottom = -bound;
      key.shadow.camera.right = key.shadow.camera.top = bound;
      key.shadow.camera.updateProjectionMatrix();
      for (const part of model.parts)
        part.group.traverse((o) => {
          if (o.isMesh) {
            visible.set(o, part.id);
            o.castShadow = o.receiveShadow = true;
          }
        });
    }
    function resize() {
      const ww = Math.max(1, canvas.clientWidth),
        hh = Math.max(1, canvas.clientHeight);
      if (ww === w && hh === h) return;
      w = ww;
      h = hh;
      r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3300000 / (w * h))));
      r.setSize(w, h, false);
    }
    function anchor(id) {
      const part = model.parts.find((p) => p.id === id);
      if (!part || !part.group.visible) return null;
      part.anchor.getWorldPosition(tmp).project(cam);
      return [((tmp.x + 1) * w) / 2, ((1 - tmp.y) * h) / 2];
    }
    function draw(state) {
      if (!model || r.getContext().isContextLost()) return;
      resize();
      restorePart();
      if (state.bench) state.bench.pose(model, state);
      else model.update(state);
      model.root.updateMatrixWorld(true);
      const s = state.spread,
        a = w / h;
      // Span is the diameter of the object with a margin. The pen uses a long frame.
      let diameter = item.span + (item.expandedSpan - item.span) * s;
      const pen = item.id === 'pen' && item.builtin;
      const roll = pen ? clamp(Math.atan2(h * 0.64, w * 0.85), 0.19, 0.87) - s * 0.06 : 0;
      const spanX = pen ? diameter * Math.cos(roll) + (1 + s * 2) * Math.sin(roll) : diameter;
      const spanY = pen ? diameter * Math.sin(roll) + (1 + s * 2) * Math.cos(roll) : diameter;
      let half = (Math.max(spanX / a, spanY) * 0.5) / zoom;
      if (!pen && !state.playing && h < 510) half *= 1 + clamp((510 - h) / 590, 0, 0.28);
      target.set(0, 0, 0);
      if (item.target) target.fromArray(item.target);
      const close = model.parts.find((p) => p.id === focus);
      if (close?.group.visible) {
        close.anchor.getWorldPosition(target);
        const min = pen ? item.detail?.[focus] || 5.4 : item.span * 0.53;
        half = (Math.max(min / a, min * 0.77) * 0.5) / zoom;
      }
      axis.fromArray(item.view).normalize();
      if (item.side) axis.lerp(added.fromArray(item.side).normalize(), s).normalize();
      const theta = Math.atan2(axis.x, axis.z) + yaw,
        phi = clamp(Math.asin(axis.y) + pitch, -1.55, 1.55);
      eye.setFromSphericalCoords(Math.max(80, diameter * 2), Math.PI / 2 - phi, theta);
      cam.position.copy(eye).add(target);
      cam.lookAt(target);
      cam.rotateZ(-roll);
      if (state.reduced) transition = null;
      if (transition) {
        transition.time += state.dt || 0.016;
        const u = Math.min(1, transition.time / 0.34),
          f = u * u * (3 - 2 * u);
        half = transition.size + (half - transition.size) * f;
        target.lerp(transition.point, 1 - f);
        cam.quaternion.slerp(transition.rotation, 1 - f);
        cam.position.set(0, 0, eye.length()).applyQuaternion(cam.quaternion).add(target);
        if (u === 1) transition = null;
      }
      cam.far = Math.max(500, diameter * 4);
      cam.left = -half * a;
      cam.right = half * a;
      cam.top = half;
      cam.bottom = -half;
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld();
      // Recalculate the displacement from the current pose each frame. Pulling a
      // moving part must never change its hinge, rest position or next pose.
      if (state.pull) {
        const { id, x, y } = state.pull;
        const hit = model.parts.find((p) => p.id === id);
        if (hit) {
          lifted = hit.group;
          home.copy(lifted.position);
          offset.set((x * 2 * half) / h, (-y * 2 * half) / h, 0).applyQuaternion(cam.quaternion);
          lifted.position.add(offset);
        }
      }
      state.bench?.guide(anchor, cam, w, h);
      r.render(scene, cam);
    }
    function pick(x, y) {
      if (!model) return null;
      pointer.set((x / w) * 2 - 1, 1 - (y / h) * 2);
      ray.setFromCamera(pointer, cam);
      const hits = ray.intersectObject(model.root, true);
      for (const { object: o } of hits) {
        if (!visible.has(o) || o.material?.opacity < 0.12) continue;
        let p = o;
        while (p?.visible) p = p.parent;
        if (!p) return visible.get(o);
      }
      return null;
    }
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      signal(false);
    });
    canvas.addEventListener('webglcontextrestored', () => {
      env.dispose();
      env = studio(r);
      scene.environment = env.texture;
      signal(true);
    });
    // The booklet uses its own temporary stage. Frame the actual visible meshes in
    // camera space, including instanced parts and exploded offsets.
    function plate({
      phase = 0,
      spread = 0,
      cut = 0,
      view = item.view,
      roll = 0,
      only = null,
      margin = 1.09,
    }) {
      resize();
      model.update({ phase, spread, cut });
      const before = model.parts.map((p) => p.group.visible);
      if (only) for (const p of model.parts) p.group.visible = p.id === only;
      const size = item.builtin ? 100 : 24000;
      const printCam = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 2 * size);
      printCam.position.fromArray(view).normalize().multiplyScalar(size);
      printCam.lookAt(0, 0, 0);
      printCam.rotateZ(-roll);
      printCam.updateMatrixWorld(true);
      const total = new T.Box3(),
        box = new T.Box3(),
        matrix = new T.Matrix4();
      model.root.updateMatrixWorld(true);
      model.root.traverseVisible((mesh) => {
        if (!mesh.isMesh) return;
        const source = mesh.isInstancedMesh ? mesh : mesh.geometry;
        if (!source.boundingBox) source.computeBoundingBox();
        matrix.multiplyMatrices(printCam.matrixWorldInverse, mesh.matrixWorld);
        total.union(box.copy(source.boundingBox).applyMatrix4(matrix));
      });
      if (total.isEmpty()) throw Error('Empty illustration');
      const center = total.getCenter(new T.Vector3()),
        d = total.getSize(new T.Vector3());
      printCam.near = Math.max(0.05, -total.max.z - 1);
      printCam.far = -total.min.z + 1;
      printCam.translateX(center.x);
      printCam.translateY(center.y);
      const half = margin * Math.max(d.y, (d.x * h) / w) * 0.5;
      printCam.left = (-half * w) / h;
      printCam.right = -printCam.left;
      printCam.top = half;
      printCam.bottom = -half;
      printCam.updateProjectionMatrix();
      r.render(scene, printCam);
      model.parts.forEach((p, i) => (p.group.visible = before[i]));
      return canvas;
    }
    function destroy() {
      if (model) dispose(model.root);
      env.dispose();
      key.shadow.dispose();
      r.dispose();
      r.forceContextLoss();
    }
    function photograph() {
      if (!model || r.getContext().isContextLost()) return null;
      const ratio = r.getPixelRatio();
      try {
        const scale = Math.max(ratio, Math.min(2560 / Math.max(w, h), 4));
        r.setPixelRatio(scale);
        r.render(scene, cam);
        return canvas.toDataURL('image/png');
      } finally {
        r.setPixelRatio(ratio);
        r.render(scene, cam);
      }
    }
    return {
      mount,
      draw,
      anchor,
      pick,
      reset,
      photograph,
      plate,
      destroy,
      zoomBy(scale) {
        transition = null;
        zoom = clamp(zoom * scale, 0.58, 4.5);
      },
      orbit(dx, dy) {
        transition = null;
        yaw -= dx * 0.009;
        pitch = clamp(pitch + dy * 0.009, -1.71, 1.36);
      },
      lookAt(id) {
        reset();
        animateView();
        focus = id;
      },
      tint(index, hex) {
        model?.tint?.(index, hex);
      },
      get transitioning() {
        return !!transition;
      },
      get detail() {
        return focus;
      },
      // Intersect the pointer ray with the XY plane of a rotating part.
      // This also reverses the direction naturally when viewed from behind.
      onDisc(x, y, centerY = 0, planeZ = 0) {
        pointer.set((x / w) * 2 - 1, 1 - (y / h) * 2);
        ray.setFromCamera(pointer, cam);
        const { origin, direction } = ray.ray;
        if (Math.abs(direction.z) < 0.12) return null;
        ray.ray.at((planeZ - origin.z) / direction.z, tmp);
        tmp.y -= centerY;
        return { angle: Math.atan2(-tmp.y, tmp.x), radius: Math.hypot(tmp.x, tmp.y) };
      },
      get width() {
        return w;
      },
      get height() {
        return h;
      },
    };
  }
  scope.InsideStage = create;
})(globalThis);
