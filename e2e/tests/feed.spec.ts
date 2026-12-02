import { test, expect } from "../helpers/test-base";
import { FeedPage } from "../pages/feed.page";

const SEED_TITLE = "Playwright 多浏览器并行执行的最佳实践";
const PERF_TITLE = "一次电商大促的容量评估复盘";

test.describe("资讯流：列表 / 筛选 / 搜索 / 排序", () => {
  test("默认展示文章列表、统计概览与分页信息", async ({ app, api }) => {
    const feed = new FeedPage(app);
    await expect(feed.heading()).toBeVisible();
    await expect(feed.cards().first()).toBeVisible();

    const { total } = await api.listArticles("?page_size=1");
    const titles = await feed.cardTitles();
    expect(titles.length).toBe(Math.min(12, total));

    await expect(app.locator("text=/共 \\d+ 篇/")).toBeVisible();
    if (total > 12) {
      await expect(app.getByText(`1 / ${Math.ceil(total / 12)}`)).toBeVisible();
    }
  });

  test("按分类筛选只保留该分类内容", async ({ app }) => {
    const feed = new FeedPage(app);
    await feed.categoryChip("性能测试").click();

    await expect(app).toHaveURL(/category=c_perf/);
    await expect(app.getByText(PERF_TITLE)).toBeVisible();
    await expect(app.getByText(SEED_TITLE)).toHaveCount(0);
  });

  test("关键词搜索命中标题/摘要，未命中的文章被过滤", async ({ app }) => {
    const feed = new FeedPage(app);
    await feed.searchFor("契约");

    await expect(app).toHaveURL(/keyword=/);
    await expect(app.getByText("用契约测试守住微服务接口边界")).toBeVisible();
    await expect(app.getByText(PERF_TITLE)).toHaveCount(0);
  });

  test("搜索无结果时展示空态提示", async ({ app }) => {
    const feed = new FeedPage(app);
    await feed.searchFor("zzz-不存在的关键词-zzz");

    await expect(feed.empty()).toBeVisible();
  });

  test("切到「质量优先」后质量分单调不增", async ({ app }) => {
    const feed = new FeedPage(app);
    await feed.sortSelect().selectOption("quality");
    await expect(app).toHaveURL(/sort=quality/);
    await expect(feed.cards().first()).toBeVisible();

    const scores = await app
      .locator('[title="内容质量评分（启发式，满分 100）"]')
      .allInnerTexts()
      .then((texts) => texts.map((t) => Number(t.replace(/\D/g, ""))));

    expect(scores.length).toBeGreaterThan(0);
    for (let i = 1; i < scores.length; i++) {
      expect(scores[i - 1]).toBeGreaterThanOrEqual(scores[i]);
    }
  });

  test("质量门槛筛选只保留达标文章", async ({ app }) => {
    const feed = new FeedPage(app);
    await feed.qualitySelect().selectOption("80");
    await expect(app).toHaveURL(/min_quality=80/);
    await feed.waitLoaded();

    const scores = await app
      .locator('[title="内容质量评分（启发式，满分 100）"]')
      .allInnerTexts()
      .then((texts) => texts.map((t) => Number(t.replace(/\D/g, ""))));

    for (const score of scores) expect(score).toBeGreaterThanOrEqual(80);
  });

  test("从分类页点击分类卡片会带上 cat 参数进入资讯流", async ({ app }) => {
    const feed = new FeedPage(app);
    await app.goto("/#/categories");
    await app.locator('a[href*="cat=c_api"]').first().click();

    await expect(app).toHaveURL(/cat=c_api/);
    await expect(feed.heading()).toBeVisible();
    await expect(app.getByText("用契约测试守住微服务接口边界")).toBeVisible();
  });
});
