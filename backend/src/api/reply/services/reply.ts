import { factories } from '@strapi/strapi';
import { errors } from '@strapi/utils';
import { validateReplyInput } from '../../../utils/rules';

export default factories.createCoreService('api::reply.reply', ({ strapi }) => ({
  /** L'auteur est l'utilisateur authentifié ; la discussion est résolue par son slug (URL). */
  async createForDiscussion(user: { documentId: string }, slug: string, input: unknown) {
    const { content } = validateReplyInput(input);

    const discussion = await strapi.documents('api::discussion.discussion').findFirst({ filters: { slug }, fields: ['slug'] });
    if (!discussion) throw new errors.NotFoundError('Discussion introuvable.');

    const reply: any = await strapi.documents('api::reply.reply').create({
      data: { content, author: user.documentId, discussion: discussion.documentId } as any,
      populate: { author: { fields: ['username'] } } as any,
    });

    return {
      id: reply.documentId,
      content: reply.content,
      createdAt: reply.createdAt,
      author: { username: reply.author?.username ?? 'Membre supprimé' },
    };
  },
}));
