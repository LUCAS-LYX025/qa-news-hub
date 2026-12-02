import { expect, type Page } from "@playwright/test";
import { route } from "../helpers/test-base";

export class LoginPage {
  constructor(private readonly page: Page) {}

  readonly username = () => this.page.getByPlaceholder("admin-demo");
  readonly password = () => this.page.getByPlaceholder("1234567890");
  readonly submit = () => this.page.getByRole("button", { name: "登录" });
  readonly error = () => this.page.locator(".text-red-500");

  async goto() {
    await this.page.goto(route("/login"));
  }

  async login(username = "admin-demo", password = "1234567890") {
    await this.username().fill(username);
    await this.password().fill(password);
    await this.submit().click();
  }

  async expectLoggedIn() {
    await expect(this.page.getByRole("heading", { name: "资讯流" })).toBeVisible();
  }
}
