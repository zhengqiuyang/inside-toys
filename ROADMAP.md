# 拆开看 · 开发计划

[English](#english) · [怎么贡献](CONTRIBUTING.md) · [模型格式](skills/inside-explainer/references/format.md)

## v0.4 玩具盒

九件玩具沿用原来的数字键顺序。按 8 打开[按泡板](examples/pop.inside.json)，按 9 打开[计数器](examples/counter.inside.json)。按 F 可以收起四周的按钮。

- [玩具盒](play/collection.js)可另存模型、改名、移除、撤销和备份。恢复时先逐件检查，已有的作品保留。可用[收藏测试](tests/collection.cjs)验证。
- [按泡板测试](tests/pop.cjs)检查每个孔的正反面，[计数器测试](tests/counter.cjs)逐个检查数字轮进位。[浏览器测试](tests/browser.cjs)检查手势、保存和离线重开。

## 接下来做什么

1. 给投稿人一个最小示例和本地检查命令。漏写来源、零件超限、镜头裁掉边缘时，指出出错的位置。
2. 选一件新玩具走通投稿流程。页面显示作者、许可、原理和省略的结构，并保留旧模型的读取方式。
3. 用一份匿名的示例投稿验证说明。只按文档操作，能在干净目录完成预览、检查和打包。

## 后面的版本

| 阶段 | 范围 | 完成条件 |
| --- | --- | --- |
| v0.5 | 社区模型 | 提交一个新模型时，能独立检查格式、取景、简化说明和来源。列出每件玩具的作者和许可 |
| 更远一些 | 从玩具扩展到小场景 | 先试一件带连续动作的物品，例如沙漏。确认后台标签停止计算、低性能设备可用，再考虑多件组合 |

## 每次发布都要过的几关

- 能从本地文件打开。启动时安静，循环由人开启，随时可以停。减少动态效果时，按一下也能看出位置变了。
- 用鼠标、触摸和键盘操作。拖到一半松手，切换物件再回来，检查有没有卡住或跳动。小屏检查按钮能否真正按到。
- 新模型附中英文说明。把从实物看到的、按常见结构推测的和为演示简化的地方分开写。给关键接触点加测试。
- 用一份旧模型验证导入、配色、导出和重开。下载的单件网页只能带当前模型和播放器。
- 保留素材授权说明。提交截图前关掉私人窗口、裁掉地址栏，清除照片定位和文件里的个人信息。

## 怎么挑一个小任务

容易入手的工作包括补一个手势测试、改一处晦涩的零件说明、检查横屏按钮或补英语图注。准备改播放器和模型格式时，先在 Issue 里写清旧模型如何继续打开。每个改动都留一条可复现的验收步骤。

<a id="english"></a>
## English

**v0.4** adds a local toy box with portable backups. Try the bubble board with 8 or the tally counter with 9. F hides the controls.

- **v0.5** Provide a contribution path for community models with framing checks, credit and licence notes.

These are proposals. Pick one action and describe how to check it. Keep the viewer offline, quiet on launch and usable without a mouse. Share only material you can publish. See [Contributing](CONTRIBUTING.md) for the checks.
