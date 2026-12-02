import { test, expect } from "../helpers/test-base";
import { RewriteWorkbenchPage } from "../pages/rewrite-workbench.page";

const LONG_CONTENT = [
  "## 背景",
  "",
  "端到端用例超过一千条之后，串行执行成为发布瓶颈，团队决定引入分片执行。",
  "分片的核心是把用例集合切成互不依赖的子集，让多个节点并行执行。",
  "",
  "## 方案",
  "",
  "- 使用 shard 参数平均切分用例；",
  "- 每个 worker 使用独立的测试数据命名空间；",
  "- 各节点产出报告后由流水线统一汇聚。",
  "",
  "## 收益",
  "",
  "执行时长从四十二分钟下降到八分钟，失败误报率也明显降低。",
  "",
  "```bash",
  "npx playwright test --shard=1/6",
  "```",
  "",
].join("\n");

async function seedArticle(api: import("../helpers/api").Api, title: string) {
  return api.createArticle({
    title,
    author: "原文作者",
    source_name: "CSDN",
    source_url: `https://blog.csdn.net/e2e/${encodeURIComponent(title)}`,
    summary: "用于验证二创工作台。",
    content: LONG_CONTENT,
  });
}

test.describe("二创工作台", () => {
  test("AI 改写会生成一个新版本并展示在版本列表中", async ({ app, api }) => {
    const article = await seedArticle(api, `改写用例 ${Date.now()}`);
    const workbench = new RewriteWorkbenchPage(app);
    await workbench.goto(article.id);

    await expect(workbench.versionItems()).toHaveCount(0);

    await workbench.rewrite();

    await expect(workbench.versionItems()).toHaveCount(1);
    await expect(workbench.versionItems().first()).toContainText("AI");

    await api.deleteArticle(article.id);
  });

  test("查重会给出与原文的相似度百分比", async ({ app, api }) => {
    const article = await seedArticle(api, `查重用例 ${Date.now()}`);
    const workbench = new RewriteWorkbenchPage(app);
    await workbench.goto(article.id);
    await workbench.rewrite();

    await workbench.originalityButton().click();

    await expect(workbench.originalityAlert()).toContainText(/与原文相似度 \d+%/);

    await api.deleteArticle(article.id);
  });

  test("手动保存的版本可再编辑并被标记为当前版本", async ({ app, api }) => {
    const article = await seedArticle(api, `手动版本用例 ${Date.now()}`);
    const workbench = new RewriteWorkbenchPage(app);
    await workbench.goto(article.id);

    await workbench.titleInput().fill("我的改写版本");
    await workbench.editor().fill("这是手动改写后的内容，长度不短，用于验证保存能力。");
    await workbench.saveButton().click();

    await expect(workbench.versionItems()).toHaveCount(1);
    await expect(workbench.versionItems().first()).toContainText("我的改写版本");

    const versions = await api.getArticle(article.id);
    expect(versions.active_version).toBeTruthy();

    await api.deleteArticle(article.id);
  });

  test("来源署名中修改的「原作者 / 原文链接」应体现在生成的引用块里", async ({ app, api }) => {
    const article = await seedArticle(api, `署名用例 ${Date.now()}`);
    const workbench = new RewriteWorkbenchPage(app);
    await workbench.goto(article.id);

    const customAuthor = "二创署名作者";
    const customUrl = "https://example.com/secondary-creation-source";

    await workbench.authorInput().fill(customAuthor);
    await workbench.urlInput().fill(customUrl);
    await workbench.saveAttribution().click();
    await expect(workbench.toast()).toContainText(/署名信息已保存/);

    await expect(workbench.snippet()).toContainText(customAuthor);
    await expect(workbench.snippet()).toContainText(customUrl);

    // 刷新后署名信息应保持（持久化校验）
    await app.reload();
    await expect(workbench.snippet()).toContainText(customAuthor);

    await api.deleteArticle(article.id);
  });

  test("复制发布稿会附带来源署名", async ({ app, api, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const article = await seedArticle(api, `发布稿用例 ${Date.now()}`);
    const workbench = new RewriteWorkbenchPage(app);
    await workbench.goto(article.id);

    await workbench.copyPublish().click();
    await expect(workbench.toast()).toContainText(/已复制/);

    const clipboard = await app.evaluate(() => navigator.clipboard.readText());
    expect(clipboard).toContain("原文链接");

    await api.deleteArticle(article.id);
  });
});
