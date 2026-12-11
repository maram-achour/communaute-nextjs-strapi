import type { Core } from '@strapi/strapi';
import { setupPermissions } from './seed/permissions';
import { seedDemoData } from './seed/demo-data';

export default {
  register() {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    await setupPermissions(strapi);
    if (process.env.SEED_DEMO_DATA === 'true') await seedDemoData(strapi);
  },
};
