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
          // Keep the noise alive until even the longest drum envelope has faded.
          buffer = context.createBuffer(1, Math.ceil(context.sampleRate * 0.25), context.sampleRate);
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
      lathe: [7, 511, 0.22, 0.057],
      bowling: [[0.153, 0.58, 0.628, 0.708], 592, 0.22, 0.064],
      pinart: [9, 650, 0.22, 0.057],
      planer: [6, 582, 0.22, 0.057],
      loom: [[0.12, 0.34, 0.48, 0.65, 0.86], 941, 0.22, 0.057],
      billiard: [[0.154, 0.523, 0.652], 1255, 0.22, 0.057],
      croquet: [[0.197, 0.498], 900, 0.22, 0.057],
      concertina: [5, 560, 0.22, 0.057],
      putting: [[0.177, 0.647], 1155, 0.22, 0.057],
      stilts: [2, 371, 0.22, 0.057],
      boxing: [3, 360, 0.22, 0.057],
      stress: [[0.264, 0.478, 0.714], 767, 0.242, 0.045],
      rotaryphone: [11, 1214, 0.242, 0.045],
      cassette: [7, 730, 0.242, 0.045],
      snapband: [[0.181, 0.43, 0.681], 1449, 0.242, 0.045],
      ticket: [8, 1289, 0.242, 0.045],
      instant: [[0.119, 0.41, 0.581], 632, 0.242, 0.045],
      slideviewer: [[0.136, 0.476, 0.831], 1394, 0.242, 0.045],
      clicker: [[0.148, 0.553, 0.753], 1701, 0.242, 0.045],
      floppy: [[0.169, 0.448, 0.72], 1320, 0.242, 0.045],
      inverter: [8, 1538, 0.242, 0.045],
      mouse: [[0.125, 0.513, 0.697], 1284, 0.242, 0.045],
      calculator: [[0.143, 0.473, 0.689], 1009, 0.242, 0.045],
      darts: [[0.161, 0.687], 737, 0.242, 0.045],
      cdrom: [[0.191, 0.543, 0.811], 1069, 0.242, 0.045],
      liveplug: [[0.273, 0.703], 1470, 0.242, 0.045],
      drillpress: [6, 1880, 0.187, 0.044],
      ruler: [[0.239, 0.53, 0.637], 2030, 0.187, 0.044],
      bandsaw: [8, 1728, 0.187, 0.044],
      checkvalve: [[0.248, 0.71], 1659, 0.187, 0.044],
      metronome: [[0.01, 0.5], 1734, 0.187, 0.044],
      injection: [3, 1445, 0.187, 0.044],
      universal: [4, 1327, 0.187, 0.044],
      camlock: [[0.211, 0.521, 0.75], 1496, 0.187, 0.044],
      clutch: [5, 1233, 0.187, 0.044],
      safebox: [[0.12, 0.31, 0.438, 0.727], 1107, 0.187, 0.044],
      coinspin: [8, 2167, 0.187, 0.044],
      gearbox: [9, 1401, 0.187, 0.044],
      piston: [4, 1270, 0.187, 0.044],
      steamvalve: [5, 1005, 0.187, 0.044],
      differential: [7, 1361, 0.187, 0.044],
      elevator: [[0.144, 0.519, 0.83], 1654, 0.187, 0.044],
      zipline: [10, 1360, 0.187, 0.044],
      garage: [9, 1265, 0.187, 0.044],
      parking: [4, 1100, 0.187, 0.044],
      racktrain: [9, 1480, 0.187, 0.044],
      railpoint: [[0.288, 0.711], 1288, 0.187, 0.044],
      relaybell: [[0.09, 0.516], 2169, 0.187, 0.044],
      pantograph: [[0.166, 0.71], 1677, 0.187, 0.044],
      landinggear: [[0.154, 0.461, 0.88], 1289, 0.187, 0.044],
      curling: [5, 680, 0.105, 0.092],
      record: [6, 728, 0.105, 0.092],
      boombox: [5, 424, 0.105, 0.092],
      suction: [[0.204, 0.679], 932, 0.105, 0.092],
      speaker: [5, 289, 0.125, 0.056],
      trampoline: [[0.136, 0.593], 554, 0.105, 0.092],
      clothroller: [7, 971, 0.105, 0.092],
      vault: [[0.285, 0.604], 388, 0.105, 0.092],
      trackball: [5, 859, 0.105, 0.092],
      swing: [3, 663, 0.105, 0.092],
      lasso: [4, 1063, 0.105, 0.092],
      badminton: [[0.196, 0.567], 1241, 0.105, 0.092],
      skipping: [3, 798, 0.105, 0.092],
      hula: [4, 930, 0.105, 0.092],
      frisbee: [5, 1983, 0.057, 0.14],
      hotair: [4, 1006, 0.057, 0.14],
      parasail: [6, 1983, 0.057, 0.14],
      glider: [5, 934, 0.057, 0.14],
      windsock: [6, 1381, 0.057, 0.14],
      dryer: [7, 977, 0.057, 0.14],
      parachute: [6, 1666, 0.057, 0.14],
      diving: [[0.095, 0.623, 0.665, 0.727], 795, 0.135, 0.075],
      rowing: [4, 838, 0.135, 0.075],
      cableboat: [7, 633, 0.135, 0.075],
      lavabottle: [4, 382, 0.135, 0.075],
      bathtub: [8, 1238, 0.135, 0.075],
      shiplock: [5, 1138, 0.135, 0.075],
      dock: [5, 793, 0.135, 0.075],
      ferry: [6, 715, 0.135, 0.075],
      raft: [7, 911, 0.135, 0.075],
      paddle: [8, 725, 0.135, 0.075],
      goal: [[0.179, 0.59, 0.662], 415, 0.225, 0.09],
      harddisk: [6, 971, 0.114, 0.058],
      lighthouse: [5, 672, 0.114, 0.058],
      ballooncar: [9, 927, 0.114, 0.058],
      printer: [9, 1088, 0.114, 0.058],
      shredder: [11, 670, 0.114, 0.058],
      copier: [6, 1222, 0.114, 0.058],
      funicular: [8, 997, 0.114, 0.058],
      film: [7, 960, 0.114, 0.058],
      domino: [13, 909, 0.22, 0.057],
      kendama: [[0.28, 0.58, 0.79], 510, 0.22, 0.057],
      hanoi: [7, 666, 0.22, 0.057],
      jacob: [6, 883, 0.22, 0.057],
      tangram: [[0.19, 0.26, 0.38, 0.46, 0.56, 0.67, 0.83], 1140, 0.22, 0.057],
      springwalk: [6, 635, 0.22, 0.057],
      ballmaze: [9, 795, 0.22, 0.057],
      ringtoss: [[0.23, 0.57, 0.683, 0.716, 0.854], 1100, 0.22, 0.057],
      tablefootball: [[0.214, 0.327, 0.592, 0.815], 684, 0.22, 0.057],
      trebuchet: [[0.263, 0.418, 0.74, 0.83], 512, 0.22, 0.057],
      slicer: [6, 2101, 0.187, 0.044],
      firetruck: [14, 2155, 0.187, 0.044],
      nutcracker: [[0.346, 0.473, 0.719], 876, 0.187, 0.044],
      garlic: [[0.29, 0.52, 0.58, 0.84], 985, 0.187, 0.044],
      egg: [8, 2788, 0.187, 0.044],
      bottle: [[0.163, 0.338, 0.5, 0.812], 2157, 0.187, 0.044],
      windchime: [[0.24, 0.472], 3232, 0.095, 0.04],
      timer: [24, 1680, 0.187, 0.044],
      cherry: [[0.237, 0.526, 0.734], 1272, 0.242, 0.045],
      icecream: [[0.451, 0.689], 1330, 0.242, 0.045],
      cupstack: [12, 1450, 0.242, 0.045],
      candy: [8, 1840, 0.242, 0.045],
      lotus: [6, 1807, 0.044, 0.092],
      pasta: [9, 705, 0.105, 0.092],
      sifter: [14, 2455, 0.077, 0.092],
      wheelbarrow: [4, 533, 0.105, 0.092],
      scale: [[0.288, 0.41, 0.661, 0.85], 477, 0.105, 0.092],
      marblerun: [[0.12, 0.26, 0.427, 0.548, 0.632, 0.729, 0.903], 1356, 0.234, 0.092],
      dandelion: [6, 1213, 0.057, 0.14],
      sprinkler: [8, 2091, 0.057, 0.14],
      snowblower: [11, 1582, 0.057, 0.14],
      kettle: [[0.343, 0.427, 0.493, 0.578, 0.664], 1983, 0.057, 0.14],
      kitchenroll: [11, 2508, 0.057, 0.14],
      weathercock: [4, 630, 0.057, 0.14],
      sundial: [3, 795, 0.039, 0.14],
      flytrap: [[0.191, 0.355, 0.444, 0.782], 1289, 0.168, 0.14],
      watering: [[0.416, 0.479, 0.552, 0.61, 0.663, 0.72], 984, 0.135, 0.075],
      waterwheel: [10, 641, 0.135, 0.075],
      rainmeter: [[0.34, 0.772], 1275, 0.237, 0.075],
      quoit: [[0.166, 0.352, 0.412, 0.635, 0.697, 0.86], 831, 0.135, 0.075],
      salad: [14, 1090, 0.114, 0.058],
      sweeper: [14, 1233, 0.114, 0.058],
      kaleido: [9, 2176, 0.114, 0.058],
      harvester: [10, 523, 0.114, 0.058],
      honey: [8, 581, 0.114, 0.058],
      spiro: [24, 2350, 0.077, 0.058],
      zoetrope: [12, 1388, 0.114, 0.058],
      greenhouse: [4, 840, 0.114, 0.058],
      gyroscope: [6, 549, 0.067, 0.058],
      conveyor: [12, 891, 0.114, 0.058],
      potato: [13, 1397, 0.114, 0.058],
      drawell: [12, 555, 0.114, 0.058],
      bulldozer: [5, 511, 0.225, 0.09],
      roadroller: [7, 280, 0.225, 0.09],
      garbage: [[0.31, 0.428, 0.594, 0.736], 381, 0.225, 0.09],
      dumptruck: [[0.262, 0.395, 0.702, 0.88], 429, 0.225, 0.09],
      towtruck: [9, 498, 0.14, 0.09],
      baler: [[0.176, 0.47, 0.596, 0.766], 381, 0.225, 0.09],
      millstone: [12, 357, 0.126, 0.09],
      oilpump: [4, 395, 0.225, 0.09],
      scissorjack: [12, 883, 0.126, 0.048],
      frog: [[0.274, 0.584, 0.854], 822, 0.25, 0.052],
      dispenser: [[0.285, 0.326, 0.369, 0.417, 0.66, 0.708, 0.76], 2665, 0.18, 0.052],
      diver: [[0.168, 0.302, 0.65, 0.876], 625, 0.137, 0.065],
      ratchet: [
        [
          0.14, 0.161, 0.185, 0.213, 0.23, 0.39, 0.412, 0.437, 0.46, 0.48, 0.64, 0.662, 0.688, 0.708,
          0.731, 0.89, 0.912, 0.941, 0.958, 0.98,
        ],
        1951,
        0.23,
        0.032,
      ],
      elephant: [[0.267, 0.324, 0.426, 0.501, 0.618, 0.747], 1422, 0.186, 0.068],
      corrector: [13, 2199, 0.124, 0.04],
      magnet: [[0.29, 0.307, 0.324, 0.75, 0.77, 0.79], 3017, 0.27, 0.05],
      microscope: [11, 1778, 0.15, 0.032],
      dino: [[0.19, 0.45, 0.765], 648, 0.36, 0.072],
      compass: [17, 2855, 0.062, 0.067],
      sandtrace: [11, 1690, 0.051, 0.093],
      telescope: [[0.1, 0.241, 0.59, 0.697, 0.945], 988, 0.14, 0.064],
      jellyfish: [[0.23, 0.352, 0.487, 0.68], 1013, 0.103, 0.081],
      projector: [17, 1478, 0.185, 0.047],
      periscope: [[0.3, 0.7], 1748, 0.165, 0.028],
      vise: [9, 791, 0.178, 0.052],
      seal: [[0.274, 0.728], 425, 0.28, 0.089],
      piano: [[0.454], 1308, 0.17, 0.033],
      prism: [[0.18, 0.68], 1971, 0.12, 0.042],
      windturbine: [6, 597, 0.058, 0.181],
      peacock: [13, 2921, 0.079, 0.065],
      pencil: [[0.232, 0.453, 0.695, 0.875], 2314, 0.227, 0.032],
      airfoil: [13, 1041, 0.044, 0.135],
      dynamo: [[0.246, 0.746], 697, 0.15, 0.057],
      turtle: [[0.31, 0.686], 661, 0.18, 0.044],
      abacus: [5, 1027, 0.26, 0.041],
      pulley: [8, 698, 0.134, 0.059],
      balance: [[0.22, 0.58, 0.843], 1269, 0.136, 0.053],
      crab: [8, 1372, 0.141, 0.044],
      holebinder: [[0.243, 0.756], 1824, 0.31, 0.038],
      wave: [14, 430, 0.083, 0.07],
      winch: [25, 2360, 0.183, 0.043],
      butterfly: [4, 1540, 0.063, 0.121],
      blender: [18, 644, 0.085, 0.084],
      siphon: [12, 1205, 0.112, 0.07],
      turnstile: [[0.301, 0.627, 0.967], 696, 0.22, 0.072],
      snail: [[0.27, 0.73], 950, 0.098, 0.085],
      foldchair: [[0.179, 0.494, 0.91], 697, 0.231, 0.053],
      bottlebank: [[0.296, 0.389, 0.673, 0.77, 0.868], 2896, 0.31, 0.036],
      propeller: [10, 848, 0.104, 0.085],
      woodpecker: [7, 942, 0.31, 0.054],
      lamp: [[0.11, 0.71, 0.92], 841, 0.15, 0.05],
      camtoy: [7, 596, 0.17, 0.062],
      cement: [14, 536, 0.116, 0.054],
      monkey: [[0.174, 0.405, 0.666, 0.82], 729, 0.167, 0.056],
      ironer: [[0.239, 0.441, 0.5, 0.614], 2897, 0.16, 0.153],
      arch: [[0.429, 0.51, 0.965], 439, 0.32, 0.064],
      screw: [5, 775, 0.14, 0.067],
      buoy: [6, 1117, 0.08, 0.086],
      excavator: [[0.17, 0.39, 0.531, 0.786, 0.942], 303, 0.19, 0.082],
      carousel: [8, 651, 0.13, 0.053],
      espresso: [[0.24, 0.4, 0.46, 0.5, 0.56, 0.62, 0.67, 0.86], 1360, 0.13, 0.073],
      maraca: [[0.11, 0.22, 0.33, 0.47, 0.65, 0.8, 0.93], 2610, 0.074, 0.079],
      forklift: [17, 1189, 0.12, 0.039],
      viking: [[0.12, 0.25, 0.39, 0.62, 0.75, 0.89], 452, 0.16, 0.08],
      juicer: [[0.232, 0.359, 0.516, 0.61, 0.697], 748, 0.19, 0.068],
      triangle: [[0.456], 3400, 0.17, 0.024],
      helicopter: [18, 230, 0.17, 0.104],
      claw: [[0.176, 0.253, 0.478, 0.702, 0.804], 1746, 0.27, 0.04],
      mixer: [15, 959, 0.086, 0.058],
      guiro: [Array.from({ length: 12 }, (_, i) => (i + 0.5) / 12), 1490, 0.29, 0.037],
      locomotive: [8, 261, 0.25, 0.108],
      pinball: [[0.176, 0.294, 0.397, 0.528, 0.664, 0.787, 0.92], 1520, 0.24, 0.038],
      waffle: [[0.42, 0.663], 540, 0.31, 0.064],
      castanet: [[0.433], 1310, 0.39, 0.04],
      drawbridge: [[0.11, 0.34, 0.49, 0.61, 0.84, 0.99], 453, 0.22, 0.066],
      duckpond: [[0.27, 0.43, 0.76], 810, 0.19, 0.065],
      soda: [[0.23, 0.41, 0.56, 0.7, 0.794], 1065, 0.236, 0.06],
      bolang: [[0.23, 0.74], 273, 0.29, 0.107],
      cablecar: [24, 697, 0.086, 0.058],
      shooter: [[0.184, 0.435, 0.513, 0.726, 0.902], 413, 0.28, 0.089],
      tap: [
        [0.16, 0.254, 0.323, 0.379, 0.416, 0.482, 0.541, 0.613, 0.691, 0.742, 0.82],
        1780,
        0.09,
        0.119,
      ],
      kalimba: [[0.5], 1795, 0.128, 0.032],
      cycle: [28, 2050, 0.094, 0.037],
      rockhorse: [[0.22, 0.479, 0.659, 0.85], 449, 0.19, 0.057],
      washer: [[0.27, 0.362, 0.454, 0.507, 0.556, 0.639, 0.711], 366, 0.18, 0.108],
      flexatone: [Array.from({ length: 8 }, (_, i) => (i + 0.5) / 8), 2112, 0.095, 0.03],
      sailboat: [12, 1331, 0.063, 0.116],
      topsy: [[0.132, 0.19, 0.251, 0.29, 0.346, 0.41, 0.526, 0.841], 1985, 0.12, 0.071],
      hihat: [[0.432], 5360, 0.37, 0.094],
      tread: [24, 475, 0.17, 0.046],
      tumbler: [12, 820, 0.127, 0.051],
      gong: [[0.462], 610, 0.22, 0.08],
      escalator: [24, 993, 0.108, 0.052],
      skate: [[0.182, 0.75, 0.839, 0.928], 692, 0.27, 0.052],
      rainstick: [34, 3020, 0.069, 0.076],
      sewing: [12, 1760, 0.174, 0.031],
      shutter: [10, 890, 0.146, 0.04],
      vacuum: [10, 592, 0.132, 0.111],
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
    // Inharmonic partials excited by a single tap. No recorded samples.
    const resonance = {
      metronome: [[1440, 0.018, 0.053]],
      ruler: [
        [183, 0.032, 0.354],
        [207, 0.015, 0.18],
      ],
      relaybell: [
        [1301, 0.022, 0.3],
        [2913, 0.012, 0.21],
      ],
      coinspin: [[3256, 0.017, 0.084]],
      bowling: [[92, 0.031, 0.186]],
      speaker: [[102, 0.021, 0.103]],
      suction: [[311, 0.027, 0.08]],
      lavabottle: [[418, 0.012, 0.155]],
      billiard: [[1039, 0.018, 0.055]],
      windchime: [
        [1190, 0.034, 1.03],
        [2562, 0.014, 0.62],
        [3808, 0.007, 0.22],
      ],
      kettle: [[1481, 0.012, 0.194]],
      timer: [[2351, 0.004, 0.088]],
      quoit: [[226, 0.03, 0.077]],
      piano: [
        [261.6, 0.048, 0.72],
        [523.7, 0.022, 0.45],
        [788, 0.009, 0.28],
        [1060, 0.006, 0.23],
      ],
      bottlebank: [
        [2711, 0.016, 0.164],
        [3378, 0.013, 0.236],
      ],
      gong: [
        [166, 0.047, 1.64],
        [293, 0.029, 1.35],
        [403, 0.018, 0.98],
        [711, 0.015, 0.66],
        [1028, 0.009, 0.38],
      ],
      triangle: [
        [1795, 0.018, 0.88],
        [2639, 0.016, 1.39],
        [4417, 0.011, 1.12],
        [6832, 0.005, 0.67],
      ],
      kalimba: [
        [327, 0.052, 0.94],
        [1808, 0.009, 0.31],
        [3083, 0.006, 0.111],
      ],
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
      if (resonance[id]) {
        for (const [pitch, level, tail] of resonance[id]) {
          glide(now, pitch, pitch * 0.997, tail, level);
        }
      } else if (id === 'maraca' || id === 'rainstick') {
        for (let i = 1; i <= 3; i++)
          impact(
            now + i * 0.013 + Math.random() * 0.01,
            f * (0.52 + Math.random()),
            0.96,
            gain * 0.88,
            0.046
          );
      } else if (id === 'flexatone') {
        const bend = Math.sin(Math.PI * to);
        glide(now, 433 + 375 * bend, 482 + 350 * bend, 0.138, 0.029);
      } else if (id === 'bolang' || id === 'shooter') {
        glide(now, id === 'bolang' ? 278 : 153, 102, 0.128, 0.055);
      } else if (id === 'hihat') {
        impact(now + 0.008, 8270, 0.58, 0.16, 0.143);
      } else if (id === 'castanet' || id === 'guiro') {
        impact(now + 0.003, f * 0.49, 5.2, 0.27, 0.042);
      } else if (
        [
          'tap',
          'duckpond',
          'espresso',
          'juicer',
          'siphon',
          'jellyfish',
          'elephant',
          'diver',
          'propeller',
          'buoy',
          'screw',
        ].includes(id)
      ) {
        glide(now, 0.42 * f, 0.87 * f, 0.061, 0.016);
      } else if (id === 'pinball' || id === 'soda') {
        glide(now, f * 0.67, f * 0.52, 0.063, 0.034);
        impact(now + 0.008, f * 0.33, 4.5, gain, 0.056);
      } else if (id === 'popcorn') {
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
