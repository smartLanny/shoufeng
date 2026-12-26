# 给修改这个仓库的人和 AI 助手

第一次来先读 [HANDOFF.md](HANDOFF.md)：游戏是什么、画风底线、哪些地方一改就坏。要做的事在 [TASKS.md](TASKS.md)。

《收锋》是手机浏览器里的一对一拼刀游戏。three.js 加普通脚本，**没有编译步骤**，`docs/` 就是线上的样子，GitHub Pages 直接发布它。

| 目录 | 内容 |
|---|---|
| `docs/` | 游戏本身。`docs/art/` 是每个人物的贴图，用到时才载入。`index.html` 里 `<script>` 的先后就是加载顺序，不能随便换 |
| `test/` | 用真的 Chrome 跑的测试和出图脚本 |
| `tools/` | 静态检查，打包字体、音效和贴图 |
| `sfx/` | 单个的音效文件。打包进 `docs/sfx.js` |
| `media/` | README 的截图 |

不要手改打包出来的文件：`docs/three.js`、`docs/fonts.css`、`docs/sfx.js`。换音效后运行 `python3 tools/build_sfx.py`。

贴图在 `docs/art/<代号>.js` 和 `docs/art.js` 里，是打包好的 WebP。要改图就先拆出来，改完装回去：`python3 tools/art.py unpack tao`，再 `python3 tools/art.py pack tao`。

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
| 启动、流程、存档 | `main.js` |
| 战斗镜头 | `cam.js` |
| 对决的规则：拼、架、磨锋、收锋 | `duel.js` |
| 头目独有的规则：打断部位、飞行物、二阶段、绝技 | `bosses.js` |
| 对手的出招、节奏、台词、能打断的部位 | `foes.js` |
| 每一路刀的姿势 | `moves.js`，刀光 `trail.js` |
| 碰刀、终结、合体的演出 | `show.js`，残影 `ghosts.js` |
| 机体开裂和掉落的碎片 | `parts.js`，旧机体的部位登记在 `brkfit.js` |
| 画风：平涂、墨线、裂纹 | `toon.js`，底层渲染和抗锯齿 `gfx.js` |
| 贴图的载入和绘制 | `paint.js`，位置表在 `art.js` 的 `G.PACK` |
| 骨架、头发 | `rig.js`（骨头最多 44 根） |
| 每个人的头型、发色、腮红、眼睛、腿和腰 | `heads.js` 里的表 |
| 人物模型 | 溟 `ming.js`，Q 版溟、陶、哏、朔、珑、参商 `cast.js`，糯、幕、绮 `cast-b.js`，白龙 `dragon.js`，作为对手的溟 `cast2.js`（同一代号后载入的会盖掉先载入的，`kin.js` 和 `cast2.js` 里还留着几个旧模型），五台机械和兵器 `mech.js`，壳子下面的骨架 `inner.js`，公用零件 `people.js`、`girls.js`、`chibi.js`、`machines.js` |
| 场地、水面 | `arenas.js`、`water.js`，拼几何体的工具 `kit.js` |
| 火花、烟、天气 | `fx.js` |
| 声音 | `audio.js` 合成和配乐，`sfx.js` 录好的音效 |
| 界面、触屏 | `ui.js`、`style.css` |

角色代号：`liq` Q 版溟，`li` 完整的溟，`lix` 作为对手的溟，`sang` 七号，`nuo` 糯，`mu` 幕，`gen` 哏，`qi` 绮，`shuo` 朔，`shen` 参，`shang` 商，`tao` 陶，`long` 珑，`long2` 白龙，`shan` 归一，`yan` 信燕，`pan` 磐，`kong` 界。

部位在规则里叫 `arm`、`leg`、`back`，模型里的名字写在 `foes.js` 的 `brk`。换模型时，`s.part(名字, …)` 是会掉的壳，`s.core(名字, …)` 是壳下面露出来的东西，名字要和 `brk` 对上。

用贴图之前先 `await G.needArt(代号)`，否则会报错。

写模型时常见的坑：`clump`、`bar` 的方向回调收到的是 `(t,p)`，`sheet` 的收到的是 `(p)`，写反了会算出 NaN，人就不见了，用 `node test/nan.js` 能找出来。

main.js 末尾的 `window.claude.hot` 是另一个预览环境用的，在普通网页里不起作用，留着就行。

## 测试

单项测试用 `node test/名字.js` 跑，图在 `tmp/`。

| 改了什么 | 跑什么 |
|---|---|
| 任何东西 | `npm test`、`saves` |
| 触屏、暂停 | `touch`、`pause`，横屏划动和放不放得下 `land` |
| 载入、开场、结局 | `race`（连点和中途返回）、`endfresh`（直接打归一到结局） |
| 横屏、电脑大屏、键盘 | `wide`（十一个页面，四种窗口），`keys`（只用键盘走一遍） |
| 头发 | `hairfilm gen 图名`（对决里的连续帧，上排对手，下排溟） |
| 界面 | `pages 390 844 p`、`pages 844 390 q`，路线图和设置 `flow menu`，教学 `tut` |
| 人物模型 | `nan`、`tri`、`cast`（全员合照）、`look liq,tao`（近看）、`near nuo`（对决里的脸和头部近照）、`turn 目录 qi,nuo`（头部六个角度） |
| 手、手臂、裙子 | `hand tao`、`armface qi`（手臂挡脸的帧占多少）、`skirt tao`（腿有没有穿出来） |
| 部位和破坏 | `brk tao`（全部打坏的样子）、`brkone 图名 tao`（每处单独打断，看烧黑有没有越界）、`crash dispose tao,gen`（打坏再换场，不能报错） |
| 性能 | `tri qi,tao`（一帧画多少三角形），`lodcmp tao 名字`（改精度前后各拍一张对比） |
| 白龙、绮的手臂 | `dragon`（变身到最后一次收锋），`arm`（背后的手臂劈一刀的连续帧） |
| 刀有没有碰上 | `contact 0 tao qi`：每次碰刀离两把刀各差多少米，打印 MISS 就是差得多 |
| 动作、刀光 | `film tao clash`、`seq tao`（连续帧，看有没有闪跳）、`blades tao`（两把刀离多远）、`card2 tao`（危险提示） |
| 磨刀、收尾、二阶段 | `bind sang b`、`winshot tao`、`evs long 1 turn 8 .4`，醒来那段 `flow wake`，输掉的画面 `lose` |
| 场地 | `place reeds,moon` |
| 难度、出招节奏 | `quick tao,gen .8 0 90`：电脑模拟的玩家，每刀有八成把握，打一场。`bal sang .8 3` 打三场。`sig tao`：每个阶段出了哪几串招。`spam sang`：只会连划、不拼刀的玩家 |
| 连战 | `crash` |

这些测试大多只出图或打印数值，不会自己判断对错，返回成功不等于没问题，要看图、读输出。

## 提 PR

1. 从最新的 `main` 开分支，一个 PR 只做一件事。
2. 源码是压得很紧的长行，两个人改同一行就会冲突。只改需要的几处，不要整文件重新排版。
3. 跑 `npm test`，再跑和改动有关的测试。画面变了就在 PR 里贴改前改后的截图。
4. 按模板写清楚：改了什么，怎么试的，什么没试。没试过的直接说。
5. `docs/fonts.css`、`docs/sfx.js` 冲突了不用手工合，随便取一边，再用对应的脚本重做一次。
6. 检查没过不要合。Pages 直接发布 `main`，合进去的错误马上就会到玩家手里。
7. 合进 `main` 以后，GitHub Pages 会自动更新，一般几分钟。浏览器会缓存十分钟左右，没看到变化就等一下再刷新。

准备大改之前，先看最近的提交和没合的 PR，或者开一个 issue 说一声。
