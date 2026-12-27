/* A quieter layout over the same geometry, motion and WebGL canvas. */
(function (scope) {
  'use strict';
  scope.InsideDesk = function (tools) {
    const { $, app, t, icon, make, resource, reset, savePicture } = tools;
    const collection = scope.InsideCollection(tools);
    const painter = scope.InsidePaint({ ...tools, collection });
    const tray = scope.InsideTray;
    const ids = Object.keys(tray);
    const models = JSON.parse(JSON.stringify({ ...scope.InsideToys, clothespin: scope.InsideClip }));
    const symbol = `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m4 10 6-4h4l6 4-8 8zm6-4V3h4v3M4 10q8 3 16 0M12 18v2M6 19c-5 2 3 4 11 2 3-.8 3-2 1-2"/></svg>`;
    const palette = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M12 3a9 9 0 1 0 0 18c5 0-1-6 4-6h1q5 0 4-5A9 9 0 0 0 12 3Z"/><circle cx="7" cy="12" r=".7"/><circle cx="10" cy="8" r=".7"/><circle cx="15" cy="8" r=".7"/></svg>`;
    let back = 'pen',
      last = 'bird',
      index = 0,
      local = null,
      active = null;
    function quiet(on = !app.classList.contains('quiet')) {
      if (painter.isOpen() || (on && app.classList.contains('desk-flat'))) return;
      app.classList.toggle('quiet', on);
      if (on) $('#model').focus({ preventScroll: true });
      tools.schedule();
    }
    function toys(fromData) {
      return ids.map((id) => {
        const data = t(true, false) ? models[id] : scope.InsideToyEnglish(id, models[id]);
        return {
          ...fromData(data),
          id,
          toy: true,
          short: t(...tray[id].label),
          start: tray[id].start || 0,
          latin: t('桌上玩具', 'Desk toy'),
        };
      });
    }
    function reveal() {
      const shelf = $('#deskSwitch');
      const current = shelf?.querySelector('[aria-current]');
      if (!current || !shelf.clientWidth) return;
      const delta = current.getBoundingClientRect().left - shelf.getBoundingClientRect().left;
      if (delta < 0 || delta + current.offsetWidth > shelf.clientWidth)
        shelf.scrollLeft += delta + (current.offsetWidth - shelf.clientWidth) / 2;
    }
    function step(by) {
      const shelf = $('#deskSwitch');
      const pos = Array.from(shelf.children).indexOf(shelf.querySelector('[aria-current]'));
      const count = shelf.children.length;
      if (count) shelf.children[(pos + by + count) % count].click();
    }
    const resize = new ResizeObserver(reveal);
    function bind() {
      const label = t('随手玩', 'Play');
      $('.tools').insertAdjacentHTML(
        'afterbegin',
        `
        <a id="playOpen" href="#play-bird" aria-label="${label}" title="${label}">${symbol}<span>${label}</span></a>
        <button id="boxOpen" class="desk-detail" aria-label="${t('玩具盒', 'Toy box')}" title="${t('玩具盒', 'Toy box')}">${icon('box', 19)}<span>${t('玩具盒', 'Toy box')}</span></button>
        <button id="quietPlay" class="desk-detail" aria-label="${t('沉浸模式', 'Immersive mode')}" title="${t('沉浸模式', 'Immersive mode')} · F">${icon('focus', 19)}</button>
        <a class="desk-detail" id="playBack" href="#pen" title="${t('退出随手玩', 'Leave Play')}" aria-label="${t('退出随手玩', 'Leave Play')}">${icon('close', 21)}</a>`
      );
      $('header').insertAdjacentHTML(
        'beforeend',
        `<div class="desk-detail" id="playFlag">${symbol}${label}</div>`
      );
      $('#heading').insertAdjacentHTML(
        'beforeend',
        `
        <div id="playLinks" class="desk-detail">
          <a id="inspect" href="#bird">${icon('spread', 16)}${t('看结构', 'Explode')}</a>
          <button id="mix">${palette}${t('配色', 'Paint')}</button>
        </div>`
      );
      app.insertAdjacentHTML(
        'beforeend',
        `
        <button id="leaveQuiet" aria-label="${t('退出沉浸模式', 'Leave immersive mode')}" title="Esc">${icon('exit', 20)}</button>
        <div class="desk-detail" id="deskBar" role="region" aria-label="${t('玩具与视角', 'Toys and view')}">
          <div class="rack">
            <button id="toyPrev" aria-label="${t('上一件', 'Previous toy')}">${icon('left', 20)}</button>
            <div id="deskSwitch" role="group" aria-label="${t('选择玩具', 'Choose a toy')}"></div>
            <button id="toyNext" aria-label="${t('下一件', 'Next toy')}">${icon('right', 20)}</button>
          </div>
          <div class="deskShots">
            <button id="deskReset" aria-label="${t('视角复位', 'Reset view')}" title="${t('视角复位', 'Reset view')}">${icon('reset', 19)}</button>
            <button id="deskImage" aria-label="${t('保存透明 PNG', 'Save transparent PNG')}" title="${t('保存透明 PNG', 'Save transparent PNG')}">${icon('camera', 20)}</button>
          </div>
          <div id="deskHint">${icon('orbit', 18)}${t('拖空白处换角度', 'Drag outside to orbit')}</div>
        </div>`
      );
      resize.disconnect();
      resize.observe($('#deskSwitch'));
      $('#toyPrev').onclick = () => step(-1);
      $('#toyNext').onclick = () => step(1);
      $('#boxOpen').onclick = () => collection.show(active?.raw);
      $('#quietPlay').onclick = () => quiet(true);
      $('#leaveQuiet').onclick = () => {
        quiet(false);
        $('#quietPlay').focus({ preventScroll: true });
      };
      $('#deskReset').onclick = reset;
      $('#deskImage').onclick = savePicture;
      painter.bind();
    }
    function sync(item, playing, offline) {
      active = item;
      if (!playing || offline) app.classList.remove('quiet');
      painter.sync(item);
      $('#toast').hidden = true;
      const shelf = $('#deskSwitch');
      if (item.id === 'local') local = item;
      if (!playing) {
        back = item.id;
        $('#playOpen').href = '#play-' + (item.raw ? item.id : last);
        return;
      }
      index = ids.indexOf(item.id);
      if (index >= 0) last = item.id;
      app.classList.toggle('desk-flat', offline);
      $('#mix').hidden = offline;
      const entry = tray[item.id];
      app.style.setProperty('--desk-bg', entry?.paper || '#ecebe4');
      $('#playBack').href = '#' + back;
      $('#inspect').href = '#' + item.id;
      $('#number').textContent =
        index < 0 ? 'JSON' : '0' + (index + 1) + ' / ' + String(ids.length).padStart(2, '0');
      $('#objectType').textContent =
        index < 0 ? t('本地模型', 'Local file') : t('桌上玩具', 'Desk toy');
      $('#intro').textContent = entry ? t(...entry.hint) : item.intro;
      const focused = shelf.contains(document.activeElement);
      const links = local ? [...ids, 'local'] : ids;
      if (shelf.childElementCount !== links.length) {
        shelf.replaceChildren(
          ...links.map((key, i) => {
            const a = make('a', '');
            a.href = '#play-' + key;
            const label = tray[key] ? t(...tray[key].label) : t('我的', 'Mine');
            if (i < 9) {
              a.dataset.key = String(i + 1);
              a.setAttribute('aria-keyshortcuts', String(i + 1));
              a.title = label + ' · ' + (i + 1);
            }
            if (key === 'local') {
              a.innerHTML = icon('file', 30);
              a.title = local.name;
            } else {
              const img = new Image();
              img.alt = '';
              img.draggable = false;
              img.src = resource('images/play-' + key + '.webp');
              a.append(img);
            }
            a.append(make('span', label));
            return a;
          })
        );
      }
      if (local) shelf.lastElementChild.title = local.name;
      shelf.querySelector('[aria-current]')?.removeAttribute('aria-current');
      const current = shelf.children[links.indexOf(item.id)];
      current.setAttribute('aria-current', 'page');
      if (focused) current.focus({ preventScroll: true });
      reveal();
    }
    function key(e) {
      if (e.key === 'Escape') {
        if (app.classList.contains('quiet')) quiet(false);
        else if (painter.isOpen()) painter.close();
        else $('#playBack').click();
        return true;
      }
      if (e.target.matches('input,select') || painter.isOpen()) return false;
      const shelf = $('#deskSwitch');
      if (/^[1-9]$/.test(e.key) && shelf.children[Number(e.key) - 1]) {
        shelf.children[Number(e.key) - 1].click();
        return true;
      }
      if (shelf.contains(e.target)) {
        const links = shelf.children;
        const pos = Array.from(links).indexOf(e.target.closest('a'));
        const keys = {
          ArrowLeft: (pos - 1 + links.length) % links.length,
          ArrowRight: (pos + 1) % links.length,
          Home: 0,
          End: links.length - 1,
        };
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault();
          links[keys[e.key]].click();
          return true;
        }
      }
      return false;
    }
    return {
      toys,
      bind,
      quiet,
      sync,
      key,
      pick: painter.pick,
      get choosing() {
        return painter.isOpen();
      },
    };
  };
})(globalThis);
