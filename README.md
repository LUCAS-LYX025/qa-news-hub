# QA News Hub · 测试工程师资讯平台

> 一个面向测试 / QA 工程师的资讯聚合与内容再创作工作台。自动从订阅源抓取优质文章，做质量评分、去重、摘要与分类，并提供一套完整的「二创改写 → 原创度查重 → 署名 → 多平台发布」流水线。

> **文档入口：[界面与功能演示](docs/SCREENSHOTS.md) · [设计决策](DESIGN.md) · [贡献指南](CONTRIBUTING.md) · [行为准则](CODE_OF_CONDUCT.md) · [安全策略](SECURITY.md)**

<p align="center">
  <img src="https://img.shields.io/badge/React-18-blue" alt="React 18">
  <img src="https://img.shields.io/badge/Vite-6-646CFF" alt="Vite 6">
  <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6" alt="TypeScript">
  <img src="https://img.shields.io/badge/Node.js-18%2B-339933" alt="Node.js">
  <img src="https://img.shields.io/badge/license-MIT-green" alt="MIT">
</p>

**[快速开始](#快速开始)** | [功能演示](#功能演示) | [功能](#它能做什么) | [架构](#技术栈) | [API](#api-概览) | [设计决策](DESIGN.md) | [Issues](https://github.com/LUCAS-LYX025/qa-news-hub/issues) | [Releases](https://github.com/LUCAS-LYX025/qa-news-hub/releases)

---

## 界面预览

![资讯流页面](docs/images/01-feed.png)

<details>
<summary>更多页面截图</summary>

| 文章详情 | 二创工作台 | 订阅源 |
| --- | --- | --- |
| ![文章详情](docs/images/03-detail.png) | ![二创工作台](docs/images/04-rewrite.png) | ![订阅源](docs/images/05-subscriptions.png) |

| 添加资讯 | 分类统计 | 版本列表与发布状态 |
| --- | --- | --- |
| ![添加资讯](docs/images/06-submit.png) | ![分类统计](docs/images/07-categories.png) | ![版本列表](docs/images/04b-rewrite-versions.png) |

</details>

---

## 功能演示

下面五个动图演示核心流程，每个功能**做什么、怎么用、看什么**的完整说明见 [界面与功能演示手册](docs/SCREENSHOTS.md)。

| 功能 | 演示 | 说明 |
| --- | --- | --- |
| 资讯流筛选与收藏 | ![资讯流演示](docs/images/demo-1-feed.gif) | 分类 / 搜索 / 排序 / 收藏 / 四视图切换 |
| 单链接抓取入库 | ![抓取演示](docs/images/demo-2-crawl.gif) | 粘贴链接 → 去重评分 → 查看详情 |
| 二创改写与查重 | ![二创演示](docs/images/demo-3-rewrite.gif) | AI 改写 → 相似度 → 重复片段高亮 |
| 发布闭环与校准 | ![发布演示](docs/images/demo-4-publish.gif) | 收藏 / 好文校准 / 标记发布 |
| 质量门槛可调配 | ![门槛演示](docs/images/demo-5-quality-threshold.gif) | 默认 61，可按自己标准调低/调高 |

> 全部素材来自本地实际运行实例，非设计稿。动图为 GIF，浏览器中直接播放。

---

## 它能做什么

**资讯聚合**

- 从订阅源自动采集文章，内置 20 个推荐源（TesterHome、InfoQ、美团技术、Anthropic Engineering、Simon Willison、LangChain、掘金 AI 等）
- 支持单链接抓取、批量抓取、订阅源定时采集三种方式
- URL 归一化去重（剥离 `utm_*` / `spm` 等追踪参数），质量门槛拦截（默认低于 61 分不入库，可自定义），列表页识别，避免把导航页当文章收进来
- 多维度筛选：分类、关键词搜索、质量分过滤、时间排序
- **采集可观测性**：每个订阅源保留最近 20 次采集历史（结果 / 条数 / 失败原因 / 耗时），展示成功率健康度；连续失败 3 次自动暂停，避免失效源空跑
- **强制入库**：抓取被识别为列表页 / 判重 / 质量分不足时，可勾选「强制入库」收录误判内容

**内容理解**

- 自动摘要（抽取式）、关键词提取、质量评分
- **质量可校准**：对文章标记「好文 / 评分误判」，误判可修正分数并留痕；机器评分是初判，人工判断最终生效
- 中文判定 + 免费在线翻译（Google / MyMemory 自动回退，零配置可用；也可选接本地 Ollama 大模型）

**二创工作台**（核心亮点）

- AI 改写：三种强度（轻度 / 中度 / 深度），支持写作风格、模板、保护词（代码 / URL / 版本号自动保留）
- 多版本管理：改写结果可保存为多个版本，随时切换激活
- 原创度查重：字符二元组 Jaccard 相似度，量化改写效果；**重复片段高亮**，直观看到哪些内容与原文重合
- **改写前后对比**：版本列表一键打开并排 diff（原文标红删减 / 版本标绿新增），无需切换激活版本
- 来源署名：一键生成 Markdown 引用块，合规标注原文出处
- 多平台预览：CSDN / 微信公众号预览，支持复制「含来源署名的发布稿」
- **发布状态闭环**：每个版本可标记为草稿 / 已发布 / 已归档，记录发布平台与时间

**我的工作台与数据导出**

- 四个快捷视图：全部资讯 / 稍后读（收藏）/ 我的二创 / 已发布，筛选状态写入 URL 可分享、可前进后退
- 收藏：卡片与详情页一键收藏，作为「稍后读」清单
- 数据备份：一键导出 JSON 全量快照（文章 + 版本 + 署名 + 订阅源）
- 二创成果导出：一键把成稿 + 署名打包为 Markdown，可「仅导出已发布」版本归档

---

## 核心理念

<table>
<tr>
<td width="33%" valign="top">

**🔎 只收好内容**

**采集不是越多越好，门槛挡在入口。**

- URL 归一化去重，追踪参数不产生重复文章
- 默认 61 分质量门槛，可按自己标准调低/调高（0~100）
- 标题相似度二次判重，避免换链接的重复转载

</td>
<td width="33%" valign="top">

**✍️ 改写可追溯**

**二创不是生成完就结束，过程要能验证。**

- 多版本并存，随时切换激活
- 字符二元组 Jaccard 量化改写效果
- 代码 / URL / 版本号打码保护，改错可还原
- 来源署名随成稿走，合规不靠口头

</td>
<td width="33%" valign="top">

**📦 零配置本地用**

**克隆下来一条命令就跑，不绑任何厂商。**

- 内存 + JSON 文件持久化，无需数据库
- 免费翻译逐级回退，可选本地 Ollama
- 开发 / 独立后端两条启动路径共用一套逻辑
- 成果可导出 JSON / Markdown，数据在自己手里

</td>
</tr>
</table>

---

## 技术栈

| 层次 | 技术 |
|------|------|
| 前端 | React 18 · TypeScript · Vite 6 · Ant Design 5 · Tailwind CSS 3 · React Router 7（HashRouter）· zustand |
| 后端 | Node.js 原生 `http` · cheerio（HTML 解析）· 内存存储 + JSON 文件持久化 |
| 采集 | 平台专属解析器 + 通用正文提取 + 链接抽取 + 多策略日期解析 |
| 智能 | 本地启发式改写 / 可选本地大模型（Ollama 兼容 `/v1/chat/completions`）/ 免费在线翻译回退 |

> 设计取舍：项目定位是**本地演示与工作流验证**，所以用内存 + JSON 文件而非数据库，零依赖即可跑起来。大规模部署时可替换为数据库。

---

## 快速开始

### 环境要求

- Node.js 18+（推荐 20 / 22）+ npm　**或**　Docker 20+

### 方式一：Docker 一键启动（推荐）

无需安装 Node，直接运行官方镜像（GHCR）：

```bash
docker run -d --name qa-news-hub \
  -p 8787:8787 \
  -v qa-news-data:/app/server/data \
  ghcr.io/lucas-lyx025/qa-news-hub:latest
```

打开 <http://localhost:8787>，用演示账号 `admin-demo` / `1234567890` 登录。数据通过命名卷 `qa-news-data` 持久化，容器重建不丢数据。

> 镜像由 GitHub Actions 在每次打 `v*` tag 时自动构建发布。查看所有版本：[Packages](https://github.com/LUCAS-LYX025/qa-news-hub/pkgs/container/qa-news-hub)

### 方式二：本地源码启动

```bash
# 1. 克隆
git clone https://github.com/LUCAS-LYX025/qa-news-hub.git
cd qa-news-hub

# 2. 安装依赖
npm install

# 3. 启动（开发模式，Vite 中间件同时提供前端与 API）
npm run dev
```

打开 <http://localhost:5173>，使用演示账号登录：

```
用户名：admin-demo
密码：1234567890
```

其他命令：

```bash
npm run build          # 类型检查 + 生产构建
npm run start          # 生产模式：单端口同时提供前端与 API（http://localhost:8787）
npm run server         # 仅后端 API 服务（http://localhost:8787）
npm run check          # TypeScript 类型检查
node server/smoke-test.mjs   # 冒烟测试（需服务已启动）
```

### macOS 一键启动（可选）

项目根目录提供两个双击脚本：

- `start-qa-hub.command` — 日常启动，终端里选翻译模式（① 免费翻译 ② 本地 Ollama），自动装依赖并拉起服务；已做端口检测，重复双击不会开第二个实例
- `enable-autostart.command` — 只跑一次，注册 `launchd` 开机自启 + 崩溃自动拉起（由系统托管，服务不再「一挂不起」）

底层由 `dev-runner.sh` 做自愈监督：端口空了就拉起 vite，进程退出后 5 秒内自动重启。

---

## 首次使用建议

仓库**不包含采集数据文件**（`server/data.json` 已加入 `.gitignore`）。首次启动时系统会自动加载内置种子文章，你能立刻看到界面效果。想填充真实内容：

1. 进入「订阅源」页面 → 一键添加推荐源（约 20 个）
2. 对每个源点击「立即采集」，或等待后台调度器按间隔自动跑
3. 回到「资讯流」查看采集结果（默认 61 分及以上入库，可在订阅源里按自己标准调整门槛）

---

## 目录结构

```
qa-news-hub/
├── src/                          # 前端
│   ├── pages/                    # 页面：资讯流 / 详情 / 二创工作台 / 订阅源 / 分类 / 投稿
│   ├── api/client.ts             # API 客户端（自动解包 entity）
│   └── auth/store.ts             # 登录态（zustand）
├── server/
│   ├── index.mjs                 # 独立后端入口
│   ├── vite-plugin.mjs           # 开发模式下把 API 挂进 Vite
│   ├── lib/
│   │   ├── api.mjs               # REST 路由、采集调度、抓取入库拦截
│   │   ├── extractors.mjs        # 正文 / 标题 / 日期 / 链接抽取
│   │   ├── analyze.mjs           # 质量评分、摘要、关键词、去重、改写、查重、署名
│   │   └── store.mjs             # 内存状态 + JSON 持久化、版本管理
│   ├── data/recommended-sources.json  # 推荐订阅源
│   └── smoke-test.mjs            # 冒烟测试
├── start-qa-hub.command          # macOS 双击启动器
├── enable-autostart.command      # macOS 开机自启注册器
└── dev-runner.sh                 # 自愈监督器
```

---

## API 概览

所有接口前缀为 `/api/v1/qa-news`，成功响应统一包裹在 `entity` 字段中，失败返回 `{ detail: { message, code } }`。

```
POST   /auth/login                     登录（token 在 entity.access_token）
GET    /categories /features           分类与能力探测
GET    /articles                       资讯流（分类/搜索/排序/质量过滤 + favorite/has_versions/publish_status 工作台筛选）
POST   /articles/crawl                 单链接抓取（可传 min_quality 0~100 自定义门槛，force 全绕过）
POST   /articles/crawl-batch           批量抓取（同上，min_quality / force）
GET    /articles/:id                   文章详情
POST   /articles/:id/favorite          切换收藏（稍后读）
POST   /articles/:id/view              阅读数 +1
POST   /articles/:id/summarize         重新摘要
POST   /articles/:id/rescore           重新评分
POST   /articles/:id/quality-feedback  人工质量校准（good / misjudged / null，可带 score）
POST   /articles/:id/rewrite           AI 改写
POST   /articles/:id/translate         翻译为中文
POST   /articles/:id/originality       原创度 / 查重
GET|POST   /articles/:id/versions      改写版本管理
POST   /articles/:id/versions/:vid/publish   标记版本发布状态
GET|POST   /articles/:id/attribution   来源署名
GET    /subscriptions                  订阅源列表
POST   /subscriptions                  新增订阅（min_quality 0~100，默认 61）
PATCH  /subscriptions/:id              修改订阅（可单独调 min_quality）
POST   /subscriptions/:id/run          立即采集
GET    /export/data                    JSON 全量备份
GET    /export/markdown                二创成果导出（?status=published 仅已发布）
```

完整路由见 `server/lib/api.mjs`。

---

## 配置

复制 `.env.example` 为 `.env` 后按需修改：

| 变量 | 说明 |
|------|------|
| `VITE_API_BASE_URL` | API 前缀，开发默认 `/api/v1/qa-news` |
| `LOCAL_LLM_URL` | 可选，本地大模型 OpenAI 兼容端点（如 Ollama `http://localhost:11434/v1`），配置后改写能力更强 |
| `DISABLE_FREE_TRANSLATE=1` | 可选，关闭免费在线翻译 |

翻译默认走免费在线服务，无需任何 Key 即可使用；可选接入 DeepL / 百度翻译（见 `.env.example`）。

---

## 数据在哪里？

一句话：**默认全在你自己的机器上，没有后台服务器，也不会把你的文章偷偷传走。**

- **本地运行**：文章、二创版本、署名、订阅源都存在内存与 `server/data.json`（已在 `.gitignore` 中）。不登录、不联网也能看已采集的内容。
- **采集**：抓取请求由你的机器直接发往订阅源 / 你粘贴的 URL；遵守目标站点的 `robots.txt` 与服务条款，只采集你有权访问的内容。
- **翻译 / 大模型**：配了 Key 或启用在线翻译时，被翻译 / 改写的文本会发给你所选的服务端（免费翻译端点 / DeepL / 百度 / 本地 Ollama）。介意的话用 `DISABLE_FREE_TRANSLATE=1` 关闭，或改用本地 Ollama。
- **API Key**：只放在本地 `.env`（已忽略），仓库只有 `.env.example` 模板，不会误提交。
- **遥测**：**没有埋点、没有崩溃上报、没有分析收集**。除你主动调用的翻译 / 大模型接口外，应用不会向外发起数据流。

| 你的操作 | 数据去哪 |
| --- | --- |
| 看资讯流 / 二创 / 查重 / 收藏 | 只在本机内存与 `data.json`，不出网 |
| 抓取订阅源 / 粘贴 URL | 请求发往目标站点 |
| 在线翻译 / 本地大模型改写 | 文本发给你所选的服务端（本地 Ollama 则不出机） |
| 导出 JSON / Markdown | 直接落到你自己的浏览器 |

---

## 常见问题

<details>
<summary><b>一个人用，会不会太重？</b></summary>

不会。一条 `npm run dev` 就能在本机跑起来，没有账号注册、没有团队配置。演示账号登录后即可用全部功能。

</details>

<details>
<summary><b>为什么有些文章抓不进来？</b></summary>

有三道拦截：质量门槛（默认 61 分，可按自己标准调低）、识别为列表页、与已有文章重复（URL 归一化或标题高度相似）。批量抓取的结果里会给出每条的失败原因与代码，可据此判断是站点改版还是确实不达标。确实想收录被误判的文章，可在抓取时勾选「强制入库」，或把头门调到更低（甚至 0 表示不设门槛）。

</details>

<details>
<summary><b>没有 API Key 能用吗？</b></summary>

能。翻译默认走免费在线端点逐级回退，改写默认用本地启发式，都不需要 Key。想更强可配置本地 Ollama 或 DeepL / 百度翻译，见[配置](#配置)。

</details>

<details>
<summary><b>刷新后要重新登录吗？</b></summary>

不用。token 存在浏览器本地并在刷新后异步校验，校验完成前会等待而不是直接跳登录页。

</details>

<details>
<summary><b>能当公网服务给别人用吗？</b></summary>

不建议。登录是硬编码的演示账号，没有真实认证与多用户隔离；定位是本地工作流验证。若要对外部署，请先阅读[安全策略](SECURITY.md)。

</details>

---

## 路线图

| 状态 | 事项 |
| --- | --- |
| ✅ 已完成 | 订阅采集、质量评分、去重、摘要、分类与多维度筛选 |
| ✅ 已完成 | 二创工作台：AI 改写、多版本、原创度查重、来源署名 |
| ✅ 已完成 | 发布状态闭环、我的工作台（收藏 / 稍后读 / 已发布）、JSON / Markdown 导出 |
| ✅ 已完成 | 免费翻译回退与可选本地 Ollama、macOS 一键启动与自愈监督 |
| ✅ 已完成 | 采集可观测性（失败原因 / 历史 / 健康度 / 连续失败自动暂停）、质量校准与强制入库 |
| ✅ 已完成 | 查重重复片段高亮、改写前后并排 diff |
| 计划中 | 保存的筛选视图（欢迎在 Issues 提需求） |

---

## 社区

- **问题反馈与功能建议**：[GitHub Issues](https://github.com/LUCAS-LYX025/qa-news-hub/issues)
- **代码与文档**：[Pull Requests](https://github.com/LUCAS-LYX025/qa-news-hub/pulls)
- **更新日志**：[Releases](https://github.com/LUCAS-LYX025/qa-news-hub/releases)

## 参与贡献

欢迎提交 Issue、文档和代码。开始前请先读[行为准则](CODE_OF_CONDUCT.md)和[贡献指南](CONTRIBUTING.md)。

1. Fork 仓库，从最新 `main` 新建分支，按项目约定提交改动。
2. 跑一遍 `npm run check` 与 `npm run build`，确认没有回归。
3. 发起 Pull Request，说明改了什么、为什么、怎么验证的。

<details>
<summary>开发者指南</summary>

| 想做什么 | 看这里 |
| --- | --- |
| 改资讯流 / 筛选 / 工作台视图 | `src/pages/FeedPage.tsx` |
| 改二创工作台 / 发布状态 | `src/pages/RewriteWorkbenchPage.tsx` |
| 加 REST 路由 / 采集调度 | `server/lib/api.mjs` |
| 改质量评分 / 改写 / 查重 / 署名 | `server/lib/analyze.mjs` |
| 改数据模型 / 持久化 | `server/lib/store.mjs` |
| 理解「为什么这么设计」 | [DESIGN.md](DESIGN.md) |
| 看功能截图 / 演示动图 | [docs/SCREENSHOTS.md](docs/SCREENSHOTS.md) |

</details>

### 贡献者

<a href="https://github.com/LUCAS-LYX025/qa-news-hub/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=LUCAS-LYX025/qa-news-hub" alt="Contributors" />
</a>

## 安全

发现安全问题，请不要在公开 Issue 里披露，按 [SECURITY.md](SECURITY.md) 通过 GitHub 私密漏洞报告提交（[打开表单](https://github.com/LUCAS-LYX025/qa-news-hub/security/advisories/new)）。演示账号请勿暴露到公网，抓取请遵守目标站点条款，详见安全策略。

## 许可与致谢

本项目采用 [MIT License](LICENSE) 发布，可自由使用、修改与商用，只需保留版权声明。行为准则见 [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)，贡献指南见 [CONTRIBUTING.md](CONTRIBUTING.md)，安全策略见 [SECURITY.md](SECURITY.md)，设计决策见 [DESIGN.md](DESIGN.md)。

感谢 React、Vite、Ant Design、cheerio 等开源项目，以及 Google / DeepL / MyMemory 提供的免费翻译端点。列在这里不代表这些项目为本项目背书。

[MIT](LICENSE) © 2026 LUCAS-LYX025
