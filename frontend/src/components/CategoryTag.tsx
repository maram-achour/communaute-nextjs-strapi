import Link from 'next/link';
import type { CategoryRef } from '@/lib/types';

export function CategoryTag({ category }: { category: CategoryRef }) {
  const color = category.color ?? '#6e6e73';
  return (
    <Link href={`/?category=${category.slug}`} className="tag relative z-10 hover:underline" style={{ color, background: `color-mix(in srgb, ${color} 12%, white)` }}>
      {category.name}
    </Link>
  );
}

export function TypeTag({ type }: { type: 'question' | 'discussion' }) {
  return <span className="tag bg-black/5 text-ink-2">{type === 'question' ? 'Question' : 'Discussion'}</span>;
}
