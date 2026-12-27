# 拆开看 · 开发计划

[English](#english) · [怎么贡献](CONTRIBUTING.md) · [模型格式](skills/inside-explainer/references/format.md)

现在有四件桌上玩具和五件常用物品。下一批从能在手里反复拨弄的东西里选。每次先把一个动作做顺，再决定要不要放进玩具盒。下面是候选顺序，欢迎在 Issues 里提出其他物件。

## 先做三件

| 物件 | 第一次上手 | 合入前检查 |
| --- | --- | --- |
| 色卡扇 | 往右拨开纸条，往左收拢 | 每张纸的孔都留在铆杆上。合起时看得见编号，展开时纸片不穿插 |
| 指尖陀螺 | 沿外圈拨一下，手指按住就停 | 中轴固定。正反方向都能拨，松手后转速逐渐降低，切到别的物件就停 |
| 长尾夹 | 捏住两根钢丝，看夹口张开 | 两根手柄在各自的支点转动。松手、取消触摸和中途切换视图都不会卡住 |

**起步任务**　挑一个物件，用一份模型文件和一张自制示意图说明最想看的动作。模型用示意尺寸即可。不要附上别人的产品照、图纸或商标。

## 后面的版本

| 阶段 | 范围 | 完成条件 |
| --- | --- | --- |
| v0.3 | 玩具选择和手感 | 增加玩具时无需逐个修改四个固定的按钮。保留旧链接和数字键。用窄屏、触摸、键盘和减少动态效果逐个试玩 |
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

Inside currently has four desk toys and five everyday mechanisms. The next candidates are a paper swatch fan, a fidget spinner and a binder clip. For the fan, the holes must stay on the pin. For the spinner, test both directions, spin-down and stopping by touch. For the clip, cancel a squeeze halfway through and check that the handles return.

- **v0.3** Make the toy tray extensible. Preserve existing links and keyboard shortcuts. Test narrow screens, touch and reduced motion.
- **v0.4** Back up, restore and remove a personal collection with its colours. Keep v1 imports working and reject broken files without replacing the current toy.
- **v0.5** Provide a contribution path for community models with framing checks, credit and licence notes.

These are proposals. Pick one action and describe how to check it. Keep the viewer offline, quiet on launch and usable without a mouse. Share only material you can publish. See [Contributing](CONTRIBUTING.md) for the checks.
