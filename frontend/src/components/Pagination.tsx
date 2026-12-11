import Link from 'next/link';
import type { Pagination as P } from '@/lib/types';

export function Pagination({ pagination, hrefFor }: { pagination: P; hrefFor: (page: number) => string }) {
  const { page, pageCount, total } = pagination;
  if (pageCount <= 1) return null;
  return (
    <nav aria-label="Pagination" className="mt-4 flex items-center justify-between text-sm">
      {page > 1 ? <Link className="btn btn-secondary" href={hrefFor(page - 1)}>← Précédent</Link> : <span />}
      <span className="text-ink-3">Page {page} / {pageCount} · {total} discussions</span>
      {page < pageCount ? <Link className="btn btn-secondary" href={hrefFor(page + 1)}>Suivant →</Link> : <span />}
    </nav>
  );
}
