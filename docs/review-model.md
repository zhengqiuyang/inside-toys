# 投稿前检查 · Model review

在仓库根目录运行。使用 Node.js 18 或更高版本，无需安装依赖。每次检查一份 [v1 模型](../skills/inside-explainer/references/format.md)，文件留在本机。

Run from the repository root with Node.js 18 or later. Each command checks one v1 model locally using the bundled Three.js library.

```sh
node tools/review-model.cjs examples/bird.inside.json
node tools/review-model.cjs --json examples/bird.inside.json
node --test tests/review-model.cjs
```

## 怎么读结果

- **退出码 1** 表示文件读取、格式、关键帧或几何检查出错。按错误里的字段位置修改。文件上限 512 KiB，最多 32 个零件和 180 个图元。报告里的三角形数来自实际网格，格式校验另按保守上界限制在 180,000 以内。
- **退出码 0** 仍可能有 `WARN`。例如 `NO_SOURCES` 表示没填内嵌来源。原创示意可在投稿说明中注明原创，已有示例的参考资料也可见 [SOURCES.md](../SOURCES.md)。工具仅校验网址格式并列出主机名，不会访问链接或判断授权。
- **取景**按默认视角、方形画面、初始缩放，检查装配和完全展开两种状态。[检查器](../skills/inside-explainer/scripts/inspect.cjs)对运动件按 64 等分、关键帧和帧间中点采样，投影实际网格顶点。`CLIPPED` 指出零件和进度。先检查位置，再调整 `span` 或 `expandedSpan`。采样可能漏掉帧间动作，请在浏览器里再试转动、碰撞间隙和触控。

## Reading the report

- **Exit 1** indicates a file, format, keyframe or geometry error. Check the field path. Limits are 512 KiB, 32 parts and 180 shapes. The measured mesh triangle count may be lower than the conservative 180,000-triangle budget used for validation.
- **Exit 0** can include warnings. For `NO_SOURCES`, declare an original illustration or add references. The checker validates URL syntax and reports host names. It never fetches links or verifies licences.
- **Framing** uses the initial square orthographic view at default zoom, assembled and fully exploded. It projects Three.js mesh vertices at 64 intervals for moving parts, plus keyframes and segment midpoints. `CLIPPED` gives a part and phase to inspect. Sampling can miss motion between poses. Check clearances and touch interaction in a browser.

`--json` writes a single report to standard output. Read `ok` and `warnings` separately. Three.js may print a legacy build notice to standard error.
