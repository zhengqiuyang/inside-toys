/* Each step joins one group in the illustration. The first ID is the part to reach for. */
(function (scope) {
  'use strict';
  Object.assign((scope.InsideBenchNotes ||= {}), {
    duck: {
      why: [
        '钢丝绕成的弹簧受压时会储存能量。松手后，小鸭冲过原来的高度，又落回来。每次摆动都会损失一点能量，图里用逐次减小的摆幅表现这个过程。',
        'A compressed coil stores energy. Released, the duck shoots past its resting height and falls back. The gradually smaller bounces stand in for the energy lost on each swing.',
      ],
      steps: [
        ['pond', '放好水纹底座，圆台朝上。', 'Place the ripple base with the little boss facing up.'],
        ['spring', '把弹簧下端套在圆台上。', 'Fit the bottom turn over the boss.'],
        [
          'plate',
          '圆托坐在弹簧上，短柱伸进线圈。',
          'Rest the plate on the coil with its short pin inside.',
        ],
        [
          'body wings',
          '鸭肚贴着圆托，两只翅膀向尾巴收拢。',
          'Seat the belly on the plate. Fit both wings facing the tail.',
        ],
        ['joint', '把球头放进鸭脖下方的座圈。', 'Seat the ball in the ring beneath the neck.'],
        [
          'head beak',
          '把鸭头扣在球头上，鸭嘴朝前。',
          'Set the head on the joint with the beak pointing forward.',
        ],
      ],
    },
    lucky: {
      why: [
        '按下猫爪，肩轴上的扭簧就会拧紧。松手后，扭簧把爪子拉回去。仔细看，爪尖会稍稍越过起点再停住。这里用手按，省去了电动玩具的驱动机构。',
        'The paw pivots at the shoulder. Press to wind the spring. Release and the paw swings just past its starting point before settling. Your hand replaces a motor in this model.',
      ],
      steps: [
        ['cushion', '先放坐垫，金边沿着长边铺开。', 'Lay down the cushion with the piping level.'],
        [
          'body',
          '把猫身放在坐垫正中，肩座朝外。',
          'Centre the body on the cushion, shoulder boss facing out.',
        ],
        [
          'shaft coil',
          '把扭簧套在金轴上，一头抵住肩座。',
          'Slip the spring over the axle with one end against the shoulder.',
        ],
        [
          'paw',
          '接上招手爪，粉色肉垫朝前。',
          'Fit the waving paw with the pink pads facing forward.',
        ],
        [
          'coin bell',
          '金币靠在肚子前面，铃铛挂在上方。',
          'Rest the coin against the belly and hang the bell above it.',
        ],
        ['head', '安好猫头，胡须刚好在铃铛上方。', 'Seat the head with the whiskers above the bell.'],
      ],
    },
    drum: {
      why: [
        '槌头一离开，绷紧的鼓皮还会来回振动，带着周围的空气一起动。鼓皮绷得越紧，音调通常越高。图里只演示了鼓心的起伏。',
        'After the mallet lifts off, the stretched skin keeps vibrating and moves the air around it. A tighter head usually gives a higher pitch. The model shows only the rise and fall of the centre.',
      ],
      steps: [
        ['base', '让底圈稳稳落在三只鼓脚上。', 'Stand the lower hoop on its three feet.'],
        [
          'shell',
          '把红色筒身放进底圈，空腔朝上。',
          'Seat the red shell in the bottom hoop, open side up.',
        ],
        ['skin', '将鼓皮铺在筒口，四周留边一样宽。', 'Centre the skin across the opening.'],
        ['rim', '用蓝色鼓圈压住鼓皮边缘。', 'Clamp the edge of the skin with the blue hoop.'],
        [
          'rods',
          '对齐上下两圈的小耳，穿上八根拉杆。',
          'Align the lugs on both hoops and fit the eight rods.',
        ],
        ['beater', '把毛毡槌悬在鼓心正上方。', 'Hold the felt tip above the centre.'],
      ],
    },
    rocket: {
      why: [
        '红钮下的活塞把空气压进蓝管，另一头的套筒伸长，托起火箭。仔细看尾翼，三只金脚同时离地。这里预设了各节的行程，没计算气压。',
        'The red button pushes air down the blue pipe. The telescoping lift extends and all three feet rise together. This model uses preset travel for each section without calculating pressure.',
      ],
      steps: [
        ['base', '放平底板，把四只黑脚朝下。', 'Rest the plate on its four black feet.'],
        [
          'pump',
          '摆好气筒，让蓝管通到左边的升降筒。',
          'Seat the pump with the blue pipe running to the left.',
        ],
        [
          'tube-1 tube-2 platform',
          '从粗到细套好各节，托盘朝上。',
          'Nest the sleeves from widest to narrowest with the lift head on top.',
        ],
        [
          'deck button',
          '盖上台面，红钮下的活塞对准右边的气筒。',
          'Fit the deck and align the piston with the pump on the right.',
        ],
        [
          'fins body',
          '把箭身放上托盘，三只金脚落在圆台内。',
          'Fit the hull and fins, with all three feet on the landing pad.',
        ],
        [
          'window cone',
          '装上舷窗，让锥帽的金边对齐箭身。',
          'Fit the window and line up the gold rim of the nose with the hull.',
        ],
      ],
    },
    smash: {
      why: [
        '试着慢慢按下去。小铜盘同时碰到两片触点，电路才接通。松手后，两侧的弹簧把它托离触点。这里用一对弹簧演示回弹，省去了接线。',
        'Watch the copper disc. The circuit closes only when the disc touches both pads. Two springs lift it away again. The model leaves out the wiring.',
      ],
      steps: [
        ['foot', '把底盘放平，橡胶脚朝下。', 'Set the base down on its rubber feet.'],
        [
          'contact',
          '把两片触点放在底盘中心，留一道缝。',
          'Set the two pads in the middle with a gap between them.',
        ],
        ['spring', '两根弹簧分别坐进左右两只圆环。', 'Seat a spring inside each metal ring.'],
        [
          'plunger',
          '横梁搭在弹簧上，铜盘对准触点。',
          'Rest the bar on the springs with the disc over the contacts.',
        ],
        [
          'barrel cap',
          '套上条纹面板，把红帽扣到压杆上。',
          'Fit the striped housing and set the red cap on the stem.',
        ],
        [
          'bezel',
          '套上透明护圈，让键帽下沿留在圈内。',
          'Slide the bezel over the cap, trapping the lip underneath.',
        ],
      ],
    },
    jack: {
      why: [
        '弹簧先被压在盒子里，锁扣一松，就能把小熊顶起来。模型让盖子先打开，给熊耳朵让路。松手时小熊自动收回，省去了重新压簧和扣锁的动作。',
        'A compressed spring lifts the bear once the latch lets go. The lid swings clear of the ears first. On release the bear retracts automatically, skipping the manual reset and relatching.',
      ],
      steps: [
        ['base', '底板平放，弹簧座朝上。', 'Set down the base with its spring seat facing up.'],
        ['spring', '把弹簧下端放进正中的圆座。', 'Centre the bottom turn on the metal seat.'],
        [
          'seat bear',
          '熊座接在弹簧顶端，小熊面朝前。',
          'Fit the platform and bear on top, facing forward.',
        ],
        [
          'walls button',
          '围好盒壁，把星星放进前面的金圈。',
          'Fit the walls and place the star inside the front ring.',
        ],
        [
          'hinge',
          '后沿装好长销，两头各有一个小座。',
          'Fit the pin along the back with a bracket at each end.',
        ],
        ['lid', '把翻盖的两只套筒对准长销。', 'Align the two lid sleeves with the long pin.'],
      ],
    },
    dancer: {
      why: [
        '拧动金钥匙，绿色齿轮推着旁边的铜轮倒着转。两边齿数一样，钥匙转一圈，舞偶也转一圈。模型只展示转台，省去了发条和发声部分。',
        'The key turns the green wheel, which pushes the brass one the other way. Equal tooth counts give one turn each. Only the turntable is shown here, without a spring or sound mechanism.',
      ],
      steps: [
        ['base', '放稳底盘，让两只轴座朝上。', 'Set the base down with both sockets facing up.'],
        [
          'driven driver',
          '对齐两只轴座，轮齿交错咬合。',
          'Line up the gears over the sockets and mesh the teeth.',
        ],
        ['case', '合上绿盒，金星围在齿轮外面。', 'Fit the green drum around the gears.'],
        ['key', '把双环钥匙接到绿色齿轮上。', 'Connect the twin-loop key to the green gear.'],
        ['stage', '把转台的铜轴穿进左边的齿轮。', 'Slide the turntable shaft through the left gear.'],
        [
          'figure tutu',
          '把舞裙套到腰间，让鞋尖站在盘心。',
          'Set the skirt at the waist and the toe on the centre of the disc.',
        ],
      ],
    },
    toaster: {
      why: [
        '托架升到顶就停了，吐司靠惯性还能往上跳一小段。实物用锁扣把托架暂时留在下方。这里省去加热等待和锁扣，松手就弹。',
        'The carriage stops at the top, but inertia carries the slice a little higher. A real toaster holds the carriage down with a latch. This model skips the latch and the wait for heat.',
      ],
      steps: [
        [
          'frame',
          '放好底盘，右侧导柱朝上。',
          'Set the base down with the post upright on the right.',
        ],
        [
          'heater',
          '立起背板，让发热丝朝向面包槽。',
          'Stand the back panel with the wire facing the slot.',
        ],
        ['spring', '将弹簧套在右侧导柱外。', 'Slip the spring over the right post.'],
        [
          'lift',
          '滑套对准导柱，托盘压在弹簧上。',
          'Align the sleeve with the post and rest the tray on the spring.',
        ],
        [
          'case',
          '合上前壳，把红把手留在竖槽外。',
          'Fit the cover with the red handle outside the slot.',
        ],
        [
          'bread',
          '吐司插进长槽，底边落在托盘上。',
          'Lower the slice through the slot onto the tray.',
        ],
      ],
    },
    seesaw: {
      why: [
        '摇板绕横轴转，两匹马离轴一样远。盯着木板两头看，红马这边降多少，蓝马那边就升多少。动画预设了摆角，松手后会自己回摆。',
        'The ponies sit equally far from the axle. Watch the ends of the plank. One rises exactly as far as the other falls. The swing angle and return are preset.',
      ],
      steps: [
        ['base', '在底座两头找出一对黑色软垫。', 'Set the base down and find the two dark pads.'],
        [
          'rear',
          '立好后支架，弧顶的圆孔朝前。',
          'Stand the back support up with the pivot facing forward.',
        ],
        [
          'plank bearing',
          '把铜套放进摇板中央，对准后支架。',
          'Align the sleeve in the plank with the rear support.',
        ],
        [
          'front axle',
          '装好前支架，让横轴穿过中间的铜套。',
          'Fit the front support and slide the axle through the sleeve.',
        ],
        ['pony', '把红马固定在左边，马头朝里。', 'Set the red pony on the left facing inwards.'],
        [
          'unicorn',
          '让独角兽站在右边，和红马面对面。',
          'Seat the unicorn on the right facing the red pony.',
        ],
      ],
    },
    mokugyo: {
      why: [
        '敲一下鱼背，薄薄的木壳会振动，腹腔里的空气也跟着振动。实物常用整块木头挖空，图里把鱼背和鱼腹分开，方便看清音缝。',
        'A tap makes the wooden shell vibrate, setting the air inside in motion. Many wooden fish are carved from one block. The model splits the shell in two to show the slit.',
      ],
      steps: [
        ['cushion', '铺平绣垫，给木鱼留个软座。', 'Lay out the cushion for a soft seat.'],
        [
          'belly',
          '把鱼腹底下的平面放在垫子正中。',
          'Set the flat underside in the middle of the cushion.',
        ],
        [
          'body',
          '合上鱼背，前沿留一道细缝。',
          'Fit the upper shell, leaving a slit across the front.',
        ],
        [
          'slot',
          '补上缝里的阴影，两头的圆孔就好认了。',
          'Add the shadow inside the slit to outline the two round openings.',
        ],
        ['handle', '把提梁接到背面，两端贴住外壳。', 'Fit both ends of the handle against the back.'],
        [
          'mallet',
          '把槌头悬在鱼背上方，留出落槌的距离。',
          'Set the mallet above the shell with room to swing.',
        ],
      ],
    },
    capsule: {
      why: [
        '白把手和分球轮共用一根轴。轮上两根短柱之间只容得下一颗扭蛋。转到下方，黄球靠自重落上滑道，仓里其余的球在演示中保持不动。',
        'The handle and wheel share a shaft. Just one capsule fits between the pegs. At the bottom, gravity drops it onto the chute. The other balls stay still in this model.',
      ],
      steps: [
        [
          'housing',
          '摆正红色机身，接球的小碗朝前。',
          'Set the red housing down with the cup facing forward.',
        ],
        [
          'chute rotor',
          '把分球轮装在滑道高的一端上方。',
          'Seat the wheel above the high end of the chute.',
        ],
        [
          'face crank',
          '对准刻度圈中心，把手轴接上分球轮。',
          'Pass the handle shaft through the dial to the wheel.',
        ],
        ['dome', '让球仓底下的窄口对准分球轮。', 'Line up the narrow hopper outlet with the wheel.'],
        [
          'stock prize',
          '放入扭蛋，黄球先落在两根短柱之间。',
          'Load the capsules with the yellow one between the pegs.',
        ],
        ['lid', '盖上红盖，让小金帽对准仓顶中心。', 'Centre the gold knob as you fit the red lid.'],
      ],
    },
    roly: {
      why: [
        '熊猫一歪，圆底沿盘面滚动，藏在底部的铁块跟着升高。松手后，重力让重心回到低处。图里预先设好了每次回摆的角度。',
        'As the panda tips, its curved base rolls and lifts the iron weight. Gravity pulls its centre of mass back down. The model follows a preset swing.',
      ],
      steps: [
        ['stand', '放平木托盘，留出左右滚动的地方。', 'Level the tray and leave room on both sides.'],
        [
          'shell',
          '把圆底放在盘心，开口朝上。',
          'Centre the rounded shell on the tray, open side up.',
        ],
        [
          'weight',
          '把铁块沉到壳底，尽量压低重心。',
          'Seat the weight deep in the shell to keep the centre of mass low.',
        ],
        ['head', '合上熊猫脑袋，两只耳朵一样高。', 'Fit the head with both ears level.'],
      ],
    },
    camera: {
      why: [
        '镜间快门靠几片薄叶挡光。按住红钮，六片叶片退向镜筒边缘，露出后面的蓝色镜片。这里放慢了开合，省去了驱动叶片的环。',
        'A leaf shutter blocks light with thin blades. Hold the red button to see six blades retreat and reveal the blue lens. The model slows the action and leaves out the drive ring.',
      ],
      steps: [
        [
          'body',
          '摆正机身，让带竖纹的握把朝外。',
          'Set the camera body in place with the ribbed grip facing out.',
        ],
        ['glass', '把蓝色后镜片放在镜筒轴线上。', 'Centre the blue rear element on the lens axis.'],
        [
          'blade-1 blade-2 blade-3 blade-4 blade-5 blade-6',
          '让六片叶片前后错开，尖端在中央合拢。',
          'Stagger the six blades so their tips meet in the middle.',
        ],
        [
          'barrel',
          '套上镜筒，给叶片留出退开的空间。',
          'Fit the barrel with clearance for the open blades.',
        ],
        [
          'cover finder',
          '合上金属顶盖，取景窗偏在镜头一旁。',
          'Fit the top plate with the finder to one side of the lens.',
        ],
        [
          'release spring',
          '让按钮下的短杆穿进回位簧。',
          'Slip the short button stem into the return spring.',
        ],
      ],
    },
    joystick: {
      why: [
        '支点把摇杆分成长短两截。红球往右，杆尾就往左压。转到斜角时，杆尾能同时碰到相邻的两枚触头，四只开关就能分出八个方向。',
        'The stick pivots, so pushing the ball right moves the tip below it to the left. On a diagonal it presses two neighbours at once. Four switches can register eight directions.',
      ],
      steps: [
        ['base', '放稳底盘，防滑垫贴着桌面。', 'Set the base down with its grip pad underneath.'],
        [
          'micro-1 contact-1 micro-2 contact-2',
          '装好右边和前面的开关，白色触头朝里。',
          'Fit the right and front switches with their white plungers facing in.',
        ],
        [
          'micro-3 contact-3 micro-4 contact-4',
          '补上左边和后面的开关，给杆尾留空。',
          'Add the left and rear switches, leaving room for the stick.',
        ],
        ['rim', '围上圆筒侧壁，把开关收在里面。', 'Fit the round wall around the switches.'],
        [
          'plate',
          '盖上盘面，四枚箭头对准四只开关。',
          'Line up the four arrows on the plate with the switches.',
        ],
        [
          'stick',
          '让短杆穿过圆孔，伸进四枚触头之间。',
          'Slide the short end through the hole between the four plungers.',
        ],
      ],
    },
    gears: {
      why: [
        '外圈固定，三只金色小轮沿内齿滚动，带着行星架绕中心转。这组外圈有 54 齿，太阳轮有 18 齿。红轴转四圈，支架恰好转一圈。',
        'Three gold gears roll along the fixed ring and carry the black frame around. With 54 teeth on the ring and 18 on the sun, four turns of the red shaft give one turn of the carrier.',
      ],
      steps: [
        [
          'output planet',
          '把输出盘的三根销轴插进行星轮中心。',
          'Slide the three pins on the output plate through the planet gears.',
        ],
        ['ring', '套上固定齿圈，让内齿咬住三只小轮。', 'Mesh the fixed ring with all three planets.'],
        [
          'sun',
          '从正中放入太阳轮，让三边同时啮合。',
          'Seat the sun gear in the middle so all three planets mesh with it.',
        ],
        ['carrier', '对齐三根销轴，扣上前面的行星架。', 'Fit the front carrier over the three pins.'],
      ],
    },
    cradle: {
      why: [
        '左端钢球撞上来，中间几颗球只发生极小的形变，推力却传到了右端。图里两端摆得一样高，实物每次碰撞都会损失一点能量。',
        'The middle balls deform very slightly on impact, passing a push to the far end. Both ends swing equally high here. A real cradle loses a little energy with each collision.',
      ],
      steps: [
        [
          'base',
          '放平底座，给两端钢球留出摆动空间。',
          'Level the base and leave space for the end balls to swing.',
        ],
        [
          'frame',
          '竖起支架，让前后两根横梁一样高。',
          'Stand the frame upright with the two rails level.',
        ],
        [
          'ball-3',
          '先挂中间的球，两根线分挂前后横梁。',
          'Hang the centre ball with one thread on each rail.',
        ],
        [
          'ball-2 ball-4',
          '挂好旁边两颗，让球面刚好相碰。',
          'Hang its neighbours so their surfaces just touch.',
        ],
        [
          'ball-1 ball-5',
          '补上两端的球，五颗球心排成一线。',
          'Add the end balls and line up all five centres.',
        ],
      ],
    },
    switch: {
      why: [
        '红色轴心还没到底，两枚金色触点已经碰上了。松手时，弹簧托起轴心，侧面的斜坡再把簧片推开。图里放大了斜坡，方便看清接触的瞬间。',
        'The gold contacts meet before the stem bottoms out. As the spring lifts the stem, a ramp pushes the leaf away again. The model enlarges that ramp to show when contact breaks.',
      ],
      steps: [
        [
          'base',
          '放好底座，让中间的导向筒朝上。',
          'Set the base down with its guide tube facing up.',
        ],
        [
          'contact leaf',
          '让动簧片上的圆点正对静触点。',
          'Line up the dot on the moving leaf with the fixed contact.',
        ],
        ['spring', '把回位弹簧套在导向筒外面。', 'Slip the return spring around the guide tube.'],
        [
          'stem',
          '放入红色轴心，斜坡贴着动簧片。',
          'Lower the red stem with its ramp against the moving leaf.',
        ],
        [
          'cover',
          '从方孔露出十字柱，扣住上盖两边。',
          'Pass the cross through the square opening and seat the cover.',
        ],
      ],
    },
    hourglass: {
      why: [
        '玻璃腰间收得很窄，沙子只能排成一股往下漏。下方沙堆越高，空中那截沙线就越短。图里用两个锥形沙堆的大小表示沙量。',
        'The narrow neck funnels the sand into a thin stream. Watch the falling stream shorten as the pile rises. The model changes the size of two cones to show how much sand has moved.',
      ],
      steps: [
        ['foot', '放好下方的木盘，圆心对准细颈。', 'Centre the lower wooden disc beneath the neck.'],
        [
          'glass',
          '把玻璃瓶立在盘心，上下两端对齐。',
          'Stand the glass upright at the centre of the disc.',
        ],
        [
          'sand-a sand-b stream',
          '把沙堆放回瓶内，沙线对准细颈。',
          'Return the sand to the glass and align the stream with the neck.',
        ],
        [
          'columns',
          '立起三根铜柱，和玻璃之间留点空隙。',
          'Stand the three brass posts clear of the glass.',
        ],
        ['lid', '合上木盖，让三根铜柱顶住上盘。', 'Seat the top disc on the three posts.'],
      ],
    },
    pen: {
      why: [
        '连按两下，笔尖都伸到差不多远，松手才看出区别。按帽的斜齿让橙色凸轮每次换一道槽。浅槽挡住笔芯，深槽让弹簧把笔芯推回去。',
        'The tip reaches about as far on both presses. The difference comes on release. Ramps index the orange cam by one slot. A shallow slot holds the tip out. A deep slot lets the spring retract it.',
      ],
      steps: [
        [
          'refill',
          '摆正笔芯，细的一端朝向金属笔头。',
          'Point the narrow end of the refill towards the nose cone.',
        ],
        [
          'spring nose',
          '让弹簧夹在笔芯挡圈和笔头台阶之间。',
          'Seat the spring between the refill collar and the ledge in the nose cone.',
        ],
        ['rotor', '把橙色凸轮抵在笔芯尾端。', 'Rest the orange cam against the back of the refill.'],
        [
          'guide',
          '套上导套，让凸棱对准内壁的槽。',
          'Fit the sleeve with the cam lugs in its grooves.',
        ],
        [
          'plunger',
          '插入按帽，让斜齿贴住凸轮。',
          'Slide in the plunger until its ramps meet the cam.',
        ],
        [
          'barrel clip',
          '合上外筒，把笔夹固定在笔尾。',
          'Close the barrel and seat the clip at the back.',
        ],
      ],
    },
    stamp: {
      why: [
        '星星平时朝上，贴着墨垫。压柄下移时，印板一边下降一边翻半圈，正好把墨印到纸上。松开后弹簧把它送回去，再蘸一次墨。',
        'The star rests face up against the ink pad. Pressing the handle turns the die through half a turn on its way down to the paper. The springs lift it back up for fresh ink.',
      ],
      steps: [
        ['paper mark', '铺好便笺，让纸面正对印板。', 'Lay the paper flat under the die.'],
        [
          'frame',
          '立好白色导架，给印板留出翻面的宽度。',
          'Stand the frame over the paper with room for the die to flip.',
        ],
        ['pad', '把墨垫贴在横梁下，墨面朝下。', 'Fit the pad under the crossbar, ink side down.'],
        [
          'die',
          '放入印板，星星朝上贴住墨垫。',
          'Set the die against the pad with the star facing up.',
        ],
        [
          'springs',
          '把两根回位弹簧分放在导架两侧。',
          'Set one return spring on each side of the frame.',
        ],
        [
          'handle',
          '装上压柄，两臂的圆销对准印板转轴。',
          'Align the pins on the handle arms with the pivot of the die.',
        ],
      ],
    },
    planet: {
      why: [
        '长臂带着地球绕太阳走，短臂的支点也跟着走。对照底座上的红点，长臂转一圈，短臂转四圈。这是模型为方便观察选的速度。',
        'The long arm carries Earth around the Sun, taking the Moon’s pivot with it. Against the red marks on the base, the short arm turns four times per orbit. That speed is for demonstration.',
      ],
      steps: [
        [
          'base',
          '放平刻度盘，让中心的铜轴朝上。',
          'Lay the dial flat with the brass spindle pointing up.',
        ],
        [
          'arm',
          '把长臂套上中心轴，配重球在短头。',
          'Seat the long arm on the spindle, counterweight on the short end.',
        ],
        [
          'sun',
          '把太阳安在铜轴顶端，给长臂留空。',
          'Fit the Sun on top of the spindle, clear of the long arm.',
        ],
        [
          'earth',
          '把地球的短轴接到长臂末端。',
          'Seat Earth’s short axle at the end of the long arm.',
        ],
        ['moon', '让月球的短臂绕着地球下方的轴转。', 'Fit the Moon’s arm to the pivot under Earth.'],
      ],
    },
    iris: {
      why: [
        '每片叶片一头绕固定支点转，另一枚小销钉沿拨环的槽滑动。轻拨红柄，九片叶片一起转。图里每收小一整档，开口面积就减半。',
        'Each blade turns about a fixed pivot while a second pin slides in a slot. The red tab moves all nine blades together. Closing by one full stop halves the opening area in this model.',
      ],
      steps: [
        ['base', '放好底座，中央的通光孔留空。', 'Set the base down with the opening clear.'],
        [
          'pivots leaves',
          '对齐九个支点，让叶片一片搭着一片。',
          'Seat the overlapping blades on their nine pivots.',
        ],
        [
          'ring',
          '让九枚活动销钉分别落进拨环的槽里。',
          'Fit one moving pin into each slot in the drive ring.',
        ],
        [
          'face',
          '合上面盖，让中央孔露出叶片边缘。',
          'Fit the cover so the blade edges show through the opening.',
        ],
      ],
    },
    lock: {
      why: [
        '锁梁合上时，左腿压住弹簧，滑闩卡进右腿的凹槽。按下红钮，滑闩先退，弹簧才把锁梁顶起。图里用按钮演示这一步，省去了锁芯。',
        'The left leg compresses a spring while a latch catches the notch in the right leg. Press the red button and the latch slides clear before the spring lifts the shackle. The button stands in for a key cylinder.',
      ],
      steps: [
        [
          'back',
          '立起后盖，让底板托住内部零件。',
          'Stand the back upright with the support plate at the bottom.',
        ],
        [
          'spring',
          '把弹簧放到左边，底端抵住底板。',
          'Seat the spring on the left end of the bottom plate.',
        ],
        [
          'latch button',
          '对准按钮杆和滑闩，留出左移的行程。',
          'Line up the button and latch with room to slide left.',
        ],
        [
          'guides',
          '摆齐两个导圈，左圈正对弹簧。',
          'Align the guides with the left ring above the spring.',
        ],
        [
          'shackle',
          '长腿压住弹簧，短腿的凹槽对准滑闩。',
          'Rest the long leg on the spring and align the notch with the latch.',
        ],
        [
          'case',
          '合上黄铜外壳，侧面露出红色按钮。',
          'Fit the brass case with the red button showing at the side.',
        ],
      ],
    },
    rocker: {
      why: [
        '按低翘板右端，底下的铜片反倒翘起了右端。球头顶杆沿铜片滑过支点，弹簧把它往另一边推，铜片就翻过去，左端落在触点上。',
        'Press the right end and the copper blade below lifts on that side. As the round tip slides past the pivot, the spring pushes it across. The blade snaps over onto the left contact.',
      ],
      steps: [
        ['housing', '摆好外壳，让两侧的轴孔齐平。', 'Set the case down with its pivot holes level.'],
        [
          'common contacts',
          '把公共支点放在左右两个静触点之间。',
          'Seat the centre post between the two fixed contacts.',
        ],
        [
          'bridge',
          '把铜片架在支点上，两端对准触点。',
          'Balance the blade on the post with its ends over the contacts.',
        ],
        [
          'plunger spring',
          '让压簧顶住球头顶杆，圆头贴着铜片。',
          'Seat the spring against the plunger with its round tip on the blade.',
        ],
        [
          'rocker',
          '装好翘板，让顶杆收进下方的套筒。',
          'Fit the rocker over the plunger so it slides into the sleeve.',
        ],
        [
          'pivot',
          '穿入转轴，把翘板架在外壳两侧。',
          'Pass the pivot through the case to support the rocker.',
        ],
      ],
    },
  });
})(window);
