import Link from 'next/link';
import { CategoryNav } from '@/components/CategoryNav';
import { DiscussionList } from '@/components/DiscussionList';
import { Pagination } from '@/components/Pagination';
import { SortTabs } from '@/components/SortTabs';
import { api } from '@/lib/strapi';
import type { SortOrder } from '@/lib/types';

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;

export default async function HomePage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const category = first(sp.category);
  const search = first(sp.search)?.slice(0, 100);
  const sort: SortOrder = first(sp.sort) === 'oldest' ? 'oldest' : 'newest';
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? '1', 10) || 1);

  // Appels parallèles : catégories (cache long) + discussions (cache court, invalidé par tag).
  const [categories, result] = await Promise.all([api.getCategories(), api.getDiscussions({ page, category, sort, search })]);
  const active = categories.find((c) => c.slug === category);

  const hrefFor = (p: number) => {
    const qs = new URLSearchParams();
    if (category) qs.set('category', category);
    if (search) qs.set('search', search);
    if (sort !== 'newest') qs.set('sort', sort);
    if (p > 1) qs.set('page', String(p));
    return `/${qs.size ? `?${qs}` : ''}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[230px_minmax(0,1fr)_290px]">
      <CategoryNav categories={categories} active={category} sort={sort} />

      <section className="min-w-0 space-y-4">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-[28px] leading-tight font-bold tracking-tight">{active?.name ?? 'Toutes les discussions'}</h1>
            <p className="mt-1 text-sm text-ink-3">
              {search ? `Résultats pour « ${search} »` : (active?.description ?? 'Posez vos questions et partagez votre expérience avec les lecteurs du Revenu.')}
            </p>
          </div>
          <SortTabs sort={sort} category={category} search={search} />
        </header>
        <DiscussionList discussions={result.data} />
        <Pagination pagination={result.meta.pagination} hrefFor={hrefFor} />
      </section>

      <aside className="space-y-4">
        <section className="card p-5">
          <h2 className="text-sm font-semibold">Une question ? Un avis à partager ?</h2>
          <p className="mt-1 text-sm text-ink-3">Les lecteurs du Revenu vous répondent, avec la participation de la rédaction.</p>
          <Link href={`/discussions/new${category ? `?category=${category}` : ''}`} className="btn btn-primary mt-3 w-full">Publier dans {active ? 'cet espace' : 'la communauté'}</Link>
        </section>
        <section className="card p-5 text-sm">
          <h2 className="font-semibold">{result.meta.pagination.total} discussion{result.meta.pagination.total > 1 ? 's' : ''}</h2>
          <p className="mt-1 text-ink-3">Les échanges restent courtois et utiles. Aucun conseil personnalisé en investissement n’est délivré ici.</p>
        </section>
      </aside>
    </div>
  );
}
