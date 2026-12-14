# DeepSeek Harness 画布插件

[![License: Apache-2.0](https://img.shields.io/badge/license-Apache--2.0-blue.svg)](LICENSE)
[![Version](https://img.shields.io/badge/version-1.1.0-green.svg)](package.json)
[![DSH Bundle](https://img.shields.io/badge/DeepSeek%20Harness-Bundle-4d6bfe.svg)](package.json)
[![dsh-plugin topic](https://img.shields.io/badge/dsh--plugin-topic-181717?logo=github)](https://github.com/topics/dsh-plugin)

DeepSeek Harness Canvas 是一个将普通对话变成无限卡片树的 DeepSeek Harness 插件。

它不提供第二个输入框：底部原有的 Harness 输入框是唯一入口，每一轮对话都会生成一张卡片。选中一张卡片后继续提问，新回答会成为该卡片的子卡片，从而形成可继续生长的问答树。

> **English** — DeepSeek Harness Canvas is an open-source plugin for DeepSeek Harness that turns every conversation turn into a card on an infinite canvas. Select a card, ask again, and the answer becomes its child card, so a session grows into a browsable question-answer tree. It ships as a self-contained DSH bundle written in plain ES modules: no build step, no runtime npm dependencies, and no CDN. Licensed under the [Apache License 2.0](LICENSE). Chinese documentation follows; see [安装](#安装) and [开发](#开发) for setup and development.

> 当前版本：`1.1.0`。这一版精简了控制栏、加入卡片搜索，并适配 DeepSeek Harness 0.3.0-rc.2（2026-12-14 构建）的视图标签栏与输入框层叠。

![画布模式：选中父卡片继续提问，回答成为它的子卡片](docs/images/canvas-branch.png)

## 功能

- **对话即画布**：`画布` 是当前会话的另一种视图，不是独立会话。
- **每轮生成卡片**：发送消息后先创建等待卡片，智能体回答写入该卡片。
- **父子卡片**：选中父卡片再提问，回答自动成为子卡片，并绘制连接线。
- **选中文字引用**：先选中卡片，再在卡片或阅读面板中选中文字，会自动把引用插入底部输入框；卡片右上角的 `引用卡片` 按钮可一键引用整张卡片。输入框里悬浮引用内容会显示完整引用，并置顶在卡片和阅读面板之上。
- **全屏阅读**：双击卡片打开居中阅读面板，以对话形式展示问题和回答；右上角有关闭按钮，也可以点击面板外或按 `Esc` 关闭。
- **排队提问**：在智能体忙时继续对卡片提问会进入队列；排队消息在提交时就创建卡片（父卡片是当时选中的卡片），轮到它执行时直接填入答案，不再丢失卡片。
- **记住阅读位置**：每张卡片的卡片内滚动位置和全屏阅读位置会分别记住，折叠卡片、切换视图或刷新页面后从上次停下的地方继续阅读；首次全屏阅读会从卡片当前的相对位置接着读。
- **全部折叠**：一键折叠或展开所有卡片，默认折叠；折叠卡片显示标题和内容预览，不渲染流式回答，长对话时画面更流畅。
- **统一 4:3 卡片**：所有卡片（折叠和展开）都是 `472 × 354` 的 4:3 瓦片；折叠只切换内容为预览，展开只是让正文在卡片内滚动，卡片尺寸和槽位始终不变。
- **干净的卡片标题**：标题只取用户自己输入的问题，自动去掉引用块和 `【...】` 引用标题；标题在卡片顶部独立成行展示，标签和操作单独占最上面一行。
- **网格磁吸**：画布预先铺好均匀的卡片槽位（间隙 64px）；新卡片自动填入最近空位。拖动卡片时会显示槽位轮廓并高亮最近的磁吸目标，松手后吸附过去。可以随时关闭磁吸恢复自由摆放；打开开关时会把现有卡片重新整理到槽位中。
- **先选中再操作**：未选中卡片时，滚轮和左键拖拽在画布任意位置（包括卡片上）都只平移画布；选中卡片后，才会滚动该卡片内容或拖动它。
- **笔记卡片**：可以创建根笔记或子笔记，笔记也可以作为问答的父卡片。
- **导入对话**：点击 `导入对话` 会打开一个带复选框的选择面板，列出当前会话的所有轮次并显示问题与回答摘要；可以全选/逐条勾选，已导入的轮次会标记并锁定，确认后只把选中的轮次按顺序导入为线性卡片链。
- **搜索卡片**：右侧的搜索按钮打开搜索条，按标题、提问、回答和笔记内容筛选；匹配卡片高亮、其余淡出，`Enter` / `Shift+Enter`（或 `↑` / `↓`）在匹配间跳转并自动居中，`Esc` 关闭。
- **简洁控制栏**：右侧控制栏收成一列图标按钮（悬停显示说明，激活状态用强调色标出）：导入、笔记、搜索、全部折叠、网格磁吸、适应视图、帮助和缩放；可一键收起。
- **无限画布**：拖拽平移、`Ctrl/⌘ + 滚轮` 缩放、适应视图。
- **卡片操作聚合**：`引用卡片` 快捷按钮在卡片顶部；阅读、新建子笔记、复制、折叠、删除集中在卡片菜单；阅读面板右上角可直接关闭。
- **本地持久化**：画布布局、卡片内容、阅读位置和折叠/磁吸设置保存在浏览器 `localStorage`。

## 界面预览

以下截图来自插件在 DeepSeek Harness `画布` 视图中的实际运行界面（由插件自身代码渲染）。

| 全部折叠：4:3 瓦片与连线 | 选中卡片，回答成为子卡片 |
| --- | --- |
| ![画布上的折叠卡片瓦片，卡片之间以曲线相连](docs/images/canvas-tiles.png) | ![选中的父卡片与它的子卡片，之间有一条连线](docs/images/canvas-branch.png) |

| 展开卡片：正文在 4:3 卡片内滚动 | 拖动时显示槽位并磁吸 |
| --- | --- |
| ![卡片展开后正文在卡片内滚动](docs/images/canvas-expanded.png) | ![拖动卡片时画布显示预设槽位，并高亮最近的落点](docs/images/canvas-snap.png) |

| 搜索卡片：匹配高亮、其余淡出 | 导入对话：勾选要导入的轮次 |
| --- | --- |
| ![搜索条位于画布顶部，匹配的卡片高亮显示，其余卡片淡出](docs/images/canvas-search.png) | ![带复选框的导入对话面板，已导入的轮次被标记并锁定](docs/images/canvas-import.png) |

双击卡片会打开全屏阅读面板，问题与回答按对话形式展开；右上角有关闭按钮：

![全屏阅读面板，左侧为问题，右侧为回答正文](docs/images/canvas-reader.png)

选中一张卡片后再提问，回答会成为它的子卡片——这就是顶部主图展示的效果。

## 安装

本仓库本身就是一个 DeepSeek Harness Bundle，不需要构建，也没有运行时 npm 依赖。

```bash
git clone https://github.com/HiZhaoQun/deepseek-harness-canvas.git
```

1. 克隆或下载本仓库（命令见上）。
2. 在 DeepSeek Harness 的插件管理中，选择“安装本地 Bundle”，指向本目录。
3. 启用插件并刷新 Harness 页面。
4. 在会话顶部打开 `画布` 标签。

安装后，Host 端会提供只读静态资源路由：

```text
/deepseek-canvas/assets/
```

Client 端注册会话视图：

```text
conversation.view → deepseek-canvas
```

## 使用

1. 打开 `画布`。
2. 不选中任何卡片，直接在底部输入框提问 → 创建根卡片。
3. 选中一张卡片，再提问 → 新卡片成为它的子卡片。智能体忙时继续提问会排队，排队卡片会在提交时立即出现。
4. 先单击选中卡片，再在卡片中选中文字 → 引用自动进入输入框；也可以直接点卡片右上角的 `引用卡片` 引用整张卡片。
5. 双击卡片 → 打开阅读面板；点右上角关闭按钮、面板外空白处或按 `Esc` 关闭。
6. 右侧控制栏的折叠图标（全部折叠）默认开启：所有卡片显示标题和内容预览，新回答也不渲染流式过程；展开卡片只是让正文在同一个 4:3 卡片内滚动，不会再放大成 2×2。
7. 网格图标（网格磁吸）默认开启：新卡片自动填入最近槽位；选中卡片拖动时会显示预设槽位并高亮磁吸目标，松手吸附；关闭后自由摆放，再次打开会把现有卡片整理到槽位。
8. 未选中卡片时，滚轮和左键拖拽在任何位置都平移画布；先单击选中卡片，才能拖动卡片或滚动它的内容。
9. 需要导入历史时，点右侧控制栏的导入图标（导入对话）：在复选框列表中选择要导入的轮次（可全选），已导入的轮次会标记并锁定，确认后导入。
10. 点右侧控制栏的搜索图标：输入关键词筛选卡片，`Enter` / `Shift+Enter` 在匹配间跳转并居中，`Esc` 关闭搜索。

## 目录结构

```text
deepseek-harness-canvas/
├── index.js              Host 端：静态资源路由
├── client.js             Client 端：注册 conversation.view
├── cordis.patch.yml      Bundle 安装声明
├── package.json
├── icon.svg
├── LICENSE               Apache-2.0 许可证全文
├── NOTICE                版权与归属声明
├── docs/
│   └── images/           README 截图
├── locale/
│   ├── en.json
│   └── zh.json
└── assets/
    ├── app.js            画布根视图
    ├── sessions.js       会话事件观察器
    ├── store.js          卡片树状态与持久化
    ├── cards.js          卡片与阅读面板
    ├── ask.js            控制栏、搜索、导入、对话框
    ├── model.js          卡片模型与事件分组
    ├── markdown.js       Markdown 渲染
    ├── styles.js         作用域样式
    ├── icons.js          内联图标
    ├── locale.js         界面文案
    └── runtime.js        React 运行时桥接
```

## 开发

项目是原生 ES Module，没有编译步骤。修改 `assets/` 后刷新页面即可，但浏览器会缓存模块。

如果修改了模块内容，需要同时更新两处版本号：

- `client.js` 中的 `APP_VERSION`
- `assets/` 内所有相对导入的 `?v=`

两者保持一致后重新安装/同步 Bundle，再刷新页面。

如果新增界面文案，还需要同步更新 `assets/locale.js` 中的 `UI_NS` 版本，避免浏览器复用一个已经注册过的旧字典。

### 事件映射

- `turn/start` 标记当前 Turn。
- `user/message` 创建等待卡片，`parentId` 取当前选中卡片。
- `assistant/message` 把最终回答写入卡片。
- `assistant-stream` 更新流式预览。
- `turn/end` 结束卡片状态。

### 数据存储

每个 Session 独立存储：

```text
localStorage["deepseek-canvas:v1:<sessionId>"]
```

记录中包含画布视口、卡片、每张卡片的阅读位置（`scrolls`）以及两个界面开关（`collapseAll` 全部折叠、`snapToGrid` 网格磁吸）。升级到本版本后，旧画布首次加载会默认进入折叠状态，并按统一的 4:3 槽位重新对齐。

本版本使用新的插件 ID 和存储键，旧版测试画布数据不会自动迁移。

## 边界与限制

- 不同卡片共享当前 Session 历史；分支是视觉和结构上的分支，不是隔离的模型上下文。
- 只有 `画布` 视图挂载时才会观察会话事件；在 Chat 中发送的消息不会生成卡片。
- 切换回 Chat 后，已经发出的回答仍会完成对应卡片，但新 Chat 消息不会进入画布。
- 画布数据保存在当前浏览器；清除站点数据会丢失画布。
- 当前没有云同步、协作、导出或分支上下文隔离。

## 宣传片

90 秒演示视频（浅色可爱风，大肥鱼配音）：[harness-canvas-promo.mp4](https://github.com/HiZhaoQun/deepseek-harness-canvas/releases/download/v1.1.0/harness-canvas-promo.mp4)（1920×1080，含配音与轻背景音乐）。分镜、字幕与可复现的渲染管线见 [promo/README.md](promo/README.md)。

各平台的发布文案见 [promo/announcement.md](promo/announcement.md)。

![宣传片封面：把对话，变成一张会生长的卡片树](promo/poster.jpg)

## 参与贡献

- 发现 Bug 或有功能建议：提交 [Issue](https://github.com/HiZhaoQun/deepseek-harness-canvas/issues)。
- 提交代码：Fork 后新建分支，保持现有风格（原生 ES Module、无构建步骤、无运行时依赖），并在 PR 中说明改动的行为和验证方式。
- 修改 `assets/` 时请同步更新 `client.js` 中的 `APP_VERSION` 与各模块相对导入的 `?v=` 版本号（见上文“开发”）。

## 许可证

本项目以 [Apache License 2.0](LICENSE) 开源发布，版权归 HiZhaoQun 所有，归属声明见 [NOTICE](NOTICE)。

你可以在遵守许可证的前提下自由使用、修改和再分发本项目，包括商业用途。再分发时需随附 `LICENSE` 与 `NOTICE`，保留原有的版权与归属声明，并在修改过的文件中注明改动。

本项目按“现状”提供，不附带任何明示或默示的担保；具体条款以 `LICENSE` 全文为准。
