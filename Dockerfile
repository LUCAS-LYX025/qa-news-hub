# ---------- 阶段 1：构建前端 ----------
FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json* ./
RUN npm install
COPY . .
RUN npm run build

# ---------- 阶段 2：生产运行 ----------
FROM node:22-alpine AS runtime
WORKDIR /app
ENV NODE_ENV=production \
    PORT=8787 \
    DISABLE_FREE_TRANSLATE=1 \
    TZ=Asia/Shanghai

# 仅安装生产依赖（cheerio 已归入 dependencies，抓取功能可用）
COPY package.json package-lock.json* ./
RUN npm install --omit=dev && npm cache clean --force

# 复制构建产物与后端源码
COPY --from=build /app/dist ./dist
COPY server ./server

EXPOSE 8787
VOLUME ["/app/server/data"]

HEALTHCHECK --interval=30s --timeout=3s --start-period=10s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+process.env.PORT+'/api/v1/qa-news/features',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

CMD ["npm", "start"]
