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
  const fresh = ['duck', 'lucky', 'drum', 'rocket', 'smash', 'jack', 'dancer', 'toaster', 'seesaw'];
  const order = [
    'mokugyo',
    'duck',
    'capsule',
    'lucky',
    'camera',
    'drum',
    'gears',
    'rocket',
    'roly',
    'joystick',
    'smash',
    'cradle',
    'switch',
    'hourglass',
    'pen',
    'jack',
    'stamp',
    'planet',
    'iris',
    'dancer',
    'lock',
    'rocker',
    'toaster',
    'lipstick',
    'scissors',
    'tape',
    'punch',
    'seesaw',
    'dial',
    'pinwheel',
    'switches',
    'pop',
    'bird',
    'counter',
    'wheel',
    'bell',
    'fan',
    'spinner',
    'binder',
    'clothespin',
  ];
  const paper = {
    pen: '#e6ebea',
    gears: '#e2e7ed',
    iris: '#e7e6ed',
    switch: '#f3e5de',
    rocker: '#eee8dc',
  };
  const terms = {
    duck: '鸭子 小黄鸭 弹簧 摇头 回弹 黄色 rubber duck bounce bobble bath',
    lucky: '猫咪 小猫 好运 招手 猫爪 福 lucky cat beckoning maneki neko',
    drum: '鼓 小鼓 鼓槌 毛毡 鼓皮 敲击 打击乐 震动 反弹 drum percussion mallet drumhead beat tap',
    rocket: '火箭 航天 飞船 太空 发射台 升空 气压 弹射 rocket space ship launch button piston',
    smash:
      '街机 红色 大按钮 按压 回弹 弹簧 闪电 按键 解压 arcade red push button spring switch smash',
    jack: '弹跳盒 惊喜盒 小熊 星星 魔术箱 玩偶 jack in the box bear surprise pop up',
    dancer: '八音盒 舞者 音乐盒 舞偶 芭蕾 钥匙 旋转 clockwork ballet dancer music box gear',
    toaster:
      '吐司 面包机 烤面包 早饭 早餐 弹簧 跳起 厨房 烤箱 多士炉 toast toaster bread breakfast pop-up lever',
    seesaw: '小马 木马 摇摇马 跷跷板 独角兽 马戏团 杠杆 seesaw rocking pony unicorn circus lever',
    pen: '笔芯 自动笔 按压笔 ballpoint biro',
    gears: '星星齿轮 齿轮箱 变速器 gear train',
    switch: '红轴 机械轴 keyboard switch',
    iris: '光圈叶片 aperture diaphragm',
    rocker: '电源按钮 rocker switch',
    mokugyo: '解压 木鱼 敲敲 打击 连敲 空格 功德 木槌 wooden fish percussion temple block fidget',
    capsule: '扭蛋机 糖果机 盲盒 gacha gumball',
    camera: '复古相机 快门 camera shutter',
    joystick: '街机游戏机 手柄 摇杆 joystick arcade',
    roly: '熊猫 tumbler panda wobble',
    stamp: '盖章 星星 印章 stamp',
    punch: '打洞 打孔机 hole punch',
    hourglass: '时间 计时器 沙子 sand timer',
    tape: '尺子 拉一拉 卷簧 retract',
    lipstick: '口红 唇膏',
    scissors: '剪纸 剪子',
    planet: '太阳系 行星 地球 月亮 solar system moon',
    cradle: '碰撞 小球 牛顿摆 牛顿球 balance balls',
    lock: '锁头 开锁 解锁 padlock',
    counter: '数字 tally',
    pop: '泡泡 pop it',
    bell: '铃铛 hotel',
    pinwheel: '风扇 windmill',
    binder: '文件夹',
    switches: 'switch bank',
    dial: '电话 复古 phone',
    bird: '木鸟 小鸟',
    spinner: '指尖',
    wheel: 'ferris',
    fan: '卡片 pantone',
  };
  function category(o) {
    if (['switches', 'fan', 'rocker', 'iris', 'joystick', 'tape', 'roly'].includes(o.id))
      return 'flip';
    if (o.motion === 'turn' || ['dial', 'lipstick'].includes(o.id)) return 'turn';
    return 'press';
  }
  function read(key) {
    try {
      const value = JSON.parse(localStorage.getItem('inside.' + key));
      if (Array.isArray(value)) return value.filter((v) => typeof v === 'string').slice(0, 128);
    } catch {}
    return [];
  }
  function write(key, data) {
    try {
      localStorage.setItem('inside.' + key, JSON.stringify(data));
    } catch {}
  }
  scope.InsidePicker = function ({ $, t, app, resource, make, icon }) {
    let focusSearch = false;
    const size = 40;
    let page = 0;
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
        scroll = page = 0;
        query = $('#pickSearch').value = '';
      };
      $('.rack').prepend(allToys);
      const view = make('section', '', '');
      view.id = 'picker';
      view.setAttribute('aria-labelledby', 'pickTitle');
      view.innerHTML = `
    <div class="pickControls">
      <div class="pickIntro"><h2 id="pickTitle">${t('选玩具', 'Pick a toy')}</h2>
      <button id="pickRandom" class="lucky" title="${t('随机玩一个', 'Surprise me')}" aria-label="${t('随机玩一个', 'Surprise me')}">${die}<span>${t('随机', 'Shuffle')}</span></button></div>
      <div id="pickTabs" role="group" aria-label="${t('筛选玩具', 'Filter toys')}"></div>
      <label class="pickFind">
      <svg viewBox="0 0 20 20" width="18" height="18" stroke="currentColor" stroke-width="1.7" fill="none" stroke-linecap="round" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.9"/><path d="m13 13 4 4"/></svg>
      <input type="search" id="pickSearch" autocomplete="off" maxlength="60" placeholder="${t('搜玩具', 'Find a toy')}" aria-label="${t('搜索玩具', 'Search toys')}"><kbd>/</kbd></label>
    </div>
    <div id="pickGrid"></div>
    <div id="pickPages" hidden><button id="pickPrev">${icon('left', 16)}${t('上一页', 'Previous')}</button><span></span><button id="pickNext">${t('下一页', 'Next')}${icon('right', 16)}</button></div>
    <div id="pickEmpty" hidden><p></p><button>${t('查看全部', 'Show all')}</button></div>
    <div class="pickFoot"><span id="pickCount" role="status"></span><span>${t('星标和最近玩过的记录保存在这个浏览器。', 'Stars and recent toys stay in this browser.')}</span></div>`;
      app.append(view);
      const tabs = $('#pickTabs');
      for (const [id, name, symbol] of buttons()) {
        const b = make('button', '');
        b.dataset.group = id;
        if (symbol) b.innerHTML = symbol;
        b.append(make('span', name));
        b.onclick = () => {
          mode = id;
          page = 0;
          query = $('#pickSearch').value = '';
          draw();
        };
        tabs.append(b);
      }
      $('#pickSearch').value = query;
      $('#pickSearch').oninput = (e) => {
        query = e.target.value;
        page = 0;
        draw();
      };
      function move(delta) {
        page += delta;
        draw();
        $('#pickGrid .tile')?.focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }
      $('#pickPrev').onclick = () => move(-1);
      $('#pickNext').onclick = () => move(1);
      $('#pickEmpty button').onclick = () => {
        $('#pickTabs button').click();
        $('#pickTabs button').focus();
      };
    }
    function draw() {
      const normalized = normalize(query);
      cards = all.filter((o) => {
        const id = o.id,
          words = scope.InsideTray[id]?.label || [];
        if (
          normalized &&
          !normalize(
            [
              o.short,
              o.name,
              id,
              terms[id],
              ...words,
              ...(scope.InsideManifest[id]?.name || []),
            ].join(' ')
          ).includes(normalized)
        )
          return false;
        return (
          mode === 'all' ||
          mode === category(o) ||
          (mode === 'new' && fresh.includes(id)) ||
          (mode === 'stars' && stars.has(id)) ||
          (mode === 'recent' && recent.includes(id))
        );
      });
      if (mode === 'recent') cards.sort((a, b) => recent.indexOf(a.id) - recent.indexOf(b.id));
      for (const btn of $('#pickTabs').children)
        btn.setAttribute('aria-pressed', String(btn.dataset.group === mode));
      const frag = document.createDocumentFragment();
      const pages = Math.ceil(cards.length / size);
      page = Math.min(page, Math.max(0, pages - 1));
      const shown = cards.slice(page * size, page * size + size);
      $('#pickPages').hidden = pages < 2;
      $('#pickPrev').disabled = page === 0;
      $('#pickNext').disabled = page >= pages - 1;
      $('#pickPages span').textContent = page + 1 + ' / ' + pages;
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
            const next = $('#pickGrid').children[Math.min(cards.length - 1, i)];
            (next?.querySelector('.saveStar') || $('#pickEmpty button')).focus({
              preventScroll: true,
            });
          }
        };
        card.append(tile, mark);
        frag.append(card);
      });
      const random = $('#pickRandom');
      random.disabled = cards.length < 2;
      random.onclick = () => {
        const pool = cards.filter((o) => href(o) !== last);
        if (pool.length) location.hash = href(pool[Math.floor(Math.random() * pool.length)]);
      };
      const shelf = $('#pickGrid');
      shelf.replaceChildren(frag);
      $('#pickCount').textContent = t(
        cards.length + ' 件玩具',
        cards.length + (cards.length === 1 ? ' toy' : ' toys')
      );
      $('#pickEmpty').hidden = cards.length > 0;
      $('#pickEmpty p').textContent = normalized
        ? t('没有找到，试试别的名字。', 'No matches. Try another name.')
        : mode === 'stars'
          ? t('点玩具右上角的星星，下次来这里找。', 'Star a toy to find it here.')
          : t('玩过的玩具会排在这里。', 'Toys you open will appear here.');
    }
    function open(items) {
      app.classList.add('browsing');
      document.title = t('拆开看 · 选玩具', 'Inside · Pick a toy');
      all = items.filter((o) => o.id !== 'local');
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
        location.hash = href(cards[page * size]);
      }
      if (e.target !== $('#pickSearch') && e.key.startsWith('Arrow') && e.target.matches('.tile')) {
        const list = Array.from($('#pickGrid').querySelectorAll('.tile'));
        const cols = getComputedStyle($('#pickGrid')).gridTemplateColumns.split(' ').length;
        const offset = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: cols, ArrowUp: -cols }[e.key];
        const next = list[list.indexOf(e.target) + offset];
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
    return { bind, open, leave, key, remember, compare, paper };
  };
})(globalThis);
