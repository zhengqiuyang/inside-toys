# 拆开看 · Inside

一个可以拆开玩的 3D 玩具盒。转动摇柄，让木鸟啄一下蘑菇。点「看结构」，就能找到藏在鸟尾下面的滚轮。

[下载离线版](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/Inside.html) · [English](README.en.md) · [做自己的模型](#make) · [开发计划](ROADMAP.md) · [参与开发](CONTRIBUTING.md)

![手摇点头鸟和蘑菇，底下可以换摩天轮、前台铃和木夹](images/play.png)

<a id="start"></a>
## 打开就能玩

下载上面的 `Inside.html`，存到电脑后用浏览器打开。点顶栏的陀螺，转动橙色旋钮，或者按空格。声音默认关闭，想听按铃声再打开。九件物品都能离线玩。

也可以下载并解压源码，双击根目录的 `index.html`。使用 Git 的话，先运行

```sh
git clone https://github.com/zhengqiuyang/inside-toys.git
cd inside-toys
```

若浏览器限制本地文件，在仓库目录运行

```sh
python -m http.server 8000 --bind 127.0.0.1
```

然后打开 `http://127.0.0.1:8000/`。下面的物件链接标出本地入口，GitHub 上点开 HTML 会显示源码。

![圆珠笔剖面和动作控制，笔头的弹簧与笔尾的凸轮同时可见](images/inside.png)

| 物件 | 试试看 |
| --- | --- |
| 按动圆珠笔 | 点「看近处」，调到 0.25×。比较两次松手后凸轮停的位置。 |
| 行星齿轮组 | 沿着橙色旋钮转，盯住金色齿轮上的黑点。 |
| 镜头光圈 | 把开口收小一档，再选「剖面」看小销钉。 |
| 机械键盘轴 | 慢慢拖动动作刻度，看看红轴落到底之前，两个金色触点有没有碰到。 |
| 翘板开关 | 按一下，在铜片刚翻过去时停住。 |

点「拆开」，可以拖走单个零件，放开它就归位。切到「专注」会收起说明，留下模型和控制钮。点相机保存当前角度的透明底 PNG。每件物品的「资料与说明」里标出了哪些结构有文献依据，哪些出于演示需要做了简化。

<a id="play"></a>
## 随手玩

点顶栏的陀螺，或直接打开[点头鸟](index.html#play-bird)。拧动摇柄，鸟尾往上一翘，鸟嘴就啄到蘑菇顶。想让它自己玩，点一下「循环」。

底下还有[手摇摩天轮](index.html#play-wheel)、[前台铃](index.html#play-bell)和[木夹](index.html#play-clothespin)。数字键 1 到 4 可以切换。点「看结构」拆开铃，切到「剖面」再按住铃顶，就能看见敲击点。按 Esc 退出。

**配色** 里点一下鸟身或吊舱，再选要改的色块。同一个零件里，有几处用了同一种颜色就会一起变。导入自己的模型也能这么改。

在「配色 → 另存为」里选一种带走。刷新页面前记得保存。

- **单件网页** 可以直接发给朋友。对方打开 HTML 就能转动、拆开和看零件。文件只带这一件和播放器。
- **可编辑模型** 保存成 `.inside.json`。拖回主页面能接着改。同一零件里换成一样颜色的色块，重新打开后会合在一起。
- **八页小刊** 用当前配色出图，下载后在「一纸小刊」里加标题、排版和打印。

<a id="make"></a>
## 做自己的模型

[下载拆解技能](https://github.com/zhengqiuyang/inside-toys/releases/latest/download/inside-explainer.zip)。解压后把整个 `inside-explainer` 文件夹交给支持 `SKILL.md` 的助手，或者在仓库里直接指定 [SKILL.md](skills/inside-explainer/SKILL.md)。可以试着说

> 用 $inside-explainer 把木头晾衣夹做成能捏的三维拆解图。按住夹柄时，我想看看弹簧怎么跟着动。

助手会写一份 `.inside.json` 文件。拖到拆开看里就能玩，也可以打包成一个自带播放器的 HTML。下次想改零件，改 JSON 后再生成一次。照片拍不到的内部结构会标明推测或示意。

自己写模型可以从 [晾衣夹](examples/clothespin.inside.json)、[键盘轴](skills/inside-explainer/assets/example.inside.json) 或[一根拨杆](skills/inside-explainer/references/format.md) 开始。使用 Node.js 18 或更新版本执行

```sh
node skills/inside-explainer/scripts/build.cjs examples/clothespin.inside.json --check
node skills/inside-explainer/scripts/inspect.cjs examples/clothespin.inside.json
node skills/inside-explainer/scripts/build.cjs examples/clothespin.inside.json clothespin.html
```

`inspect.cjs` 会采样检查取景和首尾姿态。零件能否确实对上，还得结合实物或图纸来判断。

独立页面的「资料与说明」里可以重新下载模型。输出文件名请选一个还没用过的。模型数据上限 512 KiB，最多 32 件零件、180 个图元。导入的模型只在当前页面保留。界面可换成英文，自制内容保留原文。

<a id="paper"></a>
## 折一本《按动圆珠笔》

[一张 A4 打印版](print/pen-a4.pdf) · [八页阅读版](print/pen-reader.pdf) · [可编辑工程](print/pen.onesheet.json) · [折法](print/README.md)

每件物品的「折页」按钮都能生成一份新的小刊工程，包括你自己导入的模型。七张图在本机绘制，标题和图注可以在「一纸小刊」中改。长说明会节选，内页最多单独介绍四组零件。

上面这本圆珠笔小刊另做了笔尖位移对照和导槽展开图。单面横向打印，缩放 100%。剪开中间的红线，按图折好。翻到第 6、7 页，两次松手的细节可以并排看。想换一张图，在「一纸小刊」里导入工程文件就能接着排。

<a id="keys"></a>
## 键盘和显示

| 按键 | 操作 |
| --- | --- |
| 空格 | 模型区域或动作按钮获得焦点时，按住操作、松开回弹 |
| 方向键 | 聚焦模型时转动视角，聚焦滑杆时调整数值 |
| Shift + 方向键 | 在拆开的模型上拉动当前零件 |
| + / − / R | 放大、缩小、视角复位 |
| F / Esc | 切换专注、退出专注或关闭弹窗 |

完整操作需要 WebGL。无法创建三维视图时，五件常见物品和四件桌上玩具提供静态图，自制模型仍可读零件说明。系统选择「减少动态效果」后，点一下点头鸟或摩天轮的旋钮，直接转过四分之一圈。仍可沿旋钮边缘慢慢拖。循环需自己开启。

<a id="license"></a>
## 许可

原创模型、图文、代码和技能采用 [MIT](LICENSE) 许可。三维场景由本地 [Three.js](vendor/three-LICENSE.txt) 绘制。字体和纸样分别附有[字体许可](fonts/README.md)和[图版来源](print/README.md)。模型是原理示意，不能当作实物尺寸图。
