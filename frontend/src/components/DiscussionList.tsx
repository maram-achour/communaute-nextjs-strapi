import type { DiscussionListItem } from '@/lib/types';
import { DiscussionCard } from './DiscussionCard';
import { EmptyState } from './EmptyState';

export function DiscussionList({ discussions }: { discussions: DiscussionListItem[] }) {
  if (!discussions.length) {
    return <EmptyState title="Aucune discussion" text="Aucune discussion ne correspond à ces critères. Soyez le premier à en lancer une !" />;
  }
  return <div className="card overflow-hidden">{discussions.map((d) => <DiscussionCard key={d.id} discussion={d} />)}</div>;
}
