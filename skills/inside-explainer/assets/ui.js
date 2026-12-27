(function (scope) {
  'use strict';
  const $ = (sel) => document.querySelector(sel),
    all = (sel) => [...document.querySelectorAll(sel)];
  const { icon, shell } = scope.InsideShell;
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
  const pad = (n) => String(n).padStart(2, '0');
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = matchMedia('(max-width: 760px)');
  const app = $('#app');
  const getPref = (key) => {
    try {
      return localStorage.getItem('inside.' + key);
    } catch {
      return null;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem('inside.' + key, value);
    } catch {}
  };
  const single = !!scope.InsideData;
  const resource = (path) => (scope.InsideAsset ? scope.InsideAsset(path) : path);
  let normalHint = '';
  const linkLang = new URLSearchParams(location.search).get('lang');
  const linked = linkLang === 'en' || linkLang === 'zh';
  let en = (linked ? linkLang : getPref('lang')) === 'en',
    item,
    tactile = null,
    previewMotion = false,
    items = [],
    custom = null,
    viewer = null;
  const t = (cn, eng) => (en ? eng : cn);
  let soundChoice,
    hits = 0,
    tone = 0;
  const wantsSound = () => soundChoice ?? (!browsing && !!item?.mallet);
  const clicks = scope.InsideClick(),
    motion = scope.InsideMotion((kind) => {
      if (kind === 'strike') {
        if (!motion.playing) hits++;
        clicks.play(kind, item.originalId || item.id, tone);
      } else if (!tactile?.levels) clicks.play(kind, item.originalId || item.id);
    });
  let mode = 'outer',
    labels = getPref('labels') !== 'off',
    focus = false,
    selected,
    spread = 0,
    cut = 0,
    goalGap = 0,
    goalCut = 0,
    speed = 1,
    frame = 0,
    clock = 0,
    offline = false,
    lastStop = -1,
    toastTimer;
  let playing = false,
    browsing = false,
    mounted = false;
  let pointers = new Map(),
    drag = null,
    space = false,
    pull = null;
  const make = (tag, txt, cls = '') => {
    const node = document.createElement(tag);
    node.textContent = txt;
    if (cls) node.className = cls;
    return node;
  };
  const desk =
    !single &&
    scope.InsideDesk?.({
      $,
      t,
      icon,
      make,
      resource,
      app,
      reset,
      savePicture,
      toast,
      dialog,
      paper,
      schedule,
      catalogue: () => items,
      changePlayer() {
        hits = 0;
        schedule();
      },
      openToy(raw) {
        scope.InsideSpec.validate(raw);
        custom = raw;
        library();
        select('play-local');
        location.hash = 'play-local';
        $('#model').focus({ preventScroll: true });
      },
      paint(index, hex) {
        viewer?.tint(index, hex);
        schedule();
      },
    });
  const rounds = desk
    ? scope.InsideRounds?.({
        $,
        t,
        icon,
        stopLoop() {
          motion.play(false);
          updateAuto();
          schedule();
        },
      })
    : null;
  const bench = desk
    ? scope.InsideBench?.({
        $,
        app,
        t,
        icon,
        schedule,
        reduced: () => pref.matches,
        enter() {
          cancelInput();
          scrub(0);
          if (focus) toggleFocus();
          viewer.reset();
          mode = 'split';
          spread = goalGap = 1;
          cut = goalCut = 0;
          pull = null;
          syncMode();
        },
        leave() {
          cancelInput();
          spread = +$('#distance').value / 100;
          modeChange('split');
        },
        sound(done) {
          enableStrike();
          clicks.play(done ? 'up' : 'turn', item.id);
        },
      })
    : null;
  function setButton(btn, enabled) {
    btn.setAttribute('aria-pressed', String(enabled));
  }
  function toast(text) {
    const out = $('#toast');
    out.textContent = text;
    out.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (out.hidden = true), 3600);
  }
  function library() {
    items = single ? [] : scope.InsideLibrary(en);
    if (scope.InsideExample && !single) items.push({ ...scope.InsideExample(en), builtin: true });
    if (scope.InsideRockerData && !single) items.push(scope.InsideRockerData(en));
    if (desk) {
      items.push(...desk.toys(fromData));
      items.sort(desk.picker.compare);
    }
    const data = custom || scope.InsideData;
    if (data) items.push({ ...fromData(data), id: 'local', originalId: data.id });
  }
  function fromData(raw) {
    const d = scope.InsideSpec.validate(raw);
    return {
      ...d,
      raw,
      // These profiles travel with the v1 examples in single-file exports too.
      mallet: ['mokugyo', 'smash', 'drum'].includes(d.id) && d.motion === 'press',
      flywheel: ['spinner', 'pinwheel'].includes(d.id) && d.motion === 'turn',
      rotary:
        d.id === 'dial' &&
        d.motion === 'press' &&
        ['finger', 'digits', 'stop'].every((key) => d.parts.some((p) => p.id === key)),
      hubY: d.id === 'pinwheel' ? 0.95 : 0,
      grip: ['binder', 'pop', 'counter', 'switches'].includes(d.id) && d.motion === 'press',
      start: d.id === 'fan' && d.motion === 'slide' ? 0.75 : 0,
      short: d.name,
      latin: t('本地模型', 'Local file'),
      first: d.parts[0].id,
      build: (T) => scope.InsideSpec.create(T, raw),
    };
  }
  let navItems;
  function renderNav() {
    const nav = $('nav'),
      wasFocused = nav.contains(document.activeElement);
    if (navItems !== items) {
      navItems = items;
      nav.replaceChildren();
      for (const o of items) {
        const a = document.createElement('a');
        a.href = o.id === 'local' ? '#local' : '#inspect-' + o.id;
        if (desk && o.id !== 'local') {
          const thumb = new Image();
          thumb.alt = '';
          thumb.loading = 'lazy';
          thumb.src = resource(
            (scope.InsideAsset ? 'images/' : 'images/thumb/') +
              (o.toy ? 'play-' : '') +
              o.id +
              '.webp'
          );
          a.append(thumb);
        } else a.innerHTML = icon(o.id, 18);
        a.append(make('span', o.short));
        a.title = o.name;
        nav.append(a);
      }
    }
    if (single) nav.hidden = true;
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    const active = nav.children[items.indexOf(item)];
    active?.setAttribute('aria-current', 'page');
    if (active && wasFocused) active.focus({ preventScroll: true });
    if (active)
      nav.scrollLeft = Math.max(0, active.offsetLeft + active.offsetWidth / 2 - nav.clientWidth / 2);
  }
  let braking = false;
  function labelAction() {
    const step = pref.matches && item.motion === 'turn' && (item.turns || 1) === 1;
    braking = item.flywheel && (motion.velocity !== 0 || motion.playing);
    const label = braking ? t('停住', 'Stop') : step ? t('转 ¼ 圈', '¼ turn') : item.action;
    const act = $('#act');
    $('#verb').textContent = label;
    $('#verb').title = label;
    act.setAttribute('aria-label', label);
    if (item.flywheel && !step) {
      act.title = t('顺着边缘拨动，按住停转', 'Flick the rim. Touch to stop.');
    } else if (item.motion === 'turn') {
      const hint = step ? 'Click for a quarter turn.' : 'Click to turn once.';
      act.title = t('拖动微调，点一下' + label, 'Drag to adjust. ' + hint);
    } else if (item.motion === 'slide') {
      act.title = t('拖动微调，点一下' + label, 'Drag to adjust. Click to move one step.');
    } else act.title = label;
  }
  let request = 0;
  async function select(id, keep = false) {
    const token = ++request;
    rounds?.cancel();
    if (!keep && bench?.active()) bench.stop(true);
    app.removeAttribute('aria-busy');
    $('#toast').hidden = true;
    if (desk && (!id || id === 'all')) {
      if (focus) toggleFocus();
      if (mounted) {
        cancelInput();
        motion.play(false);
        updateAuto();
      }
      browsing = true;
      if (!item) item = items.find((o) => o.id === 'pen') || items[0];
      syncSound();
      desk.browse(items);
      return;
    }
    const key = desk ? id.replace(/^(?:play|inspect)-/, '') : id;
    if (desk && !scope.InsideLoader.ready(key, en)) {
      if (!item) item = items.find((o) => o.id === 'pen') || items[0];
      app.setAttribute('aria-busy', 'true');
      const delay = setTimeout(() => {
        if (token === request) toast(t('正在打开…', 'Opening…'));
      }, 220);
      try {
        await scope.InsideLoader.prepare(key, en);
      } catch {
        if (token === request) {
          select('all');
          if (location.hash !== '#all') history.replaceState(history.state, '', '#all');
          toast(t('这件没能打开，请再试一次。', 'Could not open this toy. Please try again.'));
        }
        return;
      } finally {
        clearTimeout(delay);
      }
      if (token !== request) return;
      app.removeAttribute('aria-busy');
      $('#toast').hidden = true;
    }
    const fromPicker = browsing;
    if (fromPicker) {
      browsing = false;
      desk.picker.leave();
    }
    if (!mounted) {
      try {
        viewer = scope.InsideStage($('#model'), onContext);
      } catch (e) {
        offline = true;
        console.warn('3D viewer:', e.message);
      }
    }
    const next = items.find((o) => o.id === key) || items.find((o) => o.id === 'pen') || items[0];
    if (next.hydrate && !next.raw) Object.assign(next, next.hydrate());
    const play = !!(
      desk &&
      next.id === key &&
      (id.startsWith('play-') || (key !== 'local' && id === key))
    );
    if (!keep) desk?.picker?.remember(next);
    if (mounted && item === next && playing === play) {
      if (fromPicker) {
        document.title = item.name + ' · ' + t('拆开看', 'Inside');
        app.classList.toggle('playing', playing);
        setupFallback();
        schedule();
      }
      return;
    }
    mounted = true;
    const inspect = !fromPicker && playing && item?.id === next.id && !play;
    if (focus && play) toggleFocus();
    playing = play;
    app.classList.toggle('playing', playing);
    if (!keep) {
      pointers.clear();
      drag = null;
      space = false;
      pull = null;
      app.classList.remove('dragging');
      if (item?.id !== next.id || item?.raw !== next.raw)
        tactile = scope.InsideTactile(next, clicks.play);
      previewMotion = false;
      motion.load(next);
      viewer?.mount(next);
      selected = next.first;
      mode = next.cut ? 'section' : 'outer';
      goalCut = cut = next.cut || 0;
      goalGap = spread = 0;
      $('#distance').value = '100';
    }
    if (!next.mallet || item?.id !== next.id || item?.raw?.id !== next.raw?.id) hits = 0;
    item = next;
    syncSound();
    $('#toyClear').hidden = !tactile && !item.rotary && !item.mallet;
    $('#toyClear span').textContent = item.rotary
      ? t('复位', 'Reset')
      : tactile?.levels
        ? t('复位', 'Reset')
        : t('归零', 'Clear');
    document.title = item.name + ' · ' + t('拆开看', 'Inside');
    renderNav();
    $('#model').setAttribute(
      'aria-label',
      item.name +
        t('。方向键旋转，空格操作，R 复位。', '. Arrows rotate, Space operates, R resets view.')
    );
    $('#number').textContent = single ? 'INSIDE' : 'Nº ' + pad(items.indexOf(item) + 1);
    $('#objectType').textContent = en && item.builtin ? t('', 'Mechanisms') : item.latin;
    $('h1').textContent = item.name;
    $('h1').classList.toggle('long', item.name.length > (en ? 15 : 7));
    $('#intro').textContent = item.intro;
    labelAction();
    $('h1').title = item.name;
    $('#paper').hidden = offline && item.id !== 'pen';
    normalHint = item.flywheel
      ? t('沿外圈拨动 · 按住停转', 'Flick the rim · Touch to stop')
      : item.motion === 'turn'
        ? t('拖动轴心转动 · 拖空白处换角度', 'Drag the hub to spin · Drag outside to orbit')
        : item.motion === 'slide'
          ? t('左右拖动 · 拖空白处换角度', 'Slide across · Drag outside to orbit')
          : t('拖动旋转 · 点按操作', 'Drag to rotate · Tap to press');
    const act = $('#act');
    act.className = item.rotary ? 'turn' : item.motion;
    act.dataset.model = item.id;
    $('.cap').innerHTML =
      item.mallet && (item.originalId || item.id) !== 'smash'
        ? '<svg width="36" height="36" viewBox="0 0 36 36" fill="none" aria-hidden="true"><circle cx="13" cy="12" r="7" fill="currentColor"/><path d="M17 16l13 13M5 21l-3 3m8 0-1 4m-7-12 3-1" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>'
        : item.id === 'rocker'
          ? '<i>Ⅰ</i><i>Ⅱ</i>'
          : item.rotary || item.motion === 'slide' || item.motion === 'turn'
            ? '<i class="index"></i><i class="spindle"></i>'
            : icon(item.motion === 'toggle' ? 'press' : item.motion, 30);
    const stops = $('#stops');
    stops.replaceChildren();
    lastStop = -1;
    item.stages.forEach((s, i) => {
      const b = make('button', s);
      b.title = s;
      b.style.left = (i * 100) / (item.stages.length - 1) + '%';
      b.onclick = () => scrub(i / (item.stages.length - 1));
      stops.append(b);
    });
    stops.classList.toggle('dense', item.stages.length > 5);
    stops.style.setProperty('--step-size', (100 / (item.stages.length - 1)).toFixed(2) + '%');
    $('[data-mode="section"]').hidden = !item.builtin && !item.parts.some((p) => p.shell);
    syncMode();
    renderPart();
    updateAuto();
    setupFallback();
    if (inspect && !offline) modeChange('split');
    schedule();
  }
  function modeChange(next, reset = true) {
    if (next === 'section' && $('[data-mode="section"]').hidden) return;
    mode = next;
    pull = null;
    if (reset) viewer?.reset();
    goalCut = mode === 'section' ? 1 : 0;
    goalGap = mode === 'split' ? +$('#distance').value / 100 : 0;
    if (pref.matches) {
      spread = goalGap;
      cut = goalCut;
    }
    syncMode();
    schedule();
  }
  function syncMode() {
    $('.hint span').textContent =
      mode === 'split' ? t('拖出零件，松手归位', 'Pull a part · Release to return') : normalHint;
    for (const btn of all('[data-mode]')) setButton(btn, btn.dataset.mode === mode);
    $('#gap').hidden = mode !== 'split' || offline;
    $('#far').hidden = offline || !viewer?.detail;
    setButton($('#closer'), !!viewer?.detail);
    setButton($('#labels'), labels);
    setupLabels();
  }
  function setupLabels() {
    const layer = $('#callouts'),
      wasFocused = layer.contains(document.activeElement);
    layer.replaceChildren();
    if (!labels || focus || offline || playing) return;
    let entries = mode === 'outer' ? item.outside : mode === 'section' ? item.inside : null;
    entries =
      entries ||
      item.labels ||
      item.parts
        .filter((p) => mode !== 'section' || !p.shell)
        .slice(0, 3)
        .map((p, i) => [p.id, i % 2 ? 1 : -1]);
    if (viewer?.detail) entries = [[selected, -1]];
    else if (!entries.some(([id]) => id === selected) && selected !== item.first)
      entries = [[selected, -1], ...entries.slice(0, 2)];
    for (const [id, sign] of entries) {
      const p = item.parts.find((q) => q.id === id);
      if (!p) continue;
      const letters = Array.from(p.name);
      const limit = /[\u3400-\u9fff]/.test(p.name) ? 8 : 20;
      const b = make(
        'button',
        letters.length > limit ? letters.slice(0, limit - 1).join('') + '…' : p.name,
        'callout'
      );
      b.setAttribute('aria-label', p.name);
      b.dataset.part = id;
      b.dataset.sign = sign;
      b.title = p.name;
      b.onclick = () => choose(id);
      b.append(make('i', ''), make('b', ''));
      setButton(b, selected === id);
      layer.append(b);
      if (wasFocused && selected === id) b.focus({ preventScroll: true });
    }
  }
  function placeLabels() {
    const w = viewer.width,
      h = viewer.height,
      small = w < 600;
    const boxes = [];
    for (const b of all('.callout').sort(
      (a, b) => Number(b.dataset.part === selected) - Number(a.dataset.part === selected)
    )) {
      const covered =
        (item.originalId || item.id) === 'fan' &&
        b.dataset.part === 'leaf-12' &&
        mode !== 'split' &&
        !viewer.detail &&
        motion.phase < 0.14;
      const pt = covered ? null : viewer.anchor(b.dataset.part);
      if (!pt || pt[0] < 8 || pt[0] > w - 8 || pt[1] < 30 || pt[1] > h - 36) {
        b.hidden = true;
        continue;
      }
      const [x, y] = pt;
      b.hidden = false;
      const bw = b.offsetWidth,
        bh = b.offsetHeight,
        sign = +b.dataset.sign;
      const pen = item.id === 'pen';
      let ok = false;
      for (const side of [sign, -sign]) {
        const dx = pen
          ? small
            ? -8
            : mode === 'split'
              ? side * 76
              : side * 36
          : (x < w / 2 ? -1 : 1) * w * (small ? 0.29 : 0.295);
        const dy =
          side *
          (pen ? clamp(h * (mode === 'split' ? 0.177 : 0.144), 47, 152) : clamp(h * 0.115, 30, 135));
        const cx = clamp(x + dx, 13 + bw / 2, w - 13 - bw / 2),
          cy = clamp(
            y + dy,
            mode === 'split' ? (small ? 115 : 141) : small ? 77 : 102,
            h - (small ? 77 : 102)
          );
        const lx = cx - bw / 2,
          ly = cy - bh / 2;
        if (
          Math.hypot(cx - x, cy - y) < 32 ||
          boxes.some((q) => Math.abs(q.x - cx) < (q.w + bw) / 2 + 12 && Math.abs(q.y - cy) < bh + 12)
        )
          continue;
        const ex = clamp(x, lx + 3, lx + bw - 3),
          ey = clamp(y, ly + 3, ly + bh - 3);
        b.style.left = lx + 'px';
        b.style.top = ly + 'px';
        const line = b.firstElementChild,
          point = b.lastElementChild;
        line.style.left = point.style.left = x - lx + 'px';
        line.style.top = point.style.top = y - ly + 'px';
        line.style.width = Math.hypot(ex - x, ey - y) + 'px';
        line.style.transform = 'rotate(' + Math.atan2(ey - y, ex - x) + 'rad)';
        boxes.push({ x: cx, y: cy, w: bw });
        ok = true;
        break;
      }
      b.hidden = !ok;
    }
  }
  function choose(id) {
    selected = id;
    if (viewer?.detail) detail();
    renderPart();
    syncMode();
    schedule();
  }
  function renderPart() {
    const i = item.parts.findIndex((p) => p.id === selected),
      p = item.parts[i];
    $('#parts small').textContent = pad(i + 1) + ' / ' + pad(item.parts.length);
    $('#partName').textContent = p.name;
    $('#partText').textContent = p.note;
    $('.arrows').hidden = item.parts.length < 2;
  }
  function updateAuto() {
    const auto = $('#auto'),
      on = motion.playing;
    setButton(auto, on);
    auto.innerHTML = icon(on ? 'pause' : 'loop', 18);
    const label = on ? t('暂停', 'Pause') : t('循环', 'Loop');
    auto.append(make('span', label));
    auto.setAttribute('aria-label', label);
    auto.title = label;
    const s = $('#speed');
    s.textContent = speed + '×';
    s.setAttribute('aria-label', t('切换速度，当前 ', 'Change speed, currently ') + speed + '×');
  }
  function clearToy() {
    hits = 0;
    if (item.mallet) $('#model').focus({ preventScroll: true });
    tactile?.reset();
    scrub(0);
    previewMotion = false;
    clicks.play('up', item.originalId || item.id);
  }
  function scrub(v) {
    previewMotion = true;
    motion.scrub(v);
    updateAuto();
    schedule();
  }
  function enableStrike() {
    if (item.mallet && wantsSound() && !clicks.active && !clicks.set(true)) {
      soundChoice = false;
      syncSound();
    }
  }
  function recordPlay() {
    if (!offline && !browsing && !desk?.choosing) desk?.logbook?.hit(item.id);
  }
  function begin() {
    enableStrike();
    previewMotion = false;
    motion.begin(pref.matches);
    if (playing) rounds?.hit();
    recordPlay();
    updateAuto();
    schedule();
  }
  function release() {
    motion.release();
    schedule();
  }
  function cycle() {
    rounds?.cancel();
    enableStrike();
    previewMotion = false;
    motion.play(!motion.playing);
    updateAuto();
    schedule();
  }
  function tickReadout() {
    const p = motion.phase,
      arr = item.stages,
      n = arr.length - 1;
    const near = Math.round(p * n);
    let text = arr[near];
    if (item.id === 'iris' && item.builtin) {
      const f = scope.irisAt(p).f;
      text = Math.abs(near - p * n) < 0.012 ? arr[near] : 'f/' + f.toFixed(1);
    } else if (item.id === 'gears' && item.builtin) {
      text =
        t('输入 ', 'Input ') +
        Math.round(p * 1440) +
        '°  /  ' +
        t('输出 ', 'Output ') +
        Math.round(p * 360) +
        '°';
    } else if (
      (item.motion === 'toggle' || item.motion === 'press') &&
      Math.abs(near - p * n) > 0.12
    ) {
      text = (item.motion === 'press' ? p < 0.5 : Math.floor(p * n) % 2 === 0)
        ? t('按下', 'Pressing')
        : t('回弹', 'Returning');
    }
    const readout = $('#readout');
    if (readout.textContent !== text) {
      readout.textContent = text;
      readout.title = text;
    }
    const range = $('#time');
    range.value = Math.round(p * 1000);
    range.setAttribute('aria-valuetext', text);
    range.style.setProperty('--progress', p * 100 + '%');
    if (lastStop !== near) {
      all('#stops button').forEach((b, i) => b.classList.toggle('here', i === near));
      lastStop = near;
    }
    const act = $('#act');
    act.classList.toggle('down', motion.pressed);
    if (item.flywheel && braking !== (motion.velocity !== 0 || motion.playing)) labelAction();
    const level = item.flywheel
      ? Math.min(1, ((motion.playing ? 1 / item.seconds : Math.abs(motion.velocity)) * speed) / 3.2)
      : item.motion === 'press'
        ? 1 - Math.abs(2 * p - 1)
        : p;
    if (playing) act.style.setProperty('--travel', level * 360 + 'deg');
    const cap = $('.cap');
    const turn =
      item.motion === 'turn'
        ? (item.flywheel ? p : -p) * (item.turns || 1) * 360
        : item.motion === 'slide'
          ? (p - 0.5) * 252
          : 0;
    cap.style.setProperty('--angle', turn + 'deg');
    if (item.id === 'rocker') {
      const u = p < 0.5 ? p : p - 0.5;
      const v = clamp((u - 0.053) / 0.135),
        r = (1 - 2 * v * v * (3 - 2 * v)) * (p < 0.5 ? 1 : -1);
      cap.style.setProperty('--tilt', -r * 20 + 'deg');
      cap.style.setProperty('--light', 50 + 42 * r + '%');
    }
  }
  function releasePart() {
    if (!pull) return;
    if (pref.matches) {
      pull = null;
      schedule();
      return;
    }
    pull.returning = true;
    pull.elapsed = 0;
    pull.x0 = pull.x;
    pull.y0 = pull.y;
    schedule();
  }
  function stepPart(dt) {
    if (!pull?.returning) return;
    const t = (pull.elapsed += dt);
    if (t >= 0.44) {
      pull = null;
      return;
    }
    const f = Math.exp(-14 * t) * (Math.cos(15 * t) + (14 / 15) * Math.sin(15 * t));
    pull.x = pull.x0 * f;
    pull.y = pull.y0 * f;
    if (t >= 0.155 && !pull.landed) {
      pull.landed = true;
      clicks.play('turn', item.id);
    }
  }
  function schedule() {
    if (mounted && !browsing && !frame && !document.hidden) frame = requestAnimationFrame(render);
  }
  function render(now) {
    frame = 0;
    if (browsing) return;
    const dt = clock ? clamp((now - clock) / 1000, 0, 0.08) : 0.016;
    clock = now;
    bench?.tick(dt);
    if (bench?.active()) goalGap = bench.done ? 0 : 1;
    const previous = motion.phase;
    motion.tick(dt, pref.matches);
    clicks.move(item.originalId || item.id, previous, motion.phase);
    if (tactile && previous < 0.5 && motion.phase >= 0.5) tactile.next();
    const settling = tactile?.tick(dt, pref.matches);
    if (item.mallet && $('#toyClear b').textContent !== String(hits)) {
      const badge = $('#toyClear b');
      badge.textContent = String(hits);
      if (hits && !pref.matches && !app.classList.contains('quiet')) {
        badge.getAnimations().forEach((a) => a.cancel());
        badge.animate(
          [{ transform: 'scale(1.25)', color: 'var(--burn)' }, { transform: 'scale(1)' }],
          { duration: 185, easing: 'ease-out' }
        );
      }
    }
    if ((item.originalId || item.id) === 'capsule' && previous < 0.72 && motion.phase >= 0.72)
      clicks.play('drop', 'capsule');
    if (item.rotary) {
      const digit = String(motion.number ?? '–');
      if ($('#toyClear b').textContent !== digit) $('#toyClear b').textContent = digit;
    }
    if (tactile) {
      const label = $('#toyClear b'),
        value = previewMotion ? '—' : tactile.display;
      if (label.textContent !== value) label.textContent = value;
    }
    if ((item.originalId || item.id) === 'bell' && previous < 0.5 && motion.phase >= 0.5)
      clicks.play('chime', 'bell');
    const approach = (a, b) =>
      Math.abs(a - b) < 0.002 || pref.matches ? b : a + (b - a) * (1 - Math.exp(-dt * 11));
    if (!pref.matches && !playing && goalGap === 1 && spread < 1 && !bench?.active()) {
      const speed = 1 / 0.84;
      spread = Math.min(1, spread + dt * speed);
    } else spread = approach(spread, goalGap);
    cut = approach(cut, goalCut);
    if (viewer && !offline) {
      stepPart(dt);
      viewer.draw({
        bench: !playing && (bench?.active() || mode === 'split') ? bench : null,
        phase: motion.phase,
        tactile: previewMotion ? null : tactile,
        spread,
        cut,
        pull,
        dt,
        playing,
        reduced: pref.matches,
      });
      if (!bench?.active()) placeLabels();
    }
    tickReadout();
    if (
      bench?.moving ||
      settling ||
      motion.moving ||
      spread !== goalGap ||
      cut !== goalCut ||
      (!offline && (pull?.returning || viewer?.transitioning))
    )
      schedule();
    else clock = 0;
  }
  function setupFallback() {
    desk?.sync?.(item, playing, offline);
    bench?.show(item, playing, offline);
    rounds?.sync(item, playing, offline);
    if (rounds) $('#recordHere')?.addEventListener('click', rounds.cancel);
    const flat = $('#flat');
    flat.hidden = !offline;
    $('#focus').hidden = offline;
    $('#paper').hidden = offline && item.id !== 'pen';
    for (const sel of ['#model', '.optics', '.hint', '.modes', '#closer', '#console', '#gap'])
      $(sel).hidden = offline || (sel === '#gap' && mode !== 'split');
    if (!offline) return;
    flat.replaceChildren();
    if (item.builtin || item.toy) {
      const img = new Image();
      img.src = resource('images/' + (item.toy ? 'play-' : '') + item.id + '.webp');
      img.alt = item.name;
      flat.append(img);
    }
    const text = make(
      'p',
      t(
        '当前浏览器无法显示 3D，可以在零件表里查看各个部件。',
        '3D is unavailable. Open the parts list to browse the mechanism.'
      )
    );
    const b = make('button', t('查看零件', 'Browse parts'));
    b.onclick = showParts;
    flat.append(text, b);
  }
  function onContext(available) {
    if (!available) bench?.stop(true);
    offline = !available;
    if (offline && focus) toggleFocus();
    setupFallback();
    syncMode();
    if (offline) motion.play(false);
    updateAuto();
    schedule();
  }
  function toggleFocus() {
    if (playing) {
      rounds?.cancel();
      desk.quiet();
      return;
    }
    if (offline && !focus) return;
    focus = !focus;
    app.classList.toggle('focused', focus);
    const btn = $('#focus'),
      word = focus ? t('退出', 'Exit') : t('专注', 'Focus');
    btn.innerHTML = icon(focus ? 'exit' : 'focus', 19);
    btn.append(make('span', word));
    btn.title = word;
    btn.setAttribute('aria-label', word);
    setButton(btn, focus);
    syncMode();
    schedule();
  }
  function syncSound() {
    const on = wantsSound();
    if (!on && clicks.active) clicks.set(false);
    const btn = $('#sound');
    btn.innerHTML = icon(on ? 'sound' : 'muted', 19);
    setButton(btn, on);
    const timbre = $('#timbre');
    if (timbre) {
      timbre.hidden = item?.id !== 'mokugyo' || offline;
      const name = [t('温润', 'Warm'), t('低沉', 'Deep'), t('清脆', 'Bright')][tone];
      timbre.textContent = name;
      timbre.title = t('切换音色，当前', 'Change tone, currently ') + name;
      timbre.setAttribute('aria-label', timbre.title);
    }
  }
  function toggleSound() {
    soundChoice = !wantsSound() && clicks.set(true);
    syncSound();
    toast(soundChoice ? t('声音已开启', 'Sound on') : t('声音已关闭', 'Sound off'));
    if (!browsing && mounted && !offline) $('#model').focus({ preventScroll: true });
    if (soundChoice && !item?.mallet) clicks.play('down', item?.id);
  }
  function reset() {
    pull = null;
    viewer?.reset();
    syncMode();
    schedule();
  }
  function zoom(f) {
    viewer?.zoomBy(f);
    schedule();
  }
  function near() {
    if (compact.matches && $('.stage').getBoundingClientRect().top < -25)
      $('.stage').scrollIntoView({ behavior: pref.matches ? 'instant' : 'smooth', block: 'start' });
    if (viewer?.detail) {
      reset();
      return;
    }
    detail();
    syncMode();
    schedule();
  }
  function detail() {
    const p = item.parts.find((q) => q.id === selected);
    if (
      mode === 'section' &&
      (p.shell || (item.builtin && ['face', 'carrier', 'housing'].includes(p.id)))
    )
      modeChange('split');
    else if (
      mode === 'outer' &&
      item.id === 'pen' &&
      ['spring', 'rotor', 'guide', 'refill'].includes(p.id)
    )
      modeChange('section');
    else if (mode === 'outer' && item.id === 'iris' && ['pivots', 'ring'].includes(selected))
      modeChange('section');
    else if (
      mode === 'outer' &&
      item.id === 'rocker' &&
      ['bridge', 'common', 'plunger', 'spring', 'contacts'].includes(selected)
    )
      modeChange('section');
    else if (mode === 'outer' && item.parts.some((q) => q.shell) && !p.shell) modeChange('section');
    viewer?.lookAt(selected);
  }
  function step(delta) {
    const n = item.parts.length,
      i = item.parts.findIndex((p) => p.id === selected);
    choose(item.parts[(n + i + delta) % n].id);
  }
  function dialog(title) {
    const d = $('dialog'),
      c = $('#content');
    c.replaceChildren();
    d.scrollTop = 0;
    $('#dialogTitle').textContent = title;
    if (!d.open) {
      motion.pause(true);
      d.showModal();
    } else $('#close').focus();
    return c;
  }
  function showParts() {
    const c = dialog(t('零件表', 'Parts'));
    item.parts.forEach((p, i) => {
      const b = make('button', '', 'row');
      b.type = 'button';
      b.append(make('small', pad(i + 1)), make('span', p.name));
      b.insertAdjacentHTML('beforeend', icon('right', 16));
      setButton(b, selected === p.id);
      b.onclick = () => {
        $('dialog').close();
        choose(p.id);
        if (compact.matches || offline)
          $('#info').scrollIntoView({
            block: 'nearest',
            behavior: pref.matches ? 'instant' : 'smooth',
          });
      };
      c.append(b);
    });
  }
  function showSources() {
    const c = dialog(t('资料与说明', 'Notes & sources'));
    c.append(make('h3', item.name));
    if (item.builtin)
      c.append(
        make(
          'p',
          t(
            '模型按常见结构绘制。为了看清动作，部分间隙、行程和转速做了调整。',
            'A simplified mechanism. Clearances, travel and speed are adjusted for visibility.'
          )
        )
      );
    const scopeNote = scope.InsideLoader?.guide(item.id)?.scope;
    if (scopeNote) c.append(make('p', t(...scopeNote)));
    const meaning = {
      observed: t('实物可见', 'Observed'),
      documented: t('有资料可查', 'Documented'),
      inferred: t('根据结构推测', 'Inferred'),
      illustrative: t('示意', 'Illustrative'),
    };
    for (const p of item.parts) {
      const row = make('div', '', 'sourceRow');
      row.append(make('span', p.name), make('small', meaning[p.evidence]));
      c.append(row);
    }
    if (item.sources.length) c.append(make('h3', t('参考资料', 'References')));
    for (const s of item.sources) {
      const a = make(s.url ? 'a' : 'p', s.title);
      if (s.url) {
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        a.href = s.url;
        a.insertAdjacentHTML('beforeend', icon('arrow', 14));
      }
      c.append(a);
    }
    if (item.raw) {
      const data = item.raw;
      const link = make('a', t('保存这个模型 · JSON', 'Save this model · JSON'));
      link.href = 'data:application/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(data));
      link.download = data.id + '.inside.json';
      c.append(link);
    }
    if (!single)
      c.append(
        make(
          'p',
          t(
            '拆开看 · 源码采用 MIT 许可。模型由浏览器在本机绘制。',
            'Inside · MIT license. Models render locally.'
          )
        )
      );
  }
  function showHelp() {
    const c = dialog(t('操作说明', 'Controls'));
    const entries = [
      ...(desk
        ? [
            [t('选玩具', 'All toys'), 'G'],
            [t('搜索玩具', 'Find a toy'), '/'],
          ]
        : []),
      [t('按住再松开', 'Hold and release'), t('橙色按钮或空格键', 'Orange button or Space')],
      [t('旋转视角', 'Orbit'), t('拖动空白处或按方向键', 'Drag the background or use arrow keys')],
      [
        t('调齿轮或光圈', 'Gears and iris'),
        t('按住橙色旋钮，沿边转动', 'Turn the rim of the orange dial'),
      ],
      [t('缩放', 'Zoom'), t('双指捏合或按 + / −', 'Pinch or press + / −')],
      [t('看零件', 'Inspect a part'), t('点标注，再点「看近处」', 'Pick a label, then Close-up')],
      [
        t('拆开后拉动零件', 'Pull an exploded part'),
        t('拖动零件，或在模型区按 Shift + 方向键', 'Drag a part or use Shift + arrows in the viewer'),
      ],
      [t('视角复位', 'Reset view'), 'R'],
      [t('专注', 'Focus'), 'F / Esc'],
    ];
    for (const [k, v] of entries) {
      const row = make('div', '', 'sourceRow');
      row.append(make('span', k), make('small', v));
      c.append(row);
    }
    c.append(
      make('h3', t('换个物件', 'Another object')),
      make(
        'p',
        t(
          '把 .inside.json 文件拖到页面上，或点右上角的加号。文件只在当前页面打开。',
          'Drop an .inside.json file here or use the + in the header. The file stays in this page.'
        )
      )
    );
    if (!single) {
      const a = make('a', t('下载键盘轴示例', 'Download switch example'));
      a.href =
        'data:application/json;charset=utf-8,' +
        encodeURIComponent(JSON.stringify(scope.InsideSwitch, null, 2));
      a.download = 'keyboard-switch.inside.json';
      c.append(a);
      c.append(
        make(
          'p',
          t(
            '仓库内附 inside-explainer 技能。给它物件名称、照片或结构图，可以做一份新的拆解页。',
            'The repository includes the inside-explainer skill. Give it an object name, a photo or a drawing to start a new page.'
          )
        )
      );
    }
  }
  function savePicture() {
    try {
      const data = viewer?.photograph();
      if (!data || data.length < 500) throw Error('PNG');
      const a = make('a', '');
      a.href = data;
      a.download = (item.originalId || item.id) + '-' + mode + '.png';
      a.click();
      toast(t('已生成透明底图片', 'PNG ready'));
    } catch {
      toast(t('图片没能保存，请重试', 'Could not save the image. Try again.'));
    }
  }
  function paper() {
    const c = dialog(t('八页折本', 'Eight-page zine'));
    if (!offline) {
      const generate = make('button', t('生成可编辑小刊', 'Make an editable zine'), 'openModel');
      generate.type = 'button';
      const note = make(
        'p',
        t(
          '从当前物件取七张图，配上零件说明。长文会节选。下载后，在「一纸小刊」的文件菜单里导入，再调整和打印。',
          'Seven model views with editable, abridged captions. Download the project, then import it in OneSheet to edit and print.'
        )
      );
      const plates = make('div', '', 'bookGrid');
      plates.hidden = true;
      c.append(generate, plates, note);
      generate.onclick = async () => {
        const source = item;
        const cancelled = () => !$('dialog').open || item !== source || !generate.isConnected;
        generate.disabled = true;
        plates.replaceChildren();
        plates.hidden = false;
        try {
          const project = await scope.InsideBooklet.build(
            source,
            en,
            (n, leaf) => {
              generate.textContent = t('正在排第 ', 'Laying out page ') + n + ' / 8';
              const card = make('div', '');
              if (leaf.image) {
                const pic = new Image();
                pic.src = leaf.image;
                pic.alt = '';
                card.append(pic);
              }
              card.append(make('span', leaf.title));
              plates.append(card);
            },
            cancelled
          );
          if (!project || cancelled()) return;
          const link = make('a', t('下载小刊工程', 'Download project') + ' · OneSheet');
          const url = URL.createObjectURL(
            new Blob([JSON.stringify(project)], { type: 'application/json' })
          );
          link.href = url;
          link.download = (source.originalId || source.id) + '.onesheet.json';
          link.className = 'saveBook';
          $('dialog').addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
          generate.replaceWith(link);
          link.focus({ preventScroll: true });
        } catch (err) {
          if (!cancelled()) {
            generate.disabled = false;
            generate.textContent = t('重新生成', 'Try again');
            plates.hidden = true;
            note.textContent = t(
              '暂时无法绘图。请检查浏览器的 3D 显示是否开启。',
              'Unable to render. Check that 3D is enabled in your browser.'
            );
          }
          console.warn('Booklet', err.message);
        }
      };
    }
    if (item.id !== 'pen' || single) return;
    c.append(make('h3', t('另有一版 · 按动圆珠笔', 'Click pen · Studio edition')));
    c.append(
      make(
        'p',
        t(
          '把一张 A4 纸横过来，单面打印。沿中间的红线剪开，折好后，第 6 和第 7 页正好可以摊开对照。',
          'Print the landscape A4 sheet on one side. Cut the red line and fold. Pages 6 and 7 form a spread. Text in Chinese.'
        )
      )
    );
    for (const [file, zh, eng] of [
      ['pen-a4.pdf', 'A4 打印版', 'A4 print sheet'],
      ['pen-reader.pdf', '逐页阅读版', 'Reader PDF'],
      ['pen.onesheet.json', '一纸小刊工程文件', 'OneSheet project'],
    ]) {
      const a = make('a', t(zh, eng));
      a.href = resource('print/' + file);
      if (scope.InsideAsset || file.endsWith('json')) a.download = file;
      else {
        a.target = '_blank';
        a.rel = 'noopener';
      }
      a.insertAdjacentHTML('beforeend', icon('arrow', 14));
      c.append(a);
    }
    if (!scope.InsideAsset)
      c.append(
        make(
          'p',
          t(
            '目录版的工程文件在 print/pen.onesheet.json。',
            'In the folder edition, the project is at print/pen.onesheet.json.'
          )
        )
      );
  }
  function openShelf() {
    const c = dialog(t('打开模型', 'Open a model'));
    const upload = make(
      'button',
      t('选择 .inside.json 文件', 'Choose an .inside.json file'),
      'openModel'
    );
    upload.type = 'button';
    upload.onclick = () => $('#file').click();
    c.append(
      upload,
      make(
        'p',
        t(
          '也可以把文件拖到页面上。模型只在本机打开，刷新页面后清除。',
          'Or drop a file on the page. Models stay local and disappear on reload.'
        )
      )
    );
    c.append(make('h3', t('试试晾衣夹', 'Try a clothespin')));
    const demo = make(
      'button',
      t('木质晾衣夹 · 捏住右边的夹柄', 'Wooden clothespin · Squeeze the handles (Chinese)'),
      'row'
    );
    demo.type = 'button';
    demo.insertAdjacentHTML('beforeend', icon('right', 16));
    demo.onclick = () => {
      $('dialog').close();
      custom = scope.InsideClip;
      library();
      select('local');
      location.hash = 'local';
    };
    c.append(
      demo,
      make('h3', t('做一个自己的', 'Make your own')),
      make(
        'p',
        t(
          '仓库里的 inside-explainer 技能可以把物件名称、照片或结构图做成拆解页。下面两份模型可以改，也可以直接拖进来。',
          'The inside-explainer skill in the repository turns a name, photo or drawing into an interactive page. Download either example to edit it.'
        )
      )
    );
    for (const [url, zh, eng] of [
      ['examples/clothespin.inside.json', '晾衣夹', 'Clothespin'],
      ['skills/inside-explainer/assets/example.inside.json', '键盘轴', 'Key switch'],
    ]) {
      const a = make('a', t(zh, eng) + ' · JSON');
      a.href =
        'data:application/json;charset=utf-8,' +
        encodeURIComponent(
          JSON.stringify(url.startsWith('examples/') ? scope.InsideClip : scope.InsideSwitch, null, 2)
        );
      a.download = url.split('/').pop();
      c.append(a);
    }
  }
  async function openFile(file) {
    if (!file) return;
    try {
      if (file.size > 524288) throw Error(t('文件需小于 512 KB', 'The file must fit in 512 KB'));
      const raw = JSON.parse((await file.text()).replace(/^\uFEFF/, ''));
      scope.InsideSpec.validate(raw);
      custom = raw;
      library();
      select('local');
      if ($('dialog').open) $('dialog').close();
      if (!single) location.hash = 'local';
      toast(t('已在本机打开 ', 'Opened locally · ') + item.name);
    } catch (e) {
      dialog(t('没能打开模型', 'Could not open model')).append(
        make('p', String(e.message).slice(0, 260))
      );
    } finally {
      $('#file').value = '';
    }
  }
  function point(e) {
    const b = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - b.left, y: e.clientY - b.top };
  }
  function pinchDist() {
    const [a, b] = pointers.values();
    return Math.max(2, Math.hypot(b.x - a.x, b.y - a.y));
  }
  function sampleSpin(d, turns, time) {
    const ms = clamp(time - d.last, 5, 100);
    const speed = clamp((turns * 1000) / ms, -4, 4);
    d.v += (speed - d.v) * (1 - Math.exp(-ms / 33));
  }
  function coast(d, time) {
    const age = time - d.last;
    if (pref.matches || age >= 95) return;
    const speed = d.v * clamp((95 - age) / 65);
    if (Math.abs(speed) > 0.025) motion.spin(speed);
  }
  function startDrag(e) {
    if (e.button !== 0 || !viewer || offline) return;
    const canvas = e.currentTarget;
    canvas.setPointerCapture(e.pointerId);
    const { x, y } = point(e);
    pointers.set(e.pointerId, { x, y });
    if (pointers.size > 1) {
      if (drag?.fit) bench.up(true);
      if (drag?.press || drag?.rotary) release();
      releasePart();
      drag = { pinch: pinchDist() };
      return;
    }
    let hit = viewer.pick(x, y);
    if (bench?.active()) {
      drag = { fit: bench.down(hit, x, y), x, y, x0: x, y0: y, moved: false };
      return;
    }
    const disc = item.flywheel && viewer.onDisc(x, y, item.hubY);
    if (playing && !hit && !desk.choosing) {
      // The open centres of the weights are part of the spinner's grip.
      if (disc && !item.hubY && disc.radius < 3.25) hit = 'rotor';
      // A fingertip is wider than a wire handle.
      if (item.grip) {
        const radius = e.pointerType === 'touch' ? 13 : 6;
        for (let i = 0; i < 8 && !hit; i++) {
          const angle = (i * Math.PI) / 4;
          hit = viewer.pick(x + radius * Math.cos(angle), y + radius * Math.sin(angle));
        }
      }
    }
    if (hit && desk?.choosing) {
      drag = { hit, pickColor: true, x, y, x0: x, y0: y, moved: false };
      return;
    }
    if (hit && mode === 'split' && !viewer.detail) {
      drag = { hit, pluck: true, x0: x, y0: y, moved: false };
      return;
    }
    if (item.rotary && mode !== 'split' && !viewer.detail && !desk?.choosing) {
      const hole = viewer.onDisc(x, y);
      if (hole && hole.radius >= 1.48 && hole.radius <= 2.66 && hit !== 'stop') {
        const digit = Math.round(((370 - (hole.angle * 180) / Math.PI) % 360) / 30);
        if (digit >= 1 && digit <= 10) {
          drag = { rotary: true, angle: hole.angle, x0: x, y0: y, moved: false };
          motion.wind(digit);
          recordPlay();
          updateAuto();
          schedule();
          return;
        }
      }
      // Orbit from the fixed rim, centre or stop instead of actuating the dial.
      hit = null;
    }
    if (tactile?.levels?.has(tactile.keyFor(hit))) {
      scrub(0);
      previewMotion = false;
      drag = { bubbles: new Set([tactile.keyFor(hit)]), x, y };
      tactile.toggle(hit);
      recordPlay();
      return;
    }
    if (tactile && !tactile.levels && hit === 'reset') {
      drag = { zero: true };
      clearToy();
      return;
    }
    if (tactile?.levels && !desk?.choosing) hit = null;
    if (item.hubY && hit === 'stick') hit = null;
    const op = hit && ['turn', 'slide'].includes(item.motion);
    const press =
      hit &&
      !op &&
      (item.mallet ||
        (playing && (item.builtin || (item.motion === 'press' && !tactile))) ||
        (item.builtin
          ? ['plunger', 'rocker', 'stem'].includes(hit)
          : !!item.parts.find((p) => p.id === hit)?.frames?.length));
    const brake =
      item.flywheel &&
      (motion.moving || disc?.radius < 0.9 || ['cap', 'inner', 'axle'].includes(hit));
    drag = { hit, op, press, brake, disc, x, y, x0: x, y0: y, moved: false, v: 0, last: e.timeStamp };
    if (press) begin();
    else if (op) scrub(motion.phase);
  }
  function moveDrag(e) {
    if (!pointers.has(e.pointerId) || !drag) return;
    const { x, y } = point(e);
    pointers.set(e.pointerId, { x, y });
    if (drag.pinch) {
      if (pointers.size > 1) {
        const dist = pinchDist();
        zoom(dist / drag.pinch);
        drag.pinch = dist;
      }
      return;
    }
    const d = drag;
    if (d.fit) return bench.drag(x, y);
    if (d.zero) return;
    if (d.rotary) {
      if (!d.moved && Math.hypot(x - d.x0, y - d.y0) < 4) return;
      d.moved = true;
      const hole = viewer.onDisc(x, y);
      if (!hole || hole.radius < 0.72) return;
      const diff = hole.angle - d.angle;
      d.angle = hole.angle;
      const turn = Math.atan2(Math.sin(diff), Math.cos(diff));
      motion.pullDial((turn * 3) / (10 * Math.PI));
      schedule();
      return;
    }
    if (d.bubbles) {
      // Sample along the stroke so a fast swipe does not skip holes.
      const count = Math.min(48, Math.max(1, Math.ceil(Math.hypot(x - d.x, y - d.y) / 12)));
      for (let i = 1; i <= count; i++) {
        const key = tactile?.keyFor(
          viewer.pick(d.x + ((x - d.x) * i) / count, d.y + ((y - d.y) * i) / count)
        );
        if (tactile?.levels?.has(key) && !d.bubbles.has(key)) {
          d.bubbles.add(key);
          tactile.toggle(key);
          recordPlay();
          schedule();
        }
      }
      d.x = x;
      d.y = y;
      return;
    }
    if (!d.moved && Math.hypot(x - d.x0, y - d.y0) < 4) return;
    d.moved = true;
    app.classList.add('dragging');
    const dx = x - d.x,
      dy = y - d.y;
    if (d.pluck) {
      if (!pull || pull.id !== d.hit || pull.returning) {
        choose(d.hit);
        clicks.play('turn', item.id);
      }
      const dx = x - d.x0,
        dy = y - d.y0;
      const scale = Math.min(
        1,
        (Math.min(viewer.width, viewer.height) * 0.42) / Math.max(1, Math.hypot(dx, dy))
      );
      pull = { id: d.hit, x: dx * scale, y: dy * scale };
      schedule();
      return;
    }
    if (d.op && !d.counted) {
      recordPlay();
      d.counted = true;
    }
    if (d.op && item.motion === 'turn') {
      const cx = viewer.width * 0.5,
        cy = viewer.height * 0.5;
      const disc = item.flywheel && viewer.onDisc(x, y, item.hubY);
      const theta =
        disc && d.disc
          ? disc.angle - d.disc.angle
          : Math.atan2(y - cy, x - cx) - Math.atan2(d.y - cy, d.x - cx);
      const nearHub =
        disc && d.disc
          ? Math.min(disc.radius, d.disc.radius) < 0.65
          : Math.min(Math.hypot(d.x - cx, d.y - cy), Math.hypot(x - cx, y - cy)) < 28;
      d.disc = disc;
      const arc = Math.atan2(Math.sin(theta), Math.cos(theta));
      const angle = item.flywheel
        ? nearHub || Math.abs(arc) > 2.5
          ? 0
          : arc
        : nearHub
          ? (dx - dy) * 0.027
          : -arc;
      const v = angle / (2 * Math.PI * (item.turns || 1));
      sampleSpin(d, v, e.timeStamp);
      const prev = motion.phase;
      motion.scrub((motion.phase + v + 1) % 1);
      clicks.move(item.originalId || item.id, prev, motion.phase);
      if (Math.abs(angle) > 0.036) clicks.play('turn', item.id);
    } else if (d.op) {
      const fan = (item.originalId || item.id) === 'fan';
      const travel = fan ? Math.min(viewer.width, viewer.height) * 0.55 : viewer.width * 0.56;
      const prev = motion.phase;
      motion.scrub(clamp(prev + (dx - dy * (fan ? 0 : 0.35)) / travel));
      clicks.move(item.originalId || item.id, prev, motion.phase);
      if (fan && Math.floor(prev * 12) !== Math.floor(motion.phase * 12)) clicks.play('turn', 'fan');
    } else if (!d.press) viewer.orbit(dx, dy);
    d.x = x;
    d.y = y;
    d.last = e.timeStamp;
    schedule();
  }
  function endDrag(e) {
    if (!pointers.delete(e.pointerId) || !drag) return;
    if (pointers.size) return;
    const d = drag;
    drag = null;
    app.classList.remove('dragging');
    if (d.rotary) {
      motion.returnDial(e.type === 'pointerup' && !d.moved);
      schedule();
      return;
    }
    if (d.fit) return bench.up(e.type !== 'pointerup');
    if (d.zero || d.bubbles) return;
    if (d.pickColor) {
      if (!d.moved && e.type === 'pointerup') desk.pick(d.hit);
    } else if (d.pluck) {
      if (d.moved) releasePart();
      else choose(d.hit);
    } else if (d.press) release();
    else if (e.type === 'pointerup' && !d.pinch) {
      if (!d.moved && d.hit && !d.brake) {
        begin();
        release();
      } else if (d.moved && d.op && item.motion === 'turn') coast(d, e.timeStamp);
    }
    schedule();
  }
  function bind() {
    if (desk) {
      desk.bind();
      bench?.bind();
      rounds?.bind();
      const timbre = make('button', '');
      timbre.id = 'timbre';
      timbre.hidden = true;
      $('#playLinks').prepend(timbre);
      timbre.onclick = () => {
        tone = (tone + 1) % 3;
        syncSound();
        enableStrike();
        if (wantsSound()) clicks.play('strike', 'mokugyo', tone);
        $('#model').focus({ preventScroll: true });
      };
    }
    $('#toyClear').onclick = clearToy;
    if (rounds)
      for (const sel of ['#quietPlay', '#mix', '#boxOpen', '#import', '#help'])
        $(sel)?.addEventListener('click', rounds.cancel);
    const node = $('#model');
    if (!node.dataset.bound) {
      node.dataset.bound = 'true';
      node.addEventListener('pointerdown', startDrag);
      node.addEventListener('pointermove', moveDrag);
      for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
        node.addEventListener(event, endDrag);
      node.addEventListener(
        'wheel',
        (e) => {
          if (
            e.ctrlKey ||
            e.metaKey ||
            Math.abs(e.deltaY) < 1 ||
            (document.documentElement.scrollHeight > innerHeight && !focus)
          )
            return;
          e.preventDefault();
          zoom(Math.exp(-clamp(e.deltaY, -130, 130) * 0.0016));
        },
        { passive: false }
      );
    }
    for (const button of all('[data-mode]')) button.onclick = () => modeChange(button.dataset.mode);
    const act = $('#act');
    let dial = null;
    act.onpointerdown = (e) => {
      if (!e.isPrimary || e.button !== 0) return;
      act.setPointerCapture(e.pointerId);
      if (item.motion === 'turn' || item.motion === 'slide') {
        const box = act.getBoundingClientRect();
        dial = {
          x: e.clientX,
          y: e.clientY,
          moved: false,
          brake: item.flywheel && motion.moving,
          last: e.timeStamp,
          v: 0,
          model: item,
          cx: box.left + box.width / 2,
          cy: box.top + box.height / 2,
          prevX: e.clientX,
          prevY: e.clientY,
        };
        if (item.flywheel) scrub(motion.phase);
      } else begin();
    };
    act.onpointermove = (e) => {
      if (!dial || dial.model !== item || !act.hasPointerCapture(e.pointerId)) return;
      const d = dial,
        x = e.clientX,
        y = e.clientY,
        dx = x - d.x,
        dy = y - d.y;
      if (!d.moved && Math.hypot(dx, dy) < 3) return;
      if (!d.moved) recordPlay();
      d.moved = true;
      const swing = item.motion === 'turn';
      let delta;
      if (Math.hypot(d.x - d.cx, d.y - d.cy) < 16) {
        delta = (x - d.prevX - (y - d.prevY)) * 0.028;
      } else {
        const a = Math.atan2(y - d.cy, x - d.cx) - Math.atan2(d.prevY - d.cy, d.prevX - d.cx);
        delta = Math.atan2(Math.sin(a), Math.cos(a));
      }
      const prev = motion.phase;
      if (swing) {
        const turns = (item.flywheel ? delta : -delta) / (Math.PI * 2 * (item.turns || 1));
        sampleSpin(d, turns, e.timeStamp);
        d.last = e.timeStamp;
        scrub((prev + turns + 1) % 1);
      } else scrub(clamp(prev + delta / (Math.PI * 1.4)));
      const ticks = swing ? (item.turns || 1) * 16 : 24;
      if (Math.floor(prev * ticks) !== Math.floor(motion.phase * ticks)) clicks.play('turn', item.id);
      d.prevX = x;
      d.prevY = y;
    };
    act.onpointerup =
      act.onpointercancel =
      act.onlostpointercapture =
        (e) => {
          if (dial?.model === item && e.type === 'pointerup') {
            if (!dial.moved && !dial.brake) begin();
            if (dial.moved && item.flywheel) coast(dial, e.timeStamp);
          }
          dial = null;
          release();
        };
    act.onclick = (e) => {
      if (!e.detail) {
        begin();
        release();
      }
    };
    $('#auto').onclick = cycle;
    $('#speed').onclick = () => {
      speed = speed === 1 ? 0.5 : speed === 0.5 ? 0.25 : 1;
      motion.speed(speed);
      updateAuto();
    };
    $('#time').oninput = (e) => scrub(+e.target.value / 1000);
    $('#time').onchange = recordPlay;
    $('#distance').oninput = (e) => {
      goalGap = spread = +e.target.value / 100;
      schedule();
    };
    $('#plus').onclick = () => zoom(1.22);
    $('#minus').onclick = () => zoom(1 / 1.22);
    $('#reset').onclick = $('#far').onclick = reset;
    $('#focus').onclick = toggleFocus;
    $('#labels').onclick = () => {
      labels = !labels;
      save('labels', labels ? 'on' : 'off');
      syncMode();
      schedule();
    };
    $('#sound').onclick = toggleSound;
    setButton($('#sound'), clicks.active);
    $('#closer').onclick = near;
    $('#parts').onclick = showParts;
    $('#sources').onclick = showSources;
    $('#next').onclick = () => step(1);
    $('#prev').onclick = () => step(-1);
    $('#help').onclick = showHelp;
    $('dialog').onclose = () => {
      motion.pause(false);
      schedule();
    };
    $('#close').onclick = () => $('dialog').close();
    $('dialog').onclick = (e) => {
      if (e.target === $('dialog')) $('dialog').close();
    };
    $('#lang').onclick = () => {
      const distance = $('#distance').value;
      en = !en;
      save('lang', en ? 'en' : 'zh');
      if (linked && /^https?:$/.test(location.protocol)) {
        const url = new URL(location.href);
        url.searchParams.set('lang', en ? 'en' : 'zh');
        history.replaceState(history.state, '', url);
      }
      const loading = app.hasAttribute('aria-busy');
      const prev = loading
        ? location.hash.slice(1)
        : browsing
          ? 'all'
          : (playing ? 'play-' : item.id === 'local' ? '' : 'inspect-') + item.id;
      library();
      document.documentElement.lang = en ? 'en' : 'zh-CN';
      const tmp = document.createElement('div');
      tmp.innerHTML = shell(t);
      const actual = $('#model');
      tmp.querySelector('#model').replaceWith(actual);
      app.replaceChildren(...tmp.childNodes);
      bind();
      $('#distance').value = distance;
      select(prev, mounted && !loading);
      syncSound();
      $('#lang').focus();
    };
    $('#import').onclick = single ? () => $('#file').click() : openShelf;
    $('#shot').onclick = savePicture;
    $('#paper').onclick = paper;
    $('#file').onchange = (e) => openFile(e.target.files[0]);
    $('#brand').onclick = (e) => {
      e.preventDefault();
      if (single && custom) {
        custom = null;
        library();
        select('local');
      } else if (desk) {
        location.hash = 'all';
        return;
      } else if (!single) location.hash = items[0].id;
      reset();
    };
  }
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || $('dialog').open) return;
    if (desk?.picker?.key(e)) return;
    if (!mounted) return;
    if (playing && (rounds?.escape(e) || desk.key(e))) return;
    if (e.target.matches('select,input')) return;
    if (bench?.active()) {
      if (e.key === 'Escape') {
        e.preventDefault();
        bench.stop(true);
        return;
      }
      if ((e.code === 'Space' || e.key === 'Enter') && !e.target.closest('button,a')) {
        e.preventDefault();
        if (!e.repeat) bench.next();
        return;
      }
      if (e.key.toLowerCase() === 'f' || e.shiftKey) return;
    }
    if (e.key === 'Escape' && focus) {
      toggleFocus();
      return;
    }
    if (
      e.code === 'Space' &&
      !offline &&
      (!e.target.closest('button,a') ||
        e.target === $('#act') ||
        (playing && e.target.closest('#deskSwitch a')))
    ) {
      e.preventDefault();
      if (!e.repeat && !space) {
        space = true;
        begin();
      }
      return;
    }
    if (e.key === '+' || e.key === '=') zoom(1.2);
    if (e.key === '-') zoom(0.833);
    if (e.key.toLowerCase() === 'f' && !e.repeat) toggleFocus();
    if (e.key.toLowerCase() === 'r') reset();
    if (e.key.startsWith('Arrow') && e.target === $('#model')) {
      const [x, y] = {
        ArrowLeft: [-12, 0],
        ArrowRight: [12, 0],
        ArrowUp: [0, -12],
        ArrowDown: [0, 12],
      }[e.key] || [0, 0];
      e.preventDefault();
      if (e.shiftKey && mode === 'split') {
        pull = { id: selected, x: 6 * x, y: 6 * y };
        releasePart();
      } else viewer?.orbit(x, y);
      schedule();
    }
  });
  addEventListener('keyup', (e) => {
    if (e.code === 'Space' && space) {
      // After a touch the button can still be active. Space already fired on keydown.
      if (e.target === $('#act')) e.preventDefault();
      space = false;
      release();
    }
  });
  function cancelInput() {
    bench?.up(true);
    space = false;
    release();
    if (item.flywheel) scrub(motion.phase);
    releasePart();
    pointers.clear();
    drag = null;
    app.classList.remove('dragging');
  }
  addEventListener('blur', cancelInput);
  addEventListener('resize', schedule);
  addEventListener('hashchange', async () => {
    if (!single) {
      const fromPicker = browsing;
      await select(location.hash.slice(1));
      if (browsing) return;
      if (
        fromPicker &&
        !offline &&
        document.activeElement?.matches('.tile,#pickSearch,#pickRandom,body')
      )
        $('#model').focus({ preventScroll: true });
      if (compact.matches || playing) scrollTo(0, 0);
      if (playing && document.activeElement === $('#playOpen'))
        $('#model').focus({ preventScroll: true });
      else if (!playing && $('#playLinks')?.contains(document.activeElement))
        $('#model').focus({ preventScroll: true });
    }
  });
  addEventListener('dragover', (e) => e.preventDefault());
  addEventListener('drop', (e) => {
    e.preventDefault();
    openFile(e.dataTransfer.files[0]);
  });
  document.addEventListener('visibilitychange', () => {
    clock = 0;
    if (document.hidden) {
      cancelAnimationFrame(frame);
      frame = 0;
      cancelInput();
    } else schedule();
  });
  document.documentElement.lang = en ? 'en' : 'zh-CN';
  app.innerHTML = shell(t);
  library();
  bind();
  select(location.hash.slice(1));
  pref.addEventListener('change', labelAction);
  const layout = new ResizeObserver(schedule);
  layout.observe(app);
  layout.observe($('#model'));
  document.fonts?.ready.then(schedule);
})(globalThis);
