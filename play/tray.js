/* Order here sets the tray, number keys, offline images and gallery. */
(function (scope) {
  'use strict';
  const tray = {
    bird: {
      label: ['点头鸟', 'Bird'],
      hint: ['转一圈，鸟嘴就啄一下蘑菇。', 'One turn, one tap on the mushroom.'],
      paper: '#efe8da',
    },
    wheel: {
      label: ['摩天轮', 'Wheel'],
      hint: ['摇慢一点，看看红色吊舱的椅背。', 'Crank slowly. Watch the seat in the red cabin.'],
      paper: '#e3ecec',
    },
    bell: {
      label: ['前台铃', 'Bell'],
      hint: [
        '按一下铃顶。想听铃声，点右上角的小喇叭。',
        'Tap the plunger. Turn on sound to hear the bell.',
      ],
      paper: '#e4e9e0',
    },
    clothespin: {
      modelId: 'wooden-clothespin', // Keep both the original v1 ID and its shorter share link.
      label: ['晾衣夹', 'Clip'],
      hint: ['捏住右边，左边就松开了。', 'Squeeze on the right to open the jaws.'],
      paper: '#f3e8dc',
    },
    fan: {
      label: ['色卡扇', 'Swatches'],
      hint: ['按住纸片往右拨开，往左收拢。', 'Slide the cards right to spread them, left to close.'],
      paper: '#f1ebe2',
      start: 0.75,
    },
    spinner: {
      label: ['陀螺', 'Spinner'],
      hint: ['沿外圈拨一下，按住就停。', 'Flick the rim either way. Touch to stop.'],
      paper: '#e8e6dc',
    },
    binder: {
      label: ['长尾夹', 'Binder'],
      hint: ['捏住两根钢丝，看看夹口能张多大。', 'Squeeze the wire handles to open the jaws.'],
      paper: '#e2e9ed',
    },
    pop: {
      label: ['按泡板', 'Bubbles'],
      hint: [
        '顺着一排划过去。再划回来，圆泡就弹回原位。',
        'Swipe across a row. Swipe back to pop it out again.',
      ],
      paper: '#e4e9e7',
    },
    counter: {
      label: ['计数器', 'Counter'],
      hint: [
        '按一下红帽记一次。按到 09，再看左边的数字。',
        'Press the red button. At 09, watch the left drum.',
      ],
      paper: '#ece7dc',
    },
    dial: {
      label: ['拨号盘', 'Dial'],
      hint: ['指尖放进圆孔，顺时针拨到底再松手。', 'Drag a hole clockwise to the stop and let go.'],
      paper: '#eee8dc',
    },
    switches: {
      label: ['开关排', 'Levers'],
      hint: ['拨动彩色开关，看看哪盏灯亮了。', 'Flip a lever to light the lamp above it.'],
      paper: '#e0e9e5',
    },
    pinwheel: {
      label: ['纸风车', 'Pinwheel'],
      hint: ['沿着纸叶拨一圈，按住铆钉就停。', 'Flick the paper blades. Tap the rivet to stop.'],
      paper: '#e7ecdf',
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = tray;
  else scope.InsideTray = tray;
})(globalThis);
