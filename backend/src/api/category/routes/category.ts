import { factories } from '@strapi/strapi';
// Seule la lecture est exposée : les catégories sont gérées depuis l'admin Strapi.
export default factories.createCoreRouter('api::category.category', { only: ['find'] });
