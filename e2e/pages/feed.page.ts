import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

export class FeedPage {
  constructor(private readonly page: Page) {}

  readonly heading = () => this.page.getByRole("heading", { name: "资讯流" });
  readonly search = () => this.page.getByPlaceholder("搜索标题、摘要或标签…");
  readonly cards = () => this.page.locator("h3");
  readonly sortSelect = () => this.page.locator("select").nth(0);
  readonly qualitySelect = () => this.page.locator("select").nth(1);
  readonly totalBadge = () => this.page.locator("text=/^共 \\d+ 篇$/");
  readonly empty = () => this.page.getByText(/暂无资讯/);
  readonly categoryChip = (name: string) => this.page.getByRole("button", { name, exact: true });

  async goto(query = "") {
    await this.page.goto(route(`/${query}`));
    await expect(this.heading()).toBeVisible();
  }

  async cardTitles(): Promise<string[]> {
    return this.cards().allInnerTexts();
  }

  /** 等待列表刷新完成（loading spinner 消失 + 有稳定内容） */
  async waitLoaded() {
    await expect(this.page.locator(".ant-spin, .animate-spin")).toHaveCount(0);
  }

  async searchFor(keyword: string) {
    await this.search().fill(keyword);
    await this.page.waitForTimeout(600);
  }

  async openArticle(title: string) {
    await this.page.getByRole("link", { name: title }).first().click();
  }
}
