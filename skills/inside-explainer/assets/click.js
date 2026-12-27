/* Self-contained mechanical impacts, no samples. Never start audio on page load. */
(function (scope) {
  'use strict';
  scope.InsideClick = function () {
    let context,
      active = false,
      buffer,
      last = -1;
    let output;
    const resonances = [513, 384, 683];
    const samples = new Map();
    const voices = new Set();
    let previousHit = -1;
    // A soft beater knocks the shell. The low cavity mode outlasts the short rim click.
    // Render each timbre once, then retrigger it directly on the audio clock.
    function wood(tone) {
      if (samples.has(tone)) return samples.get(tone);
      const rate = context.sampleRate;
      const sample = context.createBuffer(1, Math.ceil(rate * 0.43), rate);
      const data = sample.getChannelData(0);
      const hz = resonances[tone] || resonances[0];
      const turn = 2 * Math.PI * hz;
      let noise = 0;
      for (let i = 0; i < data.length; i++) {
        const t = i / rate;
        const a = turn * (t + 0.00065 * (1 - Math.exp(-t * 118)));
        const attack = Math.min(1, t * 1400);
        noise += 0.36 * (Math.random() * 2 - 1 - noise);
        data[i] =
          attack *
          (0.129 * Math.sin(a) * Math.exp(-18.5 * t) +
            0.074 * Math.sin(1.51 * a) * Math.exp(-37 * t) +
            0.048 * Math.sin(2.74 * a) * Math.exp(-79 * t) +
            0.019 * Math.sin(4.18 * a) * Math.exp(-141 * t) +
            0.034 * Math.sin(0.49 * a) * Math.exp(-52 * t) +
            0.083 * noise * Math.exp(-280 * t)) *
          Math.min(1, (data.length - 1 - i) / (rate * 0.004));
      }
      samples.set(tone, sample);
      return sample;
    }
    function knock(t, tone) {
      const source = context.createBufferSource();
      const level = context.createGain();
      source.buffer = wood(tone);
      source.playbackRate.value = 0.986 + Math.random() * 0.028;
      level.gain.value = (t - previousHit < 0.065 ? 0.76 : 0.97) + Math.random() * 0.045;
      previousHit = t;
      // Retire the oldest tail with a short fade, even on multi-touch bursts.
      if (voices.size >= 4) {
        const oldest = voices.values().next().value;
        voices.delete(oldest);
        oldest.level.gain.setTargetAtTime(0, t, 0.002);
        oldest.source.stop(t + 0.012);
      }
      const voice = { source, level };
      voices.add(voice);
      source.onended = () => {
        voices.delete(voice);
        source.disconnect();
        level.disconnect();
      };
      source.connect(level).connect(output);
      source.start(t);
    }
    function set(on) {
      if (!on) {
        active = false;
        if (context && output) output.gain.setTargetAtTime(0, context.currentTime, 0.006);
        return false;
      }
      try {
        if (!context) {
          context = new AudioContext({ latencyHint: 'interactive' });
          output = context.createGain();
          output.connect(context.destination);
          buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.065), context.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        output.gain.setTargetAtTime(1, context.currentTime, 0.005);
        if (context.state === 'suspended' || context.state === 'interrupted')
          context.resume().catch(() => {
            active = false;
          });
        return (active = true);
      } catch (_) {
        return (active = false);
      }
    }
    function impact(time, frequency, q, gain, duration) {
      const source = context.createBufferSource(),
        filter = context.createBiquadFilter(),
        volume = context.createGain();
      source.buffer = buffer;
      filter.type = 'bandpass';
      filter.Q.value = q;
      filter.frequency.value = frequency;
      volume.gain.setValueAtTime(0.0001, time);
      volume.gain.exponentialRampToValueAtTime(gain, time + 0.0011);
      volume.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      source.connect(filter).connect(volume).connect(output);
      source.start(time);
      source.stop(time + duration);
    }
    // A contact follows the moving parts. A fast drag can cross several
    // thresholds between frames. Cap it at one impact per sample of motion.
    const contacts = {
      zipper: [11, 2550, 0.17, 0.024],
      flipclock: [4, 1230, 0.24, 0.042],
      chatter: [3, 1640, 0.24, 0.04],
      whack: [[0.113, 0.449, 0.772], 470, 0.37, 0.049],
      typewriter: [[0.46, 0.83], 1920, 0.28, 0.036],
      popcorn: [[0.1, 0.18, 0.28, 0.36, 0.465, 0.61, 0.69, 0.81], 820, 0.22, 0.04],
      cork: [[0.17, 0.32, 0.49, 0.95], 515, 0.2, 0.044],
      umbrella: [[0.16, 0.92], 2050, 0.21, 0.043],
      pump: [[0.13, 0.48, 0.89], 790, 0.14, 0.055],
      windshield: [[0.22, 0.71], 920, 0.15, 0.062],
      semaphore: [[0.48, 0.9], 1170, 0.2, 0.038],
      stapler: [[0.45, 0.69], 2160, 0.33, 0.033],
      pencilsharpener: [8, 1680, 0.14, 0.036],
      coffeemill: [9, 555, 0.18, 0.053],
      crane: [12, 1930, 0.13, 0.034],
      yoyo: [[0.49, 0.95], 516, 0.16, 0.033],
      penguin: [[0.16, 0.8], 710, 0.21, 0.051],
      bunny: [[0.33, 0.87], 1090, 0.17, 0.046],
      ufo: [[0.18, 0.45, 0.86], 661, 0.15, 0.05],
    };
    let lastContact = -1;
    function move(id, from, to) {
      if (
        !active ||
        document.hidden ||
        !Object.hasOwn(contacts, id) ||
        from === to ||
        context.state === 'closed'
      )
        return;
      const [stops, hz, gain, decay] = contacts[id];
      const lo = Math.min(from, to),
        hi = Math.max(from, to);
      const crossed = Array.isArray(stops)
        ? stops.some((s) => lo < s && s <= hi)
        : Math.floor(lo * stops) !== Math.floor(hi * stops);
      const now = context.currentTime;
      if (!crossed || now - lastContact < 0.028) return;
      lastContact = now;
      const f = hz * (0.95 + Math.random() * 0.1);
      if (id === 'popcorn') {
        glide(now, 394 + Math.random() * 145, 121, 0.062, 0.044);
      } else if (id === 'flipclock' || id === 'chatter' || id === 'typewriter') {
        impact(now + 0.012, f * 0.38, 3, gain * 0.74, 0.047);
      } else if (id === 'whack') {
        glide(now, 286, 123, 0.095, 0.052);
      }
      impact(now, f, id === 'pump' || id === 'windshield' ? 0.72 : 2.65, gain, decay);
    }
    function glide(time, hz, end, duration, level) {
      const oscillator = context.createOscillator(),
        gain = context.createGain();
      oscillator.frequency.setValueAtTime(hz, time);
      oscillator.frequency.exponentialRampToValueAtTime(end, time + duration);
      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(level, time + 0.003);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
      oscillator.connect(gain).connect(output);
      oscillator.start(time);
      oscillator.stop(time + duration);
    }
    function play(kind, material, tone = 0) {
      if (!active || document.hidden || context.state === 'closed') return;
      // Schedule even while resume() is pending, otherwise the very first tap gets lost.
      if (material === 'mokugyo') {
        if (kind === 'strike') knock(context.currentTime, tone);
        return;
      }
      const t = context.currentTime;
      if (material === 'drum' && kind === 'strike') {
        impact(t, 214, 17, 0.53, 0.21);
        impact(t, 362, 12, 0.19, 0.14);
        impact(t, 1760, 1.8, 0.18, 0.034);
        return;
      }
      if (material === 'smash' && kind === 'strike') {
        impact(t, 475, 5, 0.5, 0.07);
        impact(t, 2415, 3.2, 0.33, 0.032);
        impact(t + 0.039, 840, 4, 0.18, 0.052);
        return;
      }
      if (material === 'doorstop') {
        if (kind === 'up') {
          glide(t, 263, 122, 0.49, 0.058);
          glide(t, 530, 244, 0.29, 0.026);
        }
        impact(t, kind === 'up' ? 940 : 520, 3, 0.18, 0.037);
        return;
      }
      if (Object.hasOwn(contacts, material)) {
        if (kind === 'turn' || kind === 'up') return;
        impact(t, material === 'typewriter' ? 2120 : 760, 2.4, 0.15, 0.032);
        return;
      }
      // The same single strike excites several inharmonic modes of the bell.
      if (kind === 'chime') {
        for (const [hz, level, decay] of [
          [1512, 0.051, 1.28],
          [2569, 0.018, 0.54],
          [3890, 0.012, 0.19],
          [5823, 0.004, 0.083],
        ]) {
          const mode = context.createOscillator(),
            volume = context.createGain();
          mode.frequency.value = hz;
          volume.gain.setValueAtTime(0.0001, t);
          volume.gain.exponentialRampToValueAtTime(level, t + 0.0025);
          volume.gain.exponentialRampToValueAtTime(0.0001, t + decay);
          mode.connect(volume).connect(output);
          mode.start(t);
          mode.stop(t + decay);
        }
        last = t;
        return;
      }
      if (kind === 'turn' && t - last < 0.043) return;
      last = t;
      if (material === 'camera') {
        impact(t, kind === 'up' ? 1100 : 1840, 2.3, 0.24, 0.051);
        if (kind !== 'up') impact(t + 0.032, 605, 2.7, 0.26, 0.048);
        return;
      }
      if (['stamp', 'punch', 'lock'].includes(material)) {
        impact(t, kind === 'up' ? 1270 : 455, 2.6, 0.28, 0.051);
        impact(t + 0.008, material === 'stamp' ? 291 : 1980, 2.1, 0.16, 0.047);
        return;
      }
      if (material === 'capsule' && kind === 'drop') {
        impact(t, 1130, 4, 0.31, 0.054);
        impact(t + 0.013, 504, 3.1, 0.29, 0.051);
        impact(t + 0.074, 1290, 4, 0.18, 0.04);
        return;
      }
      if (material === 'fan') {
        impact(t, 2210, 0.7, 0.026, 0.058);
        impact(t + 0.008, 980, 1.1, 0.022, 0.042);
        return;
      }
      if (material === 'spinner') {
        impact(t, 690, 2.2, 0.042, 0.055);
        return;
      }
      if (material === 'switches') {
        impact(t, kind === 'up' ? 2060 : 1670, 3.1, 0.22, 0.033);
        impact(t + 0.014, kind === 'up' ? 630 : 480, 5, 0.17, 0.056);
        return;
      }
      if (material === 'dial') {
        impact(t, kind === 'turn' ? 1860 : 870, 4, 0.14, 0.031);
        impact(t + 0.009, kind === 'turn' ? 890 : 480, 3, 0.12, 0.033);
        return;
      }
      if (material === 'pinwheel') {
        impact(t, 1230, 0.75, 0.026, 0.059);
        return;
      }
      if (material === 'pop') {
        impact(t, kind === 'up' ? 680 : 470, 7, 0.34, 0.074);
        impact(t + 0.009, kind === 'up' ? 390 : 260, 6, 0.28, 0.08);
        return;
      }
      if (material === 'counter') {
        impact(t, kind === 'up' ? 1590 : 2540, 4, 0.14, 0.038);
        if (kind === 'down') impact(t + 0.018, 780, 5, 0.21, 0.043);
        return;
      }
      if (material === 'binder') {
        impact(t, kind === 'up' ? 3620 : 2150, 6, 0.18, 0.045);
        impact(t + 0.004, 895, 4, 0.19, 0.052);
        return;
      }
      if (material === 'bird' || material === 'clothespin') {
        impact(t, 773, 5.2, 0.21, 0.023);
        impact(t + 0.006, 328, 3.2, 0.23, 0.04);
        return;
      }
      if (material === 'wheel') {
        impact(t, 1120, 2.1, 0.075, 0.019);
        impact(t + 0.002, 278, 4.4, 0.1, 0.026);
        return;
      }
      if (material === 'bell') {
        impact(t, 470, 3.6, 0.12, 0.035);
        return;
      }
      if (kind === 'turn') {
        impact(t, 1900, 2, 0.065, 0.019);
        impact(t + 0.003, 358, 4, 0.086, 0.027);
        return;
      }
      const lift = kind === 'up',
        p = material === 'rocker' ? 0.6 : material === 'switch' ? 0.78 : 1;
      impact(t, (lift ? 2380 : 1320) * p, 3.8, 0.21, 0.039);
      impact(t + 0.002, 548 * p, 3.4, 0.33, 0.052);
      impact(t + (lift ? 0.018 : 0.01), (lift ? 1130 : 3870) * p, 4, 0.14, 0.034);
    }
    return {
      set,
      play,
      move,
      get active() {
        return active;
      },
    };
  };
})(globalThis);
