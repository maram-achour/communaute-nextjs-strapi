import { beforeEach, vi } from 'vitest';

vi.mock('next/cache', () => ({ revalidateTag: vi.fn(), revalidatePath: vi.fn() }));
vi.mock('next/navigation', () => ({ redirect: vi.fn((url: string) => { throw new Error(`NEXT_REDIRECT:${url}`); }) }));
vi.mock('@/lib/session', () => ({ getSession: vi.fn(), setSession: vi.fn(), clearSession: vi.fn() }));
vi.mock('@/lib/strapi', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/strapi')>();
  return { ...actual, api: { createDiscussion: vi.fn(), createReply: vi.fn(), login: vi.fn() } };
});

import { createDiscussionAction, createReplyAction } from '@/app/actions';
import { clearSession, getSession } from '@/lib/session';
import { api, StrapiError } from '@/lib/strapi';

const form = (o: Record<string, string>) => Object.entries(o).reduce((fd, [k, v]) => (fd.set(k, v), fd), new FormData());
const valid = { title: 'Un titre assez long', content: 'Contenu', category: 'bourse', type: 'question' };

beforeEach(() => { vi.clearAllMocks(); vi.mocked(getSession).mockResolvedValue({ jwt: 'jwt', username: 'marie.l' }); });

describe('createDiscussionAction', () => {
  it('renvoie les erreurs de validation sans appeler Strapi', async () => {
    const state = await createDiscussionAction({}, form({ ...valid, title: 'court', content: '' }));
    expect(state.errors).toMatchObject({ title: expect.any(String), content: expect.any(String) });
    expect(state.values?.title).toBe('court'); // la saisie est conservée
    expect(api.createDiscussion).not.toHaveBeenCalled();
  });

  it('refuse la publication sans session', async () => {
    vi.mocked(getSession).mockResolvedValue(null);
    const state = await createDiscussionAction({}, form(valid));
    expect(state.errors?.form).toMatch(/Connectez-vous/);
    expect(api.createDiscussion).not.toHaveBeenCalled();
  });

  it('affiche les erreurs de validation renvoyées par Strapi', async () => {
    vi.mocked(api.createDiscussion).mockRejectedValue(new StrapiError(400, 'invalid', { category: 'Cette catégorie n’existe pas.' }));
    const state = await createDiscussionAction({}, form(valid));
    expect(state.errors?.category).toBe('Cette catégorie n’existe pas.');
  });

  it('purge la session quand Strapi répond 401/403', async () => {
    vi.mocked(api.createDiscussion).mockRejectedValue(new StrapiError(403, 'Forbidden'));
    const state = await createDiscussionAction({}, form(valid));
    expect(clearSession).toHaveBeenCalled();
    expect(state.errors?.form).toMatch(/session/);
  });

  it('redirige vers la nouvelle discussion après création', async () => {
    vi.mocked(api.createDiscussion).mockResolvedValue({ slug: 'un-titre-assez-long-abc123' } as never);
    await expect(createDiscussionAction({}, form(valid))).rejects.toThrow('NEXT_REDIRECT:/discussions/un-titre-assez-long-abc123');
    expect(api.createDiscussion).toHaveBeenCalledWith('jwt', expect.objectContaining({ title: valid.title }));
  });
});

describe('createReplyAction', () => {
  it('refuse une réponse vide', async () => {
    const state = await createReplyAction('slug', {}, form({ content: '  ' }));
    expect(state.errors?.content).toBeDefined();
    expect(api.createReply).not.toHaveBeenCalled();
  });
  it('publie la réponse pour l’utilisateur connecté', async () => {
    vi.mocked(api.createReply).mockResolvedValue({} as never);
    expect((await createReplyAction('slug', {}, form({ content: 'Ma réponse' }))).ok).toBe(true);
    expect(api.createReply).toHaveBeenCalledWith('jwt', 'slug', 'Ma réponse');
  });
});
