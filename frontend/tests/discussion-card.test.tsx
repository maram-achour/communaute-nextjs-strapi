import { render, screen } from '@testing-library/react';
import { DiscussionCard } from '@/components/DiscussionCard';
import { DiscussionList } from '@/components/DiscussionList';
import type { DiscussionListItem } from '@/lib/types';

const now = new Date('2026-10-23T12:00:00Z');
const base: DiscussionListItem = {
  id: 'abc', slug: 'pea-ou-cto-1a2b3c', title: 'PEA ou compte-titres ?', excerpt: 'Je souhaite investir…', type: 'question',
  createdAt: '2026-10-23T09:00:00Z', author: { username: 'marie.l' }, category: { id: 'c1', name: 'Bourse & actions', slug: 'bourse', color: '#007aff' }, repliesCount: 3,
};

describe('<DiscussionCard />', () => {
  it('affiche titre, auteur, catégorie, nombre de réponses et date', () => {
    render(<DiscussionCard discussion={base} now={now} />);
    expect(screen.getByRole('link', { name: 'PEA ou compte-titres ?' })).toHaveAttribute('href', '/discussions/pea-ou-cto-1a2b3c');
    expect(screen.getByText('marie.l')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Bourse & actions' })).toHaveAttribute('href', '/?category=bourse');
    expect(screen.getByLabelText('3 réponses')).toBeInTheDocument();
    expect(screen.getByText(/il y a 3 heures/)).toBeInTheDocument();
  });

  it('gère le singulier et zéro réponse', () => {
    const { rerender } = render(<DiscussionCard discussion={{ ...base, repliesCount: 1 }} now={now} />);
    expect(screen.getByLabelText('1 réponse')).toBeInTheDocument();
    rerender(<DiscussionCard discussion={{ ...base, repliesCount: 0 }} now={now} />);
    expect(screen.getByLabelText('0 réponse')).toBeInTheDocument();
  });
});

describe('<DiscussionList />', () => {
  it('affiche toutes les discussions fournies par l’API', () => {
    render(<DiscussionList discussions={[base, { ...base, id: 'def', slug: 'autre', title: 'Autre sujet' }]} />);
    expect(screen.getAllByRole('article')).toHaveLength(2);
  });
  it('affiche un état vide quand il n’y a aucune discussion', () => {
    render(<DiscussionList discussions={[]} />);
    expect(screen.getByText('Aucune discussion')).toBeInTheDocument();
  });
});
