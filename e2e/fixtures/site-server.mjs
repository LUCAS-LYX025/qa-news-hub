import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/**
 * E2E 夹具站点：一个确定性的「外部文章站」，供采集相关用例抓取。
 * 不依赖公网，避免测试受第三方站点改版 / 反爬 / 网络抖动影响。
 *
 *   node e2e/fixtures/site-server.mjs        # 默认 127.0.0.1:8099
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "site");
const PORT = Number(process.env.FIXTURE_PORT || 8099);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
};

const server = http.createServer((req, res) => {
  const url = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  if (url.pathname === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }
  // 便于按「不同 URL」构造重复内容，同时保证路径仍然像文章详情页
  const rel = url.pathname === "/" ? "list.html" : decodeURIComponent(url.pathname).replace(/^\/+/, "");
  const file = path.join(ROOT, rel);
  if (!file.startsWith(ROOT) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    res.end("<html><body><h1>404</h1></body></html>");
    return;
  }
  res.writeHead(200, { "Content-Type": TYPES[path.extname(file)] || "text/html; charset=utf-8" });
  res.end(fs.readFileSync(file));
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`[fixture] 夹具站点已启动: http://127.0.0.1:${PORT}`);
});
