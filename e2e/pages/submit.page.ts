import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

export class SubmitPage {
  constructor(private readonly page: Page) {}

  readonly heading = () => this.page.getByRole("heading", { name: "添加资讯" });
  readonly crawlTab = () => this.page.getByRole("button", { name: /单篇抓取/ });
  readonly batchTab = () => this.page.getByRole("button", { name: /批量抓取/ });
  readonly manualTab = () => this.page.getByRole("button", { name: /手动录入/ });
  readonly urlInput = () => this.page.getByPlaceholder("https://blog.csdn.net/...");
  readonly crawlButton = () => this.page.getByRole("button", { name: /抓取并入库/ });
  readonly batchInput = () => this.page.getByPlaceholder(/https:\/\/blog\.csdn\.net\/xxx/);
  readonly batchButton = () => this.page.getByRole("button", { name: /开始批量抓取/ });
  readonly titleInput = () => this.page.getByPlaceholder("文章标题");
  readonly contentInput = () => this.page.getByPlaceholder(/正文内容/);
  readonly publishButton = () => this.page.getByRole("button", { name: "发布", exact: true });
  readonly message = () => this.page.locator(".rounded-lg.px-3.py-2").first();
  readonly categorySelect = () => this.page.locator("select").first();

  async goto() {
    await this.page.goto(route("/submit"));
    await expect(this.heading()).toBeVisible();
  }

  async crawl(url: string) {
    await this.crawlTab().click();
    await this.urlInput().fill(url);
    await this.crawlButton().click();
  }

  async crawlBatch(urls: string[]) {
    await this.batchTab().click();
    await this.batchInput().fill(urls.join("\n"));
    await this.batchButton().click();
  }

  async manualSubmit(title: string, content: string) {
    await this.manualTab().click();
    await this.titleInput().fill(title);
    await this.contentInput().fill(content);
    await this.publishButton().click();
  }
}
