import { test, expect } from "../helpers/test-base";
import { FeedPage } from "../pages/feed.page";
import { ArticleDetailPage } from "../pages/article-detail.page";

test.describe("文章详情", () => {
  test("详情页正确渲染标题、正文与质量分，并累计阅读数", async ({ app, api }) => {
    const article = await api.createArticle({
      title: `详情页渲染用例 ${Date.now()}`,
      author: "QA 用例",
      summary: "用于验证详情页渲染。",
      content: "## 小节\n\n正文第一段，用于验证 Markdown 渲染。\n\n- 列表项\n\n```bash\nnpm test\n```\n",
      category: "c_tool",
      tags: ["e2e", "详情"],
    });

    const before = await api.getArticle(article.id);

    const detail = new ArticleDetailPage(app);
    await detail.goto(article.id);
    await detail.expectLoaded(article.title);

    await expect(app.getByText("正文第一段，用于验证 Markdown 渲染。")).toBeVisible();
    await expect(app.getByRole("button", { name: "重新摘要" })).toBeVisible();

    const after = await api.getArticle(article.id);
    expect(after.view_count ?? 0).toBeGreaterThan(before.view_count ?? 0);

    await api.deleteArticle(article.id);
  });

  test("重新摘要与重新评分接口可用且不破坏数据", async ({ app, api }) => {
    const article = await api.createArticle({
      title: `重新分析用例 ${Date.now()}`,
      content: "## 背景\n\n这是一段足够长的正文，用来验证重新摘要与重新评分。测试左移可以显著降低缺陷逃逸率。\n\n## 结论\n\n坚持在需求阶段澄清验收标准。\n",
    });

    const detail = new ArticleDetailPage(app);
    await detail.goto(article.id);
    await detail.expectLoaded(article.title);

    await Promise.all([
      app.waitForResponse((r) => r.url().includes("/summarize") && r.request().method() === "POST"),
      detail.resummarize().click(),
    ]);

    await Promise.all([
      app.waitForResponse((r) => r.url().includes("/rescore") && r.request().method() === "POST"),
      detail.rescore().click(),
    ]);

    const updated = await api.getArticle(article.id);
    expect(updated.quality_score).toBeGreaterThanOrEqual(0);
    expect(updated.quality_score).toBeLessThanOrEqual(100);
    expect(updated.summary).toBeTruthy();

    await api.deleteArticle(article.id);
  });

  test("访问不存在的文章时展示兜底提示而不是白屏", async ({ app }) => {
    const detail = new ArticleDetailPage(app);
    await detail.goto("a_not_exist_999");

    await expect(app.getByText("加载中或文章不存在…")).toBeVisible();
    await expect(app.getByRole("heading", { name: "资讯流" })).toHaveCount(0);
  });

  test("详情页可进入二创工作台", async ({ app, api }) => {
    const article = await api.createArticle({
      title: `工作台入口用例 ${Date.now()}`,
      content: "## 一\n\n正文内容用于验证入口跳转是否正确。\n",
    });

    const detail = new ArticleDetailPage(app);
    await detail.goto(article.id);
    await detail.expectLoaded(article.title);
    await detail.openWorkbench();

    await expect(app).toHaveURL(new RegExp(`/article/${article.id}/rewrite`));
    await api.deleteArticle(article.id);
  });
});
