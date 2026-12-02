import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

export class ArticleDetailPage {
  constructor(private readonly page: Page) {}

  readonly title = () => this.page.locator("h1").first();
  readonly qualityScore = () => this.page.locator("text=/^\\d+$/").first();
  readonly resummarize = () => this.page.getByRole("button", { name: "重新摘要" });
  readonly rescore = () => this.page.getByRole("button", { name: "重新评分" });
  readonly workbenchLink = () => this.page.getByRole("link", { name: "二创工作台" });
  readonly content = () => this.page.locator(".prose-article").first();
  readonly backToFeed = () => this.page.getByRole("link", { name: /返回资讯流/ });

  async goto(id: string, query = "") {
    await this.page.goto(route(`/article/${id}${query}`));
  }

  async expectLoaded(title?: string) {
    if (title) {
      await expect(this.title()).toHaveText(title);
    } else {
      await expect(this.title()).toBeVisible();
    }
  }

  async openWorkbench() {
    await this.workbenchLink().click();
    await expect(this.page.getByRole("heading", { name: "二创工作台" })).toBeVisible();
  }
}
