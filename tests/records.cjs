'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const createRecords = require('../play/records.js');

const ids = ['mokugyo', 'bell', 'camera'];

function memory(initial = null) {
  const data = new Map();
  return {
    writes: 0,
    getItem(key) {
      return data.get(String(key)) ?? initial;
    },
    setItem(key, value) {
      this.writes++;
      data.set(String(key), String(value));
    },
    removeItem(key) {
      data.delete(String(key));
    },
  };
}

function check(records, slot, expected = {}) {
  const { slot: current, total, distinct, counts } = records.read();
  assert.equal(current, slot);
  assert.equal(
    total,
    Object.values(expected).reduce((n, count) => n + count, 0)
  );
  assert.equal(distinct, Object.keys(expected).length);
  for (const id of ids) assert.equal(counts[id] ?? 0, expected[id] ?? 0, id);
  for (const id of Object.keys(counts)) assert.ok(ids.includes(id), 'unexpected id ' + id);
}

test('Rapid taps count immediately and a single flush preserves the whole batch', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  check(records, 0);
  assert.equal(records.saved, true);
  const before = storage.writes;
  for (let i = 0; i < 120; i++) records.hit('mokugyo');
  records.hit('bell');
  check(records, 0, { mokugyo: 120, bell: 1 });
  assert.ok(storage.writes - before < 121, 'do not write on every tap');
  records.flush();
  assert.ok(storage.writes > before);
  check(createRecords(storage, ids), 0, { mokugyo: 120, bell: 1 });
});

test('Switching slots keeps pending hits, remembers the last player and clears only that player', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  for (let slot = 0; slot < 4; slot++) {
    records.select(slot);
    check(records, slot);
    for (let i = 0; i <= slot; i++) records.hit('bell');
  }
  records.select(2);
  check(records, 2, { bell: 3 });
  records.flush();
  const resumed = createRecords(storage, ids);
  check(resumed, 2, { bell: 3 });
  resumed.hit('camera');
  resumed.clear();
  check(resumed, 2);
  resumed.flush();
  const restored = createRecords(storage, ids);
  check(restored, 2);
  for (const slot of [0, 1, 3]) {
    restored.select(slot);
    check(restored, slot, { bell: slot + 1 });
  }
  restored.flush();
});

test('Local models, unknown names and inherited object keys never count', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  records.hit('camera');
  for (const id of ['local', 'unknown', '', '__proto__', 'constructor', 'toString', 'hasOwnProperty'])
    records.hit(id);
  check(records, 0, { camera: 1 });
  records.flush();
  check(createRecords(storage, ids), 0, { camera: 1 });
});

test('A caller cannot edit current or persisted counts through an old snapshot', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  records.hit('mokugyo');
  const snapshot = records.read();
  records.hit('mokugyo');
  assert.equal(snapshot.counts.mokugyo, 1);
  Reflect.set(snapshot, 'slot', 3);
  Reflect.set(snapshot, 'total', 0);
  Reflect.set(snapshot.counts, 'bell', 80);
  Reflect.deleteProperty(snapshot.counts, 'mokugyo');
  check(records, 0, { mokugyo: 2 });
  records.flush();
  check(createRecords(storage, ids), 0, { mokugyo: 2 });
});

test('Recover from unreadable or malformed data without trusting stale totals or foreign keys', () => {
  for (const bad of [
    'invalid JSON',
    'null',
    '[]',
    'false',
    '"bad"',
    '{"slot":99,"total":42,"counts":{"__proto__":3,"bell":-1}}',
    '{"slot":-1,"slots":"bad"}',
  ]) {
    const storage = memory(bad);
    const records = createRecords(storage, ids);
    check(records, 0);
    records.hit('bell');
    records.flush();
    check(createRecords(storage, ids), 0, { bell: 1 });
  }
});

test('Unavailable storage and failed reads or writes preserve in-memory play', () => {
  const denied = () => {
    throw Error('Storage unavailable');
  };
  for (const storage of [
    null,
    { getItem: denied, setItem() {} },
    { getItem: () => null, setItem: denied },
  ]) {
    const records = createRecords(storage, ids);
    records.hit('camera');
    records.flush();
    assert.equal(records.saved, false);
    check(records, 0, { camera: 1 });
    records.select(1);
    records.hit('bell');
    records.flush();
    check(records, 1, { bell: 1 });
    records.clear();
    check(records, 1);
    records.select(0);
    check(records, 0, { camera: 1 });
    records.flush();
  }
});

test('Pausing saves prior taps, blocks new ones across reload and resumes cleanly', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  assert.equal(records.paused, false);
  records.hit('mokugyo');
  records.pause(true);
  assert.equal(records.paused, true);
  records.hit('bell');
  check(records, 0, { mokugyo: 1 });
  const resumed = createRecords(storage, ids);
  assert.equal(resumed.paused, true);
  resumed.hit('camera');
  check(resumed, 0, { mokugyo: 1 });
  resumed.pause(false);
  resumed.hit('bell');
  resumed.flush();
  const restored = createRecords(storage, ids);
  assert.equal(restored.paused, false);
  check(restored, 0, { mokugyo: 1, bell: 1 });
});

test('Two tabs merge pending taps; refresh sees the other tab’s additions and clear', () => {
  const storage = memory();
  const a = createRecords(storage, ids);
  const b = createRecords(storage, ids);
  a.hit('bell');
  b.hit('bell');
  a.hit('camera');
  b.hit('mokugyo');
  a.flush();
  b.refresh();
  const merged = { bell: 2, camera: 1, mokugyo: 1 };
  check(b, 0, merged);
  a.refresh();
  check(a, 0, merged);
  a.clear();
  b.refresh();
  check(b, 0);
  b.hit('bell');
  b.flush();
  a.refresh();
  check(a, 0, { bell: 1 });
});

test('Corrupt counts cannot inflate the total and invalid slot selections leave play untouched', () => {
  const storage = memory('{"bell":1.25,"camera":"2","mokugyo":1e300,"local":8,"__proto__":7}');
  const records = createRecords(storage, ids);
  check(records, 0);
  records.select(1);
  records.hit('camera');
  for (const invalid of [-1, 4, 2.5, '3', NaN, null]) {
    records.select(invalid);
    check(records, 1, { camera: 1 });
  }
  records.flush();
  check(createRecords(storage, ids), 1, { camera: 1 });
});

test('A write failure after a successful flush keeps old and pending hits together', () => {
  const storage = memory();
  const records = createRecords(storage, ids);
  records.hit('bell');
  records.flush();
  assert.equal(records.saved, true);
  storage.setItem = () => {
    throw Error('Quota exceeded');
  };
  records.hit('bell');
  records.hit('camera');
  records.flush();
  assert.equal(records.saved, false);
  records.refresh();
  check(records, 0, { bell: 2, camera: 1 });
  records.pause(true);
  records.hit('camera');
  records.pause(false);
  check(records, 0, { bell: 2, camera: 1 });
});
