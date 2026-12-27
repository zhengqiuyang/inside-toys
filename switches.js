(function (scope) {
  'use strict';
  scope.InsideExample = function (en) {
    const raw = scope.InsideSwitch;
    const english = [
      [
        'Top cover',
        'The opening leaves room for the cross-shaped stem. A shoulder under the cover keeps it from popping out.',
      ],
      [
        'Stem',
        'A keycap fits over the red cross. The cam on the right is enlarged so you can see it hold the leaf away from the contact.',
      ],
      [
        'Return spring',
        'One end sits on the base. The other supports the stem and pushes it back up when you release the key.',
      ],
      [
        'Moving leaf',
        'The contact closes about halfway down. Here the leaf pivots a little at the base to suggest how it flexes.',
      ],
      [
        'Fixed contact',
        'The fixed contact is connected to one of the pins. Both contacts meet well before the stem reaches the bottom.',
      ],
      [
        'Base',
        'The centre post guides the stem. Underneath, two metal pins connect to the board. Plastic posts keep the switch in position.',
      ],
    ];
    const translation = en
      ? {
          name: 'Key switch',
          intro:
            'Hold the red stem down. The two gold contacts on the right touch before the key hits bottom.',
          action: 'Press',
          stages: ['Up', 'Closed', 'Down', 'Open', 'Up'],
          sources: raw.sources.map((s) => ({ ...s, title: 'CHERRY MX2A RED' })),
          parts: raw.parts.map((p, i) => ({ ...p, name: english[i][0], note: english[i][1] })),
        }
      : {};
    return {
      ...raw,
      ...translation,
      id: 'switch',
      short: en ? 'Key switch' : '键盘轴',
      latin: 'Key switch',
      first: 'stem',
      cut: 1,
      span: 8.9,
      expandedSpan: 17.2,
      labels: [
        ['stem', -1],
        ['leaf', 1],
        ['base', 1],
      ],
      outside: [
        ['stem', -1],
        ['cover', 1],
        ['base', 1],
      ],
      build: (T) => scope.InsideSpec.create(T, raw),
    };
  };
  scope.InsideRockerData = function (en) {
    const t = (cn, eng) => (en ? eng : cn);
    const part = (id, zh, eng, cn, note, evidence = 'illustrative') => ({
      id,
      name: t(zh, eng),
      note: t(cn, note),
      evidence,
    });
    return {
      id: 'rocker',
      builtin: true,
      name: t('翘板开关', 'Rocker switch'),
      latin: 'Rocker switch',
      short: t('翘板开关', 'Rocker'),
      intro: t(
        '按一下翘板。上面右边低下去，底下的铜片却翘起了右端。',
        'Press the rocker. As the right side goes down, the right end of the copper blade lifts.'
      ),
      motion: 'toggle',
      action: t('换一边', 'Toggle'),
      seconds: 2,
      span: 10.5,
      expandedSpan: 19,
      view: [0.18, 0.2, 1],
      side: [0.75, 0.7, 1],
      first: 'bridge',
      cut: 1,
      build: scope.InsideRocker,
      stages: t(['Ⅰ 挡', '压到底', 'Ⅱ 挡', '压到底', 'Ⅰ 挡'], ['I', 'Pressed', 'II', 'Pressed', 'I']),
      labels: [
        ['rocker', -1],
        ['spring', -1],
        ['bridge', 1],
        ['contacts', 1],
      ],
      outside: [
        ['rocker', -1],
        ['housing', 1],
      ],
      parts: [
        part(
          'rocker',
          '翘板',
          'Rocker',
          '手指按下一端，另一端就翘起来。松手以后，翘板会停在刚换好的那一挡。',
          'Press one end and the opposite end rises. The rocker stays in its new position after you release it.',
          'documented'
        ),
        part(
          'pivot',
          '转轴',
          'Pivot',
          '转轴把翘板架在外壳两侧，翘板绕它来回摆。',
          'The pivot suspends the rocker between the case walls and lets it tilt.'
        ),
        part(
          'spring',
          '压簧',
          'Spring',
          '顶杆靠近中间时，弹簧被压短。过了中间，弹簧把顶杆推到另一侧。',
          'The spring compresses on the way to the middle. Past centre it pushes the plunger to the other side.',
          'documented'
        ),
        part(
          'plunger',
          '球头顶杆',
          'Plunger',
          '顶杆跟着翘板摆动。半圆形的头贴着铜片滑，滑过支点，铜片就翻过去。',
          'The rounded tip slides over the copper blade. As it crosses the support the blade snaps over.',
          'documented'
        ),
        part(
          'bridge',
          '动触片',
          'Contact blade',
          '调到四分之一速，看铜片两端。先有一端抬起，另一端才落下。',
          'Set the speed to a quarter. One end of the blade lifts off before the opposite end lands.'
        ),
        part(
          'common',
          '公共支点',
          'Common terminal',
          '中间的铜柱托住动触片，也连着底部的公共端。',
          'The central post supports the contact blade and connects it to the common terminal.',
          'documented'
        ),
        part(
          'contacts',
          '静触点',
          'Fixed contacts',
          '左右各有一个静触点。翘板在 Ⅰ 挡时，右边接通。换到 Ⅱ 挡，就轮到左边。',
          'The right contact closes in position I. The left one closes in position II.'
        ),
        part(
          'housing',
          '外壳',
          'Case',
          '外壳固定了转轴和底部的三个端子。切到剖面，能看到两端的间隙。',
          'The case holds the pivot and all three terminals in place. Use the cutaway to see the gaps at each end.'
        ),
      ],
      sources: [
        { title: 'US5343007 · Rocker switch', url: 'https://patents.justia.com/patent/5343007' },
        { title: 'US6600122 · Switch', url: 'https://patents.justia.com/patent/6600122' },
      ],
    };
  };
})(globalThis);
