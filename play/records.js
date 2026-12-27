/* Anonymous, per-browser counters. A gesture adds one, never a frame or an autoplay tick. */
(function (scope) {
  'use strict';
  const key = 'inside.play.v1.';
  const slotOK = (n) => Number.isInteger(n) && n >= 0 && n < 4;
  function createRecords(storage, ids) {
    const allowed = new Set(
      ids.filter((id) => id !== 'local' && /^[a-z][a-z0-9-]*$/.test(id) && !(id in Object.prototype))
    );
    const limit = Math.floor(Number.MAX_SAFE_INTEGER / Math.max(1, allowed.size));
    let saved = !!storage,
      timer,
      slot = 0,
      paused = false;
    const players = Array.from({ length: 4 }, () => ({}));
    const pending = {};
    function get(name) {
      if (!saved) return null;
      let raw;
      try {
        raw = storage.getItem(key + name);
      } catch {
        saved = false;
        return null;
      }
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    }
    function put(name, value) {
      if (!saved) return;
      try {
        storage.setItem(key + name, JSON.stringify(value));
      } catch {
        saved = false;
      }
    }
    function load(index) {
      const data = get(index);
      if (!saved) return players[index];
      const counts = {};
      if (data && typeof data === 'object' && !Array.isArray(data)) {
        for (const id of allowed) {
          const n = data[id];
          if (Number.isSafeInteger(n) && n > 0 && n <= limit) counts[id] = n;
        }
      }
      return (players[index] = counts);
    }
    const initial = get('active');
    if (slotOK(initial)) slot = initial;
    paused = get('paused') === true;
    load(slot);
    function flush() {
      clearTimeout(timer);
      timer = undefined;
      const changes = Object.keys(pending);
      if (!changes.length) return;
      // Read the latest totals first, so a stale tab doesn't replace a newer session.
      const counts = load(slot);
      for (const id of changes) {
        counts[id] = Math.min(limit, (counts[id] || 0) + pending[id]);
        delete pending[id];
      }
      put(slot, counts);
    }
    function hit(id) {
      if (paused || !allowed.has(id)) return;
      pending[id] = (pending[id] || 0) + 1;
      if (!timer) timer = setTimeout(flush, 480);
      return (players[slot][id] || 0) + pending[id];
    }
    function read() {
      const counts = { ...players[slot] };
      for (const id of Object.keys(pending))
        counts[id] = Math.min(limit, (counts[id] || 0) + pending[id]);
      return {
        slot,
        total: Object.values(counts).reduce((a, b) => a + b, 0),
        distinct: Object.keys(counts).length,
        counts,
      };
    }
    return {
      read,
      hit,
      flush,
      select(next) {
        if (!slotOK(next)) return;
        flush();
        slot = next;
        load(slot);
        put('active', slot);
      },
      pause(on) {
        flush();
        paused = !!on;
        put('paused', paused);
      },
      get paused() {
        return paused;
      },
      clear() {
        clearTimeout(timer);
        timer = undefined;
        for (const id of Object.keys(pending)) delete pending[id];
        players[slot] = {};
        put(slot, {});
      },
      refresh() {
        flush();
        load(slot);
        if (saved) {
          const value = get('paused');
          if (saved) paused = value === true;
        }
      },
      get saved() {
        return saved;
      },
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = createRecords;
  else scope.InsideRecords = createRecords;
})(globalThis);
