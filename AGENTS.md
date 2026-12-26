# 给修改这个仓库的人和 AI 助手

《收锋》是手机浏览器里的一对一拼刀游戏。three.js 加普通脚本，**没有编译步骤**，`docs/` 就是线上的样子，GitHub Pages 直接发布它。

| 目录 | 内容 |
|---|---|
| `docs/` | 游戏本身。`index.html` 里 `<script>` 的先后就是加载顺序，不能随便换 |
| `test/` | 用真的 Chrome 跑的测试和出图脚本 |
| `tools/` | 静态检查，打包字体、音效和贴图 |
| `art/` | 脸部贴图和布料花纹的原件。打包进 `docs/art.js` |
| `sfx/` | 单个的音效文件。打包进 `docs/sfx.js` |
| `media/` | README 的截图 |

不要手改打包出来的文件：`docs/three.js`、`docs/fonts.css`、`docs/sfx.js`、`docs/art.js`。换音效后运行 `python3 tools/build_sfx.py`，换贴图后运行 `python3 tools/build_art.py`。

## 不能破坏的几件事

1. **存档。** 键名是 `shoufeng.save.v1`，不要改名，不要清空。新字段在 `main.js` 的 `fresh()` 里给默认值，老存档读进来会自动补上。改了结构，就把一份改之前的存档放进 `test/saves/`，再跑 `node test/saves.js`。
2. **相对路径。** 游戏发布在 `/shoufeng/` 子路径下。不写 `/xxx.js`，不从外站载入任何东西。
3. **字体。** 只收了游戏里用到的字。改了任何文字（注释也算）就重做：`python3 tools/build_fonts.py`。漏了的话，`npm run check` 会列出缺哪些字。第一次先装依赖：
   `python3 -m venv .venv && . .venv/bin/activate && pip install -r tools/requirements.txt`
4. **别人的东西不进仓库。** 不放参考原图，不放来路不明的图、声音、字体，不描摹。不出现真实产品的名字和标志，也不出现别的游戏里的人名、地名、界面。新加的素材要在 `RIGHTS.md` 或 `THIRD_PARTY.md` 写清来源。
5. **不留私人信息。** 本机路径、邮箱、密钥、聊天或会话链接都不要写进文件和提交说明。提交邮箱用 GitHub 的 noreply 地址。

## 怎么跑

需要 Node 20 以上和 Chrome。把几张截图拼成一张的测试还要 `ffmpeg`。

```
npm ci
npm start                 # http://localhost:8124/shoufeng/ ，手机连同一个 Wi-Fi 也能开
npm run check             # 静态检查，几秒
npm run smoke             # 竖屏、横屏各打开一次，点进游戏，截图在 tmp/
```

测试自己会开服务器和 Chrome，用软件渲染，不需要显卡。想用已经开着的服务器，加 `PORT=8124`。找不到 Chrome 时用 `CHROME=/路径`。`DPR=2` 出更清楚的图。

测试会停掉游戏自己的时钟，用 `G.frame(dt)` 一帧一帧往前走，所以结果和机器快慢无关。**画面的改动一定要看截图**，测试通过不代表好看。

## 源码地图

全部挂在一个全局对象 `G` 上。

| 想改什么 | 看哪里 |
|---|---|
| 启动、镜头、流程、存档 | `main.js` |
| 对决的规则：拼、架、磨锋、收锋 | `duel.js` |
| 七个对手的出招、节奏、台词 | `foes.js` |
| 每一路刀的姿势 | `moves.js` |
| 画风：平涂、墨线 | `toon.js`，底层渲染 `gfx.js` |
| 画上去的脸、花纹和招牌 | `paint.js`，贴图 `art.js` |
| 骨架、头发、刀光 | `rig.js`（骨头最多 38 根） |
| 人物模型 | 溟 `ming.js`，陶和哏 `kin.js`，五台机械和兵器 `mech.js`，早期版本和公用零件 `people.js`、`girls.js`、`machines.js` |
| 七个场地、水面 | `arenas.js`、`water.js`，拼几何体的工具 `kit.js` |
| 火花、烟、天气 | `fx.js` |
| 声音 | `audio.js` 合成和配乐，`sfx.js` 录好的音效 |
| 界面、触屏 | `ui.js`、`style.css` |

角色代号：`li` 溟，`tao` 陶，`gen` 哏，`sang` 七号，`yan` 信燕，`pan` 磐，`kong` 界，`shan` 归一。

写模型时常见的坑：`clump`、`bar` 的方向回调收到的是 `(t,p)`，`sheet` 的收到的是 `(p)`，写反了会算出 NaN，人就不见了，用 `node test/nan.js` 能找出来。

main.js 末尾的 `window.claude.hot` 是另一个预览环境用的，在普通网页里不起作用，留着就行。

## 测试

单项测试用 `node test/名字.js` 跑，图在 `tmp/`。

| 改了什么 | 跑什么 |
|---|---|
| 任何东西 | `npm test`、`saves` |
| 触屏、暂停 | `touch`、`pause` |
| 界面 | `pages 390 844 p`、`pages 844 390 q`，教学 `tut` |
| 人物模型 | `nan`、`tri`、`cast`（全员合照）、`look li,tao`（近看） |
| 动作、刀光 | `seq tao`（连续十帧，看有没有闪跳）、`fight gen g 390 844`、`card2 tao`（危险提示） |
| 磨刀和收尾 | `bind sang b`，输掉的画面 `lose` |
| 难度、出招节奏 | `bal sang .8 3`：电脑模拟的玩家，每刀有八成把握，打三场 |
| 连战 | `rush` |

这些测试大多只出图或打印数值，不会自己判断对错，返回成功不等于没问题，要看图、读输出。

## 提 PR

1. 从最新的 `main` 开分支，一个 PR 只做一件事。
2. 源码是压得很紧的长行，两个人改同一行就会冲突。只改需要的几处，不要整文件重新排版。
3. 跑 `npm test`，再跑和改动有关的测试。画面变了就在 PR 里贴改前改后的截图。
4. 按模板写清楚：改了什么，怎么试的，什么没试。没试过的直接说。
5. `docs/fonts.css`、`docs/sfx.js`、`docs/art.js` 冲突了不用手工合，随便取一边，再用对应的脚本重做一次。
6. 检查没过不要合。Pages 直接发布 `main`，合进去的错误马上就会到玩家手里。
7. 合进 `main` 以后，GitHub Pages 会自动更新，一般几分钟。浏览器会缓存十分钟左右，没看到变化就等一下再刷新。

维护者有时会把工作区里的新版本整批合进来，改动会比较多。准备大改之前，先看最近的提交，或者开一个 issue 说一声。
