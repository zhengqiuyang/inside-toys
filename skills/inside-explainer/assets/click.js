/* Self-contained mechanical impacts, no samples. Never start audio on page load. */
(function (scope) {
  'use strict';
  scope.InsideClick = function () {
    let context,
      active = false,
      buffer,
      last = -1;
    let output;
    function set(on) {
      if (!on) {
        active = false;
        if (context && output) output.gain.setTargetAtTime(0, context.currentTime, 0.006);
        return false;
      }
      try {
        if (!context) {
          context = new AudioContext();
          output = context.createGain();
          output.connect(context.destination);
          buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.065), context.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        }
        output.gain.setTargetAtTime(1, context.currentTime, 0.005);
        if (context.state === 'suspended')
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
    function play(kind, material) {
      if (!active || document.hidden || context.state !== 'running') return;
      const t = context.currentTime;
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
      if (t - last < 0.043) return;
      last = t;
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
      get active() {
        return active;
      },
    };
  };
})(globalThis);
