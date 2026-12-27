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

### v0.10 · 原创模型和示意范围 · Model notes

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [千斤顶](examples/scissorjack.inside.json) | 双向螺纹用环纹标记，按等长连杆的位置演示升降，未模拟载荷。 | Rings indicate the opposed threads. Equal link lengths set the lift without a load simulation. |
| [纸青蛙](examples/frog.inside.json) | 这是折纸弹跳原理的玩具模型。面部和脚趾经过夸张处理，纸折压缩与跳跃按预设轨迹演示。 | A toy interpretation of a paper jumper. The face and feet are stylized, and fold compression and flight are animated. |
| [胶带座](examples/dispenser.inside.json) | 胶带伸出和分离按关键帧演示，忽略卷径变化。 | The feed and tear are animated at a fixed roll radius. |
| [瓶中浮沉子](examples/diver.inside.json) | 压盖代替软瓶壁，气泡只画高度变化。 | A sliding cap replaces a flexible wall. Only the height of the air pocket changes. |
| [棘轮扳手](examples/ratchet.inside.json) | 采用八齿和滑动棘爪示意，假设回程中输出轴保持不动。 | Eight teeth and a sliding pawl illustrate the action. The output stays fixed on return. |
| [喷水象](examples/elephant.inside.json) | 水滴轨迹已编排，阀膜开合与管道内的流动省略。 | Droplets follow set paths. Valve flex and flow inside the tubes are omitted. |
| [修正带](examples/corrector.inside.json) | 用移动的纸面示意相对运动，卷径保持不变，省略打滑调节。 | The paper moves to show relative motion. Reel radii are fixed and the slip clutch is omitted. |
| [电磁吊盘](examples/magnet.inside.json) | 没有画电源和引线，垫圈运动用关键帧表示。 | Power source and wires are omitted. The washer paths are illustrative. |
| [显微镜](examples/microscope.inside.json) | 齿轮带动载物台升降，未模拟成像和镜片折射。 | The pinion drives stage height. Image formation and refraction are omitted. |
| [小恐龙](examples/dino.inside.json) | 玩具通过尾杆驱动上颚，省略了弹簧上端的小滑动。 | The toy’s tail drives the upper jaw. A small sliding contact at the spring is omitted. |
| [圆规](examples/compass.inside.json) | 固定两脚间距，轨迹由两段半圆依次显出，省略调距操作。 | The span is fixed and two semicircles reveal the path in sequence. |
| [沙摆](examples/sandtrace.inside.json) | 用固定椭圆表示近似轨迹，微调绳长使摆尖贴住沙面。 | A fixed ellipse approximates the path. The cord length adjusts to keep the point down. |
| [望远镜](examples/telescope.inside.json) | 以套筒伸缩演示调焦，省略光路和镜片组细节。 | The drawtube illustrates focusing without ray tracing or multi-element lenses. |
| [水母](examples/jellyfish.inside.json) | 触手数量和管道经过简化，蓝点示意排水，浮沉幅度采用预设值。 | Canals and tentacle count are simplified. The blue dots mark water flow and vertical travel is scripted. |
| [放映机](examples/projector.inside.json) | 卷径固定，绕片路线为示意，不模拟间歇抓片和光学投影。 | Fixed radii and schematic film path. Intermittent advance and optical projection are omitted. |
| [双镜潜望镜](examples/periscope.inside.json) | 用放慢的光点标出一条中心光线，不模拟完整成像。 | One slow marker represents the central ray. Image formation is omitted. |
| [台虎钳](examples/vise.inside.json) | 丝杠按固定导程移动，螺母内牙、夹紧变形和底座转动省略。 | The screw follows a constant lead. Internal threads, clamping deformation and base rotation are omitted. |
| [海豹](examples/seal.inside.json) | 玩具用伸缩杆顶球，接球时刻与球的旋转经过编排。 | A sliding rod lifts the head. The catch and ball spin are scripted. |
| [琴键](examples/piano.inside.json) | 单键击弦动作示意，部分传动件省略，未模拟弦振动和音高。 | One action with simplified linkages. String vibration and pitch are not modelled. |
| [棱镜分光台](examples/prism.inside.json) | 将连续光谱简化为七色，偏折角放大。 | The continuous spectrum is drawn as seven rays with exaggerated separation. |
| [风电机组](examples/windturbine.inside.json) | 单级齿轮示意增速，叶片为薄板，未模拟气流和发电。 | Flat blades and one gear pair show the speed increase. Airflow and electricity are omitted. |
| [孔雀](examples/peacock.inside.json) | 用扇骨表现孔雀开屏，省略羽片驱动和真实羽毛的结构色。 | Pivoting vanes stand in for plumage. Actuation and structural colour are omitted. |
| [铅笔](examples/pencil.inside.json) | 放大行程及夹爪张合，每轮结束将铅芯复位。 | Travel and jaw motion are enlarged. The lead resets at the end. |
| [小风洞](examples/airfoil.inside.json) | 表针没有量纲，示意小角度趋势，不做气流计算。 | The uncalibrated dial illustrates a trend at small angles. No flow simulation is used. |
| [发电机](examples/dynamo.inside.json) | 黄线按理想匀速旋转的电压峰值显示，未模拟灯丝和电路。 | Rays indicate voltage peaks for ideal steady rotation. Filament and circuit dynamics are omitted. |
| [小乌龟](examples/turtle.inside.json) | 玩具用预设的错时滑块，省略内部驱动。真龟缩头时的颈椎形变没有模拟。 | The toy uses timed sliders. Their drive and the anatomy of a real neck are omitted. |
| [算盘](examples/abacus.inside.json) | 采用一上四下的七档布局，仅中间一档按固定顺序拨动。 | Seven rods with one upper and four lower beads. Only the middle rod moves in this sequence. |
| [动滑轮](examples/pulley.inside.json) | 按绳长约束演示行程，轮槽内的绕绳省略。 | Travel follows fixed rope length. Cord bends inside grooves are hidden. |
| [等臂天平](examples/balance.inside.json) | 预设倾角演示不平衡，吊盘保持水平，未提供称量读数。 | A preset angle shows imbalance with level pans and no calibrated reading. |
| [螃蟹](examples/crab.inside.json) | 步足分成左右两组示意横移，省略各个关节的细小动作。 | The legs move in two groups. Individual joint motions are simplified. |
| [活页夹](examples/holebinder.inside.json) | 底板的翻转直接按开合角度示意，省略弹片形变和穿纸过程。 | The plates follow the opening angle. Spring flex and paper threading are omitted. |
| [波动演示架](examples/wave.inside.json) | 按正弦波安排相位，忽略端部反射。 | Preset sine motion omits reflection at the ends. |
| [船锚绞盘](examples/winch.inside.json) | 链环沿预设切线和圆弧移动，省略舱内堆叠及锚的摆动。 | Links follow tangents and a semicircle. The locker pile and anchor swing are omitted. |
| [蝴蝶](examples/butterfly.inside.json) | 刚性翼片按转轴摆动，真实蝴蝶翅面的弯曲和飞行气流省略。 | Rigid toy wings pivot on hinges. Real wing flex and airflow are omitted. |
| [搅拌机](examples/blender.inside.json) | 用旋转曲面示意液面，果块按预设路线运动，不模拟切碎效果。 | An animated surface and fixed fruit paths illustrate flow without chopping the pieces. |
| [虹吸管](examples/siphon.inside.json) | 演示一次放水，末端手动停住，不计算瞬时流量。 | The slider stops a demonstration flow. It does not model flow rate. |
| [三辊闸机](examples/turnstile.inside.json) | 按斜轴与三处定位缺口演示换杆，未模拟控制电路。 | The inclined rotor and three notches show indexing. Controls are omitted. |
| [蜗牛](examples/snail.inside.json) | 套管只示意长度变化，实际的内翻结构和腹足运动没有模拟。 | Sliding tubes show the change in length. The actual inversion and crawling motion are omitted. |
| [折叠椅](examples/foldchair.inside.json) | 交叉杆和两半座布保持原长，靠背布的褶皱与限位结构省略。 | Legs and seat panels keep their length. Backrest folds and travel stops are omitted. |
| [硬币分选盒](examples/bottlebank.inside.json) | 只画一种直径，落下后自动回到起点。 | One coin size follows a preset path and resets after the drop. |
| [潜水艇](examples/propeller.inside.json) | 舱内水量与艇体升降按预设曲线变化，未计算流体力和配平。 | Tank level and depth are preset. Fluid dynamics and trim are omitted. |
| [啄木鸟](examples/woodpecker.inside.json) | 分段下滑和鸟身摆动用关键帧示意，结束后自动回到顶端。 | Stepped motion and pecking are keyframed. The sleeve automatically resets. |
| [台灯](examples/lamp.inside.json) | 两段摆臂由一条滑杆控制，仅示意拉簧作用，不计算静力平衡。 | One control moves both arms. The spring illustrates tension without solving static equilibrium. |
| [起伏小海怪](examples/camtoy.inside.json) | 滑杆穿孔省略，按圆盘最高点计算杆的位置。 | Guide holes are omitted. Each rod follows the highest point on its disc. |
| [搅拌车](examples/cement.inside.json) | 用双螺旋轮廓示意叶片，省略混合料与液压系统。 | Twin spirals indicate the flights. Mix and hydraulics are omitted. |
| [单杠猴](examples/monkey.inside.json) | 翻身与收腿按预设角度演示，省去驱动髋轴的机构。 | The flip and tuck are scripted. The drive for the hip joint is omitted. |
| [熨斗](examples/ironer.inside.json) | 仅演示按泵和出汽的关系，不模拟加热或实际温度。 | Only pumping and steam release are shown. Heat and temperature are not modelled. |
| [拱桥合龙](examples/arch.inside.json) | 简化为十一块拱石，不作承重计算。 | Eleven blocks illustrate the arch without a load calculation. |
| [螺旋提水器](examples/screw.inside.json) | 水团和叶片都简化绘制，水量不作计算。 | Simplified flights and water pockets illustrate travel without modelling flow rate. |
| [浮球水位尺](examples/buoy.inside.json) | 浮球保持固定浸入深度，刻度为示意。 | The float has a fixed draft. The dial is illustrative. |

### v0.11 · 原创模型和示意范围 · Model notes

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [推土机](examples/bulldozer.inside.json) | 双缸长度随铲角变化，底盘固定，省略液压油路。 | Rod extension follows blade angle. The chassis stays fixed and hydraulic lines are omitted. |
| [骨牌](examples/domino.inside.json) | 倒下的角度和接触时间逐张指定，结束后整排自动立起。 | Tip angles and contact times are set individually. The row resets automatically. |
| [木莲花](examples/lotus.inside.json) | 木制开花机关示意，省略底座里的连杆，花瓣角度按顺序预设。 | A wooden automaton with timed hinges. Linkages in the base are omitted. |
| [甩干篮](examples/salad.inside.json) | 齿轮按三比一传动，水珠只标出甩出和收集的位置。 | Gears use a three-to-one ratio. Droplets mark where water leaves and collects. |
| [压路机](examples/roadroller.inside.json) | 示意偏心块高速旋转，未模拟路面变形和车体振幅。 | A rotating offset weight illustrates vibration without calculating amplitude or road compression. |
| [剑玉](examples/kendama.inside.json) | 剑身固定，用抛物线演示抛接，两段绳和前置导管便于观察。 | A fixed handle and parabolic toss show the catches. The cord is drawn in two sections with an extended front guide. |
| [刨片机](examples/slicer.inside.json) | 进料和三片切屑依次复位，未模拟食材切断。 | The feed and slices reset. Cutting through the carrot is not simulated. |
| [蒲公英](examples/dandelion.inside.json) | 用十八团冠毛示意，飘动轨迹预设。 | Eighteen tufts with preset paths stand in for a seed head. |
| [扫路车](examples/sweeper.inside.json) | 刷毛不变形，落叶按预设路径汇入吸口。 | The bristles stay rigid and the leaves follow preset paths. |
| [汉诺塔](examples/hanoi.inside.json) | 演示三层的最短解。结束时整叠归位，这一步不计入解法。 | The three-disc solution is optimal. The automatic reset is separate from the seven moves. |
| [去核器](examples/cherry.inside.json) | 果肉只做轻微压缩，省略破口和汁液，每轮复原。 | The fruit compresses slightly and resets. Tearing and juice are omitted. |
| [垃圾车](examples/garbage.inside.json) | 预设桶盖相对转角，省略垃圾、压缩机构和油路。 | Lid angle is preset. Contents, compactor and hydraulics are omitted. |
| [捕蝇草](examples/flytrap.inside.json) | 用转动代替叶片变形，重新张开已加快。 | Hinge motion stands in for curvature changes. Reopening is sped up. |
| [滚珠架](examples/marblerun.inside.json) | 用预设轨迹表现滚动、落下与折返，托盘的升降传动未展开。 | Rolling, drops and rebounds follow a fixed path. The lift drive is omitted. |
| [压蒜器](examples/garlic.inside.json) | 用形变和短条示意压碎与出泥，未模拟纤维。 | Compression and strands illustrate the pulp without simulating fibres. |
| [云梯车](examples/firetruck.inside.json) | 两段云梯按预设顺序运动，篮底直接保持水平，省略液压与调平机构。 | Ladder motion is preset and the basket stays level without hydraulic or levelling hardware. |
| [翻板梯](examples/jacob.inside.json) | 板面色带标示走向，省去带子的连续弯折，用交替转轴演示翻落。 | Bands show ribbon positions. Alternating pivots illustrate the sequence without simulating ribbon flex. |
| [长嘴洒水壶](examples/watering.inside.json) | 用一批水滴示意喷洒，省略壶内的自由液面变化。 | One group of droplets represents the spray. The internal surface is schematic. |
| [胡桃钳](examples/nutcracker.inside.json) | 裂缝和果壳分离按关键帧示意，不模拟材料破裂。 | A scripted seam illustrates the split without calculating fracture. |
| [自卸车](examples/dumptruck.inside.json) | 油缸按两端铰点计算伸长量，尾门保持竖直，省略物料流动。 | Ram length follows both pivots. The gate hangs upright and the bed is empty. |
| [万花筒](examples/kaleido.inside.json) | 筒口把镜内图样放大展示，色块开合按预设变化，不计算实际光路。 | The viewing end displays an enlarged pattern. Its motion illustrates reflection without tracing light rays. |
| [挖球勺](examples/icecream.inside.json) | 省略柄根齿轮组，刮片和落球动作按一轮复位。 | The handle gearing is omitted. The sweep and scoop reset together. |
| [旋转喷头](examples/sprinkler.inside.json) | 水线表示喷射方向，未计算水滴离开喷头后的实际轨迹。 | Jet markers show direction. The trajectories of free drops are not simulated. |
| [平板拖车](examples/towtruck.inside.json) | 按顺序演示收绳和滑板回位，未模拟轮胎滚动与液压机构。 | Winching and deck motion are sequenced. Tyre rotation and hydraulics are omitted. |
| [七巧板](examples/tangram.inside.json) | 拼片按相同比例缩小一点以显出缝隙，演示一组方形与帆船的拼法。 | Small gaps separate the pieces. The sequence shows one arrangement for a square and a sailboat. |
| [切蛋器](examples/egg.inside.json) | 八片蛋白预先分段，收尾时放大片间距以便观察。 | Eight prepared segments spread apart at the end to reveal the slices. |
| [收割机](examples/harvester.inside.json) | 横杆保持固定姿态，螺旋按短段绘制，省略谷物流动与切割。 | The tines stay upright and short segments suggest the auger. Crop flow and cutting are omitted. |
| [摇蜜机](examples/honey.inside.json) | 蜜滴按简化路径循环，省略实际黏度和出蜜阀机构。 | Drops loop on simplified paths. Viscosity and valve internals are omitted. |
| [万花尺](examples/spiro.inside.json) | 红线预先画好，齿形和笔孔简化，按三比一的节圆比演示。 | A printed trace and simplified teeth and holes illustrate a three-to-one pitch ratio. |
| [压面机](examples/pasta.inside.json) | 固定辊距，用两段面片示意变薄和送出，末段倒带。 | The gap is fixed. Two linked sections show the sheet thinning and feeding out before a rewind. |
| [打捆机](examples/baler.inside.json) | 从成捆后开始，出捆距离与转角联动，松手倒放。 | The completed bale rolls according to its travel. Releasing rewinds the action. |
| [走马筒](examples/zoetrope.inside.json) | 模型展示图带和狭缝的位置。屏幕帧率和视角会影响观看效果。 | The model shows the strip and slots. The illusion depends on viewing angle and display frame rate. |
| [温室天窗](examples/greenhouse.inside.json) | 省略感温缸内部和复位弹簧，行程放大。 | The opener and return spring are simplified. Travel is exaggerated. |
| [面粉筛](examples/sifter.inside.json) | 放大了网格和粉粒，用摆动示意连杆的作用。 | The mesh and particles are enlarged. The sweep stands in for the linkage. |
| [抛雪机](examples/snowblower.inside.json) | 示意螺旋与叶轮的相对转速，雪团只标注出口方向。 | Rotor rates illustrate the two stages. The puffs only mark discharge direction. |
| [陀螺仪](examples/gyroscope.inside.json) | 双环按预设角度摆动，展示转轴关系，不演算实际进动。 | Preset tilts show the three axes. Gyroscopic precession is not simulated. |
| [卷纸架](examples/kitchenroll.inside.json) | 用伸长的纸边表示放卷，纸卷直径保持不变。 | The loose edge extends to show unwinding. The roll diameter stays fixed. |
| [独轮手推车](examples/wheelbarrow.inside.json) | 只示意车架绕轴抬起，不计算装载与车轮滚动。 | The frame tips about the axle. Rolling and loose loads are omitted. |
| [分拣带](examples/conveyor.inside.json) | 用预定行程示意扫码后的间歇分拣，支路滚筒与带面纹路静置。 | The sorter follows a preset stop-and-push sequence. The belt surface and side rollers stay static. |
| [下楼弹簧](examples/springwalk.inside.json) | 用十段分色螺线表示连续弹簧，逐圈演示形变，最后自动回到起点。 | Ten coloured segments stand in for one continuous spring. Keyframes show the bend and automatic reset. |
| [削苹果](examples/potato.inside.json) | 果皮缩短和垂落用两段几何体表示，刀臂按预设弧线贴近果面。 | Two surfaces stand in for the receding skin and hanging peel. The arm follows a preset arc. |
| [石磨](examples/millstone.inside.json) | 磨眼和磨齿为表面示意，未模拟谷粒破碎与出粉。 | The eye and furrows are surface details. Kernel crushing and flour flow are omitted. |
| [公鸡风向标](examples/weathercock.inside.json) | 用手转动代替风力，未模拟气流。 | Turn by hand to represent a change of wind direction. |
| [倾斜迷宫](examples/ballmaze.inside.json) | 摇盘和滚珠沿预设路线同步演示，珠子在终点自动复位。 | Tilt and marble positions follow a fixed solution. The marble resets automatically. |
| [弹盖水壶](examples/bottle.inside.json) | 省略内胆，弹簧随盖摆动，松手合盖便于重复观察。 | The liner is omitted. Spring motion is schematic and the lid closes on release for another cycle. |
| [筒车](examples/waterwheel.inside.json) | 水面与水滴标出提水路径，省略水流和竹筒内液面的实际运动。 | Coloured markers trace water transfer without simulating the current or liquid surfaces. |
| [套圈桩](examples/ringtoss.inside.json) | 三次抛投和擦碰按预设轨迹演示，绳圈保持圆形。 | Three preset flights illustrate the tosses and glancing contact. The rope stays circular. |
| [翻斗雨量计](examples/rainmeter.inside.json) | 翻斗内部和计数开关未画出，翻转时刻固定。 | Preset tips omit the hollow interiors and counting switch. |
| [鸣笛壶](examples/kettle.inside.json) | 浅蓝色表示气流方向，省去加热和声学模拟。 | Blue marks the flow path. Heating and acoustics are omitted. |
| [抽油机](examples/oilpump.inside.json) | 示意地面连杆机构，悬绳长度简化，省略井下泵。 | The model follows the surface linkage with a simplified cable and no downhole pump. |
| [桌上足球](examples/tablefootball.inside.json) | 四杆微型球台，传球、挡球和射门都按预设时序演示。 | This miniature four-rod table plays a fixed sequence of kicks, blocks and shots. |
| [糖果机](examples/candy.inside.json) | 上层只展示备用糖，糖球沿预设轨迹移动和回位。 | The upper shelf displays spare sweets. The queue and drop follow set paths and reset together. |
| [桌上日晷](examples/sundial.inside.json) | 简化为立杆测影，刻线没有按地理纬度标定。 | A vertical shadow rod illustrates the idea. Marks are not calibrated for latitude. |
| [投球台](examples/trebuchet.inside.json) | 桌面投球玩具，采用预设弧线，松手回放。 | A desk toy with a preset arc that rewinds on release. |
| [速叠杯](examples/cupstack.inside.json) | 杯子按预设顺序移位，用小圆点表示杯底通气孔。 | The sequence is preset. Dots mark the vents in the cup bases. |
| [弹簧秤](examples/scale.inside.json) | 只演示压缩和读数的对应关系，不给出实际重量。 | The dial illustrates deflection without a calibrated weight reading. |
| [辘轳](examples/drawell.inside.json) | 按单层定半径卷绳，省略绳子沿筒面移动和水桶摆动。 | A constant winding radius omits sideways rope travel and bucket sway. |
| [玻璃风铃](examples/windchime.inside.json) | 摆动轨迹固定，铃音由单次敲击合成。 | Preset swings trigger synthetic glass impacts. |
| [水压套圈](examples/quoit.inside.json) | 用小泡泡表示水流，彩圈沿设定轨迹移动，省略压钮后的水路。 | Bubbles mark the jets. The rings follow preset paths and internal plumbing is omitted. |
| [计时器](examples/timer.inside.json) | 省略擒纵和脱扣零件，计时过程缩短至几秒。 | The escapement and latch are omitted. The countdown takes only a few seconds. |

### v0.12 · 原创模型和示意范围 · Model notes

| 模型 · Model | 画法与省略 | Scope |
| --- | --- | --- |
| [车床](examples/lathe.inside.json) | 只演示主轴和进给运动，省略切屑和刀具退让。 | Spindle and feed motions only. Chip formation and tool clearance are omitted. |
| [保龄球](examples/bowling.inside.json) | 缩短球道，以分段动作演示一次全中，省略自动摆瓶机械。 | A short lane and staged collisions show a strike. The pinsetter mechanism is omitted. |
| [网兜捏捏球](examples/stress.inside.json) | 用球体近似鼓包，未求解材料形变。 | Separate rounded bulges stand in for the stretching membrane. |
| [老电话](examples/rotaryphone.inside.json) | 只演示叉簧开关，拨号盘固定，触点间隙放大。 | Only the switchhook moves. The dial stays fixed and the contact gap is exaggerated. |
| [台钻](examples/drillpress.inside.json) | 空载展示旋转与升降，省略传动带和进给齿条。 | Unloaded spindle and feed demonstration. Belt and internal rack omitted. |
| [针画板](examples/pinart.inside.json) | 七乘七针阵采用平头圆柱，孔位和摩擦省略。 | A seven-by-seven array of blunt cylinders omits holes and friction. |
| [冰壶](examples/curling.inside.json) | 缩短冰道，滑行和刷冰动作按预设轨迹演示。 | A shortened sheet shows preset paths for the stones and broom. |
| [磁带](examples/cassette.inside.json) | 卷径变化加快，导带路径固定，未模拟播放器及录音信号。 | Pack changes are accelerated. The guide path stays fixed and the player and recording are omitted. |
| [桌边弹尺](examples/ruler.inside.json) | 尺身分十二段近似弯曲，回弹已放慢。 | Twelve segments approximate the bend and rebound in slow motion. |
| [带锯](examples/bandsaw.inside.json) | 用黄色接缝表示环带行程，齿纹静置，无切削过程。 | The seam tracks the belt. The tooth pattern stays still and no cutting is simulated. |
| [扑点球](examples/goal.inside.json) | 桌面玩偶按预设轨迹完成扑救，球网固定，略去球靴的支架。 | A scripted tabletop save uses a fixed net. The boot support is omitted. |
| [钢珠止回阀](examples/checkvalve.inside.json) | 只画阀件位移，流体与密封面细节未画。 | Valve travel is shown without flow or seal deformation. |
| [黑胶唱机](examples/record.inside.json) | 以同心线代替细密纹路，缩短循迹时间，不含录音。 | Rings suggest the fine groove. Tracking is accelerated and no recording is included. |
| [压刨机](examples/planer.inside.json) | 表层用长度变化表示，未模拟木屑、受力或实际切削。 | A shortening layer shows stock removal. Chips and cutting forces are omitted. |
| [机械节拍器](examples/metronome.inside.json) | 固定一个速度，简化轮齿并在循环末尾重置。 | Fixed tempo. The simplified escape wheel resets after each swing cycle. |
| [跳水板](examples/diving.inside.json) | 转轴摆动近似表示板端挠曲，水下动作简化，结束后自动回位。 | A pivot approximates board flex. Underwater motion is shortened before the automatic reset. |
| [收音机](examples/boombox.inside.json) | 固定绘出绳路，展示机械指示部分，不接收电台。 | The cord path is fixed. This model shows the indicator and does not receive stations. |
| [啪嗒手环](examples/snapband.inside.json) | 用二十段短片近似柔性钢带，按位置分组装回。 | Twenty short segments approximate one flexible strip, assembled in sections. |
| [织布机](examples/loom.inside.json) | 展示经线换层和梭子往返，省略打纬和收卷。 | Shed changes and shuttle passes are shown without beating up or cloth take-up. |
| [台球开球](examples/billiard.inside.json) | 六颗彩球用平面等质量碰撞近似，省去袋口和旋转摩擦。 | Six object balls use an equal-mass planar collision model. Pockets and spin friction are omitted. |
| [真空吸盘](examples/suction.inside.json) | 拉杆行程放大，偏心接触和密封圈形变为示意。 | Travel is exaggerated. Cam contact and seal deformation are illustrative. |
| [扬声器](examples/speaker.inside.json) | 放慢并放大振幅，纸盆形变用缩放示意，不播放音乐。 | The stroke is slowed and enlarged. Scaling suggests cone flex and no music is included. |
| [注塑模](examples/injection.inside.json) | 从成型后开始演示，型腔用色块标记，省略流动与冷却。 | The demonstration starts after cooling. A surface mark indicates the cavity. Filling and cooling are omitted. |
| [撕票存根](examples/ticket.inside.json) | 用十段连接片演示断开过程，可向后拖动复原。 | Ten reversible connections illustrate how the perforation parts. |
| [槌球](examples/croquet.inside.json) | 桌面版把木槌装到转轴上，并在终点加铃。球沿原路自动滚回。 | The tabletop version adds a mallet pivot and finish bell. The ball rolls back automatically. |
| [过片器](examples/film.inside.json) | 只展现一段齿孔和片窗，省略棘轮组和暗盒内的胶卷。最后倒带复位。 | Only a short film section is shown. The ratchet and film inside the cassette are omitted. The last beat rewinds. |
| [六角手风琴](examples/concertina.inside.json) | 只演示风箱伸缩，省略簧片和按键内部结构。 | Bellows travel only. Reed banks and the button mechanism are omitted. |
| [万向节](examples/universal.inside.json) | 按单个十字轴万向节计算转角，轴承和密封件简化。 | Angles follow a single Cardan joint. Bearings and seals are simplified. |
| [迷你高尔夫](examples/putting.inside.json) | 用固定时序演示穿越风车，洞内的回球管道用隐藏位移代替。 | The shot is timed to the sails. Hidden motion replaces the return tube under the course. |
| [橱柜转舌锁](examples/camlock.inside.json) | 用透明门板演示转舌行程，省略锁芯和紧固螺母。 | The transparent panel reveals the cam. Key mechanism and fasteners are omitted. |
| [即拍相机](examples/instant.inside.json) | 直接显示完成的照片，省略曝光、化学显影和送片拨爪。 | The finished print is shown immediately. Exposure, chemical development and the pick mechanism are omitted. |
| [离合器](examples/clutch.inside.json) | 预设接合与减速过程，省略压盘驱动件和弹簧。 | Engagement and coast-down follow a preset cycle. Springs and plate drive hardware are omitted. |
| [玩具保险箱](examples/safebox.inside.json) | 玩具连杆示意，省略门板内的传动件和锁芯。 | Toy mechanism with the linkage and inner lock omitted. |
| [传飞盘](examples/frisbee.inside.json) | 飞行和手臂按时序配合，轨迹不随风速或转速改变。 | The arms and flight follow fixed timing. Wind and spin do not change the path. |
| [看片器](examples/slideviewer.inside.json) | 以不透明色片标示片位，省略回程避让和透镜成像。 | Opaque pictures mark the slide positions. Pawl clearance on return and optical magnification are omitted. |
| [旋转硬币](examples/coinspin.inside.json) | 按币边高度近似进动，不作无滑动求解。 | A prescribed wobble keeps the edge at the surface. Rolling without slip is not solved. |
| [变速箱](examples/gearbox.inside.json) | 用简化轮齿示意常啮合变速，换挡过程预设了转速过渡。 | Simplified teeth illustrate constant mesh. Speed changes during shifts are preset. |
| [蹦床](examples/trampoline.inside.json) | 以轴对称曲面示意床面下凹，簧圈伸缩与膝关节动作简化。 | An axisymmetric surface represents the dip. Spring extension and knee movement are simplified. |
| [训犬响片](examples/clicker.inside.json) | 用两段转动示意一整片弹性钢片的翻转。 | Two moving halves illustrate one bending strip. |
| [软盘](examples/floppy.inside.json) | 省略驱动器，回位簧和盘片起停按一次插拔示意。 | The drive is omitted. Spring and disc motions illustrate a single insertion and ejection. |
| [四冲程](examples/piston.inside.json) | 采用理想气门时序与点火记号，省略配气传动、压力和气流。 | Ideal valve timing and a flash mark the cycle. Valve drive, pressure and flow are omitted. |
| [翻跳半球](examples/inverter.inside.json) | 连续胶碗分环示意形变，悬空轨迹预设。 | Rings represent one elastic dome. The jump follows a preset path. |
| [双桨艇](examples/rowing.inside.json) | 艇身固定以便观察。摆桨和躯干用联动关键帧演示，省略手肘关节。 | The boat stays centred. Linked motion shows the oars and torso, with elbows simplified. |
| [硬盘](examples/harddisk.inside.json) | 只画一张盘片，放大磁道间隔、磁头间隙和寻道时间。 | One platter is shown. Track spacing, head clearance and seek times are exaggerated. |
| [粘毛滚筒](examples/clothroller.inside.json) | 圆筒按无滑动滚动，线头接触后直接附着。 | The cylinder rolls without slipping. Threads attach at contact. |
| [滑阀](examples/steamvalve.inside.json) | 用竖槽示意相位差，省略实际偏心拉杆、阀箱和蒸汽流动。 | A slotted yoke illustrates timing in place of the eccentric rod. The chest cover and steam flow are omitted. |
| [跳马台](examples/vault.inside.json) | 用预设翻转表现腾越，落地和回到起点的动作都经过简化。 | The vault follows a set rotation. Landing and the return to the start are simplified. |
| [海岬灯塔](examples/lighthouse.inside.json) | 光束用半透明锥体表示，不计算照明。 | A translucent cone marks the beam without modelling illumination. |
| [滚球鼠标](examples/mouse.inside.json) | 外壳局部透明，固定机身来展示滚球运动，省略压紧轮和电路。 | The partly clear shell stays still to show ball motion. The idler and electronics are omitted. |
| [差速器](examples/differential.inside.json) | 采用固定转速差示意转弯，轮齿形状简化，省略主动锥齿轮。 | A fixed speed difference represents a turn. Teeth are simplified and the final drive input is omitted. |
| [热气球](examples/hotair.inside.json) | 高度按时间预设，未模拟热交换和风。 | A prescribed climb omits heat transfer and wind. |
| [秋千](examples/swing.inside.json) | 保持摆幅不变，用预设节奏演示腿和坐板的相对动作。 | The amplitude is fixed. Leg and seat timing illustrate their relative motion. |
| [轨迹球](examples/trackball.inside.json) | 放大了球面斑点和光斑，没有计算实际的光学图像。 | The speckles and light patch are enlarged. No optical image is calculated. |
| [气球小车](examples/ballooncar.inside.json) | 车轮按路程滚动，气球和车速变化为示意。 | Wheel rotation follows travel. Balloon size and speed are illustrative. |
| [电梯](examples/elevator.inside.json) | 采用单绕绳示意，对重与轿厢等行程，省略制动和层门。 | A simple one-to-one layout leaves out brakes and landing doors. |
| [滑索](examples/zipline.inside.json) | 索道用直线表示，摆动和回程按预设时序演示。 | A straight cable and a timed swing represent the ride. Return is automatic. |
| [拖伞艇](examples/parasail.inside.json) | 只演示牵引绳与伞衣的位置关系，不计算风速。 | Positions illustrate the tow geometry without a wind simulation. |
| [加法机](examples/calculator.inside.json) | 固定输入三，只标出零到三，未画选数、止动和进位机构。 | The input is fixed at three. Only 0–3 are marked. Selection, detent and carry parts are omitted. |
| [车库门](examples/garage.inside.json) | 采用两组垂直导轨约束整板，省略助力机构和锁止。 | Two perpendicular guide pairs constrain a single panel. Lift assistance and latches are omitted. |
| [横缆渡船](examples/cableboat.inside.json) | 横缆渡示意，略去压绳轮。 | Cable ferry without pinch rollers. |
| [高跷](examples/stilts.inside.json) | 交替步态用分段位移表示，四肢长度变化示意屈伸，末尾整体归位。 | Scripted steps and variable limb lengths represent flexion. The full toy resets at the end. |
| [喷墨打印](examples/printer.inside.json) | 用两条色带表示第一趟落墨，省略墨滴和进纸辊，回程空走。 | Two stripes represent the first pass. Droplets and feed rollers are omitted. The return pass is idle. |
| [熔岩灯](examples/lavabottle.inside.json) | 蜡滴沿预设路径循环，不模拟融合。 | Preset wax paths omit merging. |
| [停车台](examples/parking.inside.json) | 只展示平行连杆的几何关系，省略驱动和锁止。 | The geometry of the parallel linkage is shown without drive or latches. |
| [木马套索](examples/lasso.inside.json) | 以可变半径的圆圈演示套索动作，省略线轮内部和绳子松弛部分。 | A variable-radius circle represents the loop. Reel internals and loose line are omitted. |
| [浴缸弹跳塞](examples/bathtub.inside.json) | 用薄板表示水面，暗装卡扣从略。 | A moving surface represents water. The catch is omitted. |
| [碎纸机](examples/shredder.inside.json) | 用整页和分条两组纸面表示剪切，未模拟断裂和堆积。 | A full sheet and separate strips depict the cut. Tearing and piling are omitted. |
| [船闸](examples/shiplock.inside.json) | 展示低处往高处的单次过闸，省略输水管、阀门和波浪。 | A single upstream transit omits filling culverts, valves and waves. |
| [浮码头](examples/dock.inside.json) | 潮位和桥面角度联动，略去波浪。 | The model couples tide and slope without waves. |
| [羽毛球](examples/badminton.inside.json) | 羽裙简化为十片，翻转与飞行时序预设，不含真实气流计算。 | Ten vanes represent the skirt. The flight and turnover are scripted without airflow simulation. |
| [扫描仪](examples/copier.inside.json) | 盖子半开，原稿设为半透明，省去成像光路和驱动带。 | The lid stays ajar and the page is translucent. Imaging optics and the drive belt are omitted. |
| [汽车渡轮](examples/ferry.inside.json) | 靠泊装车场景，略去船的起伏。 | Loading at berth, without swell. |
| [齿轨车](examples/racktrain.inside.json) | 按齿距联动位移与转角，简化轮齿和轮轴支承。 | Pinion travel follows tooth pitch with simplified teeth and axle supports. |
| [吸盘镖](examples/darts.inside.json) | 吸盘用轴向压缩表示形变。贴合和移开是预设动作。 | Axial compression represents cup deformation. Attachment and release are preset. |
| [充气筏](examples/raft.inside.json) | 玩具演示展开顺序，气路简化。 | Toy deployment sequence with plumbing omitted. |
| [光驱](examples/cdrom.inside.json) | 只演示装卸，省去激光读头、传动皮带和旋转读盘。 | Only loading and unloading are shown. The optical pickup, drive belt and reading rotation are omitted. |
| [道岔](examples/railpoint.inside.json) | 示意尖轨横移和小车转向，简化辙叉间隙、车轮转动与联锁。 | The trolley follows a preset curve. Frog gaps, wheel rotation and interlocking are simplified. |
| [明轮船](examples/paddle.inside.json) | 定点演示，略去蒸汽机。 | Stationary display, steam engine omitted. |
| [速度球](examples/boxing.inside.json) | 根部弯曲用整体倾角表示，摆幅按预设节奏衰减。 | A tilting base represents flexion. Preset angles show the decay of the swings. |
| [电铃](examples/relaybell.inside.json) | 省去电源和接线，用慢动作展示触点反复开合。 | Supply and wiring are omitted. The repeated contact motion is slowed. |
| [滑翔机](examples/glider.inside.json) | 只演示减速板伸出高度，略去翼内连杆。 | Spoiler travel only. Wing linkages are omitted. |
| [受电弓](examples/pantograph.inside.json) | 只示意对称杆件与接触位置，省略升弓装置、电流和接触力。 | Symmetric linkage and contact position only. Lift hardware, current and forces are omitted. |
| [跳绳偶](examples/skipping.inside.json) | 绳子保持弧形，以两次单摇展示过绳时间，未模拟绳子松弛。 | A fixed arc illustrates two single skips. Slack in the cord is omitted. |
| [风向袋](examples/windsock.inside.json) | 用七段布环表示弯曲程度，不标定风速。 | Seven segments approximate the fabric without a speed scale. |
| [电吹风](examples/dryer.inside.json) | 气流用线条表示，省去电路、温控和热传递计算。 | Streaks represent airflow. Wiring, temperature control and heat transfer are omitted. |
| [水箱缆车](examples/funicular.inside.json) | 用水位条和等距位移表示水箱平衡式缆车，省略制动与供排水管路。 | A fill bar and equal travel illustrate water ballast. Brakes and plumbing are omitted. |
| [飞机起落架](examples/landinggear.inside.json) | 单组玩具起落架，省略液压和锁定装置。 | One toy gear leg without hydraulic or locking systems. |
| [呼啦圈](examples/hula.inside.json) | 腰轴和圈心按设定偏距运动，省略衣物摩擦和圆圈下滑。 | The waist and hoop follow offset paths. Friction and downward slip are omitted. |
| [收线插板](examples/liveplug.inside.json) | 只示意卷线与止挡，省略锁止机构、电气连接和内部布线。 | Only the retraction mechanism and stop are shown. Latch, electrical contacts and wiring are omitted. |
| [小降落伞](examples/parachute.inside.json) | 动作展示投送玩具，下落速度为示意。 | Toy cargo drop with illustrative timing. |

## 第三方文件 · Third-party files

- [Three.js r160](https://github.com/mrdoob/three.js/tree/r160) 按 [MIT 许可](vendor/three-LICENSE.txt) 分发。本地页面使用经典脚本版本。独立技能也包含同一文件与许可，方便脱离主仓库使用。
- [网页字体与构建脚本来源](fonts/README.md)。[纸样、图版与字体来源](print/README.md)。本项目未引入外部录音。短促机械声由浏览器实时合成。
