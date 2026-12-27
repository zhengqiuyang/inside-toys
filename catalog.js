/* Illustration notes belong to the models, independent of the page layout. */
(function (scope) {
  'use strict';
  scope.InsideLibrary = function (en) {
    const t = (zh, eng) => (en ? eng : zh);
    const part = (id, zh, eng, cn, note, evidence = 'illustrative') => ({
      id,
      name: t(zh, eng),
      note: t(cn, note),
      evidence,
    });
    const source = (title, url) => ({ title, url });
    return [
      {
        id: 'pen',
        short: t('圆珠笔', 'Pen'),
        name: t('按动圆珠笔', 'Click pen'),
        latin: 'Click pen',
        intro: t(
          '按住笔帽。松手时，橙色凸轮还会再转一点。',
          'Hold the cap down and watch the orange cam. It turns a little farther as you let go.'
        ),
        action: t('按一下', 'Press'),
        motion: 'toggle',
        seconds: 1.9,
        span: 14.8,
        expandedSpan: 21.8,
        view: [0.1, 0.23, 1],
        detail: { rotor: 4.5, guide: 5.3, barrel: 12.4, refill: 11, clip: 6 },
        stages: t(
          ['收起', '压到底', '伸出', '压到底', '收起'],
          ['Retracted', 'Down', 'Extended', 'Down', 'Retracted']
        ),
        labels: [
          ['spring', -1],
          ['refill', 1],
          ['rotor', -1],
          ['plunger', 1],
        ],
        outside: [
          ['nose', -1],
          ['barrel', 1],
          ['clip', -1],
          ['plunger', 1],
        ],
        first: 'rotor',
        cut: 1,
        build: scope.InsidePen,
        parts: [
          part(
            'nose',
            '金属笔头',
            'Nose cone',
            '尖端的小孔扶住笔芯。往里看，弹簧的一头就抵在孔后的台阶上。',
            'The bore guides the refill. A shoulder just behind it holds one end of the spring.'
          ),
          part(
            'spring',
            '复位弹簧',
            'Return spring',
            '按下时，笔芯上的挡圈把弹簧压短。松开后，弹簧把笔芯往回推。',
            'A collar on the refill compresses the spring. Release the cap and the spring pushes the refill back.',
            'documented'
          ),
          part(
            'refill',
            '笔芯',
            'Refill',
            '贴着笔头看。两次按到底，笔尖伸出的长度差不多，松手后停的位置却不同。',
            'Watch the tip. It reaches about the same point on both presses, yet comes to rest in two different places.'
          ),
          part(
            'barrel',
            '外筒',
            'Barrel',
            '握笔的地方有一圈圈细纹。切到剖面，可以看见笔芯和外筒之间留的空隙。',
            'Fine grooves mark the grip. In section you can see the clearance between refill and barrel.'
          ),
          part(
            'rotor',
            '旋转凸轮',
            'Indexing cam',
            '凸轮上有三道凸棱。每按一次，凸棱就换一道槽。进浅槽，笔尖留在外面。进深槽，笔尖缩回去。',
            'The three lugs shift one slot per click. A shallow slot keeps the tip out. A deep one lets it slide back.',
            'documented'
          ),
          part(
            'guide',
            '导套',
            'Guide sleeve',
            '内壁的槽一深一浅，决定了凸轮能退多远。拆开后转到端面看更清楚。',
            'Long and short channels alternate around the bore. Look down the sleeve in the exploded view.',
            'documented'
          ),
          part(
            'plunger',
            '按帽',
            'Plunger',
            '按帽只能沿笔杆滑动。前端一圈斜齿顶住凸轮，让它边走边转。',
            'The plunger slides straight ahead. The ramps at its end press against the cam and turn it.',
            'documented'
          ),
          part(
            'clip',
            '笔夹',
            'Clip',
            '笔夹的一端固定在笔尾，另一端微微翘起，方便夹进衣袋。',
            'The clip is fixed at the back. Its free end curls out to slip over a pocket edge.'
          ),
        ],
        sources: [
          source(
            'US3288115A · Ball-point pen mechanism',
            'https://patents.google.com/patent/US3288115A/en'
          ),
          source(
            'EP0795423A1 · Ballpoint pen operated by push-button',
            'https://patents.google.com/patent/EP0795423A1/en'
          ),
        ],
      },
      {
        id: 'gears',
        short: t('行星齿轮', 'Gears'),
        name: t('行星齿轮组', 'Planetary gears'),
        latin: 'Planetary gears',
        intro: t(
          '转动中间的红轴。红轴转四圈，黑色支架转一圈。',
          'Drag the red hub. Four turns of the hub move the black carrier through one full turn.'
        ),
        action: t('转一圈', 'One turn'),
        motion: 'turn',
        seconds: 12,
        turns: 4,
        span: 9.1,
        expandedSpan: 12.8,
        view: [0.36, 0.24, 1],
        side: [1.55, 0.54, 1],
        stages: t(
          ['起点', '一圈', '两圈', '三圈', '四圈'],
          ['Start', '1 turn', '2 turns', '3 turns', '4 turns']
        ),
        labels: [
          ['sun', 1],
          ['planet', -1],
          ['ring', 1],
        ],
        first: 'planet',
        build: scope.InsideGears,
        parts: [
          part(
            'sun',
            '太阳轮',
            'Sun gear',
            '红色轴头连着中央这只 18 齿的小轮。切到剖面，就能看见它和三只行星轮咬合的位置。',
            'The red hub drives an 18-tooth gear. Use Cutaway to see where the three planets mesh.'
          ),
          part(
            'planet',
            '行星轮',
            'Planet gears',
            '盯住金色齿轮上的黑点。齿轮一边绕着中心走，一边朝相反的方向自转。',
            'Follow a black dot on a brass gear. Each planet spins backwards while its centre travels forwards.',
            'documented'
          ),
          part(
            'ring',
            '内齿圈',
            'Ring gear',
            '外面这圈固定不动。54 颗齿朝向内侧，行星轮沿着它滚过去。',
            'The outer ring stays still. Its 54 teeth face inward, providing a track for the planets.',
            'documented'
          ),
          part(
            'carrier',
            '行星架',
            'Carrier',
            '三个轴心都装在这只支架上。切到外观，对照外圈的螺丝，就能数出它转了多少。',
            'All three planet pins ride on this carrier. Use the screws on the fixed rim to count its turns.',
            'documented'
          ),
          part(
            'output',
            '输出盘',
            'Output plate',
            '从背后看，三根销轴连着同一块盘。输出盘和前面的支架一起转。',
            'From the back you can see three pins on one plate. The plate turns with the front carrier.'
          ),
        ],
        sources: [
          source(
            'MathWorks · Planetary Gear',
            'https://www.mathworks.com/help/sdl/ref/planetarygear.html'
          ),
          source(
            'KHK · Internal gears (PDF)',
            'https://khkgears.net/pdf/2025/internal-gears.pdf#page=2'
          ),
        ],
      },
      {
        id: 'iris',
        short: t('光圈', 'Iris'),
        name: t('镜头光圈', 'Lens iris'),
        latin: 'Lens iris',
        intro: t(
          '左右拖动光圈。切到剖面，看销钉在槽里滑动。',
          'Drag left or right. In section, watch the nine pins slide in their slots.'
        ),
        action: t('拨一档', 'One stop'),
        motion: 'slide',
        start: 0.5,
        seconds: 6,
        steps: 6,
        span: 9.35,
        expandedSpan: 12.6,
        view: [0.24, 0.17, 1],
        side: [1.64, 0.55, 1],
        stages: ['f/2', 'f/2.8', 'f/4', 'f/5.6', 'f/8', 'f/11', 'f/16'],
        labels: [
          ['leaves', -1],
          ['face', 1],
        ],
        inside: [
          ['leaves', -1],
          ['ring', 1],
          ['pivots', -1],
        ],
        first: 'leaves',
        build: scope.InsideIris,
        parts: [
          part(
            'base',
            '底座',
            'Base',
            '从背面看，外圈有一排细齿。内圈托着叶片，给转动的部分留出空间。',
            'A knurled edge surrounds the base. The ledge inside supports the blade assembly.'
          ),
          part(
            'pivots',
            '支点',
            'Pivots',
            '每片叶片的一端都绕着一个固定的支点转。拆开时，九个支点留在同一个平面上。',
            'Each blade turns about a fixed pivot. In the exploded view the nine pivots stay in one plane.',
            'documented'
          ),
          part(
            'leaves',
            '光圈叶片',
            'Iris blades',
            '九片薄叶片交叠在一起。这里每收小一整档，九边形开口的面积就减半。',
            'Nine thin blades overlap. Each full stop down halves the area of the polygonal opening in this model.'
          ),
          part(
            'ring',
            '拨环',
            'Actuating ring',
            '拨环转过一小段，槽壁就把小销钉推到一边，带着叶片一起转。',
            'The ring turns just a few degrees. Its slots push the pins sideways, swinging the blades together.',
            'documented'
          ),
          part(
            'face',
            '面盖',
            'Front plate',
            '面盖挡住连杆和销钉，中央只露出叶片。外圈的短线方便观察转动方向。',
            'The cover hides the linkage and exposes the blade edges. Short engraved lines mark the rim.'
          ),
        ],
        sources: [
          source('US5923913 · Iris diaphragm', 'https://patents.justia.com/patent/5923913'),
          source('US5072249A · Diaphragm device', 'https://patents.google.com/patent/US5072249A/en'),
        ],
      },
    ].map((item) => ({ ...item, builtin: true }));
  };
})(globalThis);
