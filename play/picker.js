/* A lightweight shelf. Only the chosen object gets a WebGL stage. */
(function (scope) {
  'use strict';
  const grid =
    '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><rect x="2" y="2" width="6" height="6" rx="1.2"/><rect x="12" y="2" width="6" height="6" rx="1.2"/><rect x="2" y="12" width="6" height="6" rx="1.2"/><rect x="12" y="12" width="6" height="6" rx="1.2"/></svg>';
  const star =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" aria-hidden="true"><path d="m12 2.5 3.1 6.2 6.9 1-5 4.9 1.2 6.9-6.2-3.2-6.2 3.2L7 14.6l-5-4.9 6.9-1Z"/></svg>';
  const clock =
    '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10a9 9 0 1 1 2 8M3 4v6h6M12 7v5l3 2"/></svg>';
  const die =
    '<svg viewBox="0 0 132 118" aria-hidden="true"><g transform="translate(66 60) rotate(12)"><path d="M-45-23q0-5 5-7l35-16q5-2 10 0l35 16q5 2 5 7v44q0 5-5 7L5 45q-5 2-10 0l-35-17q-5-2-5-7Z" fill="#fffdf0"/><path d="M0-3v49l5-1 35-17q5-2 5-7v-44Z" fill="#e4c594"/><path d="M0-3v49l-5-1-35-17q-5-2-5-7v-44Z" fill="#f8e5bd"/><ellipse cy="-25" rx="9" ry="5" fill="#eb4619"/><g fill="#352e2a" transform="skewY(26)"><ellipse cx="-34" cy="9" rx="4.3" ry="5"/><ellipse cx="-12" cy="33" rx="4.3" ry="5"/></g><g fill="#352e2a" transform="skewY(-26)"><ellipse cx="11" cy="9" rx="4" ry="5"/><ellipse cx="22" cy="21" rx="4" ry="5"/><ellipse cx="33" cy="33" rx="4" ry="5"/></g></g></svg>';
  const { order, fresh, topics = [] } = scope.InsideCatalog;
  const paper = Object.fromEntries(
    Object.entries(scope.InsideManifest)
      .filter(([, info]) => info.paper)
      .map(([id, info]) => [id, info.paper])
  );
  function category(o) {
    if (o.motion === 'slide') return 'flip';
    if (['switches', 'fan', 'rocker', 'iris', 'joystick', 'tape', 'roly'].includes(o.id))
      return 'flip';
    if (o.motion === 'turn' || ['dial', 'lipstick'].includes(o.id)) return 'turn';
    return 'press';
  }
  function read(key) {
    try {
      const value = JSON.parse(localStorage.getItem('inside.' + key));
      if (Array.isArray(value))
        return value
          .filter((v) => typeof v === 'string')
          .slice(0, key === 'stars' ? order.length : 12);
    } catch {}
    return [];
  }
  function write(key, data) {
    try {
      localStorage.setItem('inside.' + key, JSON.stringify(data));
    } catch {}
  }
  scope.InsidePicker = function ({ $, t, app, resource, make, icon, counts = () => ({}) }) {
    let focusSearch = false;
    const batch = 80;
    let limit = batch,
      more,
      index = new Map(),
      names = new Map();
    const groups = topics.map(({ name, items }) => ({ name, ids: new Set(items) }));
    let mode = 'all',
      query = '',
      all = [],
      cards = [],
      recent = read('recent'),
      last = '',
      scroll = 0;
    const stars = new Set(read('stars'));
    const normalize = (s) => s.trim().normalize('NFKC').toLowerCase().replace(/\s/g, '');
    const buttons = () => [
      ['all', t('全部', 'All')],
      ['new', t('上新', 'New')],
      ['press', t('按一按', 'Press')],
      ['turn', t('转一转', 'Spin')],
      ['flip', t('拨一拨', 'Flip')],
      ['game', t('小游戏', 'Games')],
      ['stars', t('星标', 'Stars'), star],
      ['recent', t('最近', 'Recent'), clock],
    ];
    const href = (o) => '#play-' + o.id;
    function remember(o) {
      if (!o || o.id === 'local') return;
      last = href(o);
      if (recent[0] === o.id) return;
      recent = [o.id, ...recent.filter((k) => k !== o.id)].slice(0, 12);
      write('recent', recent);
    }
    function bind() {
      const label = t('选玩具', 'All toys');
      $('#brand').href = '#all';
      $('#brand').setAttribute('aria-label', t('拆开看，选玩具', 'Inside, all toys'));
      $('.tools').insertAdjacentHTML(
        'afterbegin',
        '<a href="#all" id="pickAll" aria-label="' +
          label +
          '" title="' +
          label +
          ' · G" aria-keyshortcuts="g">' +
          grid +
          '<span>' +
          label +
          '</span></a>'
      );
      const allToys = make('a', '');
      allToys.id = 'trayAll';
      allToys.href = '#all';
      allToys.title = label;
      allToys.innerHTML = grid;
      allToys.append(make('span', t('全部', 'All')));
      allToys.onclick = () => {
        mode = 'all';
        scroll = 0;
        limit = batch;
        query = $('#pickSearch').value = '';
      };
      $('.rack').prepend(allToys);
      const view = make('section', '', '');
      view.id = 'picker';
      view.setAttribute('aria-labelledby', 'pickTitle');
      view.innerHTML = `
    <div class="pickControls">
      <div class="pickIntro"><h2 id="pickTitle">${t('选玩具', 'Pick a toy')}</h2><small id="shelfTotal"></small>
      <button id="pickRandom" class="lucky" title="${t('随机玩一个', 'Surprise me')}" aria-label="${t('随机玩一个', 'Surprise me')}">${die}<span>${t('随机', 'Shuffle')}</span></button></div>
      <div id="pickTabs" role="group" aria-label="${t('筛选玩具', 'Filter toys')}"></div>
      <div class="pickFind">
      <svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.9"/><path d="m13 13 4 4"/></svg>
      <input type="search" id="pickSearch" autocomplete="off" maxlength="60" placeholder="${t('搜玩具', 'Search')}" aria-label="${t('搜索玩具', 'Search toys')}"><kbd>/</kbd>
      <select id="pickTopic" aria-label="${t('按主题选玩具', 'Browse by topic')}"></select></div>
    </div>
    <div id="pickGrid"></div>
    <div id="pickPages" hidden><button id="pickNext">${t('再看一组', 'Show more')}</button></div>
    <div id="pickEmpty" hidden><p></p><button>${t('查看全部', 'Show all')}</button></div>
    <div class="pickFoot"><span id="pickCount" role="status"></span><span>${t('星标和最近玩过的记录保存在这个浏览器。', 'Stars and recent toys stay in this browser.')}</span></div>`;
      app.append(view);
      const tabs = $('#pickTabs'),
        select = $('#pickTopic');
      const filter = (id) => {
        mode = id;
        limit = batch;
        query = $('#pickSearch').value = '';
        window.scrollTo(0, 0);
        draw();
      };
      select.add(new Option(t('主题', 'Topics'), 'all'));
      select.add(new Option(t('没玩过', 'Unplayed'), 'unplayed'));
      groups.forEach(({ name }, i) => select.add(new Option(t(...name), 'topic-' + i)));
      select.hidden = !groups.length;
      select.onchange = () => filter(select.value);
      for (const [id, name, symbol] of buttons()) {
        const b = make('button', '');
        b.dataset.group = id;
        if (symbol) b.innerHTML = symbol;
        b.append(make('span', name));
        b.onclick = () => filter(id);
        tabs.append(b);
      }
      $('#pickSearch').value = query;
      $('#pickSearch').oninput = (e) => {
        query = e.target.value;
        if (query) mode = 'all';
        limit = batch;
        window.scrollTo(0, 0);
        draw();
      };
      more?.disconnect();
      const append = () => {
        if (limit >= cards.length || !app.classList.contains('browsing')) return;
        const first = limit;
        limit += batch;
        draw(first);
      };
      $('#pickNext').onclick = () => {
        const first = limit;
        append();
        $('#pickGrid').children[first]?.querySelector('.tile').focus();
      };
      if (scope.IntersectionObserver) {
        more = new IntersectionObserver(
          ([entry]) => {
            if (entry.isIntersecting) append();
          },
          { rootMargin: '220px' }
        );
        more.observe($('#pickPages'));
      }
      $('#pickEmpty button').onclick = () => {
        $('#pickTabs button').click();
        $('#pickTabs button').focus();
      };
    }
    function draw(offset = 0) {
      const normalized = normalize(query);
      if (!offset) {
        const group = mode.startsWith('topic-') ? groups[Number(mode.slice(6))] : null;
        const unseen = mode === 'unplayed';
        const played = unseen ? counts() : null;
        $('#pickTopic').value = group || unseen ? mode : 'all';
        cards = all.filter((o) => {
          if (unseen) return !played[o.id];
          if (group) return group.ids.has(o.id);
          if (normalized && !index.get(o.id).includes(normalized)) return false;
          return (
            mode === 'all' ||
            mode === category(o) ||
            (mode === 'new' && fresh.includes(o.id)) ||
            (mode === 'game' && scope.InsideRounds.supports(o.id)) ||
            (mode === 'stars' && stars.has(o.id)) ||
            (mode === 'recent' && recent.includes(o.id))
          );
        });
        if (normalized) {
          const score = ({ id }) => {
            const terms = names.get(id);
            if (normalize(id) === normalized) return 0;
            if (terms.includes(normalized)) return 1;
            let best = Number.MAX_SAFE_INTEGER;
            for (const term of terms) {
              if (!term.includes(normalized)) continue;
              // Short names beat longer titles that mention the same object.
              best = Math.min(best, 2 + term.length * 2 + (term.startsWith(normalized) ? 0 : 1));
            }
            return best;
          };
          cards.sort((a, b) => score(a) - score(b));
        }
        if (mode === 'recent') cards.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
        for (const btn of $('#pickTabs').children)
          btn.setAttribute('aria-pressed', String(btn.dataset.group === mode));
      }
      const frag = document.createDocumentFragment();
      const shown = cards.slice(offset, limit);
      $('#pickPages').hidden = cards.length <= limit;
      $('#shelfTotal').textContent = cards.length;
      shown.forEach((o, i) => {
        const id = o.id,
          entry = scope.InsideTray[id];
        const card = make('div', '', 'sample');
        card.style.setProperty('--tint', entry?.paper || paper[id] || '#e9ebe7');
        const tile = make('a', '', 'tile');
        tile.href = href(o);
        tile.title = o.name;
        tile.dataset.id = id;
        const image = new Image();
        image.alt = '';
        image.draggable = false;
        image.loading = 'lazy';
        image.src = resource(
          (scope.InsideAsset ? 'images/' : 'images/thumb/') + (o.toy ? 'play-' : '') + id + '.webp'
        );
        tile.append(image, make('span', t(o.name.length > 6 ? o.short : o.name, o.name), 'tileName'));
        if (id === 'mokugyo') tile.append(make('small', t('敲一敲', 'TAP'), 'newToy'));
        const mark = make('button', '', 'saveStar');
        mark.innerHTML = star;
        const sync = () => {
          const on = stars.has(id);
          mark.setAttribute('aria-pressed', String(on));
          mark.title = t(on ? '取消星标' : '加星标', on ? 'Unstar' : 'Star') + ' · ' + o.name;
          mark.setAttribute('aria-label', mark.title);
        };
        sync();
        mark.onclick = () => {
          if (stars.has(id)) stars.delete(id);
          else stars.add(id);
          write('stars', [...stars]);
          sync();
          if (mode === 'stars') {
            draw();
            const next = $('#pickGrid').children[Math.min(cards.length - 1, offset + i)];
            (next?.querySelector('.saveStar') || $('#pickEmpty button')).focus({
              preventScroll: true,
            });
          }
        };
        card.append(tile, mark);
        frag.append(card);
      });
      const random = $('#pickRandom');
      random.disabled = !cards.length;
      random.onclick = () => {
        const other = cards.filter((o) => href(o) !== last);
        const unseen = other.filter((o) => !recent.includes(o.id));
        const pool = unseen.length ? unseen : other.length ? other : cards;
        if (pool.length) location.hash = href(pool[Math.floor(Math.random() * pool.length)]);
      };
      const shelf = $('#pickGrid');
      if (offset) shelf.append(frag);
      else shelf.replaceChildren(frag);
      $('#pickCount').textContent = t(
        cards.length + ' 件玩具',
        cards.length + (cards.length === 1 ? ' toy' : ' toys')
      );
      $('#pickEmpty').hidden = cards.length > 0;
      $('#pickEmpty p').textContent = normalized
        ? t('没有找到，试试别的名字。', 'No matches. Try another name.')
        : mode === 'unplayed'
          ? t('这位玩家已经全部玩过了。', 'This player has tried every toy.')
          : mode === 'stars'
            ? t('点玩具右上角的星星，下次来这里找。', 'Star a toy to find it here.')
            : t('玩过的玩具会排在这里。', 'Toys you open will appear here.');
    }
    function open(items) {
      app.classList.add('browsing');
      document.title = t('拆开看 · 选玩具', 'Inside · Pick a toy');
      all = items.filter((o) => o.id !== 'local');
      names.clear();
      index = new Map(
        all.map((o) => {
          const info = scope.InsideManifest[o.id];
          names.set(
            o.id,
            [o.id, o.name, o.short, ...(info?.name || []), ...(scope.InsideTray[o.id]?.label || [])]
              .filter(Boolean)
              .map(normalize)
          );
          return [
            o.id,
            normalize(
              [
                o.id,
                o.name,
                o.short,
                info?.keywords,
                ...(info?.name || []),
                ...(scope.InsideTray[o.id]?.label || []),
              ].join(' ')
            ),
          ];
        })
      );
      draw();
      window.scrollTo(0, scroll);
      if (focusSearch) {
        focusSearch = false;
        $('#pickSearch').focus();
      }
    }
    function leave() {
      if (!app.classList.contains('browsing')) return;
      scroll = window.scrollY;
      app.classList.remove('browsing');
      window.scrollTo(0, 0);
    }
    function key(e) {
      const browsing = app.classList.contains('browsing');
      if (browsing && e.target === $('#pickTopic')) return true;
      if (!browsing && e.target.matches('input,select')) return false;
      if (e.key === '/' && e.target !== $('#pickSearch')) {
        e.preventDefault();
        if (!browsing) {
          focusSearch = true;
          location.hash = 'all';
        } else $('#pickSearch').focus();
        return true;
      }
      if (!browsing && e.key.toLowerCase() === 'g') {
        location.hash = 'all';
        return true;
      }
      if (!browsing) return false;
      if (e.key === 'Escape') {
        e.preventDefault();
        if (query) {
          query = $('#pickSearch').value = '';
          draw();
        } else if (mode !== 'all') $('#pickTabs button').click();
        else if (last) location.hash = last;
        else $('#pickSearch').blur();
      }
      if (e.target === $('#pickSearch') && e.key === 'Enter' && cards.length && !e.isComposing) {
        e.preventDefault();
        location.hash = href(cards[0]);
      }
      if (e.target !== $('#pickSearch') && e.key.startsWith('Arrow') && e.target.matches('.tile')) {
        const list = Array.from($('#pickGrid').querySelectorAll('.tile'));
        const cols = getComputedStyle($('#pickGrid')).gridTemplateColumns.split(' ').length;
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: cols, ArrowUp: -cols }[e.key];
        const target = list.indexOf(e.target) + offset;
        if (target >= limit && target < cards.length) {
          const start = limit;
          limit += batch;
          draw(start);
        }
        const next = $('#pickGrid').children[target]?.querySelector('.tile');
        if (next) {
          e.preventDefault();
          next.focus();
        }
      }
      return true;
    }
    // One order for the shelf, the play strip, numbering and the exploded views.
    const rank = new Map(order.map((id, i) => [id, i]));
    const compare = (a, b) => (rank.get(a.id) ?? order.length) - (rank.get(b.id) ?? order.length);
    function history() {
      if (mode === 'unplayed' && app.classList.contains('browsing')) draw();
    }
    function groupIds() {
      return mode.startsWith('topic-') ? cards.map((o) => o.id) : null;
    }
    return { bind, open, leave, key, remember, compare, paper, history, groupIds };
  };
})(globalThis);
