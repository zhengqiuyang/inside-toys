/* A quieter layout over the same geometry, motion and WebGL canvas. */
(function (scope) {
  'use strict';
  scope.InsideDesk = function (tools) {
    const { $, app, t, icon, make, resource, reset, savePicture } = tools;
    const painter = scope.InsidePaint(tools);
    const ids = ['bird', 'wheel', 'bell', 'clothespin'];
    const models = JSON.parse(JSON.stringify({ ...scope.InsideToys, clothespin: scope.InsideClip }));
    const short = () => [
      t('点头鸟', 'Bird'),
      t('摩天轮', 'Wheel'),
      t('前台铃', 'Bell'),
      t('晾衣夹', 'Clip'),
    ];
    const notes = () => [
      t('转一圈，鸟嘴就啄一下蘑菇。', 'One turn, one tap on the mushroom.'),
      t('摇慢一点，看看红色吊舱的椅背。', 'Crank slowly. Watch the seat in the red cabin.'),
      t('按住铃顶，松手等它弹回来。', 'Press the top and let it spring back.'),
      t('捏住右边，左边就松开了。', 'Squeeze on the right to open the jaws.'),
    ];
    const paints = ['#efe8da', '#e3ecec', '#e4e9e0', '#f3e8dc'];
    const symbol = `<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="m4 10 6-4h4l6 4-8 8zm6-4V3h4v3M4 10q8 3 16 0M12 18v2M6 19c-5 2 3 4 11 2 3-.8 3-2 1-2"/></svg>`;
    const palette = `<svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65"><path d="M12 3a9 9 0 1 0 0 18c5 0-1-6 4-6h1q5 0 4-5A9 9 0 0 0 12 3Z"/><circle cx="7" cy="12" r=".7"/><circle cx="10" cy="8" r=".7"/><circle cx="15" cy="8" r=".7"/></svg>`;
    let back = 'pen',
      last = 'bird',
      index = 0,
      local = null;
    function toys(fromData) {
      return ids.map((id, i) => {
        const data = t(true, false) ? models[id] : scope.InsideToyEnglish(id, models[id]);
        return {
          ...fromData(data),
          id,
          toy: true,
          short: short()[i],
          latin: t('桌上玩具', 'Desk toy'),
        };
      });
    }
    function bind() {
      const label = t('随手玩', 'Play');
      $('.tools').insertAdjacentHTML(
        'afterbegin',
        `
        <a id="playOpen" href="#play-bird" aria-label="${label}" title="${label}">${symbol}<span>${label}</span></a>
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
        <div class="desk-detail" id="deskBar" role="region" aria-label="${t('玩具与视角', 'Toys and view')}">
          <div id="deskSwitch" role="group" aria-label="${t('选择玩具', 'Choose a toy')}"></div>
          <div class="deskShots">
            <button id="deskReset" aria-label="${t('视角复位', 'Reset view')}" title="${t('视角复位', 'Reset view')}">${icon('reset', 19)}</button>
            <button id="deskImage" aria-label="${t('保存透明 PNG', 'Save transparent PNG')}" title="${t('保存透明 PNG', 'Save transparent PNG')}">${icon('camera', 20)}</button>
          </div>
          <div id="deskHint">${icon('orbit', 18)}${t('拖空白处换角度', 'Drag outside to orbit')}</div>
        </div>`
      );
      $('#deskReset').onclick = reset;
      $('#deskImage').onclick = savePicture;
      painter.bind();
    }
    function sync(item, playing, offline) {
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
      app.style.setProperty('--desk-bg', paints[index] || '#ecebe4');
      $('#playBack').href = '#' + back;
      $('#inspect').href = '#' + item.id;
      $('#number').textContent = index < 0 ? 'JSON' : '0' + (index + 1) + ' / 04';
      $('#objectType').textContent =
        index < 0 ? t('本地模型', 'Local file') : t('桌上玩具', 'Desk toy');
      $('#intro').textContent = notes()[index] || item.intro;
      const focused = shelf.contains(document.activeElement);
      shelf.replaceChildren();
      const links = local ? [...ids, 'local'] : ids;
      for (const [i, key] of links.entries()) {
        const a = make('a', '');
        a.href = '#play-' + key;
        if (key === item.id) a.setAttribute('aria-current', 'page');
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
        a.append(make('span', short()[i] || t('我的', 'Mine')));
        shelf.append(a);
      }
      if (focused) shelf.querySelector('[aria-current]')?.focus({ preventScroll: true });
    }
    function key(e) {
      if (e.key === 'Escape') {
        if (painter.isOpen()) painter.close();
        else $('#playBack').click();
        return true;
      }
      if (e.target.matches('input,select') || painter.isOpen()) return false;
      if (/^[1-5]$/.test(e.key)) {
        $('#deskSwitch').children[Number(e.key) - 1]?.click();
        return true;
      }
      if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && $('#deskSwitch').contains(e.target)) {
        const links = $('#deskSwitch').children;
        const pos = Array.from(links).indexOf(e.target.closest('a'));
        e.preventDefault();
        links[(pos + (e.key === 'ArrowLeft' ? -1 : 1) + links.length) % links.length].click();
        return true;
      }
      return false;
    }
    return {
      toys,
      bind,
      sync,
      key,
      pick: painter.pick,
      get choosing() {
        return painter.isOpen();
      },
    };
  };
})(globalThis);
