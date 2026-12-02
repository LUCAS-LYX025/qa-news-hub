import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

/** 表单里 label 与控件没有 for/id 关联，用「含该 label 的容器内的控件」定位 */
const fieldByLabel = (page: Page, label: string) =>
  page.locator(`div:has(> label:text-is("${label}"))`).locator("input, select").first();

export class SubscriptionsPage {
  constructor(private readonly page: Page) {}

  readonly heading = () => this.page.getByRole("heading", { name: "订阅源（定时采集）" });
  readonly urlInput = () => fieldByLabel(this.page, "列表页链接");
  readonly nameInput = () => fieldByLabel(this.page, "名称（可选）");
  readonly intervalInput = () => fieldByLabel(this.page, "采集间隔(分钟)");
  readonly maxPerRunInput = () => fieldByLabel(this.page, "每次最多抓");
  readonly minQualityInput = () => fieldByLabel(this.page, "质量门槛");
  readonly addButton = () => this.page.getByRole("button", { name: "添加订阅源" });
  readonly message = () => this.page.locator(".rounded-lg.px-3.py-2").first();
  readonly rows = () => this.page.locator("div.bg-white.rounded-xl.border").filter({ has: this.page.locator('[title="立即采集"]') });
  readonly recommendedCards = () => this.page.getByRole("button", { name: /^添加$/ });
  readonly empty = () => this.page.getByText("还没有订阅源，添加一个列表页试试");

  async goto() {
    await this.page.goto(route("/subscriptions"));
    await expect(this.heading()).toBeVisible();
  }

  async add(url: string, name: string) {
    await this.urlInput().fill(url);
    await this.nameInput().fill(name);
    await this.addButton().click();
  }

  row(name: string) {
    return this.rows().filter({ hasText: name });
  }

  async runNow(name: string) {
    await this.row(name).locator('[title="立即采集"]').click();
  }

  async toggle(name: string) {
    await this.row(name).getByRole("button", { name: /暂停|启用/ }).click();
  }

  async remove(name: string) {
    await this.row(name).locator('[title="删除"]').click();
  }
}
