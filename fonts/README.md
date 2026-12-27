# 本地字体 · Local type

拆开看的正文和按钮使用两个重命名的 WOFF2 子集。原始文件来自 Google Fonts，字体包分别附上游的 SIL Open Font License 1.1。新增字符不在子集中时，浏览器会尝试使用系统字体。单独导出的拆解页默认只用系统字体。

| 上游 | 子集字体名 | 原始文件存放名 | 授权 |
| --- | --- | --- | --- |
| [Noto Sans SC](https://github.com/google/fonts/tree/main/ofl/notosanssc) | Inside Sans | `NotoSansSC.ttf` | [OFL](OFL-sc.txt) |
| [Space Grotesk](https://github.com/google/fonts/tree/main/ofl/spacegrotesk) | Inside Grotesk | `SpaceGrotesk.ttf` | [OFL](OFL-space.txt) |

两个原始可变字体的 SHA-256 分别为

```text
a3041811a78c361b1de50f953c805e0244951c21c5bd412f7232ef0d899af0da  NotoSansSC.ttf
acad6de1fc93436f5c0f1f4137751ef04f1aea3063e7036535970ffcfbd79f72  SpaceGrotesk.ttf
```

如需重建，把原始 TTF 按上表重命名并放在仓库以外。用安装了 fontTools 和 Brotli 的 Python 环境执行

```sh
python tools/subset-fonts.py /path/to/fonts
```

The main page uses renamed subsets of two variable fonts. Their OFL notices are included above. The standalone skill uses system fonts. To regenerate the subsets, download the original variable TTF files, rename them as listed, and run the command from the repository root with fontTools and Brotli installed. The subsetting tool is adapted from LensAtlas. See [the original MIT notice](LensAtlas-LICENSE.txt).
