# 拆开看 · 开发计划

[English](#english) · [怎么贡献](CONTRIBUTING.md) · [模型格式](skills/inside-explainer/references/format.md)

## v0.3 已上线

七件桌上玩具和五件常用物品都能在线玩，也能离线打开。数字键 1 到 4 保留原来的顺序，5 到 7 对应这三件。

| 物件 | 动手试试 | 如何检查 |
| --- | --- | --- |
| [色卡扇](https://zhengqiuyang.github.io/inside-toys/#play-fan) | 往右拨开，往左收拢 | [逐帧检查纸孔、铆杆和编号](tests/fan.cjs) |
| [指尖陀螺](https://zhengqiuyang.github.io/inside-toys/#play-spinner) | 沿外圈拨动，按一下停住 | [检查轴心和配重](tests/spinner.cjs)，[比较不同帧率下的滑行距离](tests/motion.cjs) |
| [长尾夹](https://zhengqiuyang.github.io/inside-toys/#play-binder) | 捏住钢丝，松手看夹口合上 | [检查两处支点和手柄](tests/binder.cjs)，[模拟触摸取消和切换视图](tests/browser.cjs) |

## 接下来做什么

下一轮先做个人收藏。现在修改的配色只保留在当前页面，想带走可以用「配色 → 另存为」。下个版本先解决这三件事。

1. **存一件**　从自带玩具或导入的 v1 文件另存一份，保留名字和配色。重开页面能找到它，原件仍保留默认颜色。
2. **带走整盒**　导出到本地，换个浏览器再导入。遇到重名、损坏或过大的文件，先显示检查结果，已有作品保持原样。
3. **整理**　能改名、删除和撤销。浏览器不提供本地存储时，仍能用文件保存和恢复。

## 后面的版本

| 阶段 | 范围 | 完成条件 |
| --- | --- | --- |
| v0.4 | 整理自己的玩具 | 能把模型和配色一起备份、恢复、删除。导入旧版 v1 文件仍可玩，坏文件不会覆盖手里的东西 |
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

**v0.3 is live.** Seven desk toys share one tray. The [swatch fan](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-fan), [spinner](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-spinner) and [binder clip](https://zhengqiuyang.github.io/inside-toys/?lang=en#play-binder) use keys 5–7. The original shortcuts still work.

- **v0.4** Back up, restore and remove a personal collection with its colours. Keep v1 imports working and reject broken files without replacing the current toy.
- **v0.5** Provide a contribution path for community models with framing checks, credit and licence notes.

These are proposals. Pick one action and describe how to check it. Keep the viewer offline, quiet on launch and usable without a mouse. Share only material you can publish. See [Contributing](CONTRIBUTING.md) for the checks.
