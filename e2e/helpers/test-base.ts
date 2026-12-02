import { test as base, expect, type Page } from "@playwright/test";
import { Api } from "./api";

export const DEMO_USER = "admin-demo";
export const DEMO_PASSWORD = "1234567890";

/** 应用使用 HashRouter，所有页面路径都挂在 hash 上 */
export const route = (path: string) => `/#${path}`;

export async function fillLogin(page: Page, username = DEMO_USER, password = DEMO_PASSWORD) {
  await page.goto(route("/login"));
  await page.getByPlaceholder(DEMO_USER).fill(username);
  await page.getByPlaceholder(DEMO_PASSWORD).fill(password);
  await page.getByRole("button", { name: "登录" }).click();
}

export type CreatedData = { articleIds: string[]; subscriptionUrls: string[] };

/**
 * 统一入口：把「登录态 + 数据清理」收敛成 fixture，用例只写业务断言。
 */
export const test = base.extend<{ app: Page; api: Api; created: CreatedData }>({
  api: async ({ request, created }, use) => {
    await use(new Api(request, created));
  },
  // 用例登记自己造的数据，收尾统一清理，保证可重复执行
  created: async ({}, use) => {
    await use({ articleIds: [], subscriptionUrls: [] });
  },
  _cleanup: [
    async ({ api, created }, use) => {
      await use(undefined as never);
      await api.cleanup(created);
      // 采集类用例会额外产生文章，按夹具来源统一清理
      await api.purgeBySourcePrefix(`http://127.0.0.1:${process.env.FIXTURE_PORT || 8099}`).catch(() => {});
    },
    { auto: true },
  ],
  // 已登录的页面：绝大多数业务用例的起点
  app: async ({ page }, use) => {
    await fillLogin(page);
    await expect(page.getByRole("heading", { name: "资讯流" })).toBeVisible();
    await use(page);
  },
});

export { expect };
