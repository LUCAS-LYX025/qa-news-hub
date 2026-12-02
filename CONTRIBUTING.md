# 参与贡献

感谢你的帮助。Bug 报告、文档、代码、新订阅源规则都欢迎。参与本项目即表示你同意遵守[行为准则](CODE_OF_CONDUCT.md)。

## 开始前

- **Bug 与功能建议**：用 [GitHub Issues](https://github.com/LUCAS-LYX025/qa-news-hub/issues)。说明涉及的页面 / 接口、操作系统与浏览器、复现步骤；抓取类问题请附上去掉的 URL（不要贴真实 token 或私有文章内容）。
- **安全问题**：**不要**开公开 Issue。按 [SECURITY.md](SECURITY.md) 通过仓库的 Security 页私密报告。
- **较大改动**（新数据字段、新分析算法、公开 API 语义变更）：先开 Issue 说明用户问题与思路，对齐方向再提 PR，避免返工。
- **使用边界**：本项目是面向测试工程师的资讯聚合与二创工具。抓取请遵守目标站点的 `robots.txt` 与服务条款，二创发布请保留来源署名、尊重版权；不要用它批量抓取或对未授权站点施压。

## 本地环境

```bash
git clone https://github.com/LUCAS-LYX025/qa-news-hub.git
cd qa-news-hub
npm install
npm run dev
```

打开 <http://localhost:5173>，用演示账号 `admin-demo / 1234567890` 登录。前端与 API 由同一个 Vite 进程提供，无需单独起后端。需要独立后端时执行 `npm run server`（`http://localhost:8787`）。

Node.js 建议 18+（推荐 20 / 22）。翻译默认走免费在线服务、无需配置 Key；可选能力见 `.env.example`。

## 提交改动

1. Fork 仓库，从最新 `main` 新建短生命周期分支。
2. 改动保持聚焦。改变行为时补上对应验证。
3. 运行下面相关检查。
4. 提 Pull Request，说明**改了什么**、**为什么**、**怎么验证的**，并列出你实际验证过的平台。
5. 不要提交日志、`server/data.json`、`.scheduler.lock`、`test-results/`、`node_modules/`、`.env`、token 等本地产物（已在 `.gitignore` 中）。

### 检查

```bash
npm run check          # TypeScript 类型检查
npm run build          # 类型检查 + 生产构建
npm run server         # 独立后端启动冒烟（另一个终端）
node server/smoke-test.mjs   # 接口冒烟（服务已启动时）
```

端到端验收在本地维护，**不纳入仓库版本管理**；请勿把 Playwright 配置、夹具站点或测试报告提交进来。仓库只需保证上述原生命令通过。

### 代码分布

| 想做什么 | 从哪里开始 |
| --- | --- |
| 改资讯流 / 筛选 / 工作台视图 | `src/pages/FeedPage.tsx` |
| 改二创工作台 / 发布状态 | `src/pages/RewriteWorkbenchPage.tsx` |
| 改文章详情 / 收藏入口 | `src/pages/ArticleDetailPage.tsx` |
| 改 API 客户端类型与函数 | `src/api/client.ts` |
| 加 REST 路由 / 采集调度 | `server/lib/api.mjs` |
| 改抓取解析（正文 / 标题 / 日期） | `server/lib/extractors.mjs` |
| 改质量评分 / 摘要 / 改写 / 查重 / 署名 | `server/lib/analyze.mjs` |
| 改数据模型 / 持久化 / 版本管理 | `server/lib/store.mjs` |
| 加推荐订阅源 | `server/data/recommended-sources.json` |

设计取舍与不可随便拆的边界记录在 [DESIGN.md](DESIGN.md)，改动前请先读。

## 文档

新增或调整功能时，同步更新 [README.md](README.md) 的对应章节。设计层面的「为什么这么做」写进 [DESIGN.md](DESIGN.md)，用法说明留在 README，避免两边重复。

## 许可

本项目以 [MIT License](LICENSE) 发布。提交即表示你的贡献以相同条款授权；第三方依赖保留各自许可。
