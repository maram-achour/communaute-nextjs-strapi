import type { Core } from '@strapi/strapi';

export const DEMO_PASSWORD = 'Demo1234!';

const CATEGORIES = [
  ['bourse', 'Bourse & actions', 'Actions, ETF, PEA, compte-titres : stratégies et retours d’expérience.', '#007aff'],
  ['economie', 'Économie', 'Conjoncture, taux, inflation, emploi : l’actualité économique.', '#3d5a80'],
  ['epargne', 'Épargne & placements', 'Livrets, fonds euros, obligations, comptes à terme.', '#34c759'],
  ['assurance-vie', 'Assurance-vie', 'Choisir son contrat, arbitrer, transmettre.', '#30b0c7'],
  ['immobilier', 'Immobilier & SCPI', 'Résidence principale, locatif, SCPI, crédit immobilier.', '#ff9500'],
  ['impots', 'Impôts & fiscalité', 'Déclaration, niches fiscales, IFI : payer le juste impôt.', '#5856d6'],
  ['retraite', 'Retraite', 'PER, rachat de trimestres, cumul emploi-retraite.', '#ff2d55'],
  ['transmission', 'Famille & transmission', 'Donation, succession, protection du conjoint.', '#af52de'],
  ['alternatifs', 'Or, cryptos & alternatifs', 'Or physique, cryptoactifs, forêts, private equity.', '#00c7be'],
  ['budget', 'Budget & conso', 'Banques, crédits, assurances, bons plans.', '#8e8e93'],
  ['cafe', 'Le Café du Revenu', 'Présentations, discussions libres, idées pour la rédaction.', '#a2845e'],
] as const;

const USERS = ['marie.l', 'thomas.b', 'sophie.d', 'karim.m', 'redaction'] as const;

// [auteur, catégorie, type, titre, contenu, âge en heures, [[auteur, réponse, âge en heures], …]]
const DISCUSSIONS: Array<[string, string, 'question' | 'discussion', string, string, number, Array<[string, string, number]>]> = [
  ['marie.l', 'bourse', 'question', 'PEA ou compte-titres pour débuter avec 10 000 € ?', 'Je souhaite investir 10 000 € sur un horizon de 15 ans, plutôt via des ETF World. Dois-je ouvrir un PEA ou un compte-titres ordinaire ? Quels sont les pièges à éviter ?', 3, [
    ['thomas.b', 'PEA sans hésiter si l’horizon est long : après 5 ans, seuls les prélèvements sociaux s’appliquent. Vérifie juste l’éligibilité de l’ETF.', 2],
    ['redaction', 'Pensez aussi aux frais de courtage et d’enveloppe : ils pèsent lourd sur 15 ans. Notre comparatif des courtiers est à jour.', 1],
  ]],
  ['thomas.b', 'epargne', 'discussion', 'Livret A à 2,4 % : encore intéressant en 2026 ?', 'Avec la baisse des taux, le Livret A reste-t-il pertinent pour l’épargne de précaution, ou vaut-il mieux basculer vers un fonds euros ?', 8, [
    ['sophie.d', 'Pour la précaution, oui : disponibilité immédiate et défiscalisation. Le fonds euros sert à un autre objectif.', 6],
  ]],
  ['sophie.d', 'assurance-vie', 'question', 'Quel fonds euros choisir pour un contrat ouvert récemment ?', 'Mon conseiller me propose un fonds euros à 2,6 % avec des frais de gestion de 0,8 %. Est-ce compétitif ?', 26, []],
  ['karim.m', 'immobilier', 'discussion', 'SCPI de rendement : quels retours d’expérience sur 5 ans ?', 'Je songe à investir dans des SCPI via mon assurance-vie. Qui a du recul sur la distribution réelle et la baisse des prix de part ?', 30, [
    ['marie.l', 'Attention à la différence entre taux de distribution et rendement total, avec la variation du prix de part.', 28],
    ['thomas.b', 'En assurance-vie, les frais en plus des frais de la SCPI méritent un calcul précis.', 27],
    ['karim.m', 'Merci à tous, je vais comparer avec une détention en direct.', 25],
  ]],
  ['marie.l', 'impots', 'question', 'Déclaration de revenus : comment déclarer des dividendes étrangers ?', 'J’ai perçu des dividendes d’actions américaines sur un compte-titres. Quelles cases remplir et que faire du formulaire W-8BEN ?', 50, [
    ['redaction', 'Les dividendes étrangers se déclarent en 2DC ; le crédit d’impôt éventuel figure en 2AB selon la convention fiscale.', 48],
  ]],
  ['karim.m', 'retraite', 'discussion', 'PER individuel : déduction ou pas selon sa tranche ?', 'À partir de quelle tranche marginale d’imposition le PER devient-il vraiment intéressant avec déduction ?', 72, []],
  ['sophie.d', 'alternatifs', 'discussion', 'Or physique : quelle part dans un portefeuille diversifié ?', 'Entre 5 et 10 % selon les conseils lus. Quelle est votre allocation et quel support utilisez-vous ?', 96, [
    ['thomas.b', 'Environ 5 % via un ETC adossé à l’or physique, plus simple à arbitrer que des pièces.', 90],
  ]],
  ['redaction', 'cafe', 'discussion', 'Bienvenue dans la communauté du Revenu !', 'Présentez-vous, posez vos questions et partagez votre expérience. Pensez à lire la charte avant votre première publication.', 200, []],
];

export async function seedDemoData(strapi: Core.Strapi) {
  const already = await strapi.documents('api::category.category').count({});
  if (already > 0) {
    strapi.log.info('[seed] données déjà présentes — rien à faire');
    return;
  }
  strapi.log.info('[seed] création des données de démonstration…');

  const categories: Record<string, string> = {};
  for (const [slug, name, description, color] of CATEGORIES) {
    const c = await strapi.documents('api::category.category').create({ data: { name, slug, description, color } });
    categories[slug] = c.documentId;
  }

  const role = await strapi.db.query('plugin::users-permissions.role').findOne({ where: { type: 'authenticated' } });
  const users: Record<string, string> = {};
  for (const username of USERS) {
    const u: any = await strapi.plugin('users-permissions').service('user').add({
      username, email: `${username}@demo.lerevenu.test`, password: DEMO_PASSWORD,
      provider: 'local', confirmed: true, blocked: false, role: role.id,
    });
    users[username] = u.documentId;
  }

  const hoursAgo = (h: number) => new Date(Date.now() - h * 3600_000);
  const backdate = (uid: any, id: number, h: number) =>
    strapi.db.query(uid).update({ where: { id }, data: { createdAt: hoursAgo(h) } });

  for (const [author, category, type, title, content, age, replies] of DISCUSSIONS) {
    const slug = `${title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60)}`;
    const d: any = await strapi.documents('api::discussion.discussion').create({
      data: { title, content, type, slug, author: users[author], category: categories[category] } as any,
    });
    await backdate('api::discussion.discussion', d.id, age);
    for (const [rAuthor, rContent, rAge] of replies) {
      const r: any = await strapi.documents('api::reply.reply').create({
        data: { content: rContent, author: users[rAuthor], discussion: d.documentId } as any,
      });
      await backdate('api::reply.reply', r.id, rAge);
    }
  }
  strapi.log.info(`[seed] terminé — comptes : ${USERS.join(', ')} / mot de passe « ${DEMO_PASSWORD} »`);
}
