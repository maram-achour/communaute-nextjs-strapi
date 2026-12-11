import { api, createCategory, createUser, startStrapi, stopStrapi } from './helpers';

const validDiscussion = { title: 'Comment choisir un ETF World ?', content: 'Je cherche un ETF peu cher et éligible au PEA.', type: 'question', category: 'bourse' };

let alice: Awaited<ReturnType<typeof createUser>>;
let bob: Awaited<ReturnType<typeof createUser>>;

beforeAll(async () => {
  await startStrapi();
  await createCategory('bourse', 'Bourse');
  alice = await createUser('alice');
  bob = await createUser('bob');
});
afterAll(stopStrapi);

const post = (jwt: string | null, data: unknown) => {
  const req = api().post('/api/discussions');
  return (jwt ? req.set('Authorization', `Bearer ${jwt}`) : req).send({ data });
};

describe('Validation d’une discussion (côté Strapi)', () => {
  it('refuse un titre de moins de 10 caractères', async () => {
    const res = await post(alice.jwt, { ...validDiscussion, title: 'Court' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.errors[0].path).toEqual(['title']);
  });

  it('respecte la limite exacte : 9 caractères refusés, 10 acceptés', async () => {
    expect((await post(alice.jwt, { ...validDiscussion, title: '123456789' })).status).toBe(400);
    expect((await post(alice.jwt, { ...validDiscussion, title: '1234567890' })).status).toBe(201);
  });

  it('refuse un contenu vide', async () => {
    const res = await post(alice.jwt, { ...validDiscussion, content: '   ' });
    expect(res.status).toBe(400);
    expect(res.body.error.details.errors.some((e: any) => e.path[0] === 'content')).toBe(true);
  });

  it('refuse un type inconnu et une catégorie inexistante', async () => {
    expect((await post(alice.jwt, { ...validDiscussion, type: 'spam' })).status).toBe(400);
    expect((await post(alice.jwt, { ...validDiscussion, category: 'nope' })).status).toBe(400);
  });

  it('crée la discussion avec un slug propre', async () => {
    const res = await post(alice.jwt, validDiscussion);
    expect(res.status).toBe(201);
    expect(res.body.data.slug).toMatch(/^comment-choisir-un-etf-world-[a-z0-9]+$/);
    expect(res.body.data.author.username).toBe('alice');
  });
});

describe('Publication non authentifiée', () => {
  it('refuse la création d’une discussion', async () => {
    expect([401, 403]).toContain((await post(null, validDiscussion)).status);
  });

  it('refuse la création d’une réponse', async () => {
    const res = await api().post('/api/discussions/n-importe-quoi/replies').send({ data: { content: 'Hello' } });
    expect([401, 403]).toContain(res.status);
  });
});

describe('Protection contre l’usurpation d’auteur', () => {
  it('ignore le champ author envoyé pour une discussion', async () => {
    const res = await post(alice.jwt, { ...validDiscussion, author: bob.user.id, authorId: bob.user.documentId });
    expect(res.status).toBe(201);
    expect(res.body.data.author.username).toBe('alice');
  });

  it('ignore le champ author envoyé pour une réponse', async () => {
    const d = await post(alice.jwt, validDiscussion);
    const res = await api()
      .post(`/api/discussions/${d.body.data.slug}/replies`)
      .set('Authorization', `Bearer ${bob.jwt}`)
      .send({ data: { content: 'Ma réponse', author: alice.user.id } });
    expect(res.status).toBe(201);
    expect(res.body.data.author.username).toBe('bob');
  });

  it('n’expose pas les routes de modification / suppression', async () => {
    const d = await post(alice.jwt, validDiscussion);
    const res = await api().delete(`/api/discussions/${d.body.data.slug}`).set('Authorization', `Bearer ${bob.jwt}`);
    expect([404, 405]).toContain(res.status);
  });
});

describe('Lecture publique des discussions', () => {
  it('liste paginée, triée, sans données privées de l’auteur', async () => {
    const res = await api().get('/api/discussions?pagination[page]=1&pagination[pageSize]=2&sort=createdAt:desc');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeLessThanOrEqual(2);
    expect(res.body.meta.pagination).toMatchObject({ page: 1, pageSize: 2 });
    const first = res.body.data[0];
    expect(first).toEqual(expect.objectContaining({ title: expect.any(String), repliesCount: expect.any(Number) }));
    expect(JSON.stringify(res.body)).not.toContain('@test.local'); // aucun e-mail
  });

  it('filtre par catégorie et renvoie 404 pour un slug inconnu', async () => {
    const res = await api().get('/api/discussions?category=bourse');
    expect(res.body.data.every((d: any) => d.category.slug === 'bourse')).toBe(true);
    expect((await api().get('/api/discussions/inconnu')).status).toBe(404);
  });

  it('le détail contient les réponses avec leur auteur', async () => {
    const d = await post(alice.jwt, validDiscussion);
    await api().post(`/api/discussions/${d.body.data.slug}/replies`).set('Authorization', `Bearer ${bob.jwt}`).send({ data: { content: 'Réponse de Bob' } });
    const res = await api().get(`/api/discussions/${d.body.data.slug}`);
    expect(res.status).toBe(200);
    expect(res.body.data.replies).toHaveLength(1);
    expect(res.body.data.replies[0].author.username).toBe('bob');
  });
});
