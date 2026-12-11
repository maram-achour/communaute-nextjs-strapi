import Link from 'next/link';
import type { Category } from '@/lib/types';

/** Barre latérale sur desktop, défilement horizontal sur mobile (comme la maquette). */
export function CategoryNav({ categories, active, sort }: { categories: Category[]; active?: string; sort: string }) {
  const href = (slug?: string) => {
    const qs = new URLSearchParams();
    if (slug) qs.set('category', slug);
    if (sort !== 'newest') qs.set('sort', sort);
    return `/${qs.size ? `?${qs}` : ''}`;
  };
  const item = (on: boolean) =>
    `flex shrink-0 items-center gap-2.5 rounded-[9px] px-2.5 py-1.5 text-sm font-medium whitespace-nowrap ${on ? 'bg-black/[.08] font-semibold text-ink' : 'text-ink-2 hover:bg-black/5'}`;

  return (
    <nav aria-label="Espaces de discussion" className="-mx-4 flex gap-1 overflow-x-auto px-4 lg:sticky lg:top-[86px] lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0">
      <Link href={href()} className={item(!active)} aria-current={!active ? 'page' : undefined}>Toutes les discussions</Link>
      {categories.map((c) => (
        <Link key={c.id} href={href(c.slug)} className={item(active === c.slug)} aria-current={active === c.slug ? 'page' : undefined}>
          <span className="size-2 rounded-full" style={{ background: c.color }} aria-hidden />
          {c.name}
        </Link>
      ))}
    </nav>
  );
}
