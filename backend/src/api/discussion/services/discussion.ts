import { factories } from '@strapi/strapi';
import { randomBytes } from 'crypto';
import { slugify, unknownCategory, validateDiscussionInput } from '../../../utils/rules';

const UID = 'api::discussion.discussion';

// on n'expose jamais l'email ni les champs internes du User
const LIST_POPULATE = {
  author: { fields: ['username'] },
  category: { fields: ['name', 'slug', 'color'] },
  replies: { count: true },
} as const;

const DETAIL_POPULATE = {
  author: { fields: ['username'] },
  category: { fields: ['name', 'slug', 'color'] },
  replies: { sort: ['createdAt:asc'], populate: { author: { fields: ['username'] } } },
} as const;

const excerpt = (text: string, max = 220) => {
  const flat = text.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max).trimEnd()}…` : flat;
};

const toAuthor = (u: any) => ({ username: u?.username ?? 'Membre supprimé' });
const toCategory = (c: any) => (c ? { id: c.documentId, name: c.name, slug: c.slug, color: c.color } : null);

export default factories.createCoreService(UID, ({ strapi }) => ({
  toListItem(d: any) {
    return {
      id: d.documentId,
      slug: d.slug,
      title: d.title,
      excerpt: excerpt(d.content),
      type: d.type,
      createdAt: d.createdAt,
      author: toAuthor(d.author),
      category: toCategory(d.category),
      repliesCount: d.replies?.count ?? 0,
    };
  },

  toDetail(d: any) {
    const replies = Array.isArray(d.replies) ? d.replies : [];
    return {
      id: d.documentId,
      slug: d.slug,
      title: d.title,
      content: d.content,
      type: d.type,
      createdAt: d.createdAt,
      author: toAuthor(d.author),
      category: toCategory(d.category),
      repliesCount: replies.length,
      replies: replies.map((r: any) => ({
        id: r.documentId,
        content: r.content,
        createdAt: r.createdAt,
        author: toAuthor(r.author),
      })),
    };
  },

  async list(opts: { page: number; pageSize: number; sort: 'asc' | 'desc'; category?: string; search?: string }) {
    const { page, pageSize, sort, category, search } = opts;
    const filters: Record<string, unknown> = {};
    if (category) filters.category = { slug: category };
    if (search) filters.$or = [{ title: { $containsi: search } }, { content: { $containsi: search } }];

    const [rows, total] = await Promise.all([
      strapi.documents(UID).findMany({
        filters: filters as any,
        sort: [`createdAt:${sort}`, `id:${sort}`],
        start: (page - 1) * pageSize,
        limit: pageSize,
        populate: LIST_POPULATE as any,
      }),
      strapi.documents(UID).count({ filters: filters as any }),
    ]);

    return {
      data: rows.map((d: any) => this.toListItem(d)),
      meta: { pagination: { page, pageSize, pageCount: Math.max(1, Math.ceil(total / pageSize)), total } },
    };
  },

  async findBySlug(slug: string) {
    return strapi.documents(UID).findFirst({ filters: { slug }, populate: DETAIL_POPULATE as any });
  },

  async uniqueSlug(title: string) {
    const base = slugify(title) || 'discussion';
    for (let i = 0; i < 5; i++) {
      const candidate = `${base}-${randomBytes(3).toString('hex')}`;
      const clash = await strapi.documents(UID).findFirst({ filters: { slug: candidate }, fields: ['slug'] });
      if (!clash) return candidate;
    }
    return `${base}-${Date.now().toString(36)}`;
  },

  async createForUser(user: { documentId: string }, input: unknown) {
    const data = validateDiscussionInput(input);

    const category = await strapi.documents('api::category.category').findFirst({ filters: { slug: data.category } });
    if (!category) unknownCategory();

    const created = await strapi.documents(UID).create({
      data: {
        title: data.title,
        content: data.content,
        type: data.type,
        slug: await this.uniqueSlug(data.title),
        author: user.documentId,
        category: category!.documentId,
      } as any,
      populate: DETAIL_POPULATE as any,
    });
    return this.toDetail(created);
  },
}));
