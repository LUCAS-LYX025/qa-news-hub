import { test, expect } from "../helpers/test-base";

const FIXTURE = `http://127.0.0.1:${process.env.FIXTURE_PORT || 8099}`;

/**
 * 接口契约用例：不经过 UI，直接约束 API 的输入校验与分页语义。
 * 这些约定被前端分页器、二创工作台、订阅源列表共同依赖，一旦失守会出现
 * 「翻到最后一页空白」「列表少一页」这类难以复现的前端问题。
 */
test.describe("API 契约：分页与参数校验", () => {
  test("page 缺省为第 1 页", async ({ api }) => {
    const first = await api.listArticles();
    expect(first.page).toBe(1);
    expect(first.page_size).toBe(12);
  });

  test("page=0 应归一为第 1 页而不是返回空列表", async ({ api }) => {
    const page1 = await api.listArticles("?page=1&page_size=3");
    const { status, body } = await api.rawListArticles("?page=0&page_size=3");

    expect(status).toBe(200);
    expect(body.entity.page).toBe(1);
    expect(body.entity.items.map((i: any) => i.id)).toEqual(page1.items.map((i) => i.id));
  });

  test("page 为负数应归一为第 1 页而不是返回末尾片段", async ({ api }) => {
    const page1 = await api.listArticles("?page=1&page_size=3");
    const { status, body } = await api.rawListArticles("?page=-5&page_size=3");

    expect(status).toBe(200);
    expect(body.entity.page).toBe(1);
    expect(body.entity.items.map((i: any) => i.id)).toEqual(page1.items.map((i) => i.id));
  });

  test("page 为非数字应返回 400 而不是静默返回空列表", async ({ api }) => {
    const { status, body } = await api.rawListArticles("?page=abc");
    expect(status).toBe(400);
    expect(body.detail.code).toBeTruthy();
  });

  test("page_size 超过上限时收敛到 100，避免一次拉全库", async ({ api }) => {
    const { status, body } = await api.rawListArticles("?page_size=1000");
    expect(status).toBe(200);
    expect(body.entity.page_size).toBe(100);
    expect(body.entity.items.length).toBeLessThanOrEqual(100);
  });

  test("page_size 为 0 或负数应返回 400", async ({ api }) => {
    expect((await api.rawListArticles("?page_size=0")).status).toBe(400);
    expect((await api.rawListArticles("?page_size=-3")).status).toBe(400);
  });

  test("min_quality 为非数字应返回 400", async ({ api }) => {
    const { status } = await api.rawListArticles("?min_quality=abc");
    expect(status).toBe(400);
  });

  test("未知的 sort 值回退为最新优先", async ({ api }) => {
    const latest = await api.listArticles("?page_size=5");
    const { status, body } = await api.rawListArticles("?sort=unknown&page_size=5");

    expect(status).toBe(200);
    expect(body.entity.items.map((i: any) => i.id)).toEqual(latest.items.map((i) => i.id));
  });

  test("分页切片不重叠且能覆盖全部数据", async ({ api }) => {
    const all = await api.listArticles("?page_size=100");
    const total = all.total;

    const seen = new Set<string>();
    for (let page = 1; page <= Math.ceil(total / 3); page++) {
      const slice = await api.listArticles(`?page=${page}&page_size=3`);
      for (const item of slice.items) {
        expect(seen.has(item.id), `第 ${page} 页出现重复条目 ${item.id}`).toBe(false);
        seen.add(item.id);
      }
    }
    expect(seen.size).toBe(total);
  });
});

test.describe("API 契约：抓取入库门禁", () => {
  test.afterEach(async ({ api }) => {
    await api.purgeBySourcePrefix(FIXTURE);
  });

  test("质量分低于 61 的内容被拒绝入库", async ({ api }) => {
    const { status, body } = await api.crawl(`${FIXTURE}/lowquality.html`);
    expect(status).toBe(422);
    expect(body.detail.code).toBe("QUALITY_TOO_LOW");
  });

  test("非法链接返回 400", async ({ api }) => {
    const { status, body } = await api.crawl("ftp://example.com/a");
    expect(status).toBe(400);
    expect(body.detail.code).toBe("BAD_URL");
  });

  test("统一响应包裹在 entity 字段中", async ({ api }) => {
    const { status, body } = await api.stats();
    expect(status).toBe(200);
    expect(body).toHaveProperty("entity");
    expect(body.entity.total).toBeGreaterThan(0);
  });
});
