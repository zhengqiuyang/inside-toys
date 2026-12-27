# 拆开看 · 开发计划

[在线试玩](https://zhengqiuyang.github.io/inside-toys/) · [怎么贡献](CONTRIBUTING.md) · [模型格式](skills/inside-explainer/references/format.md) · [English](#english)

图鉴里有 **300 件玩具**，每一件都能玩、拆开、装回去。同一件玩具的配色和外壳变体共用一个入口。

## 已经可以玩

### v0.12.0 · 300 件，沿着一个主题玩下去

选好「运动」，底下就只排运动玩具。按左右键换一件，或者点「全部」回到大抽屉。这次添了 90 件，能开小车上渡轮、用直尺弹桌沿，也能把老式磁带机和车床拆开看。

### v0.11.0 · 再挑一件没玩过的

「主题」里的「没玩过」读取当前玩家在这个浏览器里的次数。点骰子从中抽一件。只看零件、打开页面、自动循环都不计数。暂停记录时，这份列表也会停在暂停前。

这次新做了 60 件。看看[弹簧下楼梯](https://zhengqiuyang.github.io/inside-toys/#play-springwalk)怎么把最后一圈翻到前面，转一下[风铃](https://zhengqiuyang.github.io/inside-toys/#play-windchime)找敲击的位置，或把[七巧板](https://zhengqiuyang.github.io/inside-toys/#play-tangram)拼成帆船。

### v0.10.0 · 按主题挑玩具

想看凸轮怎么工作，试试[起伏小海怪](https://zhengqiuyang.github.io/inside-toys/#play-camtoy)。盯住一节看，木片只会上下动，整条海怪却像是在游泳。换到[显微镜](https://zhengqiuyang.github.io/inside-toys/#inspect-microscope)，转手轮，载物台会沿着齿条升降。

- 搜索框旁边可以挑主题。选「动物」再点骰子，每次都会从这些动物里抽一只。
- 装回零件时，如果拖动起点离终点太近，会去找同组中更容易看清的零件。

### v0.9.0 · 一百件玩具

在[挖掘机](https://zhengqiuyang.github.io/inside-toys/#play-excavator)里看连杆怎么带动铲斗。想换个手感，可以[慢慢刮过十二道木棱](https://zhengqiuyang.github.io/inside-toys/#play-guiro)，或者[把一管豆子倒过来](https://zhengqiuyang.github.io/inside-toys/#play-rainstick)。

- 新增 40 件，分布在游乐场、厨房、交通机械和打击乐器几类里。每件都有中英文零件说明、动作和回装步骤。
- 输入玩具全名或网址里的编号，按回车就能打开。超过 80 件后，往下滑才会接着显示后面的玩具。

### v0.8.0 · 逐件装配

新来的几件里，[拉链](https://zhengqiuyang.github.io/inside-toys/#play-zipper)适合慢慢拉，[门挡](https://zhengqiuyang.github.io/inside-toys/#play-doorstop)可以按住再松手。把[打字机](https://zhengqiuyang.github.io/inside-toys/#inspect-typewriter)调到四分之一速，能看清字锤和色带谁先动。

- 模型和说明按件加载。往下翻图鉴时，搜索框留在上面。从「小游戏」可以直达支持计时玩法的玩具。
- 同一种模型的配色和装饰共用一个入口。构建时忽略颜色和材质，检查是否重复用了相同的几何。动作和原理仍需人工对照。
- 长期目标是收录 1,000 件不同的物品。[真实清单](guides/catalog.json)与压力测试使用的模拟条目分开维护。


### v0.7.0 · 装回去

[按动圆珠笔](https://zhengqiuyang.github.io/inside-toys/#play-pen)和[行星齿轮组](https://zhengqiuyang.github.io/inside-toys/#play-gears)也在试玩底栏里了。图鉴、底栏和结构页共用一套顺序，原来的快捷键不变。

- 点「看结构」，对照旁边的原理说明找零件。比如[前台铃](https://zhengqiuyang.github.io/inside-toys/#inspect-bell)的按钮往下走，锤头却往上敲。
- 点「装回去」，照提示把一组零件拖到位，也可以用按钮操作。装完点「试一试」，回到同一件玩具。

### v0.6 · 木鱼和十三件新物件

「我的记录」会按玩家保存每件物品的手动操作次数。四个编号共用一台设备，记录可以暂停或清除。

- [木鱼](https://zhengqiuyang.github.io/inside-toys/#play-mokugyo)　用鼠标连点，或反复按空格。点「温润」切换音色。
- [沙漏](https://zhengqiuyang.github.io/inside-toys/#play-hourglass)、[牛顿摆](https://zhengqiuyang.github.io/inside-toys/#play-cradle)和[日地月仪](https://zhengqiuyang.github.io/inside-toys/#play-planet)可以开着循环看。试试把播放速度调到四分之一。
- 想找动作很快的零件，可以看[相机快门](https://zhengqiuyang.github.io/inside-toys/#play-camera)里的六片叶片，或者[回墨印章](https://zhengqiuyang.github.io/inside-toys/#play-stamp)里翻面的印板。其余新物件见[试玩清单](README.md)。

### v0.5 · 图鉴和三件新玩具

打开图鉴，可以按「按一按」「转一转」「拨一拨」筛选，也可以直接搜名字。常玩的点星标，刚才玩过的去「最近」找。选中一件才加载它的三维模型。

- [旋转拨号盘](https://zhengqiuyang.github.io/inside-toys/#play-dial)　把手指放进圆孔，拨到挡片再松开。试试 1 和 0，哪个回拨的时间更长？
- [四联拨杆](https://zhengqiuyang.github.io/inside-toys/#play-switches)　只拨中间两根，看看上面哪两盏灯亮了。拆开面板，找找杆尾的触珠。
- [纸风车](https://zhengqiuyang.github.io/inside-toys/#play-pinwheel)　沿着叶片拨一圈。转到侧面，看看纸叶和木杆之间隔着什么。

投稿前可以用第一版[模型自检工具](tools/review-model.cjs)检查一份 v1 文件。先拿纸风车试一下。

```sh
node tools/review-model.cjs examples/pinwheel.inside.json
```

纸风车是原创示意，模型里没填外部链接，检查时会看到 `NO_SOURCES` 提示。投稿时请注明原创或列出参考资料，并在[来源说明](SOURCES.md)中写明作者、许可和简化过的结构。

### v0.4 · 玩具盒

按 **8** 打开[按泡板](examples/pop.inside.json)，按 **9** 打开[计数器](examples/counter.inside.json)。按 **F** 可以收起四周的按钮。

- [玩具盒](play/collection.js)可另存模型、改名、移除、撤销和备份。恢复前逐件检查，保留已有作品。见[收藏测试](tests/collection.cjs)。
- [按泡板测试](tests/pop.cjs)检查每个孔的正反面，[计数器测试](tests/counter.cjs)逐个检查数字轮进位。[浏览器测试](tests/browser.cjs)覆盖手势、保存和离线重开。

## 接下来可以做什么

想做其中一件，先在 [Issues](https://github.com/zhengqiuyang/inside-toys/issues) 里搜一下名字，看看有没有人正在做。也欢迎提别的物件。下面每行最后一格都可以直接用作第一条测试。

| 物件 | 试试这个动作 | 拆开看哪里 | 怎么验收 |
| --- | --- | --- | --- |
| 棘轮扳手 | 来回扳几下，再拨换向钮 | 棘爪沿齿背滑过，反向时抵住齿面 | 回程不带动螺母，换向后驱动方向相反 |
| 剪式千斤顶 | 转动丝杆，升起小平台 | 两侧螺母座靠拢，四根连杆撑开 | 全程检查铰点相接、杆长不变、平台保持水平 |

## 接下来要改进的地方

- **更好找。** 比如搜「卷尺」「拉一拉」或「卷盘」都能找到同一件。改名字时保留旧链接、星标和最近记录。
- **离线按需下载。** 先试一个小分组。断网后能打开所有选中的模型，重新联网时只更新有改动的文件。
- **检查连续动作。** 用沙漏、牛顿摆和日地月仪测试切走再回来的表现。切换玩具后检查旧模型有没有释放资源。
- **让第一次投稿更顺手。** 请一位新贡献者只按文档完成预览、检查和打包，记下每个看不懂的步骤。复核时对照动作、来源和许可。

## 每次发布都要过的几关

- 能从本地文件打开。启动时安静，循环由人开启，随时可以停。减少动态效果时，按一下也能看出位置变了。
- 用鼠标、触摸和键盘操作。拖到一半松手，切换物件再回来，检查有没有卡住或跳动。小屏检查按钮能否真正按到。
- 新模型附中英文说明。把从实物看到的、按常见结构推测的和为演示简化的地方分开写。给关键接触点加测试。按提示装一遍，确认没有漏掉或重复装入的零件。
- 用一份旧模型验证导入、配色、导出和重开。下载的单件网页只能带当前模型和播放器。
- 保留素材授权说明。提交截图前关掉私人窗口、裁掉地址栏，清除照片定位和文件里的个人信息。

## 从一处小改动开始

可以先补一个手势测试、改一处晦涩的零件说明、检查横屏按钮或补英语图注。准备改播放器和模型格式时，先在 Issue 里写清旧模型如何继续打开。每个改动都留一条可复现的验收步骤。

<a id="english"></a>
## English

**v0.8.0** loads one model and guide at a time. Try the zipper, typewriter or spring doorstop. Search stays available on long shelves. Changes of color or material are kept with the original. The goal is 1,000 distinct objects. Test data never counts towards the total.

**v0.7.0** put all 40 toys in the same order on the shelf, in the play tray and in the inspection view. Previous shortcuts still work. Choose **Explode** on the [desk bell](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-bell) to find out why pushing down lifts the hammer. Choose **Assemble** to drag each group of parts into place or fit it with a button. Select **Try it** to ring the bell again.

Version 0.6 added fourteen toys, including the [wooden fish](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-mokugyo). Click repeatedly or tap Space. Try the [camera](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-camera) in slow motion, or follow the swinging balls in [Newton’s cradle](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-cradle).

The six open ideas above are a zipper, ratchet wrench, pencil sharpener, flip clock, scissor jack and spring doorstop. Planned improvements include searching by part or gesture, smaller offline downloads, background playback checks and a clearer first contribution guide. Colour variants share one entry.

To contribute, pick one action and explain how to test it. Run the model checker shown above, then try the object offline with touch, mouse and keyboard. Include Chinese and English notes, credit, permission to share and any simplifications. Start silently and wait for input. See [Contributing](CONTRIBUTING.md) for the full checks.
