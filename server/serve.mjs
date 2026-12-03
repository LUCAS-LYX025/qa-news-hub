import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { handleRequest, startScheduler } from "./lib/api.mjs";

/**
 * 生产环境统一入口：单端口同时提供 API 与前端静态资源。
 *   npm start   (默认 8787，可用 PORT 覆盖)
 * 前端构建产物位于 dist/；API 走 /api/v1/qa-news 前缀，其余路径回退到
 * index.html 以支持 React Router 的浏览器历史路由。
 */
const MODULE_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(MODULE_DIR, "..");
const DIST_DIR = path.join(ROOT_DIR, "dist");
const PORT = Number(process.env.PORT || 8787);
const PREFIX = "/api/v1/qa-news";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".ico": "image/x-icon",
  ".json": "application/json; charset=utf-8",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".map": "application/json; charset=utf-8",
};

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => {
      if (!data) return resolve({});
      try {
        resolve(JSON.parse(data));
      } catch {
        resolve({});
      }
    });
  });
}

function sendJson(res, status, payload) {
  if (status === 204) {
    res.writeHead(204);
    res.end();
    return;
  }
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function serveStatic(res, pathname) {
  // 规范化并阻止路径穿越
  const rel = pathname.replace(/^\/+/, "");
  let filePath = path.resolve(DIST_DIR, rel);
  if (!filePath.startsWith(DIST_DIR + path.sep) && filePath !== DIST_DIR) {
    sendJson(res, 403, { detail: "Forbidden" });
    return;
  }
  if (!fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
    // SPA fallback：不存在的文件走 index.html
    filePath = path.join(DIST_DIR, "index.html");
  }
  if (!fs.existsSync(filePath)) {
    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("dist not found. Run `npm run build` first.");
    return;
  }
  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { "Content-Type": MIME[ext] || "application/octet-stream" });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || "localhost"}`);
  const pathname = url.pathname;
  const method = (req.method || "GET").toUpperCase();

  if (pathname === PREFIX || pathname.startsWith(PREFIX + "/")) {
    const body = ["POST", "PATCH", "PUT"].includes(method) ? await readBody(req) : {};
    const { status, body: payload } = await handleRequest({
      method,
      path: pathname.slice(PREFIX.length) || "/",
      query: url.searchParams,
      body,
    });
    sendJson(res, status, payload);
    return;
  }

  if (method !== "GET" && method !== "HEAD") {
    sendJson(res, 405, { detail: "Method Not Allowed" });
    return;
  }
  serveStatic(res, pathname);
});

startScheduler();
server.listen(PORT, () => {
  console.log(`[qa-news-hub] 服务已启动: http://localhost:${PORT}`);
  console.log(`[qa-news-hub] 静态资源目录: ${DIST_DIR}`);
});
