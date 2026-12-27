# 参与开发 · Contributing

[挑一个想做的动作](ROADMAP.md)。请把一件玩具或一处操作问题放在一个 PR 里。先检查差异和附件，删去本机路径、凭据、照片定位和无关文件。截图只需包含问题所在的区域。

See the [roadmap](ROADMAP.md#english). Keep each contribution focused. Review the diff and attachments for local paths, credentials, location metadata and unrelated files.

报告问题时，请写下物件名、视图、浏览器、窗口宽度和复现操作。动作问题请注明进度位置。欢迎提供自己有权分享的照片、剖面图或零件表。

Include the object, view, browser, viewport size and steps. For motion issues, include the position on the timeline. Only share material you have permission to contribute.

## 开发入口 · Development

直接打开 [index.html](index.html)。保留 `file://` 支持，尽量避免运行时依赖和远程请求。

| 文件 | 责任 |
| --- | --- |
| [catalog.js](catalog.js) · [switches.js](switches.js) | 内置物件的双语介绍、参考资料和取景 |
| [pen.js](pen.js) · [gears.js](gears.js) · [iris.js](iris.js) · [rocker.js](rocker.js) | 四套专用几何和运动关系 |
| [example.inside.json](skills/inside-explainer/assets/example.inside.json) · [clothespin.inside.json](examples/clothespin.inside.json) | 键盘轴和木夹，用通用格式编写 |
| [play/desk.js](play/desk.js) · [play/paint.js](play/paint.js) | 随手玩、零件配色和单件网页导出 |
| [点头鸟](examples/bird.inside.json) · [摩天轮](examples/wheel.inside.json) · [前台铃](examples/bell.inside.json) | 机械关系由 [toys.cjs](tests/toys.cjs) 逐帧检查 |
| [spec.js](skills/inside-explainer/assets/spec.js) | 校验声明式数据并构造模型 |
| [stage.js](skills/inside-explainer/assets/stage.js) · [motion.js](skills/inside-explainer/assets/motion.js) | 三维视图、相机、动作与回弹 |
| [ui.js](skills/inside-explainer/assets/ui.js) · [shell.js](skills/inside-explainer/assets/shell.js) · [style.css](skills/inside-explainer/assets/style.css) | 网站与独立技能共用的界面 |
| [booklet.js](skills/inside-explainer/assets/booklet.js) · [print-notes.js](print-notes.js) | 生成 OneSheet v1 工程和可编辑图注 |
| [build.cjs](skills/inside-explainer/scripts/build.cjs) | 把一份数据打包成离线单文件 |

## 新物件 · New objects

先写一份 [v1 模型](skills/inside-explainer/references/format.md)。给有动作的部件设置 `frames`，再拖入页面。常用的几何体无法表达运动关系时，可按 [iris.js](iris.js) 的例子提供 `build(THREE)`。返回的对象包含以下字段。

- `root` 是 Three.js 场景节点。每个零件占一个独立的组。
- `parts` 是 `{id, group, anchor}` 数组。标注以 `anchor` 的世界坐标为准。零件不可见时，请同时隐藏对应组。
- `update({phase, spread, cut})` 根据绝对值摆放所有部件，参数范围均为 0 到 1。多次调用同一帧，结果应相同。测试至少包括起点、中间状态、终点、反向拖动和复位。

Keep the model deterministic. Build once, then update the same meshes using absolute poses. Include Chinese and English labels for built-in objects, distinguish observation from inference and link sources in [SOURCES.md](SOURCES.md). Never place model text into raw markup. New interactions should have a keyboard equivalent.

投稿前先用 `node tools/review-model.cjs examples/dial.inside.json` 检查一件模型。自检可以发现超限和取景问题。还需要自己操作一遍，检查动作接触点、文字和说明来源。详见[模型自检](docs/review-model.md)。

[图鉴](play/picker.js)从[目录](play/manifest.js)读取名字和动作。在线点开玩具后，[加载器](play/load.js)只向本站请求已登记的模型，直接打开本地文件则使用内置副本。

修改示例后，运行 `node tools/sync-model.cjs` 更新 [switch.js](switch.js)、[play/models.js](play/models.js) 和 [play/manifest.js](play/manifest.js)。这样双击打开页面也能读到所有数据。在 [tray.js](play/tray.js) 里登记新玩具的 ID、简称、提示和底色。保留原有顺序，前十二项对应固定快捷键。图鉴、试玩底栏和结构页的显示顺序在 [picker.js](play/picker.js) 的 `order` 中设置。把英文介绍和按零件 ID 对应的译文写在 [english.js](play/english.js)。编辑图注时要核对 [print-notes.js](print-notes.js) 和小刊生成效果。

[色卡扇](examples/fan.inside.json)、[指尖陀螺](examples/spinner.inside.json)和[长尾夹](examples/binder.inside.json)均使用 v1 格式。铆杆、轴承、折角的采样检查分别见 [fan.cjs](tests/fan.cjs)、[spinner.cjs](tests/spinner.cjs) 和 [binder.cjs](tests/binder.cjs)。这些示例在播放器里按模型 ID 和动作类型匹配手感。新 ID 仍用标准的滑动、旋转或按压。

给每件内置玩具写一段原理说明，再按装回顺序列出零件组。每个零件 ID 恰好出现一次。中英文提示都要写清这一步把什么装到哪里。拖动和按钮各试一遍，最后点「试一试」检查动作。

For each built-in toy, explain the mechanism and group the parts in assembly order. Include each part ID exactly once. Describe where each group fits in both languages. Try dragging the parts into place, repeat with the button, then select **Try it** to check the motion.

新增玩具后，请在 [README.md](README.md) 和 [README.en.md](README.en.md) 各加一条试玩链接。中文用 `/#play-camera`，英文用 `/?lang=en#play-camera`，把 `camera` 换成你的模型 ID。分享结构页用 `#inspect-camera`。旧链接 `#pen`、`#gears`、`#iris`、`#switch` 和 `#rocker` 会直接打开试玩。运行 `node --test tests/desk.cjs` 检查链接、图片和双语词条。[相机、摇杆、剪刀和挂锁的测试](tests/arcade.cjs)分别演示了镜头遮挡、两处联动、共轴和动作时序的检查方法。

Add a direct play link to both READMEs. Use `/#play-camera` for Chinese and `/?lang=en#play-camera` for English, replacing `camera` with your ID. Link to the inspection view with `#inspect-camera`. Older links such as `#gears` open in Play. Run `node --test tests/desk.cjs` to check links, artwork and translations. See [the camera and joystick tests](tests/arcade.cjs) for examples of optical and mechanical checks.

Add the model to `examples/`, register it in [tray.js](play/tray.js) and supply the translation in [english.js](play/english.js). The first twelve entries in `tray.js` keep their original shortcuts. Use `order` in [picker.js](play/picker.js) for the shelf, play tray and inspection view. Run `node tools/sync-model.cjs` and [review your model](docs/review-model.md). Regenerate the gallery with `node tools/gallery.cjs --play`.

修改技能播放器或样式后，用 `node tools/player.cjs` 更新 [play/player.js](play/player.js)，再试一次「配色 → 另存为 → 单件网页」。生成器把播放器压缩后内嵌，模型到导出时才填入。Chrome 需要支持 DecompressionStream 才能直接生成网页。若浏览器不支持，仍可保存 JSON 后用技能脚本打包。

Regenerate embedded model data with `node tools/sync-model.cjs` and rebuild the shareable player with `node tools/player.cjs`. Both commands accept `--check` to detect stale files.

Three.js 在 `vendor` 和技能中各有一份，测试会检查是否一致。

## 验证 · Verification

Node.js 18+ 的基础测试不需要 npm 包。运行 `node tools/check.cjs` 检查语法、内嵌副本和基础测试。装好 Playwright 后可用 `node tools/check.cjs --browser` 加测浏览器。

Run `node tools/check.cjs` with Node.js 18+ for syntax, generated copies and unit tests. After installing Playwright and Chromium, add `--browser` for offline browser coverage.

如需单独排查，可分步运行

```sh
node tools/sync-model.cjs --check
node tools/player.cjs --check
node --test tests/inspect.cjs tests/review-model.cjs tests/arcade.cjs tests/toys.cjs tests/desk.cjs tests/fan.cjs tests/spinner.cjs tests/binder.cjs tests/pen.cjs tests/rocker.cjs tests/gears.cjs tests/iris.cjs tests/spec.cjs tests/motion.cjs tests/builder.cjs
```

可选浏览器测试使用 Playwright。以下命令在空的开发副本中安装测试依赖，运行时断网。

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node --test tests/browser.cjs
```

设置 `CHROME_CHANNEL=chrome` 可以改用本机 Chrome。测试会在隔离的用户目录里打开本地文件。手动检查触控设备时，分别测试双指缩放、长按松手、拖动零件后切换视图、导入错误数据和键盘焦点。

## 重建图片与视频 · Media

- `node tools/standalone.cjs Inside.html` 把 40 件玩具、组装说明、字体和纸样放入一个离线页面，只需 Node.js。
- `node tools/gallery.cjs` 更新说明页截图以及 40 件玩具的静态图和图鉴缩略图。需要 Playwright。
- `node tools/film.cjs frames --proof` 预览关键帧。把 `frames` 换成空文件夹路径。
- `node tools/film.cjs preview.mp4` 渲染 36 秒、1920 × 1080、每秒 30 帧的无声短片。需要 Playwright 和能编码 H.264 的 FFmpeg。请指定新文件。
- 字体变动请查看[子集构建说明](fonts/README.md)。

Use a new output path for generated media. The film is rendered frame by frame from the project meshes. No network, music or external recordings are involved.

提交时只包含相关源码、测试、必要的本地资源和引用说明，避免把个人草稿或系统文件放入仓库。
