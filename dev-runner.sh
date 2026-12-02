#!/bin/bash
# =============================================================================
#  自愈式端口感知启动器（供 launchd 与手动启动共用）
# -----------------------------------------------------------------------------
#  行为：
#   - 端口 5173 空闲 → 前台启动 vite；vite 退出后停顿 5s 再重试，实现「崩溃自愈」
#   - 端口被占用   → 每 30s 复查，绝不启动第二个 vite（避免双实例抢 data.json）
#  配合 launchd 的 KeepAlive，可在「进程被杀 / 电脑重启」后自动恢复服务。
# =============================================================================
cd "$(dirname "$0")" || exit 1

# -----------------------------------------------------------------------------
# 自动探测 node：WorkBuddy 管理的版本目录会随升级变化（如 22.22.2-3 → -6），
# 写死路径会导致 launchd 自启时找不到 npm。这里动态取最新的 bin 目录。
# 同时把 brew / 系统路径作为兜底，保证换机器也能跑。
# -----------------------------------------------------------------------------
NODE_BIN="$(ls -d "$HOME"/.workbuddy/binaries/node/versions/*/bin 2>/dev/null | tail -1)"
if [ -n "$NODE_BIN" ] && [ -x "$NODE_BIN/node" ]; then
  export PATH="$NODE_BIN:$PATH"
fi
export PATH="$PATH:/opt/homebrew/bin:/usr/local/bin"

PORT=5173
while true; do
  if ! lsof -ti tcp:$PORT >/dev/null 2>&1; then
    echo "[dev-runner] 端口 $PORT 空闲，启动 vite..."
    npm run dev
    echo "[dev-runner] vite 已退出，${PORT} 将在 5s 后重试..."
    sleep 5
  else
    sleep 30
  fi
done
