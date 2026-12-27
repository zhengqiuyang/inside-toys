/* Time in seconds. Every press has a definite end, even a tap between two frames. */
(function (scope) {
  'use strict';
  const clamp = (x) => Math.min(1, Math.max(0, x)),
    wrap = (x) => x - Math.floor(x);
  function InsideMotion(cue = () => {}) {
    let kind,
      period,
      turns,
      steps,
      phase = 0,
      goal = 0,
      rate = 1,
      auto = false,
      direction = 1,
      held = false,
      paused = false,
      velocity = 0,
      pressure = false,
      next = 0,
      remaining = 0;
    function load(item) {
      kind = item.motion;
      period = item.seconds;
      turns = item.turns || 1;
      steps = item.steps || 4;
      phase = goal = item.start || 0;
      direction = 1;
      velocity = remaining = 0;
      held = pressure = auto = paused = false;
      next = 0;
    }
    const pressable = () => kind === 'toggle' || kind === 'press';
    const length = () => (kind === 'toggle' ? 0.5 : 1);
    function rest() {
      held = auto = pressure = paused = false;
      next = 0;
      velocity = remaining = 0;
      goal = phase;
    }
    function begin() {
      auto = false;
      paused = false;
      velocity = 0;
      if (kind === 'turn') {
        remaining = Math.min(1, remaining + 1 / turns);
        cue('turn');
        return;
      }
      if (kind === 'slide') {
        if (goal >= 1 - 0.0001) direction = -1;
        else if (goal <= 0.0001) direction = 1;
        goal = clamp((Math.round(goal * steps) + direction) / steps);
        cue('turn');
        return;
      }
      held = true;
      if (pressure || phase !== goal) {
        next = Math.min(next + 1, 6);
        return;
      }
      const size = length();
      if (phase >= 1 - 0.000001) phase = 0;
      // A scrub can leave the mechanism halfway through a release.
      const start = size * Math.floor((phase + 0.000001) / size);
      if (phase >= start + size / 2 && phase < start + size - 0.000001) {
        goal = start + size;
        next = Math.min(next + 1, 6);
        return;
      }
      goal = start + size / 2;
      pressure = true;
      cue('down');
    }
    function release() {
      held = false;
    }
    function tick(dt, reduced = false) {
      const step = Math.min(Math.max(dt, 0), 0.1) * rate;
      if (paused || !step) return false;
      const previous = phase;
      if (auto) {
        if (kind === 'slide') {
          let u = direction > 0 ? phase : 2 - phase;
          u = (u + step / period) % 2;
          direction = u < 1 ? 1 : -1;
          phase = 1 - Math.abs(1 - u);
        } else {
          phase = wrap(phase + step / period);
          const n = kind === 'toggle' ? 4 : kind === 'press' ? 2 : turns * 9;
          if (Math.floor(previous * n) !== Math.floor(phase * n)) {
            if (pressable()) cue(Math.floor(phase * n) % 2 ? 'down' : 'up');
            else cue('turn');
          }
        }
        goal = phase;
      } else if (kind === 'turn') {
        // Jumping a single-turn model to its end would return the identical pose.
        if (reduced && turns === 1 && remaining === 1) remaining = 0.25;
        if (reduced) velocity = 0;
        const d = Math.min(remaining, reduced ? remaining : step / Math.min(period * 0.45, 4));
        phase = wrap(phase + d + velocity * step);
        remaining -= d;
        velocity *= Math.exp(-4.7 * step);
        if (Math.abs(velocity) < 0.001) velocity = 0;
        goal = phase;
      } else {
        if (goal !== phase) {
          const seconds =
            kind === 'slide' ? Math.min(period * 0.28, 1.7) : Math.min(period * 0.67, 1.45);
          const distance = reduced ? 1 : step / seconds;
          phase =
            Math.abs(goal - phase) <= distance ? goal : phase + Math.sign(goal - phase) * distance;
        }
        if (phase === goal && pressable()) {
          if (pressure && (!held || next)) {
            pressure = false;
            goal = clamp(goal + length() / 2);
            cue('up');
          } else if (!pressure && next) {
            const down = held;
            next--;
            begin();
            held = down;
          }
        }
      }
      return phase !== previous;
    }
    function scrub(p) {
      rest();
      phase = goal = clamp(p);
    }
    function play(on) {
      rest();
      auto = on;
    }
    return {
      load,
      begin,
      release,
      tick,
      scrub,
      play,
      pause(on) {
        paused = on;
      },
      spin(v) {
        rest();
        velocity = Math.max(-0.92, Math.min(0.92, v));
      },
      speed(v) {
        rate = v;
      },
      get phase() {
        return phase;
      },
      get playing() {
        return auto;
      },
      get pressed() {
        return held || pressure;
      },
      get moving() {
        return (
          !paused &&
          (auto ||
            phase !== goal ||
            next > 0 ||
            remaining > 0 ||
            velocity !== 0 ||
            (pressure && !held))
        );
      },
    };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = InsideMotion;
  scope.InsideMotion = InsideMotion;
})(globalThis);
