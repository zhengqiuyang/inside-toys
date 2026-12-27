/* Preserve the original number shortcuts. The full shelf order lives in picker.js. */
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
    capsule: {
      label: ['扭蛋机', 'Capsules'],
      hint: ['转动把手，等黄球滚出来。', 'Turn the grip to roll a capsule into the cup.'],
      paper: '#f4e5d9',
    },
    roly: {
      label: ['不倒翁', 'Tumbler'],
      hint: ['按住小熊猫，等它歪过来再松手。', 'Hold the panda until it leans over, then let go.'],
      paper: '#eee7da',
    },
    camera: {
      label: ['相机', 'Camera'],
      hint: [
        '按住红色快门，看镜头深处的六片叶片。',
        'Press the red button and watch the six shutter blades.',
      ],
      paper: '#e9e7df',
    },
    joystick: {
      label: ['摇杆', 'Joystick'],
      hint: [
        '转一圈摇杆，拆开底座看哪一边先被压下。',
        'Turn the stick. Open the base to see which switch moves first.',
      ],
      paper: '#eee3d7',
    },
    hourglass: {
      label: ['沙漏', 'Hourglass'],
      hint: [
        '翻转沙漏，等最后一缕沙落下。点循环，看它来回翻。',
        'Turn the glass over. Follow the last trickle of sand, or loop it to keep it flowing.',
      ],
      paper: '#e8e7de',
    },
    cradle: {
      label: ['牛顿摆', 'Cradle'],
      hint: [
        '点一下左边的球。哪一颗先从右边摆出去？',
        'Tap the left ball and watch the far end swing out.',
      ],
      paper: '#e4eae6',
    },
    stamp: {
      label: ['印章', 'Stamp'],
      hint: [
        '按住红顶，看星星翻面。松手，看看纸上。',
        'Hold down the red top. Let go to see the star on the paper.',
      ],
      paper: '#e5ebe6',
    },
    planet: {
      label: ['日地月仪', 'Orrery'],
      hint: [
        '盯住蓝色地球旁边的小月球。地球走一圈，月球绕它几圈？',
        'Watch the little moon beside Earth. How many laps does it make in one trip around the Sun?',
      ],
      paper: '#e8ebe5',
    },
    lock: {
      label: ['挂锁', 'Padlock'],
      hint: [
        '按住侧边按钮，看锁梁右端弹出。松手让它合上。',
        'Hold the side button to pop the shackle up. Release to close.',
      ],
      paper: '#e8e8db',
    },
    lipstick: {
      label: ['唇膏', 'Lipstick'],
      hint: [
        '拧一下底座，看金管里的膏体慢慢升起。',
        'Twist the base and watch the colour rise above the brass sleeve.',
      ],
      paper: '#f1e6df',
      start: 0.5,
    },
    scissors: {
      label: ['剪刀', 'Scissors'],
      hint: [
        '捏拢两个指环，看看两条刃口从哪里开始相交。',
        'Squeeze the handles. Where do the cutting edges meet first?',
      ],
      paper: '#e5ebe8',
    },
    tape: {
      label: ['卷尺', 'Tape'],
      hint: [
        '向右拉出尺带，看看红色短线转到哪里。',
        'Pull the tape to the right and follow the red mark on the reel.',
      ],
      paper: '#e0e9e7',
      start: 0.75,
    },
    punch: {
      label: ['打孔机', 'Punch'],
      hint: ['压下手柄，看看圆纸屑从哪里落下。', 'Squeeze the handle and watch the paper dot fall.'],
      paper: '#e6e8e1',
    },
    mokugyo: {
      label: ['木鱼', 'Wooden fish'],
      hint: ['点木鱼，或敲空格键。', 'Tap the fish or press Space.'],
      paper: '#eee7da',
    },
    duck: {
      label: ['小黄鸭', 'Duck'],
      hint: ['按下小鸭，松手看看它点几次头。', 'Press the duck, then count the nods as it bounces.'],
      paper: '#dff0ed',
    },
    lucky: {
      label: ['招财猫', 'Lucky cat'],
      hint: ['按住举起的爪子，松手看它招回来。', 'Hold the raised paw, then let go to wave.'],
      paper: '#f4e8dc',
    },
    drum: {
      label: ['小鼓', 'Drum'],
      hint: [
        '敲一下，看看槌头弹开后鼓皮怎么动。',
        'Strike the drum. Watch the skin after the mallet bounces clear.',
      ],
      paper: '#e5e9e3',
    },
    rocket: {
      label: ['小火箭', 'Rocket'],
      hint: ['按住红钮升空，松手让小火箭落回台面。', 'Hold to lift off. Release to land on the pad.'],
      paper: '#e0edf4',
    },
    smash: {
      label: ['大按钮', 'Button'],
      hint: [
        '按到底再松开，红帽会轻轻跳一下。',
        'Press all the way down. Let go and watch the cap bounce.',
      ],
      paper: '#ece5db',
    },
    jack: {
      label: ['小熊盒', 'Bear box'],
      hint: ['点一下金星，等小熊弹出来。', 'Tap the gold star to pop up the bear.'],
      paper: '#ebe5d7',
    },
    dancer: {
      label: ['舞偶八音盒', 'Ballerina'],
      hint: [
        '拧一圈金钥匙，舞偶跟着反转一圈。',
        'Turn the key once. The dancer spins once the other way.',
      ],
      paper: '#f3e7e1',
    },
    toaster: {
      label: ['吐司机', 'Toaster'],
      hint: ['按住滑杆，松手让吐司跳出来。', 'Hold the lever down. Release to pop the toast up.'],
      paper: '#f2e6d9',
    },
    seesaw: {
      label: ['木马跷跷板', 'Seesaw'],
      hint: [
        '按住红马这头，松手换蓝马下来。',
        'Hold to lower the red pony. Release to lower the blue one.',
      ],
      paper: '#f4e9d8',
    },
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = tray;
  else scope.InsideTray = tray;
})(globalThis);
