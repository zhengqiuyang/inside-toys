/* The history view uses the catalogue's existing links and still images. */
(function (scope) {
  'use strict';
  scope.InsideLogbook = function ({
    $,
    t,
    icon,
    dialog,
    make,
    resource,
    catalogue,
    changePlayer,
    historyUpdated,
  }) {
    const objects = () => catalogue().filter((o) => o.id !== 'local');
    let store;
    try {
      store = scope.localStorage;
    } catch {}
    let records, current;
    const label = () => t('我的记录', 'My stats');
    const number = (n) => n.toLocaleString(t('zh-CN', 'en-US'));
    function stat(n) {
      const link = $('#recordHere');
      if (!link) return;
      link.textContent = records.paused
        ? t('记录已暂停', 'Paused')
        : t(
            (current?.mallet ? '敲了 ' : '玩了 ') + number(n) + ' 次',
            number(n) + (n === 1 ? ' play' : ' plays')
          );
      link.title = label();
    }
    function sync(item, playing, offline) {
      current = item;
      if (!playing || offline || item.id === 'local') return;
      const link = make('button', '');
      link.id = 'recordHere';
      link.type = 'button';
      link.onclick = show;
      $('#objectType').replaceChildren(link);
      stat(records.read().counts[item.id] || 0);
    }
    function hit(id) {
      const n = records?.hit(id);
      if (n && current?.id === id) stat(n);
    }
    function bind() {
      if (!records)
        records = scope.InsideRecords(
          store,
          objects().map((o) => o.id)
        );
      const btn = make('button', '');
      btn.id = 'recordOpen';
      btn.title = label();
      btn.setAttribute('aria-label', label());
      btn.innerHTML =
        '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M3 20h18M5 15V9m7 6V4m7 11v-5"/></svg>';
      btn.append(make('span', label()));
      btn.onclick = show;
      $('#boxOpen').before(btn);
    }
    function show() {
      records.refresh();
      const c = dialog(label());
      const body = make('div', '', 'logbook');
      c.append(body);
      const { slot, counts, total, distinct } = records.read();
      const toys = objects();
      const player = (i) => t('玩家 ' + (i + 1), 'Player ' + (i + 1));
      const tabs = make('div', '', 'logPlayers');
      tabs.setAttribute('role', 'group');
      tabs.setAttribute('aria-label', t('切换玩家', 'Switch player'));
      for (let i = 0; i < 4; i++) {
        const b = make('button', player(i));
        b.type = 'button';
        b.dataset.player = i;
        b.setAttribute('aria-pressed', String(i === slot));
        b.onclick = () => {
          if (i !== slot) {
            records.select(i);
            changePlayer();
            show();
            $('[data-player="' + i + '"]').focus();
          }
        };
        tabs.append(b);
      }
      const stats = make('div', '', 'logSummary');
      for (const [key, n, title] of [
        ['total', total, t('动手次数', 'Plays')],
        ['distinct', distinct, t('玩过几件', 'Toys tried')],
        ['wood', counts.mokugyo || 0, t('敲木鱼', 'Knocks')],
      ]) {
        const field = make('div', ''),
          count = make('strong', number(n));
        count.dataset.stat = key;
        field.append(count, make('span', title));
        stats.append(field);
      }
      body.append(tabs, stats);
      if (current) stat(counts[current.id] || 0);
      const desc = make(
        'p',
        records.saved
          ? t(
              '记录只存在这个浏览器里。共用设备时，先选自己的玩家编号。',
              'Saved in this browser. Pick your player number on a shared device.'
            )
          : t(
              '浏览器无法保存记录，关闭或刷新页面后会丢失。',
              'Storage is unavailable. These plays last until you reload or close the page.'
            ),
        'logNotice'
      );
      if (!records.saved) desc.classList.add('warning');
      const actions = make('div', '', 'logButtons');
      const pause = make(
        'button',
        records.paused ? t('继续记录', 'Resume tracking') : t('暂停记录', 'Pause tracking')
      );
      pause.id = 'pauseRecord';
      pause.type = 'button';
      pause.onclick = () => {
        records.pause(!records.paused);
        show();
        $('#pauseRecord').focus();
      };
      const clear = make('button', t('清空本玩家记录', 'Clear this player'));
      clear.id = 'clearRecord';
      clear.type = 'button';
      clear.disabled = !total;
      clear.onclick = () => {
        const question = make(
          'span',
          t('清空' + player(slot) + '的记录？', 'Clear ' + player(slot) + '?')
        );
        const ok = make('button', t('清空', 'Clear'));
        ok.id = 'confirmClear';
        ok.type = 'button';
        const cancel = make('button', t('取消', 'Cancel'));
        cancel.type = 'button';
        cancel.onclick = () => {
          actions.replaceChildren(pause, clear);
          clear.focus();
        };
        ok.onclick = () => {
          records.clear();
          changePlayer();
          show();
        };
        actions.replaceChildren(question, cancel, ok);
        cancel.focus();
      };
      actions.append(pause, clear);
      body.append(desc, actions);
      const played = toys.filter((o) => counts[o.id]).sort((a, b) => counts[b.id] - counts[a.id]);
      if (!played.length)
        body.append(
          make(
            'p',
            records.paused
              ? t('记录已暂停。', 'Tracking is paused.')
              : t(
                  '试着敲一下木鱼，第一笔记录就有了。',
                  'Tap the wooden fish to log your first play.'
                ),
            'logEmpty'
          )
        );
      for (const o of played) {
        const link = make('a', '', 'logToy'),
          img = new Image();
        link.href = '#play-' + o.id;
        link.onclick = () => $('dialog').close();
        img.alt = '';
        img.loading = 'lazy';
        img.src = resource(
          (scope.InsideAsset ? 'images/' : 'images/thumb/') + (o.toy ? 'play-' : '') + o.id + '.webp'
        );
        const count = make('b', t(number(counts[o.id]) + ' 次', number(counts[o.id])));
        const text = make('span', o.name);
        text.style.setProperty('--part', (100 * counts[o.id]) / counts[played[0].id] + '%');
        link.append(img, text, count);
        link.insertAdjacentHTML('beforeend', icon('right', 15));
        body.append(link);
      }
      body.append(
        make(
          'p',
          t(
            '手动按一次、拨一次或拖一次，记一次。划过一排泡泡，每颗各算一次。循环播放和转动视角不计入。',
            'Each press, turn or drag counts once. Each bubble or lever in a swipe counts separately. Loops and camera moves do not count.'
          ),
          'logFoot'
        )
      );
    }
    addEventListener('pagehide', () => records?.flush());
    function refresh() {
      if (!records) return;
      records.refresh();
      if (current) stat(records.read().counts[current.id] || 0);
      historyUpdated?.();
    }
    addEventListener('storage', (e) => {
      if (!e.key || e.key.startsWith('inside.play.v1.')) refresh();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) records?.flush();
      else refresh();
    });
    return { bind, sync, hit, counts: () => records?.read().counts ?? {} };
  };
})(globalThis);
