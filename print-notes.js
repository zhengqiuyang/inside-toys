/* Short captions for diagrams that will be read away from the screen. */
(function (scope) {
  'use strict';
  scope.InsidePrintNotes = function (en) {
    return en
      ? {
          fan: {
            all: 'Twelve swatches · Brass cap · Washer · Rivet pin',
            remaining: 'Cards 02–11 · Washer',
            action:
              'The cards turn through different angles about a single pin. Here they fan out together.',
            'leaf-01':
              'The indigo cover carries the first number. Close the fan to read the other numbers down one edge.',
            cap: 'The wide brass head keeps the card stack on the pin.',
            'leaf-12': 'The last swatch is red. Turn it over for a wheel of all twelve colours.',
            pin: 'The holes are slightly larger than the pin, leaving room for the cards to rotate.',
          },
          spinner: {
            action:
              'The arms turn around the axle. The balls are shown at rest so you can see the gap between the races.',
            rotor: 'The three arms look alike. Follow the orange mark to count a whole turn.',
            weights:
              'Three brass rings sit at equal distances from the axle. Each is a third of a turn from the next.',
            cap: 'The dot on the cap stays put as the arms turn.',
            outer: 'The rotor grips the outer race. They turn together.',
          },
          binder: {
            action:
              'The handles press against the folded corners. As their tops move in, their tips push the jaws apart.',
            'front-wire': 'The long loop gives your fingers more leverage than the short bent ends.',
            'front-curl': 'A rolled edge holds each end of the wire while letting it pivot.',
            'front-jaw': 'The jaw springs shut when you let go. The fold is shown as a pivot here.',
            spine: 'A single piece of sheet metal forms the back and both jaws.',
          },
          bird: {
            action:
              'The beak taps the brass stud once per turn. At that moment the tail is at its highest point.',
            eccentric:
              'The little dot is at the centre. The axle is off to one side, so the centre rises and falls as the wheel turns.',
            follower:
              'The flat foot rides on the wheel. A roller on the top end lifts the tail without scraping the wood.',
            bird: 'A brass pin through the wing acts as a pivot. A weight in the tail brings the beak back up.',
            cap: 'The mushroom stands directly under the beak. The brass stud takes the tap.',
          },
          wheel: {
            all: 'Crank · Cabins 1–8 · Spokes · Front frame · Front rim · Axle · Rear frame · Base',
            remaining: 'Front rim · Axle · Rear frame · Base · Cabins 2–8',
            action: 'Each cabin turns around its roof pin as the wheel turns around the main axle.',
            crank:
              'The crank and the wheel complete a turn together. The cabins travel in a much wider circle.',
            'cabin-1':
              'The cabin hangs below its pin. Its floor stays level here. A real cabin would sway when the wheel stops.',
            rim: 'Eight spokes divide one full turn into eight steps of 45 degrees.',
            stand:
              'The legs spread out below the axle. Their feet stay fixed as the axle turns in its sleeve.',
          },
          bell: {
            action:
              'A push sends the pin down on the left. Across the pivot, the hammer swings up to strike the bell.',
            plunger:
              'The pin follows an arc. The slot lets it slide sideways while the plunger moves straight down.',
            hammer:
              'The pin sits closer to the pivot than the head. As the hammer swings, the head traces a longer arc.',
            spring: 'The spring sits on a fixed seat. It lifts the button and draws the hammer back.',
            bell: 'The shell is held at its crown. A narrow gap at the bottom leaves the rim free to vibrate.',
          },
          clothespin: {
            action:
              'The two arms pivot around the same coil. Squeezing one end opens the jaws at the other.',
            'upper-jaw':
              'The upper handle goes down and the jaw rises. The distance to the pivot sets how far the tip travels.',
            'lower-jaw':
              'The curved groove meets its opposite on the upper arm. Together they leave room for a clothesline.',
            coil: 'Opening the jaws winds up the spring. The wire pushes back on both arms when released.',
            'upper-leg':
              'Follow the wire from the coil to the groove on the top jaw. This end of the wire holds the jaw down.',
          },
          pen: {
            action:
              'The tip reaches past the nose on each press. Where it rests depends on the next channel in the guide.',
            spring:
              'A collar on the refill squeezes the spring against the nose. On release the spring pushes the entire refill back.',
            rotor:
              'Three lugs sit on the outside of the cam. The ramped ends turn the cam by one slot per click.',
            guide:
              'Deep channels alternate with shallow ones. A short return stroke leaves the ballpoint exposed.',
            plunger:
              'The plunger travels in a straight line. Its sloping teeth turn the cam after the lugs leave their channels.',
          },
          gears: {
            action:
              'For every four turns of the red hub, the carrier turns once. The outer ring stays still.',
            sun: 'The central gear has 18 teeth. Its teeth mesh with all three planets at the same time.',
            planet:
              'A black mark on each wheel tracks its spin. The wheels turn backwards while their centres travel forwards.',
            ring: 'The ring has 54 teeth on its inner face. The three brass wheels roll along this fixed track.',
            carrier:
              'The three pins travel together around the central shaft. They drive a plate on the back.',
          },
          iris: {
            action:
              'The ring moves all nine blades together. The central opening loses half its area at each full stop.',
            base: 'A ledge inside the base supports the blades. The bright outer rim surrounds the knurled edge.',
            leaves:
              'The straight edges form a nine-sided opening. The overlapping ends cover the gaps between neighbouring blades.',
            pivots:
              'One end of each blade turns on a fixed pin. A second pin follows a slot in the moving ring.',
            ring: 'The ring turns through a small angle. The walls of its slots push the moving pins sideways.',
          },
          switch: {
            action:
              'The two gold contacts meet halfway down. The stem can travel farther without breaking the connection.',
            stem: 'The keycap sits on the red cross. A small ramp on the side holds the moving leaf away from its contact.',
            spring:
              'The lower coil seats on the base and the top coil supports the stem. Releasing the key lets the spring extend.',
            leaf: 'As the red ramp moves down, the metal leaf springs towards the fixed contact. Its flex is simplified here.',
            contact:
              'A pin runs down to the board. The gap between the contacts opens again as the stem returns.',
          },
          rocker: {
            action:
              'Pressing the right end sends the plunger to the left of the central support. The left contact closes.',
            rocker:
              'The two positions are marked I and II. The rocker stays tilted when pressure is removed.',
            plunger:
              'The rounded tip slides along the blade. Its spring is shortest just before the tip crosses the centre.',
            bridge: 'The moving blade lifts off one contact before landing on the other.',
            contacts:
              'The two fixed contacts connect to separate pins. The blade connects one of them to the centre terminal.',
          },
        }
      : {
          fan: {
            all: '十二张色卡 · 铜帽 · 垫片 · 铆杆',
            remaining: '第 02 至 11 张色卡 · 垫片',
            action: '十二张纸共用一根铆杆。图里每张纸转过的角度稍有差别，纸边就沿着圆弧排开了。',
            'leaf-01': '靛蓝色的封面上印着 01。收拢色卡，沿左边一列小耳签就能往下读到 12。',
            cap: '铜帽比纸孔宽，最上面的色卡才不会从铆杆上滑出去。',
            'leaf-12': '最后一张是胭脂红。翻到背面，十二种颜色围成一个小色轮。',
            pin: '纸孔比铆杆略宽，拨开时纸片能绕着它转。',
          },
          spinner: {
            action: '三片转臂绕着中轴转。图中把钢珠停住，便于看清内圈和外圈之间的空隙。',
            rotor: '每转三分之一圈，轮廓就重合一次。找到橙色记号，才知道转满一圈没有。',
            weights: '三只黄铜环离中轴一样远，相邻两只之间隔着 120°。',
            cap: '转臂绕了好几圈，指帽上的小点还在原处。',
            outer: '轴承外圈紧贴转臂的内壁，转臂动，它就跟着动。',
          },
          binder: {
            action: '钢丝搭在折角上。手指把长柄往里捏，另一头的钢丝就把夹口往外撬。',
            'front-wire': '从折角量起，手指捏的这一端长得多，用起来省力。',
            'front-curl': '卷边兜住钢丝头，钢丝还能在里面转动。',
            'front-jaw': '一松手，夹片就弹回去。图里把钢片的弯曲简化为绕折角转动。',
            spine: '把夹背和两侧夹片摊平，是一整张钢片。',
          },
          bird: {
            action: '推杆把鸟尾托到最高处，鸟嘴刚好碰到蘑菇顶。摇柄转一圈，小鸟就啄一下。',
            eccentric: '小金点标着圆心，转轴却装在旁边。摇柄一转，圆心也跟着绕圈。',
            follower: '推杆脚下的平板贴着轮缘。轮子把它顶起来，上端的小滚子就托起鸟尾。',
            bird: '翅膀旁的铜轴是支点。鸟尾嵌了一块黄铜，推杆落下时，尾巴往下一沉，鸟头便抬起来了。',
            cap: '木蘑菇固定在底座上。蘑菇顶嵌着一颗小铜钉，鸟嘴每回都落在这里。',
          },
          wheel: {
            all: '摇柄 · 一号至八号舱 · 后轮架 · 前支架 · 前轮圈 · 主轴 · 后支架 · 底座',
            remaining: '前轮圈 · 主轴 · 后支架 · 底座 · 二号至八号舱',
            action: '轮架绕着主轴转，吊舱也在绕舱顶的小销钉转。两处转动方向相反，椅背一直朝上。',
            crank: '摇柄和轮架固定在同一根轴上。它们同时转完一圈，吊舱走过的路却比把手长得多。',
            'cabin-1': '吊舱的重心在挂销下面，慢慢转时，舱底和底座大致平行。图里略去了停车时的摇摆。',
            rim: '八根辐条把轮圈分成八等份。转过 45°，隔壁的吊舱就到了原来那一舱的位置。',
            stand: '两条蓝腿越往下分得越开。上端的铜套让主轴在里面转，底下的铆钉把支架固定在底座上。',
          },
          bell: {
            action: '手指往下按，推杆压低左边的小圆销。隔着支点，右边的锤头往上挑，敲在钟罩内壁。',
            plunger: '小圆销走的是一段弧线。推杆底端的横槽给它留了余地，推杆就能直上直下。',
            hammer: '一端是小圆销，另一端是锤头。锤头离支点远些，小圆销挪一点，锤头就扫过一大段。',
            spring: '弹簧底下有个固定的座。手一松，弹簧顶起按钮，横槽就把摆锤拉回原位。',
            bell: '钟罩只在顶部夹紧，下沿和底座之间留着一圈空隙。锤头敲过，薄壁还能振动一会儿。',
          },
          clothespin: {
            action: '两片木臂绕着同一只线圈转。右边的夹柄靠拢，左边的夹口就张开了。',
            'upper-jaw': '右端往下，左端便翘起。夹口能张多大，跟两端各自离线圈多远有关。',
            'lower-jaw': '下夹臂有道弧形凹槽，跟上夹臂的那道正好合成一个小孔，晾衣绳从中间穿过。',
            coil: '夹口张开，扭簧被拧紧。手一松，两只簧脚分别压住上下两片木臂。',
            'upper-leg': '钢丝从线圈背面伸出来，绕个弯，勾住上夹臂外侧的小槽。这一头把夹口往下压。',
          },
          pen: {
            action: '两次按到底，笔尖都能伸出来。松手后笔芯能退多远，取决于凸轮落进哪道槽。',
            spring: '挡圈跟着笔芯往前走，把弹簧压在笔头后面。手一松，弹簧就推着笔芯往回走。',
            rotor: '凸轮外侧有三道凸棱。两端斜面相互推挤，每按一次，凸棱就换一道槽。',
            guide: '内壁的槽一深一浅。浅槽挡住凸轮，笔尖露在外面。换到深槽，笔尖就能缩回笔头。',
            plunger: '按帽沿着笔杆直走。等凸棱离开导槽，按帽前端的一圈斜齿就能推着凸轮转动。',
          },
          gears: {
            action: '外圈固定。中间的红轴转四圈，背面的输出盘刚好转一圈。',
            sun: '中央的小轮有 18 颗齿。同时和它咬合的，是周围三只同样大小的金色齿轮。',
            planet:
              '三个轮心绕着中央的轴走，轮子自身却朝反方向转。金色轮面上的黑点用来标记转过的角度。',
            ring: '外圈的 54 颗齿朝里。三只行星轮夹在外圈和太阳轮之间，贴着内齿滚动。',
            carrier: '支架把三只行星轮的轴心连在一起。三根销轴穿过轮心，连着背后的输出盘。',
          },
          iris: {
            action: '拨环同时带动九片薄叶。这里每收小一整档，中央开口的面积就减半。',
            base: '外沿有一圈细齿，内侧的台阶托住叶片。中央的圆孔留给光线通过。',
            leaves: '九条直边围成一个九边形。叶片的两端彼此交叠，遮住相邻两片之间的缝隙。',
            pivots: '每片叶片都有一个固定支点。挨着它的另一根销钉会跟着叶片一起动。',
            ring: '拨环转过一个小角度，槽壁把销钉推向一边。九片叶片就这样同时转动。',
          },
          switch: {
            action: '红色轴心压到一半，右边两个金色触点就碰在一起了。手指还能继续往下按一段。',
            stem: '键帽套在红色十字柱上。轴心一侧的小斜坡抵住簧片，让两个触点平时保持分开。',
            spring: '最下面一圈抵住底座，最上面一圈托住轴心。手指松开后，弹簧把按键顶回原位。',
            leaf: '红色斜坡往下移开，簧片向静触点靠拢。图里用小角度摆动来表示簧片弯曲。',
            contact: '静触点连着一根伸到底座外的引脚。等轴心弹回来，两个触点才又分开。',
          },
          rocker: {
            action: '按下右端，顶杆移到支点左边。铜片的左端跟着落下，接通左边的触点。',
            rocker: '两端分别标着 Ⅰ 和 Ⅱ。手指松开后，刚才按下的那一端仍然低一些。',
            plunger: '球头沿着铜片滑动。快到支点时，顶杆上的弹簧压得最短。',
            bridge: '铜片翻转时，一端先抬起来，离开原来的触点。另一端随后落到对面的触点上。',
            contacts: '两个静触点各接一根引脚。动触片落到哪一边，哪一边就和中间的公共端接通。',
          },
        };
  };
})(globalThis);
