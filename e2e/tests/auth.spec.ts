import { test, expect, route } from "../helpers/test-base";
import { LoginPage } from "../pages/login.page";

/**
 * 登录态是全部业务页面的前置条件，任何回归都会让整个产品不可用，
 * 因此这里覆盖：拦截、错误提示、登录成功、刷新保持、退出登录。
 */
test.describe("认证与登录态", () => {
  test("未登录访问受保护页面应跳转登录页", async ({ page }) => {
    await page.goto(route("/"));
    await expect(page).toHaveURL(/#\/login/);
    await expect(page.getByRole("button", { name: "登录" })).toBeVisible();
  });

  test("密码错误时给出明确提示且不进入应用", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login("admin-demo", "wrong-password");

    await expect(login.error()).toContainText("用户名或密码错误");
    await expect(page).toHaveURL(/#\/login/);
    await expect(page.getByRole("heading", { name: "资讯流" })).toHaveCount(0);
  });

  test("正确的演示账号可以登录并进入资讯流", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login();
    await login.expectLoggedIn();
    await expect(page.getByText("管理员")).toBeVisible();
  });

  test("刷新页面后应保持登录态（不应被踢回登录页）", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login();
    await login.expectLoggedIn();

    await page.reload();

    await expect(page.getByRole("heading", { name: "资讯流" })).toBeVisible();
    await expect(page).not.toHaveURL(/#\/login/);
  });

  test("直接打开详情页深链，登录后应停留在该页", async ({ page, api }) => {
    const article = await api.createArticle({
      title: "深链登录态回归用例",
      author: "QA",
      content: "## 场景\n\n用于验证深链直达时的登录跳转与回跳。",
    });
    test.info().annotations.push({ type: "articleId", description: article.id });

    await page.goto(route(`/article/${article.id}`));
    await expect(page).toHaveURL(/#\/login/);

    const login = new LoginPage(page);
    await login.login();

    await expect(page.getByRole("heading", { name: article.title })).toBeVisible();
    await api.deleteArticle(article.id);
  });

  test("退出登录后受保护页面不可再访问", async ({ page }) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login();
    await login.expectLoggedIn();

    await page.getByRole("button", { name: "退出登录" }).click();

    await expect(page).toHaveURL(/#\/login/);
    await page.goto(route("/"));
    await expect(page).toHaveURL(/#\/login/);
  });
});
