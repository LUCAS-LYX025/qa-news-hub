import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

export class RewriteWorkbenchPage {
  constructor(private readonly page: Page) {}

  readonly heading = () => this.page.getByRole("heading", { name: "二创工作台" });
  readonly rewriteButton = () => this.page.getByRole("button", { name: /AI 改写并生成新版本/ });
  readonly saveButton = () => this.page.getByRole("button", { name: /保存修改|存为新版本/ });
  readonly originalityButton = () => this.page.getByRole("button", { name: /查重/ });
  readonly originalityAlert = () => this.page.locator(".ant-alert").filter({ hasText: "与原文相似度" });
  readonly versionCard = () => this.page.locator(".ant-card").filter({ hasText: /^版本列表/ });
  readonly versionItems = () => this.page.locator(".ant-card").filter({ hasText: "版本列表" }).locator(".rounded-lg.border");
  readonly editor = () => this.page.locator("textarea").last();
  readonly titleInput = () => this.page.getByPlaceholder("版本标题");
  readonly authorInput = () => this.page.getByPlaceholder("原作者");
  readonly urlInput = () => this.page.getByPlaceholder("原文链接");
  readonly saveAttribution = () => this.page.getByRole("button", { name: "保存署名" });
  readonly snippet = () => this.page.locator(".whitespace-pre-wrap").first();
  readonly copyPublish = () => this.page.getByRole("button", { name: /复制「含来源署名的发布稿」/ });
  readonly toast = () => this.page.locator(".ant-message-notice-content");

  async goto(articleId: string) {
    await this.page.goto(route(`/article/${articleId}/rewrite`));
    await expect(this.heading()).toBeVisible();
  }

  async rewrite() {
    await this.rewriteButton().click();
    await expect(this.toast()).toContainText(/改写完成/);
  }

  async versionCount(): Promise<number> {
    return this.versionItems().count();
  }
}
