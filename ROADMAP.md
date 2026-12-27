# 拆开看 · 从 17 件到 1000 件

[在线试玩](https://zhengqiuyang.github.io/inside-toys/) · [怎么贡献](CONTRIBUTING.md) · [模型格式](skills/inside-explainer/references/format.md) · [English](#english)

图鉴里已有 **17 件**小物。长远想收录 **1000 件**。每添一件，都要有个值得上手试的动作，拆开后能看清这个动作是怎么发生的。只换颜色、材质或外壳的版本，放在原物件的配色或变体里，仍算一件。

## 已经可以玩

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

## 接下来的 13 件候选

想做其中一件，先在 [Issues](https://github.com/zhengqiuyang/inside-toys/issues) 里搜一下名字，看看有没有人正在做。也欢迎提别的物件。下面每行最后一格都可以直接用作第一条测试。

| 物件 | 试试这个动作 | 拆开看哪里 | 怎么验收 |
| --- | --- | --- | --- |
| 拉链 | 拉到一半，再往回拉 | 拉头里的 Y 形通道让两排链牙分开或咬合 | 在同一处来回拉，合上的齿数应相同 |
| 旋转唇膏管 | 拧出一截，反向拧到底 | 托杯的小销同时穿过直槽和螺旋槽 | 换向时托杯不跳动，两端都不能拧出槽 |
| 单孔打孔机 | 压下手柄，松手看纸屑 | 冲头穿过纸面，落入底座圆孔 | 半按不出纸屑，压到底只落一片 |
| 回墨印章 | 缓缓下压，在半途停住 | 印面沿导槽翻转，离开印台后朝向纸面 | 翻转完成后才落印，回程不重复盖章 |
| 钢卷尺 | 拉出一段，锁住，再解锁 | 锁片压住尺带，卷簧带动卷盘回收 | 锁住松手后读数不变，收到底时尺钩停在壳外 |
| 棘轮扳手 | 来回扳几下，再拨换向钮 | 棘爪沿齿背滑过，反向时抵住齿面 | 回程不带动螺母，换向后驱动方向相反 |
| 手摇卷笔刀 | 插入铅笔，慢慢摇柄 | 螺旋滚刀绕铅笔转，同时沿内齿圈自转 | 摇一整圈，检查滚刀转数与齿数比是否相符 |
| 翻页钟 | 拨过 09:59，再慢慢倒回去 | 挡片依次放开数字页，带动小时进位 | 10:00 时上下半页对齐，倒拨不丢页 |
| 剪式千斤顶 | 转动丝杆，升起小平台 | 两侧螺母座靠拢，四根连杆撑开 | 全程检查铰点相接、杆长不变、平台保持水平 |
| 弹簧门挡 | 把橡胶头拨向一侧再放手 | 弹簧根部固定，末端左右摆动 | 轻拨和重拨的初始振幅不同，最后都停在中线上 |
| 不倒翁 | 推倒一点，趁它回来时再推一下 | 底部配重让重心落在球心下方 | 换个方向推，底座仍贴着桌面，松手后逐渐站稳 |
| 牛顿摆 | 拉起一颗球松手，再试两颗 | 两根悬线约束每颗球的摆动方向 | 理想模型里放开几颗，对端就摆起几颗，球之间不穿透 |
| 沙漏 | 翻转半圈，流到一半再翻回来 | 细颈下方的沙堆逐渐升高 | 上下两端和流动中的沙量合计不变，翻面时不凭空补满 |

## 物件多了以后

这是一组阶段目标，不设完成日期。每到一站，先检查已有物件是否还好找、好玩、能离线打开。

| 规模 | 下一步 | 完成的判断 |
| --- | --- | --- |
| 17 → 30 | 补齐不同手势，走通社区投稿 | 贡献者只看文档就能从干净目录预览、自检、打包一件模型。每件能查到作者、许可和简化说明 |
| 30 → 100 | 给物件补俗名、动作和机构索引 | 用「卷尺」「拉一拉」或「卷簧」都能找到同一件。旧链接、星标和最近记录继续有效 |
| 100 → 300 | 按需载入缩略图和模型，支持分组离线下载 | 在低性能设备上连续切换物件，离开的模型释放资源。断网后能浏览已下载的分组 |
| 300 → 1000 | 分门类维护，请不同贡献者交叉复核 | 每件都有稳定链接、双语说明和可复现的操作测试。相似投稿能看出结构差别，旧版自制模型仍能打开 |

小场景先从沙漏这样的连续动作试起。切到后台时暂停计算，回来后不跳帧。单件在低性能设备上跑稳了，再尝试把几件放到同一张桌子上。

## 每次发布都要过的几关

- 能从本地文件打开。启动时安静，循环由人开启，随时可以停。减少动态效果时，按一下也能看出位置变了。
- 用鼠标、触摸和键盘操作。拖到一半松手，切换物件再回来，检查有没有卡住或跳动。小屏检查按钮能否真正按到。
- 新模型附中英文说明。把从实物看到的、按常见结构推测的和为演示简化的地方分开写。给关键接触点加测试。
- 用一份旧模型验证导入、配色、导出和重开。下载的单件网页只能带当前模型和播放器。
- 保留素材授权说明。提交截图前关掉私人窗口、裁掉地址栏，清除照片定位和文件里的个人信息。

## 从一处小改动开始

可以先补一个手势测试、改一处晦涩的零件说明、检查横屏按钮或补英语图注。准备改播放器和模型格式时，先在 Issue 里写清旧模型如何继续打开。每个改动都留一条可复现的验收步骤。

<a id="english"></a>
## English

**17 objects are playable.** In v0.5 the gallery adds search, gesture filters, stars and recent picks. Models load on selection. Try the [rotary dial](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-dial), [four levers](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-switches) or [pinwheel](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-pinwheel). The v0.4 toy box keeps local copies and portable backups. Press F to hide the controls.

**17 → 30 → 100 → 300 → 1000** is a long-term goal with no deadlines. Each entry needs a distinct interaction and a mechanism worth inspecting. Colour variants count once. The next thirteen ideas above range from a zipper to an hourglass. Later milestones cover better search, smaller offline packs and community review.

To contribute, pick one action and explain how to test it. Run the model checker shown above, then try the object offline with touch, mouse and keyboard. Include Chinese and English notes, credit, permission to share and any simplifications. Keep sound and looping off at launch. See [Contributing](CONTRIBUTING.md) for the full checks.
