import { test, expect } from "../helpers/test-base";
import { SubscriptionsPage } from "../pages/subscriptions.page";

const FIXTURE = `http://127.0.0.1:${process.env.FIXTURE_PORT || 8099}`;
const SOURCE = `${FIXTURE}/list.html`;

test.describe("订阅源管理", () => {
  test.afterEach(async ({ api, created }) => {
    await api.cleanup({ subscriptionUrls: created.subscriptionUrls });
    await api.purgeBySourcePrefix(FIXTURE);
  });

  test("添加订阅源后出现在列表中", async ({ app, created }) => {
    const name = `E2E 订阅源 ${Date.now()}`;
    created.subscriptionUrls.push(SOURCE);

    const subs = new SubscriptionsPage(app);
    await subs.goto();
    await subs.add(SOURCE, name);

    await expect(subs.message()).toContainText(/订阅源已添加/);
    await expect(subs.row(name)).toBeVisible();
    await expect(subs.row(name)).toContainText("运行中");
  });

  test("重复添加同一订阅源会被拒绝并提示已存在", async ({ app, created }) => {
    const name = `E2E 去重订阅源 ${Date.now()}`;
    created.subscriptionUrls.push(SOURCE);

    const subs = new SubscriptionsPage(app);
    await subs.goto();
    await subs.add(SOURCE, name);
    await expect(subs.row(name)).toBeVisible();

    await subs.add(`${SOURCE}?utm_source=e2e`, `${name}-重复`);
    await expect(subs.message()).toContainText(/订阅源已存在/);
    await expect(subs.rows()).toHaveCount(1);
  });

  test("订阅源可暂停、启用与删除", async ({ app, created }) => {
    const name = `E2E 状态订阅源 ${Date.now()}`;
    created.subscriptionUrls.push(SOURCE);

    const subs = new SubscriptionsPage(app);
    await subs.goto();
    await subs.add(SOURCE, name);
    await expect(subs.row(name)).toBeVisible();

    await subs.toggle(name);
    await expect(subs.row(name)).toContainText("已暂停");

    await subs.toggle(name);
    await expect(subs.row(name)).toContainText("运行中");

    await subs.remove(name);
    await expect(subs.row(name)).toHaveCount(0);
  });

  test("「立即采集」会执行一次巡检并回报结果", async ({ app, created }) => {
    const name = `E2E 采集订阅源 ${Date.now()}`;
    created.subscriptionUrls.push(SOURCE);

    const subs = new SubscriptionsPage(app);
    await subs.goto();
    await subs.add(SOURCE, name);
    await expect(subs.row(name)).toBeVisible();

    await subs.runNow(name);

    await expect(subs.message()).toContainText(/采集完成|采集失败/, { timeout: 30_000 });
    await expect(subs.row(name)).toContainText(/上次：\d{4}-\d{2}-\d{2}/);
  });

  test("质量门槛低于系统下限时按 61 分保存（不允许绕过入库门禁）", async ({ api, created }) => {
    created.subscriptionUrls.push(SOURCE);
    const { status, body } = await api.createSubscription({ url: SOURCE, name: "门槛校验源", min_quality: 10 });

    expect(status).toBe(200);
    expect(body.entity.min_quality).toBe(61);
  });
});
