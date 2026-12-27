/* Keep the original swatches stable even when two paints happen to match. */
(function (scope) {
  'use strict';
  const palette = ['#e34c21', '#efa832', '#ede4ce', '#368673', '#295998', '#6b507e', '#303234'];
  const originals = new WeakMap();
  const sizeOf = (data) => new Blob([JSON.stringify(data)]).size;
  const maxBytes = 512 * 1024;
  function original(shape, color) {
    if (!originals.has(shape)) originals.set(shape, { color, explicit: shape.color });
    return originals.get(shape);
  }
  function groups(item) {
    let index = 0;
    return item.raw.parts.map((part, i) => {
      const buckets = new Map();
      part.shapes.forEach((shape, j) => {
        const fill = item.parts[i].shapes[j].color;
        const first = original(shape, fill);
        const key = first.color.toLowerCase();
        if (!buckets.has(key)) buckets.set(key, []);
        buckets.get(key).push({ index: index++, shape, first });
      });
      return [...buckets.values()].sort((a, b) => b.length - a.length);
    });
  }
  function revert({ shape, first }) {
    if (first.explicit === undefined) delete shape.color;
    else shape.color = first.explicit;
  }
  function value({ shape, first }) {
    return shape.color || first.color;
  }
  const escapeData = (text) =>
    text.replace(/[<>&\u2028\u2029]/g, (c) => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));
  async function offlinePage(raw) {
    scope.InsideSpec.validate(raw);
    await scope.InsideLoader.player();
    const bytes = Uint8Array.from(atob(scope.InsidePlayer), (c) => c.charCodeAt(0));
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const [head, tail] = await new Response(stream).json();
    // Only JSON goes into the typed slot. Model text is never parsed as markup.
    return new Blob([head, escapeData(JSON.stringify(raw)), tail], {
      type: 'text/html;charset=utf-8',
    });
  }
  function create({ $, t, app, make, icon, paint, toast, dialog, paper, schedule, collection }) {
    function save() {
      const raw = item.raw;
      if (sizeOf(raw) > maxBytes)
        return toast(
          t(
            '文件超过 512 KB，先恢复几处颜色。',
            'This model exceeds 512 KB. Restore some colors first.'
          )
        );
      const container = dialog(t('保存「' + item.name + '」', 'Save ' + item.name));
      const box = $('dialog');
      const link = (data, ext, label) => {
        const a = make('a', label, 'row');
        const url = URL.createObjectURL(data);
        a.href = url;
        a.download = raw.id + ext;
        box.addEventListener('close', () => URL.revokeObjectURL(url), { once: true });
        return a;
      };
      const first = make('p', t('正在准备单件网页…', 'Preparing an offline page…'));
      const model = link(
        new Blob([JSON.stringify(raw)], { type: 'application/json' }),
        '.inside.json',
        t('可编辑模型 · JSON', 'Editable model · JSON')
      );
      const booklet = make('button', t('排成八页小刊', 'Make an eight-page zine'), 'row');
      booklet.type = 'button';
      booklet.onclick = paper;
      const keep = make('button', t('放入玩具盒', 'Save to toy box'), 'row');
      keep.id = 'boxSave';
      keep.type = 'button';
      keep.onclick = () => collection.save(raw);
      container.append(
        keep,
        first,
        model,
        booklet,
        make(
          'p',
          t(
            '网页可以直接打开。下次还想改，留一份模型。重新导入时，同一零件内相同的颜色会合成一个色块。刷新页面会清除改动。',
            'Open the HTML on its own. Keep the JSON to edit again. Identical colors on a part share one swatch on reimport. Reloading clears your edits.'
          )
        )
      );
      offlinePage(raw)
        .then((blob) => {
          if (first.isConnected && box.open)
            first.replaceWith(link(blob, '.html', t('单件网页 · HTML', 'Offline viewer · HTML')));
        })
        .catch(() => {
          first.textContent = t(
            '此浏览器无法打包网页，可以先保存模型。',
            'This browser cannot make a standalone page. Save the model instead.'
          );
        });
    }
    let item,
      parts,
      part = 0,
      swatch = 0;
    const changed = () =>
      parts.flat(2).some((ref) => value(ref).toLowerCase() !== ref.first.color.toLowerCase());
    const current = () => parts[part][swatch];
    function refresh() {
      const hex = value(current()[0]).toLowerCase();
      $('#inkColor').value = hex;
      $('#inkLabel').textContent = hex.toUpperCase();
      $('#undoPaint').disabled = !changed();
      for (const b of $('#inks').children) {
        const ref = parts[part][Number(b.dataset.swatch)][0];
        b.style.setProperty('--ink-color', value(ref));
        b.setAttribute('aria-pressed', String(Number(b.dataset.swatch) === swatch));
        b.title = ref.first.color.toUpperCase() + ' → ' + value(ref).toUpperCase();
      }
      for (const b of $('#palette').children)
        b.setAttribute('aria-pressed', String(b.dataset.color === hex));
    }
    function change(color) {
      const group = current();
      const before = group.map((ref) => ref.shape.color);
      group.forEach((ref) => {
        if (color === ref.first.color.toLowerCase()) revert(ref);
        else ref.shape.color = color;
      });
      if (sizeOf(item.raw) > maxBytes) {
        group.forEach(({ shape }, i) => {
          if (before[i] === undefined) delete shape.color;
          else shape.color = before[i];
        });
        toast(
          t(
            '这份模型接近 512 KB，换色后会超过上限。',
            'Adding that paint would exceed the 512 KB file limit.'
          )
        );
      } else {
        for (const ref of group) paint(ref.index, value(ref));
      }
      refresh();
    }
    function pick(id) {
      part = Math.max(
        0,
        item.parts.findIndex((p) => p.id === id)
      );
      swatch = 0;
      $('#inkPart').value = item.parts[part].id;
      const row = $('#inks');
      row.replaceChildren();
      parts[part].forEach(([ref], i) => {
        const b = make('button', '');
        b.dataset.swatch = i;
        b.setAttribute('aria-label', t('色块 ', 'Swatch ') + (i + 1) + ' · ' + ref.first.color);
        b.onclick = () => {
          swatch = i;
          refresh();
        };
        row.append(b);
      });
      row.scrollLeft = 0;
      refresh();
    }
    function isOpen() {
      return app.classList.contains('coloring');
    }
    function toggle(on) {
      app.classList.toggle('coloring', on);
      schedule();
      $('#mix').setAttribute('aria-expanded', String(on));
      if (!on) return;
      parts = groups(item);
      const select = $('#inkPart');
      select.replaceChildren();
      item.parts.forEach((p) => {
        const opt = make('option', p.name);
        opt.value = p.id;
        select.append(opt);
      });
      select.onchange = () => pick(select.value);
      pick(item.parts[part]?.id || item.parts[0].id);
      select.focus({ preventScroll: true });
    }
    function close() {
      toggle(false);
      $('#mix').focus({ preventScroll: true });
    }
    function bind() {
      app.classList.remove('coloring');
      const section = make('section', '', 'desk-detail');
      section.id = 'paintTray';
      section.setAttribute('aria-label', t('给零件配色', 'Part colors'));
      section.innerHTML = `
        <div class="inkTarget">
          <div class="inkLine"><label for="inkPart">${t('点选零件', 'Pick a part')}</label>
          <select id="inkPart"></select></div>
          <div id="inks" role="group" aria-label="${t('要改的颜色', 'Paint to edit')}"></div>
        </div>
        <div class="inkControl">
          <label class="inkPicker" for="inkColor"><input type="color" aria-label="${t('自选颜色', 'Custom color')}" id="inkColor"><span id="inkLabel"></span></label>
          <div role="group" aria-label="${t('常用颜色', 'Preset colors')}" id="palette"></div>
        </div>
        <div class="inkSave">
          <button id="undoPaint">${icon('reset', 15)} ${t('恢复原色', 'Reset all')}</button>
          <button id="saveInk">${icon('file', 16)} ${t('另存为', 'Save as')}</button>
          <button id="paintDone">${t('完成', 'Done')}</button>
        </div>`;
      app.append(section);
      $('#mix').setAttribute('aria-controls', 'paintTray');
      $('#mix').setAttribute('aria-expanded', 'false');
      $('#mix').onclick = () => (isOpen() ? close() : toggle(true));
      $('#paintDone').onclick = close;
      $('#undoPaint').onclick = () => {
        for (const ref of parts.flat(2)) {
          revert(ref);
          paint(ref.index, ref.first.color);
        }
        refresh();
        $('#inks [aria-pressed="true"]').focus({ preventScroll: true });
      };
      $('#saveInk').onclick = save;
      for (const color of palette) {
        const b = make('button', '');
        b.setAttribute('aria-label', t('换成 ', 'Apply ') + color);
        b.style.setProperty('--ink-color', color);
        b.dataset.color = color;
        b.title = color;
        b.onclick = () => change(color);
        $('#palette').append(b);
      }
      $('#inkColor').oninput = (e) => change(e.target.value);
    }
    function sync(next) {
      if (item !== next) {
        item = next;
        part = 0;
        swatch = 0;
      }
      toggle(false);
    }
    return { pick, bind, close, sync, isOpen };
  }
  scope.InsidePaint = create;
})(globalThis);
