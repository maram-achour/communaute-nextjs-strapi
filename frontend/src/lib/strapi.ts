import type { Category, DiscussionDetail, DiscussionListItem, Paginated, Reply, SortOrder } from './types';

const BASE_URL = process.env.STRAPI_URL ?? 'http://localhost:1337';

export class StrapiError extends Error {
  constructor(public status: number, message: string, public fieldErrors: Record<string, string> = {}) {
    super(message);
  }
}

interface Options {
  method?: 'GET' | 'POST';
  token?: string;
  body?: unknown;
  revalidate?: number;
  tags?: string[];
}

async function strapi<T>(path: string, { method = 'GET', token, body, revalidate, tags }: Options = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      ...(token || method !== 'GET' || revalidate === undefined ? { cache: 'no-store' as const } : { next: { revalidate, tags } }),
    });
  } catch {
    throw new StrapiError(503, 'Le service communautaire est momentanément indisponible.');
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const fieldErrors: Record<string, string> = {};
    for (const e of json?.error?.details?.errors ?? []) {
      if (e.path?.[0] && !fieldErrors[e.path[0]]) fieldErrors[e.path[0]] = e.message;
    }
    throw new StrapiError(res.status, json?.error?.message ?? `Erreur ${res.status}`, fieldErrors);
  }
  return json as T;
}

export const api = {
  async getCategories(): Promise<Category[]> {
    const json = await strapi<{ data: Array<Category & { documentId: string }> }>(
      '/api/categories?sort=name:asc&pagination[pageSize]=100',
      { revalidate: 3600, tags: ['categories'] },
    );
    return json.data.map((c) => ({ id: c.documentId, name: c.name, slug: c.slug, description: c.description, color: c.color }));
  },

  getDiscussions(p: { page?: number; pageSize?: number; category?: string; sort?: SortOrder; search?: string }) {
    const qs = new URLSearchParams({
      'pagination[page]': String(p.page ?? 1),
      'pagination[pageSize]': String(p.pageSize ?? 10),
      sort: p.sort === 'oldest' ? 'createdAt:asc' : 'createdAt:desc',
    });
    if (p.category) qs.set('category', p.category);
    if (p.search) qs.set('search', p.search);
    return strapi<Paginated<DiscussionListItem>>(`/api/discussions?${qs}`, { revalidate: 30, tags: ['discussions'] });
  },

  async getDiscussion(slug: string): Promise<DiscussionDetail> {
    const json = await strapi<{ data: DiscussionDetail }>(`/api/discussions/${encodeURIComponent(slug)}`, {
      revalidate: 30, tags: ['discussions', `discussion:${slug}`],
    });
    return json.data;
  },

  async createDiscussion(token: string, data: { title: string; content: string; category: string; type: string }) {
    const json = await strapi<{ data: DiscussionDetail }>('/api/discussions', { method: 'POST', token, body: { data } });
    return json.data;
  },

  async createReply(token: string, slug: string, content: string) {
    const json = await strapi<{ data: Reply }>(`/api/discussions/${encodeURIComponent(slug)}/replies`, {
      method: 'POST', token, body: { data: { content } },
    });
    return json.data;
  },

  async login(identifier: string, password: string) {
    return strapi<{ jwt: string; user: { username: string } }>('/api/auth/local', { method: 'POST', body: { identifier, password } });
  },
};
