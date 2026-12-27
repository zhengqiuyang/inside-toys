/* Persistent positions for two press mechanisms. State lives only on this desk. */
(function (scope) {
  'use strict';
  function InsideTactile(item, cue = () => {}) {
    const id = item.originalId || item.id;
    if (item.motion !== 'press' || !['counter', 'pop'].includes(id)) return null;
    const keys = new Set(item.parts.map((p) => p.id));
    const bubbles = Array.from({ length: 16 }, (_, i) => 'pop-' + String(i + 1).padStart(2, '0'));
    const board = id === 'pop';
    if (!(board ? bubbles : ['ones', 'tens', 'plunger', 'reset']).every((k) => keys.has(k)))
      return null;
    const levels = board ? new Map(bubbles.map((k) => [k, 0])) : null,
      down = new Set();
    let count = 0,
      turn = 0;
    function toggle(key) {
      if (!levels?.has(key)) return;
      if (down.has(key)) down.delete(key);
      else down.add(key);
      cue(down.has(key) ? 'down' : 'up', 'pop');
    }
    function next() {
      if (!board) {
        count = (count + 1) % 100;
        turn = 1;
      } else if (down.size === bubbles.length) {
        down.clear();
        cue('up', 'pop');
      } else toggle(bubbles.find((k) => !down.has(k)));
    }
    function tick(dt, reduced) {
      if (!board) {
        turn = reduced ? 0 : Math.max(0, turn - dt * 9);
        return turn > 0;
      }
      let moving = false;
      const step = reduced ? 1 : dt * 5;
      for (const [key, level] of levels) {
        const goal = down.has(key) ? 0.5 : 0;
        if (level === goal) continue;
        const value = Math.abs(goal - level) <= step ? goal : level + Math.sign(goal - level) * step;
        levels.set(key, value);
        moving ||= value !== goal;
      }
      return moving;
    }
    return {
      levels,
      toggle,
      next,
      tick,
      reset() {
        down.clear();
        count = turn = 0;
      },
      get display() {
        return board ? down.size + '/16' : String(count).padStart(2, '0');
      },
      // Keep forward rotation through 99 → 00, including the tens drum.
      get digits() {
        return board ? undefined : (count === 0 && turn ? 100 : count) - turn * turn;
      },
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = InsideTactile;
  else scope.InsideTactile = InsideTactile;
})(globalThis);
