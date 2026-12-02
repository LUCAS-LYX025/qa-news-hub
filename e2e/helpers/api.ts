import type { APIRequestContext } from "@playwright/test";

export const API_PREFIX = "/api/v1/qa-news";

export interface Article {
  id: string;
  title: string;
  author: string;
  source_name: string;
  source_url: string | null;
  category: string;
  tags: string[];
  summary: string;
  content: string;
  content_md?: string;
  quality_score?: number | null;
  versions?: Version[];
  active_version?: string | null;
  view_count?: number;
}

export interface Version {
  id: string;
  title: string;
  content: string;
  type: "ai" | "manual";
}

export interface Subscription {
  id: string;
  url: string;
  name: string;
  enabled: boolean;
  min_quality: number;
}

/**
 * 直接用 HTTP 访问被测 API：用于数据准备 / 清理，以及接口契约断言。
 * 不走 UI，保证用例聚焦在「被测行为」而不是铺数据的过程。
 */
export type Tracker = { articleIds: string[]; subscriptionUrls: string[] };

export class Api {
  /**
   * @param tracker 用例级数据登记表，fixture 会在用例结束后据此清理，
   *                即使断言失败提前退出也不会污染下一次运行。
   */
  constructor(private readonly request: APIRequestContext, private readonly tracker?: Tracker) {}

  private async call<T>(method: string, path: string, data?: unknown): Promise<{ status: number; body: any }> {
    const res = await this.request.fetch(`${API_PREFIX}${path}`, {
      method,
      data: data as any,
      headers: { "Content-Type": "application/json" },
    });
    let body: any = null;
    const text = await res.text();
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = text;
    }
    return { status: res.status(), body };
  }

  /** 只关心成功结果时使用；失败会带上状态码与响应体，便于定位 */
  private async entity<T>(method: string, path: string, data?: unknown): Promise<T> {
    const { status, body } = await this.call<any>(method, path, data);
    if (status >= 400) {
      throw new Error(`${method} ${path} 失败: ${status} ${JSON.stringify(body)}`);
    }
    return body?.entity as T;
  }

  listArticles(query = ""): Promise<{ items: Article[]; total: number; page: number; page_size: number }> {
    return this.entity("GET", `/articles${query}`);
  }

  rawListArticles(query = "") {
    return this.call("GET", `/articles${query}`);
  }

  async createArticle(payload: Record<string, unknown>): Promise<Article> {
    const article = await this.entity<Article>("POST", "/articles", payload);
    this.tracker?.articleIds.push(article.id);
    return article;
  }

  getArticle(id: string): Promise<Article> {
    return this.entity("GET", `/articles/${id}`);
  }

  deleteArticle(id: string): Promise<void> {
    return this.entity("DELETE", `/articles/${id}`);
  }

  crawl(url: string, extra: Record<string, unknown> = {}) {
    return this.call("POST", "/articles/crawl", { url, ...extra });
  }

  crawlBatch(urls: string[], extra: Record<string, unknown> = {}) {
    return this.call("POST", "/articles/crawl-batch", { urls, ...extra });
  }

  rewrite(id: string, payload: Record<string, unknown> = {}): Promise<Version> {
    return this.entity("POST", `/articles/${id}/rewrite`, payload);
  }

  getAttribution(id: string): Promise<{ attribution: Record<string, any>; snippet: string }> {
    return this.entity("GET", `/articles/${id}/attribution`);
  }

  saveAttribution(id: string, payload: Record<string, unknown>) {
    return this.call("POST", `/articles/${id}/attribution`, payload);
  }

  listSubscriptions(): Promise<Subscription[]> {
    return this.entity("GET", "/subscriptions");
  }

  async createSubscription(payload: Record<string, unknown>) {
    const result = await this.call("POST", "/subscriptions", payload);
    const url = result.body?.entity?.url;
    if (url) this.tracker?.subscriptionUrls.push(url);
    return result;
  }

  deleteSubscription(id: string): Promise<void> {
    return this.entity("DELETE", `/subscriptions/${id}`);
  }

  stats() {
    return this.call("GET", "/stats");
  }

  /**
   * 清掉本次用例产生的数据，保证用例可重复执行。
   * 订阅源按 URL 前缀（夹具站点）识别，避免误删其它数据。
   */
  async cleanup(options: { articleIds?: string[]; subscriptionUrls?: string[] } = {}) {
    for (const id of options.articleIds || []) {
      await this.deleteArticle(id).catch(() => {});
    }
    if (options.subscriptionUrls?.length) {
      const subs = await this.listSubscriptions().catch(() => [] as Subscription[]);
      for (const sub of subs) {
        if (options.subscriptionUrls.includes(sub.url)) {
          await this.deleteSubscription(sub.id).catch(() => {});
        }
      }
    }
  }

  /** 清掉某个来源（夹具站点）抓进来的所有文章，避免用例之间互相污染 */
  async purgeBySourcePrefix(prefix: string) {
    const { items } = await this.listArticles("?page_size=100");
    for (const article of items) {
      if (article.source_url?.startsWith(prefix)) {
        await this.deleteArticle(article.id).catch(() => {});
      }
    }
  }
}
