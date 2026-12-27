'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const tactile = require('../skills/inside-explainer/assets/tactile.js');
const pop = require('../examples/pop.inside.json');
const counter = require('../examples/counter.inside.json');

test('Counter advances through 99, wraps forward and stops on the exact face', () => {
  const toy = tactile(counter);
  for (let i = 1; i <= 100; i++) {
    toy.next();
    assert.equal(toy.display, String(i % 100).padStart(2, '0'));
    assert.equal(toy.digits, i - 1);
    assert.equal(toy.tick(1 / 30, false), true);
    assert(toy.digits > i - 1 && toy.digits < i);
    assert.equal(toy.tick(0.12, false), false);
    assert.equal(toy.digits, i % 100);
  }
  toy.next();
  toy.reset();
  assert.equal(toy.digits, 0);
  assert.equal(toy.display, '00');
});
test('A full board clears on the next press and stays at rest', () => {
  const toy = tactile({ ...pop, id: 'local', originalId: pop.id });
  for (let i = 0; i < 16; i++) {
    toy.next();
    assert.equal(toy.tick(1 / 60, false), true);
    assert.equal(toy.tick(1 / 60, true), false);
  }
  assert.equal(toy.display, '16/16');
  assert([...toy.levels.values()].every((t) => t === 0.5));
  toy.next();
  assert.equal(toy.display, '0/16');
  assert.equal(toy.tick(0.1, false), false);
  assert([...toy.levels.values()].every((t) => t === 0));
});
test('An unrelated import cannot accidentally activate a special mechanism', () => {
  assert.equal(tactile({ ...counter, parts: [counter.parts[0]] }), null);
  assert.equal(tactile({ ...pop, id: 'another' }), null);
  assert.equal(tactile({ ...pop, motion: 'turn' }), null);
});
