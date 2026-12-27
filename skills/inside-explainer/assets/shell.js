/* Templates contain only fixed interface strings. Model text is inserted as text nodes. */
(function (scope) {
  'use strict';
  const paths = {
    book: 'M3 5c4-1 6-.5 9 1 3-1.5 5-2 9-1v14c-4-1-6-.5-9 1-3-1.5-5-2-9-1ZM12 6v14',
    pen: 'm4 17 12-13 4 4L7.5 20H3l1-3ZM13.5 7l3.5 3.5M18 3l3 3m-12 6 3 3',
    gears:
      'M8.4 5.3 10 2.8h4l1.6 2.5 3-.2 2.1 3.5-1.6 2.5v1.8l1.6 2.5-2.1 3.5-3-.2L14 21.2h-4l-1.6-2.5-3 .2-2.1-3.5 1.6-2.5v-1.8L3.3 8.6l2.1-3.5 3 .2ZM15.7 12a3.7 3.7 0 1 1-7.4 0 3.7 3.7 0 0 1 7.4 0',
    iris: 'M21.4 12a9.4 9.4 0 1 1-18.8 0 9.4 9.4 0 0 1 18.8 0M7.5 3.8l5.1 8.9M16.5 3.8l-5.2 8.9M21.4 12H11m5.5 8.2-5.1-8.9M7.5 20.2l5.2-8.9M2.6 12H13',
    switch: 'm3 14 2.5-7h13l2.5 7v4H3ZM3 14h18M9 11h6',
    rocker: 'm3.2 12.7 4-7.3 13 4.3-4.5 8.8L3.2 14ZM5 15l1 3h10M9 9l3 1',
    plus: 'M12 5v14M5 12h14',
    minus: 'M5 12h14',
    close: 'M5 5l14 14M5 19 19 5',
    sound: 'M4 9v6h4l5 4V5L8 9H4ZM16.5 9a4.5 4.5 0 0 1 0 6M19.5 5.8a9 9 0 0 1 0 12.4',
    muted: 'M3 9v6h4l5 4V5L7 9H3Zm13.5 1 5 5m0-5-5 5',
    help: 'M21.5 12a9.5 9.5 0 1 1-19 0 9.5 9.5 0 1 1 19 0M9 9a3 3 0 1 1 4.5 2.6c-1.3.75-1.5.9-1.5 2.4m0 2.6v.4',
    labels: 'm3 4 8.5.1L21 13l-8 8-10-9ZM8 8a.7.7 0 1 0 0 .01',
    reset: 'M4 4v6h6M4.7 9a8.3 8.3 0 1 1 .3 7',
    focus: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
    exit: 'M9 4v5H4m16 0h-5V4m0 16v-5h5M4 15h5v5',
    loop: 'm15.5 3 3.5 3.5-3.5 3.5M19 6.5H8A5.5 5.5 0 0 0 2.7 13M8.5 21 5 17.5 8.5 14M5 17.5h11a5.5 5.5 0 0 0 5.3-6.5',
    pause: 'M9 6v12m6-12v12',
    left: 'm14.5 5.5-6.5 6.5 6.5 6.5',
    right: 'm9.5 5.5 6.5 6.5-6.5 6.5',
    arrow: 'M5 19 19 5M6 5h13v13',
    zoom: 'M17.5 10.5a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-1.4 5.6 5 5M7.5 10.5h6m-3-3v6',
    list: 'M8 6h13M8 12h13M8 18h13M3 6h.3M3 12h.3M3 18h.3',
    press: 'm7 9 5 5 5-5M7 14l5 5 5-5M7 4l5 5 5-5',
    slide: 'M3 12h18m-5-5 5 5-5 5M8 7l-5 5 5 5',
    turn: 'M19.5 13a7.5 7.5 0 1 1-3.7-6.5L19 9M19 4v5h-5',
    orbit: 'M13 4c-4-3-10 10-7 15s10 1 12-7S16 2 13 4Zm7 5c5 3-1 8-10 7S-1 9 8 8m8 8 3-2-3-2',
    box: 'm3.5 7 8.5-4.5L20.5 7v10L12 21.5 3.5 17Zm0 0L12 12l8.5-5M12 12v9.5',
    cut: 'M3.5 7 12 2.5 20.5 7v10L12 21.5 3.5 17Zm0 0L12 12l8.5-5M12 12v9.5M7.5 9.5v9.3m9-9.3v9.3',
    spread: 'm3 7 9-4.5L21 7l-9 4.5Zm0 5 9 4.5 9-4.5M3 17l9 4.5 9-4.5',
    file: 'M6 3h8l5 5v13H6ZM14 3v5h5M9 14h7m-3.5-3.5v7',
    camera: 'M3 7.5h4L9 5h6l2 2.5h4V19H3ZM15.5 13a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z',
  };
  const icon = (id, size = 20) =>
    `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[id] || paths.box}"/></svg>`;
  function button(id, i, label, show = false, size = 19) {
    return `<button type="button" id="${id}" aria-label="${label}" title="${label}">${icon(i, size)}${show ? `<span>${label}</span>` : ''}</button>`;
  }
  const logo = `<svg aria-hidden="true" width="36" height="38" viewBox="0 0 36 38">
   <path d="m1 9 17-8 17 8-17 8Z" fill="var(--accent)"/><path fill="currentColor" d="m1 13 17 8 17-8v6l-17 8-17-8Zm0 10 17 8 17-8v6l-17 8-17-8Z"/></svg>`;
  function shell(t) {
    const mode = (id, cn, en, i) => `<button data-mode="${id}">${icon(i, 16)}${t(cn, en)}</button>`;
    return `<header>
      <a id="brand" href="#" aria-label="${t('拆开看，回到第一件', 'Inside, first object')}">${logo}<b>拆开看</b><small>INSIDE</small></a>
      <nav aria-label="${t('物件', 'Objects')}"></nav>
      <div class="tools">
        ${button('import', 'plus', t('打开模型', 'Open model'), false, 22)}
        ${button('sound', 'muted', t('机械声', 'Sound'))}
        <button id="lang" aria-label="${t('English', '简体中文')}">${t('EN', '中')}</button>
        ${button('help', 'help', t('操作说明', 'Help'))}
      </div>
    </header>
    <main>
      <section class="stage" aria-label="${t('三维视图', '3D view')}">
        <canvas id="model" tabindex="0"></canvas>
        <div id="flat" hidden></div>
        <div id="callouts"></div>
        <div class="viewTools">
          <div class="modes" role="group" aria-label="${t('视图', 'View')}">
           ${mode('outer', '外观', 'Whole', 'box')}${mode('section', '剖面', 'Cutaway', 'cut')}${mode('split', '拆开', 'Explode', 'spread')}
          </div>
          ${button('focus', 'focus', t('专注', 'Focus'), true)}
        </div>
        <div id="gap" hidden><label for="distance">${t('间距', 'Gap')}</label><input type="range" min="0" max="100" value="100" id="distance"></div>
        <div id="stageBottom">
          <div class="hint">${icon('orbit', 19)}<span></span></div>
          <div class="optics">
            ${button('labels', 'labels', t('标注', 'Labels'), true)}
            <i></i>${button('minus', 'minus', t('缩小', 'Zoom out'))}${button('plus', 'plus', t('放大', 'Zoom in'))}
            ${button('reset', 'reset', t('视角复位', 'Reset view'))}<i></i>${button('shot', 'camera', t('保存透明 PNG', 'Save transparent PNG'))}
          </div>
        </div>
        <button id="far" hidden>${icon('reset', 15)}${t('看整体', 'Full view')}</button>
      </section>
      <aside>
        <section id="heading">
          <div class="eyebrow"><b id="number"></b><span></span><small id="objectType"></small></div>
          <h1></h1>
          <p id="intro"></p>
        </section>
        <section id="console">
          <div class="drive">
            <button id="act"><span class="cap"></span></button>
            <div class="action">
              <strong id="verb"></strong>
              <button id="toyClear" hidden><b></b> ${icon('reset', 13)}<span></span></button>
              <span class="key">${t('空格键', 'Space')}</span>
            </div>
            <div class="auto">
              ${button('auto', 'loop', t('循环', 'Loop'), true)}
              <button id="speed" title="${t('切换速度', 'Change speed')}" aria-label="${t('切换速度', 'Speed')}">1×</button>
            </div>
          </div>
          <div class="timeline">
            <div class="status"><span>${t('动作', 'Motion')}</span><output aria-live="off" id="readout" for="time"></output></div>
            <div class="scale"><div class="ruler"></div>
            <input id="time" type="range" min="0" max="1000" value="0" aria-label="${t('动作进度', 'Motion position')}"></div>
            <div id="stops"></div>
          </div>
        </section>
        <section id="info">
          <div class="partHead">
            <button id="parts">${icon('list', 17)}<span>${t('零件', 'Parts')}</span><small></small></button>
            <div class="arrows">${button('prev', 'left', t('上个零件', 'Previous part'), false, 16)}${button('next', 'right', t('下个零件', 'Next part'), false, 16)}</div>
          </div>
          <h2 id="partName" aria-live="polite"></h2>
          <p id="partText"></p>
          <div class="links">
            ${button('closer', 'zoom', t('看近处', 'Close-up'), true, 16)}
            ${button('paper', 'book', t('折页', 'Zine'), true, 16)}
            ${button('sources', 'arrow', t('资料与说明', 'Sources'), true, 14)}
          </div>
        </section>
      </aside>
    </main>
    <dialog aria-labelledby="dialogTitle"><form method="dialog">
      <div class="dialogTop"><h2 id="dialogTitle"></h2>${button('close', 'close', t('关闭', 'Close'))}</div>
      <div id="content"></div>
    </form></dialog>
    <input type="file" accept=".json,application/json" id="file" hidden>
    <div role="status" id="toast" hidden></div>`;
  }
  scope.InsideShell = { icon, shell };
})(globalThis);
