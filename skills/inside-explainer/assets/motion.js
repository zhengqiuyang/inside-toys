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
      flywheel,
      grip,
      mallet,
      impactFrame,
      rotary,
      windMode = null,
      limit = 0,
      selected = null,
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
      flywheel = !!item.flywheel;
      grip = !!item.grip;
      mallet = !!item.mallet;
      impactFrame = false;
      rotary = !!item.rotary;
      windMode = selected = null;
      phase = goal = item.start || 0;
      direction = 1;
      velocity = remaining = 0;
      held = pressure = auto = paused = false;
      next = 0;
    }
    const pressable = () => kind === 'toggle' || kind === 'press';
    const length = () => (kind === 'toggle' ? 0.5 : 1);
    // On the way back, the same angle lies on the second half of the
    // keyframe track. Each twelfth of a revolution of the cam is a detent.
    function wind(n, manual = true) {
      if (!rotary) return;
      rest();
      limit = Math.min(10, Math.max(1, n)) * 0.05;
      selected = n % 10;
      held = true;
      windMode = manual ? 'drag' : 'drive';
      phase = goal = 0;
      cue('down');
    }
    function pullDial(change) {
      if (windMode !== 'drag') return;
      if (phase < limit && phase + change >= limit) cue('stop');
      phase = goal = Math.max(0, Math.min(limit, phase + change));
    }
    function returnDial(tap = false) {
      held = false;
      if (windMode !== 'drag') return;
      windMode = tap ? 'drive' : 'return';
      if (!tap) phase = goal = 1 - phase;
    }
    function rest() {
      windMode = null;
      impactFrame = false;
      selected = null;
      held = auto = pressure = paused = false;
      next = 0;
      velocity = remaining = 0;
      goal = phase;
    }
    function begin(reduced = false) {
      // A mallet can strike again during rebound. Never queue behind an earlier hit.
      if (mallet) {
        rest();
        phase = 0.5;
        goal = 1;
        impactFrame = true;
        cue('strike');
        return;
      }
      if (rotary) {
        wind(10, false);
        return;
      }
      if (flywheel && !reduced) {
        const stop = auto || velocity !== 0;
        rest();
        if (!stop) {
          velocity = 2.4;
          cue('turn');
        }
        return;
      }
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
      if (windMode === 'drag') returnDial();
      held = false;
    }
    function tick(dt, reduced = false) {
      const step = Math.min(Math.max(dt, 0), 0.1) * rate;
      if (paused || !step) return false;
      const previous = phase;
      if (impactFrame) {
        impactFrame = false;
        return true;
      }
      if (mallet && !auto) {
        phase = reduced ? goal : Math.min(goal, phase + step / 0.32);
        return phase !== previous;
      }
      if (windMode) {
        if (windMode === 'drive') {
          if (phase < limit) {
            phase = goal = Math.min(limit, phase + (reduced ? 1 : step * 0.92));
            if (phase === limit) cue('stop');
          } else if (!held) {
            phase = goal = 1 - limit;
            windMode = 'return';
          }
        } else if (windMode === 'return') {
          phase = goal = Math.min(1, phase + (reduced ? 1 : step * 0.53));
          if (Math.floor(previous * 20 + 1e-6) < Math.floor(phase * 20 + 1e-6)) cue('turn');
          if (phase === 1) {
            windMode = null;
            cue('up');
          }
        }
        return phase !== previous;
      }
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
            if (mallet) {
              if (previous < 0.5 && phase >= 0.5) cue('strike');
            } else if (pressable()) cue(Math.floor(phase * n) % 2 ? 'down' : 'up');
            else cue('turn');
          }
        }
        goal = phase;
      } else if (kind === 'turn') {
        // Jumping a single-turn model to its end would return the identical pose.
        if (reduced && turns === 1 && remaining === 1) remaining = 0.25;
        if (reduced) velocity = 0;
        const d = Math.min(remaining, reduced ? remaining : step / Math.min(period * 0.45, 4));
        // Integrate drag over the entire frame. Even at low frame rates a flick
        // covers the same distance. Dry friction brings the last turn to rest.
        if (flywheel && velocity) {
          const speed = Math.abs(velocity);
          const drag = 0.92;
          const friction = 0.075;
          const time = Math.min(step, Math.log1p(speed / friction) / drag);
          const end = Math.max(0, (speed + friction) * Math.exp(-drag * time) - friction);
          const travel = (speed - end) / drag - friction * time;
          phase = wrap(phase + Math.sign(velocity) * travel);
          velocity = end < 1e-7 ? 0 : Math.sign(velocity) * end;
        } else {
          phase = wrap(phase + d + velocity * step);
          velocity *= Math.exp(-4.7 * step);
          if (Math.abs(velocity) < 0.001) velocity = 0;
        }
        remaining -= d;
        goal = phase;
      } else {
        if (goal !== phase) {
          const seconds =
            kind === 'slide' ? Math.min(period * 0.28, 1.7) : Math.min(period * 0.67, 1.45);
          // A folded steel clip closes faster than fingers squeeze it.
          const distance = reduced ? 1 : grip ? step / (pressure ? 0.34 : 0.21) : step / seconds;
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
      wind,
      pullDial,
      returnDial,
      get number() {
        return selected;
      },
      release,
      tick,
      scrub,
      play,
      pause(on) {
        paused = on;
      },
      spin(v) {
        rest();
        const max = flywheel ? 3.2 : 0.92;
        velocity = Math.max(-max, Math.min(max, v));
      },
      get velocity() {
        return velocity;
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
        return mallet ? phase === 0.5 : held || pressure;
      },
      get moving() {
        return (
          !paused &&
          (windMode === 'return' ||
            (windMode === 'drive' && (phase < limit || !held)) ||
            auto ||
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
