/* Each group moves as a unit, in assembly order. */
(function (scope) {
  'use strict';
  Object.assign((scope.InsideBenchNotes ||= {}), {
    lipstick: {
      why: [
        '拧底座时，直槽拦住托杯，不让它跟着转。杯边的短销只好沿螺旋槽往上爬。图里的细线画出了这条路，直槽的两壁省略了。',
        'A straight slot keeps the cup from turning with the base. As the spiral groove turns, the pin on the cup has to climb. The fine line traces the groove. The straight slot walls are left out.',
      ],
      steps: [
        [
          'base',
          '放好底座，找找边上的金色短线。',
          'Set down the base. Find the gold mark on its edge.',
        ],
        [
          'helix',
          '把螺旋导轨接到底座上，两者一起转。',
          'Fit the spiral guide to the base so they turn together.',
        ],
        [
          'carrier',
          '让托杯侧面的小销落进螺旋槽。',
          'Seat the pin on the side of the cup in the groove.',
        ],
        ['wax', '把膏体的平底嵌进托杯。', 'Seat the flat end of the stick in the cup.'],
        [
          'sleeve',
          '套回金管，管口和膏体之间留一道缝。',
          'Slide on the gold sleeve, leaving a gap around the stick.',
        ],
        [
          'lid',
          '外盖先放在一旁，给膏体留出上升的地方。',
          'Stand the cap alongside so the stick has room to rise.',
        ],
      ],
    },
    scissors: {
      why: [
        '慢慢合拢指环，两条刃口的交点会从螺钉移向剪尖。纸夹在交点处，从两面受力，一小段一小段地剪开。图里只画了螺钉的头和轴。',
        'Close the handles slowly. The point where the edges cross travels from the screw to the tips. The blades shear paper from opposite sides, a little at a time. The screw threads are omitted.',
      ],
      steps: [
        [
          'lower-blade',
          '先放后刃，把轴孔留在正中。',
          'Lay down the rear blade with its pivot hole at the centre.',
        ],
        [
          'lower-grip',
          '接上橙指环，沿刀背找到它带动的剪尖。',
          'Fit the orange loop. Trace the spine to the tip it moves.',
        ],
        [
          'upper-blade',
          '叠上前刃，让两片的轴孔重合。',
          'Lay the front blade across the rear one. Match the holes.',
        ],
        [
          'upper-grip',
          '把绿指环接在前刃的另一头。',
          'Fit the green loop to the tail of the front blade.',
        ],
        [
          'pivot',
          '穿入中心螺钉，两片刀身共用这根轴。',
          'Pass the screw through both blades to form the pivot.',
        ],
      ],
    },
    tape: {
      why: [
        '把尺钩往右拉，卷盘上的红线就逆时针转。实物放出的尺带越多，剩下的卷越细，同样拉出一段，卷盘就得多转一点。图里按固定半径演示。',
        'Pull right and the red mark turns anticlockwise. On a real reel the coil gets smaller as the tape unwinds, so the same pull turns it farther. Here the radius stays fixed.',
      ],
      steps: [
        [
          'axle',
          '先找准轴芯的位置，卷盘要绕它转。',
          'Position the spindle at the centre of the reel.',
        ],
        [
          'reel',
          '把卷盘套到轴芯上，红线朝前。',
          'Slide the reel onto the spindle, red mark facing out.',
        ],
        [
          'web ticks numbers',
          '从卷盘下方引出尺带，刻线朝上。',
          'Run the tape out below the reel with the scale facing up.',
        ],
        [
          'hook',
          '接上尺钩，弯头向下才能勾住桌沿。',
          'Fit the hook with its lip down to catch a table edge.',
        ],
        [
          'shell',
          '合上尺盒，把尺钩留在出口外面。',
          'Close the case with the hook outside the opening.',
        ],
      ],
    },
    punch: {
      why: [
        '手柄右端是支点，手指按的地方比冲头离支点远，压起来就省力。冲头和底孔的边缘一起剪出圆片。图里把冲头的刃口画平了。',
        'The handle pivots on the right. Your finger travels farther than the punch, so less force is needed. The punch and the rim of the hole shear out a disc. The cutting edge is drawn flat here.',
      ],
      steps: [
        [
          'base',
          '放好底座，找到纸屑要穿过的圆孔。',
          'Set down the base. Find the hole the paper disc will fall through.',
        ],
        ['guide', '把导套的中心对准底孔。', 'Centre the guide directly over the hole.'],
        [
          'spring',
          '把压簧立在导套上，留出中间的通道。',
          'Seat the spring on the guide, leaving the centre clear.',
        ],
        [
          'piston',
          '冲头穿过弹簧和导套，滚轮留在上面。',
          'Slide the punch through the spring and guide, roller up.',
        ],
        [
          'handle',
          '接好右端的销轴，让长柄压在滚轮上。',
          'Fit the handle to the right pivot and rest it on the roller.',
        ],
        [
          'sheet dot',
          '送入便签纸，小圆片这时还在纸上。',
          'Slide in the note. The little disc is still part of the paper.',
        ],
      ],
    },
    dial: {
      why: [
        '老电话在拨盘回转时发信号。凸轮每顶开一次触点，线路就短暂断开一次。拨 1 断一次，拨 0 断十次。图里省去了控制回转速度的调速器。',
        'A rotary phone sends pulses on the return trip. Each time the cam opens the contacts, it briefly breaks the circuit. Dial 1 for one break or 0 for ten. The speed governor is omitted.',
      ],
      steps: [
        [
          'body',
          '放好盘座，找到中央的圆形凹槽。',
          'Set down the base and locate the round recess in the middle.',
        ],
        [
          'spring shaft',
          '把卷簧放进凹槽，内端连在转轴上。',
          'Seat the spring in the recess and join its inner end to the shaft.',
        ],
        [
          'cam pins contact roller',
          '套上凸轮，让触片上的滚轮挨着凸齿。',
          'Fit the cam with the contact roller beside its teeth.',
        ],
        [
          'plate digits',
          '安好号码底板，数字留在盘座上。',
          'Fit the number plate. Its digits stay fixed to the base.',
        ],
        [
          'finger badge',
          '扣上指孔盘和中心盖，让十个孔各露出一个数。',
          'Fit the dial and centre badge. A digit should show through each hole.',
        ],
        [
          'stop',
          '挡指片固定在盘座上，盘面能从它下方转过。',
          'Fix the finger stop to the base so the dial can pass beneath it.',
        ],
      ],
    },
    pinwheel: {
      why: [
        '风迎面吹来，弯起的纸叶把气流引向一侧，纸叶也受到反向的推力。四片都朝同一边折，推力就能一起带动纸托。模型里用手拨动纸叶。',
        'The curved blades deflect the breeze sideways. Air pushes back on each blade. All four folds face the same way, so the pushes turn the hub together. Here you give it a flick by hand.',
      ],
      steps: [
        [
          'stick',
          '竖起木杆，横孔在上端。',
          'Stand the stick upright with the cross hole at the top.',
        ],
        [
          'axle spacer',
          '装上细轴和隔珠，给纸叶让出空隙。',
          'Fit the axle and spacer to keep the blades clear of the stick.',
        ],
        [
          'rotor',
          '套上纸托，中间的孔比轴稍宽。',
          'Slide on the hub. Its bore is slightly wider than the axle.',
        ],
        [
          'blade-4 blade-3',
          '把蓝、绿两片的尖角折回纸托。',
          'Bring the blue and green tips back to the hub.',
        ],
        [
          'blade-2 blade-1',
          '黄、红两片也朝同一边弯。',
          'Curve the yellow and red blades the same way.',
        ],
        [
          'cap',
          '扣好铆钉帽，帽沿别压紧纸托。',
          'Fit the rivet head with a little clearance above the hub.',
        ],
      ],
    },
    switches: {
      why: [
        '把绿帽往下拨，销轴另一头的触珠就往上走。碰到上方铜片时，第三盏灯亮，旁边三盏照旧。图里用灯罩变色表示通电，省去了接线。',
        'Push the green lever down. The contact on the other side of the pivot rises to the upper strip, lighting only the third lamp. A colour change stands in for the lamp circuit. The wiring is omitted.',
      ],
      steps: [
        [
          'tray',
          '底壳脚垫朝下，托住整排开关。',
          'Place the housing feet down to support the row of switches.',
        ],
        [
          'board contacts',
          '放好底板，四对铜片各占一列。',
          'Seat the board with one pair of copper strips in each column.',
        ],
        ['pins', '装好支架，四根销轴排成一行。', 'Fit the brackets with all four pivots in line.'],
        [
          'lever-1 lever-2 lever-3 lever-4',
          '排好四根拨杆，让触珠落在两片铜之间。',
          'Fit each lever with its contact between the copper strips.',
        ],
        [
          'lamp-1 lamp-2 lamp-3 lamp-4',
          '每根拨杆上方安一盏指示灯。',
          'Place one indicator above each lever.',
        ],
        [
          'body panel collars',
          '合上边框和面板，大圈套拨杆，小圈套灯。',
          'Fit the frame and panel. Large rings surround the levers, small ones the lamps.',
        ],
      ],
    },
    pop: {
      why: [
        '按到一半，薄膜先变平，再突然朝另一面鼓起。孔沿把四周固定住，中间这片就能在两面来回翻。整板可以一次成型，图里拆成几层来看。',
        'Press slowly. Each dome flattens, then snaps through to the other side. The rim holds the edge still while the centre flips. The board can be moulded in one piece. Here it separates into layers.',
      ],
      steps: [
        [
          'border',
          '先摆好护边，四个圆角围出板面。',
          'Set down the border with its four rounded corners.',
        ],
        [
          'upper lower',
          '把两半板拼在一起，数一数十六个通孔。',
          'Join the two halves. Count sixteen open holes.',
        ],
        [
          'lip-01 pop-01 pop-02 pop-03 pop-04',
          '对准顶排四个孔，嵌入红色圆泡。',
          'Fit the red domes into the four holes at the top.',
        ],
        [
          'lip-02 pop-05 pop-06 pop-07 pop-08',
          '放好黄泡，让薄膜的边缘贴住孔沿。',
          'Seat the yellow domes with their edges against the rims.',
        ],
        [
          'lip-03 pop-09 pop-10 pop-11 pop-12',
          '接上绿泡，背面留空，薄膜才能翻过去。',
          'Fit the green domes. Leave space behind them to flip.',
        ],
        [
          'lip-04 pop-13 pop-14 pop-15 pop-16',
          '把蓝泡排在最下面，两端刚好挨着圆角。',
          'Set the blue row between the two bottom corners.',
        ],
      ],
    },
    bird: {
      why: [
        '看轮子上的金点，它标的是圆心。轴偏在一旁，轮子每转一圈，就把推杆顶起一次。鸟尾跟着抬高，鸟嘴便啄下去。图里的黄铜配重帮尾巴落回去。',
        'The gold dot marks the centre of the wheel. Its axle sits off centre, so each turn lifts the rod once. Up goes the tail and down goes the beak. A brass weight helps the tail settle back.',
      ],
      steps: [
        [
          'plinth',
          '摆好榉木底座，给两排立柱找好位置。',
          'Set down the beech base for the two rows of posts.',
        ],
        [
          'support',
          '立起轴架，上轴托鸟，下轴装轮。',
          'Fit the frame with the bird pivot above the wheel shaft.',
        ],
        [
          'eccentric handle',
          '接好偏心轮和摇柄，留意金点和轴心的距离。',
          'Fit the wheel and crank. Note the gap between the dot and the axle.',
        ],
        [
          'follower',
          '推杆穿过铜套，平板落在轮缘上。',
          'Slide the rod through the brass guide, flat foot on the rim.',
        ],
        [
          'bird cap',
          '把鸟尾搭在滚子上，蘑菇放在鸟嘴下方。',
          'Rest the tail on the roller. Set the mushroom beneath the beak.',
        ],
        [
          'guard',
          '合上前护板，从护圈里还能看见轮子。',
          'Fit the front guard. The wheel is still visible through the ring.',
        ],
      ],
    },
    counter: {
      why: [
        '按下红帽，拨爪推过一齿。松手时爪尖先让开，数字就不会倒着走。右轮从 9 回到 0，左轮才进一格。图里省去了两轮间的进位齿。',
        'A press advances one tooth. The pawl steps aside on the way back so the count holds. The left drum advances only when the right goes from 9 to 0. The carry tooth is omitted here.',
      ],
      steps: [
        [
          'case',
          '放好机壳，找到两侧托轴的小支座。',
          'Set down the case and find the shaft supports on both sides.',
        ],
        ['axle', '把横轴两头架在支座上。', 'Seat both ends of the shaft on the supports.'],
        [
          'tens ones',
          '十位轮放左边，个位轮的铜齿朝右。',
          'Fit tens on the left and units with the brass teeth on the right.',
        ],
        [
          'pawl spring',
          '装好回位簧，让拨爪尖端靠着铜齿。',
          'Fit the return spring and rest the pawl against a tooth.',
        ],
        [
          'plunger',
          '红帽下的横杆压在拨爪上方。',
          'Rest the bar under the red button on top of the pawl.',
        ],
        [
          'reset panel',
          '归零钮放右边，面框对准两排数字。',
          'Fit the reset knob on the right and frame the two digits.',
        ],
      ],
    },
    wheel: {
      why: [
        '慢慢摇半圈，一号舱从顶上走到底下，座椅一直朝上。吊舱能绕挂销转，重心在挂销下面，重力会把它摆正。图里省去了起停时的晃动。',
        'Turn the wheel halfway. Cabin 1 travels from top to bottom with its seat upright. Each cabin pivots above its centre of mass, so gravity rights it. The model leaves out the sway at starts and stops.',
      ],
      steps: [
        [
          'base rear',
          '后支架立在底座上，蓝色双腿向两侧分开。',
          'Fit the rear stand to the base with the blue legs spread apart.',
        ],
        [
          'axle rim',
          '穿好主轴，后轮架的八根挂销朝前。',
          'Fit the main shaft and rear wheel with all eight pins facing forward.',
        ],
        [
          'cabin-1 cabin-2 cabin-3 cabin-4',
          '从顶上开始，沿右边依次挂好前四舱。',
          'Hang cabins 1 to 4 from the top down the right side.',
        ],
        [
          'cabin-5 cabin-6 cabin-7 cabin-8',
          '从底下接着挂，五号舱正对一号舱。',
          'Continue from the bottom with cabin 5 opposite cabin 1.',
        ],
        [
          'front-rim stand',
          '让挂销插进前轮圈，前支架托住主轴。',
          'Fit the front rim over the pins and seat the shaft in the front stand.',
        ],
        [
          'crank',
          '接上摇柄，把红把手留在支架外侧。',
          'Attach the crank with its red grip outside the stand.',
        ],
      ],
    },
    bell: {
      why: [
        '按钮往下，内锤的另一头就往上挑，敲到钟罩内壁。钟罩只在顶上夹紧，悬空的下沿能自由振动。图里把敲到的那一刻停住了，方便看清落点。',
        'As the button goes down, the other end of the hammer swings up and strikes the dome. Only the top is clamped, leaving the rim free to vibrate. The model holds the instant of contact for inspection.',
      ],
      steps: [
        [
          'base stand',
          '把支架立在底座中央，横轴在右边。',
          'Centre the stand on the base with the pivot on the right.',
        ],
        [
          'hammer',
          '内锤套上横轴，小圆销朝着推杆。',
          'Fit the hammer to the pivot, small pin towards the plunger.',
        ],
        [
          'spring sleeve',
          '对齐弹簧和导向套，给推杆留一条直路。',
          'Line up the spring and guide to give the plunger a straight path.',
        ],
        [
          'plunger',
          '把推杆下端的横槽套在小圆销上。',
          'Engage the slot at the foot of the plunger with the pin.',
        ],
        [
          'rim',
          '对准敲击环，锤头会碰到它的右侧。',
          'Position the strike ring so the hammer meets its right side.',
        ],
        [
          'bell',
          '合上钟罩，罩口与底座之间留一条缝。',
          'Fit the dome with a narrow gap above the base.',
        ],
      ],
    },
    fan: {
      why: [
        '看同一张卡上的耳签和纸尖。它们绕铆杆转过一样的角度，纸尖离轴远，走过的弧线就长。实物能单张翻动，图里让十二张一起展开。',
        'Watch a tab and the tip of the same card. Both turn through the same angle, but the tip travels farther because it is farther from the pin. Real cards turn individually. Here all twelve fan out together.',
      ],
      steps: [
        [
          'pin',
          '摆好铆杆，宽边在背面托住纸张。',
          'Position the pin with its broad flange behind the cards.',
        ],
        [
          'leaf-12 leaf-11 leaf-10 leaf-09',
          '从胭脂红的末页开始，依次套到橘黄。',
          'Start with the crimson back card and stack through to orange.',
        ],
        [
          'leaf-08 leaf-07 leaf-06 leaf-05',
          '叠上中间四张，颜色从黄过渡到绿。',
          'Stack the middle four cards, moving from yellow to green.',
        ],
        [
          'leaf-04 leaf-03 leaf-02 leaf-01',
          '装好四张蓝色卡，靛蓝的 01 在最上面。',
          'Add the four blue cards with indigo 01 on top.',
        ],
        [
          'washer cap',
          '垫圈贴着首页，铆帽盖在垫圈上。',
          'Set the washer against the first card and fit the cap over it.',
        ],
      ],
    },
    spinner: {
      why: [
        '捏住指帽，轴承内圈也跟着停住。拨动叶片，外圈就随转盘绕着内圈转。实物里钢珠沿滚道滚动，图里把它们定在原处，方便看外圈的刻线。',
        'Hold the caps to keep the inner ring still. Flick a blade and the outer ring turns with the rotor. In a real bearing the balls roll in grooves. Here they stay put so you can follow the mark on the outer ring.',
      ],
      steps: [
        [
          'axle',
          '背帽朝后，让中轴从正中伸出来。',
          'Place the rear cap with the spindle pointing forward.',
        ],
        [
          'inner',
          '把内圈套到中轴上，钢珠围在外面。',
          'Slide the inner ring onto the spindle with the balls around it.',
        ],
        ['outer', '套上外圈，把钢珠夹在两圈之间。', 'Fit the outer ring around the row of balls.'],
        [
          'rotor',
          '三叶转盘的中心孔刚好套住外圈。',
          'Fit the centre of the three-lobed rotor over the outer ring.',
        ],
        [
          'weights',
          '把三个铜环分到叶尖，离轴心一样远。',
          'Seat the brass rings at equal distances from the centre.',
        ],
        [
          'cap',
          '把前指帽扣到中轴上，给转盘留出空隙。',
          'Fit the front cap onto the spindle, clear of the rotor.',
        ],
      ],
    },
    binder: {
      why: [
        '捏住钢丝柄，钢丝以夹背的折角为支点，把下方的卷边往外撬。松手后整片钢板回弹。图里把一整片钢板分开画，方便看清两道折角。',
        'Squeeze the handles. Each wire levers against a corner of the spine and pries a rolled edge outwards. Release and the steel springs back. The single sheet is split here to show the two bends.',
      ],
      steps: [
        [
          'spine',
          '先放夹背，两道折角分别托住一根钢丝。',
          'Place the spine. Each corner will support one wire handle.',
        ],
        [
          'back-jaw back-curl',
          '接好后夹片，卷边沿着夹口排开。',
          'Fit the rear jaw with its rolled edge along the opening.',
        ],
        [
          'front-jaw front-curl',
          '合上前夹片，让两侧卷边相对。',
          'Bring in the front jaw so the rolled edges face each other.',
        ],
        [
          'back-wire',
          '后柄的两端从外侧穿进后卷边。',
          'Seat both tips of the rear handle in the rear curls from the outside.',
        ],
        [
          'front-wire',
          '装好前柄，看看钢丝在哪里碰到夹背。',
          'Fit the front handle. Find where the wire meets the spine.',
        ],
      ],
    },
    clothespin: {
      why: [
        '捏合右边的夹柄，两片木臂绕线圈反向转动，扭簧存下能量。松手时两只簧脚把左边的夹口压紧。图里省去了线圈本身细微的变形。',
        'Squeeze the handles on the right. The arms turn in opposite directions and the spring stores energy. On release its legs press the jaws together on the left. The slight flex of the coil is omitted.',
      ],
      steps: [
        [
          'lower-jaw',
          '放好下夹臂，夹绳子的弧形槽朝上。',
          'Lay down the lower arm with the curved rope groove facing up.',
        ],
        [
          'coil',
          '让扭簧线圈落在木臂中间的凹处。',
          'Seat the coil in the recess midway along the arm.',
        ],
        [
          'upper-jaw',
          '合上夹臂，两道弧形槽正好相对。',
          'Fit the upper arm so the two rope grooves face each other.',
        ],
        [
          'lower-leg upper-leg',
          '两只簧脚各扣住一片木臂的外槽。',
          'Hook each spring leg into the outer groove of its arm.',
        ],
      ],
    },
  });
})(window);
