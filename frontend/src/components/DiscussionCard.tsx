import Link from 'next/link';
import { formatFullDate, formatRelativeDate, pluralReplies } from '@/lib/format';
import type { DiscussionListItem } from '@/lib/types';
import { Avatar } from './Avatar';
import { CategoryTag, TypeTag } from './CategoryTag';

export function DiscussionCard({ discussion: d, now }: { discussion: DiscussionListItem; now?: Date }) {
  const n = d.repliesCount;
  return (
    <article className="relative grid grid-cols-[62px_minmax(0,1fr)] gap-4 border-t border-line px-[18px] py-4 transition first:border-t-0 hover:bg-surface-2/70">
      <div
        aria-label={pluralReplies(n)}
        className={`flex h-[58px] w-[62px] flex-col items-center justify-center rounded-[9px] border leading-tight ${n ? 'border-line text-ink-2' : 'border-dashed border-brand text-brand'}`}
      >
        <b className="text-[19px] font-semibold tabular-nums">{n}</b>
        <span className="text-[10.5px]">{n > 1 ? 'réponses' : 'réponse'}</span>
      </div>
      <div className="min-w-0">
        <div className="mb-1 flex flex-wrap items-center gap-2 text-xs">
          {d.category && <CategoryTag category={d.category} />}
          <TypeTag type={d.type} />
        </div>
        <h3 className="font-display text-[18.5px] leading-snug font-bold tracking-tight">
          {/* Lien étiré : toute la carte est cliquable, sans imbriquer de liens */}
          <Link href={`/discussions/${d.slug}`} className="after:absolute after:inset-0">{d.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-ink-2">{d.excerpt}</p>
        <div className="mt-2.5 flex items-center gap-2 text-[13px] text-ink-3">
          <Avatar name={d.author.username} />
          <b className="font-semibold text-ink-2">{d.author.username}</b>
          <time dateTime={d.createdAt} title={formatFullDate(d.createdAt)}>· {formatRelativeDate(d.createdAt, now)}</time>
        </div>
      </div>
    </article>
  );
}
