import Link from 'next/link';
import type { SortOrder } from '@/lib/types';

export function SortTabs({ sort, category, search }: { sort: SortOrder; category?: string; search?: string }) {
  const href = (s: SortOrder) => {
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (search) qs.set('search', search);
    if (s !== 'newest') qs.set('sort', s);
    return `/${qs.size ? `?${qs}` : ''}`;
  };
  const tab = (on: boolean) => `rounded-md px-3 py-1 text-[13px] ${on ? 'bg-surface font-semibold shadow-sm' : 'text-ink-2'}`;
  return (
    <div role="group" aria-label="Trier par date de publication" className="inline-flex rounded-[9px] bg-black/5 p-0.5">
      <Link href={href('newest')} className={tab(sort === 'newest')} aria-current={sort === 'newest'}>Plus récentes</Link>
      <Link href={href('oldest')} className={tab(sort === 'oldest')} aria-current={sort === 'oldest'}>Plus anciennes</Link>
    </div>
  );
}
