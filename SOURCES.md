# 结构资料与简化范围 · Model notes

零件的形状、材质和动画由本项目绘制。下面的链接用于核对动作和部件关系。尺寸、配色和时间轴为演示而设，未沿用图纸中的加工尺寸。

Each object is an independently drawn mechanism. References inform how parts interact. Dimensions, clearances and timings are illustrative.

| 页面标注 | 含义 |
| --- | --- |
| 实物可见 · Observed | 可从提供的物件、照片或图纸直接观察 |
| 有资料可查 · Documented | 结构或运动方式有公开资料说明 |
| 根据结构推测 · Inferred | 由外形和装配关系推断，需要进一步确认 |
| 示意 · Illustrative | 教学用的几何、颜色或简化动作 |

## 按动圆珠笔 · Click pen

[US3288115A](https://patents.google.com/patent/US3288115A/en) 和 [EP0795423A1](https://patents.google.com/patent/EP0795423A1/en) 介绍了按动、转位与止挡的配合。这里把结构画成三道凸棱、六条交替排列的深浅槽，每按一次转过 60°。连续两次后，三重对称的凸轮回到外观相同的位置。材料、笔夹和握柄是本项目的设计。[图解小刊](print/README.md)的第 6、7 页把导套摊平，方便比较两次回程。

This model uses three lugs and six alternating stops. The cited designs vary in tooth count. The booklet shows the slot walls unrolled in a plane.

## 行星齿轮组 · Planetary gears

按 [MathWorks 的行星齿轮运动关系](https://www.mathworks.com/help/sdl/ref/planetarygear.html) 和 [KHK 的内齿轮配对示意](https://khkgears.net/pdf/2025/internal-gears.pdf#page=2) 建模。固定外圈 54 齿，中央轮 18 齿，三个行星轮各 18 齿。中央轮输入、行星架输出，输入与输出的转速比是 `1 + 54 / 18 = 4`。金色小轮相对支架和相对桌面的转数不同。

One full carrier turn corresponds to four input turns and two reverse spins of each planet in the stationary frame. The model omits friction, elastic deformation and tooth load.

## 镜头光圈 · Lens iris

[US5923913](https://patents.justia.com/patent/5923913) 和 [US5072249A](https://patents.google.com/patent/US5072249A/en) 说明了多片叶片、支点和驱动机构的关系。这里采用九片直边叶片。固定销与随动销分开建模，随动销沿拨环的径向槽滑动。每缩一整档，正九边形的内切圆半径变为原来的 `1 / √2`，面积减半。

The f-numbers mark the relative area of the model opening. They do not model the entrance pupil, coatings or transmission of a particular lens.

## 机械键盘轴 · Key switch

[CHERRY MX RED 结构和行程](https://www.cherry.de/en-us/product/mx2a-red) 用作直线轴参考。图里用转动近似簧片弯曲，斜坡和触点经过放大。弹簧的缩短用轴向缩放表示。

The demonstrator makes the contacts visible. The moving leaf pivots instead of flexing, and the spring is scaled along its axis. The drawing is not a copy of a manufacturer's CAD file.

## 翘板开关 · Rocker switch

[US5343007](https://patents.justia.com/patent/5343007) 介绍弹簧和顶杆，[US6600122](https://patents.justia.com/patent/6600122) 展示动触片、支点与触点的相对位置。演示采用两挡结构。按下右端，顶杆越过中间的支点，铜片左端落下。

The illustrated mechanism has two stable positions. It shows the order of contact changes only. It supplies no wiring, voltage or load specification.

## 木质晾衣夹 · Clothespin

这是 [inside-explainer](skills/inside-explainer/SKILL.md) 按常见木夹外形做的示例，没有指定实物。两片木臂绕同一轴线转动。线圈和两个簧脚分开标注，实物上是同一根钢丝。省略线圈细微形变。

The sample uses generic geometry. The three labelled spring elements represent a single bent wire.

## 三件桌上玩具 · Desk toys

[点头鸟](examples/bird.inside.json)、[摩天轮](examples/wheel.inside.json)和[前台按铃](examples/bell.inside.json)是本项目自绘的机构示意。轮廓和色彩均为原创，没有对应的市售型号。各件都可以用公开的 v1 格式修改。

- 鸟尾压在推杆的小滚子上，偏心轮推着底下的平板走。凸轮、滚子和鸟嘴的接触由关键帧近似表示。
- 摩天轮的吊舱随挂点移动并保持竖直。忽略了起停时的摆动，圆周轨迹分段插值。
- 按铃的锤头在半程与敲击环接触。响声是短促的合成音，界面没有模拟钟罩表面的微小形变。

The bird, wheel and desk bell are original illustrative designs. Motion follows keyframes. The cabins stay level, and the bell uses a synthesized impact. The repository tests in `tests/toys.cjs` sample contact and alignment across a full cycle.

以下八件是本项目为交互绘制的原创示意，使用与代码相同的 MIT 许可。几何尺寸、配色和时间参数均为演示设定。

- [色卡扇](examples/fan.inside.json)的纸片共用一根铆杆，按固定比例同时转动。实物可逐片翻开。十二组色样用于屏幕展示，编号只表示顺序。
- [指尖陀螺](examples/spinner.inside.json)的三只配重等距布置。轴承钢珠固定展示，省略保持架和滚道的曲面。松手后的转速按简化的摩擦模型衰减。
- [长尾夹](examples/binder.inside.json)把钢片的弹性弯曲简化为两处折角上的转动。钢丝头沿卷边的中心移动，卷边和钢丝之间留出示意间隙。

- [按泡板](examples/pop.inside.json)的圆泡先沿轴向压扁，再翻面鼓起。每颗位置独立保留。没有计算硅胶的拉伸和褶皱。
- [机械计数器](examples/counter.inside.json)用两只十面轮显示数字。按钮、弹簧和拨爪随按压移动，进位和归零由程序驱动，省略两轮间的进位齿和复位连杆。

- [旋转拨号盘](examples/dial.inside.json)回拨时，凸齿依次推动滚轮和动触片。卷簧按静止轮廓绘制，滚轮抬起代替单向离合器。省略调速器和接线。
- [四联拨杆](examples/switches.inside.json)按四路独立触点示意。双色灯芯转动表示亮灭，省略接线和定位弹簧。
- [纸风车](examples/pinwheel.inside.json)把纸叶近似成一组折面。转子绕铆钉滑行，未计算风力和纸张变形。

The dial uses a fixed spring outline and omits the governor. A raised roller stands in for a clutch. Two colours indicate each switch position without modelling a circuit. Folded faces approximate the pinwheel blades. The rotor coasts without a wind simulation.

The bubble board and tally counter are original MIT-licensed designs. Flattening and flipping approximate the flexible domes. Code advances the drums and returns them to zero. The carry gear and reset linkage are omitted.

The swatch fan, spinner and binder clip are original MIT-licensed illustrations. The cards move in unison. Numbers indicate their order only. The spinner uses a simplified friction model and stationary bearing balls. Two pivots approximate the flex of a single folded sheet of steel in the clip.

### v0.6 · 14 件新物件

下列模型、配色和动作由项目原创，按 [MIT](LICENSE) 许可发布。尺寸和速度用于演示。模型文件里的 `illustrative` 表示原理示意。

These fourteen original models and their animations are released under the [MIT licence](LICENSE). Their dimensions and speeds are illustrative.

| 模型 | 做了哪些简化 | Model notes |
| --- | --- | --- |
| [木鱼](examples/mokugyo.inside.json) | 音缝深处的阴影用暗色衬面表示，绣垫的回弹幅度略有放大。敲击声和落槌动作同步。 | A dark lining suggests the slit’s shadow. The cushion’s rebound is exaggerated. Sound follows the mallet strike. |
| [扭蛋机](examples/capsule.inside.json) | 只跟踪分球轮带走的一颗球，仓内其他球留在原位。 | One capsule follows the wheel. The rest stay in the hopper. |
| [熊猫不倒翁](examples/roly.inside.json) | 画出底部配重，回摆角度由关键帧指定。 | The weight is shown. Keyframes set the rocking angles. |
| [旁轴相机](examples/camera.inside.json) | 六片快门叶片用平移和缩放表示开合，省略驱动环和光学折射。 | Six leaves slide and scale. The drive ring and refraction are omitted. |
| [街机摇杆](examples/joystick.inside.json) | 球头绕行时，杆尾推动四向触头。省略开关内的簧片和接线。 | The lower arm presses the plungers. Internal springs and wiring are omitted. |
| [黄铜沙漏](examples/hourglass.inside.json) | 沙量变化用两个锥形沙堆和一条沙线表示。 | Conical piles and a narrow stream stand in for individual grains. |
| [牛顿摆](examples/cradle.inside.json) | 两端钢球等高摆动，忽略能量损失和碰撞形变。 | Equal swings at both ends assume no losses or visible deformation. |
| [回墨印章](examples/stamp.inside.json) | 印板沿预设轨迹翻转，省略曲线导槽。印迹深浅固定。 | The pad turns along a preset path. The guide curves are omitted and ink density is fixed. |
| [日地月仪](examples/planet.inside.json) | 球体大小、间距和转速均为演示设定，省略驱动短臂的齿轮。 | Body sizes, distances and speeds are illustrative. The short arm’s gears are omitted. |
| [弹簧挂锁](examples/lock.inside.json) | 侧面按钮直接推开滑闩，回程代替手动压下锁梁。未画出锁芯内部。 | A side button retracts the latch. A preset return closes the shackle. The cylinder is omitted. |
| [旋转唇膏](examples/lipstick.inside.json) | 细线标出螺旋槽的路径，省略直槽的槽壁。 | A line marks the helical path. The straight guide walls are omitted. |
| [圆头剪刀](examples/scissors.inside.json) | 两片刀身绕同一轴转动，省略螺纹和材料被剪断的过程。 | The two blades share a pivot. Screw threads and cutting a material are omitted. |
| [钢卷尺](examples/tape.inside.json) | 卷盘按固定半径转动，忽略每层尺带的厚度。 | The reel uses a constant radius and ignores tape thickness. |
| [单孔打孔机](examples/punch.inside.json) | 冲头下端画成平面。圆纸片沿预设路径落下，每轮换一张纸。 | A flat punch releases a disc along a fixed path. Each cycle starts with fresh paper. |

### v0.7 · 九件新玩具

以下均为原创示意。装配次序按图中的零件分组，便于观察配合关系。模型使用预设行程，不是实物的维修步骤。小游戏用浏览器的本地时钟计时，成绩受屏幕刷新和输入延迟影响。

These original illustrations use authored motion and group parts for clarity. Assembly is a model exercise. Timing games use the browser clock and include input and display latency.

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [招财猫](examples/lucky.inside.json) | 爪子绕肩轴转，省略驱动电路。 | The paw pivots at the shoulder. The drive circuit is omitted. |
| [小黄鸭](examples/duck.inside.json) | 弹簧和鸭身的回弹节奏预先设定。 | The spring and duck follow a preset rebound. |
| [弹跳熊](examples/jack.inside.json) | 盒盖与小熊分段运动，合盖时自动复位。 | The lid opens before the bear rises. Closing resets the toy. |
| [街机大按钮](examples/smash.inside.json) | 两根弹簧托住键帽，导电压杆把触点接通。 | Contact travel shows the switch action. |
| [桌面小鼓](examples/drum.inside.json) | 夸大鼓皮的下陷，声音由浏览器合成。 | Membrane travel is exaggerated. The tap is synthesized. |
| [烤面包机](examples/toaster.inside.json) | 省去加热等待、锁扣和前侧加热丝，主要展示托盘升降。 | The carriage and toast move without simulating heat or a thermostat. |
| [旋转舞偶](examples/dancer.inside.json) | 展示旋转传动，省略发条、发音机构和曲目。 | The model illustrates the drive, omitting the mainspring, sound mechanism and music. |
| [小火箭](examples/rocket.inside.json) | 用预设的套筒行程展示升降。 | The sliding sleeve uses a preset travel. |
| [跷跷板](examples/seesaw.inside.json) | 两端绕同一轴转动，未模拟配重。 | The beam uses one pivot. Counterweights are not simulated. |

### v0.8 · 原创模型和示意范围 · Model notes

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [金属拉链](examples/zipper.inside.json) | 布带用短段近似弯曲，齿头和凹口用平面轮廓表示，省略防滑锁。 | Short segments approximate the bending tapes. Flat tooth profiles stand in for the interlock. The slider lock is omitted. |
| [爆米花](examples/popcorn.inside.json) | 锅里的七朵米花按预设轨迹跳起，省略加热时间，落下后会换一锅。 | Seven flakes follow preset arcs. Heating time is omitted and the pan refills after each batch. |
| [打字机](examples/typewriter.inside.json) | 用扇齿和小齿轮演示一个字键，省略送带和字车步进机构，演示结束时信纸和新印迹复位。 | A toothed sector drives one key in this illustration. Ribbon feed and carriage escapement are omitted. The page and new impression reset at the end. |
| [弹簧门挡](examples/doorstop.inside.json) | 连续钢丝按圈分段，弯曲和衰减由预设角度表示。 | One wire is drawn turn by turn, with a preset bend and decaying swing. |
| [打地鼠](examples/whack.inside.json) | 锤头按预定次序敲三次。滑块和锤柄的连杆省略，地鼠的升降按偏心轮高度计算。 | The hammer follows three timed strokes. Its drive links are omitted. Cam height sets each mole’s lift. |
| [翻页钟](examples/flipclock.inside.json) | 演示只翻动分钟个位，四张牌循环，省略计时和脱扣机构。 | Four cards cycle in the last minute position. Timing and release hardware are omitted. |
| [开瓶器](examples/cork.inside.json) | 只画瓶颈和双翼机构，放大了齿形，省略软木压缩与齿隙。 | Only the neck and wing mechanism are shown. The teeth are enlarged and cork compression and backlash are omitted. |
| [飞碟](examples/ufo.inside.json) | 这是带吊线的舞台玩具，光柱用半透明几何体表现，升力来自卷线机构。 | A stage toy lifted by a reel and line. The translucent beam is a visual effect. |
| [发条牙齿](examples/chatter.inside.json) | 偏心轮每转一圈，牙床开合一次。卷簧用圆环表示，省略中间的传动齿轮。 | Each cam turn produces one chomp. Rings represent the spring windings and the gear train is omitted. |
| [打气筒](examples/pump.inside.json) | 气路允许双向流动，气球随行程缩放，表针示意行程，未模拟气压。 | The pump allows two-way flow. Balloon size and pointer follow the stroke without simulating pressure. |
| [双臂雨刷](examples/windshield.inside.json) | 按平面连杆几何采样运动，胶刃保持刚直，省略电路和雨水。 | Motion samples a planar linkage. Blades stay rigid. Electrics and rain are omitted. |
| [雨伞](examples/umbrella.inside.json) | 用三段直骨近似弯曲的伞骨，布面跟随伞骨收放，未模拟布褶、伸缩伞杆和卡扣。 | Three straight sections approximate each curved rib. The fabric follows the ribs without simulating folds, telescoping or a latch. |
| [魔术兔](examples/bunny.inside.json) | 撑杆按固定长度转动，底层滑块的驱动省略，魔杖只当作演示开关。 | The links keep a fixed length. The slider drive is omitted and the wand acts as a switch. |
| [溜溜球](examples/yoyo.inside.json) | 示意经典固定轴溜溜球。线的厚度和手腕提拉省略，一轮结束后线头重置。 | A fixed-axle yo-yo. The line thickness and wrist pull are omitted, and the line resets between throws. |
| [订书机](examples/stapler.inside.json) | 用分段转动演示钉脚弯折，省略钢丝形变、穿纸过程与连续送钉，演示后将纸和订书钉复位。 | Rotating segments illustrate the bend. Wire deformation, paper piercing and continuous feeding are omitted. The staple and paper reset after each cycle. |
| [卷扬吊车](examples/crane.inside.json) | 固定卷绕半径，以垂直绳段的长度表示收放，省略吊物摆动。 | A fixed winding radius controls the hanging span. The suspended load does not swing. |
| [企鹅滑梯](examples/penguin.inside.json) | 滑板按曲面切线转动，速度经过编排。两端换轨的推杆和卷轮电机省略。 | The sled follows the slope with scripted timing. Transfer arms and the drum motor are omitted. |
| [臂板信号机](examples/semaphore.inside.json) | 演示臂板与滤片联动，以色块代替光路，不对应具体铁路信号规程。 | The model shows the arm and lens linkage. Colours stand in for light and do not represent a specific signalling code. |
| [磨豆机](examples/coffeemill.inside.json) | 木箱正面留出观察口，磨环分成两半，单颗豆和两拨落粉用来示意研磨路径，不计算实际出粉量。 | A window and split ring reveal the burrs. One bean and two streams of grounds illustrate the path, without estimating output. |
| [削笔器](examples/pencilsharpener.inside.json) | 滚刀绕笔杆公转并按三十齿内圈与十齿小轮的比值自转，进退笔和卷屑按一轮动作示意，未计算木材切除。 | The cutter rolls around the pencil using a 30-to-10 tooth ratio. Feed, retraction and shavings illustrate one cycle without modelling wood removal. |

### v0.9 · 原创模型和示意范围 · Model notes

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [挖掘机](examples/excavator.inside.json) | 主油缸随铰点运动，小臂和铲斗按预设角度转动。 | The lift cylinder follows its pivots. Dipper and bucket angles are preset. |
| [旋转木马](examples/carousel.inside.json) | 双峰轨道用短圆杆分段表示，滚轮的自转和导向孔的内壁省略。 | Short rods approximate the twin-rise track. Roller spin and bore walls are omitted. |
| [咖啡机](examples/espresso.inside.json) | 以手压式为例，省略加热和补水，流量与液面用关键帧示意，表针不读数。 | Manual piston example with heating and refilling omitted. Flow and level are animated and the gauge is decorative. |
| [葫芦沙锤](examples/maraca.inside.json) | 用透明上壳和三组豆子示意惯性，轨迹预设。 | Three groups follow set paths inside a transparent shell. |
| [叉车](examples/forklift.inside.json) | 用两段直线和半圆弧表示链条，按二比一的行程比联动。 | Two straight spans and a semicircle represent the chain with a two-to-one travel ratio. |
| [海盗船](examples/viking.inside.json) | 摆角按正弦曲线变化，省略驱动轮和制动器。 | The swing follows a sine curve. The drive wheel and brakes are omitted. |
| [榨汁器](examples/juicer.inside.json) | 用分瓣橙肉、放大的汁滴和复位液面演示一次压汁，未模拟果肉破裂与流体。 | The segments, enlarged drops and resetting level illustrate one squeeze. Pulp rupture and fluid flow are not simulated. |
| [三角铁](examples/triangle.inside.json) | 摆幅放大，声音由浏览器合成。 | Swing is exaggerated. The ringing sound is synthesised. |
| [直升机](examples/helicopter.inside.json) | 示意两次传动换向，主尾桨转速比设为一比三，未计算气动力。 | Two changes of axis are illustrated. The rotor speeds use a 1:3 ratio without aerodynamics. |
| [抓娃娃](examples/claw.inside.json) | 按预设路线抓取，省略电机和抓力计算。取物后玩偶会自动归位。 | Pickup follows a set path without motors or a grip-force simulation. The toy resets after delivery. |
| [打蛋机](examples/mixer.inside.json) | 用二十四齿内圈和八齿小轮示意双重转动，省略电机，奶油旋纹只标方向。 | A 24-tooth ring and 8-tooth pinion show compound rotation. The motor is omitted and swirls indicate direction only. |
| [木刮瓜](examples/guiro.inside.json) | 木棱单独画出，瓜身的空腔和手指孔只画外观。 | The ribs are separate. The cavity and finger holes are shown on the surface only. |
| [蒸汽火车](examples/locomotive.inside.json) | 按曲柄滑块几何演示单侧传动，未模拟阀门、蒸汽或车体平移。 | One side follows slider-crank geometry without valves, steam flow or train translation. |
| [弹珠台](examples/pinball.inside.json) | 弹道和拨片时机预先编排，回收后钢珠自动回到发射道。 | Ball and flipper timing is scripted. The ball resets to the lane after draining. |
| [华夫饼机](examples/waffle.inside.json) | 用成形的华夫饼演示压纹，只画下板发热管，省略面糊流动、加热和温控。 | A formed waffle shows the pattern. Only the lower heating element is shown. Batter flow, heating and thermostat action are omitted. |
| [手持响板](examples/castanet.inside.json) | 绳孔省略，两片木壳绕同一条线摆动。 | Cord holes are omitted. The shells turn about a common line. |
| [双开吊桥](examples/drawbridge.inside.json) | 两半桥同步反转，小艇沿预设航线往返，配重质量与驱动机构未模拟。 | The decks turn in opposite directions and the boat follows a preset route. Masses and drives are omitted. |
| [钓金鱼](examples/duckpond.inside.json) | 磁铁在接触时吸附，回到原位后自动分离。线的摇摆和水面阻力省略。 | The magnet catches on contact and releases on return. Line sway and water resistance are omitted. |
| [汽水机](examples/soda.inside.json) | 单列双挡片示意，省去电机和支付系统，三罐按一次出货的节奏复位。 | One lane with two gates. Motors and payment are omitted. Three cans reset after each vend. |
| [拨浪鼓](examples/bolang.inside.json) | 珠绳画成直线，摆幅按鼓面位置预设。 | The straight tethers follow set arcs about the drum. |
| [山间缆车](examples/cablecar.inside.json) | 承载索近似为直线，牵引绳与驱动轮省略，吊厢保持水平。 | Stationary cables are straight. Haul rope and drive are omitted. The cabins stay level. |
| [投篮机](examples/shooter.inside.json) | 空中轨迹按抛物线取样，进网和回滚使用预设动画，省略球网形变。 | A sampled parabolic flight leads into a scripted catch and return. The net stays rigid. |
| [水龙头](examples/tap.inside.json) | 用扇形孔示意四分之一转陶瓷阀，水柱粗细代表开度，省略密封结构和水压变化。 | Sector ports depict a quarter-turn ceramic valve. Stream width indicates opening. Seals and pressure changes are omitted. |
| [拇指琴](examples/kalimba.inside.json) | 中键振动已放慢，箱体只画了外表和孔位。 | The centre tine moves in slow motion. The box is shown as a shell with a marked port. |
| [自行车](examples/cycle.inside.json) | 等效半径表示齿比，链节按路径取样，前轮静止，省略棘轮。 | Effective radii set the ratio. Markers trace the chain. The front wheel stays still and the freewheel is omitted. |
| [摇摇马](examples/rockhorse.inside.json) | 按圆弧无滑动滚动计算位移，回摆角度预先设定。 | Displacement follows rolling without slip. The return angles are preset. |
| [洗衣机](examples/washer.inside.json) | 采用皮带传动，衣物翻落和泡沫位置按关键帧示意，省略排水、加热和减振机构。 | Belt drive with animated tumbling and suds. Drainage, heating and suspension are omitted. |
| [弹簧片琴](examples/flexatone.inside.json) | 钢片弯曲用小角度摆动代替，滑音按摆动阶段合成。 | A small tilt stands in for plate bending. Pitch sweeps are synthesised. |
| [舵柄帆船](examples/sailboat.inside.json) | 舵柄与舵叶共轴，船身转向与帆角按预设轨迹变化，未计算水流。 | The tiller and blade share a shaft. Hull and sail angles are preset without a flow simulation. |
| [竹蜻蜓](examples/topsy.inside.json) | 飞行高度和转速用关键帧表示，省略空气动力计算。落回筒内是演示复位。 | Lift and spin are keyframed without an airflow simulation. The landing resets the model. |
| [缝纫机](examples/sewing.inside.json) | 按曲柄连杆关系演示针杆，省略底梭、挑线和成结，布片位移在每轮复位。 | A crank and link drive the needle. Hook, take-up and knot formation are omitted. Fabric travel resets each turn. |
| [踩镲](examples/hihat.inside.json) | 省略内部弹簧和脚踏连接件，外管透视可看中杆。 | Return spring and pedal linkage are omitted. A cutaway shows the pull rod. |
| [雪地车](examples/tread.inside.json) | 按闭合路径移动两列履带板，车架固定，省略驱动齿与悬架。 | Paired shoes follow a loop on a fixed chassis. Drive teeth and suspension are omitted. |
| [仓鼠轮](examples/tumbler.inside.json) | 跑轮匀速转动，四只脚按节拍交替，省略脚掌和横条之间的碰撞。 | The wheel turns steadily with timed paw movements. Contact with each tread is not simulated. |
| [百叶窗](examples/shutter.inside.json) | 把翻片和升降连成一次动作，省略梯绳和锁绳结构，窗外风景为原创图形。 | Tilt and lift share one control. Ladder tapes and cord lock are omitted. The landscape is an original illustration. |
| [小铜锣](examples/gong.inside.json) | 只演示敲击和摆动，不计算锣面形变。 | The animation shows the blow and swing, omitting plate deformation. |
| [自动扶梯](examples/escalator.inside.json) | 梯级按分段轨迹回转，省略梳齿、双导轨细节和扶手带传动。 | A segmented path illustrates the step loop. Combs, detailed guides and the handrail drive are omitted. |
| [指尖滑板](examples/skate.inside.json) | 翻转轨迹与轮速按关键帧设定，省略手指动作，着地后滑回起点。 | Flip and wheel speeds follow keyframes. Fingers are omitted and the board returns to the starting mark. |
| [吸尘器](examples/vacuum.inside.json) | 只展示地刷和一截吸尘管，省略风机和滤尘系统，碎屑路线为动画示意。 | Only the nozzle and part of the wand are shown. The fan and filters are omitted and the crumb path is animated. |
| [雨棍](examples/rainstick.inside.json) | 透明管里分五组演示下落路径，略去颗粒之间的碰撞。 | Five groups follow set paths. Grain-to-grain collisions are omitted. |

## 第三方文件 · Third-party files

- [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) 按 [MIT 许可](vendor/three-LICENSE.txt) 分发。本地页面使用经典脚本版本。独立技能也包含同一文件与许可，方便脱离主仓库使用。
- [网页字体与构建脚本来源](fonts/README.md)。[纸样、图版与字体来源](print/README.md)。本项目未引入外部录音。短促机械声由浏览器实时合成。
