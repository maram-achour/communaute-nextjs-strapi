import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

const clampInt = (value: unknown, fallback: number, min: number, max: number) => {
  const n = Number.parseInt(String(value ?? ''), 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

export default factories.createCoreController('api::discussion.discussion', ({ strapi }) => {
  const service = () => strapi.service('api::discussion.discussion') as any;

  return {
    async find(ctx) {
      const q = ctx.query as any;
      return service().list({
        page: clampInt(q.pagination?.page, 1, 1, 100000),
        pageSize: clampInt(q.pagination?.pageSize, 10, 1, 50),
        sort: q.sort === 'createdAt:asc' ? 'asc' : 'desc',
        category: typeof q.category === 'string' && q.category ? q.category : undefined,
        search: typeof q.search === 'string' && q.search.trim() ? q.search.trim().slice(0, 100) : undefined,
      });
    },

    async findOne(ctx) {
      const discussion = await service().findBySlug(ctx.params.slug);
      if (!discussion) throw new errors.NotFoundError('Discussion introuvable.');
      return { data: service().toDetail(discussion) };
    },

    async create(ctx) {
      const user = ctx.state.user;
      if (!user) throw new errors.UnauthorizedError('Authentification requise pour publier.');
      const created = await service().createForUser(user, ctx.request.body?.data);
      ctx.status = 201;
      return { data: created };
    },
  };
});
