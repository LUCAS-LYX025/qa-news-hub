import { test, expect } from "../helpers/test-base";
import { SubmitPage } from "../pages/submit.page";
import { ArticleDetailPage } from "../pages/article-detail.page";

const FIXTURE = `http://127.0.0.1:${process.env.FIXTURE_PORT || 8099}`;
const ARTICLE = `${FIXTURE}/article.html`;

test.describe("采集入库（单篇 / 批量）", () => {
  test.afterEach(async ({ api }) => {
    await api.purgeBySourcePrefix(FIXTURE);
  });

  test("单篇抓取成功入库并跳转详情页", async ({ app }) => {
    const submit = new SubmitPage(app);
    await submit.goto();
    await submit.crawl(ARTICLE);

    await expect(submit.message()).toContainText(/抓取成功/);
    await expect(app).toHaveURL(/\/article\/a_/, { timeout: 15_000 });

    const detail = new ArticleDetailPage(app);
    await detail.expectLoaded("Playwright 分片执行实战：从 42 分钟到 8 分钟");
    await expect(app.getByText(/内容质量分/)).toBeVisible();
  });

  test("同一链接重复抓取会被去重拦截", async ({ app, api }) => {
    await api.crawl(ARTICLE);
    await api.crawl(ARTICLE, { force: false });

    const submit = new SubmitPage(app);
    await submit.goto();
    await submit.crawl(ARTICLE);

    await expect(submit.message()).toContainText(/内容重复/);
    await expect(submit.message()).toContainText(/已存在/);
  });

  test("URL 归一化后应识别出重复（utm 参数不影响判重）", async ({ api }) => {
    const first = await api.crawl(ARTICLE);
    expect(first.status).toBe(200);

    const second = await api.crawl(`${ARTICLE}?utm_source=e2e&utm_medium=test`);
    expect(second.status).toBe(409);
    expect(second.body.detail.code).toBe("DUPLICATE");
  });

  test("列表页链接会被识别并拒绝入库", async ({ app }) => {
    const submit = new SubmitPage(app);
    await submit.goto();
    await submit.crawl(`${FIXTURE}/list.html`);

    await expect(submit.message()).toContainText(/列表|导航页/);
  });

  test("正文过短的页面会被拒绝并给出原因", async ({ app }) => {
    const submit = new SubmitPage(app);
    await submit.goto();
    await submit.crawl(`${FIXTURE}/short.html`);

    await expect(submit.message()).toContainText(/正文字数过少|抓取未完成/);
  });

  test("批量抓取会分别汇报成功/重复/失败", async ({ api }) => {
    const result = await api.crawlBatch(
      [
        `${FIXTURE}/article.html?batch=1`,
        `${FIXTURE}/list.html?batch=1`,
        `${FIXTURE}/short.html?batch=1`,
        // 同一个 URL 加一个追踪参数：字符串不同（不会被批量入参去重），归一化后相同（应判重）
        `${FIXTURE}/article.html?batch=1&utm_source=e2e`,
      ],
      // 串行执行，保证「第 4 条判定为重复」与被测并发无关，用例结果可复现
      { concurrency: 1 }
    );

    expect(result.status).toBe(200);
    const summary = result.body.entity.summary;
    expect(summary.total).toBe(4);
    expect(summary.ok).toBe(1);
    expect(summary.duplicate).toBe(1);
    expect(summary.failed).toBe(2);
    expect(summary.ok + summary.duplicate + summary.failed).toBe(4);

    const reasons = result.body.entity.results.map((r: any) => r.code || r.status);
    expect(reasons).toContain("LISTING_PAGE");
    expect(reasons).toContain("duplicate");
  });

  test("手动录入的文章会出现在资讯流", async ({ app, api }) => {
    const title = `手动录入用例 ${Date.now()}`;
    const submit = new SubmitPage(app);
    await submit.goto();
    await submit.manualSubmit(title, "## 小标题\n\n手动录入的正文内容，用于验证列表与详情联动。\n");

    await expect(app).toHaveURL(/\/article\/a_/, { timeout: 15_000 });
    await expect(app.getByRole("heading", { name: title })).toBeVisible();

    const { items } = await api.listArticles("?page_size=100");
    const created = items.find((a) => a.title === title);
    expect(created, "手动录入的文章应能被列表接口查到").toBeTruthy();
    if (created) await api.deleteArticle(created.id);
  });
});
