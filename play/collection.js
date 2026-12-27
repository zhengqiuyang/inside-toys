/* Store independent v1 snapshots. Only an explicit save or import writes model data. */
(function (scope) {
  'use strict';
  const node = typeof module !== 'undefined' && module.exports;
  const spec = node ? require('../skills/inside-explainer/assets/spec.js') : scope.InsideSpec;
  const maxBox = 16 * 1024 * 1024;
  const maxToy = 512 * 1024;
  const maxCount = 100;
  const bytes = (s) => new Blob([s]).size;
  const copy = (value) => JSON.parse(JSON.stringify(value));
  const format = 'inside-collection';

  function unique(name, used) {
    const base = name.trim();
    if (!base || base.length > 72 || /[\x00-\x1f<>]/.test(base)) throw Error('name');
    let label = base;
    for (let i = 2; used.has(label); i++) {
      const suffix = ' (' + i + ')';
      const stem = base.slice(0, 72 - suffix.length).replace(/[\ud800-\udbff]$/, '');
      label = stem.trimEnd() + suffix;
    }
    return label;
  }
  function pack(items) {
    if (items.length > maxCount) throw Error('full');
    const text = JSON.stringify({ format, version: 1, items });
    if (bytes(text) > maxBox) throw Error('full');
    return text;
  }
  function checkToy(toy) {
    if (bytes(JSON.stringify(toy)) > maxToy) throw Error('large');
    spec.validate(toy);
  }
  function unpack(text) {
    const size = bytes(text);
    if (size > maxBox) throw Error('large-file');
    const data = JSON.parse(text);
    if (data?.format !== format) {
      if (size > maxToy) throw Error('large');
      checkToy(data);
      return [data];
    }
    if (data.version !== 1 || !Array.isArray(data.items) || Object.keys(data).length !== 3)
      throw Error('invalid');
    if (data.items.length > maxCount) throw Error('full');
    if (!data.items.length) throw Error('empty');
    data.items.forEach(checkToy);
    return data.items;
  }
  // A batch is checked in full before the preview, including any numbered suffixes.
  function merge(current, incoming) {
    if (incoming.length + current.length > maxCount) throw Error('full');
    const used = new Set(current.map((toy) => toy.name));
    const added = incoming.map((raw) => {
      const name = unique(raw.name, used);
      const toy = { ...raw, name };
      checkToy(toy);
      used.add(name);
      return toy;
    });
    const result = [...added, ...current];
    pack(result);
    return result;
  }
  function rename(items, index, name) {
    const others = items.filter((_, i) => i !== index);
    const [next] = merge(others, [{ ...items[index], name }]);
    return items.map((toy, i) => (i === index ? next : toy));
  }

  function database() {
    return new Promise((resolve, reject) => {
      const req = scope.indexedDB.open('inside-toys.collection', 1);
      req.onupgradeneeded = () => req.result.createObjectStore('box');
      req.onerror = () => reject(req.error);
      req.onsuccess = () => resolve(req.result);
    });
  }
  const empty = () => ({ revision: 0, items: [] });
  function advance(stored, revision, items) {
    if (stored.revision !== revision) throw Error('conflict');
    pack(items);
    return { revision: revision + 1, items };
  }
  // Compare versions and write in the same IndexedDB transaction, so an old tab
  // cannot replace a collection that was just changed in another window.
  async function transact(revision, items) {
    const db = await database();
    try {
      return await new Promise((resolve, reject) => {
        const tx = db.transaction('box', items ? 'readwrite' : 'readonly');
        const store = tx.objectStore('box');
        const req = store.get('current');
        let record;
        req.onsuccess = () => {
          record = req.result ?? empty();
          if (!items) return;
          try {
            record = advance(record, revision, items);
            store.put(record, 'current');
          } catch (error) {
            tx.abort();
            reject(error);
          }
        };
        tx.oncomplete = () => resolve(record);
        tx.onabort = () => reject(tx.error || Error('storage'));
      });
    } finally {
      db.close();
    }
  }
  if (node) {
    module.exports = { pack, unpack, merge, rename, advance, unique, maxToy, maxBox, maxCount };
    return;
  }

  scope.InsideCollection = function ({ $, t, make, icon, dialog, openToy }) {
    let memory = null;
    function button(label, run, id, cls = '') {
      const b = make('button', label, cls);
      b.type = 'button';
      if (id) b.id = id;
      b.onclick = run;
      return b;
    }
    function note(error) {
      switch (error?.message) {
        case 'name':
          return t(
            '换个名字吧。最多 72 个字符，不能有尖括号。',
            'Use 1–72 characters without angle brackets.'
          );
        case 'large':
          return t('单件模型不能超过 512 KiB。', 'Each model must fit in 512 KiB.');
        case 'large-file':
          return t('备份文件不能超过 16 MiB。', 'Backups can be up to 16 MiB.');
        case 'full':
          return t(
            '一盒最多 100 件、16 MiB。先备份，再腾些位置。',
            'A box holds 100 toys or 16 MiB. Back it up before making room.'
          );
        case 'empty':
          return t('这份备份里没有玩具。', 'This backup is empty.');
        default:
          return t(
            '没能读出完整的模型。请选择玩具盒备份或 .inside.json 文件。',
            'Could not read the model. Choose a valid toy box backup or .inside.json file.'
          );
      }
    }

    async function present(raw, saving) {
      const panel = make('div', '', 'toyBox');
      const title = t('玩具盒', 'Toy box');
      const modal = $('dialog');
      dialog(title).append(panel);
      const visible = () => panel.isConnected && modal.open;
      let record,
        removed,
        busy = false;
      const message = make('div', '', 'boxNote');
      message.id = 'boxStatus';
      message.setAttribute('role', 'status');
      const buttons = (...nodes) => {
        const line = make('div', '', 'boxButtons');
        line.append(...nodes);
        return line;
      };
      function page(heading) {
        $('#dialogTitle').textContent = heading;
        panel.replaceChildren();
        modal.scrollTop = 0;
        if (memory) {
          panel.append(
            make(
              'p',
              t(
                '浏览器无法保存。关掉这页前，请先下载备份。',
                'Storage is unavailable. Download a backup before closing this page.'
              ),
              'boxWarning'
            )
          );
        }
        message.textContent = '';
      }
      function lock(on) {
        busy = on;
        panel.inert = on;
      }
      async function submit(next, done) {
        if (busy || !visible()) return;
        lock(true);
        try {
          if (memory) record = memory = advance(memory, record.revision, next);
          else record = await transact(record.revision, next);
          if (visible()) done();
        } catch (error) {
          if (!visible()) return;
          if (error.message === 'conflict') {
            await present(raw, false);
            const status = $('#boxStatus');
            if (status)
              status.textContent = t(
                '另一页改过玩具盒。已重新读取，请再试一次。',
                'Another tab changed the box. Review the refreshed list and try again.'
              );
          } else {
            message.textContent = t(
              '保存失败，原来的玩具还在。请检查浏览器的可用空间。',
              'Could not save. Check available storage. Existing toys are unchanged.'
            );
          }
        } finally {
          lock(false);
        }
      }
      function edit(index) {
        const adding = index == null;
        page(adding ? t('放入玩具盒', 'Add to toy box') : t('改名', 'Rename toy'));
        const label = make('label', t('玩具名称', 'Toy name'));
        const field = make('input', '');
        field.id = 'boxName';
        field.type = 'text';
        field.autocomplete = 'off';
        field.maxLength = 72;
        label.htmlFor = field.id;
        const items = record.items;
        field.value = adding
          ? unique(raw.name, new Set(items.map((toy) => toy.name)))
          : items[index].name;
        const save = () => {
          try {
            const next = adding
              ? merge(items, [{ ...copy(raw), name: field.value }])
              : rename(items, index, field.value);
            const name = next[adding ? 0 : index].name;
            submit(next, () =>
              list(
                adding
                  ? t('已放入「' + name + '」。', 'Added “' + name + '”.')
                  : t('已改为「' + name + '」。', 'Renamed to “' + name + '”.')
              )
            );
          } catch (error) {
            message.textContent = note(error);
            field.focus();
          }
        };
        const confirm = button(t('保存', 'Save'), save, 'boxConfirm', 'boxPrimary');
        field.onkeydown = (event) => {
          if (event.key === 'Enter' && !event.isComposing) {
            event.preventDefault();
            save();
          }
        };
        panel.append(
          label,
          field,
          make(
            'p',
            adding
              ? t(
                  '保存一份带当前配色的副本。原件不变。',
                  'Save a copy in its current colours. The original stays as it is.'
                )
              : t('重名时会自动加上编号。', 'Matching names get a number.')
          ),
          message,
          buttons(
            button(t('取消', 'Cancel'), () => list()),
            confirm
          )
        );
        field.focus();
        field.select();
      }
      function download() {
        const a = make('a', '');
        const url = URL.createObjectURL(new Blob([pack(record.items)], { type: 'application/json' }));
        a.href = url;
        a.download = 'inside-collection.json';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      async function preview(file) {
        if (!file || busy) return;
        lock(true);
        try {
          if (file.size > maxBox) throw Error('large-file');
          const text = await file.text();
          if (!visible()) return;
          const incoming = unpack(text);
          const next = merge(record.items, incoming);
          page(t('确认导入', 'Review import'));
          panel.append(
            make(
              'p',
              t(
                '将新增 ' + incoming.length + ' 件。重名的玩具已加编号，原件会保留。',
                'Adding ' +
                  incoming.length +
                  '. Matching names are numbered. Existing toys stay in the box.'
              )
            )
          );
          const names = make('ul', '', 'boxPreview');
          for (const toy of next.slice(0, incoming.length)) names.append(make('li', toy.name));
          const confirm = button(
            t('确认导入', 'Import'),
            () =>
              submit(next, () =>
                list(
                  t('已导入 ' + incoming.length + ' 件玩具。', 'Imported ' + incoming.length + '.')
                )
              ),
            'boxConfirm',
            'boxPrimary'
          );
          panel.append(
            names,
            message,
            buttons(
              button(t('取消', 'Cancel'), () => list()),
              confirm
            )
          );
          lock(false);
          confirm.focus();
        } catch (error) {
          message.textContent = note(error);
        } finally {
          lock(false);
        }
      }
      function undo() {
        const { item, index } = removed;
        try {
          const next = merge(record.items, [item]);
          next.splice(index, 0, next.shift());
          submit(next, () => {
            removed = null;
            list(t('已放回玩具盒。', 'Restored.'));
          });
        } catch (error) {
          message.textContent = note(error);
        }
      }
      function list(status = '') {
        page(title);
        const { items } = record;
        const file = make('input', '');
        file.id = 'boxFile';
        file.type = 'file';
        file.accept = '.json,application/json';
        file.hidden = true;
        file.onchange = () => {
          const selected = file.files[0];
          file.value = '';
          preview(selected);
        };
        const backup = button(t('下载备份', 'Back up'), download, 'boxBackup');
        backup.disabled = !items.length;
        const controls = buttons(
          button(t('导入', 'Import'), () => file.click(), 'boxImport'),
          backup
        );
        if (raw) {
          const add = button(t('存入当前玩具', 'Save a copy'), () => edit(), 'boxAdd', 'boxPrimary');
          add.insertAdjacentHTML('afterbegin', icon('plus', 16));
          controls.prepend(add);
        }
        panel.append(file, controls, message);
        message.textContent = status;
        if (removed) {
          const line = make('div', '', 'boxUndoLine');
          line.append(
            make(
              'span',
              t('已移出「' + removed.item.name + '」', 'Removed “' + removed.item.name + '”')
            ),
            button(t('撤销', 'Undo'), undo, 'boxUndo')
          );
          panel.append(line);
        }
        const rack = make('ul', '');
        rack.id = 'boxList';
        if (!items.length) {
          const emptyBox = make('div', '', 'boxEmpty');
          emptyBox.innerHTML = icon('box', 36);
          emptyBox.append(
            make('strong', t('还没放进玩具', 'Your box is empty')),
            make(
              'p',
              raw
                ? t('选好颜色，就能把这件玩具存进来。', 'Choose your colours and save this toy here.')
                : t('打开一件桌上玩具，或导入一份模型。', 'Open a desk toy or import a model.')
            )
          );
          panel.append(emptyBox);
        }
        for (const [i, toy] of items.entries()) {
          const row = make('li', '');
          const open = button('', () => {
            modal.close();
            openToy(copy(toy));
          });
          open.dataset.action = 'open';
          open.title = toy.name;
          const count = toy.parts.length;
          const info = make('span', '', 'boxToyLabel');
          info.append(
            make('strong', toy.name),
            make('small', t(count + ' 个零件', count === 1 ? '1 part' : count + ' parts'))
          );
          const swatches = make('span', '', 'boxSwatches');
          const colors = new Set(
            toy.parts.flatMap((p) => p.shapes.map((s) => s.color).filter(Boolean))
          );
          for (const color of [...colors].slice(0, 5)) {
            const sample = make('i', '');
            sample.style.backgroundColor = color;
            swatches.append(sample);
          }
          if (!colors.size) swatches.innerHTML = icon('box', 22);
          open.append(swatches, info, iconNode('right'));
          const change = button(t('改名', 'Rename'), () => edit(i));
          const remove = button(t('移出', 'Remove'), () =>
            submit(
              items.filter((_, n) => n !== i),
              () => {
                removed = { item: toy, index: i };
                list();
              }
            )
          );
          change.dataset.action = 'rename';
          remove.dataset.action = 'remove';
          for (const b of [change, remove])
            b.setAttribute('aria-label', b.textContent + ' · ' + toy.name);
          row.append(open, change, remove);
          rack.append(row);
        }
        panel.append(rack);
        if (!memory)
          panel.append(
            make(
              'p',
              t(
                '只存在这个浏览器里。换设备前，请下载备份。',
                'Stored in this browser only. Back up before switching devices.'
              ),
              'boxFoot'
            )
          );
        function iconNode(name) {
          const span = make('span', '');
          span.innerHTML = icon(name, 16);
          return span;
        }
      }
      try {
        record = memory || (await transact());
        if (!visible()) return;
        if (!Array.isArray(record.items) || !Number.isSafeInteger(record.revision))
          throw Error('invalid');
        pack(record.items);
        record.items.forEach(checkToy);
      } catch {
        record = memory = empty();
      }
      if (!visible()) return;
      if (saving && raw) edit();
      else list();
    }
    return { show: (raw) => present(raw, false), save: (raw) => present(raw, true) };
  };
})(globalThis);
