import { validateDiscussionInput } from '@/lib/validation';

const ok = { title: 'Un titre assez long', content: 'Contenu', category: 'bourse', type: 'question' };

describe('validateDiscussionInput', () => {
  it('accepte une saisie valide', () => expect(validateDiscussionInput(ok)).toEqual({}));
  it('refuse un titre de 9 caractères, accepte 10', () => {
    expect(validateDiscussionInput({ ...ok, title: '123456789' }).title).toMatch(/10 caractères/);
    expect(validateDiscussionInput({ ...ok, title: '1234567890' }).title).toBeUndefined();
  });
  it('ignore les espaces pour la longueur du titre', () => {
    expect(validateDiscussionInput({ ...ok, title: '   abc   ' }).title).toBeDefined();
  });
  it('exige le contenu, la catégorie et un type valide', () => {
    const e = validateDiscussionInput({ title: ok.title, content: '  ', category: '', type: 'spam' });
    expect(Object.keys(e).sort()).toEqual(['category', 'content', 'type']);
  });
});
