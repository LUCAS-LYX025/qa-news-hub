import { test, expect } from "@playwright/test";
import { spawn, type ChildProcess } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * 部署冒烟用例：README 里的「独立后端」启动方式是 `npm run server`，
 * 它和 Vite 中间件共用同一份路由实现。这条链路一旦坏掉，
 * 生产部署后前端所有接口都会不可用，因此必须由 E2E 守住。
 */
test.describe("独立后端（npm run server）", () => {
  let child: ChildProcess | null = null;

  test.afterEach(async () => {
    if (child && child.exitCode === null) child.kill("SIGKILL");
    child = null;
  });

  test("启动后应监听端口并能响应接口", async ({ request }) => {
    const port = 8788;
    const url = `http://127.0.0.1:${port}/api/v1/qa-news/categories`;

    child = spawn("node", ["server/index.mjs"], {
      cwd: ROOT,
      env: { ...process.env, PORT: String(port) },
    });

    let stderr = "";
    child.stderr?.on("data", (chunk) => (stderr += chunk.toString()));
    child.stdout?.on("data", () => {});

    let ok = false;
    const deadline = Date.now() + 20_000;
    while (Date.now() < deadline) {
      if (child.exitCode !== null) break;
      try {
        const res = await request.get(url, { timeout: 1000 });
        if (res.ok()) {
          ok = true;
          break;
        }
      } catch {
        /* 端口还没起来，继续等 */
      }
      await sleep(250);
    }

    expect(
      ok,
      `独立后端未能启动（exitCode=${child.exitCode}）。stderr:\n${stderr.slice(0, 2000)}`
    ).toBe(true);

    const body = await (await request.get(url)).json();
    expect(Array.isArray(body.entity)).toBe(true);
  });
});
