import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';

export default factories.createCoreController('api::reply.reply', ({ strapi }) => ({
  // POST /api/discussions/:slug/replies   body: { data: { content } }
  async create(ctx) {
    const user = ctx.state.user;
    if (!user) throw new errors.UnauthorizedError('Authentification requise pour répondre.');
    const reply = await (strapi.service('api::reply.reply') as any).createForDiscussion(user, ctx.params.slug, ctx.request.body?.data);
    ctx.status = 201;
    return { data: reply };
  },
}));
