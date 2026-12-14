# 宣传片

90 秒、1920×1080、30fps 的宣传片（v1.1.0）：**浅色简洁可爱风**，全程由「大肥鱼」的声音讲解。画面不是录屏，也不是重画的界面：`promo/capture/` 把**插件真实的客户端代码**跑在一个最小宿主里，逐状态截图，再交给 `index.html` 做 CSS 动效和字幕。

产物：

- `harness-canvas-promo.mp4` — 成片（H.264 / BT.709 / 30fps / 约 20 MB，AAC 配音 + 轻背景音乐）
- `poster.jpg` — 标题帧，可直接当封面
- `captions.srt` — 由时间轴自动生成的字幕稿
- `script.json` — 旁白文案（唯一文案源）
- `timeline.js` — 由配音时长自动算出的分镜时间轴
- `audio/seg-*.mp3` — 每段大肥鱼配音；`audio/mix.wav` 为合成后的音轨（不进 Git）
- `index.html` — 分镜与动效源码
- `capture/` — 真实界面截图管线
- `make_audio.py`、`render.mjs`、`build.ps1` — 配音合成、逐帧渲染与编码

成片、中间帧、合成的 wav 和第三方 React 都不进 Git，`.gitignore` 已忽略；源码、文案和配音片段照常提交，随时能重渲染。

## 配音

使用的是大肥鱼（Coopanion 桌宠）语音包里的 **「活泼少女 · 晓伊」** 预设：

- Edge TTS 音色：`zh-CN-XiaoyiNeural`
- 语速 `+8%`、音高 `+2Hz`
- 来源：`cortico-world-fatfish` 的 `src/voices.ts`（`VOICE_PRESETS` 里 `lively` 这一档）

每段配音按句子单独合成，去首尾静音后用真实时长排时间轴；场景时长 = 配音 + 0.95s 留白，所以字幕和画面自动对齐。背景音乐是一段用 `numpy` 合成的轻音乐盒琶音，音量压得很低。

## 分镜（12 段，约 90 秒）

| 时间 | 段落 | 画面 |
| --- | --- | --- |
| 0–7s | 开场 | 「把对话，变成一棵会生长的卡片树」+ 大肥鱼打招呼 |
| 7–12.5s | 痛点 | 浅色聊天流滚动，第 3 个话题淡出 |
| 12.5–20.5s | 每轮一张卡片 | 真实画布：4:3 折叠瓦片 |
| 20.5–27s | 展开读正文 | 正文在卡片内滚动，尺寸位置不变 |
| 27–35.5s | 父子分支 | 选中父卡片，回答成为子卡片 |
| 35.5–41.5s | 网格磁吸 | 拖动时显示槽位并高亮落点 |
| 41.5–50s | 搜索卡片 | 搜索条、匹配高亮、其余淡出 |
| 50–58s | 导入对话 | 勾选轮次导入，已导入锁定 |
| 58–67s | 引用与排队 | 引用卡片、悬浮引用、排队提问 |
| 67–72s | 全屏阅读 | 双击打开阅读面板 |
| 72–78.5s | 笔记与本地存储 | 笔记卡片 + localStorage |
| 78.5–90s | 行动 | Apache-2.0 · v1.1.0 + `git clone` + 大肥鱼求 Star |

## 截图怎么来的

`capture/index.html` 是一个最小宿主：它注入 React、注册一份 locale 字典、给 `remote.session` 一个永不产出的桩，然后把 `assets/app.js` 挂起来。画布、卡片、Markdown、样式全部是插件自己的代码，数据来自页面里预置的 `localStorage` 板子。

```powershell
# 1. 起一个静态服务器（模块导入不能走 file://）
python -m http.server 8765 --bind 127.0.0.1

# 2. 下载 React UMD（只需一次）
powershell -ExecutionPolicy Bypass -File promo\capture\fetch-deps.ps1

# 3. 起无头 Edge 并截图
& 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe' --headless=new --no-sandbox `
  --remote-debugging-port=9340 about:blank
node promo\capture\capture.mjs 9340
```

脚本会把 `tiles / branch / expanded / drag / reader / search / import / note` 八个状态写成 `capture/out/*.png`，需要更新宣传片素材时把它们复制成 `media/0*.png` 即可。

## 重新配音 / 重新渲染成片

配音（需要 Edge TTS + numpy，以及网络；可以把 `edge-tts` 装到临时目录并用 `PYTHONPATH` 引入）：

```powershell
python promo\make_audio.py            # 缺的片段自动合成，重建 mix.wav、timeline.js、captions.srt
python promo\make_audio.py --force    # 全部重新合成
```

渲染成片（自动读取 `timeline.js` 的总时长，并混合 `audio/mix.wav`）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File promo\build.ps1
```

依赖：Edge（无头）、Node 18+（用到全局 `WebSocket`）、ffmpeg、Python（numpy，配音时另需 edge-tts）。

只出几张定帧看排期：

```powershell
node promo\render.mjs --stills 3,10,16,24,32,39,46,54,62,70,76,85 --out tmp/stills
```

## 改文案 / 改时长

- 旁白在 `script.json`，改完跑 `make_audio.py` 会自动重排时间轴与字幕。
- 画面文案 `index.html` 里的固定标题也要同步改（口播与标题对应）。
- 卡片内容在 `capture/index.html` 的 `cards` 数组，改完重跑截图。

## 上传建议

- B 站 / YouTube：直接传 `harness-canvas-promo.mp4`，封面用 `poster.jpg`。
- 抖音 / 视频号：需要 9:16 时再出一版竖屏，横屏截图在竖屏里会显得小。
