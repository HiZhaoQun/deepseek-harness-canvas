# 发布文案

用于 B 站 / 抖音 / 小红书 / 知乎 / 微信公众号 / DeepSeek Harness Discord 与 Discussions。按平台挑一段，配 `promo/poster.jpg` 和 90 秒宣传片（大肥鱼配音、浅色可爱风）。

- 仓库：https://github.com/HiZhaoQun/deepseek-harness-canvas
- 宣传片（90s，1080p，大肥鱼配音）：https://github.com/HiZhaoQun/deepseek-harness-canvas/releases/download/v1.1.0/harness-canvas-promo.mp4
- 安装：`git clone https://github.com/HiZhaoQun/deepseek-harness-canvas.git`，Harness 插件管理 → 安装本地 Bundle → 打开「画布」

## 一句话版（B 站简介 / 微博 / 小红书标题）

把长对话变成一棵可生长的卡片树：每轮问答一张卡，选中卡片再问就长出新分支。DeepSeek Harness 画布插件，开源 Apache-2.0，欢迎来试。

## 短文案（小红书 / 抖音 / 视频号）

聊到第 40 轮，想回到第 3 个话题，只能一路往上翻？
我给 DeepSeek Harness 写了「画布」插件：

- 每轮问答 = 一张 4:3 卡片
- 选中卡片再问，回答自动变成子卡片并连线
- 折叠只看预览，展开在卡片里读
- 搜索、导入对话、网格磁吸、全屏阅读
- 数据存在本地 localStorage

开源 Apache-2.0：github.com/HiZhaoQun/deepseek-harness-canvas
63 秒演示片见评论区。

## 中版（知乎 / 公众号 / GitHub Discussions）

**把对话变成卡片树：一个开源的 DeepSeek Harness 画布插件**

长对话是一份流水账：聊到第 40 轮，想回到第 3 个话题继续追问，只能往上翻，或者重开会话把背景再讲一遍。

DeepSeek Harness Canvas 把每个会话变成一张无限画布：

- **每轮一张卡片**：发送即建卡，问题、回答、推理与工具调用都在同一张 4:3 瓦片里；折叠只看标题和预览，展开正文在卡片内滚动。
- **父子分支**：选中一张卡片再提问，新的回答成为它的子卡片，自动连线。画布磁吸到 64px 槽位，拖动时显示落点。
- **找得到**：搜索标题、提问、回答与笔记内容，匹配高亮、其余淡出；`Enter` 在结果间跳转并自动居中。
- **不丢历史**：导入对话可逐条勾选要导入的轮次；已导入的自动锁定；智能体忙时提问会排队，卡片提交时就出现。
- **读得下去**：双击卡片全屏阅读，每张卡片的阅读位置会被记住；选中文字自动引用进输入框。

它不需要构建、没有运行时 npm 依赖，就是一个 DeepSeek Harness Bundle。数据按会话存在浏览器 `localStorage`，没有云端。

v1.1.0 已适配 DeepSeek Harness 0.3.0-rc.2，Apache-2.0 开源：
https://github.com/HiZhaoQun/deepseek-harness-canvas

63 秒宣传片：
https://github.com/HiZhaoQun/deepseek-harness-canvas/releases/download/v1.1.0/harness-canvas-promo.mp4

安装：克隆仓库 → Harness「插件管理」→「安装本地 Bundle」→ 指向目录 → 打开会话顶部的「画布」。

欢迎试用、反馈和提 Issue；如果对你有用，点个 Star 让更多人看到。

## English（Discord / GitHub Discussions / Reddit / HN）

**DeepSeek Harness Canvas — turn a conversation into a growing card tree**

Long chats are a scroll. DeepSeek Harness Canvas is an open-source plugin that turns every turn into a card on an infinite canvas: select a card, ask again, and the answer becomes its child card, connected by an edge.

- One 4:3 card per turn; collapsed shows a title and preview, expanded scrolls the body in place
- Parent/child branches with automatic edges and a 64px snap grid
- Search titles, questions, answers and notes — matches highlight, the rest fade
- Import conversation turns with a checkbox picker; queued prompts create their card at submit time
- Reader overlay, remembered reading positions, quote selection, note cards

No build step, no runtime npm dependencies, local-only storage. Apache-2.0. v1.1.0 targets DeepSeek Harness 0.3.0-rc.2.

Repo: https://github.com/HiZhaoQun/deepseek-harness-canvas
63s demo: https://github.com/HiZhaoQun/deepseek-harness-canvas/releases/download/v1.1.0/harness-canvas-promo.mp4

Install: clone → Harness Plugins → Add local bundle → open the Canvas view.

Feedback and issues welcome; a star helps others find it.
