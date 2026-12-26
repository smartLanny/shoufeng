# 第三方内容

许可全文都在 [docs/LICENSES.txt](docs/LICENSES.txt)，它随游戏一起发布。

| 内容 | 在哪里 | 许可 | 说明 |
|---|---|---|---|
| [three.js](https://github.com/mrdoob/three.js) r170 | `docs/three.js` | MIT，Copyright © 2010-2024 three.js authors | 没有改动，只是打包成一个普通脚本。重做的办法见下 |
| 马善政楷书 Ma Shan Zheng | `docs/fonts.css` 里的 `SFT`（题字） | SIL OFL 1.1，Copyright 2018 The Ma Shan Zheng Project Authors | 只取了用到的字，字形没改 |
| 思源宋体 Noto Serif SC | `docs/fonts.css` 里的 `SFB`（正文） | SIL OFL 1.1，© 2017-2024 Adobe（许可证文件里另有 © 2012 Google） | 固定在 600 字重，只取了用到的字，字形没改 |

两种字体都来自 [google/fonts](https://github.com/google/fonts)。OFL 允许修改、取子集和随软件一起分发，要求带上许可全文，并且不能单独拿字体去卖。这两种字体的许可文件都没有声明保留名称。

音效不是第三方素材，来源见 [RIGHTS.md](RIGHTS.md)。没有用到别人的采样、模型或音乐。

## 重做 three.js

```
npm i three@0.170.0 esbuild
npx esbuild node_modules/three/build/three.module.js --bundle --minify --global-name=THREE --outfile=docs/three.js
```

结果和仓库里的逐字节相同（2026 年 12 月用当时最新的 esbuild 核对过）。
