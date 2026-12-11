import type { Core } from '@strapi/strapi';

const READ = [
  'api::category.category.find',
  'api::discussion.discussion.find',
  'api::discussion.discussion.findOne',
];
const WRITE = ['api::discussion.discussion.create', 'api::reply.reply.create'];

export async function setupPermissions(strapi: Core.Strapi) {
  await grant(strapi, 'public', READ);
  await grant(strapi, 'authenticated', [...READ, ...WRITE]);
}

async function grant(strapi: Core.Strapi, roleType: string, actions: string[]) {
  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: roleType } });
  if (!role) {
    strapi.log.warn(`[permissions] rôle « ${roleType} » introuvable`);
    return;
  }
  for (const action of actions) {
    const exists = await strapi.db.query('plugin::users-permissions.permission').findOne({ where: { action, role: role.id } });
    if (!exists) await strapi.db.query('plugin::users-permissions.permission').create({ data: { action, role: role.id } });
  }
}
