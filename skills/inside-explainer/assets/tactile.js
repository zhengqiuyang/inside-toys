/* Persistent positions for press mechanisms. State lives only on this desk. */
(function (scope) {
  'use strict';
  function InsideTactile(item, cue = () => {}) {
    const id = item.originalId || item.id;
    if (item.motion !== 'press' || !['counter', 'pop', 'switches'].includes(id)) return null;
    const keys = new Set(item.parts.map((p) => p.id));
    const controls = Array.from({ length: 16 }, (_, i) => 'pop-' + String(i + 1).padStart(2, '0'));
    const switches = id === 'switches',
      board = switches || id === 'pop';
    if (switches) {
      controls.length = 0;
      for (let i = 1; i <= 4; i++) {
        if (!keys.has('lamp-' + i)) return null;
        controls.push('lever-' + i);
      }
    }
    const keyFor = (key) =>
      switches && typeof key === 'string' ? key.replace(/^lamp-/, 'lever-') : key;
    if (!(board ? controls : ['ones', 'tens', 'plunger', 'reset']).every((k) => keys.has(k)))
      return null;
    const levels = board ? new Map(controls.map((k) => [k, 0])) : null,
      down = new Set();
    if (switches) for (let i = 1; i <= 4; i++) levels.set('lamp-' + i, 0);
    let count = 0,
      turn = 0;
    function toggle(key) {
      key = keyFor(key);
      if (!controls.includes(key) || !levels?.has(key)) return;
      if (down.has(key)) down.delete(key);
      else down.add(key);
      cue(down.has(key) ? 'down' : 'up', id);
    }
    function next() {
      if (!board) {
        count = (count + 1) % 100;
        turn = 1;
      } else if (down.size === controls.length) {
        down.clear();
        cue('up', id);
      } else toggle(controls.find((k) => !down.has(k)));
    }
    function tick(dt, reduced) {
      if (!board) {
        turn = reduced ? 0 : Math.max(0, turn - dt * 9);
        return turn > 0;
      }
      let moving = false;
      const step = reduced ? 1 : dt * 5;
      for (const key of controls) {
        const level = levels.get(key);
        const goal = down.has(key) ? 0.5 : 0;
        if (level === goal) continue;
        const value = Math.abs(goal - level) <= step ? goal : level + Math.sign(goal - level) * step;
        levels.set(key, value);
        if (switches) levels.set(key.replace('lever-', 'lamp-'), value);
        moving ||= value !== goal;
      }
      return moving;
    }
    return {
      levels,
      keyFor,
      toggle,
      next,
      tick,
      reset() {
        down.clear();
        count = turn = 0;
      },
      get display() {
        return board ? down.size + '/' + controls.length : String(count).padStart(2, '0');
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
