/* A quieter layout over the same geometry, motion and WebGL canvas. */
(function (scope) {
  'use strict';
  scope.InsideDesk = function (tools) {
    const { $, app, t, icon, make, resource, reset, savePicture } = tools;
    const collection = scope.InsideCollection(tools);
    const painter = scope.InsidePaint({ ...tools, collection });
    const tray = scope.InsideTray;
    const originals = Object.keys(tray);
    let ids, allIds, rendered;
    const shortcuts = '1234567890[]';
    const logbook = scope.InsideLogbook({
      ...tools,
      changePlayer() {
        tools.changePlayer();
        picker.history();
      },
      historyUpdated: () => picker.history(),
    });
    const picker = scope.InsidePicker({ ...tools, counts: logbook.counts });
    const symbol = `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m4 10 6-4h4l6 4-8 8zm6-4V3h4v3M4 10q8 3 16 0M12 18v2M6 19c-5 2 3 4 11 2 3-.8 3-2 1-2"/></svg>`;
    const palette = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M12 3a9 9 0 1 0 0 18c5 0-1-6 4-6h1q5 0 4-5A9 9 0 0 0 12 3Z"/><circle cx="7" cy="12" r=".7"/><circle cx="10" cy="8" r=".7"/><circle cx="15" cy="8" r=".7"/></svg>`;
    let back = 'all',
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
      return originals.map((id) => {
        const summary = scope.InsideManifest[id];
        return {
          name: t(...summary.name),
          motion: summary.motion,
          hydrate() {
            const raw = scope.InsideLoader.model(id);
            const data = t(true, false) ? raw : scope.InsideToyEnglish(id, raw);
            // fromData exposes the full editorial name and native model ID.
            const spec = fromData(data);
            return {
              ...spec,
              id,
              short: t(...tray[id].label),
              start: tray[id].start || 0,
              latin: t('桌上玩具', 'Desk toy'),
            };
          },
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
    const total = () => ids.length + (local ? 1 : 0);
    const jump = (at) => {
      location.hash = 'play-' + (ids[at] || 'local');
    };
    function step(by) {
      const pos = index < 0 ? ids.length : index;
      jump((pos + by + total()) % total());
    }
    const resize = new ResizeObserver(reveal);
    function bind() {
      ids = allIds = tools
        .catalogue()
        .filter((o) => o.id !== 'local')
        .map((o) => o.id);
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
      $('#boxOpen').onclick = () =>
        collection.show(app.classList.contains('browsing') ? null : active?.raw);
      $('#quietPlay').onclick = () => quiet(true);
      $('#leaveQuiet').onclick = () => {
        quiet(false);
        $('#quietPlay').focus({ preventScroll: true });
      };
      $('#deskReset').onclick = reset;
      $('#deskImage').onclick = savePicture;
      logbook.bind();
      painter.bind();
      picker.bind();
    }
    function sync(item, playing, offline) {
      active = item;
      if (!playing || offline) app.classList.remove('quiet');
      painter.sync(item);
      $('#toast').hidden = true;
      const shelf = $('#deskSwitch');
      if (item.id === 'local') local = item;
      if (!playing) {
        back = item.id === 'local' ? 'local' : 'inspect-' + item.id;
        $('#playOpen').href = '#play-' + item.id;
        return;
      }
      // Retain a chosen topic while playing. A direct shortcut outside it
      // still opens the requested model and restores the full strip.
      const group = picker.groupIds();
      ids = group?.includes(item.id) ? group : allIds;
      index = ids.indexOf(item.id);
      app.classList.toggle('desk-flat', offline);
      $('#mix').hidden = offline || !item.raw;
      const entry = tray[item.id];
      app.style.setProperty('--desk-bg', entry?.paper || picker.paper[item.id] || '#ecebe4');
      if (back !== (item.id === 'local' ? 'local' : 'inspect-' + item.id)) back = 'all';
      $('#playBack').href = '#' + back;
      $('#playBack').hidden = back === 'all';
      $('#inspect').href = item.id === 'local' ? '#local' : '#inspect-' + item.id;
      $('#number').textContent =
        index < 0
          ? 'JSON'
          : String(index + 1).padStart(2, '0') + ' / ' + String(ids.length).padStart(2, '0');
      $('#objectType').textContent =
        index < 0 ? t('本地模型', 'Local file') : t('桌上玩具', 'Desk toy');
      $('#intro').textContent = entry ? t(...entry.hint) : item.intro;
      logbook.sync(item, playing, offline);
      const focused = shelf.contains(document.activeElement);
      const links = local ? [...ids, 'local'] : ids;
      const keyset = links.join(' ');
      if (shelf.childElementCount !== links.length || rendered !== keyset) {
        rendered = keyset;
        const catalogue = new Map(tools.catalogue().map((o) => [o.id, o]));
        shelf.replaceChildren(
          ...links.map((key) => {
            const entry = catalogue.get(key);
            const a = make('a', '');
            a.href = '#play-' + key;
            a.title = entry.name;
            const label = key === 'local' ? t('我的', 'Mine') : entry.short;
            const pos = originals.indexOf(key);
            if (pos >= 0 && pos < shortcuts.length) {
              a.dataset.key = shortcuts[pos];
              a.setAttribute('aria-keyshortcuts', shortcuts[pos]);
              a.title += ' · ' + shortcuts[pos];
            }
            if (key === 'local') a.innerHTML = icon('file', 30);
            else {
              const img = new Image();
              img.alt = '';
              img.draggable = false;
              img.loading = 'lazy';
              img.src = resource(
                (scope.InsideAsset ? 'images/' : 'images/thumb/') +
                  (entry.toy ? 'play-' : '') +
                  key +
                  '.webp'
              );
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
      const pos = shortcuts.indexOf(e.key);
      if (pos >= 0 && originals[pos]) {
        location.hash = 'play-' + originals[pos];
        return true;
      }
      if (shelf.contains(e.target)) {
        const link = e.target.closest('a');
        const pos = link?.hash === '#play-local' ? ids.length : ids.indexOf(link?.hash.slice(6));
        if (pos < 0) return false;
        const keys = {
          ArrowLeft: (pos - 1 + total()) % total(),
          ArrowRight: (pos + 1) % total(),
          Home: 0,
          End: total() - 1,
        };
        if (Object.hasOwn(keys, e.key)) {
          e.preventDefault();
          jump(keys[e.key]);
          return true;
        }
      }
      return false;
    }
    return {
      toys,
      logbook,
      picker,
      browse(items) {
        if (painter.isOpen()) painter.close();
        back = 'all';
        app.classList.remove('quiet', 'playing');
        picker.open(items);
      },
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
