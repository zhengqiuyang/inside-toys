'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const motion = require('../skills/inside-explainer/assets/motion.js');

test('Manual hits interrupt rebound without deferring or losing a beat', () => {
  for (const reduced of [false, true]) {
    const notes = [],
      m = motion((kind) => notes.push(kind));
    m.load({ motion: 'press', seconds: 0.32, mallet: true });
    for (let i = 0; i < 500; i++) {
      m.begin(reduced);
      assert.equal(m.phase, 0.5);
      assert.equal(notes.length, i + 1);
      m.release();
      m.tick(0.038, reduced);
      assert.equal(m.phase, 0.5);
      if (i % 3 === 0) m.tick(0.041, reduced);
    }
    for (let i = 0; i < 20; i++) m.tick(0.025, reduced);
    assert.equal(m.phase, 1);
    assert.equal(m.moving, false);
    assert.deepEqual([...new Set(notes)], ['strike']);
    assert.equal(notes.length, 500);
  }
});
