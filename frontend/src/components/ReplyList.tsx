import { formatFullDate, formatRelativeDate } from '@/lib/format';
import type { Reply } from '@/lib/types';
import { Avatar } from './Avatar';

export function ReplyList({ replies }: { replies: Reply[] }) {
  if (!replies.length) return <div className="card p-6 text-center text-sm text-ink-3">Aucune réponse pour l’instant. Partagez votre expérience !</div>;
  return (
    <ol className="space-y-3">
      {replies.map((r) => (
        <li key={r.id} id={`r-${r.id}`} className="card px-5 py-4">
          <div className="flex items-center gap-2 text-[13px] text-ink-3">
            <Avatar name={r.author.username} size="sm" />
            <b className="font-semibold text-ink">{r.author.username}</b>
            <time dateTime={r.createdAt} title={formatFullDate(r.createdAt)}>· {formatRelativeDate(r.createdAt)}</time>
          </div>
          <p className="mt-2.5 text-[15px] whitespace-pre-line">{r.content}</p>
        </li>
      ))}
    </ol>
  );
}
