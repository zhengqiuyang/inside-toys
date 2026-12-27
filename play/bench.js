/* The public shelf has authored assembly notes. Imported drawings keep their own part notes. */
(function (scope) {
  'use strict';
  scope.InsideBench = function ({ $, app, t, icon, schedule, enter, leave, sound, reduced }) {
    const clamp = (n) => Math.max(0, Math.min(1, n));
    const pad = (n) => String(n).padStart(2, '0');
    let item,
      notes,
      steps,
      groups,
      index = null,
      poses,
      aim,
      grab,
      move,
      fraction = 0;
    const active = () => index !== null;
    const complete = () => active() && index === steps.length;
    function bind() {
      $('.eyebrow').insertAdjacentHTML(
        'beforeend',
        '<button id="assemble" hidden>' + icon('box', 16) + t('装回去', 'Assemble') + '</button>'
      );
      $('#heading').insertAdjacentHTML(
        'afterend',
        `
      <section id="kit" hidden>
        <div class="kitTop"><b id="buildCount"></b><button id="quitBuild">${t('退出组装', 'Exit assembly')}${icon('close', 15)}</button></div>
        <div id="buildTrack" aria-hidden="true"></div>
        <div aria-live="polite" aria-atomic="true"><h2 id="buildName"></h2><p id="buildNote"></p></div>
        <div class="buildActions"><button id="undoFit">${icon('left', 16)}${t('上一步', 'Back')}</button><button id="fit"></button></div>
      </section>`
      );
      $('.stage').insertAdjacentHTML(
        'beforeend',
        `
        <div id="fitGuide" aria-hidden="true" hidden><i id="fitLine"></i><i id="socket"></i><b id="handle"></b></div>
        <div id="fitHint" hidden></div>`
      );
      $('#assemble').onclick = start;
      $('#quitBuild').onclick = () => stop(true);
      $('#fit').onclick = next;
      $('#undoFit').onclick = back;
    }
    function show(o, play, flat) {
      item = o;
      notes = play ? null : scope.InsideLoader.guide(o.id)?.notes;
      $('#assemble').hidden = flat || !notes;
      if (!notes) return;
      $('#intro').textContent = t(...notes.why);
      steps = notes.steps.map(([ids, zh, en]) => ({ ids: ids.split(' '), text: t(zh, en) }));
      groups = new Map(steps.flatMap(({ ids }, i) => ids.map((id) => [id, i])));
      if (active()) display();
    }
    function start() {
      index = 0;
      poses = null;
      move = grab = aim = null;
      fraction = 0;
      enter();
      display();
      if (matchMedia('(pointer:coarse)').matches) $('#model').focus({ preventScroll: true });
      else $('#fit').focus({ preventScroll: true });
      scrollTo(0, 0);
      schedule();
    }
    function stop(restore = false) {
      if (!active()) return;
      index = grab = move = poses = aim = null;
      app.classList.remove('building');
      $('#kit').hidden = $('#fitGuide').hidden = $('#fitHint').hidden = true;
      if (restore) {
        leave();
        $('#assemble').focus({ preventScroll: true });
      }
    }
    function display() {
      const done = complete();
      const part = done ? item : item.parts.find((p) => p.id === steps[index].ids[0]);
      app.classList.add('building');
      $('#kit').hidden = false;
      $('#fitGuide').hidden = true;
      $('#fitHint').hidden = done;
      $('#fitHint').textContent = t(
        '把橙点拖进圆圈，或轻点橙点',
        'Drag the dot to the ring, or tap it'
      );
      $('#buildTrack').replaceChildren(
        ...steps.map((_, i) => {
          const bar = document.createElement('i');
          bar.className = i < index ? 'in' : i === index ? 'now' : '';
          return bar;
        })
      );
      $('#buildCount').textContent =
        (done ? t('已装好', 'Complete') : t('组装', 'Assembly')) +
        '  ' +
        pad(Math.min(index + 1, steps.length)) +
        ' / ' +
        pad(steps.length);
      $('#buildName').textContent = done ? t('装好了', 'All together') : part.name;
      $('#buildNote').textContent = done ? item.intro : steps[index].text;
      $('#undoFit').disabled = !index;
      $('#fit').innerHTML =
        (done ? t('试一试', 'Try it') : t('装上', 'Fit part')) + icon(done ? 'play' : 'right', 17);
      $('#kit').dataset.step = index;
      $('#kit').dataset.complete = done;
      schedule();
    }
    function shift(to, dir) {
      grab = null;
      move = { from: fraction, to, dir, time: 0 };
      schedule();
    }
    function next() {
      if (move || grab) return;
      if (complete()) {
        location.hash = 'play-' + item.id;
        return;
      }
      shift(1, 1);
    }
    function back() {
      if (move || grab || !index) return;
      index--;
      fraction = 1;
      display();
      shift(0, -1);
    }
    function tick(dt) {
      if (!move) return;
      const u = reduced() ? 1 : clamp((move.time += dt) / (move.dir ? 0.31 : 0.21));
      const v = 1 - (1 - u) ** 3;
      fraction = move.from + (move.to - move.from) * v;
      if (u < 1) return;
      const fitted = move.dir === 1;
      move = null;
      fraction = 0;
      if (fitted) {
        index++;
        aim = null;
        sound(complete());
        display();
      }
    }
    // Work in each part's own space. The two poses come from the model, so a
    // group keeps its real movement even when the camera turns mid-assembly.
    function pose(model, state) {
      const assembling = active();
      if (!assembling && (!notes || state.spread === 0 || state.spread === 1)) {
        model.update(state);
        return;
      }
      if (!assembling || !poses) {
        const base = assembling ? { phase: 0, cut: 0 } : state;
        model.update({ ...base, spread: 1 });
        const open = model.parts.map(({ group }) => [
          group.position.clone(),
          group.quaternion.clone(),
        ]);
        model.update({ ...base, spread: 0 });
        model.root.updateMatrixWorld(true);
        poses = model.parts.map(({ id, group, anchor }, i) => ({
          group,
          id,
          which: groups.get(id),
          home: group.position.clone(),
          rest: group.quaternion.clone(),
          end: open[i][0],
          turn: open[i][1],
          target: anchor.getWorldPosition(group.position.clone()),
        }));
      }
      for (const p of poses) {
        // On opening, the last group fitted comes off first.
        const delay = 0.46 * (1 - p.which / (steps.length - 1));
        const u = clamp((state.spread - delay) / 0.54);
        const amount = assembling
          ? p.which < index
            ? 0
            : p.which === index
              ? 1 - fraction
              : 1
          : u * u * (3 - 2 * u);
        p.group.position.lerpVectors(p.home, p.end, amount);
        p.group.quaternion.copy(p.rest).slerp(p.turn, amount);
      }
      if (!assembling) poses = null;
    }
    function guide(anchor, cam, w, h) {
      if (!active() || complete()) return;
      // A part moving along the viewing axis may barely move on screen.
      // Prefer a visible partner in the same step. Keep it fixed during the drag.
      const ids = grab ? [grab.id] : steps[index].ids;
      let best = null;
      for (const id of ids) {
        const here = anchor(id);
        if (!here) continue;
        const [x, y] = here,
          to = poses
            .find((p) => p.id === id)
            .target.clone()
            .project(cam);
        const dx = ((to.x + 1) * w) / 2 - x,
          dy = ((1 - to.y) * h) / 2 - y,
          len = Math.hypot(dx, dy);
        const margin = Math.min(x, w - x, y, h - y);
        const score = margin >= 20 ? len : -1 + margin;
        if (!best || score > best.score) best = { id, x, y, dx, dy, len, score };
        if (score >= 32) break;
      }
      aim = best;
      if (!aim) {
        $('#fitGuide').hidden = true;
        return;
      }
      const { x, y, dx, dy, len } = aim,
        tx = x + dx,
        ty = y + dy;
      const root = $('#fitGuide');
      root.hidden = false;
      root.style.setProperty('--fx', x + 'px');
      root.style.setProperty('--fy', y + 'px');
      root.style.setProperty('--tx', tx + 'px');
      root.style.setProperty('--ty', ty + 'px');
      $('#fitLine').style.width = len + 'px';
      $('#fitLine').style.transform = 'rotate(' + Math.atan2(ty - y, tx - x) + 'rad)';
      $('#handle').textContent = index + 1;
      root.classList.toggle('close', len < 23);
      if (!grab && !move)
        $('#fitHint').textContent =
          len < 32
            ? t('轻点橙点装上零件', 'Tap the dot to fit the part')
            : t('把橙点拖进圆圈，或轻点橙点', 'Drag the dot to the ring, or tap it');
    }
    function down(hit, x, y) {
      if (move || !aim || complete()) return false;
      if (!steps[index].ids.includes(hit) && Math.hypot(x - aim.x, y - aim.y) > 27) return false;
      grab = { ...aim, x, y, moved: false };
      return true;
    }
    function drag(x, y) {
      if (!grab) return;
      const dx = x - grab.x,
        dy = y - grab.y;
      if (Math.hypot(dx, dy) > 5) grab.moved = true;
      fraction = clamp((dx * grab.dx + dy * grab.dy) / Math.max(1, grab.len ** 2));
      schedule();
    }
    function up(cancel) {
      if (!grab) return;
      if (!cancel && (!grab.moved || grab.len < 25 || fraction > 0.68)) shift(1, 1);
      else shift(0, 0);
    }
    return {
      bind,
      show,
      stop,
      active,
      down,
      drag,
      up,
      next,
      back,
      tick,
      guide,
      pose,
      get moving() {
        return !!move;
      },
      get done() {
        return complete();
      },
    };
  };
})(window);
